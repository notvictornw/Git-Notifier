# Configuração do Discord

> 🇺🇸 [English](../discord_setup.md)

## 1. Criar um webhook

1. Abra o canal do Discord que vai receber as notificações.
2. **Edit Channel** (engrenagem) -> **Integrations** -> **Webhooks** -> **New Webhook**.
3. Dê um nome (ex.: "Git Notifier") e copie a **Webhook URL**.
4. Mantenha essa URL em segredo (ela permite postar no canal).

## 2. Mapear um repositório para o webhook

No `config.yml`:

```yaml
repositories:
  "owner/repo": "https://discord.com/api/webhooks/XXX/YYY"
```

Ou no formato objeto (suporta Telegram + filtros):

```yaml
repositories:
  "owner/repo":
    discord: "https://discord.com/api/webhooks/XXX/YYY"
```

A chave deve ser o nome completo do repositório no GitHub (`owner/repo`, case-insensitive).

## 3. Testar

- Local: `npm run dev` e dispare um evento pelo GitHub (ou reenvie um `ping`).
- Cloudflare/Docker/VPS: dispare uma entrega em **Recent Deliveries** -> **Redeliver**.

Se não chegar mensagem, veja [troubleshooting](troubleshooting.md).
