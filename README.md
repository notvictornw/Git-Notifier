# Git Notifier

Real-time GitHub webhook notifications to **Discord** and/or **Telegram**. Stateless, plug-and-play, free to run.

- **Real-time**: GitHub calls your endpoint the moment an event happens (webhook push).
- **Notification-first**: GitHub webhook -> your endpoint -> Discord/Telegram. No database, no queue service.
- **Three ways to run it (pick one)**:
  - **GitHub Actions** (simplest, **100% inside GitHub**, no server/endpoint) — runs on each GitHub event and posts to Discord/Telegram.
  - **Cloudflare Worker** (free) — pure notification gateway.
  - **Node.js server / Docker / VPS** — same gateway, plus optional health/digest/dashboard API and CLI.
- **Plug-and-play config**: a single `config.yml` (or one `CONFIG_YML_CONTENT` secret on Cloudflare).

> 🇧🇷 [Leia em Português (Brasil)](README.pt-BR.md)

## How it works

`
GitHub event -> Git Notifier (route + format) -> Discord / Telegram
`

- **GitHub Actions mode:** the event payload is read inside the workflow (no public endpoint, no HMAC secret needed).
- **Webhook mode (Worker / Node / Docker):** GitHub POSTs to POST /github, the HMAC signature (X-Hub-Signature-256) is verified, then the event is formatted and delivered.

## Quick start (GitHub Actions, 100% inside GitHub — no endpoint)

The simplest option: no server, no Cloudflare Worker, no public URL. A GitHub Actions workflow runs on each event and posts to Discord/Telegram.

1. **Add secrets** in your repo: **Settings -> Secrets and variables -> Actions**
   - `DISCORD_WEBHOOK_URL` (Discord channel webhook), and/or
   - `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID` (+ optional `TELEGRAM_THREAD_ID` for a forum topic / `message_thread_id`)
2. **Add a workflow** `.github/workflows/notify.yml`:

```yaml
name: Notify (Discord/Telegram)
on:
  push:
  pull_request:
    types: [opened, closed, reopened, ready_for_review]
  issues:
    types: [opened, closed, reopened]
  issue_comment:
    types: [created]
  release:
    types: [published]

jobs:
  notify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci --omit=dev --ignore-scripts
      - name: Send notification
        env:
          GITHUB_TOKEN: ${{ github.token }}
          DISCORD_WEBHOOK_URL: ${{ secrets.DISCORD_WEBHOOK_URL }}
          TELEGRAM_BOT_TOKEN: ${{ secrets.TELEGRAM_BOT_TOKEN }}
          TELEGRAM_CHAT_ID: ${{ secrets.TELEGRAM_CHAT_ID }}
        run: node src/notify-action.js
```

