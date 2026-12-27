---
name: paperclip-onboarding
description: Onboarding de uma instância Paperclip (instalação, empresa, agentes). Use ao conectar o Claude Code.
---

# Onboarding Paperclip

1. `npx paperclipai onboard --yes` (ou clone + `pnpm install && pnpm dev`).
2. `paperclipai doctor` — corrija quaisquer falhas rigorosas.
3. `paperclipai auth bootstrap-ceo` — (modo `authenticated`) exibir a URL de convite do primeiro administrador.
4. Entre no dashboard (padrao `http://localhost:3100`) e crie a empresa, ou importe uma com `paperclipai company import`.
5. Confirme adapters disponiveis (`acpx_local`, `claude_local`, `codex_local`, `cursor_cloud`, `cursor`, `gemini_local`, `grok_local`, `hermes_gateway`, `hermes_local`, `kimi_local`, `openclaw_gateway`, `opencode_local`, `pi_local`, `paperclip_runner`, `process`, `http`) estao registrados.
6. Contrate o primeiro agente via dashboard (**Agents → Hire**) ou `POST /api/companies/:companyId/agents`.
7. Opcional: instale um plugin com `paperclipai plugin install <package>` entao `paperclipai plugin enable <key>`.
8. Commite um diretorio `.paperclip/` local ao repo com runbook e notas onboarding (sem secrets, sem `BETTER_AUTH_SECRET`).

Veja ../../commands/setup-company.md para o procedimento completo.
