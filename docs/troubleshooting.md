# Troubleshooting

> 🇧🇷 [Português (Brasil)](pt-BR/troubleshooting.md)

## Webhook not delivered

- Payload URL must be public and end with `/github`.
- Check GitHub -> Settings -> Webhooks -> **Recent Deliveries** (response/status).
- `GET /` should return status JSON.
- Content type must be `application/json`.

## `401 Invalid signature`

- `github.secret` must equal the webhook Secret in GitHub.
- A proxy must not rewrite the raw request body.
- If using `CONFIG_YML_CONTENT`, confirm the secret value inside it.

## `400 Bad Request`

- Invalid JSON, missing `X-GitHub-Event`, or wrong content type. Check server logs.

## Repository ignored

- The key in `repositories` must match `owner/repo` (case-insensitive).
- Confirm the event came from the expected repository.

## No Discord message

- Verify the webhook URL is valid and not revoked.
- Confirm the repo is mapped to `discord` (string or object form).
- Check logs for Discord HTTP errors / rate limits.

## No Telegram message

- `telegram.botToken` and `chatId` (global or per-repo) must be set.
- The bot must be able to post to the chat/channel.

## GitHub API / digest / health errors (Node server)

- Set `github.token` (or a GitHub App). Check `GET /api/status`.
- Rate limit: wait or use an App/token with higher limits.

## Docker: config mount became a directory

Create `config.yml` before `docker compose up` (see [deployment_docker.md](deployment_docker.md)).

## Cloudflare Worker

- Re-set the secret: `npx wrangler secret put CONFIG_YML_CONTENT`.
- Confirm the deployed URL matches the GitHub Payload URL.
- Check `wrangler tail` for runtime errors.
