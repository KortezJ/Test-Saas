const GREEK: Record<string, string> = {
  alpha: 'α',
  beta: 'β',
  gamma: 'γ',
  delta: 'δ',
  epsilon: 'ε',
  theta: 'θ',
  lambda: 'λ',
  mu: 'μ',
  pi: 'π',
  sigma: 'σ',
  phi: 'φ',
  omega: 'ω',
  Delta: 'Δ',
  Sigma: 'Σ',
  Omega: 'Ω',
};

const SUPERS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '+': '⁺',
  '-': '⁻',
  '(': '⁽',
  ')': '⁾',
  n: 'ⁿ',
  x: 'ˣ',
};

const SUBS: Record<string, string> = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
  '+': '₊',
  '-': '₋',
  '(': '₍',
  ')': '₎',
  n: 'ₙ',
  i: 'ᵢ',
};

function toSuperscript(value: string): string {
  return value
    .split('')
    .map((char) => SUPERS[char] ?? char)
    .join('');
}

function toSubscript(value: string): string {
  return value
    .split('')
    .map((char) => SUBS[char] ?? char)
    .join('');
}

/** Converts a LaTeX-ish math fragment into readable plain text. */
export function normalizeMathExpression(expr: string): string {
  let s = expr.trim();

  s = s.replace(/\\text\{([^}]*)\}/g, '$1');
  s = s.replace(/\\mathrm\{([^}]*)\}/g, '$1');
  s = s.replace(/\\left|\\right/g, '');
  s = s.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1)/($2)');
  s = s.replace(/\\sqrt\[(\d+)\]\{([^}]+)\}/g, '$2^(1/$1)');
  s = s.replace(/\\sqrt\{([^}]+)\}/g, '√($1)');

  s = s.replace(/\\times/g, '×');
  s = s.replace(/\\cdot/g, '·');
  s = s.replace(/\\pm/g, '±');
  s = s.replace(/\\mp/g, '∓');
  s = s.replace(/\\leq/g, '≤');
  s = s.replace(/\\geq/g, '≥');
  s = s.replace(/\\neq/g, '≠');
  s = s.replace(/\\approx/g, '≈');
  s = s.replace(/\\infty/g, '∞');
  s = s.replace(/\\rightarrow/g, '→');
  s = s.replace(/\\to/g, '→');
  s = s.replace(/\\div/g, '÷');

  s = s.replace(/\\([A-Za-z]+)/g, (match, name: string) => GREEK[name] ?? name);

  s = s.replace(/\^\{([^}]+)\}/g, (_, power: string) => toSuperscript(power));
  s = s.replace(/_\{([^}]+)\}/g, (_, sub: string) => toSubscript(sub));
  s = s.replace(/\^(\w)/g, (_, power: string) => toSuperscript(power));
  s = s.replace(/_(\w)/g, (_, sub: string) => toSubscript(sub));

  s = s.replace(/\\,/g, ' ');
  s = s.replace(/\\;/g, ' ');
  s = s.replace(/\\quad/g, '  ');
  s = s.replace(/[{}]/g, '');
  s = s.replace(/\s+/g, ' ').trim();

  return s;
}

/** Normalizes $...$, $$...$$, and \( \) style math in a message. */
export function normalizeMathText(input: string): string {
  if (!input) return '';

  let s = input;
  s = s.replace(/\$\$([\s\S]+?)\$\$/g, (_, expr: string) => normalizeMathExpression(expr));
  s = s.replace(/\$([^$\n]+)\$/g, (_, expr: string) => normalizeMathExpression(expr));
  s = s.replace(/\\\[([\s\S]+?)\\\]/g, (_, expr: string) => normalizeMathExpression(expr));
  s = s.replace(/\\\(([^)]+?)\\\)/g, (_, expr: string) => normalizeMathExpression(expr));

  // Bare LaTeX fragments the model sometimes emits without delimiters.
  s = s.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, (_, a: string, b: string) =>
    normalizeMathExpression(`\\frac{${a}}{${b}}`),
  );
  s = s.replace(/\\sqrt\{([^}]+)\}/g, (_, radicand: string) => normalizeMathExpression(`\\sqrt{${radicand}}`));

  return s;
}

/** Plain-text copy payload: readable math + no markdown noise. */
export function normalizeMessageForCopy(text: string): string {
  if (!text) return '';

  let s = text;
  s = s.replace(/```[\s\S]*?```/g, (block) =>
    block.replace(/^```[\w]*\n?/g, '').replace(/```$/g, '').trim(),
  );
  s = normalizeMathText(s);
  s = s.replace(/\*\*([^*]+)\*\*/g, '$1');
  s = s.replace(/`([^`]+)`/g, '$1');
  s = s.replace(/\n{3,}/g, '\n\n');

  return s.trim();
}

/** Display-friendly message body. Keep math markup intact so the renderer can draw fractions. */
export function normalizeMessageForDisplay(text: string): string {
  if (!text) return '';
  if (
    /No clear context detected on screen/i.test(text) ||
    /Please open or display relevant content/i.test(text)
  ) {
    return 'No question detected on screen.';
  }
  return text;
}

type ClipboardHost = Window & {
  electron?: {
    clipboard?: {
      writeText?: (text: string) => void;
    };
  };
};

/** Electron overlay runs sandboxed — use main-process clipboard when available. */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  const value = normalizeMessageForCopy(text);
  if (!value) return false;

  const host = window as ClipboardHost;

  try {
    if (host.electron?.clipboard?.writeText) {
      host.electron.clipboard.writeText(value);
      return true;
    }
  } catch {
    /* fall through */
  }

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {
    /* fall through */
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.setAttribute('readonly', 'true');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
