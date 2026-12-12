// algorithms/cartridge_orchestrator.js
// Main entry point for an eManager algorithm ("cartridge").
//
// HOW TO USE THIS FILE:
// 1. Add helper JS files inside `algorithms/` (e.g., `./filters.js`, `./parsers.js`,
//    `./formatters.js`) when splitting a complex algorithm across multiple files.
// 2. Import those helper functions at the top of this file and assemble your
//    deterministic workflow inside `runCartridge(rawQuery, runtime)`.
// 3. Call `recordInput(rawQuery)` from `../input_recorder.js` to record and
//    normalize the user's query string.
// 4. Call `runtime.askQwen(prompt, stepOptions)` (from `../subroutine_runner.js`)
//    only on steps where Qwen2-0.5B semantic judgment is needed; keep parsing,
//    math, regexes, loops, and final report assembly in plain JavaScript.
// 5. Return the final response string to be displayed in the workspace.

import { recordInput } from "../input_recorder.js";

// Example: import additional helper modules you create under `algorithms/`:
// import { filterLines, computeMetrics } from "./filters.js";
// import { formatFinalReport } from "./formatters.js";

import { analyzeTextMetrics } from "./text_metrics.js";

export const cartridgeMeta = {
  id: "metrics_and_intent_cartridge",
  name: "Text Metrics & Intent Cartridge",
  version: "0.2.0",
  description:
    "Computes deterministic JS text/numeric stats first, then asks Qwen2-0.5B for a concise intent tag.",
};

/**
 * Executes the active algorithm for a user query.
 *
 * @param {string} rawQuery - Query string passed from chat.js
 * @param {Object} runtime - Runtime context provided by app.js
 * @param {Function} runtime.askQwen - Async function from subroutine_runner.js: askQwen(prompt, opts)
 * @param {Function} [runtime.log] - Optional logger function: log(message)
 * @param {Object} [runtime.tuners] - Optional snapshot of current UI tuner state
 * @returns {Promise<string>} Final response string rendered in the workspace
 */
export async function runCartridge(rawQuery, runtime = {}) {
  const log = typeof runtime.log === "function" ? runtime.log : () => {};
  const askQwen = runtime.askQwen;

  // Step 1: Record and normalize the user query string via input_recorder.js
  const query = recordInput(rawQuery, { cartridge: cartridgeMeta.id });
  log(`[${cartridgeMeta.name}] Recorded query (${query.length} chars).`);

  if (!query) {
    return "No input provided. Enter text or numbers to run the cartridge.";
  }

  // Step 2: Deterministic JS pre-processing / routing
  // Put your regexes, numeric thresholds, array filters, state checks, and
  // helper calls from other `algorithms/*.js` files here before calling Qwen2-0.5B.
  const metrics = analyzeTextMetrics(query);
  log(
    `[JS Metrics] words=${metrics.wordCount}, lines=${metrics.lineCount}, numbers=${metrics.numberCount}` +
      (metrics.numberCount > 0 ? `, sum=${metrics.numberSum}, avg=${metrics.numberAvg}` : "")
  );

  // Step 3: Targeted Qwen2-0.5B subroutine call (if needed)
  // Pass step-level `temperature` / `maxTokens` only when your algorithm needs them;
  // `subroutine_runner.js` will honor them when "Allow Logic Module Overrides" is ON.

  let intentLabel = "N/A (runner unavailable)";
  if (typeof askQwen === "function") {
    const rawReply = await askQwen(
      `Classify the user's input into ONE category word or short tag (e.g., Greeting, Telemetry, Question, Command, Note, Other):\n\n"${query}"`,
      {
        stepName: "intent_classifier",
        systemPrompt: "Reply with only the short category label. No punctuation or explanation.",
        temperature: 0.0,
        maxTokens: 16,
      }
    );
    intentLabel = String(rawReply ?? "").trim() || "Unclassified";
  }

  // Step 4: Deterministic JS post-processing & final string assembly
  const linesOut = [
    `### ${cartridgeMeta.name} (v${cartridgeMeta.version})`,
    "",
    `- **Input:** ${query}`,
    `- **Intent (Qwen2-0.5B):** ${intentLabel}`,
    `- **JS Stats:** ${metrics.wordCount} words, ${metrics.lineCount} line(s), ${metrics.charCount} chars`,
  ];

  if (metrics.numberCount > 0) {
    linesOut.push(
      `- **JS Numbers:** count=${metrics.numberCount}, sum=${metrics.numberSum}, avg=${metrics.numberAvg}`
    );
  }

  log(`[${cartridgeMeta.name}] Final output assembled.`);
  return linesOut.join("\n");
}
