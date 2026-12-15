# Git Notifier

Gateway **stateless** e em tempo real: recebe webhooks do GitHub e envia notificações para **Discord** e/ou **Telegram**. Sem dashboard próprio, sem banco, sem estado — só o encaminhamento da notificação.

- **Tempo real**: o GitHub chama seu endpoint no momento do evento (webhook push).
- **Grátis para rodar**: funciona no free tier do Cloudflare Workers (ou Docker/VPS).
- **Plug-and-play**: você configura 3 coisas (secret, URL do Discord/Telegram, webhook do GitHub) e pronto.
- **Foco em notificação**. Se você quiser um site/painel, o projeto exporta dados em JSON (`scripts/export-site-data.mjs`) que você pode consumir no seu próprio site — o [`site/`](./site/) deste repositório é um exemplo (demo: https://notvictornw.github.io/Git-Notifier/).

## Como funciona

```
GitHub (webhook) -> seu endpoint (/webhooks/github) -> Discord / Telegram
```

O endpoint valida a assinatura HMAC (`X-Hub-Signature-256`) com o seu secret e só então entrega a mensagem. Os mesmos formatadores de evento são usados nos dois modos de execução.

## Quickstart A — Cloudflare Worker (recomendado: grátis, tempo real, sem servidor)

Roda no free tier (100k req/dia, muito acima do volume de webhooks). Não precisa de máquina ligada.

**1. Pré-requisitos:** Node >= 22 e uma conta Cloudflare (free).

**2. Clone e instale:**
```bash
git clone https://github.com/notvictornw/Git-Notifier.git
cd Git-Notifier
npm ci
```

**3. Crie o `config.yml`** a partir do exemplo e edite:
```bash
cp config.yml.example config.yml
```
```yaml
github:
  secret: "uma-senha-longa-aleatoria"   # mesma senha que você vai colocar no GitHub

# Opcional: destino Telegram global
# telegram:
#   botToken: "123456:ABC-DEF..."
#   chatId: "-1001234567890"

repositories:
  "seu-usuario/seu-repo":
    discord: "https://discord.com/api/webhooks/XXX/YYY"  # webhook do canal Discord
    # telegram: "-1001234567890"   # opcional: também envia pro Telegram
```

**4. Publique o Worker e envie o config como secret:**
```bash
npx wrangler login
npm run build:worker
npx wrangler deploy
npx wrangler secret put CONFIG_YML_CONTENT < config.yml
```
Anote a URL do worker (ex.: `https://git-notifier.<sua-conta>.workers.dev`).

**5. Configure o webhook no GitHub** (para cada repo que você mapeou):
- Repo → **Settings → Webhooks → Add webhook**
- **Payload URL:** `https://git-notifier.<sua-conta>.workers.dev/webhooks/github`
- **Content type:** `application/json`
- **Secret:** a mesma senha do `github.secret`
- **Which events:** “Send me everything” (ou selecione os eventos que quiser)
- Salve. O GitHub envia um `ping` — você deve receber a confirmação no Discord/Telegram.

Pronto. A partir daí cada evento chega em tempo real.

> Variáveis opcionais do Worker: `NOTIFY_BRANCHES` (CSV, default `main`; deixe vazio para aceitar qualquer branch nos eventos de push/workflow) e `MAX_DISCORD_EMBEDS_PER_MESSAGE` (default `10`).

## Quickstart B — Docker / Node (VPS ou host de container)

Modo completo (Node). Útil se você quer rodar em VPS/Render/Fly/Railway/Coolify ou junto de outros serviços.

```bash
git clone https://github.com/notvictornw/Git-Notifier.git
cd Git-Notifier
cp config.yml.example config.yml   # edite secret + repositories
docker compose up -d               # sobe na porta 3000
```

O endpoint fica em `http://SEU-HOST:3000/webhooks/github`. Exponha-o (proxy/reverse proxy/túnel) e cadastre essa URL no webhook do GitHub (mesmo passo 5 acima).

Sem Docker:
```bash
npm ci
cp config.yml.example config.yml
npm run start                      # PORT=3000 por padrão
```

> O servidor Node também traz endpoints opcionais de health/digest/dashboard (`dashboard.enabled: true` no config), mas o foco do projeto é notificação. Para tempo real grátis e sem manutenção, prefira o Worker (Quickstart A).

## Configuração (`config.yml`)

Veja [`config.yml.example`](./config.yml.example) (comentado). Campos principais:

- `github.secret` (**obrigatório**): valida a assinatura do webhook.
- `repositories`: mapa `"owner/repo"` → destino.
  - string: URL do webhook do Discord (forma curta, compatível);
  - objeto: `{ discord, telegram, notifications }` (recomendado).
- `telegram.botToken` / `telegram.chatId`: padrão para Telegram (ou por repo).
- `notifications`: filtros globais/por repo (`only`, `ignore`, `severities`, menções, quiet hours).

Segredos: nunca commite `config.yml` com valores reais. No Worker o config vai como secret (`CONFIG_YML_CONTENT`); no Node/Docker use `config.yml` montado ou variáveis de ambiente (`.env.example`).

## Eventos suportados

`push`, `pull_request`, `pull_request_review`, `pull_request_review_comment`, `issues`, `issue_comment`, `release`, `create`, `delete`, `fork`, `watch` (star), `workflow_run`, `workflow_job`, `check_run`, `check_suite`, `discussion`, `discussion_comment`, `deployment`, `deployment_status`, `dependabot_alert`, `secret_scanning_alert`, `ping` e mais (ver `src/handlers/`). Selecione “Send me everything” no GitHub para cobrir tudo.

## Usar os dados em um site próprio (sem dashboard embutido)

Este projeto não hospeda dashboard. Em vez disso, ele **exporta dados** para você montar o que quiser:

```bash
# gera site/data/live.json com saúde dos seus repos públicos
GITHUB_OWNER=seu-usuario node scripts/export-site-data.mjs
```

O formato é um JSON com `exportedAt`, `owner` e `reports[]` (score, métricas de PRs/issues/workflows, listas). O [`site/`](./site/) deste repo é um exemplo real que consome `./data/live.json` (demo estática no GitHub Pages). Você pode copiar o padrão para qualquer site (Next.js/Astro/Vite/HTML).

Para manter o JSON atualizado no seu próprio repo, agende um workflow (cron) que rode o script e publique/commite o `live.json` (o workflow deste repo faz isso a cada 6h).

## Desenvolvimento

```bash
npm test          # testes (node --test)
npm run check     # checagem de sintaxe
npm run build:worker
```

Estrutura: `src/handlers/` (formatadores de evento), `worker/` (entrada Cloudflare), `src/` (servidor Node/adapters), `scripts/export-site-data.mjs` (export de dados).

## Licença

[MIT](./LICENSE) — © notvictornw
