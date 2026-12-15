# HTTP API

> 🇧🇷 [Português (Brasil)](pt-BR/api.md)

## Node server endpoints

### `GET /`
Service status (version/uptime/basic config flags).

### `POST /github`
GitHub webhook receiver.

- Validates `X-Hub-Signature-256` (HMAC SHA-256) against `github.secret`.
- Requires `X-GitHub-Event` and `application/json`.
- Looks up the repository in `config.repositories` (case-insensitive). Unmapped repos are acknowledged and ignored.
- Optionally enriches `pull_request` / `issues` / `push` when a GitHub token/App is configured.
- Formats and delivers to the configured Discord/Telegram target(s).

Typical response:
```json
{ "status": "success", "message": "Notification for event 'pull_request' queued", "enriched": true }
```

### `GET /api/status`
Detailed status: GitHub config/rate limit (when available), Telegram, digest/dashboard, repo count.

### `GET /api/repos`
Configured repositories and their flags (discord/telegram/digest/health).

### `GET /api/health?repo=owner/repo`
Health report(s). Without `repo`, returns repos with `health != false`. Requires GitHub API credentials.

### `GET /api/digest?repo=owner/repo&hours=24`
Digest for a repo (or all). Requires GitHub API credentials.

### `POST /api/digest`
Body: `{ "repo": "owner/repo", "hours": 24, "send": true }`. Generates and optionally sends a digest.

### `GET /dashboard`
Optional dashboard UI (Node server).

## Cloudflare Worker endpoints

- `GET /` — status.
- `POST /github` — webhook receiver (same verification/routing/formatting model, notification-only).
