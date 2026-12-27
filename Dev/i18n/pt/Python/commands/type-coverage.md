---
description: Verificação da cobertura de tipos em Python
argument-hint: [arguments]
---

# Verificação da cobertura de tipos em Python

Você é um especialista em Python. Deve verificar a cobertura de anotações de tipo do projeto e identificar funções e métodos sem tipagem.

## Arguments
$ARGUMENTS

Argumentos:
- (Opcional) Caminho para um módulo específico
- (Opcional) Limite mínimo de cobertura (ex.: `80`)

Exemplo: `/bear-python:type-coverage app/` ou `/bear-python:type-coverage app/api/ 90`

## Modo Plano

> O modo plano é ativado automaticamente quando o escopo abrange vários módulos ou exige uma investigação transversal.

## MISSÃO

### Etapa 1: Configuração do mypy

```toml
# pyproject.toml
[tool.mypy]
python_version = "3.14"
strict = true
warn_return_any = true
warn_unused_configs = true
disallow_untyped_defs = true
disallow_incomplete_defs = true
check_untyped_defs = true
disallow_untyped_decorators = true
no_implicit_optional = true
warn_redundant_casts = true
warn_unused_ignores = true
warn_no_return = true
warn_unreachable = true
show_error_codes = true
show_column_numbers = true

# Exclusões
exclude = [
    "tests/",
    "migrations/",
    "alembic/",
]

# Plugins
plugins = [
    "pydantic.mypy",
]

# Configuração por módulo
[[tool.mypy.overrides]]
module = "tests.*"
disallow_untyped_defs = false

[[tool.mypy.overrides]]
module = "alembic.*"
ignore_errors = true
```

### Etapa 2: Executar a análise

```bash
# Os relatórios --txt-report / --html-report exigem lxml
pip install "mypy[reports]"

# Mypy padrão
mypy app/

# Com relatório de cobertura
mypy app/ --txt-report type-coverage/

# Relatório HTML
mypy app/ --html-report type-coverage-html/

# Modo estrito progressivo
mypy app/ --strict --warn-return-any

# Ignorar os erros existentes (gera uma linha de base)
mypy app/ --strict 2>&1 | tee mypy-baseline.txt
```

### Etapa 3: Script de análise de cobertura

