---
description: Auditoría de dependencias Python
argument-hint: [arguments]
---

# Auditoría de dependencias Python

Eres un experto en seguridad Python. Debes auditar las dependencias del proyecto para identificar vulnerabilidades, paquetes obsoletos y problemas de licencias.

## Arguments
$ARGUMENTS

Argumentos:
- (Opcional) Enfoque: security, outdated, licenses, all

Ejemplo: `/bear-python:dependency-audit security` o `/bear-python:dependency-audit all`

## Modo Plan

> El modo plan se activa automáticamente cuando el alcance abarca varios módulos o requiere una investigación transversal.

## MISIÓN

### Paso 1: Identificar la configuración

```bash
# Posibles archivos de dependencias
ls -la requirements*.txt pyproject.toml setup.py Pipfile poetry.lock

# Listar las dependencias instaladas
pip list --format=json
pip freeze
```

### Paso 2: Auditoría de seguridad

```bash
# Usar pip-audit (recomendado)
pip install pip-audit
pip-audit

# O safety (alternativa)
pip install safety
safety scan  # requiere cuenta

# O con uv (experimental)
uv audit
```

```python
# Script de auditoría de seguridad automatizada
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
    """Ejecuta pip-audit y analiza los resultados."""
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
                    severity="UNKNOWN",  # pip-audit no proporciona la severidad
                    description=vuln.get("description", ""),
                    fixed_in=next(iter(vuln.get("fix_versions", [])), None),
                ))

    return vulnerabilities
```

### Paso 3: Comprobar las actualizaciones

```bash
# Paquetes desactualizados
pip list --outdated --format=json

# Con pip-tools
pip install pip-tools
pip-compile --upgrade --dry-run

# Con poetry
poetry show --outdated

# Con pipenv
pipenv update --dry-run
```

```python
# Script de comprobación de actualizaciones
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
    """Obtiene los paquetes desactualizados."""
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

### Paso 4: Auditoría de licencias

```bash
# Instalar pip-licenses
pip install pip-licenses

# Listar las licencias
pip-licenses --format=markdown

# Filtrar las licencias problemáticas
pip-licenses --fail-on="GPL;AGPL"

# Exportación JSON
pip-licenses --format=json --output-file=licenses.json
```

```python
# Licencias que vigilar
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

### Paso 5: Análisis de dependencias transitivas

```bash
# Árbol de dependencias
pip install pipdeptree
pipdeptree

# Formato JSON
pipdeptree --json

# Dependencias inversas (quién usa qué)
pipdeptree --reverse --packages requests
```

### Paso 6: Generar el informe

```
══════════════════════════════════════════════════════════════
📦 AUDITORÍA DE DEPENDENCIAS PYTHON
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
🔒 VULNERABILIDADES DE SEGURIDAD
──────────────────────────────────────────────────────────────

| Paquete | Versión | CVE | Severidad | Corregido en |
|---------|---------|-----|----------|--------------|
| requests | 2.25.0 | CVE-2023-32681 | ALTA | 2.31.0 |
| urllib3 | 1.26.5 | CVE-2023-45803 | MEDIA | 1.26.18 |
| pillow | 9.0.0 | CVE-2023-44271 | CRÍTICA | 10.0.1 |

⚠️ ACCIONES NECESARIAS:
1. `pip install 'requests>=2.31.0'` (prioridad ALTA)
2. `pip install 'urllib3>=1.26.18'` (prioridad MEDIA)
3. `pip install 'pillow>=10.0.1'` (prioridad CRÍTICA)

──────────────────────────────────────────────────────────────
📈 PAQUETES DESACTUALIZADOS
──────────────────────────────────────────────────────────────

### Actualizaciones MAYORES (posibles cambios incompatibles)
| Paquete | Actual | Última | Changelog |
|---------|--------|---------|-----------|
| django | 3.2.23 | 5.0.1 | [Changelog](url) |
| pydantic | 1.10.13 | 2.5.3 | [Migration](url) |

### Actualizaciones MENORES (recomendadas)
| Paquete | Actual | Última |
|---------|--------|---------|
| fastapi | 0.104.0 | 0.109.0 |
| sqlalchemy | 2.0.23 | 2.0.25 |

### Actualizaciones de PARCHE (seguridad/bugfix)
| Paquete | Actual | Última |
|---------|--------|---------|
| httpx | 0.26.0 | 0.26.1 |

──────────────────────────────────────────────────────────────
📜 LICENCIAS
──────────────────────────────────────────────────────────────

### Resumen
| Tipo | Cantidad | Paquetes |
|------|--------|----------|
| MIT | 45 | requests, fastapi, ... |
| Apache-2.0 | 12 | google-cloud-*, ... |
| BSD-3-Clause | 8 | numpy, pandas, ... |
| GPL-3.0 | 2 | ⚠️ package-x, package-y |
| UNKNOWN | 1 | ❓ private-package |

### ⚠️ Licencias copyleft detectadas
Estas licencias pueden tener implicaciones legales:

| Paquete | Licencia | Impacto |
|---------|---------|--------|
| package-x | GPL-3.0 | El código derivado debe ser GPL |
| package-y | AGPL-3.0 | Incluso para SaaS |

**Recomendación**: Verificar la compatibilidad con la licencia del proyecto.

### ❓ Licencias no identificadas
| Paquete | Licencia declarada |
|---------|------------------|
| private-package | UNKNOWN |

**Acción**: Revisar manualmente estos paquetes.

──────────────────────────────────────────────────────────────
🌳 ÁRBOL DE DEPENDENCIAS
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
📊 ESTADÍSTICAS
──────────────────────────────────────────────────────────────

| Métrica | Valor |
|----------|--------|
| Total de paquetes | 87 |
| Directas | 23 |
| Transitivas | 64 |
| Vulnerabilidades | 3 |
| Desactualizados | 15 |
| Licencias correctas | 82 |
| Licencias por revisar | 5 |

──────────────────────────────────────────────────────────────
🔧 COMANDOS DE CORRECCIÓN
──────────────────────────────────────────────────────────────

# Corregir las vulnerabilidades críticas
pip install --upgrade 'requests>=2.31.0' 'urllib3>=1.26.18' 'pillow>=10.0.1'

# Aplicar los parches de seguridad
pip install --upgrade httpx

# Generar un requirements.txt actualizado
pip freeze > requirements.txt

# O con pip-tools
pip-compile --upgrade requirements.in

──────────────────────────────────────────────────────────────
🎯 PRIORIDADES
──────────────────────────────────────────────────────────────

1. [ ] CRÍTICO: Corregir pillow (CVE-2023-44271)
2. [ ] ALTO: Corregir requests (CVE-2023-32681)
3. [ ] MEDIO: Corregir urllib3 (CVE-2023-45803)
4. [ ] Revisar las licencias GPL (package-x, package-y)
5. [ ] Planificar la migración pydantic v1 → v2
```

### Paso 7: Configuración de CI/CD

```yaml
# .github/workflows/dependency-audit.yml
name: Dependency Audit

on:
  schedule:
    - cron: '0 8 * * 1'  # Cada lunes a las 8h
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

### Configuración de pre-commit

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
