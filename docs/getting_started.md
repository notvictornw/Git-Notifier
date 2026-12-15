# Getting started

> 🇧🇷 [Português (Brasil)](pt-BR/getting_started.md)

The fastest path is **GitHub Actions** (100% inside GitHub, no server/endpoint). Use the **Cloudflare Worker** (free) when you want a real-time webhook gateway, or Docker/VPS when you want the Node server (dashboard/health/digest API + CLI).

## Option A - GitHub Actions (no server, recommended)

1. In the repo you want notifications for: **Settings -> Secrets and variables -> Actions** -> add `DISCORD_WEBHOOK_URL` (and/or `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`).
2. Copy [`.github/workflows/notify.yml`](../.github/workflows/notify.yml) into that repo, or create a workflow that uses this action:

```yaml
name: Notify (Discord/Telegram)
on: [push, pull_request, issues, issue_comment, release]
jobs:
  notify:
    runs-on: ubuntu-latest
    steps:
      - uses: notvictornw/Git-Notifier@main
        with:
          discord-webhook-url: ${{ secrets.DISCORD_WEBHOOK_URL }}
```

3. Push a commit / open a PR -- the notification arrives. No webhook secret, no public URL.

---


## Option A — Cloudflare Worker (recommended)

```bash
git clone https://github.com/notvictornw/Git-Notifier.git
cd Git-Notifier
npm ci
npx wrangler login
npx wrangler secret put CONFIG_YML_CONTENT
```

Paste this YAML when prompted (replace values):

```yaml
github:
  secret: "a-long-random-secret"
repositories:
  "owner/repo":
    discord: "https://discord.com/api/webhooks/XXX/YYY"
```

Deploy:

```bash
npm run build:worker
npx wrangler deploy
```

Then add a GitHub webhook (repo -> Settings -> Webhooks -> Add webhook):
- Payload URL: `https://<your-worker>.workers.dev/github`
- Content type: `application/json`
- Secret: the same `github.secret`
- Events: "Send me everything" (or a subset)

A `ping` event should appear in Discord immediately.

## Option B — Docker Compose

```bash
git clone https://github.com/notvictornw/Git-Notifier.git
cd Git-Notifier
cp config.yml.example config.yml
# edit config.yml (github.secret + repositories)
docker compose up -d --build
curl http://localhost:3000/
```

Expose over HTTPS and point the GitHub webhook to `https://YOUR-DOMAIN/github`.

## Option C — Node.js (local / VPS)

```bash
git clone https://github.com/notvictornw/Git-Notifier.git
cd Git-Notifier
npm install
npm run setup     # creates config.yml
# edit config.yml
npm run dev
```

Requires Node.js >= 22. Verify with `curl http://localhost:3000/`.

## Next steps

- [Configure `config.yml`](configuration.md)
- [Set up the GitHub webhook](github_setup.md)
- [Set up Discord](discord_setup.md)
- [Deployment options](deployment.md)
