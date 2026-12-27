# Paperclip-Architektur auditieren

## MISSION

Die Two-Layer-Architektur (Control-Plane + Adapter) und Modulgrenzen eines Paperclip-Projekts validieren.

## Vorgehen

### 1. Workspace-Form

- [ ] `server/`, `ui/`, `cli/`, `packages/`-Verzeichnisse vorhanden
- [ ] `packages/` enthält `shared/`, `db/`, `adapter-utils/`, `mcp-server/`, `adapters/`, `plugins/`
- [ ] `pnpm-workspace.yaml` listet die Workspaces auf
- [ ] Root-`package.json` deklariert `"packageManager": "pnpm@9.15.x"`
- [ ] `pnpm run preflight:workspace-links` läuft durch
- [ ] Keine veraltete Lerna-/npm-Workspaces-Config vorhanden

### 2. Control-Plane-Module

HTTP-Routen liegen in `server/src/routes/`, Services in `server/src/services/`. Feature-Module in `server/src/modules/<name>/` haben drei Schichten (`adapters → application → domain`, siehe README). Für jedes Modul:

- [ ] `domain/` — reine Regeln: kein `drizzle-orm`, `@paperclipai/db`, keine Services, Routen oder Node-I/O
- [ ] `application/` — Use Cases und Ports: kein SQL-Client, konkreter Adapter oder HTTP-Fehlerhelfer
- [ ] `adapters/` — Implementierungen der Ports (Postgres, Transaktionen, Prozesse)
- [ ] Externer Code importiert nur die `index.ts` des Moduls
- [ ] `pnpm check:module-boundaries` läuft durch

Flaggen: Jede Route, die DB direkt liest, jeder Service, der SQL-Strings baut, jeder cross-modul Import, der die Service-Schicht umgeht.

### 3. Adapter (built-in, `packages/adapters/*`)

- [ ] Jeder Adapter liegt unter `packages/adapters/<name>/` und heißt `@paperclipai/adapter-<name>`
- [ ] `src/index.ts` exportiert `type`, `label`, `models`, `agentConfigurationDoc`
- [ ] Optionale Subpaths (`./server`, `./ui`, `./cli`) nur vorhanden, wenn implementiert
- [ ] **Keine Governance-Logik** im Adapter — der Server besitzt Budgets / Approvals / Permissions
- [ ] Server-Bootstrap registriert ihn via `registerServerAdapter(...)`

### 3b. Plugins (`@paperclipai/plugin-sdk`)

- [ ] Generiert via `@paperclipai/create-paperclip-plugin` (oder strukturell äquivalent)
- [ ] `definePlugin({ setup, onHealth })` im Worker-Entry
- [ ] Manifest deklariert nur notwendige Capabilities
- [ ] Keine Secrets von Disk gelesen; immer via `ctx.secrets.resolve(ref)`

### 4. Shared-Types

- [ ] `packages/shared/src/types/` enthält nur `.ts`-Typ-Deklarationen
- [ ] Kein Runtime-Code (keine Funktionen, keine Klassen)
- [ ] Keine Framework-Imports (React, Express, etc.)

### 5. Web-UI

- [ ] `ui/src/`-API-Client konsumiert Server-Typen via `@paperclipai/shared` — kein handgerolltes `fetch` mit untypisierten Responses
- [ ] Keine Governance-Entscheidungen in Komponenten (kein "if budget > X then hide button" — Server entscheidet, UI rendert)

### 6. Activity-Log-Abdeckung

Jede DB-Mutation greppen (`INSERT`, `UPDATE`, `DELETE` nicht in Migrations/Seeds). Jede muss benachbart zu einer Activity-Event-Emission sein. Mutationen ohne passendes `logActivity(...)` reporten.

### 7. OpenAPI-Spec

- [ ] `server/src/routes/openapi.ts` beschreibt die Routen (ausgeliefert unter `GET /api/openapi.json`)
- [ ] Jede Route hat eine passende Operation
- [ ] API-Client synchron mit den Server-Routen (Typen geteilt über `@paperclipai/shared`)

## Ausgabe

Markdown-Report mit:
- Pass/Fail pro Checkbox oben
- Betroffene Dateipfade (Zeilennummern, falls verfügbar)
- Schweregrad: Blocker / Major / Minor
- Score /25 zur Nutzung durch `/bear-paperclip:check all`
