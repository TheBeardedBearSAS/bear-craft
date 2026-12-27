---
description: Einen Paperclip-Agent-Hire-Payload entwerfen (für die API oder das Dashboard)
argument-hint: [agent-name]
---

# Einen Paperclip-Agent-Hire entwerfen

## Argumente

1. `agent-name` (erforderlich) — kebab-case-Label für den neuen Agent (z.B. `senior-coder`, `qa-bot`)

## MISSION

Einen wohlgeformten Payload für das Einstellen eines Paperclip-Agents produzieren. Paperclip stellt Agents **nicht** aus einer `.yaml`-Datei via CLI ein (im CLI-Quellcode bei v2026.1221.0 verifiziert) — Hiring geschieht über das Dashboard, `paperclipai agent hire --payload-json '<json>'` oder `POST /api/companies/:companyId/agents`. Dieser Befehl entwirft den JSON-Payload und führt den Operator durch das Ausfüllen.

## Vorgehen

### 1. Eingaben sammeln (interaktiv)

Der Reihe nach fragen:
- Ziel-`companyId` (muss existieren — siehe `/bear-paperclip:setup-company` oder `paperclipai company list`)
- `adapterType` — ein registrierter Typ (z. B. `claude_local`, `codex_local`, `gemini_local`, `cursor`, `opencode_local`, `pi_local`). Die `agentConfigurationDoc` des Adapters nennt die akzeptierten Unterfelder.
- Name des Agents (`$1`)
- `role` — einer von `ceo`, `cto`, `cmo`, `cfo`, `security`, `engineer`, `designer`, `pm`, `qa`, `devops`, `researcher`, `general`
- `title` und `capabilities` (Freitext, optional)
- Modell-ID (muss in der `models`-Liste des Adapters stehen)
- `budgetMonthlyCents` (Ganzzahl, Cent pro Kalendermonat; `0` oder weggelassen = kein Budget; ein positiver Wert erfordert einen Board-Benutzer)
- Adapterspezifische Konfiguration: `cwd`, `model`, `extraArgs`, `env`, `workspaceStrategy`, `timeoutSec`, `graceSec` und adaptereigene Flags (z. B. `dangerouslySkipPermissions` bei `claude_local`)

### 2. Den Payload emittieren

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

> **Schema:** `createAgentSchema` / `createAgentHireSchema` in `packages/shared/src/validators/agent.ts` (geprüft mit v2026.1221.0). Unbekannte Schlüssel werden stillschweigend verworfen: Ein falsch geschriebenes Budgetfeld erzeugt einen Agent ohne Budget.

### 3. Einreichen

**A — Dashboard:** Die Felder in **Agents → Hire** einfügen und abschicken.

**B — API:**
```bash
paperclipai agent list -C <companyId>                      # Bestätigen, dass die Company erreichbar ist
curl -X POST "http://localhost:3100/api/companies/<companyId>/agent-hires" \
  -H "Origin: http://localhost:3100" \
  -H "Content-Type: application/json" \
  -H "Cookie: <session cookie from the dashboard>" \
  -d @./agent-hire.json
```

(Authentifizierung via Better-Auth-Session. Siehe `docs.paperclip.ing` für das von Ihrem Deployment verwendete Auth-Rezept.)

### 4. Verifizieren

```bash
paperclipai agent list -C <companyId>
paperclipai agent get <agentId>
paperclipai activity list -C <companyId>       # Nach 'agent.hire_created' suchen
```

## Checklist nach dem Entwurf

- [ ] `adapterType` matcht einen aktuell registrierten Adapter
- [ ] `model` existiert in der `models`-Liste dieses Adapters
- [ ] `budgetMonthlyCents` als positive Ganzzahl gesetzt, wenn Enforcement gewünscht
- [ ] Adapter-spezifische Config läuft durch den eigenen Validator des Adapters (das Dashboard lehnt ab, falls nicht)
- [ ] Keine Secret-Werte inline — Secret-Refs verwenden, wo der Adapter sie unterstützt

## Ausgabe

Das entworfene JSON plus die exakten curl- + Dashboard-Anweisungen ausgeben. **Nicht** automatisch einreichen.
