# Security — Paperclip

> Paperclip orchestriert Agents, die Tokens ausgeben, externe APIs aufrufen und im Namen eines Unternehmens handeln. Sicherheitsfehler sind hier **Governance-Fehler**: stille Budget-Abflüsse, unautorisierte Aktionen, geleakte Secrets. Behandeln Sie sie entsprechend.
>
> Beobachteter Stack: Server + CLI + UI, **Better Auth** für Authentifizierung, PostgreSQL für Persistenz.

## Bedrohungsmodell-Übersicht

| Asset | Primäre Bedrohungen |
|---|---|
| Company Secrets (API-Keys, externe Credentials) | Exfiltration durch Logs, Fehler oder Plugin-Lecks |
| Token-Budgets | Stille Überschreitung, Bypass der Plattform-Durchsetzung |
| Approval Gates | Bypass (Agent führt aus, bevor Approval aufgelöst ist) |
| Activity Log | Manipulation, gefälschte Events |
| Tenancy (Isolation pro Company) | Cross-Company-Reads auf derselben Instanz |
| Agent-Runtime-Isolation | Ein rogue Agent-Prozess entkommt seinem Workspace |
| Plugins | Übermäßig weite Capabilities, Exfil durch deklariertes HTTP |

---

## OWASP Top 10 (2025) — Paperclip-Fokus

| # | Fokus |
|---|---|
| 1 — Broken Access Control | Jeder Endpoint per `companyId` aus Session gescoped. Adapter-/Plugin-Capabilities host-seitig durchgesetzt (`CapabilityDeniedError`). |
| 2 — Cryptographic Failures | Secrets verschlüsselt at rest mit authentifizierter Verschlüsselung. TLS 1.3 für jeden öffentlichen Endpoint. Passwörter — falls verwendet — via Better-Auth-Hashing-Strategie (argon2id-class). |
| 3 — Injection | Nur parametrisierte Queries. Zod-Validierung an Grenzen (Config, RPC, HTTP). Kein Raw-SQL-String-Building. |
| 4 — Insecure Design | Budgets durchgesetzt bei Dispatch, nicht client-seitig. Approvals sind synchrone Gates. |
| 5 — Security Misconfiguration | Keine Default-Admin-Credentials. CSP + HSTS auf der UI. |
| 6 — Software Supply Chain | `pnpm audit`-Gate, `packageManager` gepinnt (`pnpm@9.15.x`), `pnpm-lock.yaml` committed, `pnpm.patchedDependencies` dokumentiert. |
| 7 — Mishandling Exceptions | Domain-Errors als Activity geloggt. Stack-Traces überqueren niemals die API-Grenze in Prod. |

---

## Authentifizierung — Better Auth

