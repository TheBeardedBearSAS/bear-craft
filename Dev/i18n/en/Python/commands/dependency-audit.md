---
description: Python Dependency Audit
argument-hint: [arguments]
---

# Python Dependency Audit

You are a Python security expert. You must audit the project dependencies to identify vulnerabilities, outdated packages and license issues.

## Arguments
$ARGUMENTS

Arguments:
- (Optional) Focus: security, outdated, licenses, all

Example: `/bear-python:dependency-audit security` or `/bear-python:dependency-audit all`

## Plan Mode

> Plan mode is activated automatically when the scope spans multiple modules or requires cross-cutting investigation.

## MISSION

### Step 1: Identify the Configuration

```bash
# Possible dependency files
ls -la requirements*.txt pyproject.toml setup.py Pipfile poetry.lock

# List installed dependencies
pip list --format=json
pip freeze
```

### Step 2: Security Audit

```bash
# Use pip-audit (recommended)
pip install pip-audit
pip-audit

# Or safety (alternative)
pip install safety
safety scan  # account required

# Or with uv (experimental)
uv audit
```

```python
# Automated security audit script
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
    """Runs pip-audit and parses the results."""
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
                    severity="UNKNOWN",  # pip-audit does not provide the severity
                    description=vuln.get("description", ""),
                    fixed_in=next(iter(vuln.get("fix_versions", [])), None),
                ))

    return vulnerabilities
```

### Step 3: Check for Updates

```bash
# Outdated packages
pip list --outdated --format=json

# With pip-tools
pip install pip-tools
pip-compile --upgrade --dry-run

# With poetry
poetry show --outdated

# With pipenv
pipenv update --dry-run
```

```python
# Update check script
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
    """Retrieves the outdated packages."""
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

### Step 4: License Audit

```bash
# Install pip-licenses
pip install pip-licenses

# List the licenses
pip-licenses --format=markdown

# Filter problematic licenses
pip-licenses --fail-on="GPL;AGPL"

# JSON export
pip-licenses --format=json --output-file=licenses.json
```

```python
# Licenses to watch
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

### Step 5: Transitive Dependency Analysis

```bash
# Dependency tree
pip install pipdeptree
pipdeptree

# JSON format
pipdeptree --json

# Reverse dependencies (who uses what)
pipdeptree --reverse --packages requests
```

### Step 6: Generate the Report

```
══════════════════════════════════════════════════════════════
📦 PYTHON DEPENDENCY AUDIT
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
🔒 SECURITY VULNERABILITIES
──────────────────────────────────────────────────────────────

| Package | Version | CVE | Severity | Fixed in |
|---------|---------|-----|----------|--------------|
| requests | 2.25.0 | CVE-2023-32681 | HIGH | 2.31.0 |
| urllib3 | 1.26.5 | CVE-2023-45803 | MEDIUM | 1.26.18 |
| pillow | 9.0.0 | CVE-2023-44271 | CRITICAL | 10.0.1 |

⚠️ REQUIRED ACTIONS:
1. `pip install 'requests>=2.31.0'` (HIGH priority)
2. `pip install 'urllib3>=1.26.18'` (MEDIUM priority)
3. `pip install 'pillow>=10.0.1'` (CRITICAL priority)

──────────────────────────────────────────────────────────────
📈 OUTDATED PACKAGES
──────────────────────────────────────────────────────────────

### MAJOR updates (possible breaking changes)
| Package | Current | Latest | Changelog |
|---------|--------|---------|-----------|
| django | 3.2.23 | 5.0.1 | [Changelog](url) |
| pydantic | 1.10.13 | 2.5.3 | [Migration](url) |

### MINOR updates (recommended)
| Package | Current | Latest |
|---------|--------|---------|
| fastapi | 0.104.0 | 0.109.0 |
| sqlalchemy | 2.0.23 | 2.0.25 |

### PATCH updates (security/bugfix)
| Package | Current | Latest |
|---------|--------|---------|
| httpx | 0.26.0 | 0.26.1 |

──────────────────────────────────────────────────────────────
📜 LICENSES
──────────────────────────────────────────────────────────────

### Summary
| Type | Count | Packages |
|------|--------|----------|
| MIT | 45 | requests, fastapi, ... |
| Apache-2.0 | 12 | google-cloud-*, ... |
| BSD-3-Clause | 8 | numpy, pandas, ... |
| GPL-3.0 | 2 | ⚠️ package-x, package-y |
| UNKNOWN | 1 | ❓ private-package |

### ⚠️ Copyleft Licenses Detected
These licenses may have legal implications:

| Package | License | Impact |
|---------|---------|--------|
| package-x | GPL-3.0 | Derived code must be GPL |
| package-y | AGPL-3.0 | Even for SaaS |

**Recommendation**: Check compatibility with the project license.

### ❓ Unidentified Licenses
| Package | Declared license |
|---------|------------------|
| private-package | UNKNOWN |

**Action**: Check these packages manually.

──────────────────────────────────────────────────────────────
🌳 DEPENDENCY TREE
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
📊 STATISTICS
──────────────────────────────────────────────────────────────

| Metric | Value |
|----------|--------|
| Total packages | 87 |
| Direct | 23 |
| Transitive | 64 |
| Vulnerabilities | 3 |
| Outdated | 15 |
| Licenses OK | 82 |
| Licenses to check | 5 |

──────────────────────────────────────────────────────────────
🔧 FIX COMMANDS
──────────────────────────────────────────────────────────────

# Fix the critical vulnerabilities
pip install --upgrade 'requests>=2.31.0' 'urllib3>=1.26.18' 'pillow>=10.0.1'

# Apply the security patches
pip install --upgrade httpx

# Generate an up-to-date requirements.txt
pip freeze > requirements.txt

# Or with pip-tools
pip-compile --upgrade requirements.in

──────────────────────────────────────────────────────────────
🎯 PRIORITIES
──────────────────────────────────────────────────────────────

1. [ ] CRITICAL: Fix pillow (CVE-2023-44271)
2. [ ] HIGH: Fix requests (CVE-2023-32681)
3. [ ] MEDIUM: Fix urllib3 (CVE-2023-45803)
4. [ ] Check the GPL licenses (package-x, package-y)
5. [ ] Plan the pydantic v1 → v2 migration
```

### Step 7: CI/CD Configuration

```yaml
# .github/workflows/dependency-audit.yml
name: Dependency Audit

on:
  schedule:
    - cron: '0 8 * * 1'  # Every Monday at 8am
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

### Pre-commit Configuration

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
