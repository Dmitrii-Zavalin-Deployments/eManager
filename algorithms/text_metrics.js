// algorithms/text_metrics.js
// Pure deterministic JavaScript helper module inside algorithms/.
// Performs fast, zero-GPU text & numeric analysis before any LLM call.

export function analyzeTextMetrics(text = "") {
  const normalized = String(text ?? "");
  const trimmed = normalized.trim();
  const lines = trimmed ? trimmed.split(/\r?\n/) : [];
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
  const numberMatches = trimmed.match(/-?\d+(?:\.\d+)?/g) || [];
  const numbers = numberMatches.map(Number).filter(Number.isFinite);

  const sum = numbers.reduce((acc, n) => acc + n, 0);
  const avg = numbers.length > 0 ? Number((sum / numbers.length).toFixed(2)) : null;

  return {
    charCount: normalized.length,
    wordCount: words.length,
    lineCount: lines.length,
    numberCount: numbers.length,
    numberSum: sum,
    numberAvg: avg,
  };
}
