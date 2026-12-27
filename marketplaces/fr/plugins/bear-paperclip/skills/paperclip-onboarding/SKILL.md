---
name: paperclip-onboarding
description: Onboarder une instance Paperclip. À utiliser pour la bootstrapper ou y brancher Claude Code.
---

# Onboarding Paperclip

1. `npx paperclipai onboard --yes` (ou clone + `pnpm install && pnpm dev`).
2. `paperclipai doctor` — corriger les échecs durs.
3. `paperclipai auth bootstrap-ceo` — (mode `authenticated`) afficher l'URL d'invitation du premier administrateur.
4. Se connecter au dashboard (par défaut `http://localhost:3100`) et créer la company, ou en importer une avec `paperclipai company import`.
5. Confirmer que les adaptateurs disponibles (`acpx_local`, `claude_local`, `codex_local`, `cursor_cloud`, `cursor`, `gemini_local`, `grok_local`, `hermes_gateway`, `hermes_local`, `kimi_local`, `openclaw_gateway`, `opencode_local`, `pi_local`, `paperclip_runner`, `process`, `http`) sont enregistrés.
6. Recruter le premier agent via le dashboard (**Agents → Hire**) ou `POST /api/companies/:companyId/agents`.
7. Optionnel : installer un plugin avec `paperclipai plugin install <package>` puis `paperclipai plugin enable <key>`.
8. Committer un répertoire `.paperclip/` local au dépôt avec runbook et notes d'onboarding (pas de secrets, pas de `BETTER_AUTH_SECRET`).

Voir ../../commands/setup-company.md pour la procédure complète.
