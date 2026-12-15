# Deploy com Docker

> 🇺🇸 [English](../deployment_docker.md)

Roda o servidor Node.js (gateway de webhooks + dashboard/digest/health opcionais).

## Docker Compose (recomendado)

```bash
git clone https://github.com/notvictornw/Git-Notifier.git
cd Git-Notifier
cp config.yml.example config.yml
# edite config.yml (github.secret + repositories.<owner/repo>.discord)
docker compose up -d --build
```

> Crie o `config.yml` **antes** do `docker compose up`. Se o arquivo não existir, o Docker pode criar um diretório no caminho do mount.

Comandos úteis:

```bash
docker compose logs -f       # logs
docker compose down          # parar
docker compose up -d --build # atualizar/rebuild
```

## Config / segredos

- Monte `config.yml` como read-only: `./config.yml:/usr/src/app/config.yml:ro` (já está no `docker-compose.yml`).
- Ou passe env vars (`GITHUB_WEBHOOK_SECRET`, `GITHUB_TOKEN`, `TELEGRAM_*`, etc.) ou `CONFIG_YML_CONTENT`.
- Não coloque segredos na imagem. Veja `.env.example`.

## Build manual

```bash
docker build -t git-notifier:latest .
docker run -d --name git-notifier -p 3000:3000 \
  -v $(pwd)/config.yml:/usr/src/app/config.yml:ro \
  --restart unless-stopped git-notifier:latest
```

## Proxy reverso

Coloque Nginx/Caddy/Traefik na frente para HTTPS e encaminhe para `localhost:3000`. Aponte o webhook do GitHub para `https://SEU-DOMINIO/github`.