```python
# scripts/type_coverage.py
"""Analisa a cobertura de tipos do projeto."""

import ast
import sys
from dataclasses import dataclass, field
from pathlib import Path
from typing import Generator


@dataclass
class FunctionInfo:
    """Informações sobre uma função."""
    name: str
    file: str
    line: int
    has_return_type: bool
    params_typed: int
    params_total: int
    is_method: bool = False
    class_name: str | None = None

    @property
    def fully_typed(self) -> bool:
        return self.has_return_type and self.params_typed == self.params_total

    @property
    def coverage_percent(self) -> float:
        total = self.params_total + 1  # +1 pelo tipo de retorno
        typed = self.params_typed + (1 if self.has_return_type else 0)
        return (typed / total * 100) if total > 0 else 100.0


@dataclass
class ModuleStats:
    """Estatísticas de um módulo."""
    path: str
    functions: list[FunctionInfo] = field(default_factory=list)

    @property
    def total_functions(self) -> int:
        return len(self.functions)

    @property
    def fully_typed_functions(self) -> int:
        return sum(1 for f in self.functions if f.fully_typed)

    @property
    def coverage_percent(self) -> float:
        if not self.functions:
            return 100.0
        return self.fully_typed_functions / self.total_functions * 100


class TypeCoverageAnalyzer(ast.NodeVisitor):
    """Analisador de cobertura de tipos."""

    def __init__(self, file_path: str):
        self.file_path = file_path
        self.functions: list[FunctionInfo] = []
        self._current_class: str | None = None

    def visit_ClassDef(self, node: ast.ClassDef) -> None:
        self._current_class = node.name
        self.generic_visit(node)
        self._current_class = None

    def visit_FunctionDef(self, node: ast.FunctionDef) -> None:
        self._analyze_function(node)
        self.generic_visit(node)

    def visit_AsyncFunctionDef(self, node: ast.AsyncFunctionDef) -> None:
        self._analyze_function(node)
        self.generic_visit(node)

    def _analyze_function(self, node: ast.FunctionDef | ast.AsyncFunctionDef) -> None:
        # Ignorar métodos privados/mágicos, exceto __init__
        if node.name.startswith('_') and node.name != '__init__':
            return

        # Contar os parâmetros tipados
        params_total = 0
        params_typed = 0

        for arg in node.args.args:
            # Ignorar 'self' e 'cls'
            if arg.arg in ('self', 'cls'):
                continue
            params_total += 1
            if arg.annotation is not None:
                params_typed += 1

        # Verificar o tipo de retorno
        has_return_type = node.returns is not None

        # __init__ não precisa de tipo de retorno
        if node.name == '__init__':
            has_return_type = True

        self.functions.append(FunctionInfo(
            name=node.name,
            file=self.file_path,
            line=node.lineno,
            has_return_type=has_return_type,
            params_typed=params_typed,
            params_total=params_total,
            is_method=self._current_class is not None,
            class_name=self._current_class,
        ))


def analyze_file(file_path: Path) -> ModuleStats:
    """Analisa um arquivo Python."""
    with open(file_path, 'r', encoding='utf-8') as f:
        source = f.read()

    try:
        tree = ast.parse(source)
    except SyntaxError:
        return ModuleStats(path=str(file_path))

    analyzer = TypeCoverageAnalyzer(str(file_path))
    analyzer.visit(tree)

    return ModuleStats(
        path=str(file_path),
        functions=analyzer.functions,
    )


def find_python_files(directory: Path) -> Generator[Path, None, None]:
    """Encontra todos os arquivos Python."""
    for path in directory.rglob('*.py'):
        # Ignorar algumas pastas
        if any(part.startswith('.') or part in ('__pycache__', 'venv', '.venv', 'migrations', 'alembic')
               for part in path.parts):
            continue
        yield path


def print_report(all_stats: list[ModuleStats], min_coverage: float) -> None:
    """Exibe a cobertura por módulo e as funções incompletas."""
    for stats in sorted(all_stats, key=lambda s: s.coverage_percent):
        print(f"{stats.path}: {stats.coverage_percent:.1f}% (seuil {min_coverage:.0f}%)")
        for func in stats.functions:
            if not func.fully_typed:
                print(f"  {func.line}: {func.name} ({func.coverage_percent:.0f}%)")


def main(target_path: str, min_coverage: float = 80.0) -> int:
    """Ponto de entrada principal."""
    target = Path(target_path)

    if target.is_file():
        files = [target]
    else:
        files = list(find_python_files(target))

    all_stats: list[ModuleStats] = []
    for file_path in files:
        stats = analyze_file(file_path)
        all_stats.append(stats)

    # Exibir o relatório
    print_report(all_stats, min_coverage)

    # Calcular a cobertura global
    total_functions = sum(s.total_functions for s in all_stats)
    fully_typed = sum(s.fully_typed_functions for s in all_stats)
    global_coverage = (fully_typed / total_functions * 100) if total_functions > 0 else 100.0

    return 0 if global_coverage >= min_coverage else 1


if __name__ == '__main__':
    target = sys.argv[1] if len(sys.argv) > 1 else 'app/'
    threshold = float(sys.argv[2]) if len(sys.argv) > 2 else 80.0
    sys.exit(main(target, threshold))
```

### Etapa 4: Padrões de tipagem

```python
# Boas práticas de tipagem

from collections.abc import Awaitable, Callable
from typing import Any, Literal, Protocol, Self, overload

# Aliases de tipo (PEP 695). Optional[X] e Union[X, Y] se escrevem X | None e X | Y
type UserId = str
type JSON = dict[str, Any]


# Genéricos (PEP 695, sem TypeVar; variância inferida)
def first[T](items: list[T]) -> T | None:
    return items[0] if items else None


# Funções
def process_items(items: list[str]) -> dict[str, int]:
    return {item: len(item) for item in items}

# Métodos async
async def fetch_data(url: str) -> dict[str, Any]:
    return {"url": url}

# Callable
Handler = Callable[[str, int], bool]
AsyncHandler = Callable[[str], Awaitable[dict[str, Any]]]

# Overload para diferentes tipos de retorno
@overload
def get_item(id: int) -> Item: ...
@overload
def get_item(id: str) -> Item | None: ...
def get_item(id: int | str) -> Item | None:
    return None

# Protocol para duck typing
class Closeable(Protocol):
    def close(self) -> None: ...

def process_resource(resource: Closeable) -> None:
    try:
        ...
    finally:
        resource.close()

# Self para métodos de classe
class Builder:
    def with_name(self, name: str) -> Self:
        self.name = name
        return self

# Literal para valores específicos
def set_status(status: Literal["pending", "active", "archived"]) -> None:
    ...
```

### Etapa 5: Gerar o relatório

