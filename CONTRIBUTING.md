# Contributing

> 🇧🇷 [Português (Brasil)](CONTRIBUTING.pt-BR.md)

Thanks for contributing to Git-Notifier.

## Before you start

- Read the [README](./README.md) and the [docs](./docs/).
- For bugs, use the **Bug report** template.
- For ideas, use the **Feature request** template.
- For vulnerabilities, follow the [Security Policy](./SECURITY.md). **Never** report a vulnerability in a public issue.

## Local development

```bash
npm ci
npm run check
npm test
npm run build:worker
npm run dev
```

## Guidelines

- Node.js >= 22, ESM (`type: module`).
- Keep changes small and focused; update docs when behavior/config changes.
- Never commit secrets (`config.yml`, tokens, webhooks, private keys).
- If you change config/behavior, update `config.yml.example`, `README.md`/`README.pt-BR.md`, and `docs/` (EN + `docs/pt-BR/`).

## Pull requests

1. Branch from `main`.
2. Make clear commits (one logical change per commit when possible).
3. Run `npm run check` and `npm test`.
4. Open the PR with: what changed, why, how to test, and any risk/rollout notes.

## Security

Do not post PoC exploits publicly. Use private reporting per [SECURITY.md](./SECURITY.md).
