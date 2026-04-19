# Hackcarpathia Ground (Grounded PWA)

Local-first mental wellness prototype: a mobile-first PWA UI, a local backend API, a simulated fitness band data stream, and optional local LLM/RAG powered by Ollama.

This repo is set up so you can run everything locally, fast, even if you have not downloaded Gemma models yet.

## What’s Inside

Main app:
- `Ground/grounded-pwa/` - React + Vite PWA (mobile-first UI)

Local backend:
- `Ground/grounded-pwa/server/` - Express API (local JSON/JSONL storage, SSE events, optional Ollama integration)

Band simulator:
- `Ground/grounded-pwa/server/simulator/band-simulator.js` - posts realistic-ish readings to the backend and injects occasional stress spikes

Design sources (reference / history):
- `Ground/prototype.html`, `Ground/prototype.css`, `Ground/shared.css` and other assets

## Quick Start (Recommended)

1. Open PowerShell in:
   - `Ground/grounded-pwa/`
2. Run:

```powershell
.\run-local.ps1
```

This will:
1. Install npm dependencies (if missing)
2. Start the web app (Vite) on `http://127.0.0.1:5173`
3. Start the local API on `http://127.0.0.1:5174`
4. Start the band simulator (so stress data and spikes happen automatically)

### URLs

- App: `http://127.0.0.1:5173`
- API health: `http://127.0.0.1:5174/api/health`
- Live events (SSE): `http://127.0.0.1:5174/events`

## Running Without Gemma (Default)

You do not need Gemma downloaded to use the app.

- AI chat will fall back to an existing local Ollama model if you have one (for example `llama3.2:latest`), or return a built-in mock response.
- Diary RAG search will fall back to a simple keyword search until embeddings are available.

## Enabling Gemma 4 + Embeddings Later (Ollama)

The backend is designed to use:
- Chat (micro): `gemma4:e2b`
- Chat (full): `gemma4:e4b`
- Embeddings: `embeddinggemma`

When you are ready:

```powershell
ollama pull embeddinggemma
ollama pull gemma4:e2b
ollama pull gemma4:e4b
```

Then restart the API (`npm run dev:server`), or just re-run:

```powershell
.\run-local.ps1 -SkipModelPull:$false
```

## Core App Flows (Mocked UI)

The frontend is a 1:1 mocked prototype with:
- Consent first step
- Onboarding survey (including health/medical context that may affect reactions)
- Calm SOS flows (breathing in/out, focus dots)
- Parent alarm (mock safety ping)
- Gems + avatar customization (wardrobe items)
- Demo “stress spike” mode that changes the whole theme and prompts SOS
- Notifications + local trend logging

The backend adds:
- Local persistence in `Ground/grounded-pwa/server/data/`
- Event stream for “spike detected” + notifications + parent alarm events
- Optional LLM (Ollama) for Coach chat and reflections
- Optional diary RAG indexing and search

## Architecture (Local-First)

```mermaid
flowchart LR
  UI["PWA (React/Vite)"] -->|/api| API["Local API (Express)"]
  SIM["Band Simulator"] -->|POST /api/band/ingest| API
  API -->|SSE /events| UI
  API -->|optional| OLL["Ollama (Local LLM)"]
  API --> DATA["server/data (JSON/JSONL)"]
```

### Storage

The backend writes local files to:
- `Ground/grounded-pwa/server/data/`

Examples:
- `diary.jsonl`
- `band_readings.jsonl`
- `notifications.jsonl`
- `vector_index.json` (only when embeddings/RAG indexing runs)

This folder is meant to stay local (not committed).

## Backend API (Selected Endpoints)

Health:
- `GET /api/health`

Diary:
- `POST /api/diary/entry` (append an entry, best-effort index)
- `GET /api/diary/recent`
- `POST /api/diary/search` (RAG if embeddings available, keyword fallback otherwise)

Band + trends:
- `POST /api/band/ingest` (band readings; emits SSE events)
- `POST /api/band/spike-demo` (forces a spike event)
- `GET /api/band/trends`
- `POST /api/band/recompute`

Notifications:
- `POST /api/notify`
- `GET /api/notify/recent`

Parent alarm (mock):
- `POST /api/parent-alarm/send`

AI (Ollama, with fallback):
- `POST /api/ai/chat` (micro vs full mode)
- `POST /api/ai/reflect` (diary-based reflection using RAG when available)

## Environment Variables (Optional)

You can override Ollama models without changing code:

- `OLLAMA_BASE_URL` (default `http://127.0.0.1:11434`)
- `OLLAMA_CHAT_MODEL` (default `gemma4:e4b`)
- `OLLAMA_CHAT_MODEL_MICRO` (default `gemma4:e2b`)
- `OLLAMA_EMBED_MODEL` (default `embeddinggemma`)
- `OLLAMA_FALLBACK_CHAT_MODEL` (for example `llama3.2:latest`)

## Troubleshooting

### “App opens but no API”

- Confirm API health:
  - `http://127.0.0.1:5174/api/health`
- If the API is down:
  - `npm run dev:server`

### “AI says model not found”

That’s expected until you pull the models. The app will still run and will fall back to whatever model you already have (or mock).

To enable Gemma later:
```powershell
ollama pull gemma4:e2b
ollama pull gemma4:e4b
```

### “PWA doesn’t register SW on file://”

Service workers only work on `http://` or `https://`. Use the local server (`npm run dev`) or `.\run-local.ps1`.

## Dev Commands

From `Ground/grounded-pwa/`:

```powershell
npm run dev
npm run dev:server
npm run dev:all
npm run sim:band
```

