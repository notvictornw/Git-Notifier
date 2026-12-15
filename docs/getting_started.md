# Getting started

> 🇧🇷 [Português (Brasil)](pt-BR/getting_started.md)

The fastest path is the **Cloudflare Worker** (free, no server). Docker/VPS is best when you want the Node server (dashboard/health/digest API).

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
