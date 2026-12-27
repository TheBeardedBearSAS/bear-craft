# Security — Paperclip

> Paperclip orchestrates agents that spend tokens, call external APIs, and act on behalf of a company. Security failures here are **governance failures**: silent budget drains, unauthorized actions, leaked secrets. Treat them accordingly.
>
> Observed stack: server + CLI + UI, **Better Auth** for authentication, PostgreSQL for persistence.

## Threat Model Overview

| Asset | Primary threats |
|---|---|
| Company secrets (API keys, external credentials) | Exfiltration through logs, errors, or plugin leaks |
| Budgets (spend in cents, attempted runs) | Silent overrun, bypass of platform enforcement |
| Approval gates | Bypass (agent executes before approval resolves) |
| Activity log | Tampering, forged events |
| Tenancy (per-company isolation) | Cross-company reads on the same instance |
| Agent runtime isolation | A rogue agent process escaping its workspace |
| Plugins | Over-scoped capabilities, exfil through declared HTTP |

---

## OWASP Top 10 (2025) — Paperclip focus

| # | Focus |
|---|---|
| A01 — Broken Access Control | Every endpoint checks the caller against `companyId` (`assertCompanyAccess`). Adapter / plugin capabilities enforced host-side (`CapabilityDeniedError`). |
| A04 — Cryptographic Failures | Secrets encrypted at rest with authenticated encryption. TLS 1.3 for any public endpoint. Passwords — if used — via the Better Auth hashing strategy (scrypt by default). |
| A05 — Injection | Parameterized queries only. Zod validation at boundaries (config, RPC, HTTP). No raw SQL string building. |
| A06 — Insecure Design | Budgets enforced at dispatch, not client-side. Approvals are synchronous gates. |
| A02 — Security Misconfiguration | No default admin credentials. CSP + HSTS on the UI. |
| A03 — Software Supply Chain | `pnpm audit` gate, `packageManager` pinned (`pnpm@9.15.x`), `pnpm-lock.yaml` committed, `pnpm.patchedDependencies` documented. |
| A10 — Mishandling Exceptions | Domain errors logged as activity. Stack traces never cross the API boundary in prod. |

---

## Authentication — Better Auth

