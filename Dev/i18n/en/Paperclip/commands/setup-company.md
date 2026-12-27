---
description: Bootstrap a new Paperclip company (onboarding + first agent)
argument-hint: [company-name]
---

# Bootstrap a New Paperclip Company

## Arguments

1. `company-name` (required) — short, descriptive name (e.g. "Acme Labs")

## MISSION

Walk an operator through onboarding: install, create the instance, bootstrap the initial operator account, create the company via the UI, and run the first agent with the `claude-local` adapter.

> The `paperclipai` CLI (verified in its source at v2026.1221.0) does expose `paperclipai company create --payload-json <json>` (CreateCompany JSON payload) alongside `paperclipai company import` and the dashboard. Don't invent other flags — open `paperclipai company --help` and follow what's there.

## Procedure

### 1. Preconditions

- [ ] Node.js 24.11+ and pnpm 9.15+ installed
- [ ] PostgreSQL reachable **OR** accept the embedded Postgres for local dev
- [ ] Port 3100 available (or set `PORT`)

### 2. Install & onboard

Fastest path:

```bash
npx paperclipai onboard --yes
```

Or from a checkout:

```bash
git clone https://github.com/paperclipai/paperclip.git
cd paperclip
pnpm install
pnpm dev
```

The dashboard defaults to `http://localhost:3100` (or whatever `PORT` you set).

### 3. Diagnostic check

```bash
paperclipai doctor
# or, to attempt auto-repairs:
paperclipai doctor --repair --yes
```

Fix anything reported as a hard failure before proceeding.

### 4. Bootstrap the first operator (CEO)

Two paths are available depending on your deployment context:

**A — Browser claim (private / self-hosted unclaimed instance):** If the instance has not yet been claimed, navigate to `http://localhost:3100` in a browser. A first-run claim screen should appear, allowing you to set up the initial admin account directly. Use this path when the instance is freshly deployed and has no existing operator.

**B — CLI bootstrap (`authenticated` mode only):** generate the first CEO invite URL:

```bash
paperclipai auth bootstrap-ceo
```

> **Which path applies?** If the dashboard redirects to a claim/setup page on first load, use path A. If it shows a login form, use path B (or the instance already has an operator). Consult `docs.paperclip.ing` for the exact behavior of your version.

This prints an invite URL (72 h by default) used to create the first CEO account; it does not create the account itself. Share it over a secure channel only.

### 5. Create the company

Besides `paperclipai company create --payload-json <json>`, two paths are supported:

**A — Dashboard (recommended for first-time users):**
- Sign in at `http://localhost:3100` with the bootstrap operator
- **Companies → New** → set the name "$1" and a URL slug

**B — Import from a prepared package:**
```bash
paperclipai company import --target new --new-company-name "$1" path/to/company.pcpkg
```

Either way, note the returned `companyId`.

### 6. List companies to confirm

```bash
paperclipai company list
paperclipai company get <companyId>
```

### 7. Verify adapter availability

Paperclip ships with built-in adapter types (`BUILTIN_ADAPTER_TYPES` at v2026.1221.0):
`acpx_local`, `claude_local`, `codex_local`, `cursor_cloud`, `cursor`, `gemini_local`, `grok_local`, `hermes_gateway`, `hermes_local`, `kimi_local`, `openclaw_gateway`, `opencode_local`, `pi_local`, `paperclip_runner`, `process`, `http`.

They register themselves into the server adapter registry at boot. Use the dashboard (or the `/api/companies/:companyId/adapters/:type/...` routes) to confirm the one you want is present and responding.

### 8. Hire the first agent

Paperclip does **not** hire agents from a YAML file via CLI (at v2026.1221.0 the CLI takes a JSON payload: `paperclipai agent hire --payload-json '<json>'` creates a hire request, `paperclipai agent create --payload-json '<json>'` creates an agent). Hire an agent:

- **Via the dashboard**: **Agents → Hire** with adapter `claude_local`, choose a model, set a budget, assign a goal.
- **Via the HTTP API**: `POST /api/companies/:companyId/agents` (authenticated). Fields: `adapterType`, adapter-specific config, agent metadata. See `server/src/routes/agents.ts` for the authoritative shape.

After hiring, inspect it:

```bash
paperclipai agent list -C <companyId>
paperclipai agent get <agentId>
```

### 9. Approvals inbox

Kick the tires on approvals:

```bash
paperclipai approval list -C <companyId>
# when a request is pending:
paperclipai approval approve <approvalId>
# or reject / request-revision / comment
paperclipai approval reject <approvalId> --decision-note "<short reason>"
```

### 10. Optional — install a plugin

```bash
paperclipai plugin list
paperclipai plugin examples     # see scaffolded examples
paperclipai plugin install <package>
paperclipai plugin inspect <pluginKey>
paperclipai plugin enable <pluginKey>
```

### 11. Activity & audit

```bash
paperclipai activity list -C <companyId>
# filter by company, date range, etc.
```

### 12. Document locally

Create a repo-local `.paperclip/` directory with non-secret operator notes:

```
.paperclip/
├── README.md           # who signs in, how the first agent was hired
└── runbook.md          # Emergency STOP, plugin-disable, export procedures
```

Commit it. **Never commit secrets, `.env`, or the `BETTER_AUTH_SECRET`.**

## Post-setup checklist

- [ ] Dashboard reachable and CEO operator can sign in
- [ ] `paperclipai doctor` fully green
- [ ] Company visible in `paperclipai company list`
- [ ] Target adapter (`claude_local` or similar) registered and responding
- [ ] First agent hired and producing activity
- [ ] Approvals flow tested end-to-end
- [ ] `.paperclip/` committed without secrets

## Output

Report: company ID, adapter(s) available, first agent ID, dashboard URL, and the exact CLI commands that worked. Link to https://docs.paperclip.ing/foundation/quickstart for follow-ups.
