# Deploy with Docker

> 🇧🇷 [Português (Brasil)](pt-BR/deployment_docker.md)

Runs the Node.js server (webhook gateway + optional dashboard/digest/health API).

## Docker Compose (recommended)

```bash
git clone https://github.com/notvictornw/Git-Notifier.git
cd Git-Notifier
cp config.yml.example config.yml
# edit config.yml (github.secret + repositories.<owner/repo>.discord)
docker compose up -d --build
```

> Create `config.yml` **before** `docker compose up`. If the file is missing, Docker may create a directory at the mount path.

Useful commands:

```bash
docker compose logs -f     # logs
docker compose down        # stop
docker compose up -d --build  # update/rebuild
```

## Config / secrets

- Mount `config.yml` read-only: `./config.yml:/usr/src/app/config.yml:ro` (already in `docker-compose.yml`).
- Or pass env vars (`GITHUB_WEBHOOK_SECRET`, `GITHUB_TOKEN`, `TELEGRAM_*`, etc.) or `CONFIG_YML_CONTENT`.
- Do not bake secrets into the image. See `.env.example`.

## Manual build

```bash
docker build -t git-notifier:latest .
docker run -d --name git-notifier -p 3000:3000 \
  -v $(pwd)/config.yml:/usr/src/app/config.yml:ro \
  --restart unless-stopped git-notifier:latest
```

## Reverse proxy

Put Nginx/Caddy/Traefik in front for HTTPS and forward to `localhost:3000`. Point the GitHub webhook to `https://YOUR-DOMAIN/github`.
