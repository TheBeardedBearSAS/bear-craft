# New Feature Checklist — Paperclip

A feature in Paperclip typically touches one or more **modules** (`server/src/modules/*`) and sometimes an **adapter**. Use this checklist end-to-end.

## 0. Analysis (before writing code)

- [ ] Identify the domain(s) affected (agents / approvals / costs / …)
- [ ] Determine if governance is impacted (budgets, approvals, activity log)
- [ ] List the data migration, if any
- [ ] Check for cross-tenant implications
- [ ] Write a 5-line design note: what changes, why, which files

## 1. Schema (if applicable)

- [ ] Migration generated under `packages/db/src/migrations/` (`pnpm db:generate`)
- [ ] New columns nullable OR backfilled in the same migration
- [ ] Indexes on any column used in WHERE clauses
- [ ] Activity log table untouched (it's append-only)
- [ ] `pnpm db:migrate` succeeds locally

## 2. Types (`packages/shared/src/types`)

- [ ] New domain types added in `packages/shared/src/types/<domain>.ts`
- [ ] No runtime code in `packages/shared/src/types/`
- [ ] Discriminated unions used for variant types
- [ ] Re-export path updated if necessary

## 3. Service (`server/src/services/<domain>.ts`)

- [ ] Business logic lives here
- [ ] Returns typed results or throws `HttpError`
- [ ] Emits an activity event on every mutation
- [ ] Enforces budget / approval gates where relevant
- [ ] Tenancy: check `companyId` with `assertCompanyAccess`, filter accordingly
- [ ] Unit tests with mocked repository

## 4. Repository (`server/src/modules/<domain>/adapters/`)

- [ ] Parameterized queries only
- [ ] No business logic
- [ ] Integration tests against a real Postgres

## 5. Routes (`server/src/routes/<domain>.ts`)

- [ ] One route per operation
- [ ] Input validated via zod (or equivalent)
- [ ] Responses typed; errors raised with the helpers of `server/src/errors.ts`
- [ ] No direct DB access
- [ ] OpenAPI spec updated

## 6. Web UI (if applicable)

- [ ] API client in sync with the server routes (types shared via `@paperclipai/shared`)
- [ ] New UI under `ui/src/` (follow the existing routing convention)
- [ ] Governance flags come from the server, not client-computed
- [ ] Loading and error states handled
- [ ] Accessibility: keyboard + screen-reader paths verified

## 7. Extension surface (if the feature requires changes)

### Built-in adapter (AI runtime)

- [ ] `packages/adapters/<name>/src/index.ts` — `type` / `label` / `models` / `agentConfigurationDoc` still accurate
- [ ] Server-side registry entry updated (`registerServerAdapter`)
- [ ] Existing agent configs still validate (no breaking field rename)

### Plugin (feature)

- [ ] Manifest capabilities remain minimal (add only what this feature requires)
- [ ] `definePlugin({ setup })` wiring for new events / jobs / data providers
- [ ] Config schema (zod) updated with clear descriptions
- [ ] Plugin test harness from `@paperclipai/plugin-sdk/testing` still passes

## 8. Tests

- [ ] Unit: service logic + error paths
- [ ] Integration: module routes + DB with real Postgres
- [ ] Cross-tenant isolation: user A of company X cannot touch company Y data
- [ ] Budget enforcement: at the hard stop, new work is refused with HTTP 409 and the scope is paused
- [ ] Approval gating: action blocks until approved or times out
- [ ] Adapter tests: re-run those of every touched adapter
- [ ] Coverage thresholds still green (≥ 80 global, ≥ 90 for agents/approvals/costs)

## 9. Documentation

- [ ] CHANGELOG entry under `## Unreleased`
- [ ] OpenAPI spec committed
- [ ] Adapter README updated if the supported actions changed
- [ ] Runbook updated if the feature impacts incident response (Emergency STOP, revocation, export)

## 10. Review

- [ ] Self-review: `git diff main...HEAD`
- [ ] Run `/bear-paperclip:check all` locally
- [ ] PR description: what, why, migration plan, rollback plan
- [ ] Tests green for every touched adapter

## 11. Rollout

- [ ] Deploy plan: migrate forward, deploy code, verify health
- [ ] Emergency STOP still functional after deploy
- [ ] Activity log visibly captures the new feature's events
