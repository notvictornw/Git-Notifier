# Discord setup

> 🇧🇷 [Português (Brasil)](pt-BR/discord_setup.md)

## 1. Create a webhook

1. Open the Discord channel you want to receive notifications in.
2. **Edit Channel** (cog) -> **Integrations** -> **Webhooks** -> **New Webhook**.
3. Name it (e.g. "Git Notifier") and copy the **Webhook URL**.
4. Keep this URL secret (it allows posting to the channel).

## 2. Map a repository to the webhook

In `config.yml`:

```yaml
repositories:
  "owner/repo": "https://discord.com/api/webhooks/XXX/YYY"
```

Or the object form (supports Telegram + filters):

```yaml
repositories:
  "owner/repo":
    discord: "https://discord.com/api/webhooks/XXX/YYY"
```

The key must match the GitHub repository full name (`owner/repo`, case-insensitive).

## 3. Test

- Local: `npm run dev` then send a test event from GitHub (or redeliver a `ping`).
- Cloudflare/Docker/VPS: trigger a webhook delivery from **Recent Deliveries** -> **Redeliver**.

If messages don't arrive, see [troubleshooting](troubleshooting.md).