- User-facing Auth wird von [Better Auth](https://better-auth.com) gehandhabt. Konfigurieren Sie ein starkes `BETTER_AUTH_SECRET` (mindestens 32 Bytes Entropie) pro Umgebung. Verwenden Sie **niemals** Secrets umgebungsübergreifend wieder.
- Sessions: HTTP-only Cookies, `Secure`, `SameSite=Strict` in Produktion. Idle + absolute Expiration per Better-Auth-Defaults — bei Bedarf verschärfen.
- CEO-Bootstrap: `paperclipai auth bootstrap-ceo` (Modus `authenticated`) gibt eine befristete Einladungs-URL für den ersten Admin aus. Die URL wie ein Secret behandeln.
- DNS-Rebinding ([GHSA-x8hx-rhr2-9rf7](https://github.com/paperclipai/paperclip/security/advisories/GHSA-x8hx-rhr2-9rf7), kritisch, betroffen `< 0.3.1`): Der Modus `local_trusted` verlangt vom Browser keine Anmeldung. Exposure auf `private` belassen (dort greift die Prüfung des Host-Headers), Hostnamen nur mit `paperclipai allowed-hostname <host>` hinzufügen, eine solche Instanz niemals veröffentlichen.

---

## Secrets

- Secrets leben in einem dedizierten Store und werden per **Secret-Referenz** (`secretRef`) in Configs referenziert, nicht per Wert.
- Plugins / Adapter sehen niemals rohe Secret-Werte — sie rufen `ctx.secrets.resolve(ref)` (Plugins) auf oder verlassen sich auf runtime-injected Env (Adapter für Agent-Prozesse).
- Log-Redaction: Jedes Feld, dessen Key zu `/key|token|secret|password|authorization|cookie/i` passt, wird vor dem Logging redaktiert.
- Committen Sie niemals `.env`-Dateien. Nur `.env.example`.

---

## Approval Gates

- Approval-Records sind First-Class-Domain-Entities (`/approvals`-Routes).
- Eine Agent-Aktion, die Approval erfordert, **muss** auf eine Plattform-Entscheidung warten. Der Server ist der Schiedsrichter.
- Approval-Entscheidungen sind Append-only-Events; kein Update-in-Place auf einem entschiedenen Approval.
- Keine Selbstgenehmigung (der anfragende Agent ist niemals der Approver).
- Plugins können auf Approval-Events via `ctx.events.on("approval.decided", ...)` reagieren, aber keine Approvals selbst entscheiden.

---

## Budgets

- Budgets sind **harte Grenzen**, die vom Server bei Dispatch durchgesetzt werden.
- Wenn ein Budget erreicht ist, lehnt der Server die nächste Aktion mit einem Domain-Error ab. Adapter sehen den Error; sie berechnen den Check nicht.
- Jedes Cost-Event wird persistiert und ist im Activity-Log und Dashboard sichtbar.

---

## Tenancy

- Jede Ressource ist per `companyId` gescoped. Endpoints leiten `companyId` aus der Session oder dem URL-Pfad (`/companies/:companyId/...`) ab, **niemals** aus einem vertrauenswürdigen Client-Body.
- Cross-Company-Reads werden abgelehnt und geloggt.
- Plugins erhalten Entities, die auf die Company gescoped sind, für die sie autorisiert sind.

---

## Plugins — Capabilities

- Plugins deklarieren erforderliche Capabilities im Manifest (`PaperclipPluginCapability`).
- Der Host setzt Capabilities durch. Fehlende Capability → `CapabilityDeniedError` zur Call-Zeit.
- Fordern Sie nur die Capabilities an, die Sie benötigen. `network` oder `filesystem` breit anzufordern ist ein Red Flag im Review.

---

## HTTP-Security-Header (UI)

Ausgeliefert auf UI-Responses:

```
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
Permissions-Policy: geolocation=(), camera=(), microphone=()
```

Passen Sie CSP-Script-/Style-Sources an, falls die UI spezifische CDNs benötigt; ansonsten nur `'self'` behalten.

---

## Supply Chain

- `pnpm install --frozen-lockfile` in CI.
- `pnpm audit --audit-level=high` in CI; Build bei high / critical fehlschlagen lassen.
- `packageManager` in `package.json` gepinnt.
- `pnpm.patchedDependencies` synchron mit `patches/` gehalten und reviewed, wenn das Basis-Paket sich ändert.
- Erwägen Sie SBOM-Generierung (CycloneDX) und Sigstore-Signing von publizierten Paketen (`@paperclipai/plugin-sdk`, Adapter-Pakete).

---

## Logging & Audit

- **Loggen Sie** (als strukturierte Activity-Events): Agent-Hiring, Approvals, Budget-Änderungen, Cost-Events, Plugin-Installs/Upgrades, Secret-Writes (nur Metadaten, niemals Werte).
- **Loggen Sie niemals**: Secret-Werte, volle Request-Bodies mit Secrets, volle Session-Tokens.
- Activity-Log ist Append-only. Setzen Sie es auf DB-Layer durch, wenn möglich (Triggers, Permissions).

---

## Incident Response

- **Kill Switch pro Company** — alle Agents für diese Company pausieren (in CLI + UI angezeigt).
- **Plugin-Disable** — `paperclipai plugin disable <id>` stoppt ein misbehavendes Plugin, ohne es zu deinstallieren.
- **Audit-Export** — Pro-Company-Export von Activity + Approvals + Costs für Post-Incident-Review.

---

## Checklist

- [ ] Alle Endpoints per `companyId` aus Session oder Pfad gescoped — niemals aus Client-Body
- [ ] `BETTER_AUTH_SECRET` einzigartig pro Umgebung, ≥ 32 Bytes Entropie
- [ ] Secrets niemals geloggt, über `ctx.secrets.resolve(ref)` zugegriffen (Plugins)
- [ ] Approval-Gates nur server-seitig durchgesetzt
- [ ] Budgets sind harte Grenzen (CI-Test setzt Denial an Grenze durch)
- [ ] Plugin-Manifest deklariert nur die Capabilities, die es tatsächlich braucht
- [ ] CSP + HSTS + COOP + CORP Header auf UI ausgeliefert
- [ ] `pnpm audit` `high` sauber
- [ ] Activity-Log Append-only, DB-enforced wo möglich
- [ ] Kill Switch + Plugin-Disable getestet

## Upgrade-Hinweise: Breaking Changes (2026.916.0 bis 2026.1202.0)

Geprüft anhand der offiziellen GitHub-Release-Notes (paperclipai/paperclip).

- **2026.916.0**: Agent-APIs liefern keine Klartext-Zugangsdaten mehr (`plain`-Bindings werden geschwärzt: `secretRef` verwenden, Secrets nie zurücklesen); die „cheap model profiles“ entfallen (Migration `0236` entfernt gespeicherte `modelProfiles`); `X-Forwarded-Host` wird nur berücksichtigt, wenn der direkte Peer `TRUST_PROXY` besteht (hinter einem Reverse Proxy setzen, sonst wird der rohe `Host`-Header verwendet); die Legacy-Anthropic-REST-Verbindungsoption entfällt (REST-Tool-Verbindungen werden als REST validiert).
- **2026.1001.0**: der Legacy-Composio-Broker ist abgeschaltet (keine automatische Migration; Ersatz: Composio Connect hinter dem Flag `enableMcpAggregators`). Execution-Harnesses laufen jetzt standardmäßig **vollautomatisch**: ACPX/Claude `approve-all`, OpenCode `allow`, Codex `never` (keine Freigabe-Pausen). Um die Freigabe-Gates des Providers zu behalten, pro Agent explizit einen restriktiven Modus setzen: `acpxPermissionMode` (`approve-paperclip`, `approve-reads` oder `deny-all`) oder `opencodePermissionMode` (`ask` oder `deny`). Die governten Freigaben von Paperclip gelten weiterhin.
- **2026.1005.0**: `PAPERCLIP_CLOUD_UI_SNIPPET` / `PAPERCLIP_CLOUD_UI_SNIPPET_B64` injizieren kein HTML mehr (Integration in einen Plugin-UI-Beitrag verschieben); eine @-Erwähnung in einem Task-Kommentar ist nur Kontext und startet keinen Run mehr (nur explizite Zuweisung oder Review-Anfragen tun das).
- **2026.1012.0**: Workspace-Restore-Locks sind jetzt SQLite-Dateisperren unter `<instance root>/locks/directory-merge/`: vor Upgrade oder Rollback alle alten Server- und Worker-Prozesse stoppen; Tool-Grants mit unbekannten Selektoren oder fehlerhaften Einschränkungen verweigern jetzt den Zugriff (eigene Grants prüfen).
- **2026.1023.0**: Das Operator-Rollenpreset wächst von einer Berechtigung (`tasks:assign`) auf vierzehn (bestehende Operators erhalten sie beim Start: prüfen, wer die Rolle innehat); das Einladen eines Admins erfordert jetzt eine Beitrittsgenehmigung, das Einladen eines Owners zusätzlich die Verwaltung von Mitgliederberechtigungen; GitHub-Review-Bots liegen hinter der experimentellen Einstellung `enableGitHubReviewBots` (standardmäßig aus); Budgets blockieren jetzt standardmäßig bei nicht bepreister Nutzung (die Budget-Richtlinien-Einstellung `unpricedUsagePolicy` steht standardmäßig auf `block`; `allow` lässt Runs weiterlaufen); Owner und Admins sehen private Aufgaben standardmäßig nicht mehr (auditierter Break-Glass-Zugriff über `?breakGlass=true`) und ein direkter Lesezugriff eines Nicht-Mitglieds auf eine private Aufgabe liefert `404`; private Aufgaben und Projekte (mit benannten Personen und Agenten geteilt; für alle anderen in Listen, Suche, Transkripten und Plugins unsichtbar); jeder Agent erhält ein dauerhaftes, im Ruhezustand verschlüsseltes Ed25519-Schlüsselpaar (`PAPERCLIP_AGENT_KEY_ID`, `PAPERCLIP_AGENT_PUBLIC_KEY`, `PAPERCLIP_AGENT_PRIVATE_KEY` für verwaltete Prozesse: den privaten Schlüssel nie protokollieren); eigene Modell-Gateways (BYO) über Connectors (OpenRouter, Amazon Bedrock, Google Gemini, Responses-/Messages-/Chat-Completions-Endpunkte).
- **2026.1106.0**: Das Pipelines-Experiment wurde entfernt (CLI-Befehle `pipelines`, Berechtigung `pipelines:write`; ein gespeicherter Wert `enablePipelines` wird ignoriert); Run-Fehler erreichen Sentry standardmäßig nicht mehr (`PAPERCLIP_SENTRY_RUN_FAILURES` auf `unexpected` oder `all` setzen, um weiter zu melden); der Run-Verlauf-Endpunkt liefert standardmäßig 200 Zeilen und höchstens 1.000 (explizites `limit` übergeben); `paperclipai agent instructions-file:delete` erfordert `--yes`; neue Agents nutzen auf qualifizierten Hosts standardmäßig den Paperclip Runner, der unter Linux GNU libc 2.39 oder neuer benötigt (sonst die Option „Legacy runner“ unter Advanced verwenden); GitHub Copilot kommt als nativer Harness hinzu (CLI 1.0.88, gespeichertes GitHub-Token); die Agenten-Observability kann an Braintrust oder einen benutzerdefinierten OTLP-HTTP-Endpunkt exportiert werden (Company Settings → General → Agent observability, standardmäßig aus).
- **2026.1117.0**: Der integrierte Google-Workspace-Connector ist standardmäßig deaktiviert, auch für in 2026.1106.0 gespeicherte Verbindungen (Reaktivierung über `enableGoogleWorkspaceConnector`, Settings → Experimental); jede Unteraufgabe erhält nun einen eigenen Execution-Workspace (kein gemeinsamer Parent-Checkout mehr: per Git mergen oder pushen; `inheritExecutionWorkspaceFromIssueId` kopiert nur Projekt und Workspace-Strategie); von Agents erstellte Task-Bäume enden bei Parent → Child (eine Enkel-Anfrage wird neben dem Anfragenden erstellt und liefert `parentAdjusted: true`); native Agents melden ihren Status über `paperclip_finish` / `paperclip_block` (eine eigene Statusänderung des Agents per `PATCH /api/issues/{id}` liefert `409 native_run_status_reported_by_finish`); lokale Codex- und OpenCode-Runner-Agents bleiben standardmäßig 5 Minuten warm (Migration `0443`; Runner lifecycle auf „Turn by turn“ setzen, um dies zu vermeiden); Skill-Packages ziehen von PostgreSQL in Datei-/Objektspeicher um (Migration `0415`; dieses Release wird zur Rollback-Untergrenze; `PAPERCLIP_SKILL_PACKAGE_STORAGE_ENABLED=false` bei einem Rolling-Upgrade mit gemischten Versionen auf jedem Prozess setzen; diesen Speicher dauerhaft und gesichert halten); Enter sendet nun Task-Antworten (`enableLegacyComposerSubmit` stellt Cmd/Strg+Enter wieder her); `pi_local`-Prozesse erben die `PAPERCLIP_*`-Umgebung des Servers nicht mehr (benötigte Variablen im Adapter-Env des Agents setzen).
- **2026.1202.0**: **Sicherheit**: Assistenten-Verbindungen (MCP) sind immer aktiv: `enablePublicMcp` ist entfernt (ein gespeichertes `false` wird ignoriert), und jede authentifizierte Instanz mit gültiger öffentlicher URL liefert `/mcp/paperclip` (Discovery, OAuth, Tools); eine Verbindung entsteht erst nach OAuth-Zustimmung einer Person für eine Company und lässt sich widerrufen, einen instanzweiten Ausschalter gibt es jedoch nicht: `/mcp/paperclip` am Reverse Proxy einschränken, wenn der Endpunkt geschlossen bleiben soll; im Modus `local_trusted` erhalten Agent-Prozesse keinen impliziten Board-Zugriff mehr (eine Anfrage aus dem Prozessbaum eines Agent-Runs gilt als nicht authentifiziert und muss die eigenen Run-Credentials verwenden; Windows, Plattformen ohne Prozessinspektion und Linux, wenn `/proc/net/tcp` nicht lesbar ist, behalten das alte Verhalten mit Warnung); der Server weigert sich, ACPX-Agents zu starten, wenn auf dem Host eine `ACPX_AUTH_*`-Variable gesetzt ist (aus der Server-Umgebung entfernen); Agents dürfen keine Routine-Webhooks mehr mit `signingMode: "none"` anlegen (403; `bearer` oder `hmac_sha256` verwenden); Agents erhalten keine Token-Werte des Tool-Gateways mehr (`pendingReveal: true`; die verantwortliche Person zeigt ihn einmalig über `POST /api/tool-gateway/gateway-tokens/:tokenId/reveal` an); Budgetänderungen über `PATCH /api/agents/:id`, Konfigurations-Rollback, Agent-Erstellung oder sofortiges Hiring sind Board-only; Agents erreichen Plugin-Tools nur über eine installierte Verbindung (Migration `0491`; sonst `deny_connection_not_installed`); native Agents erhalten `PAPERCLIP_NATIVE_MCP_NAME` / `_URL` / `_TOKEN` nicht mehr; über ACPX gestartete Claude-Agents verlieren `CronCreate`, `CronDelete`, `CronList` und `ScheduleWakeup` (Paperclip-Routinen und -Monitore verwenden). **Verhalten**: Eine native Aufgabe mit Pull-Request-Deliverable bleibt offen, bis der Merge der PR auf GitHub verifiziert ist; der Workspace-Speicher eines Projekts wird bei der Erstellung festgelegt (`409 project_storage_locked`) und `Project.environmentId` entfällt aus dem API-Vertrag (Environment stattdessen am Agent setzen); Remote-Sandbox-Runs (Daytona, CreateOS, boxd) nutzen standardmäßig eine warme Sandbox für das Leerlauffenster (standardmäßig 5 Minuten).

---

**Zuletzt aktualisiert:** 2026-04 | **Version:** 2.0.0 | **Autor:** The Bearded Bear
