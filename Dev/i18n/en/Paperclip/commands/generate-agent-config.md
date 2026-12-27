---
description: Draft a Paperclip agent-hire payload (for the API or the dashboard)
argument-hint: [agent-name]
---

# Draft a Paperclip Agent Hire

## Arguments

1. `agent-name` (required) — kebab-case label for the new agent (e.g. `senior-coder`, `qa-bot`)

## MISSION

Produce a well-formed payload for hiring a Paperclip agent. Paperclip does **not** hire agents from a `.yaml` file via CLI (verified in the CLI source at v2026.1221.0) — hiring happens through the dashboard, `paperclipai agent hire --payload-json '<json>'` or `POST /api/companies/:companyId/agents`. This command drafts the JSON payload and walks the operator through filling it in.

## Procedure

### 1. Collect inputs (interactive)

Ask in order:
- Target `companyId` (must exist — see `/bear-paperclip:setup-company` or `paperclipai company list`)
- `adapterType` — a registered type (e.g. `claude_local`, `codex_local`, `gemini_local`, `cursor`, `opencode_local`, `pi_local`). The adapter's `agentConfigurationDoc` lists the accepted sub-fields.
- Agent name (`$1`)
- `role` — one of `ceo`, `cto`, `cmo`, `cfo`, `security`, `engineer`, `designer`, `pm`, `qa`, `devops`, `researcher`, `general`
- `title` and `capabilities` (free text, optional)
- Model id (must be in the adapter's `models` list)
- `budgetMonthlyCents` (integer, cents per calendar month; `0` or omitted = no budget; a positive value requires a board user)
- Adapter-specific configuration: `cwd`, `model`, `extraArgs`, `env`, `workspaceStrategy`, `timeoutSec`, `graceSec`, and any adapter-specific flags (e.g. `dangerouslySkipPermissions` for `claude_local`)

### 2. Emit the payload

```json
{
  "name": "{{AGENT_NAME}}",
  "role": "{{ROLE}}",
  "title": "{{TITLE}}",
  "capabilities": "{{CAPABILITIES}}",
  "adapterType": "{{ADAPTER_TYPE}}",
  "adapterConfig": {
    "model": "{{MODEL_ID}}",
    "cwd": "{{CWD}}",
    "timeoutSec": 900,
    "graceSec": 15,
    "extraArgs": [],
    "env": {},
    "workspaceStrategy": {
      "type": "git_worktree",
      "baseRef": "main"
    }
  },
  "budgetMonthlyCents": {{BUDGET_MONTHLY_CENTS}}
}
```

> **Schema:** `createAgentSchema` / `createAgentHireSchema` in `packages/shared/src/validators/agent.ts` (checked at v2026.1221.0). Unknown keys are silently dropped: a misspelled budget field creates an agent with no budget.

### 3. Submit

**A — Dashboard:** paste the fields into **Agents → Hire** and submit.

**B — API:**
```bash
paperclipai agent list -C <companyId>                      # confirm the company is reachable
curl -X POST "http://localhost:3100/api/companies/<companyId>/agent-hires" \
  -H "Origin: http://localhost:3100" \
  -H "Content-Type: application/json" \
  -H "Cookie: <session cookie from the dashboard>" \
  -d @./agent-hire.json
```

(Authenticate via the Better Auth session. See `docs.paperclip.ing` for the auth recipe used by your deployment.)

### 4. Verify

```bash
paperclipai agent list -C <companyId>
paperclipai agent get <agentId>
paperclipai activity list -C <companyId>       # look for 'agent.hire_created'
```

## Post-draft checklist

- [ ] `adapterType` matches a currently registered adapter
- [ ] `model` exists in that adapter's `models` list
- [ ] `budgetMonthlyCents` set to a positive integer when enforcement is desired
- [ ] Adapter-specific config passes the adapter's own validator (the dashboard will reject if not)
- [ ] No secret values inlined — use secret refs where the adapter supports them

## Output

Print the drafted JSON plus the exact curl + dashboard instructions. Do **not** submit automatically.
