# Audit Paperclip Architecture

## MISSION

Validate the two-layer architecture (control plane + adapters) and module boundaries of a Paperclip project.

## Procedure

### 1. Workspace shape

- [ ] `server/`, `ui/`, `cli/`, `packages/` directories present
- [ ] `packages/` contains `shared/`, `db/`, `adapter-utils/`, `mcp-server/`, `adapters/`, `plugins/`
- [ ] `pnpm-workspace.yaml` lists the workspaces
- [ ] Root `package.json` declares `"packageManager": "pnpm@9.15.x"`
- [ ] `pnpm run preflight:workspace-links` passes
- [ ] No legacy Lerna / npm workspaces config remains

### 2. Control plane modules

HTTP routes live in `server/src/routes/`, services in `server/src/services/`. Feature modules in `server/src/modules/<name>/` use three layers (`adapters → application → domain`, see its README). For each module:

- [ ] `domain/` — pure rules: no `drizzle-orm`, `@paperclipai/db`, services, routes or Node I/O
- [ ] `application/` — use cases and ports: no SQL client, concrete adapter or HTTP error helper
- [ ] `adapters/` — port implementations (Postgres, transactions, processes)
- [ ] Outside code imports the module `index.ts` only
- [ ] `pnpm check:module-boundaries` passes

Flag: any route that reads the DB directly, any service that builds SQL strings, any cross-module import bypassing the service layer.

### 3. Adapters (built-in, `packages/adapters/*`)

- [ ] Each adapter lives under `packages/adapters/<name>/` and is named `@paperclipai/adapter-<name>`
- [ ] `src/index.ts` exports `type`, `label`, `models`, `agentConfigurationDoc`
- [ ] Optional subpaths (`./server`, `./ui`, `./cli`) are present only when implemented
- [ ] **No governance logic** inside the adapter — the server owns budgets / approvals / permissions
- [ ] Server bootstrap registers it via `registerServerAdapter(...)`

### 3b. Plugins (`@paperclipai/plugin-sdk`)

- [ ] Scaffolded via `@paperclipai/create-paperclip-plugin` (or structurally equivalent)
- [ ] `definePlugin({ setup, onHealth })` in the worker entry
- [ ] Manifest declares only necessary capabilities
- [ ] No secrets read from disk; always via `ctx.secrets.resolve(ref)`

### 4. Shared types

- [ ] `packages/shared/src/types/` contains only `.ts` type declarations
- [ ] No runtime code (no functions, no classes)
- [ ] No framework imports (React, Express, etc.)

### 5. Web UI

- [ ] `ui/src/` API client consumes server types via `@paperclipai/shared` — no hand-rolled `fetch` with untyped responses
- [ ] No governance decisions in components (no "if budget > X then hide button" — server decides, UI renders)

### 6. Activity log coverage

Grep for each DB mutation (`INSERT`, `UPDATE`, `DELETE` not in migrations/seeds). Each must be adjacent to an activity event emission. Report mutations without a matching `logActivity(...)`.

### 7. OpenAPI spec

- [ ] `server/src/routes/openapi.ts` describes the routes (served at `GET /api/openapi.json`)
- [ ] Every route has a matching operation
- [ ] API client in sync with the server routes (types shared via `@paperclipai/shared`)

## Output

Markdown report with:
- Pass/fail per checkbox above
- Offending file paths (line numbers when available)
- Severity: Blocker / Major / Minor
- Score /25 for use by `/bear-paperclip:check all`
