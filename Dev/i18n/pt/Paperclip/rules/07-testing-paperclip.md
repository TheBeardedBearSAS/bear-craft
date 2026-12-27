# Testing — Paperclip

> Meta de cobertura: **80%+**. Cada adaptador traz seus próprios testes (o upstream não tem suíte de contrato compartilhada).
> Framework: **Vitest** (veja `vitest.config.ts` no repositório Paperclip).

## Piramide

| Camada | Participação | Velocidade | Onde |
|---|---|---|---|
| Unit | 65% | < 50ms | `server/src/**/*.test.ts`, `ui/src/**/*.test.tsx`, `packages/**/*.test.ts` |
| Integration | 25% | < 2s | `server/src/**/*.integration.test.ts` |
| Plugin harness | 5% | < 5s | Pacotes plugin usando `@paperclipai/plugin-sdk/testing` |
| E2E (UI) | 5% | < 30s | `tests/e2e/` (Playwright) |

---

## Configuração Vitest

`vitest.config.ts` na raiz do workspace:

```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov', 'html'],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 75,
        statements: 80,
      },
      include: ['server/src/**', 'packages/adapters/**', 'packages/shared/**'],
      exclude: ['**/*.test.ts', '**/*.d.ts', '**/__mocks__/**'],
    },
    include: ['**/*.{test,spec}.{ts,tsx}'],
  },
});
```

Web usa um segundo workspace config com `environment: 'jsdom'` ou Vitest Browser Mode.

---

## Testes Unitários — Server

Serviços e logica de domínio sao os principais alvos de unit test. **Mock o repositório**, nunca o DB.

```ts
import { describe, it, expect, vi } from 'vitest';
import { ApprovalService } from './approval-service';

describe('ApprovalService.approve', () => {
  it('rejeita aprovacao quando agente esta acima do orcamento', async () => {
    const repo = {
      findAgent: vi.fn().mockResolvedValue({ id: 'a1', budgetRemainingCents: 0 }),
      recordDecision: vi.fn(),
    };
    const activity = { emit: vi.fn() };
    const service = new ApprovalService(repo, activity);

    await expect(service.approve('req-1', 'a1')).rejects.toMatchObject({
      status: 409, // conflict: budget hard stop reached
    });

    expect(repo.recordDecision).not.toHaveBeenCalled();
    expect(activity.emit).toHaveBeenCalledWith(expect.objectContaining({ event: 'approval.rejected' }));
  });
});
```

**Regras:**
- Um comportamento por teste. Sem mega-testes "faz tudo".
- Assevere resultados (atividade emitida, escrita DB, código erro) — nao ordem de chamada interna a menos que ordem seja parte do contrato.
- Fakes frescos por teste; sem estado mutável compartilhado.

---

## Testes de Integração — Server

Execute contra um **PostgreSQL real** (testcontainers ou DB local descartavel). Nunca mock o DB aqui.

```ts
import { setupTestDb, teardownTestDb } from '../../../tests/helpers/db';

describe('agents module (integration)', () => {
  const ctx = setupTestDb();

  it('contratar um agente emite evento de atividade e reserva orcamento', async () => {
    const res = await ctx.api.post(`/api/companies/${ctx.companyId}/agents`).json({
      name: 'coder-1',
      role: 'engineer',
      adapterType: 'claude_local',
      budgetMonthlyCents: 5_000,
    });
    expect(res.status).toBe(201);

    const activity = await ctx.db.query('SELECT * FROM activity_log WHERE action = $1', ['agent.created']);
    expect(activity.rows).toHaveLength(1);
  });
});
```

**Regras:**
- Testes possuem suas próprias fixtures; sem DB de teste com seed global.
- Envolva cada teste em uma transação e rollback, OU use `TRUNCATE … RESTART IDENTITY` entre testes.

---

## Testes de Extensão

**Adapters built-in** (`packages/adapters/*`) sao testados como qualquer pacote TypeScript: unit-test logica spawn, wiring env, e quaisquer code paths `./server` / `./cli`. Nao ha "contract suite" central de adapter — correção e garantida pelo shape do adapter (`type`, `label`, `models`, `agentConfigurationDoc`) e pela tipagem do registro server-side.

**Plugins** usam o harness first-party:

```ts
import { describe, it, expect, vi } from "vitest";
import { createTestHarness } from "@paperclipai/plugin-sdk/testing";
import manifest from "../src/manifest.js";
import plugin from "../src/worker.js";

describe("my plugin", () => {
  it("handles issue.created", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null));
    const harness = createTestHarness({ manifest, config: { apiKeyRef: "demo" } });
    await plugin.definition.setup(harness.ctx);
    await harness.emit("issue.created", { issueId: "iss-1" }, { entityId: "iss-1", entityType: "issue" });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });
});
```

**Regra:** Um plugin nao e mergeavel ate que seus testes de harness cubram pelo menos o happy path e um failure path por evento / job declarado.

---

## Testes de UI Web

Use Vitest + React Testing Library para componentes; Playwright para fluxos E2E (aprovações, contratação de agentes, visualização de custo).

**Nao** teste logica de governança na UI — ela vive no server. Testes UI asseveram renderização, interação, e chamadas cliente API.

---

## Dados de Teste

- Factories ao invés de fixtures: `makeAgent({ budgetMonthlyCents: 100 })` em vez de arquivos JSON.
- IDs determinísticos (`crypto.randomUUID` em produção, seeded em testes).
- Sem sleeps. Injete o clock. Use `vi.useFakeTimers()` para testes de intervalo de heartbeat.

---

## Proibido

- Sleeping para esperar trabalho async (use `await` ou fake timers).
- Testes que dependem de ordem de execução.
- Mock da unidade sob teste.
- `.skip` / `.only` merged para main.
- Comparar contra snapshots sem revisão humana — snapshots apodrecem.

---

## Execução

```bash
pnpm test                    # Tudo
pnpm exec vitest run --coverage                        # needs @vitest/coverage-v8
pnpm exec vitest run --project @paperclipai/server     # Workspace scope
pnpm exec vitest run packages/adapters                 # Path filter
pnpm test:e2e                # Playwright
```

---

## Protocolo Bug-Fix (Regressão)

1. Escreva um teste que falha reproduzindo o bug.
2. Commit o teste que falha (opcional, mas legal).
3. Corrija o código.
4. Teste passa. Merge.

Sem correção sem teste de regressão.

---

## Checklist

- [ ] Vitest configurado, cobertura ≥ 80%
- [ ] Cada adaptador alterado tem testes verdes
- [ ] Testes de integração batem em DB real
- [ ] Factories usados ao invés de fixtures
- [ ] Sem sleeps, sem `.only` / `.skip` em main

---

**Ultima atualização:** 2026-04 | **Versão:** 1.0.0 | **Autor:** The Bearded Bear
