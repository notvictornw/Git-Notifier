# Deploy on Cloudflare Workers (recommended)

> 🇧🇷 [Português (Brasil)](pt-BR/deployment_cloudflare.md)

The Worker is a stateless, real-time GitHub -> Discord/Telegram gateway. Free tier is enough for typical repo activity.

## Prerequisites

- Cloudflare account
- Node.js >= 22 and npm
- A Discord webhook URL (and/or Telegram bot token + chat id)

## 1) Configure

```bash
git clone https://github.com/notvictornw/Git-Notifier.git
cd Git-Notifier
npm ci
npx wrangler login
```

Store the full config as one secret:

```bash
npx wrangler secret put CONFIG_YML_CONTENT
```

Paste (replace values):

```yaml
github:
  secret: "a-long-random-secret"
repositories:
  "owner/repo":
    discord: "https://discord.com/api/webhooks/XXX/YYY"
```

For Telegram, add `telegram.botToken` / `telegram.chatId` globally or a per-repo `telegram` target (see [configuration](configuration.md)).

## 2) Deploy

```bash
npm run build:worker
npx wrangler deploy
```

Note the URL (e.g. `https://git-notifier.<you>.workers.dev`).

## 3) GitHub webhook

Repo -> **Settings -> Webhooks -> Add webhook**:
- Payload URL: `https://git-notifier.<you>.workers.dev/github`
- Content type: `application/json`
- Secret: the same `github.secret`
- Events: "Send me everything" (or a subset)

## Verify

- `GET https://<worker>/` returns status JSON.
- GitHub "Recent Deliveries" shows a successful `ping` (200).
- A message appears in Discord/Telegram.

## Updating config

Re-run `npx wrangler secret put CONFIG_YML_CONTENT` and redeploy (or just redeploy if only code changed).

## Notes

- The Worker is notification-only (`/` and `/github`). Dashboard/digest/health API are Node-server features.
- Keep the secret long and random; never commit it.