That's it — push an event and the notification arrives. You can also pin to this repo's action (`uses: notvictornw/Git-Notifier@main`) or copy `src/notify-action.js` into your own repo. See [deployment docs](docs/deployment.md#github-actions-100-inside-github-no-endpoint).

## Quick start (GitHub Actions, 100% inside GitHub — no endpoint)

The simplest option: no server, no Cloudflare Worker, no public URL. A GitHub Actions workflow runs on each event and posts to Discord/Telegram.

1. **Add secrets** in your repo: **Settings -> Secrets and variables -> Actions**
   - `DISCORD_WEBHOOK_URL` (Discord channel webhook), and/or
   - `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID` (+ optional `TELEGRAM_THREAD_ID` for a forum topic / `message_thread_id`)
2. **Add a workflow** `.github/workflows/notify.yml`:

```yaml
name: Notify (Discord/Telegram)
on:
  push:
  pull_request:
    types: [opened, closed, reopened, ready_for_review]
  issues:
    types: [opened, closed, reopened]
  issue_comment:
    types: [created]
  release:
    types: [published]

jobs:
  notify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci --omit=dev --ignore-scripts
      - name: Send notification
        env:
          GITHUB_TOKEN: ${{ github.token }}
          DISCORD_WEBHOOK_URL: ${{ secrets.DISCORD_WEBHOOK_URL }}
          TELEGRAM_BOT_TOKEN: ${{ secrets.TELEGRAM_BOT_TOKEN }}
          TELEGRAM_CHAT_ID: ${{ secrets.TELEGRAM_CHAT_ID }}
        run: node src/notify-action.js
```

That's it — push an event and the notification arrives. You can also pin to this repo's action (`uses: notvictornw/Git-Notifier@main`) or copy `src/notify-action.js` into your own repo. See [deployment docs](docs/deployment.md#github-actions-100-inside-github-no-endpoint).

## Quick start (Cloudflare Worker, free)

No server to maintain. You need a Cloudflare account and a GitHub repo.

1. **Create a Discord webhook** (channel -> Edit Channel -> Integrations -> Webhooks -> copy URL).
2. **Deploy the worker:**
   ```bash
   git clone https://github.com/notvictornw/Git-Notifier.git
   cd Git-Notifier
   npm ci
   npx wrangler login
   npx wrangler secret put CONFIG_YML_CONTENT
   ```
   Paste this YAML as the secret value (replace values):
   ```yaml
   github:
     secret: "a-long-random-secret-you-choose"
   repositories:
     "your-user/your-repo":
       discord: "https://discord.com/api/webhooks/XXX/YYY"
   ```
   Then deploy:
   ```bash
   npm run build:worker
   npx wrangler deploy
   ```
   Note the worker URL, e.g. `https://git-notifier.<you>.workers.dev`.
3. **Add the GitHub webhook** (repo -> Settings -> Webhooks -> Add webhook):
   - Payload URL: `https://git-notifier.<you>.workers.dev/github`
   - Content type: `application/json`
   - Secret: the same `github.secret` you chose
   - Events: "Send me everything" (or pick from the supported list)
4. GitHub sends a `ping` — you should see a message in Discord. Done.

## Quick start (Docker / self-host)

```bash
git clone https://github.com/notvictornw/Git-Notifier.git
cd Git-Notifier
cp config.yml.example config.yml
# edit config.yml: github.secret + repositories.<owner/repo>.discord
docker compose up -d --build
curl http://localhost:3000/   # {"status":"online",...}
```

Expose it over HTTPS and point the GitHub webhook to `https://YOUR-DOMAIN/github`. See [deployment docs](docs/deployment.md).

## Quick start (Node.js)

```bash
git clone https://github.com/notvictornw/Git-Notifier.git
cd Git-Notifier
npm install
npm run setup        # creates config.yml from the example
# edit config.yml
npm run dev          # or: npm start
```

Requires Node.js **>= 22**.

## Configuration

Minimal `config.yml`:

```yaml
github:
  secret: "a-long-random-secret"

repositories:
  "owner/repo":
    discord: "https://discord.com/api/webhooks/XXX/YYY"
    # telegram: "-1001234567890"   # optional per-repo Telegram target
```

- `repositories` key is `owner/repo` (case-insensitive).
- Value can be a **string** (Discord webhook URL, legacy/compatible) or an **object** with `discord` / `telegram` targets.
- Optional global Telegram: `telegram.botToken` + `telegram.chatId` (or env `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID`).
- Cloudflare Worker reads the whole YAML from the `CONFIG_YML_CONTENT` secret. The Node server reads `config.yml` (or `CONFIG_PATH` / `CONFIG_YML_CONTENT`).

Full reference: [docs/configuration.md](docs/configuration.md) · example: [`config.yml.example`](config.yml.example).

## Supported events

`ping`, `push`, `pull_request`, `pull_request_review`, `pull_request_review_comment`, `issues`, `issue_comment`, `commit_comment`, `release`, `create`, `delete`, `fork`, `watch`, `discussion`, `discussion_comment`, `workflow_run`, `workflow_job`, `deployment`, `deployment_status` (+ `check_run` / `check_suite` / `status` on the Node server).

Details: [docs/events.md](docs/events.md).

## Discord & Telegram

- **Discord**: create a webhook in the target channel and paste the URL into `repositories.<owner/repo>.discord`. See [docs/discord_setup.md](docs/discord_setup.md).
- **Telegram**: create a bot via @BotFather, get the chat id, set `telegram.botToken`/`telegram.chatId` (or per-repo `telegram`). The Node server can also resolve `telegram.chat` by @username.

## HTTP endpoints (Node server)

| Method | Path | Purpose |
|---|---|---|
| GET | `/` | Service status |
| POST | `/github` | GitHub webhook receiver |
| GET | `/api/status` | Detailed status / rate limit |
| GET | `/api/health?repo=owner/repo` | Repository health report (needs GitHub API token) |
| GET | `/api/digest?repo=owner/repo` | Digest (needs GitHub API token) |
| POST | `/api/digest` | Generate/send digest |
| GET | `/api/repos` | Configured repositories |
| GET | `/dashboard` | Optional dashboard UI |

The Cloudflare Worker exposes `GET /` and `POST /github` (notification-only).

## Using the data on your own site

This project focuses on notifications. If you want to power a site/dashboard, export data at build time with `scripts/export-site-data.mjs` (uses the GitHub API, read-only) and publish the generated JSON as a static asset — see the `site/` demo and the `update-live-data` workflow.

## Documentation

- [Getting started](docs/getting_started.md) · [Installation](docs/installation.md) · [Configuration](docs/configuration.md)
- [Deployment](docs/deployment.md) ( [Cloudflare Worker](docs/deployment_cloudflare.md) · [Docker](docs/deployment_docker.md) · [VPS](docs/deployment_vps.md) · [Coolify](docs/deployment_coolify.md) · [Railway](docs/deployment_railway.md) )
- [GitHub setup](docs/github_setup.md) · [Discord setup](docs/discord_setup.md) · [Events](docs/events.md)
- [Architecture](docs/architecture.md) · [API](docs/api.md) · [Troubleshooting](docs/troubleshooting.md) · [Local development](docs/local_development.md)

🇧🇷 Documentação em português: [README.pt-BR.md](README.pt-BR.md) · [docs/pt-BR/](docs/pt-BR/).

## Security

- Webhook signatures are verified with HMAC SHA-256 (`X-Hub-Signature-256`) using timing-safe comparison.
- Never commit secrets (`config.yml`, tokens, private keys). Use `config.yml.example` as a template.
- Report vulnerabilities privately — see [SECURITY.md](SECURITY.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Please follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## License

[MIT](LICENSE) © notvictor
