---
description: Prüfung der Typabdeckung in Python
argument-hint: [arguments]
---

# Prüfung der Typabdeckung in Python

Du bist ein Python-Experte. Du prüfst die Abdeckung der Typannotationen im Projekt und ermittelst untypisierte Funktionen und Methoden.

## Arguments
$ARGUMENTS

Argumente:
- (Optional) Pfad zu einem bestimmten Modul
- (Optional) Mindestschwelle der Abdeckung (z. B. `80`)

Beispiel: `/bear-python:type-coverage app/` oder `/bear-python:type-coverage app/api/ 90`

## Plan-Modus

> Der Plan-Modus wird automatisch aktiviert, wenn der Umfang mehrere Module umfasst oder eine übergreifende Untersuchung erfordert.

## AUFTRAG

### Schritt 1: mypy-Konfiguration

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

# Ausschlüsse
exclude = [
    "tests/",
    "migrations/",
    "alembic/",
]

# Plugins
plugins = [
    "pydantic.mypy",
]

# Konfiguration pro Modul
[[tool.mypy.overrides]]
module = "tests.*"
disallow_untyped_defs = false

[[tool.mypy.overrides]]
module = "alembic.*"
ignore_errors = true
```

### Schritt 2: Analyse starten

```bash
# Die Berichte --txt-report / --html-report benötigen lxml
pip install "mypy[reports]"

# Standard-mypy
mypy app/

# Mit Abdeckungsbericht
mypy app/ --txt-report type-coverage/

# HTML-Bericht
mypy app/ --html-report type-coverage-html/

# Schrittweiser Strict-Modus
mypy app/ --strict --warn-return-any

# Bestehende Fehler ignorieren (erzeugt eine Baseline)
mypy app/ --strict 2>&1 | tee mypy-baseline.txt
```

### Schritt 3: Skript zur Analyse der Abdeckung

```python
# scripts/type_coverage.py
"""Analysiert die Typabdeckung des Projekts."""

import ast
import sys
from dataclasses import dataclass, field
from pathlib import Path
from typing import Generator


@dataclass
class FunctionInfo:
    """Informationen zu einer Funktion."""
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
        total = self.params_total + 1  # +1 für den Rückgabetyp
        typed = self.params_typed + (1 if self.has_return_type else 0)
        return (typed / total * 100) if total > 0 else 100.0


@dataclass
class ModuleStats:
    """Statistiken eines Moduls."""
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
    """Analyse der Typabdeckung."""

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
        # Private/magische Methoden überspringen, außer __init__
        if node.name.startswith('_') and node.name != '__init__':
            return

        # Typisierte Parameter zählen
        params_total = 0
        params_typed = 0

        for arg in node.args.args:
            # 'self' und 'cls' ignorieren
            if arg.arg in ('self', 'cls'):
                continue
            params_total += 1
            if arg.annotation is not None:
                params_typed += 1

        # Rückgabetyp prüfen
        has_return_type = node.returns is not None

        # __init__ braucht keinen Rückgabetyp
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
    """Analysiert eine Python-Datei."""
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
    """Findet alle Python-Dateien."""
    for path in directory.rglob('*.py'):
        # Bestimmte Ordner ignorieren
        if any(part.startswith('.') or part in ('__pycache__', 'venv', '.venv', 'migrations', 'alembic')
               for part in path.parts):
            continue
        yield path


def print_report(all_stats: list[ModuleStats], min_coverage: float) -> None:
    """Gibt die Abdeckung pro Modul und die unvollständigen Funktionen aus."""
    for stats in sorted(all_stats, key=lambda s: s.coverage_percent):
        print(f"{stats.path}: {stats.coverage_percent:.1f}% (seuil {min_coverage:.0f}%)")
        for func in stats.functions:
            if not func.fully_typed:
                print(f"  {func.line}: {func.name} ({func.coverage_percent:.0f}%)")


def main(target_path: str, min_coverage: float = 80.0) -> int:
    """Haupteinstiegspunkt."""
    target = Path(target_path)

    if target.is_file():
        files = [target]
    else:
        files = list(find_python_files(target))

    all_stats: list[ModuleStats] = []
    for file_path in files:
        stats = analyze_file(file_path)
        all_stats.append(stats)

    # Bericht ausgeben
    print_report(all_stats, min_coverage)

    # Gesamtabdeckung berechnen
    total_functions = sum(s.total_functions for s in all_stats)
    fully_typed = sum(s.fully_typed_functions for s in all_stats)
    global_coverage = (fully_typed / total_functions * 100) if total_functions > 0 else 100.0

    return 0 if global_coverage >= min_coverage else 1


if __name__ == '__main__':
    target = sys.argv[1] if len(sys.argv) > 1 else 'app/'
    threshold = float(sys.argv[2]) if len(sys.argv) > 2 else 80.0
    sys.exit(main(target, threshold))
```

### Schritt 4: Typisierungsmuster

```python
# Best Practices der Typisierung

from collections.abc import Awaitable, Callable
from typing import Any, Literal, Protocol, Self, overload

# Typaliase (PEP 695). Optional[X] und Union[X, Y] schreibt man X | None und X | Y
type UserId = str
type JSON = dict[str, Any]


# Generics (PEP 695, ohne TypeVar; Varianz wird abgeleitet)
def first[T](items: list[T]) -> T | None:
    return items[0] if items else None


# Funktionen
def process_items(items: list[str]) -> dict[str, int]:
    return {item: len(item) for item in items}

