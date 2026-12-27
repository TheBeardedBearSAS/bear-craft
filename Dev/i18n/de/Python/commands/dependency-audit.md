---
description: Audit der Python-Abhängigkeiten
argument-hint: [arguments]
---

# Audit der Python-Abhängigkeiten

Du bist ein Experte für Python-Sicherheit. Du prüfst die Abhängigkeiten des Projekts auf Schwachstellen, veraltete Pakete und Lizenzprobleme.

## Arguments
$ARGUMENTS

Argumente:
- (Optional) Fokus: security, outdated, licenses, all

Beispiel: `/bear-python:dependency-audit security` oder `/bear-python:dependency-audit all`

## Plan-Modus

> Der Plan-Modus wird automatisch aktiviert, wenn der Umfang mehrere Module umfasst oder eine übergreifende Untersuchung erfordert.

## AUFTRAG

### Schritt 1: Konfiguration ermitteln

```bash
# Mögliche Abhängigkeitsdateien
ls -la requirements*.txt pyproject.toml setup.py Pipfile poetry.lock

# Installierte Abhängigkeiten auflisten
pip list --format=json
pip freeze
```

### Schritt 2: Sicherheitsaudit

```bash
# pip-audit verwenden (empfohlen)
pip install pip-audit
pip-audit

# Oder safety (Alternative)
pip install safety
safety scan  # Konto erforderlich

# Oder mit uv (experimentell)
uv audit
```

```python
# Automatisiertes Skript für das Sicherheitsaudit
import subprocess
import json
from dataclasses import dataclass


@dataclass
class Vulnerability:
    package: str
    version: str
    vulnerability_id: str
    severity: str
    description: str
    fixed_in: str | None


def run_pip_audit() -> list[Vulnerability]:
    """Führt pip-audit aus und wertet die Ergebnisse aus."""
    result = subprocess.run(
        ["pip-audit", "--format=json"],
        capture_output=True,
        text=True,
    )

    vulnerabilities = []
    if result.stdout:
        data = json.loads(result.stdout)
        for dep in data.get("dependencies", []):
            for vuln in dep.get("vulns", []):
                vulnerabilities.append(Vulnerability(
                    package=dep["name"],
                    version=dep["version"],
                    vulnerability_id=vuln["id"],
                    severity="UNKNOWN",  # pip-audit liefert keinen Schweregrad
                    description=vuln.get("description", ""),
                    fixed_in=next(iter(vuln.get("fix_versions", [])), None),
                ))

    return vulnerabilities
```

### Schritt 3: Updates prüfen

```bash
# Veraltete Pakete
pip list --outdated --format=json

# Mit pip-tools
pip install pip-tools
pip-compile --upgrade --dry-run

# Mit poetry
poetry show --outdated

# Mit pipenv
pipenv update --dry-run
```

```python
# Skript zur Update-Prüfung
import subprocess
import json
from dataclasses import dataclass
from packaging import version as pkg_version


@dataclass
class OutdatedPackage:
    name: str
    current: str
    latest: str
    type: str  # major, minor, patch

    @property
    def is_major_update(self) -> bool:
        current = pkg_version.parse(self.current)
        latest = pkg_version.parse(self.latest)
        return latest.major > current.major


def get_outdated_packages() -> list[OutdatedPackage]:
    """Ermittelt die veralteten Pakete."""
    result = subprocess.run(
        ["pip", "list", "--outdated", "--format=json"],
        capture_output=True,
        text=True,
    )

    packages = []
    if result.stdout:
        data = json.loads(result.stdout)
        for pkg in data:
            current = pkg_version.parse(pkg["version"])
            latest = pkg_version.parse(pkg["latest_version"])

            if latest.major > current.major:
                update_type = "major"
            elif latest.minor > current.minor:
                update_type = "minor"
            else:
                update_type = "patch"

            packages.append(OutdatedPackage(
                name=pkg["name"],
                current=pkg["version"],
                latest=pkg["latest_version"],
                type=update_type,
            ))

    return packages
```

### Schritt 4: Lizenzaudit

```bash
# pip-licenses installieren
pip install pip-licenses

# Lizenzen auflisten
pip-licenses --format=markdown

# Problematische Lizenzen filtern
pip-licenses --fail-on="GPL;AGPL"

# JSON-Export
pip-licenses --format=json --output-file=licenses.json
```

```python
# Zu beobachtende Lizenzen
COPYLEFT_LICENSES = {
    "GPL-2.0",
    "GPL-3.0",
    "AGPL-3.0",
    "LGPL-2.1",
    "LGPL-3.0",
}

PERMISSIVE_LICENSES = {
    "MIT",
    "Apache-2.0",
    "BSD-2-Clause",
    "BSD-3-Clause",
    "ISC",
    "Unlicense",
    "WTFPL",
}

UNKNOWN_LICENSES = {
    "UNKNOWN",
    "OSI Approved",
}
```

### Schritt 5: Analyse der transitiven Abhängigkeiten

```bash
# Abhängigkeitsbaum
pip install pipdeptree
pipdeptree

# JSON-Format
pipdeptree --json

# Umgekehrte Abhängigkeiten (wer nutzt was)
pipdeptree --reverse --packages requests
```

### Schritt 6: Bericht erzeugen

