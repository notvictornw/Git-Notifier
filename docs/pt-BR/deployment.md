# Deploy

> 🇺🇸 [English](../deployment.md)

Escolha o runtime que combina com você. Todas as opções recebem webhooks do GitHub em `POST /github`.

| Opção | Melhor para | Custo | Notas |
|---|---|---:|---|
| [Cloudflare Worker](deployment_cloudflare.md) | Plug-and-play, sem servidor | Grátis | Recomendado. Gateway só de notificação |
| [Docker](deployment_docker.md) | VPS / homelab / qualquer host Docker | Grátis/self-hosted | Roda o servidor Node |
| [VPS (Node + Nginx)](deployment_vps.md) | Controle total | Grátis/self-hosted | systemd/PM2 + proxy reverso |
| [Coolify](deployment_coolify.md) | PaaS self-hosted | Grátis/self-hosted | Baseado em Docker |
| [Railway](deployment_railway.md) | PaaS gerenciado | Free tier / pago | Use env `CONFIG_YML_CONTENT` |

## Requisitos (todas as opções)

- Um endpoint HTTPS público que o GitHub consiga alcançar.
- Um segredo de webhook (mesmo valor no GitHub e na sua config).
- Uma URL de webhook do Discord (e/ou bot + chat id do Telegram).

## Depois do deploy

1. Verifique: `curl https://SEU-DOMINIO/` retorna `{ "status": "online", ... }`.
2. Configure o webhook do GitHub para `https://SEU-DOMINIO/github` (`application/json`, seu secret).
3. Dispare um `ping` / push para confirmar a entrega.
