# Política de Segurança

> 🇺🇸 [English](SECURITY.md)

A segurança do Git-Notifier é levada a sério. Se você encontrou uma vulnerabilidade, **não abra issue pública**.

## Versões suportadas

| Versão | Suportada |
| --- | --- |
| `main` (última) | Sim |
| Releases antigas | Não |

## Como reportar uma vulnerabilidade

Use o canal privado do GitHub:

- **Preferencial:** [Private vulnerability reporting](https://github.com/notvictornw/Git-Notifier/security/advisories/new)
- Se não conseguir usar o fluxo privado, contate o mantenedor pelo GitHub sem expor detalhes exploráveis publicamente.

### O que incluir

1. Descrição clara da vulnerabilidade e impacto.
2. Passos de reprodução ou prova de conceito (PoC).
3. Componente afetado (webhook, assinatura HMAC, API GitHub, dashboard, CLI, Docker, worker etc.).
4. Versão/commit afetado.
5. Mitigação sugerida, se houver.

### O que esperar

- **Confirmação:** em até 72 horas.
- **Triagem/atualização:** assim que impacto e severidade forem confirmados.
- **Correção & disclosure:** coordenados após patch disponível; crédito opcional.

## Escopo / notas de segurança

- A autenticidade do webhook depende de `X-Hub-Signature-256` (HMAC SHA-256) com `github.secret`. Use segredo forte e HTTPS.
- Nunca commite/compartilhe segredos (`config.yml`, tokens, webhooks Discord/Telegram, private key de GitHub App).
- O Cloudflare Worker é stateless e não armazena estado de eventos; `CONFIG_YML_CONTENT` deve ser mantido como secret.
