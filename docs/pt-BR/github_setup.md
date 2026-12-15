# Configuração do GitHub

> 🇺🇸 [English](../github_setup.md)

## 1. Webhook (receber eventos)

1. Repo -> **Settings** -> **Webhooks** -> **Add webhook**.
2. **Payload URL**: `https://SEU-DOMINIO/github`
3. **Content type**: `application/json` (obrigatório).
4. **Secret**: o mesmo valor de `github.secret` na sua config.
5. **SSL verification**: habilitado (produção).
6. **Events**: "Send me everything" ou selecione eventos individuais (veja [events.md](events.md)).
7. Salve. A entrega `ping` deve retornar `200`.

## 2. Solução de problemas

- `401 Invalid signature`: secret diferente ou body alterado por proxy.
- `400 Bad Request`: JSON malformado, content type errado ou headers ausentes.
- Sem entrega: URL inacessível, caminho errado (precisa terminar com `/github`) ou servidor parado.
- Repo ignorado: a chave em `config.yml` deve bater com `owner/repo` (case-insensitive).

Consulte **Recent Deliveries** nas configurações do webhook para ver a resposta exata.

## 3. API do GitHub (opcional, servidor Node)

O gateway só-webhook funciona sem token do GitHub. Token/App só é necessário para enriquecimento/digest/health/dashboard no servidor Node:

- Enriquecimento de PR/issue/push
- `GET /api/health`, `GET /api/digest`, dashboard
- Status de rate limit

Opções:
- **Personal access token (PAT / fine-grained)**: acesso de leitura aos repos alvo. Defina `github.token` ou `GITHUB_TOKEN`.
- **GitHub App**: defina `github.app.appId`, `github.app.installationId`, `github.app.privateKey(Path)`.

Nunca commite tokens ou chaves privadas.
