# Solução de problemas

> 🇺🇸 [English](../troubleshooting.md)

## Webhook não chega

- A Payload URL precisa ser pública e terminar com `/github`.
- Confira GitHub -> Settings -> Webhooks -> **Recent Deliveries** (resposta/status).
- `GET /` deve retornar JSON de status.
- Content type deve ser `application/json`.

## `401 Invalid signature`

- `github.secret` deve ser igual ao Secret do webhook no GitHub.
- Um proxy não pode reescrever o body bruto da requisição.
- Se usa `CONFIG_YML_CONTENT`, confirme o valor do secret dentro dele.

## `400 Bad Request`

- JSON inválido, `X-GitHub-Event` ausente ou content type errado. Veja os logs do servidor.

## Repositório ignorado

- A chave em `repositories` deve bater com `owner/repo` (case-insensitive).
- Confirme que o evento veio do repositório esperado.

## Sem mensagem no Discord

- Verifique se a URL do webhook é válida e não foi revogada.
- Confirme que o repo está mapeado para `discord` (formato string ou objeto).
- Veja os logs para erros HTTP / rate limit do Discord.

## Sem mensagem no Telegram

- `telegram.botToken` e `chatId` (global ou por repo) precisam estar definidos.
- O bot precisa ter permissão para postar no chat/canal.

## Erros de API do GitHub / digest / health (servidor Node)

- Defina `github.token` (ou um GitHub App). Confira `GET /api/status`.
- Rate limit: aguarde ou use App/token com limites maiores.

## Docker: o mount do config virou diretório

Crie `config.yml` antes do `docker compose up` (veja [deployment_docker.md](deployment_docker.md)).

## Cloudflare Worker

- Regrave o secret: `npx wrangler secret put CONFIG_YML_CONTENT`.
- Confirme que a URL deployada é a mesma da Payload URL no GitHub.
- Veja `wrangler tail` para erros de runtime.
