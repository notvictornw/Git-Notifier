# Arquitetura

> 🇺🇸 [English](../architecture.md)

## Visão geral

O Git Notifier é **stateless**. Ele recebe um webhook do GitHub, verifica, formata uma mensagem e entrega. Sem banco de dados.

Dois runtimes compartilham a mesma ideia:

- **Cloudflare Worker** (`worker/index.js`): gateway mínimo. `GET /` (status) e `POST /github` (verifica HMAC -> roteia -> formata -> Discord/Telegram). Config via `CONFIG_YML_CONTENT`.
- **Servidor Node.js** (`src/app.js`, Express): mesmo gateway + enriquecimento opcional via API do GitHub, endpoints de health/digest, dashboard, scheduler e CLI.

## Componentes do servidor Node

- `src/app.js` — bootstrap Express, middlewares, rotas, scheduler.
- `src/config/config.js` — carrega YAML/env, normaliza repos (string ou objeto), valida.
- `src/routes/github.js` — `POST /github`: assinatura já verificada pelo middleware; enriquece (opcional); faz fan-out para notifiers.
- `src/middlewares/verifySignature.js` — HMAC SHA-256 (`X-Hub-Signature-256`), comparação timing-safe.
- `src/services/notifier.js` — entrega Discord/Telegram com retry/backoff.
- `src/services/discord.js` / `src/services/telegram.js` — envio por canal.
- `src/events/*` — um formatador por evento do GitHub.
- `src/services/github.js` — cliente REST/GraphQL do GitHub (PAT ou App).
- `src/services/enrich.js`, `digest.js`, `health.js`, `scheduler.js` — recursos opcionais via API.
- `src/cli.js` — comandos health/digest/repos/status.

## Fluxo de dados (webhook)

```
GitHub -> POST /github -> verifica assinatura -> resolve mapeamento do repo -> (enriquece opcional)
       -> formata evento -> Discord webhook / Telegram Bot API -> 200 para o GitHub
```

A entrega no chat é enfileirada/assíncrona para a resposta do webhook ficar rápida.

## Modelo de segurança

- Verificação de assinatura HMAC SHA-256 (comparação timing-safe).
- Nenhum valor de segredo é logado. `config.yml` fica fora do git.
- Stateless: sem persistência, sem payloads armazenados.
