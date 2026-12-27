---
description: Bootstrapped eine neue Paperclip-Company (Onboarding + erster Agent)
argument-hint: [company-name]
---

# Bootstrap einer neuen Paperclip-Company

## Argumente

1. `company-name` (erforderlich) — kurzer, beschreibender Name (z.B. "Acme Labs")

## MISSION

Führen Sie einen Operator durch das Onboarding: installieren, die Instanz erstellen, das initiale Operator-Konto bootstrappen, die Company via UI erstellen und den ersten Agent mit dem `claude-local`-Adapter ausführen.

> Die `paperclipai` CLI (im Quellcode bei v2026.1221.0 verifiziert) bietet sehr wohl `paperclipai company create --payload-json <json>` (CreateCompany-JSON-Payload), zusätzlich zu `paperclipai company import` und dem Dashboard. Erfinden Sie keine weiteren Flags — öffnen Sie `paperclipai company --help` und folgen Sie dem, was dort steht.

## Vorgehensweise

### 1. Vorbedingungen

- [ ] Node.js 24.11+ und pnpm 9.15+ installiert
- [ ] PostgreSQL erreichbar **ODER** akzeptieren Sie das eingebettete Postgres für Local-Dev
- [ ] Port 3100 verfügbar (oder setzen Sie `PORT`)

### 2. Installieren & Onboarden

Schnellster Pfad:

```bash
npx paperclipai onboard --yes
```

Oder aus einem Checkout:

```bash
git clone https://github.com/paperclipai/paperclip.git
cd paperclip
pnpm install
pnpm dev
```

Das Dashboard ist standardmäßig unter `http://localhost:3100` (oder welchen `PORT` Sie auch immer gesetzt haben).

### 3. Diagnose-Check

```bash
paperclipai doctor
# oder, um Auto-Reparaturen zu versuchen:
paperclipai doctor --repair --yes
```

Beheben Sie alles, was als Hard-Failure gemeldet wird, bevor Sie fortfahren.

### 4. Bootstrap des ersten Operators (CEO)

Zwei Pfade stehen je nach Deployment-Kontext zur Verfügung:

**A — Browser-Claim (private / self-hosted, nicht beanspruchte Instanz):** Wenn die Instanz noch nicht beansprucht wurde, navigieren Sie zu `http://localhost:3100` im Browser. Ein Erststart-Bildschirm sollte erscheinen, der die direkte Einrichtung des initialen Admin-Kontos ermöglicht. Verwenden Sie diesen Pfad bei einer frisch deployten Instanz ohne bestehenden Operator.

**B — CLI-Bootstrap (nur Modus `authenticated`):** Einladungs-URL für den ersten CEO erzeugen:

```bash
paperclipai auth bootstrap-ceo
```

> **Welcher Pfad gilt?** Leitet das Dashboard beim ersten Laden auf eine Claim-/Setup-Seite weiter, verwenden Sie Pfad A. Zeigt es ein Login-Formular, verwenden Sie Pfad B (oder die Instanz hat bereits einen Operator). Konsultieren Sie `docs.paperclip.ing` für das genaue Verhalten Ihrer Version.

Der Befehl gibt eine Einladungs-URL aus (standardmäßig 72 h gültig), über die das erste CEO-Konto angelegt wird; er erstellt das Konto nicht selbst. Nur über einen sicheren Kanal weitergeben.

### 5. Company erstellen

Neben `paperclipai company create --payload-json <json>` werden zwei Pfade unterstützt:

**A — Dashboard (empfohlen für Erstnutzer):**
- Melden Sie sich unter `http://localhost:3100` mit dem Bootstrap-Operator an
- **Companies → New** → setzen Sie den Namen "$1" und einen URL-Slug

**B — Import aus einem vorbereiteten Paket:**
```bash
paperclipai company import --target new --new-company-name "$1" path/to/company.pcpkg
```

