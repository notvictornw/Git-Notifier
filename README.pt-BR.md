# Git Notifier

Notificações em tempo real de webhooks do GitHub para **Discord** e/ou **Telegram**. Stateless, plug-and-play e grátis para rodar.

- **Tempo real**: o GitHub chama seu endpoint no momento do evento (webhook push).
- **Foco em notificação**: webhook do GitHub -> seu endpoint -> Discord/Telegram. Sem banco, sem fila.
- **Três formas de rodar (escolha uma)**:
  - **GitHub Actions** (mais simples, **100% dentro do GitHub**, sem servidor/endpoint) — roda a cada evento do GitHub e posta no Discord/Telegram.
  - **Cloudflare Worker** (grátis) — gateway webhook em tempo real (GitHub -> URL do Worker -> Discord/Telegram).
  - **Servidor Node.js / Docker / VPS** — mesmo gateway, mais API/CLI opcionais de health/digest/dashboard.
- **Configuração plug-and-play**: um único `config.yml` (ou um secret `CONFIG_YML_CONTENT` na Cloudflare).

> 🇺🇸 [Read in English](README.md)

## Como funciona

`
Evento do GitHub -> Git Notifier (roteia + formata) -> Discord / Telegram
`

- **Modo GitHub Actions:** o payload do evento é lido dentro do workflow (sem endpoint público, sem segredo HMAC).
- **Modo webhook (Worker / Node / Docker):** o GitHub faz POST em POST /github, a assinatura HMAC (X-Hub-Signature-256) é verificada e então o evento é formatado e entregue.

## Início rápido (GitHub Actions, 100% dentro do GitHub)

A forma mais simples. Sem servidor, sem endpoint público, sem Cloudflare.

1. No seu repositório GitHub: **Settings -> Secrets and variables -> Actions** -> crie o secret DISCORD_WEBHOOK_URL (URL do webhook do canal Discord). (Opcional: TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID + TELEGRAM_THREAD_ID opcional para t?pico de f?rum / message_thread_id.)
2. Crie o arquivo .github/workflows/notify.yml:

`yaml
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
`

Pronto: a cada evento, o workflow roda e envia a notificação. Não precisa configurar webhook nem segredo HMAC. O GITHUB_TOKEN é gerenciado pelo próprio GitHub Actions.

> Nota: este modo roda *dentro* do GitHub Actions. Para notificações em tempo real via webhook para um endpoint seu (ou para usar o gateway/CLI), use o modo Cloudflare Worker ou Node/Docker abaixo.

## Início rápido (Cloudflare Worker, grátis)

Sem servidor para manter. Você precisa de uma conta Cloudflare e de um repo no GitHub.

1. **Crie um webhook do Discord** (canal -> Editar Canal -> Integrações -> Webhooks -> copiar URL).
2. **Faça o deploy do worker:**
   ```bash
   git clone https://github.com/notvictornw/Git-Notifier.git
   cd Git-Notifier
   npm ci
   npx wrangler login
   npx wrangler secret put CONFIG_YML_CONTENT
   ```
   Cole este YAML como valor do secret (troque os valores):
   ```yaml
   github:
     secret: "um-segredo-longo-que-voce-escolher"
   repositories:
     "seu-usuario/seu-repo":
       discord: "https://discord.com/api/webhooks/XXX/YYY"
   ```
   Depois faça o deploy:
   ```bash
   npm run build:worker
   npx wrangler deploy
   ```
   Anote a URL do worker, ex.: `https://git-notifier.<voce>.workers.dev`.
3. **Adicione o webhook no GitHub** (repo -> Settings -> Webhooks -> Add webhook):
   - Payload URL: `https://git-notifier.<voce>.workers.dev/github`
   - Content type: `application/json`
   - Secret: o mesmo `github.secret` que você escolheu
   - Events: "Send me everything" (ou escolha na lista de eventos suportados)
4. O GitHub envia um `ping` — deve aparecer uma mensagem no Discord. Pronto.

## Início rápido (Docker / self-host)

```bash
git clone https://github.com/notvictornw/Git-Notifier.git
cd Git-Notifier
cp config.yml.example config.yml
# edite config.yml: github.secret + repositories.<owner/repo>.discord
docker compose up -d --build
curl http://localhost:3000/   # {"status":"online",...}
```

Exponha por HTTPS e aponte o webhook do GitHub para `https://SEU-DOMINIO/github`. Veja [docs de deploy](docs/pt-BR/deployment.md).

## Início rápido (Node.js)

```bash
git clone https://github.com/notvictornw/Git-Notifier.git
cd Git-Notifier
npm install
npm run setup        # cria o config.yml a partir do exemplo
# edite o config.yml
npm run dev          # ou: npm start
```

