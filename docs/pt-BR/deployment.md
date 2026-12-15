# Deploy

> 🇺🇸 [English](../deployment.md)

Escolha o runtime que combina com você.

> **Quer o caminho mais simples (sem servidor, sem endpoint)?** Use o [modo GitHub Actions](#github-actions-100-dentro-do-github-sem-endpoint) — roda dentro do GitHub e posta no Discord/Telegram. As opções abaixo são modos webhook-gateway (o GitHub envia um webhook para uma URL que você hospeda).

| Opção | Melhor para | Custo | Notas |
|---|---|---:|---|
| **[GitHub Actions](#github-actions-100-dentro-do-github-sem-endpoint)** | Mais simples, sem servidor/endpoint | Grátis (minutos Actions) | **Recomendado para a maioria.** Roda 100% dentro do GitHub |
| [Cloudflare Worker](deployment_cloudflare.md) | Gateway webhook, sem servidor | Grátis | Recebe webhooks em uma URL Worker |
| [Docker](deployment_docker.md) | VPS / homelab / qualquer host Docker | Grátis/self-hosted | Roda o servidor Node |
| [VPS (Node + Nginx)](deployment_vps.md) | Controle total | Grátis/self-hosted | systemd/PM2 + proxy reverso |
| [Coolify](deployment_coolify.md) | PaaS self-hosted | Grátis/self-hosted | Baseado em Docker |
| [Railway](deployment_railway.md) | PaaS gerenciado | Free tier / pago | Use env `CONFIG_YML_CONTENT` |

## Requisitos

**Modo GitHub Actions (sem endpoint):**
- Uma URL de webhook do Discord e/ou bot + chat id do Telegram guardados como **Actions secrets** do repositório.
- Sem endpoint público, sem segredo de webhook, sem servidor.

**Modos webhook gateway (Worker / Docker / VPS / PaaS):**
- Um endpoint HTTPS público que o GitHub consiga alcançar.
- Um segredo de webhook (mesmo valor no GitHub e na sua config).
- Uma URL de webhook do Discord (e/ou bot + chat id do Telegram).

## GitHub Actions (100% dentro do GitHub, sem endpoint)

A opção mais simples. Sem servidor, sem segredo de webhook, sem URL pública. Um workflow roda a cada evento do GitHub e posta no Discord/Telegram.

1. No repositório que você quer notificar, vá em **Settings -> Secrets and variables -> Actions** e adicione:
   - `DISCORD_WEBHOOK_URL` (webhook do canal Discord), e/ou
   - `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`
2. Copie [`.github/workflows/notify.yml`](../../.github/workflows/notify.yml) para esse repo (ou use a action direto):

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

Notas:
- Não precisa de `github.secret` / HMAC (o GitHub Actions já autentica o evento).
- Filtre ruído editando o bloco `on:`. Os inputs `NOTIFY_EVENTS` / `NOTIFY_BRANCHES` também são suportados.
- Defina `dry-run: "true"` para formatar sem enviar.
- Você pode fixar uma versão/tag em vez de `@main`.

Use os **modos webhook abaixo** quando precisar de um endpoint externo (ex.: receber eventos de vários repos em um só lugar, ou usar a API de health/digest/dashboard).

## Depois do deploy

1. Verifique: `curl https://SEU-DOMINIO/` retorna `{ "status": "online", ... }`.
2. Configure o webhook do GitHub para `https://SEU-DOMINIO/github` (`application/json`, seu secret).
3. Dispare um `ping` / push para confirmar a entrega.
