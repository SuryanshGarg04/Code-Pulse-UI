# CodePulse UI

Next.js App Router frontend for **Code-Pulse-V1** — push-triggered, context-aware AI code analysis for GitHub.

## Features

- **Workspace Dashboard (`/dashboard`)**: View GitHub repositories, RAG index health (`ready`, `partial`, `missing`, `failed`), indexed vector chunk counts, and recent push analysis runs with quality gate status.
- **Connect Branch Wizard (`/connect`)**: Register a GitHub push webhook and trigger full RAG indexing (`POST /api/v1/repo-index/connect`).
- **Branch Runs (`/repos/[owner]/[repo]/branches/[branch]/runs`)**: Inspect branch RAG metrics (`fileCount`, `chunkCount`, `indexedSha`, `webhookId`) and run history (includes a **Simulate Push Analysis** trigger in Demo Mode).
- **Run Report (`/repos/[owner]/[repo]/runs/[runId]`)**: Visualize the LangGraph multi-agent pipeline (`inputGuard → retriever → [quality | security | performance] → joinNode → bugDetection → assembler`), weighted Composite Score (`0.30*Q + 0.30*S + 0.20*P + 0.20*B`), RAG context paths, and filterable findings.
- **Demo Mode & Live Backend Proxy**: Works immediately in Demo Mode and connects to a running `Code-Pulse-V1` server via `/api/proxy/*` (configurable in the top-bar settings modal).

## Running locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Live Deployment

- **Frontend**: `https://code-pulse-ui.onrender.com`
- **Backend**: `https://code-pulse-v1.onrender.com`
