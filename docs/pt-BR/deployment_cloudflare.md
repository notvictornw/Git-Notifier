# Deploy no Cloudflare Workers (recomendado)

> 🇺🇸 [English](../deployment_cloudflare.md)

O Worker é um gateway stateless em tempo real GitHub -> Discord/Telegram. O plano grátis é suficiente para atividade típica de repositórios.

## Pré-requisitos

- Conta Cloudflare
- Node.js >= 22 e npm
- Uma URL de webhook do Discord (e/ou token de bot + chat id do Telegram)

## 1) Configurar

```bash
git clone https://github.com/notvictornw/Git-Notifier.git
cd Git-Notifier
npm ci
npx wrangler login
```

Armazene a config inteira como um secret:

```bash
npx wrangler secret put CONFIG_YML_CONTENT
```

Cole (substitua os valores):

```yaml
github:
  secret: "um-segredo-longo-aleatorio"
repositories:
  "owner/repo":
    discord: "https://discord.com/api/webhooks/XXX/YYY"
```

Para Telegram, adicione `telegram.botToken` / `telegram.chatId` globalmente ou um destino `telegram` por repo (veja [configuração](configuration.md)).

## 2) Deploy

```bash
npm run build:worker
npx wrangler deploy
```

Anote a URL (ex.: `https://git-notifier.<voce>.workers.dev`).

## 3) Webhook no GitHub

Repo -> **Settings -> Webhooks -> Add webhook**:
- Payload URL: `https://git-notifier.<voce>.workers.dev/github`
- Content type: `application/json`
- Secret: o mesmo `github.secret`
- Events: "Send me everything" (ou um subconjunto)

## Verificar

- `GET https://<worker>/` retorna JSON de status.
- "Recent Deliveries" no GitHub mostra um `ping` com sucesso (200).
- A mensagem aparece no Discord/Telegram.

## Atualizar a config

Rode de novo `npx wrangler secret put CONFIG_YML_CONTENT` e faça redeploy (ou só redeploy se mudou apenas código).

## Notas

- O Worker é só notificação (`/` e `/github`). Dashboard/digest/health são recursos do servidor Node.
- Mantenha o secret longo e aleatório; nunca commite.
