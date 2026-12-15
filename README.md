# Git Notifier

Gateway de webhooks do GitHub para Discord e Telegram, com enriquecimento via GitHub API, digest e painel de saúde de repositórios.

O projeto recebe webhooks do GitHub em um servidor Express (ou em uma variante Cloudflare Worker), valida a assinatura HMAC (`X-Hub-Signature-256`), identifica o repositório configurado, formata o evento e envia a notificação. Quando a API do GitHub está configurada (token ou GitHub App), os handlers podem adicionar contexto como checks, diff, reviewers e labels.

## O que inclui

- **Webhook GitHub**: endpoint `POST /github` com validação de assinatura e roteamento por repositório.
- **Notificações**: envio para Discord e/ou Telegram por mapeamento de repositório.
- **Enriquecimento (opcional)**: consultas à GitHub API (REST/GraphQL, PAT ou GitHub App) para complementar eventos.
- **Digest**: resumo de PRs/issues/workflows por período (`/api/digest`, agendador opcional).
- **Health/dashboard**: status JSON em `/`, painel em `/dashboard` (quando habilitado) e APIs `/api/status`, `/api/repos`, `/api/overview`, `/api/repos/:name/health`, `/api/digest`.
- **CLI**: `health`, `digest` e `repos` (saída texto ou `--json`; `digest --send` envia).
- **Worker Cloudflare**: entrada `worker/index.js` para roteamento de webhook com a mesma formatação de handlers.

## Requisitos

- Node.js `>= 22` (ver `package.json`)
- Um webhook do GitHub apontando para o servidor
- Pelo menos um destino: webhook do Discord ou bot/chat do Telegram

## Início rápido

```bash
git clone https://github.com/notvictornw/Git-Notifier.git
cd Git-Notifier
npm install
cp .env.example .env
cp config.yml.example config.yml
npm run dev
```

O servidor sobe por padrão na porta `3000` (`PORT`). Endpoints locais úteis:

- `GET /` — status do serviço (GitHub/config/Telegram/digest/dashboard/repos)
- `POST /github` — recebe webhooks do GitHub
- `GET /dashboard` — painel web (quando `dashboard.enabled: true`)
- `GET /api/repos` — repositórios configurados
- `GET /api/health?repo=owner/repo` — relatório de saúde
- `GET /api/digest?repo=owner/repo&format=json` — digest (use `send=true` para enviar)

## Configuração

### Variáveis de ambiente (`.env`)

- `GITHUB_WEBHOOK_SECRET` (obrigatório): segredo do webhook GitHub.
- `PORT` (opcional, padrão `3000`).
- `CONFIG_PATH` (opcional): caminho para o YAML.
- `GITHUB_TOKEN` (opcional): PAT para enriquecimento/API.
- `GITHUB_APP_ID`, `GITHUB_APP_PRIVATE_KEY_PATH` (ou `GITHUB_APP_PRIVATE_KEY`), `GITHUB_APP_INSTALLATION_ID` (opcionais): autenticação como GitHub App.
- `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` (opcionais): fallback/global do Telegram.
- `DIGEST_ENABLED`, `DIGEST_CRON`, `DIGEST_TIMEZONE`, `DASHBOARD_ENABLED` (opcionais).

### `config.yml`

O `config.yml` define os repositórios monitorados e opções de digest/dashboard. Exemplo mínimo:

```yaml
github:
  secret: "troque-este-segredo"

repositories:
  "owner/repo":
    discord: "https://discord.com/api/webhooks/..."
    digest: true
    health: true

digest:
  enabled: false
  cron: "0 9 * * 1-5"
  timezone: "UTC"

dashboard:
  enabled: true
  path: "/dashboard"
```

Veja o exemplo completo em [`config.yml.example`](./config.yml.example) e os detalhes em [docs/configuration.md](./docs/configuration.md).

## CLI

```bash
# listar repositórios configurados
node src/cli.js repos

# saúde (todos ou um repo)
npm run health
node src/cli.js health owner/repo --json

# digest
npm run digest
node src/cli.js digest owner/repo --json
node src/cli.js digest --send
```

## Demo estática (site/)

A pasta [`site/`](./site/) contém uma demo estática do projeto (HTML/CSS/JS) com dados de exemplo, usada para apresentação/GitHub Pages. O workflow [`.github/workflows/pages.yml`](./.github/workflows/pages.yml) publica `site/`.

## Estrutura do projeto

```text
.
├── src/
│   ├── app.js                 # servidor Express
│   ├── cli.js                 # CLI (health/digest/repos)
│   ├── setup.js               # setup interativo
│   ├── config/                # carregamento de env/YAML
│   ├── handlers/              # formatadores de eventos GitHub
│   ├── middleware/            # assinatura, validação, erros, logger
│   ├── routes/                # github, digest, health, dashboard/api
│   ├── services/              # github, enrich, notifier, digest, health, scheduler
│   └── utilities/
├── worker/                    # variante Cloudflare Worker
├── site/                      # demo estática (GitHub Pages)
├── docs/                      # documentação
├── tests/                     # testes (node:test)
├── .github/                   # workflows e templates
├── config.yml.example
├── .env.example
├── Dockerfile
├── docker-compose.yml
└── README.md
```

## Docker

```bash
docker compose up --build
```

Ou build manual:

```bash
docker build -t git-notifier .
docker run --rm -p 3000:3000 --env-file .env -v ${PWD}/config.yml:/app/config.yml:ro git-notifier
```

## Testes

```bash
npm test
npm run check
```

## Documentação

- [Getting Started](./docs/getting_started.md)
- [Configuration](./docs/configuration.md)
- [API](./docs/api.md)
- [Architecture](./docs/architecture.md)
- [GitHub Setup](./docs/github_setup.md)
- [Supported Events](./docs/events.md)
- [Local Development](./docs/local_development.md)
- [Docker Deployment](./docs/deployment_docker.md)
- [Troubleshooting](./docs/troubleshooting.md)

## Contribuindo

Veja [CONTRIBUTING.md](./CONTRIBUTING.md). Código de conduta: [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md). Suporte: [SUPPORT.md](./SUPPORT.md).

## Licença

[MIT](./LICENSE) © notvictornw
