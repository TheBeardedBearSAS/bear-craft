# Audit Paperclip Security

## MISSION

Review tenancy isolation, secrets handling, approval gates, budget enforcement, adapter channel, HTTP headers, and supply chain.

## Procedure

### 1. Tenant isolation

- [ ] `companyId` comes from the URL path or the authenticated actor and is checked with `assertCompanyAccess`, never trusted from the body
- [ ] Every repository query filters by `companyId`
- [ ] A cross-tenant isolation integration test exists per module
- [ ] Audit log captures rejected cross-tenant attempts

Grep for suspicious patterns: `req.body.companyId`, `req.query.companyId`, `WHERE company_id = $1` without provenance check.

### 2. Secrets

- [ ] `secrets` table column uses authenticated encryption (AES-256-GCM) with KMS-sourced or env-sourced master key
- [ ] Secrets delivered to adapters at invocation time, not at startup
- [ ] No secret value appears in any log message (regex scan stored log samples)
- [ ] `.env` not in git; `.env.example` is
- [ ] Secret encryption key rotation procedure documented (environment-specific, never reused)

### 3. Approval gates

- [ ] Approval decisions live in `approvals` table, append-only (verify with a DB trigger or migration)
- [ ] No code path allows an adapter to execute an action with `requires_approval` before the control plane returns `approved`
- [ ] No self-approval (the agent requesting cannot be the approver)

### 4. Budgets (hard limits)

- [ ] A test verifies that at the hard stop the scope is paused (`pauseReason: "budget"`) and new work is refused with HTTP 409
- [ ] Unpriced usage (models without a price) is reviewed: since 2026.1023.0 the `unpricedUsagePolicy` budget-policy setting defaults to `block`, so budgets hold instead of silently continuing; never switch it to `allow` without an explicit budget decision
- [ ] No code path spends past `budgetMonthlyCents` (metric `billed_cents`) or past an `attempted_runs` cap silently
- [ ] Budget changes emit activity events

### 5. Plugin sandbox & adapter boundaries

- [ ] Every installed plugin declares only the capabilities it actually needs (review the manifest against its code)
- [ ] `ctx.http` calls go through the host-controlled client (no raw `fetch` / `axios` smuggled in)
- [ ] Plugin config values come from `ctx.config.get()`; no reads from `process.env` at runtime
- [ ] Adapters contain no governance logic — spawn + supervise only
- [ ] Public endpoints run behind TLS 1.3 (terminate at a reverse proxy if needed)

### 6. HTTP headers (web UI responses)

Verify shipped headers:
- `Content-Security-Policy` (no `unsafe-inline` for scripts)
- `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Cross-Origin-Opener-Policy: same-origin`
- `Cross-Origin-Resource-Policy: same-origin`
- `Permissions-Policy` present

### 7. Authentication

- [ ] Password hashing left to Better Auth (scrypt by default) or a stronger Argon2id override
- [ ] Session cookies `HttpOnly`, `Secure`, `SameSite=Lax`/`Strict`
- [ ] JWT (if used) — EdDSA / Ed25519, 15-minute expiry, DPoP on sensitive endpoints

### 8. Supply chain

- [ ] `pnpm audit --audit-level=high` clean
- [ ] `packageManager` pinned in `package.json`
- [ ] `pnpm.onlyBuiltDependencies` allowlist present
- [ ] Published packages and images carry verifiable provenance (npm provenance, `cosign` signatures)

### 9. Incident response

- [ ] Company Emergency STOP and resume tested
- [ ] Agent API keys can be revoked and revocation is tested
- [ ] Per-company audit export available (`/api/companies/{companyId}/audit/agent-actions.csv`)

## Output

Markdown report with per-section pass/fail, severity (Blocker / Major / Minor), CVE references where relevant, and a score /20 for `/bear-paperclip:check all`.
