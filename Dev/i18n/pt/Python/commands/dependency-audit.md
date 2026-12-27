---
description: Auditoria de dependências Python
argument-hint: [arguments]
---

# Auditoria de dependências Python

Você é um especialista em segurança Python. Deve auditar as dependências do projeto para identificar vulnerabilidades, pacotes desatualizados e problemas de licença.

## Arguments
$ARGUMENTS

Argumentos:
- (Opcional) Foco: security, outdated, licenses, all

Exemplo: `/bear-python:dependency-audit security` ou `/bear-python:dependency-audit all`

## Modo Plano

> O modo plano é ativado automaticamente quando o escopo abrange vários módulos ou exige uma investigação transversal.

## MISSÃO

### Etapa 1: Identificar a configuração

```bash
# Possíveis arquivos de dependências
ls -la requirements*.txt pyproject.toml setup.py Pipfile poetry.lock

# Listar as dependências instaladas
pip list --format=json
pip freeze
```

### Etapa 2: Auditoria de segurança

```bash
# Usar pip-audit (recomendado)
pip install pip-audit
pip-audit

# Ou safety (alternativa)
pip install safety
safety scan  # exige conta

# Ou com uv (experimental)
uv audit
```

```python
# Script de auditoria de segurança automatizada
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
    """Executa o pip-audit e interpreta os resultados."""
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
                    severity="UNKNOWN",  # pip-audit não informa a severidade
                    description=vuln.get("description", ""),
                    fixed_in=next(iter(vuln.get("fix_versions", [])), None),
                ))

    return vulnerabilities
```

### Etapa 3: Verificar as atualizações

```bash
# Pacotes desatualizados
pip list --outdated --format=json

# Com pip-tools
pip install pip-tools
pip-compile --upgrade --dry-run

# Com poetry
poetry show --outdated

# Com pipenv
pipenv update --dry-run
```

```python
# Script de verificação de atualizações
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
    """Obtém os pacotes desatualizados."""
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

### Etapa 4: Auditoria de licenças

```bash
# Instalar pip-licenses
pip install pip-licenses

# Listar as licenças
pip-licenses --format=markdown

# Filtrar as licenças problemáticas
pip-licenses --fail-on="GPL;AGPL"

# Exportação JSON
pip-licenses --format=json --output-file=licenses.json
```

```python
# Licenças a acompanhar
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

### Etapa 5: Análise das dependências transitivas

```bash
# Árvore de dependências
pip install pipdeptree
pipdeptree

# Formato JSON
pipdeptree --json

# Dependências invertidas (quem usa o quê)
pipdeptree --reverse --packages requests
```

### Etapa 6: Gerar o relatório

```
══════════════════════════════════════════════════════════════
📦 AUDITORIA DE DEPENDÊNCIAS PYTHON
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
🔒 VULNERABILIDADES DE SEGURANÇA
──────────────────────────────────────────────────────────────

| Pacote | Versão | CVE | Severidade | Corrigido em |
|---------|---------|-----|----------|--------------|
| requests | 2.25.0 | CVE-2023-32681 | ALTA | 2.31.0 |
| urllib3 | 1.26.5 | CVE-2023-45803 | MÉDIA | 1.26.18 |
| pillow | 9.0.0 | CVE-2023-44271 | CRÍTICA | 10.0.1 |

⚠️ AÇÕES NECESSÁRIAS:
1. `pip install 'requests>=2.31.0'` (prioridade ALTA)
2. `pip install 'urllib3>=1.26.18'` (prioridade MÉDIA)
3. `pip install 'pillow>=10.0.1'` (prioridade CRÍTICA)

──────────────────────────────────────────────────────────────
📈 PACOTES DESATUALIZADOS
──────────────────────────────────────────────────────────────

### Atualizações MAJOR (possíveis mudanças incompatíveis)
| Pacote | Atual | Mais recente | Changelog |
|---------|--------|---------|-----------|
| django | 3.2.23 | 5.0.1 | [Changelog](url) |
| pydantic | 1.10.13 | 2.5.3 | [Migration](url) |

### Atualizações MINOR (recomendadas)
| Pacote | Atual | Mais recente |
|---------|--------|---------|
| fastapi | 0.104.0 | 0.109.0 |
| sqlalchemy | 2.0.23 | 2.0.25 |

### Atualizações PATCH (segurança/correção)
| Pacote | Atual | Mais recente |
|---------|--------|---------|
| httpx | 0.26.0 | 0.26.1 |

──────────────────────────────────────────────────────────────
📜 LICENÇAS
──────────────────────────────────────────────────────────────

### Resumo
| Tipo | Quantidade | Pacotes |
|------|--------|----------|
| MIT | 45 | requests, fastapi, ... |
| Apache-2.0 | 12 | google-cloud-*, ... |
| BSD-3-Clause | 8 | numpy, pandas, ... |
| GPL-3.0 | 2 | ⚠️ package-x, package-y |
| UNKNOWN | 1 | ❓ private-package |

### ⚠️ Licenças copyleft detectadas
Essas licenças podem ter implicações legais:

| Pacote | Licença | Impacto |
|---------|---------|--------|
| package-x | GPL-3.0 | Código derivado deve ser GPL |
| package-y | AGPL-3.0 | Mesmo para SaaS |

**Recomendação**: Verificar a compatibilidade com a licença do projeto.

### ❓ Licenças não identificadas
| Pacote | Licença declarada |
|---------|------------------|
| private-package | UNKNOWN |

**Ação**: Verificar esses pacotes manualmente.

──────────────────────────────────────────────────────────────
🌳 ÁRVORE DE DEPENDÊNCIAS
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
📊 ESTATÍSTICAS
──────────────────────────────────────────────────────────────

| Métrica | Valor |
|----------|--------|
| Total de pacotes | 87 |
| Diretas | 23 |
| Transitivas | 64 |
| Vulnerabilidades | 3 |
| Desatualizados | 15 |
| Licenças corretas | 82 |
| Licenças a verificar | 5 |

──────────────────────────────────────────────────────────────
🔧 COMANDOS DE CORREÇÃO
──────────────────────────────────────────────────────────────

# Corrigir as vulnerabilidades críticas
pip install --upgrade 'requests>=2.31.0' 'urllib3>=1.26.18' 'pillow>=10.0.1'

# Aplicar os patches de segurança
pip install --upgrade httpx

# Gerar um requirements.txt atualizado
pip freeze > requirements.txt

# Ou com pip-tools
pip-compile --upgrade requirements.in

──────────────────────────────────────────────────────────────
🎯 PRIORIDADES
──────────────────────────────────────────────────────────────

1. [ ] CRÍTICO: Corrigir pillow (CVE-2023-44271)
2. [ ] ALTO: Corrigir requests (CVE-2023-32681)
3. [ ] MÉDIO: Corrigir urllib3 (CVE-2023-45803)
4. [ ] Verificar as licenças GPL (package-x, package-y)
5. [ ] Planejar a migração pydantic v1 → v2
```

### Etapa 7: Configuração de CI/CD

```yaml
# .github/workflows/dependency-audit.yml
name: Dependency Audit

on:
  schedule:
    - cron: '0 8 * * 1'  # Toda segunda-feira às 8h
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

### Configuração do pre-commit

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
