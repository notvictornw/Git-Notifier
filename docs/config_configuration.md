# Configuration reference (config.yml)

> 🇧🇷 [Português (Brasil)](pt-BR/configuration.md)

This page is a pointer to the main configuration reference.

- Full reference: [configuration.md](configuration.md)
- Template: [`../config.yml.example`](../config.yml.example)

Minimal example:

```yaml
github:
  secret: "a-long-random-secret"

repositories:
  "owner/repo":
    discord: "https://discord.com/api/webhooks/XXX/YYY"
```

See the full reference for Telegram, per-repo filters, digest, dashboard, GitHub App/token, and environment variables.
