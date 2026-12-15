# Como os embeds do Discord são gerados

> 🇺🇸 [English](../discord_embeds.md)

Cada evento do GitHub é formatado em um embed do Discord (`title`, `description`, `url`, `color`, `author`, `fields`, `footer`, `timestamp`) e enviado via webhook.

## Base do embed

Todos os handlers usam `createBaseEmbed()` (`src/utils/embedBuilder.js`):

- **author**: avatar + login do ator (`sender`/`comment.user`/`pull_request.user`/`pusher`), link para o perfil.
- **footer**: `owner/repo`.
- **timestamp**: horário do evento.
- **color**: por tipo/ação do evento.
- **description**: truncada (~300 chars) quando necessário.

## Exemplos

### push
- Título: `📦 Push to owner/repo`
- Campos: Branch, Commits (até 5 listados), link Compare.
- Cor: azul.

### pull_request
- Título: `🔀 Pull Request #N opened/merged/closed`
- Campos: Branch, Changes (+/−/files), Labels/Reviewers/Mergeable/Checks (quando enriquecido).
- Cor: verde (aberto/merged), vermelho (fechado), roxo (merged).

### issues
- Título: `🐛 Issue #N opened/closed/reopened`
- Campos: Labels, Assignees, Milestone (enriquecido).
- Cor: verde/vermelho.

### workflow_run / workflow_job
- Ícone/cor por conclusão: success ✅ (verde), failure ❌ (vermelho), cancelled 🚫 (cinza).

### release
- Título: `🏷️ Release published: vX.Y.Z` (ou prerelease/draft).

## Destino (Discord/Telegram)

- **Discord**: embed rico via webhook (`embeds[]`).
- **Telegram**: o gateway converte o embed para texto HTML (título/link + descrição + campos), chunkado em ~3500 chars.

Os handlers ficam em `src/events/*.js` (um arquivo por evento).
