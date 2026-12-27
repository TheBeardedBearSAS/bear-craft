# Adapters e Plugins — Paperclip

> **Fontes autoritativas:**
> - pacote `@paperclipai/plugin-sdk` (v1.0.0) — exports em `packages/plugins/sdk/`
> - Pacotes adapter em `packages/adapters/*` — ex. `@paperclipai/adapter-claude-local`
> - Docs: https://docs.paperclip.ing/
>
> **Observado no repo em** https://github.com/paperclipai/paperclip **(observado originalmente em v2026.609.0; versão atual: v2026.1221.0).** APIs evoluem — quando em duvida, abra o `.d.ts` do pacote e os docs oficiais.

Paperclip expõe **dois pontos de extensão**. Nao os misture.

| | **Adapters** | **Plugins** |
|---|---|---|
| Proposito | Escolher qual runtime AI alimenta um agente (Claude Code, Codex, Gemini, Cursor, OpenCode, …) | Adicionar features: integrações, dashboards, jobs, UI slots |
| Enviado em | `packages/adapters/<name>/` | Pacotes externos ou `packages/plugins/examples/*` |
| SDK | nenhum requerido para built-ins; pode usar `@paperclipai/adapter-utils` | `@paperclipai/plugin-sdk` |
| Forma de entrada | `export const type, label, models, agentConfigurationDoc` + subpaths `./server`, `./ui`, `./cli` | `definePlugin({ setup(ctx) })` + `runWorker(...)` |
| Transporte | In-process + processos filhos spawned por run | JSON-RPC 2.0 sobre stdio entre host e worker |
| Scaffolded via | Copie um adapter existente (`claude-local`, `pi-local`) como template | `pnpm paperclipai plugin init <name>` |

---

## 1. Adapters Integrados

Adapters sao descobertos por tipo. Um pacote adapter mínimo expõe:

```ts
// packages/adapters/<name>/src/index.ts
export const type = "<name>_local";        // identificador estável usado em configs de agente
export const label = "Nome legivel humano";
export const models = [
  { id: "model-id", label: "Nome exibicao modelo" },
  // ...
];

export const agentConfigurationDoc = `# <name>_local agent configuration

Adapter: <name>_local

Core fields:
- cwd (string, optional): diretorio de trabalho padrao
- model (string, optional): model id
- command (string, optional): nome binario CLI
- extraArgs (string[], optional): args CLI extras
- env (object, optional): overrides env KEY=VALUE
- workspaceStrategy (object, optional): { type: "git_worktree", ... }

Operational fields:
- timeoutSec (number, optional): timeout de run
- graceSec (number, optional): periodo de graca SIGTERM
`;
```

Exports subpath opcionais:

```
packages/adapters/<name>/src/
├── index.ts          # shared (type, label, models, doc)
├── server/index.ts   # hooks server-side (spawning, lifecycle processo)
├── ui/index.ts       # componentes UI contribuidos para o dashboard
└── cli/index.ts      # subcomandos CLI contribuidos para `paperclipai`
```

Registrado via registro server-side mutável:

```ts
// server/src/adapters/registry.ts
registerServerAdapter(adapter);     // add
unregisterServerAdapter(type);      // remove
requireServerAdapter(type);         // lookup (throws se ausente)
```

### Regras

- O `type` e o identificador wire estável; nunca o renomeie depois que agentes comecarem a usa-lo.
- Agentes referenciam o adapter em seu config: `{ "adapterType": "<name>_local", ... }`.
- Lista `models` dirige o seletor UI. Mantenha em sincronia com o que o runtime suporta.
- `agentConfigurationDoc` e a referencia humana-facing para todos campos. Mantenha verdadeiro e curto.
- **Nao adicione logica de governança aqui.** Orçamentos, aprovações, atividade: esses sao forcados pela plataforma, nao pelo adapter.
- Adapters podem injetar env vars bem-conhecidas no processo agente (Paperclip injeta `PAPERCLIP_WORKSPACE_*` e `PAPERCLIP_RUNTIME_*` para ferramentas agent-side).

