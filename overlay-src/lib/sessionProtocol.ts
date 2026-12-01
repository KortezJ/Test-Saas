export const SESSION_STATUSES = [
  'idle',
  'starting',
  'active',
  'capturing',
  'thinking',
  'responding',
  'paused',
  'stopped',
  'error',
] as const;

export type SessionStatus = typeof SESSION_STATUSES[number];

export type AssistantMessage = {
  id: string;
  sequence: number;
  role: 'user' | 'assistant' | 'system';
  content: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
};

export type AssistantSessionSnapshot = {
  id: string | null;
  clientSessionId: string | null;
  status: SessionStatus;
  title: string;
  startedAt: string | null;
  pausedAt: string | null;
  stoppedAt: string | null;
  durationMs: number;
  transcript: string;
  transcriptSegments: Array<{ time?: string; text: string; isFinal?: boolean }>;
  messages: AssistantMessage[];
  usage: Record<string, unknown>;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
};

export const ASSISTANT_SESSION_EVENTS = {
  state: 'assistant:session-state',
  started: 'assistant:session-started',
  paused: 'assistant:session-paused',
  resumed: 'assistant:session-resumed',
  transcript: 'assistant:audio-transcript',
  aiStarted: 'assistant:ai-request-started',
  aiDelta: 'assistant:ai-response-delta',
  aiResponse: 'assistant:ai-response',
  aiCompleted: 'assistant:ai-request-completed',
  stopped: 'assistant:session-stopped',
  error: 'assistant:session-error',
} as const;

export type AssistantSessionEventName = typeof ASSISTANT_SESSION_EVENTS[keyof typeof ASSISTANT_SESSION_EVENTS];

