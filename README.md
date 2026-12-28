# R Bot

R Bot is an independently implemented, local-first desktop workspace for a coordinated team of 24 specialized agents.

This repository does **not** copy OpenBot source code, assets, branding, or implementation. OpenBot was used only as a high-level architectural reference.

## Current prototype
- Electron desktop shell
- SolidJS + TypeScript renderer
- 24-agent roster and profile panel
- Dashboard layout for team status and task entry
- Context-isolated preload with a deliberately minimal bridge

## Not implemented yet
The dashboard currently uses sample status data. It does not execute agents, persist tasks, connect provider CLIs, or call any AI API. Those features will be added behind explicit service boundaries and permission checks.

## Requirements
- Node.js 20+
- npm 10+

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## Planned architecture
1. Desktop shell and secure IPC boundary
2. Domain contracts for agents, sessions, tasks, events and permissions
3. Local SQLite persistence and migrations
4. Provider/runtime adapters (user-configured local or hosted providers)
5. Rex orchestration, delegation and durable queues
6. Agent workspaces, tools and approval gates
7. Live activity stream and 24-agent mascot system
8. Automated tests, packaging and release hardening

## License
Choose and add a project license before public distribution or commercial release. Do not reuse third-party code or assets without checking their licenses.