# Async-Methoden
async def fetch_data(url: str) -> dict[str, Any]:
    return {"url": url}

# Callable
Handler = Callable[[str, int], bool]
AsyncHandler = Callable[[str], Awaitable[dict[str, Any]]]

# Overload für unterschiedliche Rückgabetypen
@overload
def get_item(id: int) -> Item: ...
@overload
def get_item(id: str) -> Item | None: ...
def get_item(id: int | str) -> Item | None:
    return None

# Protocol für Duck Typing
class Closeable(Protocol):
    def close(self) -> None: ...

def process_resource(resource: Closeable) -> None:
    try:
        ...
    finally:
        resource.close()

# Self für Klassenmethoden
class Builder:
    def with_name(self, name: str) -> Self:
        self.name = name
        return self

# Literal für bestimmte Werte
def set_status(status: Literal["pending", "active", "archived"]) -> None:
    ...
```

### Schritt 5: Bericht erzeugen

```
══════════════════════════════════════════════════════════════
📊 BERICHT TYPABDECKUNG
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
📈 GESAMTÜBERSICHT
──────────────────────────────────────────────────────────────

| Kennzahl | Wert | Schwelle | Status |
|----------|--------|-------|--------|
| Gesamtabdeckung | 78.5% | 80% | ⚠️ |
| Funktionen gesamt | 245 | - | - |
| Vollständig typisiert | 192 | - | - |
| Teilweise typisiert | 38 | - | - |
| Untypisiert | 15 | - | - |

──────────────────────────────────────────────────────────────
📁 ABDECKUNG PRO MODUL
──────────────────────────────────────────────────────────────

| Modul | Funktionen | Typisiert | Abdeckung |
|--------|-----------|--------|------------|
| app/api/ | 45 | 45 | 100% ✅ |
| app/core/ | 32 | 30 | 93.8% ✅ |
| app/services/ | 58 | 52 | 89.7% ✅ |
| app/crud/ | 40 | 35 | 87.5% ✅ |
| app/models/ | 28 | 20 | 71.4% ⚠️ |
| app/utils/ | 42 | 10 | 23.8% ❌ |

──────────────────────────────────────────────────────────────
❌ UNTYPISIERTE FUNKTIONEN
──────────────────────────────────────────────────────────────

### app/utils/helpers.py

| Zeile | Funktion | Fehlt |
|-------|----------|--------|
| 15 | `parse_date` | return type |
| 28 | `format_currency` | param: amount, return |
| 45 | `slugify` | return type |
| 67 | `calculate_hash` | param: data |

### app/models/base.py

| Zeile | Funktion | Fehlt |
|-------|----------|--------|
| 23 | `to_dict` | return type |
| 45 | `from_dict` | param: data |

──────────────────────────────────────────────────────────────
⚠️ TEILWEISE TYPISIERTE FUNKTIONEN
──────────────────────────────────────────────────────────────

| Datei | Zeile | Funktion | Typisiert | Gesamt |
|---------|-------|----------|------|-------|
| app/services/payment.py | 34 | `process_payment` | 2/4 | 50% |
| app/services/email.py | 56 | `send_email` | 3/5 | 60% |
| app/crud/user.py | 78 | `search_users` | 4/6 | 67% |

──────────────────────────────────────────────────────────────
🔍 MYPY-FEHLER
──────────────────────────────────────────────────────────────

Gesamt: 23 Fehler

### Nach Fehlertyp
| Code | Beschreibung | Vorkommen |
|------|-------------|-------------|
| arg-type | Argument mit falschem Typ | 8 |
| return-value | Falscher Rückgabewert | 6 |
| assignment | Inkompatible Zuweisung | 5 |
| attr-defined | Attribut nicht definiert | 4 |

### Fehler im Detail
```
app/services/user.py:45: error: Argument "id" has incompatible type "str"; expected "int"  [arg-type]
app/crud/product.py:78: error: Incompatible return value type (got "None", expected "Product")  [return-value]
```

──────────────────────────────────────────────────────────────
🔧 VORGESCHLAGENE KORREKTUREN
──────────────────────────────────────────────────────────────

### app/utils/helpers.py:15

```python
# Vorher
def parse_date(date_str):
    ...

# Nachher
def parse_date(date_str: str) -> datetime | None:
    ...
```

### app/utils/helpers.py:28

```python
# Vorher
def format_currency(amount, currency="EUR"):
    ...

# Nachher
def format_currency(
    amount: Decimal | float,
    currency: str = "EUR",
) -> str:
    ...
```

──────────────────────────────────────────────────────────────
📋 BEFEHLE
──────────────────────────────────────────────────────────────

# mypy ausführen
mypy app/ --strict

# HTML-Bericht erzeugen
mypy app/ --html-report coverage-html/

# Ein bestimmtes Modul prüfen
mypy app/utils/ --strict

# Vorübergehend ignorieren (sparsam verwenden)
mypy app/ --ignore-missing-imports

──────────────────────────────────────────────────────────────
🎯 PRIORITÄTEN
──────────────────────────────────────────────────────────────

1. [ ] app/utils/ typisieren (23.8% → 80%+)
2. [ ] app/models/ vervollständigen (71.4% → 90%+)
3. [ ] Die 23 mypy-Fehler beheben
4. [ ] Das mypy-Plugin für SQLAlchemy ergänzen
5. [ ] Den mypy-Pre-commit-Hook einrichten
```

### Schritt 6: CI/CD-Konfiguration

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
