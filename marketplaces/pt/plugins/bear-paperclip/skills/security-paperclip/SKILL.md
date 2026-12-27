---
name: security-paperclip
description: Segurança Paperclip — isolamento de tenants, segredos, gates de aprovação. Use ao auditar.
---

# Segurança Paperclip

`companyId` de sessao/path apenas (nunca corpo cliente); secrets criptografados em repouso + redactados em logs + resolvidos via `ctx.secrets.resolve(ref)` em plugins; gates aprovação server-only e append-only; orçamentos sao limites rígidos forcados em dispatch; Better Auth para auth operador com `BETTER_AUTH_SECRET` rotacionado; CSP/HSTS/COOP/CORP enviados na UI; capacidades plugin declaradas minimamente; `pnpm audit --audit-level=high` em CI.

Veja ${CLAUDE_PLUGIN_ROOT}/references/paperclip/security.md para documentação detalhada.