- User-facing auth is handled by [Better Auth](https://better-auth.com). Configure a strong `BETTER_AUTH_SECRET` (at least 32 bytes of entropy) per environment. **Never** reuse secrets across environments.
- Sessions: HTTP-only cookies managed by Better Auth, whose default is `SameSite=Lax`. Keep `Secure` cookies (HTTPS) on any non-local deployment.
- CEO bootstrap: `paperclipai auth bootstrap-ceo` (`authenticated` mode) prints a time-limited invite URL for the first admin. Treat the URL as a secret.
- DNS rebinding ([GHSA-x8hx-rhr2-9rf7](https://github.com/paperclipai/paperclip/security/advisories/GHSA-x8hx-rhr2-9rf7), critical, affected `< 0.3.1`): `local_trusted` asks the browser for no login. Keep the exposure `private` (the Host guard applies there), add hostnames only with `paperclipai allowed-hostname <host>`, never publish such an instance.

---

## Secrets

- Secrets live in a dedicated store and are referenced by **secret reference** (`secretRef`) in configs, not by value.
- Plugins / adapters never see raw secret values — they call `ctx.secrets.resolve(ref)` (plugins) or rely on runtime-injected env (adapters for agent processes).
- Log redaction: any field whose key matches `/key|token|secret|password|authorization|cookie/i` is redacted before logging.
- Never commit `.env` files. `.env.example` only.

---

## Approval Gates

- Approval records are first-class domain entities (`/approvals` routes).
- An agent action that requires approval **must** wait for a platform decision. The server is the arbiter.
- Approval decisions are append-only events; no update-in-place on a decided approval.
- No self-approval (the agent requesting is never the approver).
- Plugins can react to approval events via `ctx.events.on("approval.decided", ...)` but cannot decide approvals themselves.

---

## Budgets

- Budgets are **hard limits** enforced by the server at dispatch.
- When a budget is reached, the server rejects the next action with a domain error. Adapters see the error; they do not compute the check.
- Every cost event is persisted and visible in the activity log and dashboard.

---

## Tenancy

- Every resource is scoped by `companyId`. Endpoints derive `companyId` from the session or URL path (`/companies/:companyId/...`), **never** from a trusted client body.
- Cross-company reads are rejected and logged.
- Plugins receive entities scoped to the company they are authorized for.

---

## Plugins — Capabilities

- Plugins declare required capabilities in the manifest (`PaperclipPluginCapability`).
- The host enforces capabilities. Missing a capability → `CapabilityDeniedError` at call time.
- Only request the capabilities you need. Requesting `network` or `filesystem` broadly is a red flag in review.

---

## HTTP Security Headers (UI)

Ship on UI responses:

```
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Permissions-Policy: geolocation=(), camera=(), microphone=()
```

Adjust CSP script/style sources if the UI requires specific CDNs; otherwise keep `'self'` only.

---

## Supply Chain

- `pnpm install --frozen-lockfile` in CI.
- `pnpm audit --audit-level=high` in CI; fail the build on high / critical.
- `packageManager` pinned in `package.json`.
- `pnpm.patchedDependencies` kept in sync with `patches/` and reviewed when the base package changes.
- Consider SBOM generation (CycloneDX) and Sigstore signing of published packages (`@paperclipai/plugin-sdk`, adapter packages).

---

## Logging & Audit

- **Do log** (as structured activity events): agent hiring, approvals, budget changes, cost events, plugin installs/upgrades, secret writes (metadata only, never values).
- **Never log**: secret values, full request bodies that contain secrets, full session tokens.
- Activity log is append-only. Enforce it at the DB layer if possible (triggers, permissions).

---

## Incident Response

- **Emergency STOP per company** (2026.1221.0+) — company settings or `POST /api/companies/{companyId}/emergency-stop` (board user, not a viewer): blocks new starts and retries, cancels queued and running runs; `.../emergency-resume` lifts it. The CLI has no command for it.
- **Plugin disable** — `paperclipai plugin disable <id>` stops a misbehaving plugin without uninstalling it.
- **Audit export** — `GET /api/companies/{companyId}/audit/agent-actions.csv` for post-incident review.

---

## Checklist

- [ ] All endpoints scoped by `companyId` from session or path — never from client body
- [ ] `BETTER_AUTH_SECRET` unique per environment, ≥ 32 bytes entropy
- [ ] Secrets never logged, accessed through `ctx.secrets.resolve(ref)` (plugins)
- [ ] Approval gates enforced server-side only
- [ ] Budgets are hard limits (CI test enforces denial at boundary)
- [ ] Plugin manifest declares only the capabilities it actually needs
- [ ] CSP + HSTS + COOP + CORP headers shipped on UI
- [ ] `pnpm audit` `high` clean
- [ ] Activity log append-only, DB-enforced where possible
- [ ] Emergency STOP + plugin disable tested

## Upgrade Notes: Breaking Changes (2026.916.0 to 2026.1221.0)

Verified against the official GitHub release notes (paperclipai/paperclip).

- **2026.916.0**: agent APIs no longer return plaintext credentials (`plain` bindings are redacted: use `secretRef`, never read secrets back); "cheap model profiles" removed (migration `0236` strips stored `modelProfiles`); `X-Forwarded-Host` is honored only when the immediate peer passes `TRUST_PROXY` (set it behind a reverse proxy, otherwise the raw `Host` header is used); the legacy Anthropic REST connection option is removed (REST tool connections are validated as REST).
- **2026.1001.0**: the legacy Composio broker is retired (no automated migration; replacement: Composio Connect behind the `enableMcpAggregators` flag). Execution harnesses now default to **full auto**: ACPX/Claude `approve-all`, OpenCode `allow`, Codex `never` (no approval pauses). To keep provider-side approval gates, set an explicit restrictive mode per agent: `acpxPermissionMode` (`approve-paperclip`, `approve-reads` or `deny-all`) or `opencodePermissionMode` (`ask` or `deny`). Paperclip's own governed approvals still apply.
- **2026.1005.0**: `PAPERCLIP_CLOUD_UI_SNIPPET` / `PAPERCLIP_CLOUD_UI_SNIPPET_B64` no longer inject HTML (move the integration to a plugin UI contribution); an @-mention in a task comment is context only and no longer starts a run (only explicit assignment or review requests do).
- **2026.1012.0**: workspace restore locks are now SQLite file locks under `<instance root>/locks/directory-merge/`: stop all old server and worker processes before upgrading or rolling back; tool grants with unknown selectors or malformed restrictions now deny access (review custom grants).
- **2026.1023.0**: the Operator role preset grows from one grant (`tasks:assign`) to fourteen (existing Operators receive them at startup: review who holds the role); inviting an Admin now requires join approval and inviting an Owner also requires member-permission management; GitHub review bots move behind the experimental `enableGitHubReviewBots` (retired in 2026.1207.0) setting (off by default); budgets now hold on unpriced usage by default (the `unpricedUsagePolicy` budget-policy setting defaults to `block`; `allow` keeps runs going); owners and admins no longer see private tasks by default (audited break-glass read with `?breakGlass=true`) and a direct read of a private task by a non-member returns `404`; private tasks and projects (shared with named people and agents; hidden from lists, search, transcripts and plugins for everyone else); every agent gets a persistent Ed25519 keypair encrypted at rest (`PAPERCLIP_AGENT_KEY_ID`, `PAPERCLIP_AGENT_PUBLIC_KEY`, `PAPERCLIP_AGENT_PRIVATE_KEY` for managed processes: never log the private key); bring-your-own model gateways via Connectors (OpenRouter, Amazon Bedrock, Google Gemini, Responses/Messages/Chat Completions endpoints).
- **2026.1106.0**: the Pipelines experiment is removed (`pipelines` CLI commands, `pipelines:write` permission; a stored `enablePipelines` value is ignored); run failures no longer reach Sentry by default (set `PAPERCLIP_SENTRY_RUN_FAILURES` to `unexpected` or `all` to keep reporting); the run history endpoint returns 200 rows by default and at most 1,000 (pass an explicit `limit`); `paperclipai agent instructions-file:delete` requires `--yes`; new agents default to the Paperclip Runner on qualified hosts, which needs GNU libc 2.39 or later on Linux (otherwise use the "Legacy runner" override under Advanced); GitHub Copilot joins as a native harness (CLI 1.0.88, saved GitHub token); agent observability can be exported to Braintrust or a custom OTLP HTTP endpoint (Company Settings → General → Agent observability, off by default).
- **2026.1117.0**: the built-in Google Workspace connector is off by default, including connections saved on 2026.1106.0 (re-enable it via `enableGoogleWorkspaceConnector`, Settings → Experimental); every subtask now gets its own execution workspace (no shared parent checkout: merge or push through Git; `inheritExecutionWorkspaceFromIssueId` copies only the project and workspace strategy); agent-created task trees stop at parent → child (a grandchild request is created beside the requester and returns `parentAdjusted: true`); native agents report their status through `paperclip_finish` / `paperclip_block` (an agent's own `PATCH /api/issues/{id}` status change returns `409 native_run_status_reported_by_finish`); local Codex and OpenCode Runner agents stay warm for 5 minutes by default (migration `0443`; set Runner lifecycle to "Turn by turn" to opt out); skill packages move out of PostgreSQL into file/object storage (migration `0415`; this release becomes the rollback floor; set `PAPERCLIP_SKILL_PACKAGE_STORAGE_ENABLED=false` on every process during a mixed-version rolling upgrade; keep that storage durable and backed up); Enter now submits task replies (`enableLegacyComposerSubmit` restores Cmd/Ctrl+Enter); `pi_local` processes no longer inherit the server's `PAPERCLIP_*` environment (set the needed variables in the agent's adapter env).
- **2026.1202.0**: **security**: assistant connections (MCP) are always on: `enablePublicMcp` is retired (a stored `false` is ignored) and any authenticated instance with a valid public URL serves `/mcp/paperclip` (discovery, OAuth, tools); a connection exists only after a person approves OAuth consent for one company and can be revoked, but there is no instance-wide off switch, so restrict `/mcp/paperclip` at the reverse proxy if it must stay off; in `local_trusted` mode agent processes no longer get implicit board access (a request from an agent run's process tree is treated as unauthenticated and must use the run's own credentials; Windows, platforms without process inspection and Linux when `/proc/net/tcp` is unreadable keep the old behaviour with a warning); the server refuses to start ACPX agents when an `ACPX_AUTH_*` variable is set on the host (remove them from the server environment); agents can no longer create routine webhooks with `signingMode: "none"` (403; use `bearer` or `hmac_sha256`); agents no longer receive tool gateway token values (`pendingReveal: true`; the responsible person reveals it once via `POST /api/tool-gateway/gateway-tokens/:tokenId/reveal`); budget changes through `PATCH /api/agents/:id`, configuration rollback, agent create or immediate hire are board-only; agents reach plugin tools only through an installed connection (migration `0491`; otherwise `deny_connection_not_installed`); native agents no longer receive `PAPERCLIP_NATIVE_MCP_NAME` / `_URL` / `_TOKEN`; Claude agents started through ACPX lose `CronCreate`, `CronDelete`, `CronList` and `ScheduleWakeup` (use Paperclip routines and monitors). **Behaviour**: a native task with a pull request deliverable stays open until the PR is verified as merged on GitHub; a project's workspace storage is fixed at creation (`409 project_storage_locked`) and `Project.environmentId` is removed from the API contract (set the environment on the agent instead); remote sandbox runs (Daytona, CreateOS, boxd) default to a warm sandbox for the idle window (5 minutes by default).
- **2026.1207.0**: **breaking**: deployment-wide OAuth clients (`PAPERCLIP_TOOL_OAUTH_CLIENT_ID`/`_SECRET` and the per-provider `PAPERCLIP_TOOL_OAUTH_<PROVIDER>_CLIENT_ID`/`_SECRET`) now apply only to gallery apps, and the secret goes only to the app's pinned token endpoint or a token endpoint on the same host as its fixed URLs; a pasted custom MCP server no longer receives the deployment client and fails with `oauth_instance_client_endpoint_mismatch` (add an OAuth client on that connection instead). **Security**: outside `local_trusted` mode the default `strict_agent_keys` identity policy rejects `--as <name>` profiles with `403 agent_key_required` (use the agent's own key); agents get `403` when setting `scope: "board"` except in chat-to-board handoffs; links clicked from chat, artifacts, MCP apps and plugin UI open only for http(s) or same-origin URLs; tool-call request bodies are redacted from failed-request logs; approving a tool review in an agent chat is limited to the chat's owner and the usual resolvers; per-agent connection installs are enforced on every transport; token-shaped environment variable names and secret aliases are rejected, and a secret that a connection signs in with can't be deleted or disabled (`409 secret_used_by_connection`). **Removed settings**: `enableAwsConnector` and `enableGitHubReviewBots` are retired and always on (a stored `false` is ignored; review bots no longer depend on `enableChatConnectors`); new `enableAntigravitySwarm` (off by default). **Behaviour**: Paperclip's own Google sign-in ("Connect with Paperclip") is offered only on Paperclip Cloud and returns `422 google_sign_in_cloud_only` elsewhere (self-hosted instances use their own Google OAuth client); default issue lists and counts leave out `channel`-scoped tasks; Google Antigravity becomes a regular harness (`agy` CLI 1.5.19, through the Paperclip Runner). **Migrations** `0500`–`0513` run on upgrade, none drops a table: `0500` gives each responsibility area an owner and marks existing tasks that came from a responsibility dashboard or automation conversation private to that person; `0511` adds a `scope` to every task; index migrations are built `CONCURRENTLY` (`0508` and `0511` can be slow on large histories).
- **2026.1214.0**: no breaking change. **Security**: credential values in flattened connector setup fields and `headers.*` paths are redacted from HTTP failure logs; tool gateway routes no longer return raw internal error text; company zip imports verify CRC-32 checksums; comments and documents written by Paperclip Runner agents are tagged with the writer's source trust on every write path, so the low-trust quarantine also covers run replies. **Migrations** `0514`–`0520` run on upgrade, none drops a table or column: `0515` adds `user_recent_tasks` (server-side Recents, imported from each browser on first load); the index migrations `0516`, `0517`, `0519` and `0520` are built `CONCURRENTLY`. New optional variable `PAPERCLIP_ONBOARDING_MODELS`.
- **2026.1221.0**: no configuration or API change requires action. **Guardrails**: budget policies can cap attempted runs (metric `attempted_runs`, windows `rolling_24h` / `rolling_72h` / `rolling_7d`) next to spend (`billed_cents`); company **Emergency STOP**; optional subscription-only AI billing policy (default stays paid allowed). **Security**: credential headers and URL query strings are redacted from logs and telemetry; connection OAuth tokens are kept out of agent secret bindings. The experimental Cases feature and `enableCases` are removed; the Slack connector is split into Slack and Slackbot. **Migrations** `0521`–`0532` run on upgrade, none drops a table or column.

---

**Last updated:** 2026-04 | **Version:** 2.0.0 | **Author:** The Bearded Bear
