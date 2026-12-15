# Contribuindo

> 🇺🇸 [English](CONTRIBUTING.md)

Obrigado por contribuir com o Git-Notifier.

## Antes de começar

- Leia o [README](./README.pt-BR.md) e a [documentação](./docs/pt-BR/).
- Para bugs, use o template **Bug report**.
- Para ideias, use o template **Feature request**.
- Para vulnerabilidades, siga a [Política de Segurança](./SECURITY.pt-BR.md). **Nunca** reporte vulnerabilidade em issue pública.

## Desenvolvimento local

```bash
npm ci
npm run check
npm test
npm run build:worker
npm run dev
```

## Padrões

- Node.js >= 22, ESM (`type: module`).
- Mudanças pequenas e focadas; atualize docs quando comportamento/config mudar.
- Nunca commite segredos (`config.yml`, tokens, webhooks, private keys).
- Se alterar config/comportamento, atualize `config.yml.example`, `README.md`/`README.pt-BR.md` e `docs/` (EN + `docs/pt-BR/`).

## Pull Requests

1. Crie branch a partir de `main`.
2. Commits claros (uma mudança lógica por commit quando possível).
3. Rode `npm run check` e `npm test`.
4. Abra o PR com: o que mudou, por quê, como testar e risco/rollout.

## Segurança

Não publique PoC de exploit publicamente. Use o reporte privado conforme [SECURITY.pt-BR.md](./SECURITY.pt-BR.md).
