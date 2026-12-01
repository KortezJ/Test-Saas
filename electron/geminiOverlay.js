const API_BASE = 'https://generativelanguage.googleapis.com/v1beta';
const REQUEST_TIMEOUT_MS = 30_000;

function requireApiKey(apiKey) {
  const value = typeof apiKey === 'string' ? apiKey.trim() : '';
  if (!value) throw new Error('GEMINI_API_KEY is missing. Add it to the local .env file.');
  return value;
}

function imagePart(imageBase64) {
  if (typeof imageBase64 !== 'string' || !imageBase64.trim()) return null;

  let data = imageBase64.trim();
  let mimeType = 'image/png';
  if (data.startsWith('data:')) {
    const commaIndex = data.indexOf(',');
    const header = commaIndex >= 0 ? data.slice(5, commaIndex) : '';
    const [embeddedMimeType, encoding] = header.split(';');
    if (commaIndex < 0 || !embeddedMimeType || encoding?.toLowerCase() !== 'base64') {
      throw new Error('The captured screen image is not a valid base64 data URL.');
    }
    mimeType = embeddedMimeType.toLowerCase();
    data = data.slice(commaIndex + 1);
  }

  data = data.replace(/\s/g, '');
  if (!data) throw new Error('The captured screen image is empty.');
  if (!/^image\/[a-z0-9.+-]+$/.test(mimeType)) {
    throw new Error('The captured screen image has an invalid MIME type.');
  }

  return { inlineData: { mimeType, data } };
}

function responseText(payload) {
  const parts = payload?.candidates?.[0]?.content?.parts ?? [];
  const text = parts
    .filter((part) => !part?.thought)
    .map((part) => (typeof part?.text === 'string' ? part.text : ''))
    .join('')
    .trim();

  if (!text) {
    const blocked = payload?.promptFeedback?.blockReason;
    if (blocked) throw new Error(`Gemini blocked the request (${blocked}).`);
    throw new Error('Gemini returned an empty answer.');
  }
  return text;
}

function streamDelta(payload) {
  return (payload?.candidates?.[0]?.content?.parts ?? [])
    .filter((part) => !part?.thought)
    .map((part) => (typeof part?.text === 'string' ? part.text : ''))
    .join('');
}

async function readSseResponse(response, onDelta) {
  if (!response.body?.getReader) {
    const raw = await response.text();
    let payload = {};
    try {
      payload = JSON.parse(raw);
    } catch {
      throw new Error('Gemini returned a malformed streaming response.');
    }
    const text = responseText(payload);
    onDelta?.(text);
    return text;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let answer = '';

  const consume = (rawEvent) => {
    const data = rawEvent
      .split(/\r?\n/)
      .filter((line) => line.startsWith('data:'))
      .map((line) => line.slice(5).trim())
      .join('');
    if (!data || data === '[DONE]') return;
    let payload;
    try {
      payload = JSON.parse(data);
    } catch {
      return;
    }
    const delta = streamDelta(payload);
    if (!delta) return;
    answer += delta;
    onDelta?.(delta);
  };

  while (true) {
    const { done, value } = await reader.read();
    buffer += decoder.decode(value || new Uint8Array(), { stream: !done });
    const events = buffer.split(/\r?\n\r?\n/);
    buffer = events.pop() || '';
    events.forEach(consume);
    if (done) break;
  }
  if (buffer.trim()) consume(buffer);

  if (!answer.trim()) throw new Error('Gemini returned an empty answer.');
  return answer.trim();
}

function requestBody({ system, user, parts, outputTokenLimit, isSmart }) {
  return {
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: 'user', parts }],
    generationConfig: {
      maxOutputTokens: outputTokenLimit,
      thinkingConfig: {
        thinkingLevel: isSmart ? 'high' : 'minimal',
      },
    },
  };
}

export async function generateOverlayAnswer({
  apiKey,
  model,
  system,
  user,
  imageBase64,
  isSmart = false,
  isAnswerOnly = false,
  responseStyle = 'adaptive',
  fetchImpl = globalThis.fetch,
  signal: externalSignal,
  stream = false,
  onDelta,
  timeoutMs = REQUEST_TIMEOUT_MS,
}) {
  const parts = [{ text: user }];
  const image = imagePart(imageBase64);
  if (image) parts.push(image);

  const controller = new AbortController();
  let timedOut = false;
  const timeout = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, Math.max(1, Number(timeoutMs) || REQUEST_TIMEOUT_MS));
  const abortExternal = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) controller.abort();
    else externalSignal.addEventListener('abort', abortExternal, { once: true });
  }
  const outputTokenLimit = isAnswerOnly
    ? 450
    : responseStyle === 'concise' || responseStyle === 'hints'
      ? 650
      : responseStyle === 'steps'
        ? 1_400
        : responseStyle === 'tutor'
          ? 2_800
          : 1_200;
  try {
    const body = requestBody({ system, user, parts, outputTokenLimit, isSmart });
    const request = (endpoint) => fetchImpl(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': requireApiKey(apiKey),
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

    let usedStreaming = stream;
    let response = await request(
      `${API_BASE}/models/${encodeURIComponent(model)}:${stream ? 'streamGenerateContent?alt=sse' : 'generateContent'}`,
    );

    // Some model/API combinations do not expose SSE. Preserve the reliable
    // full-response path as a fallback when streaming is rejected before any
    // tokens have arrived.
    if (stream && !response.ok) {
      usedStreaming = false;
      response = await request(`${API_BASE}/models/${encodeURIComponent(model)}:generateContent`);
    }

    if (usedStreaming && response.ok) {
      return await readSseResponse(response, onDelta);
    }

    const raw = await response.text();
    let payload = {};
    if (raw.trim()) {
      try {
        payload = JSON.parse(raw);
      } catch {
        throw new Error('Gemini returned malformed JSON.');
      }
    }

    if (!response.ok) {
      const detail = payload?.error?.message || response.statusText || `HTTP ${response.status}`;
      throw new Error(`Gemini request failed: ${detail}`);
    }
    return responseText(payload);
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw new Error(timedOut ? 'The AI request timed out.' : 'The AI request was cancelled.');
    }
    throw error;
  } finally {
    clearTimeout(timeout);
    externalSignal?.removeEventListener?.('abort', abortExternal);
  }
}
