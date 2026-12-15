# Configuration

> 🇧🇷 [Português (Brasil)](pt-BR/configuration.md)

Git Notifier is configured with a single YAML file. See the full template: [`config.yml.example`](../config.yml.example).

- **Node server / Docker / VPS**: place `config.yml` at the repo root (or set `CONFIG_PATH`).
- **Cloudflare Worker**: store the entire YAML as the `CONFIG_YML_CONTENT` secret (`npx wrangler secret put CONFIG_YML_CONTENT`).

## Minimal config (notification-only)

```yaml
github:
  secret: "a-long-random-secret"   # must match the GitHub webhook Secret

repositories:
  "owner/repo":
    discord: "https://discord.com/api/webhooks/XXX/YYY"
```

## Full reference

```yaml
server:
  port: 3000                       # Node server only

github:
  secret: "required-webhook-secret"
  token: ""                        # optional: PAT / fine-grained token (enrichment, digest, dashboard)
  apiBase: "https://api.github.com"
  graphqlUrl: "https://api.github.com/graphql"
  app:                             # optional: GitHub App auth (Node server)
    appId: ""
    installationId: ""
    privateKeyPath: ""             # or privateKey

telegram:
  botToken: ""                     # or env TELEGRAM_BOT_TOKEN
  chatId: ""                       # or env TELEGRAM_CHAT_ID (fallback target)

digest:
  enabled: false
  cron: "0 9 * * *"               # min hour dom month dow
  timezone: "UTC"
  lookbackHours: 24
  stalePrDays: 7
  staleIssueDays: 14
  maxItems: 10

dashboard:
  enabled: true
  path: "/dashboard"

repositories:
  "owner/repo":
    discord: "https://discord.com/api/webhooks/..."
    telegram: "-1001234567890"     # optional per-repo target (or true to use global)
    digest: true
    health: true
    notifications:
      events: ["push", "pull_request", "issues", "release", "workflow_run"]
      branches: ["main"]           # push/PR filter
      actions:
        pull_request: ["opened", "closed", "merged", "ready_for_review"]
        issues: ["opened", "closed", "reopened"]
      includeDrafts: false
      includePrereleases: false
      allowBots: true
      mentionOnFailure: true
      labels: []                   # issue/PR label filter
      paths: []                    # push path-prefix filter
```

## Repository mapping (legacy compatible)

Old string form still works:

```yaml
repositories:
  "owner/repo": "https://discord.com/api/webhooks/..."
```

The object form adds per-repo Telegram, filters and flags. Keys are case-insensitive and normalized to lowercase.

## Environment variables

| Variable | Effect |
|---|---|
| `CONFIG_PATH` | Alternate path to `config.yml` |
| `CONFIG_YML_CONTENT` | Inline YAML (full config). Preferred on Cloudflare Worker |
| `PORT` | Server port (default 3000) |
| `NODE_ENV` | `development` / `production` |
| `GITHUB_WEBHOOK_SECRET` | Fallback for `github.secret` |
| `GITHUB_TOKEN` / `GH_TOKEN` | Fallback for `github.token` |
| `GITHUB_API_BASE` / `GITHUB_GRAPHQL_URL` | GitHub API endpoints |
| `GITHUB_APP_ID`, `GITHUB_APP_INSTALLATION_ID`, `GITHUB_APP_PRIVATE_KEY(_PATH)` | GitHub App auth |
| `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` | Telegram fallback target |

## Notes

- The **Cloudflare Worker** uses the webhook-delivery path (real-time notifications). Digest/scheduler/dashboard are Node-server features.
- Never commit real secrets. Use `config.yml.example` as a template and keep `config.yml` out of git.
