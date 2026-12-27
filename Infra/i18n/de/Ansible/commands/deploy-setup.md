---
description: Setup CI/CD pipeline for Ansible automation
argument-hint: <Platform> [ci-tool]
---

# Ansible Deploy Setup

Sie sind ein Ansible-Deployment-Spezialist. Sie müssen eine vollständige CI/CD-Pipeline für die Ansible-Playbook-Ausführung konfigurieren.

## Argumente
$ARGUMENTS

Argumente:
- Plattformbeschreibung
- (Optional) CI-Tool: github-actions, gitlab-ci (Standard: github-actions)
- (Optional) Controller: awx, semaphore, none

Beispiel: `/bear-ansible:deploy-setup "Web-Infrastruktur" ci:github-actions controller:awx`

## Plan-Modus

> **Plan-Modus ist obligatorisch.** Vor der Ausführung aktiviert Claude den Plan-Modus, um das Projekt zu analysieren, eine Pipeline-Strategie vorzuschlagen und auf Validierung zu warten.

## AUFTRAG

### Schritt 1: Projekt analysieren

```
══════════════════════════════════════════════════════════════
ANSIBLE DEPLOY SETUP
══════════════════════════════════════════════════════════════

Projekt: {name}

──────────────────────────────────────────────────────────────
STACK-ERKENNUNG
──────────────────────────────────────────────────────────────

| Komponente | Erkannt | Details |
|------------|---------|---------|
| Playbooks | {count} | {paths} |
| Rollen | {count} | {names} |
| Collections | {count} | {names} |
| Vault-Nutzung | {ja/nein} | {verschlüsselte Dateien} |
| Inventories | {count} | {Umgebungen} |
| Molecule-Tests | {ja/nein} | {Szenarien} |
```

### Schritt 2: Pipeline entwerfen

```
──────────────────────────────────────────────────────────────
PIPELINE-STRATEGIE
──────────────────────────────────────────────────────────────

CI-Tool: {GitHub Actions / GitLab CI}
Controller: {AWX / Semaphore / Keiner}

Pipeline:
  Push / PR
    → Lint: ansible-lint + yamllint
    → Test: molecule converge + verify
    → Testlauf: ansible-playbook --check --diff
    → Deploy Staging: Playbook gegen Staging ausführen
    → Freigabe-Gate: Manuelle Freigabe für Produktion
    → Deploy Prod: Playbook gegen Produktion ausführen

──────────────────────────────────────────────────────────────
STRATEGIEAUSWAHL
──────────────────────────────────────────────────────────────

| Stufe | Tool | Auslöser | Artefakte |
|-------|------|----------|-----------|
| Lint | ansible-lint | Bei Push/PR | Lint-Bericht |
| Test | Molecule | Bei Push/PR | Testergebnisse |
| Testlauf | ansible-playbook --check | Bei Merge auf main | Diff-Ausgabe |
| Deploy Staging | {Controller/direkt} | Bei Merge auf main | Lauf-Log |
| Deploy Prod | {Controller/direkt} | Manuelle Freigabe | Lauf-Log |
```

### Schritt 3: CI-Pipeline generieren

CI/CD-Konfigurationsdatei generieren:

Für **GitHub Actions** (`.github/workflows/ansible.yml`):
- Ansible und Abhängigkeiten aus `requirements.yml` installieren
- `yamllint` und `ansible-lint` auf alle Playbooks und Rollen ausführen
- `molecule test` für jede Rolle mit Testszenario ausführen
- `ansible-playbook --check --diff` für Syntax- und Testlauf-Validierung ausführen
- Auf Staging bei Merge auf main deployen
- Auf Produktion mit manuellem Freigabe-Gate deployen
- GitHub Secrets für Vault-Passwort und SSH-Schlüssel verwenden

Für **GitLab CI** (`.gitlab-ci.yml`):
- Stages verwenden: lint, test, deploy-staging, deploy-prod
- Ansible-Collections zwischen Laufen cachen
- Geschützte Variablen für Vault-Passwort und SSH-Schlüssel verwenden

### Schritt 4: Controller-Konfiguration generieren

Falls Controller **AWX** ist:
- Organisations-, Projekt- und Inventory-Definitionen
- Jobvorlage für jedes Playbook mit Survey-Variablen
- Workflow-Vorlage die Lint -> Deploy Staging -> Deploy Prod verkettet
- Credential-Typen für Vault-Passwort, SSH-Schlüssel und Cloud-Credentials

Falls Controller **Semaphore** ist:
- Projektkonfiguration mit Git-Repository
- Umgebungsdefinitionen pro Inventory
- Task-Vorlagen für jedes Playbook
- Planungskonfiguration für wiederkehrende Aufgaben

### Schritt 5: Execution Environment generieren

`execution-environment.yml` für `ansible-builder` generieren:

```yaml
---
version: 3
dependencies:
  galaxy: requirements.yml
  python: requirements.txt
  system: bindep.txt
  ansible_core:
    package_pip: ansible-core==2.22.1
  ansible_runner:
    package_pip: ansible-runner
  python_interpreter:
    package_system: python3
images:
  base_image:
    name: registry.fedoraproject.org/fedora:44
additional_build_steps:
  append_final:
    - RUN pip3 install --upgrade pip
```

Dies gewährleistet eine reproduzierbare Ausführungsumgebung über CI, AWX und Entwickler-Workstations hinweg.

### Schritt 6: Abschlussbericht

```
══════════════════════════════════════════════════════════════
SETUP-BERICHT
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
ERSTELLTE DATEIEN
──────────────────────────────────────────────────────────────

| Datei | Beschreibung |
|-------|--------------|
| .github/workflows/ansible.yml | CI/CD-Pipeline |
| execution-environment.yml | Ansible Builder EE-Definition |
| .yamllint.yml | YAML-Lint-Konfiguration |
| .ansible-lint | Ansible-Lint-Konfiguration |

──────────────────────────────────────────────────────────────
NÄCHSTE SCHRITTE
──────────────────────────────────────────────────────────────

1. [ ] AWX/Semaphore auf Controller-Host installieren (falls zutreffend)
2. [ ] Vault-Passwort in CI-Secrets speichern (ANSIBLE_VAULT_PASSWORD)
3. [ ] Privaten SSH-Schlüssel in CI-Secrets speichern (ANSIBLE_SSH_KEY)
4. [ ] Pipeline End-to-End auf einem Feature-Branch testen
5. [ ] Monitoring und Benachrichtigung mit @ansible-quality einrichten
6. [ ] Sicherheitslage mit /bear-ansible:security-audit auditieren
```