---

## 2. Plugins (`@paperclipai/plugin-sdk`)

Plugins adicionam **features** — integrações, jobs sync, dashboards, launchers, ferramentas. Eles rodam como processos worker que conversam com o host sobre JSON-RPC 2.0 em stdio.

### Scaffolding

```bash
# A partir de um checkout do Paperclip na tag da versão, após `pnpm install`
pnpm paperclipai plugin init my-plugin --output /path/to/plugins
# depois, na pasta gerada (pnpm 9.15.x)
cd /path/to/plugins/my-plugin && corepack pnpm@9.15.0 install
```

Na 2026.1221.0 os scaffolders instalados pelo npm não funcionam: `npx @paperclipai/create-paperclip-plugin` termina com código 0 sem criar nada, e `paperclipai plugin init` falha com `Package package.json not found`. Mantenha o pnpm 9.15.x na pasta gerada: o pnpm 12 ignora os `pnpm.overrides` dela, obtém `@paperclipai/shared` do registro e os testes falham.

### Entrada

```ts
// src/worker.ts
import { definePlugin, runWorker, z } from "@paperclipai/plugin-sdk";
import type { EnvSecretRefBinding } from "@paperclipai/shared";

const configSchema = z.object({
  apiKeyRef: z.object({ type: z.literal("secret_ref"), secretId: z.string().uuid() }).describe("Your API key secret"),
  workspace: z.string().optional(),
});

const plugin = definePlugin({
  async setup(ctx) {
    ctx.logger.info("Plugin iniciando");

    ctx.events.on("issue.created", async (event) => {
      const config = await ctx.config.get(event.companyId);
      await ctx.http.fetch("https://api.example.com/webhook", {
        method: "POST",
        headers: { Authorization: `Bearer ${await ctx.secrets.resolve(config.apiKeyRef as EnvSecretRefBinding, { companyId: event.companyId, configPath: "apiKeyRef" })}` },
        body: JSON.stringify({ issueId: event.entityId }),
      });
    });

    ctx.jobs.register("full-sync", async (job) => {
      ctx.logger.info("Full sync", { runId: job.runId });
      // ...
    });

    ctx.data.register("sync-health", async ({ companyId }) => {
      const last = await ctx.state.get({
        scopeKind: "company",
        scopeId: String(companyId),
        stateKey: "last-sync-at",
      });
      return { lastSync: last };
    });
  },

  async onHealth() {
    return { status: "ok" };
  },
});

export default plugin;
runWorker(plugin, import.meta.url);
```

### Superfície PluginContext (destaques)

| Cliente | Use para |
|---|---|
| `ctx.logger` | Logs estruturados |
| `ctx.config` | Config de instancia resolvido (validado por Zod) |
| `ctx.events` | Inscrever eventos de plataforma (`issue.created`, `agent.created`, …) |
| `ctx.jobs` | Registrar jobs background long-running |
| `ctx.launchers` | Registrar entradas launcher UI |
| `ctx.http` | Cliente HTTP controlado por host (respeita allowlist / capacidades) |
| `ctx.secrets` | Resolver referencias secret; nunca veja valores raw a menos que ref seja owned por este plugin |
| `ctx.activity` | Emitir entradas activity log (`PluginActivityLogEntry`) |
| `ctx.state` | Store state escopado (escopo: empresa, projeto, issue, …) |
| `ctx.entities`, `ctx.projects`, `ctx.companies`, `ctx.issues`, `ctx.agents`, `ctx.goals` | Leituras de domínio tipadas |
| `ctx.agents.sessions` | Dirigir uma sessão agente programaticamente |
| `ctx.data`, `ctx.actions`, `ctx.streams`, `ctx.tools` | Registrar superficies provider |
| `ctx.metrics`, `ctx.telemetry` | Métricas e telemetria |

### Manifesto

Um plugin envia um `PaperclipPluginManifestV1` descrevendo jobs, webhooks, ferramentas, UI slots, launchers, capacidades. Tipos sao re-exportados de `@paperclipai/plugin-sdk`:

