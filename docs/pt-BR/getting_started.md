# Primeiros passos

> 🇺🇸 [English](../getting_started.md)

O caminho mais rápido é o **Cloudflare Worker** (grátis, sem servidor). Docker/VPS é melhor quando você quer o servidor Node (dashboard/health/digest).

## Opção A — Cloudflare Worker (recomendado)

```bash
git clone https://github.com/notvictornw/Git-Notifier.git
cd Git-Notifier
npm ci
npx wrangler login
npx wrangler secret put CONFIG_YML_CONTENT
```

Cole este YAML quando pedir (substitua os valores):

```yaml
github:
  secret: "um-segredo-longo-aleatorio"
repositories:
  "owner/repo":
    discord: "https://discord.com/api/webhooks/XXX/YYY"
```

Faça o deploy:

```bash
npm run build:worker
npx wrangler deploy
```

Depois crie o webhook no GitHub (repo -> Settings -> Webhooks -> Add webhook):
- Payload URL: `https://<seu-worker>.workers.dev/github`
- Content type: `application/json`
- Secret: o mesmo `github.secret`
- Events: "Send me everything" (ou um subconjunto)

O evento `ping` deve aparecer no Discord imediatamente.

## Opção B — Docker Compose

```bash
git clone https://github.com/notvictornw/Git-Notifier.git
cd Git-Notifier
cp config.yml.example config.yml
# edite config.yml (github.secret + repositories)
docker compose up -d --build
curl http://localhost:3000/
```

Exponha por HTTPS e aponte o webhook do GitHub para `https://SEU-DOMINIO/github`.

## Opção C — Node.js (local / VPS)

```bash
git clone https://github.com/notvictornw/Git-Notifier.git
cd Git-Notifier
npm install
npm run setup     # cria config.yml
# edite config.yml
npm run dev
```

Requer Node.js >= 22. Verifique com `curl http://localhost:3000/`.

## Próximos passos

- [Configurar o `config.yml`](configuration.md)
- [Configurar o webhook do GitHub](github_setup.md)
- [Configurar o Discord](discord_setup.md)
- [Opções de deploy](deployment.md)