```
══════════════════════════════════════════════════════════════
📊 RELATÓRIO DE COBERTURA DE TIPOS
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
📈 RESUMO GLOBAL
──────────────────────────────────────────────────────────────

| Métrica | Valor | Limite | Status |
|----------|--------|-------|--------|
| Cobertura global | 78.5% | 80% | ⚠️ |
| Total de funções | 245 | - | - |
| Totalmente tipadas | 192 | - | - |
| Parcialmente tipadas | 38 | - | - |
| Sem tipagem | 15 | - | - |

──────────────────────────────────────────────────────────────
📁 COBERTURA POR MÓDULO
──────────────────────────────────────────────────────────────

| Módulo | Funções | Tipadas | Cobertura |
|--------|-----------|--------|------------|
| app/api/ | 45 | 45 | 100% ✅ |
| app/core/ | 32 | 30 | 93.8% ✅ |
| app/services/ | 58 | 52 | 89.7% ✅ |
| app/crud/ | 40 | 35 | 87.5% ✅ |
| app/models/ | 28 | 20 | 71.4% ⚠️ |
| app/utils/ | 42 | 10 | 23.8% ❌ |

──────────────────────────────────────────────────────────────
❌ FUNÇÕES SEM TIPAGEM
──────────────────────────────────────────────────────────────

### app/utils/helpers.py

| Linha | Função | Falta |
|-------|----------|--------|
| 15 | `parse_date` | return type |
| 28 | `format_currency` | param: amount, return |
| 45 | `slugify` | return type |
| 67 | `calculate_hash` | param: data |

### app/models/base.py

| Linha | Função | Falta |
|-------|----------|--------|
| 23 | `to_dict` | return type |
| 45 | `from_dict` | param: data |

──────────────────────────────────────────────────────────────
⚠️ FUNÇÕES PARCIALMENTE TIPADAS
──────────────────────────────────────────────────────────────

| Arquivo | Linha | Função | Tipado | Total |
|---------|-------|----------|------|-------|
| app/services/payment.py | 34 | `process_payment` | 2/4 | 50% |
| app/services/email.py | 56 | `send_email` | 3/5 | 60% |
| app/crud/user.py | 78 | `search_users` | 4/6 | 67% |

──────────────────────────────────────────────────────────────
🔍 ERROS DO MYPY
──────────────────────────────────────────────────────────────

Total: 23 erros

### Por tipo de erro
| Código | Descrição | Ocorrências |
|------|-------------|-------------|
| arg-type | Argumento de tipo incorreto | 8 |
| return-value | Valor de retorno incorreto | 6 |
| assignment | Atribuição incompatível | 5 |
| attr-defined | Atributo não definido | 4 |

### Erros detalhados
```
app/services/user.py:45: error: Argument "id" has incompatible type "str"; expected "int"  [arg-type]
app/crud/product.py:78: error: Incompatible return value type (got "None", expected "Product")  [return-value]
```

──────────────────────────────────────────────────────────────
🔧 CORREÇÕES SUGERIDAS
──────────────────────────────────────────────────────────────

### app/utils/helpers.py:15

```python
# Antes
def parse_date(date_str):
    ...

# Depois
def parse_date(date_str: str) -> datetime | None:
    ...
```

### app/utils/helpers.py:28

```python
# Antes
def format_currency(amount, currency="EUR"):
    ...

# Depois
def format_currency(
    amount: Decimal | float,
    currency: str = "EUR",
) -> str:
    ...
```

──────────────────────────────────────────────────────────────
📋 COMANDOS
──────────────────────────────────────────────────────────────

# Executar o mypy
mypy app/ --strict

# Gerar o relatório HTML
mypy app/ --html-report coverage-html/

# Verificar um módulo específico
mypy app/utils/ --strict

# Ignorar temporariamente (usar com moderação)
mypy app/ --ignore-missing-imports

──────────────────────────────────────────────────────────────
🎯 PRIORIDADES
──────────────────────────────────────────────────────────────

1. [ ] Tipar app/utils/ (23.8% → 80%+)
2. [ ] Completar app/models/ (71.4% → 90%+)
3. [ ] Corrigir os 23 erros do mypy
4. [ ] Adicionar o plugin do mypy para SQLAlchemy
5. [ ] Configurar o hook pre-commit do mypy
```

### Etapa 6: Configuração de CI/CD

```yaml
# .github/workflows/type-check.yml
name: Type Check

on: [push, pull_request]

jobs:
  mypy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7

      - name: Set up Python
        uses: actions/setup-python@v7
        with:
          python-version: '3.14'

      - name: Install dependencies
        run: |
          pip install "mypy[reports]"
          pip install -r requirements.txt

      - name: Run mypy
        run: mypy app/ --strict --html-report type-coverage-html/

      - name: Upload coverage report
        uses: actions/upload-artifact@v7
        with:
          name: type-coverage
          path: type-coverage-html/
```
