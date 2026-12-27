---
name: testing-paperclip
description: Testes Paperclip — Vitest, harness de plugin, Postgres real, isolamento de tenants. Use ao testar.
---

# Testes Paperclip

Vitest (unit + integration + coverage); testes plugin usam `createTestHarness` de `@paperclipai/plugin-sdk/testing`; testes integração batem em Postgres real (nunca mockado); testes isolamento cross-tenant requeridos por modulo server; cobertura ≥ 80% globalmente e mais estrito em paths críticos governança (agents, approvals, costs).

Veja ${CLAUDE_PLUGIN_ROOT}/references/paperclip/testing.md para documentação detalhada.
