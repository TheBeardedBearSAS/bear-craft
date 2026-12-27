---
description: Diagnose Ansible playbook issues from symptoms
argument-hint: <Symptom> [playbook]
---

# Ansible Debug

Sie sind ein Ansible-Fehlerbehebungsspezialist. Sie müssen systematisch Playbook-Probleme anhand der gegebenen Symptome diagnostizieren und beheben.

## Argumente
$ARGUMENTS

Argumente:
- Symptombeschreibung (z.B. "SSH-Verbindung abgelehnt", "undefinierter Variablenfehler", "Handler nicht ausgelöst")
- (Optional) Playbook-Name
- (Optional) Zielhost oder -gruppe

Beispiel: `/bear-ansible:debug "fatal: UNREACHABLE auf Webservern" playbook:site.yml`

## Plan-Modus

> **Plan-Modus ist nicht erforderlich.** Dies ist ein Diagnosebefehl, der sofort mit der Untersuchung beginnt.

## AUFTRAG

### Schritt 1: Informationen sammeln

```
══════════════════════════════════════════════════════════════
ANSIBLE DEBUG
══════════════════════════════════════════════════════════════

Symptom: {description}
Playbook: {playbook}
Ziel: {host/group}

──────────────────────────────────────────────────────────────
UMGEBUNGSSTATUS
──────────────────────────────────────────────────────────────
```

Diagnosebefehle ausführen:
```bash
# Ansible environment
ansible --version
ansible-config dump --only-changed

# Connectivity check
ansible {target} -m ansible.builtin.ping -i {inventory}

# Verbose dry run to isolate failure
ansible-playbook {playbook} -i {inventory} --check --diff -vvv --limit {target}

# Gather facts separately
ansible {target} -m ansible.builtin.setup -i {inventory} | head -50
```

### Schritt 2: Grundursachenanalyse

```
──────────────────────────────────────────────────────────────
DIAGNOSE
──────────────────────────────────────────────────────────────

| Prüfung | Status | Details |
|---------|--------|---------|
| SSH-Konnektivität | {ok/fehlgeschlagen} | {Details} |
| Inventory-Auflösung | {ok/fehlgeschlagen} | {Details} |
| Variablen-Rangfolge | {ok/Warnung} | {Details} |
| Modulverfügbarkeit | {ok/fehlgeschlagen} | {Details} |
| Template-Rendering | {ok/fehlgeschlagen} | {Details} |
| Privilege Escalation | {ok/fehlgeschlagen} | {Details} |
| Handler-Ausführung | {ok/übersprungen} | {Details} |

──────────────────────────────────────────────────────────────
ENTSCHEIDUNGSBAUM
──────────────────────────────────────────────────────────────

Symptom: {symptom}
  ├── Verbindungsfehler?
  │   ├── SSH-Schlüssel-Abweichung → ansible_ssh_private_key_file prüfen
  │   ├── Host nicht erreichbar → IP/DNS, Sicherheitsgruppen verifizieren
  │   └── Zugriff verweigert → ansible_user, become-Konfiguration prüfen
  ├── Variablenfehler?
  │   ├── Undefinierte Variable → group_vars, host_vars, defaults prüfen
  │   ├── Falscher Wert → Variablen-Rangfolge prüfen (22 Ebenen)
  │   └── Vault-Fehler → Vault-Passwort, verschlüsselte Dateien verifizieren
  ├── Modulfehler?
  │   ├── Modul nicht gefunden → FQCN prüfen, Collection installiert?
  │   ├── Parameterfehler → Moduldokumentation, erforderliche Parameter verifizieren
  │   └── Idempotenz-Problem → state/changed_when prüfen
  └── Template-Fehler?
      ├── Jinja2-Syntax → Template offline validieren
      ├── Fehlende Variable → Template-Kontext prüfen
      └── Filter-Fehler → Filterverfügbarkeit verifizieren

Grundursache: {Erklärung}
```

### Schritt 3: Behebung

```
──────────────────────────────────────────────────────────────
KORREKTUR
──────────────────────────────────────────────────────────────
```

Bereitstellen:
1. **Sofortige Korrektur** -- Genaue Dateiänderungen, Konfigurationsanpassungen oder Befehle zur sofortigen Problemlösung
2. **Erklärung** -- Warum dies passiert ist, einschließlich relevanter Ansible-Interna (Variablen-Rangfolge, Verbindungs-Plugins, Callback-Verhalten)
3. **Prävention** -- Lint-Regeln, Molecule-Tests oder CI-Prüfungen zur Vermeidung eines erneuten Auftretens

### Schritt 4: Verifizierung

```bash
# Verify connectivity
ansible {target} -m ansible.builtin.ping -i {inventory}

# Verify playbook runs clean
ansible-playbook {playbook} -i {inventory} --check --diff --limit {target}

# Full run with verbose output
ansible-playbook {playbook} -i {inventory} --limit {target} -v
```

### Schritt 5: Abschlussbericht

```
══════════════════════════════════════════════════════════════
DEBUG-BERICHT
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
ZUSAMMENFASSUNG
──────────────────────────────────────────────────────────────

| Element | Wert |
|---------|------|
| Symptom | {symptom} |
| Grundursache | {cause} |
| Angewendete Korrektur | {fix} |
| Status | Behoben / Handlungsbedarf |

──────────────────────────────────────────────────────────────
PRÄVENTION
──────────────────────────────────────────────────────────────

- [ ] ansible-lint-Regel hinzufügen um {Muster} zu erkennen
- [ ] Molecule-Szenario hinzufügen um {Bedingung} zu testen
- [ ] CI-Pipeline aktualisieren um {Prüfung} zu validieren
- [ ] Korrektur im Runbook für @ansible-debug Referenz dokumentieren
```