Requer Node.js **>= 22**.

## Configuração

`config.yml` mínimo:

```yaml
github:
  secret: "um-segredo-longo"

repositories:
  "owner/repo":
    discord: "https://discord.com/api/webhooks/XXX/YYY"
    # telegram: "-1001234567890"   # opcional: destino Telegram por repo
```

- A chave de `repositories` é `owner/repo` (case-insensitive).
- O valor pode ser uma **string** (URL do webhook do Discord, compatível com o formato antigo) ou um **objeto** com destinos `discord` / `telegram`.
- Telegram global opcional: `telegram.botToken` + `telegram.chatId` (ou env `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID`).
- O Worker da Cloudflare lê o YAML inteiro do secret `CONFIG_YML_CONTENT`. O servidor Node lê `config.yml` (ou `CONFIG_PATH` / `CONFIG_YML_CONTENT`).

Referência completa: [docs/pt-BR/configuration.md](docs/pt-BR/configuration.md) · exemplo: [`config.yml.example`](config.yml.example).

## Eventos suportados

`ping`, `push`, `pull_request`, `pull_request_review`, `pull_request_review_comment`, `issues`, `issue_comment`, `commit_comment`, `release`, `create`, `delete`, `fork`, `watch`, `discussion`, `discussion_comment`, `workflow_run`, `workflow_job`, `deployment`, `deployment_status` (+ `check_run` / `check_suite` / `status` no servidor Node).

Detalhes: [docs/pt-BR/events.md](docs/pt-BR/events.md).

## Discord & Telegram

- **Discord**: crie um webhook no canal de destino e cole a URL em `repositories.<owner/repo>.discord`. Veja [docs/pt-BR/discord_setup.md](docs/pt-BR/discord_setup.md).
- **Telegram**: crie um bot com o @BotFather, pegue o chat id, defina `telegram.botToken`/`telegram.chatId` (ou por repo `telegram`). O servidor Node também resolve `telegram.chat` por @username.

## Endpoints HTTP (servidor Node)

| Método | Caminho | Função |
|---|---|---|
| GET | `/` | Status do serviço |
| POST | `/github` | Recebe webhooks do GitHub |
| GET | `/api/status` | Status detalhado / rate limit |
| GET | `/api/health?repo=owner/repo` | Saúde do repositório (requer token da API GitHub) |
| GET | `/api/digest?repo=owner/repo` | Digest (requer token da API GitHub) |
| POST | `/api/digest` | Gerar/enviar digest |
| GET | `/api/repos` | Repositórios configurados |
| GET | `/dashboard` | UI de dashboard opcional |

O Worker da Cloudflare expõe `GET /` e `POST /github` (somente notificação).

## Usando os dados no seu próprio site

O projeto foca em notificações. Se quiser alimentar um site/dashboard, exporte dados no build com `scripts/export-site-data.mjs` (usa a API do GitHub, somente leitura) e publique o JSON gerado como asset estático — veja a demo em `site/` e o workflow `update-live-data`.

## Documentação

- [Primeiros passos](docs/pt-BR/getting_started.md) · [Instalação](docs/pt-BR/installation.md) · [Configuração](docs/pt-BR/configuration.md)
- [Deploy](docs/pt-BR/deployment.md) ( [Cloudflare Worker](docs/pt-BR/deployment_cloudflare.md) · [Docker](docs/pt-BR/deployment_docker.md) · [VPS](docs/pt-BR/deployment_vps.md) · [Coolify](docs/pt-BR/deployment_coolify.md) · [Railway](docs/pt-BR/deployment_railway.md) )
- [Configuração no GitHub](docs/pt-BR/github_setup.md) · [Configuração no Discord](docs/pt-BR/discord_setup.md) · [Eventos](docs/pt-BR/events.md)
- [Arquitetura](docs/pt-BR/architecture.md) · [API](docs/pt-BR/api.md) · [Solução de problemas](docs/pt-BR/troubleshooting.md) · [Desenvolvimento local](docs/pt-BR/local_development.md)

## Segurança

- Assinaturas de webhook verificadas com HMAC SHA-256 (`X-Hub-Signature-256`) em comparação timing-safe.
- Nunca commite segredos (`config.yml`, tokens, chaves privadas). Use `config.yml.example` como modelo.
- Reporte vulnerabilidades de forma privada — veja [SECURITY.md](SECURITY.md).

## Contribuindo

Veja [CONTRIBUTING.md](CONTRIBUTING.md). Siga o [Código de Conduta](CODE_OF_CONDUCT.md).

## Licença

[MIT](LICENSE) © notvictor
