# Architecture

> 🇧🇷 [Português (Brasil)](pt-BR/architecture.md)

## Overview

Git Notifier is **stateless**. It receives a GitHub webhook, verifies it, formats a message, and delivers it. No database.

Two runtimes share the same idea:

- **Cloudflare Worker** (`worker/index.js`): minimal gateway. `GET /` (status) and `POST /github` (verify HMAC -> route -> format -> Discord/Telegram). Config from `CONFIG_YML_CONTENT`.
- **Node.js server** (`src/app.js`, Express): same gateway plus optional GitHub API enrichment, health/digest endpoints, a dashboard, a scheduler, and a CLI.

## Node server components

- `src/app.js` — Express bootstrap, middlewares, routers, scheduler.
- `src/config/config.js` — loads YAML/env, normalizes repos (string or object), validates.
- `src/routes/github.js` — `POST /github`: signature already verified by middleware; enrich (optional); fan out to notifiers.
- `src/middlewares/verifySignature.js` — HMAC SHA-256 (`X-Hub-Signature-256`), timing-safe.
- `src/services/notifier.js` — Discord/Telegram delivery with retry/backoff.
- `src/services/discord.js` / `src/services/telegram.js` — channel-specific senders.
- `src/events/*` — one formatter per GitHub event.
- `src/services/github.js` — GitHub REST/GraphQL client (PAT or App).
- `src/services/enrich.js`, `digest.js`, `health.js`, `scheduler.js` — optional API features.
- `src/cli.js` — health/digest/repos/status commands.

## Data flow (webhook)

```
GitHub -> POST /github -> verify signature -> resolve repo mapping -> (optional enrich)
       -> format event -> Discord webhook / Telegram Bot API -> 200 to GitHub
```

Delivery to chat is queued/async so the webhook response stays fast.

## Security model

- HMAC SHA-256 signature verification (timing-safe compare).
- No secret values logged. `config.yml` is gitignored.
- Stateless: no persistence, no stored payloads.
