# Deploy no Railway

> 🇺🇸 [English](../deployment_railway.md)

## Passos

1. Crie um novo projeto no Railway a partir do seu repo/fork no GitHub.
2. O Railway pode buildar pelo `Dockerfile` (recomendado) ou com Nixpacks (Node). Garanta que a porta **3000** esteja exposta.
3. Adicione a configuração via variáveis de ambiente (não commite segredos):
   - `CONFIG_YML_CONTENT` = o YAML completo do `config.yml` (recomendado), ou
   - `GITHUB_WEBHOOK_SECRET` e outras env vars suportadas (veja [configuração](configuration.md)).
4. Faça o deploy e copie a URL pública.
5. Adicione um webhook no GitHub: Payload URL `https://<seu-app>.up.railway.app/github`, content type `application/json`, secret = seu `github.secret`.

Verifique com `GET https://<seu-app>.up.railway.app/`.
