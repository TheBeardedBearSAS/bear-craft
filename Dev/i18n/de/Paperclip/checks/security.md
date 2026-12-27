# Paperclip-Sicherheit auditieren

## MISSION

Tenancy-Isolation, Secrets-Handling, Approval-Gates, Budget-Enforcement, Adapter-Channel, HTTP-Header und Supply-Chain überprüfen.

## Vorgehen

### 1. Mandanten-Isolation

- [ ] `companyId` stammt aus dem URL-Pfad oder vom authentifizierten Akteur und wird mit `assertCompanyAccess` geprüft, nie aus dem Body übernommen
- [ ] Jede Repository-Query filtert nach `companyId`
- [ ] Ein mandantenübergreifender Isolations-Integrationstest existiert pro Modul
- [ ] Audit-Log erfasst abgelehnte mandantenübergreifende Versuche

Greppen nach verdächtigen Patterns: `req.body.companyId`, `req.query.companyId`, `WHERE company_id = $1` ohne Provenance-Check.

### 2. Secrets

- [ ] `secrets`-Tabellenspalte verwendet authentifizierte Verschlüsselung (AES-256-GCM) mit KMS- oder env-gesourctem Master-Key
- [ ] Secrets werden Adaptern zur Invocation-Zeit geliefert, nicht beim Startup
- [ ] Kein Secret-Wert erscheint in irgendeiner Log-Nachricht (Regex-Scan gespeicherter Log-Samples)
- [ ] `.env` nicht in Git; `.env.example` ist es
- [ ] Secret-Encryption-Key-Rotationsprozedur dokumentiert (umgebungsspezifisch, niemals wiederverwendet)

### 3. Approval-Gates

- [ ] Approval-Entscheidungen leben in `approvals`-Tabelle, append-only (mit DB-Trigger oder Migration verifizieren)
- [ ] Kein Code-Pfad erlaubt einem Adapter, eine Aktion mit `requires_approval` auszuführen, bevor die Control-Plane `approved` zurückgibt
- [ ] Keine Selbst-Approval (der anfragende Agent kann nicht der Approver sein)

### 4. Budgets (harte Grenzen)

- [ ] Ein Test prüft, dass beim Hard Stop der Geltungsbereich pausiert wird (`pauseReason: "budget"`) und neue Arbeit mit HTTP 409 abgelehnt wird
- [ ] Nicht bepreiste Nutzung (Modelle ohne Preis) wird geprüft: seit 2026.1023.0 steht die Budget-Richtlinien-Einstellung `unpricedUsagePolicy` (nicht bepreiste Nutzung) standardmäßig auf `block`, Budgets greifen also, statt stillschweigend weiterzulaufen; niemals ohne ausdrückliche Budgetentscheidung auf `allow` stellen
- [ ] Kein Codepfad überschreitet stillschweigend `budgetMonthlyCents` (Metrik `billed_cents`) oder eine `attempted_runs`-Obergrenze
- [ ] Budget-Änderungen emittieren Activity-Events

### 5. Plugin-Sandbox & Adapter-Grenzen

- [ ] Jedes installierte Plugin deklariert nur die Capabilities, die es tatsächlich benötigt (Manifest gegen Code reviewen)
- [ ] `ctx.http`-Aufrufe gehen durch den host-kontrollierten Client (kein rohes `fetch` / `axios` eingeschmuggelt)
- [ ] Plugin-Config-Werte kommen aus `ctx.config.get()`; keine Reads aus `process.env` zur Runtime
- [ ] Adapter enthalten keine Governance-Logik — nur spawn + supervise
- [ ] Öffentliche Endpoints laufen hinter TLS 1.3 (bei Bedarf an Reverse-Proxy terminieren)

### 6. HTTP-Header (Web-UI-Responses)

Versendete Header verifizieren:
- `Content-Security-Policy` (kein `unsafe-inline` für Scripts)
- `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Cross-Origin-Opener-Policy: same-origin`
- `Cross-Origin-Resource-Policy: same-origin`
- `Permissions-Policy` vorhanden

### 7. Authentifizierung

- [ ] Passwort-Hashing Better Auth überlassen (standardmäßig scrypt) oder durch stärkeres Argon2id ersetzt
- [ ] Session-Cookies `HttpOnly`, `Secure`, `SameSite=Lax`/`Strict`
- [ ] JWT (falls verwendet) — EdDSA / Ed25519, 15-Minuten-Expiry, DPoP auf sensiblen Endpoints

### 8. Supply-Chain

- [ ] `pnpm audit --audit-level=high` clean
- [ ] `packageManager` in `package.json` gepinnt
- [ ] `pnpm.onlyBuiltDependencies`-Allowlist vorhanden
- [ ] Veröffentlichte Pakete und Images haben eine prüfbare Herkunft (npm Provenance, `cosign`-Signaturen)

### 9. Incident-Response

- [ ] Emergency STOP und Wiederaufnahme einer Company getestet
- [ ] Agent-API-Schlüssel sind widerrufbar und der Widerruf ist getestet
- [ ] Audit-Export pro Company verfügbar (`/api/companies/{companyId}/audit/agent-actions.csv`)

## Ausgabe

Markdown-Report mit per-Section Pass/Fail, Schweregrad (Blocker / Major / Minor), CVE-Referenzen wo relevant und einem Score /20 für `/bear-paperclip:check all`.