```
══════════════════════════════════════════════════════════════
📦 AUDIT DER PYTHON-ABHÄNGIGKEITEN
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
🔒 SICHERHEITSLÜCKEN
──────────────────────────────────────────────────────────────

| Paket | Version | CVE | Schweregrad | Behoben in |
|---------|---------|-----|----------|--------------|
| requests | 2.25.0 | CVE-2023-32681 | HOCH | 2.31.0 |
| urllib3 | 1.26.5 | CVE-2023-45803 | MITTEL | 1.26.18 |
| pillow | 9.0.0 | CVE-2023-44271 | KRITISCH | 10.0.1 |

⚠️ ERFORDERLICHE MASSNAHMEN:
1. `pip install 'requests>=2.31.0'` (Priorität HOCH)
2. `pip install 'urllib3>=1.26.18'` (Priorität MITTEL)
3. `pip install 'pillow>=10.0.1'` (Priorität KRITISCH)

──────────────────────────────────────────────────────────────
📈 VERALTETE PAKETE
──────────────────────────────────────────────────────────────

### MAJOR-Updates (mögliche Breaking Changes)
| Paket | Aktuell | Neueste | Changelog |
|---------|--------|---------|-----------|
| django | 3.2.23 | 5.0.1 | [Changelog](url) |
| pydantic | 1.10.13 | 2.5.3 | [Migration](url) |

### MINOR-Updates (empfohlen)
| Paket | Aktuell | Neueste |
|---------|--------|---------|
| fastapi | 0.104.0 | 0.109.0 |
| sqlalchemy | 2.0.23 | 2.0.25 |

### PATCH-Updates (Sicherheit/Bugfix)
| Paket | Aktuell | Neueste |
|---------|--------|---------|
| httpx | 0.26.0 | 0.26.1 |

──────────────────────────────────────────────────────────────
📜 LIZENZEN
──────────────────────────────────────────────────────────────

### Zusammenfassung
| Typ | Anzahl | Pakete |
|------|--------|----------|
| MIT | 45 | requests, fastapi, ... |
| Apache-2.0 | 12 | google-cloud-*, ... |
| BSD-3-Clause | 8 | numpy, pandas, ... |
| GPL-3.0 | 2 | ⚠️ package-x, package-y |
| UNKNOWN | 1 | ❓ private-package |

### ⚠️ Erkannte Copyleft-Lizenzen
Diese Lizenzen können rechtliche Folgen haben:

| Paket | Lizenz | Auswirkung |
|---------|---------|--------|
| package-x | GPL-3.0 | Abgeleiteter Code muss unter GPL stehen |
| package-y | AGPL-3.0 | Auch bei SaaS |

**Empfehlung**: Die Verträglichkeit mit der Projektlizenz prüfen.

### ❓ Nicht identifizierte Lizenzen
| Paket | Angegebene Lizenz |
|---------|------------------|
| private-package | UNKNOWN |

**Maßnahme**: Diese Pakete manuell prüfen.

──────────────────────────────────────────────────────────────
🌳 ABHÄNGIGKEITSBAUM
──────────────────────────────────────────────────────────────

fastapi==0.109.0
├── pydantic>=1.7.4
│   └── typing-extensions>=4.6.1
├── starlette>=0.35.0
│   └── anyio>=3.4.0
└── typing-extensions>=4.8.0

sqlalchemy==2.0.25
├── greenlet>=0.4.17
└── typing-extensions>=4.6.0

──────────────────────────────────────────────────────────────
📊 STATISTIKEN
──────────────────────────────────────────────────────────────

| Kennzahl | Wert |
|----------|--------|
| Pakete gesamt | 87 |
| Direkt | 23 |
| Transitiv | 64 |
| Schwachstellen | 3 |
| Veraltet | 15 |
| Lizenzen OK | 82 |
| Zu prüfende Lizenzen | 5 |

──────────────────────────────────────────────────────────────
🔧 BEFEHLE ZUR KORREKTUR
──────────────────────────────────────────────────────────────

# Kritische Schwachstellen beheben
pip install --upgrade 'requests>=2.31.0' 'urllib3>=1.26.18' 'pillow>=10.0.1'

# Sicherheitspatches einspielen
pip install --upgrade httpx

# Aktuelle requirements.txt erzeugen
pip freeze > requirements.txt

# Oder mit pip-tools
pip-compile --upgrade requirements.in

──────────────────────────────────────────────────────────────
🎯 PRIORITÄTEN
──────────────────────────────────────────────────────────────

1. [ ] KRITISCH: pillow korrigieren (CVE-2023-44271)
2. [ ] HOCH: requests korrigieren (CVE-2023-32681)
3. [ ] MITTEL: urllib3 korrigieren (CVE-2023-45803)
4. [ ] GPL-Lizenzen prüfen (package-x, package-y)
5. [ ] Migration pydantic v1 → v2 planen
```

### Schritt 7: CI/CD-Konfiguration

```yaml
# .github/workflows/dependency-audit.yml
name: Dependency Audit

on:
  schedule:
    - cron: '0 8 * * 1'  # Jeden Montag um 8 Uhr
  push:
    paths:
      - 'requirements*.txt'
      - 'pyproject.toml'
      - 'poetry.lock'

jobs:
  audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7

      - name: Set up Python
        uses: actions/setup-python@v7
        with:
          python-version: '3.14'

      - name: Install dependencies
        run: |
          pip install pip-audit safety pip-licenses
          pip install -r requirements.txt

      - name: Security audit
        run: pip-audit --strict

      - name: License check
        run: pip-licenses --fail-on="GPL;AGPL"

      - name: Check outdated
        run: pip list --outdated
```

### Pre-commit-Konfiguration

```yaml
# .pre-commit-config.yaml
repos:
  - repo: local
    hooks:
      - id: pip-audit
        name: pip-audit
        entry: pip-audit
        language: system
        pass_filenames: false
        always_run: true
```
