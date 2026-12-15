# Eventos suportados

> 🇺🇸 [English](../events.md)

O Git Notifier formata eventos de webhook do GitHub em embeds do Discord (e texto simples como fallback no Telegram).

## Mapa de eventos

| Evento | Handler (Node) | Notas |
|---|:---:|---|
| `ping` | sim | validação do webhook |
| `push` | sim | commits/branch; enriquecível via API do GitHub |
| `pull_request` | sim | open/close/merge/etc.; enriquecível |
| `pull_request_review` | sim | estado/corpo da review |
| `pull_request_review_comment` | sim | comentário inline de review |
| `issues` | sim | open/close/edit/etc.; enriquecível |
| `issue_comment` | sim | comentário em issue/PR |
| `commit_comment` | sim | comentário em commit |
| `release` | sim | published/prerelease/draft |
| `create` | sim | branch/tag criada |
| `delete` | sim | branch/tag removida |
| `fork` | sim | fork do repositório |
| `star` / `watch` | sim | star/watch |
| `discussion` | sim | discussions |
| `discussion_comment` | sim | comentário em discussion |
| `workflow_run` | sim | execução de workflow (CI) |
| `workflow_job` | sim | job de workflow (CI) |
| `deployment` | sim | deployment |
| `deployment_status` | sim | status de deployment |
| `check_run` / `check_suite` / `status` | sim (Node) | checks/status |

O Cloudflare Worker roteia o conjunto principal acima. Eventos desconhecidos são confirmados (ack) mas não formatados.

## Filtros por repositório (servidor Node)

Você pode filtrar por evento/ação/branch/label/path/bot/draft em `repositories.<repo>.notifications` — veja [configuração](configuration.md).
