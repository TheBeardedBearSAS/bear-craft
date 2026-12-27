---
description: "Échafauder une extension Paperclip (plugin via create-paperclip-plugin, ou adaptateur intégré)"
argument-hint: "[nom] [kind]"
---

# Générer une extension Paperclip

## Arguments

1. `name` (requis) — nom en kebab-case (ex. `linear-sync`, `custom-claude`)
2. `kind` (requis) — l'un de `plugin` | `adapter`

## Lequel choisir ?

| Besoin | Utiliser |
|---|---|
| Ajouter des fonctionnalités, intégrations, tâches, emplacements UI, ou un nouveau widget de tableau de bord | **plugin** |
| Ajouter une nouvelle option de **runtime IA** (nouvel agent CLI, nouveau runtime distant) | **adapter** |

En cas de doute : commencer par un plugin.

---

## `kind = plugin` (recommandé)

Paperclip fournit un échafaudeur officiel.

```bash
# Depuis un checkout Paperclip au tag de la version, après `pnpm install`
pnpm paperclipai plugin init my-plugin --output /path/to/plugins
# puis, dans le dossier généré (pnpm 9.15.x)
cd /path/to/plugins/my-plugin && corepack pnpm@9.15.0 install
```

En 2026.1221.0, les échafaudeurs installés depuis npm ne fonctionnent pas : `npx @paperclipai/create-paperclip-plugin` se termine avec le code 0 sans rien créer, et `paperclipai plugin init` échoue avec `Package package.json not found`. Gardez pnpm 9.15.x dans le dossier généré : pnpm 12 ignore ses `pnpm.overrides`, prend `@paperclipai/shared` sur le registre et les tests échouent.

Sortie (modèle par défaut) :

```
<nom-plugin>/
├── package.json
├── tsconfig.json
├── src/
│   ├── worker.ts          # definePlugin({ setup(ctx) }) + runWorker
│   ├── manifest.ts        # PaperclipPluginManifestV1
│   └── ui/                # optionnel — morceaux React pour emplacements UI
├── tests/
│   └── plugin.spec.ts     # createTestHarness de @paperclipai/plugin-sdk/testing
└── README.md
```

Worker minimal :

```ts
import { definePlugin, runWorker, z } from "@paperclipai/plugin-sdk";

const configSchema = z.object({
  apiKey: z.string().describe("Référence de clé API (ctx.secrets)"),
});

const plugin = definePlugin({
  async setup(ctx) {
    ctx.logger.info(`${ctx.manifest.displayName} démarre`);

    ctx.events.on("issue.created", async (event) => {
      ctx.logger.info("issue.created", { entityId: event.entityId });
      // ...
    });

    ctx.jobs.register("hello", async (job) => {
      ctx.logger.info("tâche hello", { runId: job.runId });
    });
  },
  async onHealth() {
    return { status: "ok" };
  },
});

export default plugin;
runWorker(plugin, import.meta.url);
```

### Essentiels du manifeste

Déclarer **uniquement** les capacités dont vous avez besoin :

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
  capabilities: ["http.outbound", "events.subscribe", "jobs.schedule", "secrets.read-ref"],  // scope étroit !
  instanceConfigSchema: { /* JSON Schema depuis zod */ },
  jobs: [{ jobKey: "hello", displayName: "Hello" }],
  // webhooks, lanceurs, emplacements ui, outils — ajouter uniquement ce que vous fournissez
};

export default manifest;
```

### Tests

```ts
import { describe, it, expect } from "vitest";
import { createTestHarness } from "@paperclipai/plugin-sdk/testing";
import manifest from "../src/manifest.js";
import plugin from "../src/worker.js";

describe("plugin hello", () => {
  it("logge au démarrage", async () => {
    const harness = createTestHarness({ manifest, config: { apiKey: "secret-ref" } });
    await plugin.definition.setup(harness.ctx);
    expect(harness.logs.some((l) => l.message.includes("démarre"))).toBe(true);
  });
});
```

### Installer & activer dans une instance Paperclip

```bash
paperclipai plugin install ./<nom-plugin>
paperclipai plugin list
paperclipai plugin enable <pluginKey>
paperclipai plugin inspect <pluginKey>
```

---

## `kind = adapter` (avancé)

Les adaptateurs intégrés vivent dans le monorepo Paperclip sous `packages/adapters/<nom>/`. En créer un signifie contribuer au projet Paperclip (ou un fork).

Copier un adaptateur existant (ex. `packages/adapters/pi-local/`) et l'adapter. La forme :

```
packages/adapters/<nom>/
├── package.json               # @paperclipai/adapter-<nom>
├── src/
│   ├── index.ts               # exports : type, label, models, agentConfigurationDoc
│   ├── server/index.ts        # cycle de vie du processus, logique de spawn
│   ├── ui/index.ts            # contributions UI optionnelles
│   └── cli/index.ts           # sous-commandes CLI optionnelles
└── CHANGELOG.md
```

`src/index.ts` minimal :

```ts
export const type = "<nom>_local";
export const label = "<Nom humain> (local)";
export const models = [
  { id: "<model-id>", label: "<Nom d'affichage>" },
];
export const agentConfigurationDoc = `# configuration d'agent ${type}
Adaptateur : ${type}
Champs principaux : cwd, model, command, extraArgs, env, workspaceStrategy, timeoutSec, graceSec
`;
```

Enregistrer l'adaptateur côté serveur au démarrage :

```ts
// server/src/adapters/index.ts
// ajoutez aussi "@paperclipai/adapter-<nom>": "workspace:*" à server/package.json
import { type, models, agentConfigurationDoc } from "@paperclipai/adapter-<nom>";
import { execute, testEnvironment } from "@paperclipai/adapter-<nom>/server";
import { registerServerAdapter } from "./registry.js";

registerServerAdapter({ type, execute, testEnvironment, models, agentConfigurationDoc });
```

Les adaptateurs ne calculent **pas** les budgets ou approbations. La gouvernance est le travail du serveur — l'adaptateur génère et supervise simplement le processus de l'agent.

---

## À faire / À ne pas faire

| À faire | À ne pas faire |
|---|---|
| Déclarer l'ensemble minimal de capacités | Demander `network` largement |
| Résoudre les secrets avec `ctx.secrets.resolve(ref)` | Passer des clés brutes dans le code du plugin |
| Utiliser `ctx.state` pour la persistence par scope | Écrire des fichiers sur le disque |
| Enregistrer les gestionnaires de manière synchrone dans `setup()` | Faire du travail async dans le chemin de retour de `setup()` |
| Garder la version du manifeste synchronisée avec `package.json` | Fournir des versions désynchronisées |

## Checklist post-échafaudage

- [ ] `pnpm install` réussit
- [ ] `pnpm typecheck` + `pnpm test` verts
- [ ] Le manifeste ne déclare que les capacités requises
- [ ] Le README couvre : objectif, config, secrets/capacités requis, événements gérés
- [ ] Pour les adaptateurs : `type` est stable, `models` véridiques, `agentConfigurationDoc` correspond aux champs réels
