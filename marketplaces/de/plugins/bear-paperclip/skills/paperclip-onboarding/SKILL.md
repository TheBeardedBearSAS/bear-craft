---
name: paperclip-onboarding
description: Onboarding einer Paperclip-Instanz (Install, CEO-Operator, erster Agent). Beim Bootstrapping nutzen.
---

# Paperclip-Onboarding

1. `npx paperclipai onboard --yes` (oder clone + `pnpm install && pnpm dev`).
2. `paperclipai doctor` — beheben Sie alle Hard-Failures.
3. `paperclipai auth bootstrap-ceo` — (Modus `authenticated`) die Einladungs-URL für den ersten Admin ausgeben.
4. Melden Sie sich im Dashboard an (Standard `http://localhost:3100`) und erstellen Sie die Company, oder importieren Sie eine mit `paperclipai company import`.
5. Bestätigen Sie, dass verfügbare Adapter (`acpx_local`, `claude_local`, `codex_local`, `cursor_cloud`, `cursor`, `gemini_local`, `grok_local`, `hermes_gateway`, `hermes_local`, `kimi_local`, `openclaw_gateway`, `opencode_local`, `pi_local`, `paperclip_runner`, `process`, `http`) registriert sind.
6. Stellen Sie den ersten Agent via Dashboard ein (**Agents → Hire**) oder `POST /api/companies/:companyId/agents`.
7. Optional: Installieren Sie ein Plugin mit `paperclipai plugin install <package>`, dann `paperclipai plugin enable <key>`.
8. Committen Sie ein repo-lokales `.paperclip/`-Verzeichnis mit Runbook und Onboarding-Notizen (keine Secrets, kein `BETTER_AUTH_SECRET`).

Siehe ../../commands/setup-company.md für die vollständige Vorgehensweise.
