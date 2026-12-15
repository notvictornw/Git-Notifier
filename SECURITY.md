# Security Policy

> 🇧🇷 [Português (Brasil)](SECURITY.pt-BR.md)

Git-Notifier security is taken seriously. If you found a vulnerability, **do not open a public issue**.

## Supported versions

| Version | Supported |
| --- | --- |
| `main` (latest) | Yes |
| Older releases | No |

## Reporting a vulnerability

Use GitHub's private channel:

- **Preferred:** [Private vulnerability reporting](https://github.com/notvictornw/Git-Notifier/security/advisories/new)
- If you cannot use the private flow, contact the maintainer via GitHub without exposing exploitable details publicly.

### What to include

1. Clear description of the vulnerability and impact.
2. Reproduction steps or proof of concept (PoC).
3. Affected component (webhook, HMAC signature, GitHub API, dashboard, CLI, Docker, worker, etc.).
4. Affected version/commit.
5. Suggested mitigation, if any.

### What to expect

- **Acknowledgement:** within 72 hours.
- **Triage/update:** as soon as impact and severity are confirmed.
- **Fix & disclosure:** coordinated after a patch is available; you'll be credited (if you want).

## Scope / security notes

- Webhook authenticity relies on `X-Hub-Signature-256` (HMAC SHA-256) with `github.secret`. Always set a strong secret and keep HTTPS enabled.
- Never commit or share secrets (`config.yml`, tokens, Discord/Telegram webhooks, GitHub App private keys).
- The Cloudflare Worker is stateless and stores no event state; `CONFIG_YML_CONTENT` must be kept as a secret.
