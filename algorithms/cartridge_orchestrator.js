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

export const cartridgeMeta = {
  id: "default_orchestrator",
  name: "Default Algorithmic Cartridge Orchestrator",
  version: "0.1.0",
  description:
    "Template orchestrator assembling deterministic JS helpers and selective Qwen2-0.5B subroutines.",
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
  log(`Orchestrator [${cartridgeMeta.name}] received query (${query.length} chars).`);

  if (!query) {
    return "Please enter a query or data payload before executing the algorithm.";
  }

  // Step 2: Deterministic JS pre-processing / routing
  // Put your regexes, numeric thresholds, array filters, state checks, and
  // helper calls from other `algorithms/*.js` files here before calling Qwen2-0.5B.
  const lineCount = query.split(/\r?\n/).length;
  log(`Deterministic pre-check complete: ${lineCount} line(s) in input.`);

  // Step 3: Targeted Qwen2-0.5B subroutine call (if needed)
  // Pass step-level `temperature` / `maxTokens` only when your algorithm needs them;
  // `subroutine_runner.js` will honor them when "Allow Logic Module Overrides" is ON.
  let modelSummary = "";
  if (typeof askQwen === "function") {
    modelSummary = await askQwen(
      `Analyze the following input concisely and state the primary task or finding:\n\n${query}`,
      {
        stepName: "primary_analysis",
        systemPrompt:
          "You are a concise technical subroutine. Return direct, factual output with no filler.",
        temperature: 0.0,
        maxTokens: 256,
      }
    );
  } else {
    log("Warning: runtime.askQwen is not wired; returning deterministic output only.");
  }

  // Step 4: Deterministic JS post-processing & final string assembly
  const output = [
    `### ${cartridgeMeta.name} (v${cartridgeMeta.version})`,
    "",
    `**Input Recorded:** ${query}`,
    "",
    `**Subroutine Output:**`,
    String(modelSummary ?? "").trim() || "_No model output returned._",
  ].join("\n");

  log("Orchestrator finished assembling final response.");
  return output;
}