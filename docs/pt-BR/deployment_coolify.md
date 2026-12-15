# Deploy no Coolify

> 🇺🇸 [English](../deployment_coolify.md)

Coolify é uma PaaS self-hosted (baseada em Docker). Este projeto inclui um `Dockerfile` que o Coolify consegue buildar diretamente.

## Passos

1. No Coolify, crie um novo recurso a partir do seu repositório Git (este repo / seu fork).
2. Build pack: **Dockerfile** (o repo já inclui um).
3. Exponha a porta **3000**.
4. Forneça a configuração (escolha uma):
   - **Env var** `CONFIG_YML_CONTENT` com o YAML completo (recomendado, sem mount de arquivo), ou
   - monte um `config.yml` em `/usr/src/app/config.yml`.
   Defina também `NODE_ENV=production` e (opcionalmente) `GITHUB_WEBHOOK_SECRET` / `TELEGRAM_*` como env vars.
5. Faça o deploy. Verifique que `GET https://seu-app/` retorna JSON de status.
6. Aponte o webhook do GitHub para `https://seu-app/github` (content type `application/json`, secret igual).

Veja [configuração](configuration.md) para a referência completa do YAML.
