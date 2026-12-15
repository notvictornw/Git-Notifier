# Deploy on Coolify

> 🇧🇷 [Português (Brasil)](pt-BR/deployment_coolify.md)

Coolify is a self-hosted PaaS (Docker-based). This project ships a `Dockerfile` that Coolify can build directly.

## Steps

1. In Coolify, create a new resource from your Git repository (this repo / your fork).
2. Build pack: **Dockerfile** (the repo includes one).
3. Expose port **3000**.
4. Provide configuration (pick one):
   - **Env var** `CONFIG_YML_CONTENT` with the full YAML (recommended, no file mount), or
   - mount a `config.yml` file at `/usr/src/app/config.yml`.
   Also set `NODE_ENV=production` and (optionally) `GITHUB_WEBHOOK_SECRET` / `TELEGRAM_*` as env vars.
5. Deploy. Verify `GET https://your-app/` returns status JSON.
6. Point the GitHub webhook to `https://your-app/github` (content type `application/json`, matching secret).

See [configuration](configuration.md) for the full YAML reference.
