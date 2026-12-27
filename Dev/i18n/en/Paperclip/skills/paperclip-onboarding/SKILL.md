---
name: paperclip-onboarding
description: Onboard a Paperclip instance (install, company, first agent, plugin). Use when bootstrapping it
---

# Paperclip Onboarding

1. `npx paperclipai onboard --yes` (or clone + `pnpm install && pnpm dev`).
2. `paperclipai doctor` — fix any hard failures.
3. `paperclipai auth bootstrap-ceo` — (`authenticated` mode) print the invite URL for the first admin.
4. Sign into the dashboard (default `http://localhost:3100`) and create the company, or import one with `paperclipai company import`.
5. Confirm available adapters (`acpx_local`, `claude_local`, `codex_local`, `cursor_cloud`, `cursor`, `gemini_local`, `grok_local`, `hermes_gateway`, `hermes_local`, `kimi_local`, `openclaw_gateway`, `opencode_local`, `pi_local`, `paperclip_runner`, `process`, `http`) are registered.
6. Hire the first agent via dashboard (**Agents → Hire**) or `POST /api/companies/:companyId/agents`.
7. Optional: install a plugin with `paperclipai plugin install <package>` then `paperclipai plugin enable <key>`.
8. Commit a repo-local `.paperclip/` directory with runbook and onboarding notes (no secrets, no `BETTER_AUTH_SECRET`).

See ../../commands/setup-company.md for the full procedure.
