# Local development

> 🇧🇷 [Português (Brasil)](pt-BR/local_development.md)

## Run

```bash
npm install
npm run setup
# edit config.yml
npm run dev
```

## Useful checks

```bash
npm run check
npm test
npm run build:worker
node src/cli.js --help
node src/cli.js repos
```

## Expose a local webhook endpoint

GitHub needs a public URL. Options:

```bash
ngrok http 3000
# Payload URL: https://<id>.ngrok-free.app/github
```

```bash
cloudflared tunnel --url http://localhost:3000
# Payload URL: https://<id>.trycloudflare.com/github
```

## Test without real GitHub traffic

You can POST a signed payload manually (HMAC SHA-256 over the raw body using your `github.secret`), but the easiest path is a real webhook + GitHub "Recent Deliveries" -> "Redeliver".

## Project layout

- `src/app.js` — Express bootstrap
- `src/routes/*` — HTTP endpoints
- `src/services/*` — GitHub/Discord/Telegram/digest/health
- `src/events/*` — per-event formatters
- `worker/index.js` — Cloudflare Worker gateway
- `scripts/export-site-data.mjs` — static data export for the demo site
- `site/` — static demo site (GitHub Pages)
