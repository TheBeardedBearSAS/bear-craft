---
description: "Scaffold a Paperclip extension (plugin via create-paperclip-plugin, or built-in adapter)"
argument-hint: "[name] [kind]"
---

# Generate a Paperclip Extension

## Arguments

1. `name` (required) — kebab-case name (e.g. `linear-sync`, `custom-claude`)
2. `kind` (required) — one of `plugin` | `adapter`

## Which one?

| Need | Use |
|---|---|
| Add features, integrations, jobs, UI slots, or a new dashboard widget | **plugin** |
| Add a new **AI runtime** option (new CLI agent, new remote runtime) | **adapter** |

If in doubt: start with a plugin.

---

## `kind = plugin` (recommended)

Paperclip ships a first-party scaffolder.

```bash
# From a Paperclip checkout at the release tag, after `pnpm install`
pnpm paperclipai plugin init my-plugin --output /path/to/plugins
# then, in the generated folder (pnpm 9.15.x)
cd /path/to/plugins/my-plugin && corepack pnpm@9.15.0 install
```

At 2026.1221.0 the npm-installed scaffolders do not work: `npx @paperclipai/create-paperclip-plugin` exits 0 without creating anything, and `paperclipai plugin init` fails with `Package package.json not found`. Keep pnpm 9.15.x in the generated folder: pnpm 12 ignores its `pnpm.overrides`, takes `@paperclipai/shared` from the registry and the tests fail.

Output (default template):

```
<plugin-name>/
├── package.json
├── tsconfig.json
├── src/
│   ├── worker.ts          # definePlugin({ setup(ctx) }) + runWorker
│   ├── manifest.ts        # PaperclipPluginManifestV1
│   └── ui/                # optional — React pieces for UI slots
├── tests/
│   └── plugin.spec.ts     # createTestHarness from @paperclipai/plugin-sdk/testing
└── README.md
```

Minimal worker:

```ts
import { definePlugin, runWorker, z } from "@paperclipai/plugin-sdk";

const configSchema = z.object({
  apiKey: z.string().describe("API key reference (ctx.secrets)"),
});

const plugin = definePlugin({
  async setup(ctx) {
    ctx.logger.info(`${ctx.manifest.displayName} starting`);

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

### Manifest essentials

Declare **only** the capabilities you need:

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
  capabilities: ["http.outbound", "events.subscribe", "jobs.schedule", "secrets.read-ref"],  // narrow scope!
  instanceConfigSchema: { /* JSON Schema from zod */ },
  jobs: [{ jobKey: "hello", displayName: "Hello" }],
  // webhooks, launchers, ui slots, tools — add only what you ship
};

export default manifest;
```

### Tests

```ts
import { describe, it, expect } from "vitest";
import { createTestHarness } from "@paperclipai/plugin-sdk/testing";
import manifest from "../src/manifest.js";
import plugin from "../src/worker.js";

describe("hello plugin", () => {
  it("logs on startup", async () => {
    const harness = createTestHarness({ manifest, config: { apiKey: "secret-ref" } });
    await plugin.definition.setup(harness.ctx);
    expect(harness.logs.some((l) => l.message.includes("starting"))).toBe(true);
  });
});
```

### Install & enable in a Paperclip instance

```bash
paperclipai plugin install ./<plugin-name>
paperclipai plugin list
paperclipai plugin enable <pluginKey>
paperclipai plugin inspect <pluginKey>
```

---

## `kind = adapter` (advanced)

Built-in adapters live in the Paperclip monorepo under `packages/adapters/<name>/`. Creating one means contributing to the Paperclip project (or a fork).

Copy an existing adapter (e.g. `packages/adapters/pi-local/`) and adapt it. The shape:

```
packages/adapters/<name>/
├── package.json               # @paperclipai/adapter-<name>
├── src/
│   ├── index.ts               # exports: type, label, models, agentConfigurationDoc
│   ├── server/index.ts        # process lifecycle, spawn logic
│   ├── ui/index.ts            # optional UI contributions
│   └── cli/index.ts           # optional CLI subcommands
└── CHANGELOG.md
```

Minimal `src/index.ts`:

```ts
export const type = "<name>_local";
export const label = "<Human name> (local)";
export const models = [
  { id: "<model-id>", label: "<Display name>" },
];
export const agentConfigurationDoc = `# ${type} agent configuration
Adapter: ${type}
Core fields: cwd, model, command, extraArgs, env, workspaceStrategy, timeoutSec, graceSec
`;
```

Register the adapter server-side at boot:

```ts
// server/src/adapters/index.ts
// also add "@paperclipai/adapter-<name>": "workspace:*" to server/package.json
import { type, models, agentConfigurationDoc } from "@paperclipai/adapter-<name>";
import { execute, testEnvironment } from "@paperclipai/adapter-<name>/server";
import { registerServerAdapter } from "./registry.js";

registerServerAdapter({ type, execute, testEnvironment, models, agentConfigurationDoc });
```

Adapters do **not** compute budgets or approvals. Governance is the server's job — the adapter just spawns and supervises the agent process.

---

## Do / Don't

| Do | Don't |
|---|---|
| Declare the minimal capability set | Request `network` broadly |
| Resolve secrets with `ctx.secrets.resolve(ref)` | Pass raw keys into plugin code |
| Use `ctx.state` for per-scope persistence | Write files to disk |
| Register handlers synchronously in `setup()` | Do async work inside `setup()` return path |
| Keep manifest version in sync with `package.json` | Ship mismatched versions |

## Post-scaffold checklist

- [ ] `pnpm install` succeeds
- [ ] `pnpm typecheck` + `pnpm test` green
- [ ] Manifest declares only the required capabilities
- [ ] README covers: purpose, config, required secrets/capabilities, events handled
- [ ] For adapters: `type` is stable, `models` truthful, `agentConfigurationDoc` matches real fields
