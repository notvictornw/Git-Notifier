# Desenvolvimento local

> 🇺🇸 [English](../local_development.md)

## Rodar

```bash
npm install
npm run setup
# edite config.yml
npm run dev
```

## Checagens úteis

```bash
npm run check
npm test
npm run build:worker
node src/cli.js --help
node src/cli.js repos
```

## Expor um endpoint local de webhook

O GitHub precisa de uma URL pública. Opções:

```bash
ngrok http 3000
# Payload URL: https://<id>.ngrok-free.app/github
```

```bash
cloudflared tunnel --url http://localhost:3000
# Payload URL: https://<id>.trycloudflare.com/github
```

## Testar sem tráfego real do GitHub

Você pode fazer POST de um payload assinado manualmente (HMAC SHA-256 sobre o body bruto usando seu `github.secret`), mas o caminho mais fácil é um webhook real + "Recent Deliveries" -> "Redeliver" no GitHub.

## Estrutura do projeto

- `src/app.js` — bootstrap do Express
- `src/routes/*` — endpoints HTTP
- `src/services/*` — GitHub/Discord/Telegram/digest/health
- `src/events/*` — formatadores por evento
- `worker/index.js` — gateway Cloudflare Worker
- `scripts/export-site-data.mjs` — exporta dados estáticos para o site demo
- `site/` — site demo estático (GitHub Pages)
