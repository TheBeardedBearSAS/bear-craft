---
description: Verificación de la cobertura de tipos en Python
argument-hint: [arguments]
---

# Verificación de la cobertura de tipos en Python

Eres un experto en Python. Debes verificar la cobertura de anotaciones de tipos del proyecto e identificar las funciones y métodos sin tipar.

## Arguments
$ARGUMENTS

Argumentos:
- (Opcional) Ruta a un módulo específico
- (Opcional) Umbral mínimo de cobertura (ej.: `80`)

Ejemplo: `/bear-python:type-coverage app/` o `/bear-python:type-coverage app/api/ 90`

## Modo Plan

> El modo plan se activa automáticamente cuando el alcance abarca varios módulos o requiere una investigación transversal.

## MISIÓN

### Paso 1: Configuración de mypy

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

# Exclusiones
exclude = [
    "tests/",
    "migrations/",
    "alembic/",
]

# Plugins
plugins = [
    "pydantic.mypy",
]

# Configuración por módulo
[[tool.mypy.overrides]]
module = "tests.*"
disallow_untyped_defs = false

[[tool.mypy.overrides]]
module = "alembic.*"
ignore_errors = true
```

### Paso 2: Lanzar el análisis

```bash
# Los informes --txt-report / --html-report requieren lxml
pip install "mypy[reports]"

# Mypy estándar
mypy app/

# Con informe de cobertura
mypy app/ --txt-report type-coverage/

# Informe HTML
mypy app/ --html-report type-coverage-html/

# Modo estricto progresivo
mypy app/ --strict --warn-return-any

# Ignorar los errores existentes (genera una línea base)
mypy app/ --strict 2>&1 | tee mypy-baseline.txt
```

### Paso 3: Script de análisis de cobertura

```python
# scripts/type_coverage.py
"""Analiza la cobertura de tipos del proyecto."""

import ast
import sys
from dataclasses import dataclass, field
from pathlib import Path
from typing import Generator


@dataclass
class FunctionInfo:
    """Información sobre una función."""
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
        total = self.params_total + 1  # +1 por el tipo de retorno
        typed = self.params_typed + (1 if self.has_return_type else 0)
        return (typed / total * 100) if total > 0 else 100.0


@dataclass
class ModuleStats:
    """Estadísticas de un módulo."""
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
    """Analizador de cobertura de tipos."""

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
        # Omitir métodos privados/mágicos salvo __init__
        if node.name.startswith('_') and node.name != '__init__':
            return

        # Contar los parámetros tipados
        params_total = 0
        params_typed = 0

        for arg in node.args.args:
            # Ignorar 'self' y 'cls'
            if arg.arg in ('self', 'cls'):
                continue
            params_total += 1
            if arg.annotation is not None:
                params_typed += 1

        # Verificar el tipo de retorno
        has_return_type = node.returns is not None

        # __init__ no necesita tipo de retorno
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
    """Analiza un archivo Python."""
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
    """Busca todos los archivos Python."""
    for path in directory.rglob('*.py'):
        # Ignorar algunas carpetas
        if any(part.startswith('.') or part in ('__pycache__', 'venv', '.venv', 'migrations', 'alembic')
               for part in path.parts):
            continue
        yield path


def print_report(all_stats: list[ModuleStats], min_coverage: float) -> None:
    """Muestra la cobertura por módulo y las funciones incompletas."""
    for stats in sorted(all_stats, key=lambda s: s.coverage_percent):
        print(f"{stats.path}: {stats.coverage_percent:.1f}% (seuil {min_coverage:.0f}%)")
        for func in stats.functions:
            if not func.fully_typed:
                print(f"  {func.line}: {func.name} ({func.coverage_percent:.0f}%)")


def main(target_path: str, min_coverage: float = 80.0) -> int:
    """Punto de entrada principal."""
    target = Path(target_path)

    if target.is_file():
        files = [target]
    else:
        files = list(find_python_files(target))

    all_stats: list[ModuleStats] = []
    for file_path in files:
        stats = analyze_file(file_path)
        all_stats.append(stats)

    # Mostrar el informe
    print_report(all_stats, min_coverage)

    # Calcular la cobertura global
    total_functions = sum(s.total_functions for s in all_stats)
    fully_typed = sum(s.fully_typed_functions for s in all_stats)
    global_coverage = (fully_typed / total_functions * 100) if total_functions > 0 else 100.0

    return 0 if global_coverage >= min_coverage else 1


if __name__ == '__main__':
    target = sys.argv[1] if len(sys.argv) > 1 else 'app/'
    threshold = float(sys.argv[2]) if len(sys.argv) > 2 else 80.0
    sys.exit(main(target, threshold))
```

### Paso 4: Patrones de tipado

```python
# Buenas prácticas de tipado

from collections.abc import Awaitable, Callable
from typing import Any, Literal, Protocol, Self, overload

# Alias de tipo (PEP 695). Optional[X] y Union[X, Y] se escriben X | None y X | Y
type UserId = str
type JSON = dict[str, Any]


