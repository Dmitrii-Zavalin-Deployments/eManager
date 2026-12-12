# eManager — Autonomous AI Agent & Algorithmic Orchestrator ⚙️🤖

**eManager** is a standalone, client-side AI agent and deterministic JavaScript workflow orchestrator powered by local WebGPU execution (`Qwen2-0.5B-Instruct-q4f16_1-MLC`). Instead of relying on cloud APIs or text-corpus RAG retrieval, it combines deterministic JavaScript logic cartridges (`algorithms/`) with targeted local neural subroutines directly inside the browser.

🚀 **Live Deployment:** [https://dmitrii-zavalin-deployments.github.io/eManager/](https://dmitrii-zavalin-deployments.github.io/eManager/)

---

## 🌟 Key Features

- **100% Client-Side Execution (WebGPU):** Runs locally in the browser via `Qwen2-0.5B-Instruct-q4f16_1-MLC` with local WebLLM and WASM assets bundled under `vendor/`—no API keys, external inference servers, or subscription costs required.
- **Local Air-Gapped Clearance & Privacy:** All inputs, deterministic checks, neural subroutine calls, and exported reports stay strictly inside the user's browser environment with zero external data sharing.
- **Instant Automatic Boot & Cache Control:** Automatically purges stale browser storage on startup, initializes the local WebGPU engine, and provides a one-click **Clear Application Cache & Restart eManager** action (`cache.js`).
- **Modular JavaScript Cartridges (`algorithms/`):** Separates deterministic JavaScript logic (`text_metrics.js` and custom helper `.js` modules) from `cartridge_orchestrator.js`, which records queries via `input_recorder.js` and invokes `Qwen2-0.5B` through `subroutine_runner.js` only when needed.
- **🎛️ Engine Tuners & Logic Module Overrides:**
  - **Default Temperature (`0.00` to `1.00`, unlockable up to `5.00`):** Sets baseline sampling entropy for neural subroutines (defaulting to `0.00` for deterministic behavior).
  - **Max Subroutine Tokens (`1` to `2,048`, unlockable up to `32,768`):** Caps output token length per subroutine call.
  - **🔒 Allow Logic Module Overrides:** Permits the active JavaScript cartridge in `algorithms/` to set step-level temperature and token limits automatically, greying out and locking the manual slider controls with a dashed outline while active.
- **Report Export & System Terminal:** Streams step-by-step execution diagnostics into the **System Terminal** (`logger.js`) and exports workspace transcripts/reports as `.txt` files (`downloadChatAsTxt`).

---

## 💻 System & Performance Recommendations

For optimal execution speed and WebGPU pipeline stability:

- **Recommended Operating System:** Microsoft Windows 10/11 (Desktop PC or Laptop) or a WebGPU-capable Linux/desktop workstation.
- **Hardware:** GPU supporting WebGPU with adequate compute workgroup storage (`maxComputeWorkgroupStorageSize >= 32768` bytes).
- **Recommended Browser:** Modern WebGPU-enabled desktop browser (Google Chrome, Microsoft Edge, Brave, or compatible Firefox/Chromium builds with WebGPU enabled).
- **Storage & Network:** Model shards (`params_shard_0.bin` through `params_shard_7.bin`), tokenizer/config files, and the WebLLM WASM runtime are served from `vendor/` and cached locally in browser storage after initial load.

---

## 📂 Repository Architecture

The project is structured as a modular ES Module static web application:

```text
eManager/
├── .github/
│   └── workflows/
│       └── deploy.yml             # GitHub Actions workflow deploying to GitHub Pages
├── algorithms/
│   ├── cartridge_orchestrator.js  # Main algorithm entry point assembling JS helpers & Qwen2-0.5B calls
│   └── text_metrics.js            # Deterministic JS helper for word, line, char & numeric stats
├── vendor/
│   ├── qwen2-0.5b/                # Local Qwen2-0.5B-Instruct model shards, tokenizer & configs
│   ├── webllm/                    # Local WebLLM JS bundle & WebGPU WASM binary
│   └── README.md                  # Vendor components & license notes
├── app.js                         # Startup boot sequence, module badge & global UI bindings
├── cache.js                       # LocalStorage, SessionStorage, CacheStorage & IndexedDB cleanup
├── chat.js                        # Query submission, tuner readout, orchestrator call & report export
├── engine.js                      # Local WebGPU adapter pre-flight, CreateMLCEngine boot & generate()
├── index.html                     # Agent Personnel Specification card, workspace, tuners & terminal UI
├── input_recorder.js              # Normalizes and records incoming user query strings
├── logger.js                      # System Terminal formatter & base path helper
├── style.css                      # Dashboard layout, cards, sliders & terminal styling
├── subroutine_runner.js           # Enforces tuner bounds & "Allow Logic Module Overrides" per step
├── LICENSE                        # GNU AGPL-3.0 License
└── README.md                      # Project documentation

```

---

## ⚙️ How It Works

1. **Boot & Storage Hygiene (`app.js`, `cache.js`, `engine.js`):** Runs `purgeStorageOnly()`, updates the active logic module status from `cartridgeMeta`, verifies WebGPU adapter capabilities, loads `Qwen2-0.5B-Instruct-q4f16_1-MLC` from `./vendor/`, and warms up the WebGPU pipeline.
2. **Input Recording & Cartridge Execution (`chat.js`, `input_recorder.js`, `algorithms/`):** Captures the user's query string, passes it through `recordInput()`, and invokes `runCartridge()` in `algorithms/cartridge_orchestrator.js` along with any imported helper modules (such as `algorithms/text_metrics.js`).
3. **Controlled Neural Subroutines (`subroutine_runner.js`, `engine.js`):** When a cartridge calls `askQwen(prompt, stepOptions)`, `resolveGenerationParams()` applies per-step overrides if **🔒 Allow Logic Module Overrides** is enabled (or enforces the UI tuner defaults if disabled), clamps values to active limits, and executes the local `Qwen2-0.5B` call.

---

## 📜 Licenses & Attribution

* **Codebase:** This project's source code is open-source and licensed under the **GNU Affero General Public License v3.0 (AGPL-3.0)**. See the [LICENSE](https://www.google.com/search?q=https://github.com/Dmitrii-Zavalin-Deployments/eManager/blob/main/LICENSE) file for full details.
* **Vendor Dependencies (`vendor/`):** Third-party software modules, WebAssembly binaries, and pre-quantized model weights (`@mlc-ai/web-llm` and `Qwen2-0.5B-Instruct`) bundled within the `vendor/` directory are distributed under the **Apache License 2.0**. For complete vendor component details, see the [vendor/README.md](https://www.google.com/search?q=https://github.com/Dmitrii-Zavalin-Deployments/eManager/blob/main/vendor/README.md).