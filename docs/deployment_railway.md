# Deploy on Railway

> 🇧🇷 [Português (Brasil)](pt-BR/deployment_railway.md)

## Steps

1. Create a new Railway project from your GitHub repo/fork.
2. Railway can build from the `Dockerfile` (recommended) or with Nixpacks (Node). Ensure port **3000** is exposed.
3. Add configuration via environment variables (do not commit secrets):
   - `CONFIG_YML_CONTENT` = the full `config.yml` YAML (recommended), or
   - `GITHUB_WEBHOOK_SECRET` plus any other supported env vars (see [configuration](configuration.md)).
4. Deploy and copy the public URL.
5. Add a GitHub webhook: Payload URL `https://<your-app>.up.railway.app/github`, content type `application/json`, secret = your `github.secret`.

Verify with `GET https://<your-app>.up.railway.app/`.