# Genéricos (PEP 695, sin TypeVar; varianza inferida)
def first[T](items: list[T]) -> T | None:
    return items[0] if items else None


# Funciones
def process_items(items: list[str]) -> dict[str, int]:
    return {item: len(item) for item in items}

# Métodos async
async def fetch_data(url: str) -> dict[str, Any]:
    return {"url": url}

# Callable
Handler = Callable[[str, int], bool]
AsyncHandler = Callable[[str], Awaitable[dict[str, Any]]]

# Overload para distintos tipos de retorno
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

# Self para los métodos de clase
class Builder:
    def with_name(self, name: str) -> Self:
        self.name = name
        return self

# Literal para valores específicos
def set_status(status: Literal["pending", "active", "archived"]) -> None:
    ...
```

### Paso 5: Generar el informe

```
══════════════════════════════════════════════════════════════
📊 INFORME DE COBERTURA DE TIPOS
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
📈 RESUMEN GLOBAL
──────────────────────────────────────────────────────────────

| Métrica | Valor | Umbral | Estado |
|----------|--------|-------|--------|
| Cobertura global | 78.5% | 80% | ⚠️ |
| Funciones totales | 245 | - | - |
| Totalmente tipadas | 192 | - | - |
| Parcialmente tipadas | 38 | - | - |
| Sin tipar | 15 | - | - |

──────────────────────────────────────────────────────────────
📁 COBERTURA POR MÓDULO
──────────────────────────────────────────────────────────────

| Módulo | Funciones | Tipadas | Cobertura |
|--------|-----------|--------|------------|
| app/api/ | 45 | 45 | 100% ✅ |
| app/core/ | 32 | 30 | 93.8% ✅ |
| app/services/ | 58 | 52 | 89.7% ✅ |
| app/crud/ | 40 | 35 | 87.5% ✅ |
| app/models/ | 28 | 20 | 71.4% ⚠️ |
| app/utils/ | 42 | 10 | 23.8% ❌ |

──────────────────────────────────────────────────────────────
❌ FUNCIONES SIN TIPAR
──────────────────────────────────────────────────────────────

### app/utils/helpers.py

| Línea | Función | Falta |
|-------|----------|--------|
| 15 | `parse_date` | return type |
| 28 | `format_currency` | param: amount, return |
| 45 | `slugify` | return type |
| 67 | `calculate_hash` | param: data |

### app/models/base.py

| Línea | Función | Falta |
|-------|----------|--------|
| 23 | `to_dict` | return type |
| 45 | `from_dict` | param: data |

──────────────────────────────────────────────────────────────
⚠️ FUNCIONES PARCIALMENTE TIPADAS
──────────────────────────────────────────────────────────────

| Archivo | Línea | Función | Tipado | Total |
|---------|-------|----------|------|-------|
| app/services/payment.py | 34 | `process_payment` | 2/4 | 50% |
| app/services/email.py | 56 | `send_email` | 3/5 | 60% |
| app/crud/user.py | 78 | `search_users` | 4/6 | 67% |

──────────────────────────────────────────────────────────────
🔍 ERRORES DE MYPY
──────────────────────────────────────────────────────────────

Total: 23 errores

### Por tipo de error
| Código | Descripción | Apariciones |
|------|-------------|-------------|
| arg-type | Argumento de tipo incorrecto | 8 |
| return-value | Valor de retorno incorrecto | 6 |
| assignment | Asignación incompatible | 5 |
| attr-defined | Atributo no definido | 4 |

### Errores detallados
```
app/services/user.py:45: error: Argument "id" has incompatible type "str"; expected "int"  [arg-type]
app/crud/product.py:78: error: Incompatible return value type (got "None", expected "Product")  [return-value]
```

──────────────────────────────────────────────────────────────
🔧 CORRECCIONES SUGERIDAS
──────────────────────────────────────────────────────────────

### app/utils/helpers.py:15

```python
# Antes
def parse_date(date_str):
    ...

# Después
def parse_date(date_str: str) -> datetime | None:
    ...
```

### app/utils/helpers.py:28

```python
# Antes
def format_currency(amount, currency="EUR"):
    ...

# Después
def format_currency(
    amount: Decimal | float,
    currency: str = "EUR",
) -> str:
    ...
```

──────────────────────────────────────────────────────────────
📋 COMANDOS
──────────────────────────────────────────────────────────────

# Lanzar mypy
mypy app/ --strict

# Generar el informe HTML
mypy app/ --html-report coverage-html/

# Verificar un módulo específico
mypy app/utils/ --strict

# Ignorar temporalmente (usar con moderación)
mypy app/ --ignore-missing-imports

──────────────────────────────────────────────────────────────
🎯 PRIORIDADES
──────────────────────────────────────────────────────────────

1. [ ] Tipar app/utils/ (23.8% → 80%+)
2. [ ] Completar app/models/ (71.4% → 90%+)
3. [ ] Corregir los 23 errores de mypy
4. [ ] Añadir el plugin de mypy para SQLAlchemy
5. [ ] Configurar el hook pre-commit de mypy
```

### Paso 6: Configuración de CI/CD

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
