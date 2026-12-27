---
name: paperclip-onboarding
description: Onboarding de una instancia Paperclip. Usar al bootstrapear o cablear Claude Code en Paperclip.
---

# Onboarding de Paperclip

1. `npx paperclipai onboard --yes` (o clonar + `pnpm install && pnpm dev`).
2. `paperclipai doctor` — corregir cualquier fallo duro.
3. `paperclipai auth bootstrap-ceo` — (modo `authenticated`) mostrar la URL de invitación del primer administrador.
4. Ingresar al dashboard (predeterminado `http://localhost:3100`) y crear la compañía, o importar una con `paperclipai company import`.
5. Confirmar adaptadores disponibles (`acpx_local`, `claude_local`, `codex_local`, `cursor_cloud`, `cursor`, `gemini_local`, `grok_local`, `hermes_gateway`, `hermes_local`, `kimi_local`, `openclaw_gateway`, `opencode_local`, `pi_local`, `paperclip_runner`, `process`, `http`) están registrados.
6. Contratar el primer agente vía dashboard (**Agents → Hire**) o `POST /api/companies/:companyId/agents`.
7. Opcional: instalar un plugin con `paperclipai plugin install <paquete>` luego `paperclipai plugin enable <key>`.
8. Commitear un directorio `.paperclip/` local del repo con runbook y notas de onboarding (sin secretos, sin `BETTER_AUTH_SECRET`).

Ver ../../commands/setup-company.md para el procedimiento completo.
