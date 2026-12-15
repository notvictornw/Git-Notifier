# Installation

> 🇧🇷 [Português (Brasil)](pt-BR/installation.md)

## Prerequisites

- **Node.js >= 22** and npm (for Node server, Worker build, or scripts).
- **Git**.
- A public HTTPS endpoint for GitHub webhooks (Cloudflare Worker URL, reverse proxy, tunnel, or PaaS URL).

## Clone

```bash
git clone https://github.com/notvictornw/Git-Notifier.git
cd Git-Notifier
```

## Node server

```bash
npm install
npm run setup   # creates config.yml from config.yml.example
# edit config.yml
npm start
```

## Cloudflare Worker

```bash
npm ci
npx wrangler login
npx wrangler secret put CONFIG_YML_CONTENT
npm run build:worker
npx wrangler deploy
```

## Docker

```bash
cp config.yml.example config.yml
# edit config.yml
docker compose up -d --build
```

Next: [configuration](configuration.md) · [GitHub setup](github_setup.md) · [deployment](deployment.md).