Notieren Sie sich in jedem Fall die zurückgegebene `companyId`.

### 6. Companies auflisten zur Bestätigung

```bash
paperclipai company list
paperclipai company get <companyId>
```

### 7. Adapter-Verfügbarkeit prüfen

Paperclip liefert Built-in-Adapter-Typen (`BUILTIN_ADAPTER_TYPES` bei v2026.1221.0):
`acpx_local`, `claude_local`, `codex_local`, `cursor_cloud`, `cursor`, `gemini_local`, `grok_local`, `hermes_gateway`, `hermes_local`, `kimi_local`, `openclaw_gateway`, `opencode_local`, `pi_local`, `paperclip_runner`, `process`, `http`.

Sie registrieren sich beim Boot selbst in der Server-Adapter-Registry. Verwenden Sie das Dashboard (oder die `/api/companies/:companyId/adapters/:type/...`-Routen), um zu bestätigen, dass der gewünschte vorhanden ist und antwortet.

### 8. Ersten Agent einstellen

Paperclip stellt Agents **nicht** aus einer YAML-Datei via CLI ein (bei v2026.1221.0 nimmt die CLI einen JSON-Payload: `paperclipai agent hire --payload-json '<json>'` erzeugt eine Hiring-Anfrage, `paperclipai agent create --payload-json '<json>'` erzeugt einen Agent). Agent einstellen:

- **Via Dashboard**: **Agents → Hire** mit Adapter `claude_local`, wählen Sie ein Modell, setzen Sie ein Budget, weisen Sie ein Ziel zu.
- **Via HTTP-API**: `POST /api/companies/:companyId/agents` (authentifiziert). Felder: `adapterType`, adapterspezifische Config, Agent-Metadaten. Siehe `server/src/routes/agents.ts` für die maßgebliche Form.

Nach dem Einstellen inspizieren Sie ihn:

```bash
paperclipai agent list -C <companyId>
paperclipai agent get <agentId>
```

### 9. Approvals-Inbox

Testen Sie Approvals:

```bash
paperclipai approval list -C <companyId>
# wenn eine Anfrage aussteht:
paperclipai approval approve <approvalId>
# oder reject / request-revision / comment
paperclipai approval reject <approvalId> --decision-note "<kurze Begründung>"
```

### 10. Optional — Plugin installieren

```bash
paperclipai plugin list
paperclipai plugin examples     # Scaffolded Examples ansehen
paperclipai plugin install <package>
paperclipai plugin inspect <pluginKey>
paperclipai plugin enable <pluginKey>
```

### 11. Activity & Audit

```bash
paperclipai activity list -C <companyId>
# filtern nach Company, Datumsbereich, etc.
```

### 12. Lokal dokumentieren

Erstellen Sie ein repo-lokales `.paperclip/`-Verzeichnis mit nicht-geheimen Operator-Notizen:

```
.paperclip/
├── README.md           # wer meldet sich an, wie der erste Agent eingestellt wurde
└── runbook.md          # Emergency STOP, Plugin-Disable, Export-Prozeduren
```

Committen Sie es. **Committen Sie niemals Secrets, `.env` oder das `BETTER_AUTH_SECRET`.**

## Checklist nach Setup

- [ ] Dashboard erreichbar und CEO-Operator kann sich anmelden
- [ ] `paperclipai doctor` vollständig grün
- [ ] Company sichtbar in `paperclipai company list`
- [ ] Ziel-Adapter (`claude_local` oder ähnlich) registriert und antwortet
- [ ] Erster Agent eingestellt und produziert Activity
- [ ] Approvals-Flow End-to-End getestet
- [ ] `.paperclip/` ohne Secrets committet

## Output

Bericht: Company-ID, verfügbare(r) Adapter, erste Agent-ID, Dashboard-URL und die exakten CLI-Befehle, die funktioniert haben. Link zu https://docs.paperclip.ing/foundation/quickstart für Follow-ups.
