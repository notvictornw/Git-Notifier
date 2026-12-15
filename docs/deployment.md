# Deployment

> 🇧🇷 [Português (Brasil)](pt-BR/deployment.md)

Pick the runtime that fits you.

> **Want the simplest path (no server, no endpoint)?** Use [GitHub Actions mode](#github-actions-100-inside-github-no-endpoint) — it runs inside GitHub and posts to Discord/Telegram. The options below are webhook-gateway modes (GitHub sends a webhook to a URL you host).

| Option | Best for | Cost | Notes |
|---|---|---:|---|
| **[GitHub Actions](#github-actions-100-inside-github-no-endpoint)** | Simplest, no server/endpoint | Free (Actions minutes) | **Recommended for most users.** Runs 100% inside GitHub |
| [Cloudflare Worker](deployment_cloudflare.md) | Real-time webhook gateway, no server | Free | Receives webhooks at a Worker URL |
| [Docker](deployment_docker.md) | VPS / homelab / any Docker host | Free/self-hosted | Runs the Node server |
| [VPS (Node + Nginx)](deployment_vps.md) | Full control | Free/self-hosted | systemd/PM2 + reverse proxy |
| [Coolify](deployment_coolify.md) | Self-hosted PaaS | Free/self-hosted | Docker-based |
| [Railway](deployment_railway.md) | Managed PaaS | Free tier / paid | Use `CONFIG_YML_CONTENT` env |

## Requirements

**GitHub Actions mode (no endpoint):**
- A Discord webhook URL and/or Telegram bot + chat id stored as repo **Actions secrets**.
- No public endpoint, no webhook secret, no server.

**Webhook gateway modes (Worker / Docker / VPS / PaaS):**
- A public HTTPS endpoint GitHub can reach.
- A GitHub webhook secret (same value in GitHub and in your config).
- A Discord webhook URL (and/or Telegram bot + chat id).

## GitHub Actions (100% inside GitHub, no endpoint)

The simplest option. No server, no webhook secret, no public URL. A workflow runs on each GitHub event and posts to Discord/Telegram.

1. In the repo you want notifications for, go to **Settings -> Secrets and variables -> Actions** and add:
   - `DISCORD_WEBHOOK_URL` (Discord channel webhook), and/or
   - `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`
2. Copy [`.github/workflows/notify.yml`](../.github/workflows/notify.yml) into that repo (or use the action directly):

```yaml
name: Notify (Discord/Telegram)
on:
  push:
  pull_request:
    types: [opened, closed, reopened, ready_for_review, synchronize]
  issues:
    types: [opened, closed, reopened]
  issue_comment:
    types: [created]
  release:
    types: [published, released]
  create:
  delete:

jobs:
  notify:
    runs-on: ubuntu-latest
    steps:
      - name: Send notification
        uses: notvictornw/Git-Notifier@main
        with:
          discord-webhook-url: ${{ secrets.DISCORD_WEBHOOK_URL }}
          telegram-bot-token: ${{ secrets.TELEGRAM_BOT_TOKEN }}
          telegram-chat-id: ${{ secrets.TELEGRAM_CHAT_ID }}
```

Notes:
- No `github.secret` / HMAC is needed (GitHub Actions already authenticates the event).
- Filter noise by editing the `on:` block. `NOTIFY_EVENTS` / `NOTIFY_BRANCHES` inputs are also supported.
- Set `dry-run: "true"` to format without sending.
- You can also pin a version/tag instead of `@main`.

Use the **webhook modes below** when you need an external endpoint (e.g. to receive events from many repos into one place, or to use the health/digest/dashboard API).

## After deploying

1. Verify: `curl https://YOUR-DOMAIN/` returns `{ "status": "online", ... }`.
2. Configure the GitHub webhook to `https://YOUR-DOMAIN/github` (`application/json`, your secret).
3. Trigger a `ping` / push to confirm delivery.
