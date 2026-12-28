# R Bot

R Bot is an independently implemented, local-first desktop workspace for a coordinated team of 24 specialized agents.

This repository does **not** copy OpenBot source code, assets, branding, or implementation. OpenBot was used only as a high-level architectural reference.

## Current implementation

- Electron desktop shell with context isolation and a narrow preload API
- SolidJS + TypeScript renderer
- Shared catalog of 24 specialist agents with role-specific instructions
- Rex orchestration flow: plan, delegate, execute specialists in bounded batches, synthesize results
- Live task and agent lifecycle events over Electron IPC
- OpenAI-compatible HTTP runtime adapter for local inference servers
- Runtime configuration through environment variables; no ChatGPT/OpenAI account is required by design

## Connect a local model runtime

R Bot currently expects an OpenAI-compatible chat completions endpoint. The default is:

- Base URL: `http://127.0.0.1:8080/v1`
- Model: `local-model`

Set these environment variables before launching the desktop app to override the defaults:

| Variable | Purpose |
| --- | --- |
| `R_BOT_BASE_URL` | Base URL ending in the API prefix, e.g. `http://127.0.0.1:8080/v1` |
| `R_BOT_MODEL` | Model identifier expected by the server |
| `R_BOT_API_KEY` | Optional bearer token for a secured endpoint |

This adapter can work with compatible local servers such as llama.cpp server, Ollama's OpenAI-compatible endpoint, LM Studio, or vLLM. Confirm the endpoint path and model identifier supported by your chosen server. Keep credentials in environment variables or a future OS-backed secret store; never commit them.

## Run locally

Requirements: Node.js 20+ and npm 10+.

```bash
npm install
npm run dev
```

## Build

```bash
npm run typecheck
npm run build
```

## Current orchestration boundaries

- Rex selects up to six specialist agents for each request.
- Up to three agents execute concurrently; batches run sequentially.
- Every specialist has a distinct role prompt but currently shares one configured model runtime.
- The current agents generate analysis and deliverables only. They do not have filesystem, terminal, browser, GitHub, or deployment tools.
- No agent can modify files or execute arbitrary commands in this milestone.
- Task history is currently held in renderer memory; durable local persistence is a later milestone.
- The runtime adapter is configured through process environment variables. A settings UI and OS credential vault are not implemented yet.

## Planned next steps

1. Add runtime health checks, connection settings, cancellation, and per-agent model routing
2. Add durable local task/event storage
3. Add explicit tool permissions and approval gates before granting agents filesystem or terminal access
4. Add repository-aware coding tools and isolated execution sandboxes
5. Add automated unit/integration tests, packaging, and release hardening

## License

Choose and add a project license before public distribution or commercial release. Do not reuse third-party code or assets without checking their licenses.
