# R Bot

R Bot is an independently implemented, local-first desktop workspace for a coordinated team of 24 specialized agents.

This repository does **not** copy OpenBot source code, assets, branding, or implementation. OpenBot was used only as a high-level architectural reference.

## Technology direction

- **Rust core:** execution foundation, validation, bounded scheduling, process lifecycle and future workspace operations
- **Electron + TypeScript:** desktop shell, secure IPC and provider adapters
- **SolidJS + TypeScript:** renderer and dashboard
- **SQLite (planned):** local projects, settings, task history and execution events

The migration is incremental. The existing TypeScript Rex orchestrator remains the active task runner while the Rust sidecar contract and integration are established and tested. Do not assume agent execution has migrated to Rust yet.

## Current implementation

- Electron desktop shell with context isolation and a narrow preload API
- SolidJS + TypeScript renderer
- Shared catalog of 24 specialist agents with role-specific instructions
- TypeScript Rex orchestration flow: plan, delegate, execute specialists in bounded batches, synthesize results
- Live task and agent lifecycle events over Electron IPC
- OpenAI-compatible HTTP runtime adapter for local inference servers
- Initial Rust core crate with task validation, assignment validation, bounded scheduling helpers and unit tests
- Optional Rust sidecar health check over a JSON-lines stdio protocol
- Runtime configuration through environment variables; no ChatGPT/OpenAI account is required by design

## Rust core

The Rust crate lives in `rust-core/`.

Run its tests:

```bash
cargo test --manifest-path rust-core/Cargo.toml
```

The sidecar accepts one JSON request per line on stdin and writes one JSON response per line to stdout. Diagnostic output must stay on stderr so it cannot corrupt the protocol.

Supported commands in this foundation:

- `health` — reports core version and scheduling limits
- `validateTask` — validates a task's basic input envelope

To let the Electron main process start the sidecar, set `R_BOT_CORE_BIN` to the absolute path of the compiled `rbot-core` executable before launching R Bot. The app does not search arbitrary folders or execute a shell command. If the variable is not configured, the UI reports the Rust sidecar as optional/unavailable and the existing TypeScript task runner remains active.

This is a migration foundation, not a completed Rust orchestrator. The next stages are to move provider process supervision and then Rex orchestration behind the Rust boundary, with tests at each stage.

## Connect a local model runtime

The current TypeScript Rex runner expects an OpenAI-compatible chat completions endpoint. The default is:

- Base URL: `http://127.0.0.1:8080/v1`
- Model: `local-model`

Set these environment variables before launching the desktop app to override the defaults:

| Variable | Purpose |
| --- | --- |
| `R_BOT_BASE_URL` | Base URL ending in the API prefix, e.g. `http://127.0.0.1:8080/v1` |
| `R_BOT_MODEL` | Model identifier expected by the server |
| `R_BOT_API_KEY` | Optional bearer token for a secured endpoint |
| `R_BOT_CORE_BIN` | Absolute path to the compiled Rust sidecar executable |

This adapter can work with compatible local servers such as llama.cpp server, Ollama's OpenAI-compatible endpoint, LM Studio, or vLLM. Confirm the endpoint path and model identifier supported by your chosen server. Keep credentials in environment variables or a future OS-backed secret store; never commit them.

## Run locally

Requirements: Node.js 20+ and npm 10+. Rust stable is required to build and test the core.

```bash
npm install
npm run dev
```

## Build and verify

```bash
cargo test --manifest-path rust-core/Cargo.toml
npm run typecheck
npm run build
```

## Current orchestration boundaries

- Rex selects up to six specialist agents for each request.
- Up to three agents execute concurrently; batches run sequentially.
- Every specialist has a distinct role prompt but currently shares one configured model runtime.
- The current task runner is still TypeScript. The Rust sidecar currently provides validation/scheduling primitives and a health endpoint only.
- The agents generate analysis and deliverables only. They do not have filesystem, terminal, browser, GitHub, or deployment tools.
- No agent can modify files or execute arbitrary commands in this milestone.
- Task history is currently held in renderer memory; durable local persistence is a later milestone.
- The runtime adapter is configured through process environment variables. A settings UI and OS credential vault are not implemented yet.

## Planned next steps

1. Move provider discovery and process supervision into Rust behind a permissioned provider registry
2. Add provider adapters for supported local CLIs (OpenCode, Qoder, GitHub Copilot CLI), using each provider's documented interface
3. Move Rex orchestration and cancellation into Rust
4. Add durable local task/event storage
5. Add explicit tool permissions and approval gates before granting agents filesystem or terminal access
6. Add repository-aware coding tools and isolated Git worktrees
7. Add automated integration tests, packaging, and release hardening

## License

Choose and add a project license before public distribution or commercial release. Do not reuse third-party code or assets without checking their licenses.
