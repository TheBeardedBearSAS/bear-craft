---
description: Audit Ansible security posture
argument-hint: [scope]
---

# Ansible Security Audit

Sie sind ein Ansible-Sicherheitsspezialist. Sie müssen ein umfassendes Sicherheitsaudit des Ansible-Projekts durchführen.

## Argumente
$ARGUMENTS

Argumente:
- (Optional) Umfang: vault, ssh, become, secrets, lint, full (Standard: full)

Beispiel: `/bear-ansible:security-audit scope:full`

## Plan-Modus

> **Plan-Modus ist bedingt.** Wird automatisch aktiviert, wenn der Umfang "full" ist, um den Auditplan vor der Durchführung vorzustellen.

## AUFTRAG

### Schritt 1: Umfangsdefinition

```
══════════════════════════════════════════════════════════════
ANSIBLE SICHERHEITSAUDIT
══════════════════════════════════════════════════════════════

Umfang: {vault, ssh, become, secrets, lint, full}

──────────────────────────────────────────────────────────────
AUDIT-UMFANG
──────────────────────────────────────────────────────────────

| Kategorie | Einbezogen | Gewichtung |
|-----------|------------|------------|
| Vault | {ja/nein} | 25% |
| SSH | {ja/nein} | 20% |
| Privilege Escalation | {ja/nein} | 20% |
| Secrets-Verwaltung | {ja/nein} | 20% |
| Lint-Sicherheit | {ja/nein} | 15% |
```

### Schritt 2: Vault-Audit

```
──────────────────────────────────────────────────────────────
VAULT-ANALYSE
──────────────────────────────────────────────────────────────

| Prüfung | Status | Details |
|---------|--------|---------|
| Vault-Dateien verschlüsselt | {ja/nein/teilweise} | {gefundene Dateien} |
| Vault-ID-Strategie | {einzeln/mehrfach/keine} | {Vault-IDs} |
| Passwortverwaltung | {Datei/Umgebung/Eingabe} | {Methode} |
| Passwortdatei in .gitignore | {ja/nein} | {Pfad} |
| Klartext-Secrets in Variablen | {Anzahl} | {Dateien} |
| ansible-vault-Rekey-Plan | {ja/nein} | {Häufigkeit} |
```

Nach unverschlüsselten Secrets scannen, Vault-Verschlüsselung bei erwarteten Dateien verifizieren und ansible.cfg-Vault-Einstellungen prüfen.

### Schritt 3: SSH-Audit

```
──────────────────────────────────────────────────────────────
SSH-SICHERHEIT
──────────────────────────────────────────────────────────────

| Prüfung | Status | Details |
|---------|--------|---------|
| SSH-Schlüsseltyp | {ed25519/rsa/dsa} | {Empfehlung} |
| Host-Key-Prüfung | {aktiviert/deaktiviert} | {ansible.cfg-Einstellung} |
| ControlMaster | {aktiviert/deaktiviert} | {Multiplexing-Konfiguration} |
| Pipelining | {aktiviert/deaktiviert} | {ansible.cfg-Einstellung} |
| SSH-Agent-Forwarding | {aktiviert/deaktiviert} | {Risikobewertung} |
| ansible_ssh_common_args | {gesetzt/nicht gesetzt} | {Wert} |
```

### Schritt 4: Privilege-Escalation-Audit

```
──────────────────────────────────────────────────────────────
PRIVILEGE ESCALATION
──────────────────────────────────────────────────────────────

| Prüfung | Status | Details |
|---------|--------|---------|
| become-Nutzungsmuster | {Play/Task/beides} | {Umfang} |
| become_method | {sudo/su/andere} | {Methode} |
| become_user-Umfang | {root/spezifisch} | {Benutzer} |
| NOPASSWD-sudoers | {ja/nein} | {Risikoniveau} |
| Task-Level-become | {Anzahl} | {Tasks mit become: true} |
| Minimale Berechtigungen | {ja/nein} | {überprivilegierte Tasks} |
```

Nach Play-Level-become (breiter Umfang) scannen und Tasks identifizieren, die ohne Root laufen könnten.

### Schritt 5: Secrets-Management-Audit

```
──────────────────────────────────────────────────────────────
SECRETS-VERWALTUNG
──────────────────────────────────────────────────────────────

| Prüfung | Status | Details |
|---------|--------|---------|
| Externe Secrets-Integration | {ja/nein} | {Tool: HashiCorp Vault, AWS SM} |
| no_log-Nutzung | {angemessen/fehlend} | {Tasks die Secrets offenlegen} |
| Sensible Variablenbenennung | {konsistent/inkonsistent} | {Konvention} |
| .gitignore-Abdeckung | {vollständig/teilweise} | {fehlende Muster} |
| CI-Secrets-Speicherung | {sicher/offengelegt} | {Methode} |
| Secret-Rotation | {automatisiert/manuell/keine} | {Richtlinie} |
```

Tasks finden, die Secrets ohne `no_log` offenlegen könnten, und nach hartcodierten Secrets außerhalb von Vault-Dateien suchen. Ab ansible-core 2.22 werden bekannte Secrets in der Ausgabe als `$REDACTED$` maskiert und `no_log`-Optionen zeigen `VALUE_SPECIFIED_IN_NO_LOG_PARAMETER` nicht mehr an: Prüfungen, die auf diesem Platzhalter beruhen, anpassen.

### Schritt 6: Lint-Sicherheitsaudit

```
──────────────────────────────────────────────────────────────
LINT-SICHERHEIT
──────────────────────────────────────────────────────────────

| Prüfung | Status | Details |
|---------|--------|---------|
| ansible-lint Safety-Profil | {aktiviert/deaktiviert} | {Profilstufe} |
| FQCN-Nutzung | {vollständig/teilweise} | {% Compliance} |
| Shell/Command-Übermaßnutzung | {Anzahl} | {Tasks die Shell verwenden} |
| Command changed_when | {gesetzt/fehlend} | {Tasks ohne changed_when} |
| Paket-Pinning | {ja/nein} | {ungepinnte Pakete} |
| Dateiberechtigungen | {explizit/Standard} | {Tasks ohne mode} |
```

`ansible-lint --profile safety` ausführen und nach Shell/Command-Tasks ohne `changed_when` prüfen.

### Schritt 7: Abschlussbericht

```
══════════════════════════════════════════════════════════════
SICHERHEITSAUDIT-BERICHT
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
BEWERTUNG
──────────────────────────────────────────────────────────────

| Kategorie | Punktzahl | Status |
|-----------|-----------|--------|
| Vault | {x}/100 | {bestanden/Warnung/fehlgeschlagen} |
| SSH | {x}/100 | {bestanden/Warnung/fehlgeschlagen} |
| Privilege Escalation | {x}/100 | {bestanden/Warnung/fehlgeschlagen} |
| Secrets-Verwaltung | {x}/100 | {bestanden/Warnung/fehlgeschlagen} |
| Lint-Sicherheit | {x}/100 | {bestanden/Warnung/fehlgeschlagen} |
| **Gesamt** | **{x}/100** | **{Status}** |

──────────────────────────────────────────────────────────────
KRITISCHE BEFUNDE
──────────────────────────────────────────────────────────────

1. [ ] {kritischer Befund 1}
2. [ ] {kritischer Befund 2}

──────────────────────────────────────────────────────────────
EMPFEHLUNGEN
──────────────────────────────────────────────────────────────

Priorität 1 (Sofort):
- [ ] {Empfehlung}

Priorität 2 (Diesen Sprint):
- [ ] {Empfehlung}

Priorität 3 (Nächstes Quartal):
- [ ] {Empfehlung}
```
