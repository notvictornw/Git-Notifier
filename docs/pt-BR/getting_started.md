# Primeiros passos

> 🇺🇸 [English](../getting_started.md)

O caminho mais rápido é o **GitHub Actions** (100% dentro do GitHub, sem servidor/endpoint). Use o **Cloudflare Worker** (grátis) quando quiser um gateway de webhook em tempo real, ou Docker/VPS quando quiser o servidor Node (dashboard/health/digest API + CLI).

## Opção A - GitHub Actions (sem servidor, recomendado)

1. No repositório que você quer notificar: **Settings -> Secrets and variables -> Actions** -> adicione `DISCORD_WEBHOOK_URL` (e/ou `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`).
2. Copie [`.github/workflows/notify.yml`](../../.github/workflows/notify.yml) para esse repo, ou crie um workflow usando esta action:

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

3. Faça um push / abra um PR — a notificação chega. Sem segredo de webhook, sem URL pública.

---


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
