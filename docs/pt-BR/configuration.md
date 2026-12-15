# Configuração

> 🇺🇸 [English](../configuration.md)

O Git Notifier é configurado por um único arquivo YAML. Veja o template completo: [`config.yml.example`](../../config.yml.example).

- **Servidor Node / Docker / VPS**: coloque `config.yml` na raiz do repo (ou defina `CONFIG_PATH`).
- **Cloudflare Worker**: armazene o YAML inteiro no secret `CONFIG_YML_CONTENT` (`npx wrangler secret put CONFIG_YML_CONTENT`).

## Config mínima (só notificação)

```yaml
github:
  secret: "um-segredo-longo-aleatorio"   # deve ser igual ao Secret do webhook no GitHub

repositories:
  "owner/repo":
    discord: "https://discord.com/api/webhooks/XXX/YYY"
```

## Referência completa

```yaml
server:
  port: 3000                       # apenas servidor Node

github:
  secret: "required-webhook-secret"
  token: ""                        # opcional: PAT / fine-grained (enriquecimento, digest, dashboard)
  apiBase: "https://api.github.com"
  graphqlUrl: "https://api.github.com/graphql"
  app:                             # opcional: GitHub App (servidor Node)
    appId: ""
    installationId: ""
    privateKeyPath: ""             # ou privateKey

telegram:
  botToken: ""                     # ou env TELEGRAM_BOT_TOKEN
  chatId: ""                       # ou env TELEGRAM_CHAT_ID (destino padrão)

digest:
  enabled: false
  cron: "0 9 * * *"               # min hora dia-mes mes dia-semana
  timezone: "UTC"
  lookbackHours: 24
  stalePrDays: 7
  staleIssueDays: 14
  maxItems: 10

dashboard:
  enabled: true
  path: "/dashboard"

repositories:
  "owner/repo":
    discord: "https://discord.com/api/webhooks/..."
    telegram: "-1001234567890"     # opcional por repo (ou true para usar o global)
    digest: true
    health: true
    notifications:
      events: ["push", "pull_request", "issues", "release", "workflow_run"]
      branches: ["main"]           # filtro de branch (push/PR)
      actions:
        pull_request: ["opened", "closed", "merged", "ready_for_review"]
        issues: ["opened", "closed", "reopened"]
      includeDrafts: false
      includePrereleases: false
      allowBots: true
      mentionOnFailure: true
      labels: []                   # filtro por label (issue/PR)
      paths: []                    # filtro por prefixo de path (push)
```

## Mapeamento de repositórios (compatível com formato antigo)

Formato antigo (string) ainda funciona:

```yaml
repositories:
  "owner/repo": "https://discord.com/api/webhooks/..."
```

O formato objeto adiciona Telegram por repo, filtros e flags. As chaves são case-insensitive e normalizadas para minúsculas.

## Variáveis de ambiente

| Variável | Efeito |
|---|---|
| `CONFIG_PATH` | Caminho alternativo do `config.yml` |
| `CONFIG_YML_CONTENT` | YAML completo inline. Preferido no Cloudflare Worker |
| `PORT` | Porta do servidor (padrão 3000) |
| `NODE_ENV` | `development` / `production` |
| `GITHUB_WEBHOOK_SECRET` | Fallback para `github.secret` |
| `GITHUB_TOKEN` / `GH_TOKEN` | Fallback para `github.token` |
| `GITHUB_API_BASE` / `GITHUB_GRAPHQL_URL` | Endpoints da API do GitHub |
| `GITHUB_APP_ID`, `GITHUB_APP_INSTALLATION_ID`, `GITHUB_APP_PRIVATE_KEY(_PATH)` | Autenticação via GitHub App |
| `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` | Destino Telegram padrão |

## Notas

- O **Cloudflare Worker** usa o caminho de webhook (notificação em tempo real). Digest/scheduler/dashboard são recursos do servidor Node.
- Nunca commite segredos reais. Use `config.yml.example` como modelo e mantenha `config.yml` fora do git.
