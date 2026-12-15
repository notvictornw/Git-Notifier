# Deployment

> 🇧🇷 [Português (Brasil)](pt-BR/deployment.md)

Pick the runtime that fits you. All options receive GitHub webhooks at `POST /github`.

| Option | Best for | Cost | Notes |
|---|---|---:|---|
| [Cloudflare Worker](deployment_cloudflare.md) | Plug-and-play, no server | Free | Recommended. Pure notification gateway |
| [Docker](deployment_docker.md) | VPS / homelab / any Docker host | Free/self-hosted | Runs the Node server |
| [VPS (Node + Nginx)](deployment_vps.md) | Full control | Free/self-hosted | systemd/PM2 + reverse proxy |
| [Coolify](deployment_coolify.md) | Self-hosted PaaS | Free/self-hosted | Docker-based |
| [Railway](deployment_railway.md) | Managed PaaS | Free tier / paid | Use `CONFIG_YML_CONTENT` env |

## Requirements (all options)

- A public HTTPS endpoint GitHub can reach.
- A GitHub webhook secret (same value in GitHub and in your config).
- A Discord webhook URL (and/or Telegram bot + chat id).

## After deploying

1. Verify: `curl https://YOUR-DOMAIN/` returns `{ "status": "online", ... }`.
2. Configure the GitHub webhook to `https://YOUR-DOMAIN/github` (`application/json`, your secret).
3. Trigger a `ping` / push to confirm delivery.
