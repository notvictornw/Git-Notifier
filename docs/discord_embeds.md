# Discord embeds

> 🇧🇷 [Português (Brasil)](pt-BR/discord_embeds.md)

Each GitHub event is formatted as a Discord embed (title, description, URL, color, author, fields, timestamp) so notifications are readable and consistent.

## Structure

Embeds are built by `src/events/base.js` and the per-event handlers in `src/events/*.js` (Node server) and by the formatter in `worker/index.js` (Cloudflare Worker).

Typical fields:
- **author** — actor avatar + name
- **title / url** — event summary linking to GitHub
- **description** — key details (commit message, PR title, issue body excerpt, etc.)
- **fields** — structured metadata (branch, repo, state, counts)
- **color** — per-event/action color
- **timestamp** — event time

## Customizing

To change formatting, edit the relevant handler in `src/events/<event>.js` (and the worker formatter if you deploy the Worker). Keep messages compact and avoid leaking secrets from payloads.

See also: [events](events.md) · [Discord setup](discord_setup.md).
