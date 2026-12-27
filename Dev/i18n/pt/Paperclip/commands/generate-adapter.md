---
description: "Scaffold uma extensão Paperclip (plugin via create-paperclip-plugin, ou adapter built-in)"
argument-hint: "[name] [kind]"
---

# Gerar uma Extensão Paperclip

## Argumentos

1. `name` (obrigatório) — nome kebab-case (ex. `linear-sync`, `custom-claude`)
2. `kind` (obrigatório) — um de `plugin` | `adapter`

## Qual usar?

| Necessidade | Use |
|---|---|
| Adicionar features, integrações, jobs, UI slots, ou novo widget dashboard | **plugin** |
| Adicionar uma nova opção **runtime AI** (novo agente CLI, novo runtime remoto) | **adapter** |

Se em duvida: comece com um plugin.

---

## `kind = plugin` (recomendado)

Paperclip envia um scaffolder first-party.

```bash
# A partir de um checkout do Paperclip na tag da versão, após `pnpm install`
pnpm paperclipai plugin init my-plugin --output /path/to/plugins
# depois, na pasta gerada (pnpm 9.15.x)
cd /path/to/plugins/my-plugin && corepack pnpm@9.15.0 install
```

Na 2026.1221.0 os scaffolders instalados pelo npm não funcionam: `npx @paperclipai/create-paperclip-plugin` termina com código 0 sem criar nada, e `paperclipai plugin init` falha com `Package package.json not found`. Mantenha o pnpm 9.15.x na pasta gerada: o pnpm 12 ignora os `pnpm.overrides` dela, obtém `@paperclipai/shared` do registro e os testes falham.

Saída (template padrão):

```
<plugin-name>/
├── package.json
├── tsconfig.json
├── src/
│   ├── worker.ts          # definePlugin({ setup(ctx) }) + runWorker
│   ├── manifest.ts        # PaperclipPluginManifestV1
│   └── ui/                # opcional — pecas React para UI slots
├── tests/
│   └── plugin.spec.ts     # createTestHarness de @paperclipai/plugin-sdk/testing
└── README.md
```

Worker mínimo:

```ts
import { definePlugin, runWorker, z } from "@paperclipai/plugin-sdk";

const configSchema = z.object({
  apiKey: z.string().describe("Referencia chave API (ctx.secrets)"),
});

const plugin = definePlugin({
  async setup(ctx) {
    ctx.logger.info(`${ctx.manifest.displayName} iniciando`);

    ctx.events.on("issue.created", async (event) => {
      ctx.logger.info("issue.created", { entityId: event.entityId });
      // ...
    });

    ctx.jobs.register("hello", async (job) => {
      ctx.logger.info("hello job", { runId: job.runId });
    });
  },
  async onHealth() {
    return { status: "ok" };
  },
});

export default plugin;
runWorker(plugin, import.meta.url);
```

### Essenciais do Manifesto

Declare **apenas** as capacidades que você precisa:

```ts
import type { PaperclipPluginManifestV1 } from "@paperclipai/plugin-sdk";

const manifest: PaperclipPluginManifestV1 = {
  apiVersion: 1,
  id: "acme-linear-sync",
  displayName: "Acme Linear Sync",
  description: "Sync issues with Linear",
  author: "Acme",
  entrypoints: { worker: "./dist/worker.js" },
  version: "0.1.0",
  categories: ["connector"],
  capabilities: ["http.outbound", "events.subscribe", "jobs.schedule", "secrets.read-ref"],  // escopo estreito!
  instanceConfigSchema: { /* JSON Schema de zod */ },
  jobs: [{ jobKey: "hello", displayName: "Hello" }],
  // webhooks, launchers, ui slots, tools — adicione apenas o que você envia
};

export default manifest;
```

### Testes

```ts
import { describe, it, expect } from "vitest";
import { createTestHarness } from "@paperclipai/plugin-sdk/testing";
import manifest from "../src/manifest.js";
import plugin from "../src/worker.js";

describe("hello plugin", () => {
  it("loga em startup", async () => {
    const harness = createTestHarness({ manifest, config: { apiKey: "secret-ref" } });
    await plugin.definition.setup(harness.ctx);
    expect(harness.logs.some((l) => l.message.includes("iniciando"))).toBe(true);
  });
});
```

### Instalar e habilitar em uma instancia Paperclip

```bash
paperclipai plugin install ./<plugin-name>
paperclipai plugin list
paperclipai plugin enable <pluginKey>
paperclipai plugin inspect <pluginKey>
```

---

## `kind = adapter` (avançado)

Adapters built-in vivem no monorepo Paperclip sob `packages/adapters/<name>/`. Criar um significa contribuir para o projeto Paperclip (ou um fork).

Copie um adapter existente (ex. `packages/adapters/pi-local/`) e adapte-o. O shape:

```
packages/adapters/<name>/
├── package.json               # @paperclipai/adapter-<name>
├── src/
│   ├── index.ts               # exports: type, label, models, agentConfigurationDoc
│   ├── server/index.ts        # lifecycle processo, logica spawn
│   ├── ui/index.ts            # contribuições UI opcionais
│   └── cli/index.ts           # subcomandos CLI opcionais
└── CHANGELOG.md
```

`src/index.ts` mínimo:

```ts
export const type = "<name>_local";
export const label = "<Nome humano> (local)";
export const models = [
  { id: "<model-id>", label: "<Nome exibicao>" },
];
export const agentConfigurationDoc = `# ${type} agent configuration
Adapter: ${type}
Core fields: cwd, model, command, extraArgs, env, workspaceStrategy, timeoutSec, graceSec
`;
```

Registre o adapter server-side em boot:

```ts
// server/src/adapters/index.ts
// adicione também "@paperclipai/adapter-<name>": "workspace:*" em server/package.json
import { type, models, agentConfigurationDoc } from "@paperclipai/adapter-<name>";
import { execute, testEnvironment } from "@paperclipai/adapter-<name>/server";
import { registerServerAdapter } from "./registry.js";

registerServerAdapter({ type, execute, testEnvironment, models, agentConfigurationDoc });
```

Adapters **nao** computam orçamentos ou aprovações. Governança e trabalho do server — o adapter apenas spawna e supervisiona o processo agente.

---

## Fazer / Nao Fazer

| Fazer | Nao Fazer |
|---|---|
| Declare o conjunto de capacidade mínimo | Solicitar `network` amplamente |
| Resolver secrets com `ctx.secrets.resolve(ref)` | Passar chaves raw em código plugin |
| Usar `ctx.state` para persistência por escopo | Escrever arquivos em disco |
| Registrar handlers sincronamente em `setup()` | Fazer trabalho async dentro de path retorno `setup()` |
| Manter versão manifest em sincronia com `package.json` | Enviar versões desencontradas |

## Checklist pos-scaffold

- [ ] `pnpm install` sucesso
- [ ] `pnpm typecheck` + `pnpm test` verde
- [ ] Manifesto declara apenas as capacidades requeridas
- [ ] README cobre: proposito, config, secrets/capacidades requeridos, eventos tratados
- [ ] Para adapters: `type` e estável, `models` verdadeiro, `agentConfigurationDoc` corresponde campos reais