```ts
import type { PaperclipPluginManifestV1 } from "@paperclipai/plugin-sdk";
```

Declare apenas as capacidades que você realmente precisa — o host as forca (`CapabilityDeniedError` caso contrario).

### Testing

```ts
import { createTestHarness } from "@paperclipai/plugin-sdk/testing";
import manifest from "../src/manifest.js";
import plugin from "../src/worker.js";

const harness = createTestHarness({ manifest });
await plugin.definition.setup(harness.ctx);
await harness.emit("issue.created", { issueId: "iss-1" }, { entityId: "iss-1", entityType: "issue" });
// assert em harness.logs, harness.activity, harness.metrics
```

### Regras de Ouro

- **Declare capacidades honestamente.** Faltando capacidade → `CapabilityDeniedError`.
- **Nunca armazene secrets.** Sempre va através de `ctx.secrets.resolve(ref)`.
- **Nunca persista dados host.** Use `ctx.state` com o escopo certo.
- **Um plugin = uma responsabilidade.** Um plugin Linear-sync faz Linear; nao gerencia também GitHub.
- **Respeite rate limits** ao usar `ctx.http`.
- **Logue eventos, nao strings**: `ctx.logger.info("issue synced", { issueId, durationMs })`.

---

## 3. Governança: onde realmente vive

Nem adapters nem plugins possuem governança. A **plataforma** (server) forca:

- **Orçamentos** — tetos de gasto (`billed_cents`) e de tentativas de run (`attempted_runs`), por company, agente ou projeto. Aplicados pelo servidor na admissão do run.
- **Approvals** — gates em acoes sensíveis. Decidido por operadores na UI; adapters/plugins sao notificados via eventos.
- **Activity log** — append-only. Adapters contribuem atividade indiretamente; plugins podem emitir entradas via `ctx.activity`.
- **Secrets** — criptografados em repouso. Acessados através `ctx.secrets.resolve(ref)`; valores raw nunca sao enviados para o plugin.
- **Tenancy** — todo recurso e escopado por `companyId` server-side.

O autor adapter/plugin **NAO DEVE** tentar forcar esses localmente. Nunca cache decisões de aprovação. Nunca decida orçamentos. Nunca compute permissão localmente.

---

## Anti-Patterns

- Um plugin que le secrets por path disco.
- Um adapter que reescreve o config agente para bypass validação plataforma.
- Código plugin que mantém estado mutável global entre jobs — use `ctx.state`.
- Plugins que abrem conexões outbound arbitrarias sem declarar a capacidade.
- Métodos JSON-RPC ad-hoc no lado plugin — atenha-se ao protocolo exposto pelo SDK.

---

## Checklist — Novo Adapter Integrado

- [ ] Pacote sob `packages/adapters/<name>/` nomeado `@paperclipai/adapter-<name>`
- [ ] `src/index.ts` exporta `type`, `label`, `models`, `agentConfigurationDoc`
- [ ] Subpaths `./server`, `./ui`, `./cli` exportados quando necessário
- [ ] `registerServerAdapter(adapter)` conectado em boot server
- [ ] `agentConfigurationDoc` e preciso e mínimo
- [ ] Testes unitários para logica spawn / parse / env

## Checklist — Novo Plugin

- [ ] Scaffolded com `pnpm paperclipai plugin init <name>`
- [ ] Manifesto declara jobs / webhooks / ferramentas / launchers
- [ ] Apenas as capacidades que você precisa sao declaradas
- [ ] `setup(ctx)` registra handlers, inscreve eventos, retorna sincronamente
- [ ] Config validado com `z.object(...)`
- [ ] `onHealth()` implementado
- [ ] Test harness de `@paperclipai/plugin-sdk/testing` cobre happy path + failure paths
- [ ] README descreve: proposito, configuração, capacidades requeridas, eventos que reage, jobs que registra

---

**Ultima atualização:** 2026-04 | **Versão:** 2.0.0 | **Autor:** The Bearded Bear
