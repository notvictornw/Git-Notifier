# API HTTP

> 🇺🇸 [English](../api.md)

## Endpoints do servidor Node

### `GET /`
Status do serviço (versão/uptime/flags básicas de config).

### `POST /github`
Receptor de webhooks do GitHub.

- Valida `X-Hub-Signature-256` (HMAC SHA-256) contra `github.secret`.
- Exige `X-GitHub-Event` e `application/json`.
- Resolve o repositório em `config.repositories` (case-insensitive). Repos não mapeados são confirmados e ignorados.
- Enriquece opcionalmente `pull_request` / `issues` / `push` quando token/App do GitHub está configurado.
- Formata e entrega para os destinos Discord/Telegram configurados.

Resposta típica:
```json
{ "status": "success", "message": "Notification for event 'pull_request' queued", "enriched": true }
```

### `GET /api/status`
Status detalhado: config do GitHub/rate limit (quando disponível), Telegram, digest/dashboard, contagem de repos.

### `GET /api/repos`
Repositórios configurados e seus flags (discord/telegram/digest/health).

### `GET /api/health?repo=owner/repo`
Relatório(s) de saúde. Sem `repo`, retorna repos com `health != false`. Requer credenciais da API do GitHub.

### `GET /api/digest?repo=owner/repo&hours=24`
Digest de um repo (ou todos). Requer credenciais da API do GitHub.

### `POST /api/digest`
Body: `{ "repo": "owner/repo", "hours": 24, "send": true }`. Gera e opcionalmente envia um digest.

### `GET /dashboard`
UI de dashboard opcional (servidor Node).

## Endpoints do Cloudflare Worker

- `GET /` — status.
- `POST /github` — receptor de webhook (mesmo modelo de verificação/roteamento/formatação, só notificação).
