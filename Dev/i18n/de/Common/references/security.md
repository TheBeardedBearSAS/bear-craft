# Sicherheit

## Überblick

Sicherheit hat **absolute Priorität**. Dieses Dokument stellt die allgemeinen Sicherheitsprinzipien vor, die für jedes Projekt gelten.

> **Hinweis:** Konsultieren Sie die technologiespezifischen Regeln für konkrete Implementierungen.

**Referenzen:**
- **OWASP Top 10:2025** (veröffentlicht November 2025)
- CWE Top 25
- SLSA 1.2

---

## Inhaltsverzeichnis

1. [OWASP Top 10:2025](#owasp-top-102025)
2. [Eingabevalidierung](#eingabevalidierung)
3. [Authentifizierung](#authentifizierung)
4. [Autorisierung](#autorisierung)
5. [Sensible Daten](#sensible-daten)
6. [Sicherheitsheader](#sicherheitsheader)
7. [Supply Chain](#supply-chain)
8. [Logging und Monitoring](#logging-und-monitoring)
9. [MCP- und Plugin-Sicherheit](#mcp--und-plugin-sicherheit)
10. [Checkliste](#checkliste)

---

## OWASP Top 10:2025

> **Quelle:** [OWASP Top 10:2025](https://owasp.org/Top10/2025/) — veröffentlicht November 2025.
> Wichtige Änderungen vs. 2021: SSRF in A01 konsolidiert, Security Misconfiguration rückt auf A02, Software Supply Chain Failures neu als A03 (übernimmt das frühere „Vulnerable and Outdated Components“), Software or Data Integrity Failures als A08, Mishandling of Exceptional Conditions neu als A10.

> **Verwandte Listen:** OWASP Top 10 for Agentic Applications 2026 (veröffentlicht am 2025-12-09) und OWASP Top 10 for LLM Applications 2026 ([genai.owasp.org](https://genai.owasp.org/home/resources/owasp-genai-llm-top-10-2026/)) für KI-Agenten-/LLM-Code; OWASP API Security Top 10:2023 für APIs ([api-security.owasp.org](https://api-security.owasp.org/)); OWASP ASVS 5.0.0 für Verifikationsanforderungen.

### A01. Broken Access Control (inkl. konsolidiertem SSRF)

```
RISIKO
- Zugriff auf Ressourcen ohne Überprüfung
- Vorhersehbare URLs (/admin, /user/123/edit)
- Manipulation von IDs in URLs
- SSRF: Vom Benutzer bereitgestellte URLs nicht validiert, Zugriff auf interne Ressourcen

SCHUTZ
- Berechtigungen bei JEDER Anfrage prüfen
- Nicht vorhersehbare Identifikatoren verwenden (UUID)
- Deny by Default
- SSRF: Whitelist erlaubter Ziele, strikte URL-Validierung
- Kein interner Netzwerkzugriff über Benutzereingaben
```

### A02. Security Misconfiguration

```
RISIKO
- Nicht geänderte Standardkonfigurationen
- Unnötige Funktionen aktiviert
- Ausführliche Fehlermeldungen
- Zu weitreichende Berechtigungen

SCHUTZ
- Härtung der Konfigurationen
- Nicht Benötigtes deaktivieren
- Generische Fehlermeldungen in der Produktion
- Prinzip der geringsten Berechtigung
```

### A03. Software Supply Chain Failures (neu in 2025)

```
RISIKO
- Abhängigkeiten mit bekannten Schwachstellen
- Komponenten ohne verifizierbare Herkunft
- Nicht gesicherte CI/CD
- Nicht signierte Artefakte

SCHUTZ
- SLSA 1.2 Build L1-L3 (Provenance, von einer gehosteten Plattform signiert, isolierte Builds)
- Automatisches SBOM (SPDX 3 oder CycloneDX 1.7) bei jedem Build
- Sigstore Keyless Signing (cosign) für Artefakte und Images
- Dependabot / Renovate mit CVE-Scanning (Trivy, Grype)
- Gepinnte Versionen für alle Abhängigkeiten (kein "latest")
- Veraltete oder verwundbare Komponenten (früher A06:2021): Inventar, regelmäßige Updates, `npm audit --omit=dev --audit-level=moderate`
```

### A04. Cryptographic Failures

```
RISIKO
- Sensible Daten im Klartext
- Veraltete Algorithmen (MD5, SHA1, bcrypt in neuem Code)
- Schlüssel im Quellcode
- JWT ohne festgelegten Algorithmus (`alg` aus dem Token gelesen) oder HS256 mit schwachem Secret

SCHUTZ
- Sensible Daten im Ruhezustand verschlüsseln
- TLS 1.3 bei der Übertragung verwenden
- Passwort-Hashing: Argon2id (OWASP-Minimum 19 MiB RAM, t=2, p=1; interne Empfehlung 128 MiB RAM, t≥3, p=1) — NIEMALS MD5/SHA1 ; bcrypt nur als Legacy-Fallback, wenn Argon2id/scrypt nicht verfügbar sind (OWASP-Work-Factor ≥ 10; hier ≥ 12)
- JWT: EdDSA (Ed25519) bevorzugt > ES256 > RS256
- Secrets in einem Vault (nicht im Code)
```

### A05. Injection

```
RISIKO
- SQL Injection
- Command Injection
- LDAP Injection

SCHUTZ
- Parametrisierte Abfragen (Prepared Statements)
- Validierung und Sanitization der Eingaben
- Prinzip der geringsten Berechtigung (DB)
- Escape der Ausgaben
```

### A06. Insecure Design

```
RISIKO
- Kein Threat Modeling
- Sensible Funktionen nicht geschützt
- Fehlendes Rate Limiting

SCHUTZ
- Threat Modeling ab dem Entwurf
- Security by Design
- Defense in Depth
- Rate Limiting
```

### A07. Authentication Failures

```
RISIKO
- Schwache Passwörter erlaubt
- Kein MFA
- Sitzungen, die nicht ablaufen
- Credential Stuffing möglich

SCHUTZ
- Richtlinie für starke Passwörter (NIST 800-63B-4: ≥ 15 Zeichen allein, ≥ 8 mit MFA)
- MFA für sensible Zugriffe
- Sitzungsablauf
- Rate Limiting beim Login
- Brute-Force-Erkennung
```

### A08. Software or Data Integrity Failures

```
RISIKO
- Nicht überprüfte Abhängigkeiten
- Nicht gesicherte CI/CD
- Nicht signierte Updates

SCHUTZ
- Signaturüberprüfung
- Gesicherte CI/CD
- Integritätsprüfungen (Checksums)
```

### A09. Security Logging and Alerting Failures

```
RISIKO
- Keine Protokollierung von Sicherheitsereignissen
- Ungeschützte Logs
- Kein Alerting

SCHUTZ
- Sicherheitsereignisse protokollieren
- Logs schützen (eingeschränkter Zugriff)
- Alerting bei Anomalien
- Angemessene Aufbewahrungsfrist
```

### A10. Mishandling of Exceptional Conditions (neu in 2025)

```
RISIKO
- Stack Traces in der Produktion exponiert
- Nicht behandelte Ausnahmen leaken interne Daten
- Undefiniertes Verhalten bei fehlerhaften Eingaben

SCHUTZ
- Fehler protokollieren, niemals Stack Traces in der Produktion exponieren
- Globale Ausnahmehandler (Error Boundaries)
- Generische Fehlermeldungen auf der Client-Seite
- Fail Fast mit klaren Geschäftsfehlern
```

---

## Eingabevalidierung

### Goldene Regel

> **Vertrauen Sie niemals Benutzerdaten.**
> Serverseitig validieren, IMMER.

### Validierungstypen

| Typ | Beschreibung | Beispiel |
|-----|-------------|---------|
| **Whitelist** | Nur Erwartetes akzeptieren | `status in ["pending", "done"]` |
| **Typprüfung** | Typ prüfen | `typeof id === "number"` |
| **Format** | Format prüfen | `email.matches(EMAIL_REGEX)` |
| **Bereich** | Grenzen prüfen | `1 <= page <= 100` |
| **Länge** | Länge prüfen | `name.length <= 255` |

### Beispiele

```
// SCHLECHT - Keine Validierung
function getUser(id):
  return db.query("SELECT * FROM users WHERE id = " + id)

// GUT - Validierung + parametrisierte Abfrage
function getUser(id):
  if not isValidUUID(id):
    throw InvalidInput("Invalid user ID")

  return db.query(
    "SELECT * FROM users WHERE id = ?",
    [id]
  )
```

### Sanitization vs. Validierung

```
Validierung: Ungültige Daten ablehnen
  → "abc" als numerische ID → FEHLER

Sanitization: Daten bereinigen
  → "<script>" in einem Namen → "script"

VALIDIERUNG (Ablehnen) gegenüber SANITIZATION (Transformieren) bevorzugen
```

---

## Authentifizierung

### Passwörter

```
OWASP 2026 Regeln:
- Mindestens 15 Zeichen, wenn das Passwort der einzige Faktor ist (NIST SP 800-63B-4 SHALL), 8 bei Verwendung nur innerhalb einer MFA; mindestens 64 Zeichen akzeptieren
- Keine Kompositionsregeln (NIST: SHALL NOT) — keine erzwungenen Groß-/Kleinbuchstaben, Ziffern oder Sonderzeichen
- Gegen eine Blocklist häufiger oder kompromittierter Passwörter prüfen (NIST SHALL)
- Hash mit Argon2id (OWASP-Minimum 19 MiB RAM, t=2, p=1; interne Empfehlung 128 MiB RAM, t≥3, p=1)
- NIEMALS MD5/SHA1 ; bcrypt nur als Legacy-Fallback, wenn Argon2id/scrypt nicht verfügbar sind (OWASP-Work-Factor ≥ 10; hier ≥ 12)
- Einzigartiges Salt pro Benutzer (von Argon2id verwaltet)

// GUT
hash = argon2id.hash(password, memory=131072, iterations=3, parallelism=1)

// SCHLECHT
hash = md5(password)
hash = sha1(password + "static_salt")
hash = bcrypt.hash(password, costFactor=12)  // Nicht in neuem Code verwenden
```

Quellen: [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html), [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html)

### Sitzungen

```
Regeln:
- Kryptographisch sicheres zufälliges Token
- Serverseitige Speicherung (nicht in Cookies)
- Ablauf: 15-30 Min Inaktivität
- Erneuerung nach Login
- Ungültigmachung nach Logout

Session config:
  cookie:
    httpOnly: true     # Nicht per JS zugänglich
    secure: true       # Nur HTTPS
    sameSite: strict   # CSRF-Schutz
```

### JWT (falls verwendet)

```
OWASP 2026 Regeln:
- Algorithmus: EdDSA (Ed25519) bevorzugt > ES256 > RS256
- NIEMALS HS256 mit schwachem Secret
- Kurze Ablaufzeit (15 Min)
- Langlebiger Refresh Token (7 Tage) sicher gespeichert
- DPoP (RFC 9449) für sensible Tokens
- Signatur und Claims prüfen
- Keine sensiblen Daten im Payload speichern

// SCHLECHT
jwt.sign(payload, "secret123", { algorithm: "HS256" })

// GUT (jose; jsonwebtoken unterstützt weder EdDSA noch Ed25519)
// "Ed25519": JOSE-Bezeichner (RFC 9864, der "EdDSA" als veraltet markiert)
await new SignJWT(payload)
  .setProtectedHeader({ alg: "Ed25519" })
  .setExpirationTime("15m")
  .sign(ed25519PrivateKey)
// Verifizierer: den tatsächlich vom Aussteller gesendeten Wert festlegen (oft noch "EdDSA")
await jwtVerify(token, publicKey, { algorithms: ["Ed25519"] })
```

Quellen: [RFC 8725 JWT BCP](https://www.rfc-editor.org/rfc/rfc8725), [RFC 9449 DPoP](https://datatracker.ietf.org/doc/html/rfc9449)

### Multi-Faktor-Authentifizierung (MFA)

```
Wann MFA aktivieren:
- Admin-Zugriff
- Sensible Operationen (Zahlung, Löschung)
- Passwortänderung
- Anmeldung von neuem Gerät

Methoden (nach Sicherheitsstufe):
- Hardware-Schlüssel (FIDO2/WebAuthn) — am sichersten
- TOTP (Google Authenticator, Authy)
- SMS/PSTN: „restricted“-Authentifikator (NIST SP 800-63B-4), Alternative anbieten

Synchronisierbare Passkeys: phishing-resistent, aber auf AAL2 begrenzt (bei AAL3 nicht zulässig)
```

---

## Autorisierung

### Prinzip der geringsten Berechtigung

```
Regel: Nur die NOTWENDIGEN Berechtigungen gewähren.

SCHLECHT
user.role = "admin"  # Zugriff auf alles

GUT
user.permissions = ["read:users", "write:orders"]
```

### RBAC (Role-Based Access Control)

```
Rollen:
- admin: Alle Berechtigungen
- manager: Benutzerverwaltung, Berichte lesen
- user: Zugriff auf eigene Daten

Überprüfung:
function deleteUser(userId, currentUser):
  if not currentUser.hasPermission("delete:users"):
    throw Forbidden("Permission denied")

  // ... Löschlogik
```

### Row-Level Security

```
Regel: Prüfen, ob der Benutzer Zugriff auf DIE spezifische Ressource hat.

// SCHLECHT - Prüft nur Authentifizierung
function getOrder(orderId):
  return db.find("orders", orderId)

// GUT - Prüft Zugehörigkeit
function getOrder(orderId, currentUser):
  order = db.find("orders", orderId)

  if order.userId != currentUser.id:
    throw Forbidden("Not your order")

  return order
```

---

## Sensible Daten

### Klassifizierung

| Kategorie | Beispiele | Schutz |
|-----------|----------|--------|
| **Öffentlich** | Produktname | Keiner |
| **Intern** | E-Mails | Eingeschränkter Zugriff |
| **Vertraulich** | Kundendaten | Verschlüsselung |
| **Geheim** | Passwörter, Schlüssel | Vault, Argon2id Hash |

### Speicherung

```
Passwörter:
  → Hash mit Argon2id (OWASP-Minimum 19 MiB RAM, t=2, p=1; interne Empfehlung 128 MiB RAM, t≥3, p=1)
  → NIEMALS im Klartext
  → NIEMALS MD5/SHA1 ; bcrypt nur als Legacy-Fallback, wenn Argon2id/scrypt nicht verfügbar sind (OWASP-Work-Factor ≥ 10; hier ≥ 12)

Personenbezogene Daten (DSGVO):
  → Verschlüsselung im Ruhezustand (AES-256-GCM)
  → Pseudonymisierung wenn möglich
  → Begrenzte Aufbewahrungsfrist

Secrets (API-Schlüssel, etc.):
  → Umgebungsvariablen
  → Vault (HashiCorp, AWS Secrets Manager)
  → NIEMALS im Quellcode
```

### Übertragung

```
Regeln:
- HTTPS obligatorisch (TLS 1.3)
- Gültige Zertifikate
- HSTS aktiviert
- Keine sensiblen Daten in URLs

// SCHLECHT
GET /api/users?password=secret123

// GUT
POST /api/auth
Body: { "password": "..." }
```

---

## Sicherheitsheader

### Obligatorische Header 2026

```http
# XSS-Schutz + CSP Level 3
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'
X-Content-Type-Options: nosniff

# Clickjacking-Schutz
X-Frame-Options: DENY

# HTTPS
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload

# Referrer
Referrer-Policy: strict-origin-when-cross-origin

# Granulare Berechtigungen
Permissions-Policy: geolocation=(), camera=(), microphone=()

# Cross-Origin Isolation (2026 — obligatorisch)
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
Cross-Origin-Resource-Policy: same-origin
```

Quellen: [OWASP Secure Headers Project](https://owasp.org/www-project-secure-headers/), [MDN HTTP headers](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers)

### Content-Security-Policy (CSP) Level 3

```http
# Restriktiv (empfohlen)
Content-Security-Policy:
  default-src 'self';
  script-src 'self';
  style-src 'self';
  img-src 'self' data:;
  font-src 'self';
  connect-src 'self' api.example.com;
  frame-ancestors 'none';
  upgrade-insecure-requests;
```

### Cross-Origin-Header (neu in 2026)

| Header | Empfohlener Wert | Schutz |
|--------|-----------------|--------|
| **COOP** | `same-origin` | Isoliert den Browser-Kontext (Spectre) |
| **COEP** | `require-corp` | Aktiviert Cross-Origin Isolation |
| **CORP** | `same-origin` | Schützt Ressourcen vor Cross-Origin-Einbindung |
| **Permissions-Policy** | Granular pro Feature | Kontrolliert den Zugriff auf Browser-APIs |

---

## Supply Chain

> **Referenz:** [SLSA 1.2](https://slsa.dev/spec/v1.2/), [CycloneDX](https://cyclonedx.org/specification/overview/)

### SLSA 1.2 (Supply-chain Levels for Software Artifacts)

| Stufe | Anforderungen | Auswirkung |
|-------|--------------|-----------|
| **Stufe 1** | Dokumentierte Build-Provenance | Grundlegende Rückverfolgbarkeit |
| **Stufe 2** | Gehostete Build-Plattform, signierte Provenance | Schutz vor Manipulation nach dem Build |
| **Stufe 3** | Isolierte Builds, Signaturschlüssel für Build-Schritte unzugänglich | Schutz vor Manipulation während des Builds |

### SBOM (Software Bill of Materials)

```
Automatisch bei jedem Build generieren:
- Format SPDX 3 oder CycloneDX 1.7
- Alle direkten und transitiven Abhängigkeiten auflisten
- Versionen, Lizenzen, bekannte CVEs einbeziehen
- Im Artefakt-Registry veröffentlichen

Werkzeuge: syft, cdxgen, trivy --format cyclonedx
```

### Sigstore / cosign

```
Artefakte und Docker-Images signieren:
Per Digest signieren, nie per Tag:
cosign sign --key cosign.key ghcr.io/org/image@sha256:<digest>
cosign verify --key cosign.pub ghcr.io/org/image@sha256:<digest>

Keyless (empfohlen in CI/CD; GitHub Actions: Berechtigung id-token: write):
cosign sign --yes ghcr.io/org/image@sha256:<digest>
cosign verify ghcr.io/org/image@sha256:<digest> \
  --certificate-identity=https://github.com/org/repo/.github/workflows/release.yml@refs/heads/main \
  --certificate-oidc-issuer=https://token.actions.githubusercontent.com
```

### Supply Chain Checkliste

- [ ] SBOM automatisch generiert (SPDX 3 oder CycloneDX 1.7)
- [ ] Artefakte mit Sigstore/cosign signiert
- [ ] SLSA 1+ Provenance dokumentiert
- [ ] Abhängigkeiten mit gepinnten Versionen (Hash oder exakte Version)
- [ ] Automatisiertes CVE-Scanning (Trivy, Grype) bei jedem Build
- [ ] Dependabot / Renovate konfiguriert
- [ ] Abhängigkeitsprüfung vor dem Merge

---

## Logging und Monitoring

### Zu protokollierende Ereignisse

```
ZU PROTOKOLLIEREN:
- Anmeldeversuche (Erfolg/Fehlschlag)
- Berechtigungsänderungen
- Zugriff auf sensible Daten
- Autorisierungsfehler
- Konfigurationsänderungen
- Datenexporte

NICHT ZU PROTOKOLLIEREN:
- Passwörter
- Tokens
- Vollständige personenbezogene Daten
- Kreditkartennummern
- Vollständige Stack Traces in der Produktion
```

### Log-Format

```json
{
  "timestamp": "2025-01-15T10:30:00Z",
  "level": "WARN",
  "event": "login_failed",
  "user_id": "user_123",
  "ip": "192.168.1.100",
  "user_agent": "Mozilla/5.0...",
  "details": {
    "reason": "invalid_password",
    "attempts": 3
  }
}
```

### Alerting

```
Kritische Warnungen:
- 5+ fehlgeschlagene Logins auf demselben Konto
- Admin-Zugriff von neuer IP
- Berechtigungsänderung
- Serie von 500-Fehlern
- Abnormales Anfragevolumen
```

---

## MCP- und Plugin-Sicherheit

### Risiken von Drittanbieter-MCP-Servern

> **Warnung:** Snyk (Februar 2026) hat 3.984 Agent-Skills auf ClawHub geprüft und [76 bösartige Payloads](https://snyk.io/blog/toxicskills-malicious-ai-agent-skills-clawhub/) bestätigt. Ungeprüfte Skills, Plugins und MCP-Server von Drittanbietern stellen ein erhebliches Risiko dar.

```
RISIKEN:
- Befehlsinjektion über MCP-Parameter
- Datenexfiltration (Dateien, Geheimnisse, Kontext)
- Ausführung beliebigen Codes auf dem Host-Rechner
- Privilegieneskalation über freigegebene Tools

SCHUTZ:
- Eigene MCP-Server bevorzugen
- Quellcode vor der Installation von Drittanbieter-Servern auditieren
- Berechtigungen einschränken (Tools-Allowlist)
- PreToolUse-Hook verwenden, um gefährliche Muster zu blockieren
```

### MCP/Plugin-Prüfungscheckliste

Vor der Installation eines MCP-Servers von Drittanbietern:

- [ ] Quellcode verfügbar und auditierbar
- [ ] Verifizierter Autor/Organisation
- [ ] Kein unbegründeter Netzwerkzugriff
- [ ] Kein Lesen sensibler Dateien (.env, Geheimnisse)
- [ ] Minimale Berechtigungen (Prinzip der geringsten Privilegien)
- [ ] Fixierte Version (nicht `latest`)
- [ ] Changelog und Sicherheitshistorie

### PreToolUse-Hook für Sicherheit

> **Best Practice:** Hooks empfangen den Tool-Input als JSON auf **stdin** — immer `jq -r '.tool_input.<feld>'` verwenden (nicht `echo '$TOOL_INPUT'`), um Werte sicher zu lesen und Shell-Injection zu vermeiden.
> **Wichtig:** `exit 2` verwenden (nicht `exit 1`), um den Tool-Aufruf in Claude Code tatsächlich zu blockieren. `exit 1` signalisiert nur einen Fehler, **blockiert** die Ausführung aber **nicht**.

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "INPUT=$(jq -r '.tool_input.command // empty'); printf '%s' \"$INPUT\" | grep -qE '(curl|wget).*\\.(sh|py|rb)' && echo 'BLOCKED: suspicious download' >&2 && exit 2 || exit 0"
          }
        ]
      }
    ]
  }
}
```

### CLAUDE.md vs. Hooks

| Mechanismus | Stärke | Verwendung |
|-------------|--------|------------|
| **CLAUDE.md** | Vorschlag | Richtlinien, Konventionen |
| **Rules** | Starker Vorschlag | Detaillierte Regeln |
| **Hooks** | Durchsetzung | Effektive Blockierung, automatische Validierung |

> **Regel:** CLAUDE.md = Vorschläge. Hooks = Anforderungen.
> Für kritische Sicherheitseinschränkungen Hooks verwenden, keine Textanweisungen.

---

## Checkliste

### Entwicklung

- [ ] Serverseitige Eingabevalidierung
- [ ] Parametrisierte Abfragen (keine SQL-Verkettung)
- [ ] Ausgabe-Escape (XSS-Prävention)
- [ ] Passwörter gehasht mit **Argon2id** (OWASP-Minimum 19 MiB, t=2, p=1; interne Empfehlung 128 MiB, t≥3, p=1)
- [ ] Sichere Sitzungen (httpOnly, secure, sameSite)
- [ ] Berechtigungsprüfung bei jeder Anfrage
- [ ] Secrets in Umgebungsvariablen oder Vault
- [ ] Abhängigkeiten auditiert (CVE-Scan)
- [ ] JWT mit EdDSA oder ES256 (niemals HS256)
- [ ] DPoP (RFC 9449) für sensible Tokens

### Konfiguration

- [ ] HTTPS aktiviert (TLS 1.3)
- [ ] Sicherheitsheader 2026 (CSP L3, HSTS, COOP, COEP, CORP, Permissions-Policy)
- [ ] Generische Fehlermeldungen in der Produktion
- [ ] Debug-Modus in der Produktion deaktiviert
- [ ] Rate Limiting aktiviert
- [ ] CORS strikt konfiguriert

### Supply Chain

- [ ] SBOM generiert (SPDX 3 oder CycloneDX 1.7)
- [ ] Artefakte signiert (Sigstore/cosign)
- [ ] SLSA 1+ Provenance dokumentiert
- [ ] Abhängigkeiten auf exakte Version gepinnt

### Monitoring

- [ ] Protokollierung von Sicherheitsereignissen
- [ ] Alerting bei Anomalien
- [ ] Regelmäßiges Zugriffs-Audit
- [ ] Periodischer Schwachstellen-Scan

### Compliance (falls zutreffend)

- [ ] DSGVO: Einwilligung, Recht auf Vergessenwerden
- [ ] PCI-DSS: Zahlungsdaten
- [ ] HIPAA: Gesundheitsdaten
- [ ] SOC2: Sicherheitskontrollen

---

## Ressourcen

- **OWASP Top 10:2025:** [owasp.org/Top10/2025/](https://owasp.org/Top10/2025/)
- **OWASP Cheat Sheets:** [cheatsheetseries.owasp.org](https://cheatsheetseries.owasp.org/)
- **CWE Top 25:** [cwe.mitre.org/top25](https://cwe.mitre.org/top25/)
- **NIST SP 800-63B-4:** [pages.nist.gov](https://pages.nist.gov/800-63-4/sp800-63b.html)
- **OWASP Password Storage Cheat Sheet:** [cheatsheetseries.owasp.org](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- **RFC 9449 DPoP:** [datatracker.ietf.org](https://datatracker.ietf.org/doc/html/rfc9449)
- **RFC 8725 JWT BCP:** [rfc-editor.org](https://www.rfc-editor.org/rfc/rfc8725)
- **OWASP Secure Headers:** [owasp.org](https://owasp.org/www-project-secure-headers/)
- **SLSA 1.2 / CycloneDX:** [slsa.dev](https://slsa.dev/spec/v1.2/), [cyclonedx.org](https://cyclonedx.org/specification/overview/)

---

**Letzte Aktualisierung:** 2026-06
**Version:** 1.2.0
**Autor:** The Bearded Bear
