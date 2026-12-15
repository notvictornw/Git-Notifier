# Instalação

> 🇺🇸 [English](../installation.md)

## Pré-requisitos

- **Node.js >= 22** e npm (para servidor Node, build do Worker ou scripts).
- **Git**.
- Um endpoint HTTPS público para webhooks do GitHub (URL do Worker Cloudflare, proxy reverso, túnel ou URL de PaaS).

## Clonar

```bash
git clone https://github.com/notvictornw/Git-Notifier.git
cd Git-Notifier
```

## Servidor Node

```bash
npm install
npm run setup   # cria config.yml a partir de config.yml.example
# edite config.yml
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
# edite config.yml
docker compose up -d --build
```

Próximo: [configuração](configuration.md) · [setup do GitHub](github_setup.md) · [deploy](deployment.md).
