# GitHub setup

> 🇧🇷 [Português (Brasil)](pt-BR/github_setup.md)

## 1. Webhook (receive events)

1. Repo -> **Settings** -> **Webhooks** -> **Add webhook**.
2. **Payload URL**: `https://YOUR-DOMAIN/github`
3. **Content type**: `application/json` (required).
4. **Secret**: the same value as `github.secret` in your config.
5. **SSL verification**: enabled (production).
6. **Events**: "Send me everything" or select individual events (see [events.md](events.md)).
7. Save. The `ping` delivery should return `200`.

## 2. Troubleshooting

- `401 Invalid signature`: secret mismatch or body altered by a proxy.
- `400 Bad Request`: malformed JSON, wrong content type, or missing headers.
- No delivery: URL not reachable, wrong path (must end with `/github`), or server not running.
- Repo ignored: the repo key in `config.yml` must match `owner/repo` (case-insensitive).

Check **Recent Deliveries** in the webhook settings for the exact response.

## 3. GitHub API (optional, Node server)

The webhook-only gateway works with no GitHub token. A token/App is only needed for Node-server enrichment/digest/health/dashboard:

- PR/issue/push enrichment
- `GET /api/health`, `GET /api/digest`, dashboard
- rate-limit status

Options:
- **Personal access token (PAT / fine-grained)**: read access to the target repos. Set `github.token` or `GITHUB_TOKEN`.
- **GitHub App**: set `github.app.appId`, `github.app.installationId`, `github.app.privateKey(Path)`.

Never commit tokens or private keys.
