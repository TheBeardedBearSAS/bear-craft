---
description: Prüfung der Async-Muster in Python
argument-hint: [arguments]
---

# Prüfung der Async-Muster in Python

Du bist ein Experte für Python asyncio. Du prüfst die korrekte Verwendung der async/await-Muster und erkennst Anti-Patterns und Nebenläufigkeitsprobleme.

## Arguments
$ARGUMENTS

Argumente:
- (Optional) Pfad zu einem bestimmten Modul

Beispiel: `/bear-python:async-check app/services/`

## Plan-Modus

> Der Plan-Modus wird automatisch aktiviert, wenn der Umfang mehrere Module umfasst oder eine übergreifende Untersuchung erfordert.

## AUFTRAG

### Schritt 1: Den Async-Code analysieren

```bash
# Async-Funktionen suchen
grep -rn "async def" app/ --include="*.py"

# await-Verwendungen suchen
grep -rn "await " app/ --include="*.py"

# asyncio.run suchen (mögliches Problem)
grep -rn "asyncio.run" app/ --include="*.py"

# .result() auf Futures suchen (blockierend)
grep -rn "\.result()" app/ --include="*.py"
```

### Schritt 2: Häufige Anti-Patterns

#### 1. Blockieren in async

```python
# ❌ SCHLECHT - Blockiert die Event Loop
async def get_data():
    response = requests.get("https://api.example.com")  # BLOCKING!
    return response.json()

# ✅ GUT - Nicht blockierend
async def get_data():
    async with httpx.AsyncClient() as client:
        response = await client.get("https://api.example.com")
        return response.json()
```

#### 2. Synchrones Sleep in async

```python
# ❌ SCHLECHT - Blockiert die Event Loop
async def slow_task():
    time.sleep(5)  # BLOCKING!
    return "done"

# ✅ GUT - Nicht blockierend
async def slow_task():
    await asyncio.sleep(5)
    return "done"
```

#### 3. Await in einer Schleife (N+1)

```python
# ❌ SCHLECHT - Sequenziell, langsam
async def fetch_all_users(user_ids: list[int]) -> list[User]:
    users = []
    for user_id in user_ids:
        user = await fetch_user(user_id)  # N sequenzielle Anfragen
        users.append(user)
    return users

# ✅ GUT - Nebenläufig
async def fetch_all_users(user_ids: list[int]) -> list[User]:
    tasks = [fetch_user(user_id) for user_id in user_ids]
    users = await asyncio.gather(*tasks)
    return list(users)

# ✅ NOCH BESSER - Mit Begrenzung der Nebenläufigkeit
async def fetch_all_users(user_ids: list[int], max_concurrent: int = 10) -> list[User]:
    semaphore = asyncio.Semaphore(max_concurrent)

    async def fetch_with_limit(user_id: int) -> User:
        async with semaphore:
            return await fetch_user(user_id)

    tasks = [fetch_with_limit(user_id) for user_id in user_ids]
    users = await asyncio.gather(*tasks)
    return list(users)
```

#### 4. await vergessen

```python
# ❌ SCHLECHT - Coroutine wird nie ausgeführt
async def process():
    fetch_data()  # RuntimeWarning: coroutine was never awaited
    do_something()

# ✅ GUT
async def process():
    await fetch_data()
    do_something()
```

#### 5. Verschachteltes asyncio.run()

```python
# ❌ SCHLECHT - Fehler "cannot be called from a running event loop"
async def outer():
    result = asyncio.run(inner())  # FEHLER!
    return result

# ✅ GUT
async def outer():
    result = await inner()
    return result
```

#### 6. Keine Fehlerbehandlung bei gather()

```python
# ❌ SCHLECHT - Ein Fehler lässt alles scheitern
async def fetch_all():
    results = await asyncio.gather(
        fetch_a(),
        fetch_b(),
        fetch_c(),
    )
    return results

# ✅ GUT - Fehler einzeln behandeln
async def fetch_all():
    results = await asyncio.gather(
        fetch_a(),
        fetch_b(),
        fetch_c(),
        return_exceptions=True,
    )

    # Fehler filtern
    successes = [r for r in results if not isinstance(r, Exception)]
    errors = [r for r in results if isinstance(r, Exception)]

    if errors:
        logger.warning(f"Some requests failed: {errors}")

    return successes
```

#### 7. Task ohne Referenz (misslungenes Fire and Forget)

```python
# ❌ SCHLECHT - Die Task kann vom Garbage Collector entfernt werden
async def handler():
    asyncio.create_task(background_job())  # Kann verschwinden!
    return "ok"

# ✅ GUT - Eine Referenz behalten
background_tasks: set[asyncio.Task] = set()

async def handler():
    task = asyncio.create_task(background_job())
    background_tasks.add(task)
    task.add_done_callback(background_tasks.discard)
    return "ok"
```

### Schritt 3: Empfohlene Muster

#### asyncio: TaskGroup und Abkündigungen

Bevorzuge `asyncio.TaskGroup` (3.11+) gegenüber `asyncio.gather()`, wenn der Fehler einer Task die anderen abbrechen soll; Fehler kommen als `ExceptionGroup` an. Python 3.15 ergänzt `TaskGroup.cancel()`, um eine Gruppe vorzeitig zu beenden.

```python
import asyncio


async def fetch(i: int) -> int:
    await asyncio.sleep(0)
    return i


async def fetch_all(ids: list[int]) -> list[int]:
    async with asyncio.TaskGroup() as tg:
        tasks = [tg.create_task(fetch(i)) for i in ids]
    return [task.result() for task in tasks]
```

Seit 3.14 veraltet, Entfernung in 3.16: `asyncio.iscoroutinefunction()` (stattdessen `inspect.iscoroutinefunction()`) und das System der Loop-Policies, darunter `get_event_loop_policy()` / `set_event_loop_policy()` (stattdessen `asyncio.run(main(), loop_factory=...)` oder `asyncio.Runner`). Seit 3.14 löst `asyncio.get_event_loop()` ohne aktuelle Loop einen `RuntimeError` aus. Quelle: https://docs.python.org/3.15/deprecations/pending-removal-in-3.16.html

#### Asynchroner Context Manager

```python
class AsyncDatabaseConnection:
    async def __aenter__(self) -> Self:
        self.conn = await asyncpg.connect(...)
        return self

    async def __aexit__(
        self,
        exc_type: type[BaseException] | None,
        exc_val: BaseException | None,
        exc_tb: TracebackType | None,
    ) -> None:
        await self.conn.close()

# Verwendung
async with AsyncDatabaseConnection() as db:
    result = await db.conn.fetch("SELECT * FROM users")
```

#### Asynchroner Iterator

```python
class AsyncDataFetcher:
    def __init__(self, urls: list[str]):
        self.urls = urls
        self.index = 0

    def __aiter__(self) -> Self:
        return self

    async def __anext__(self) -> dict:
        if self.index >= len(self.urls):
            raise StopAsyncIteration

        url = self.urls[self.index]
        self.index += 1

        async with httpx.AsyncClient() as client:
            response = await client.get(url)
            return response.json()

# Verwendung
async for data in AsyncDataFetcher(urls):
    process(data)
```

#### Timeout

```python
async def fetch_with_timeout(url: str, timeout: float = 30.0) -> dict:
    try:
        async with asyncio.timeout(timeout):
            async with httpx.AsyncClient() as client:
                response = await client.get(url)
                return response.json()
    except TimeoutError:
        logger.error(f"Timeout fetching {url}")
        raise
```

#### Retry mit exponentiellem Backoff

```python
async def fetch_with_retry(
    url: str,
    max_retries: int = 3,
    base_delay: float = 1.0,
) -> dict:
    last_exception: Exception | None = None

    for attempt in range(max_retries):
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(url)
                response.raise_for_status()
                return response.json()
        except httpx.HTTPError as e:
            last_exception = e
            if attempt < max_retries - 1:
                delay = base_delay * (2 ** attempt)  # 1, 2, 4, 8...
                await asyncio.sleep(delay)

    raise last_exception
```

### Schritt 4: Analyseskript

```python
# scripts/async_analyzer.py
"""Analysiert die Async-Muster im Code."""

import ast
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Generator


@dataclass
class AsyncIssue:
    file: str
    line: int
    severity: str  # error, warning, info
    code: str
    message: str


class AsyncAnalyzer(ast.NodeVisitor):
    """Analyse von Async-Code."""

    BLOCKING_CALLS = {
        'time.sleep',
        'requests.get',
        'requests.post',
        'requests.put',
        'requests.delete',
        'requests.patch',
        'open',
        'subprocess.run',
        'subprocess.call',
    }

    def __init__(self, file_path: str):
        self.file_path = file_path
        self.issues: list[AsyncIssue] = []
        self._in_async_function = False

    def visit_AsyncFunctionDef(self, node: ast.AsyncFunctionDef) -> None:
        self._in_async_function = True
        self.generic_visit(node)
        self._in_async_function = False

    def visit_Call(self, node: ast.Call) -> None:
        if self._in_async_function:
            # Blockierende Aufrufe prüfen
            call_name = self._get_call_name(node)
            if call_name in self.BLOCKING_CALLS:
                self.issues.append(AsyncIssue(
                    file=self.file_path,
                    line=node.lineno,
                    severity="error",
                    code="ASYNC001",
                    message=f"Blocking call '{call_name}' in async function",
                ))

            # asyncio.run innerhalb von async prüfen
            if call_name == 'asyncio.run':
                self.issues.append(AsyncIssue(
                    file=self.file_path,
                    line=node.lineno,
                    severity="error",
                    code="ASYNC002",
                    message="asyncio.run() cannot be called from async context",
                ))

        self.generic_visit(node)

    def visit_For(self, node: ast.For) -> None:
        if self._in_async_function:
            # await innerhalb einer for-Schleife prüfen
            for child in ast.walk(node):
                if isinstance(child, ast.Await):
                    self.issues.append(AsyncIssue(
                        file=self.file_path,
                        line=node.lineno,
                        severity="warning",
                        code="ASYNC003",
                        message="Sequential await in loop - consider asyncio.TaskGroup or gather()",
                    ))
                    break

        self.generic_visit(node)

    def _get_call_name(self, node: ast.Call) -> str:
        if isinstance(node.func, ast.Name):
            return node.func.id
        elif isinstance(node.func, ast.Attribute):
            parts = []
            current = node.func
            while isinstance(current, ast.Attribute):
                parts.append(current.attr)
                current = current.value
            if isinstance(current, ast.Name):
                parts.append(current.id)
            return '.'.join(reversed(parts))
        return ""


def analyze_file(file_path: Path) -> list[AsyncIssue]:
    """Analysiert eine Datei."""
    with open(file_path, 'r', encoding='utf-8') as f:
        source = f.read()

    try:
        tree = ast.parse(source)
    except SyntaxError:
        return []

    analyzer = AsyncAnalyzer(str(file_path))
    analyzer.visit(tree)

    return analyzer.issues


def main(target_path: str) -> int:
    """Einstiegspunkt."""
    target = Path(target_path)
    all_issues: list[AsyncIssue] = []

    if target.is_file():
        all_issues.extend(analyze_file(target))
    else:
        for py_file in target.rglob('*.py'):
            if '__pycache__' not in str(py_file):
                all_issues.extend(analyze_file(py_file))

    # Ergebnisse ausgeben
    for issue in sorted(all_issues, key=lambda x: (x.file, x.line)):
        print(f"{issue.file}:{issue.line}: [{issue.code}] {issue.message}")

    errors = [i for i in all_issues if i.severity == "error"]
    return 1 if errors else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else 'app/'))
```

### Schritt 5: Bericht erzeugen

```
══════════════════════════════════════════════════════════════
🔄 BERICHT ASYNC-ANALYSE
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
📊 ZUSAMMENFASSUNG
──────────────────────────────────────────────────────────────

| Kategorie | Anzahl |
|-----------|--------|
| Async-Funktionen | 45 |
| Fehler | 8 |
| Warnungen | 12 |
| Info | 5 |

──────────────────────────────────────────────────────────────
❌ KRITISCHE FEHLER
──────────────────────────────────────────────────────────────

### ASYNC001 - Blockierende Aufrufe

| Datei | Zeile | Aufruf |
|---------|-------|-------|
| app/services/external.py | 45 | `requests.get()` |
| app/services/external.py | 67 | `requests.post()` |
| app/utils/files.py | 23 | `open()` |
| app/tasks/report.py | 89 | `time.sleep()` |

**Korrektur**: Die asynchronen Alternativen verwenden:
- `requests` → `httpx` oder `aiohttp`
- `open()` → `aiofiles`
- `time.sleep()` → `asyncio.sleep()`

### ASYNC002 - asyncio.run() in async

| Datei | Zeile |
|---------|-------|
| app/services/worker.py | 34 |

**Korrektur**: Direkt `await` verwenden

──────────────────────────────────────────────────────────────
⚠️ WARNUNGEN
──────────────────────────────────────────────────────────────

### ASYNC003 - Sequenzielles await in einer Schleife

| Datei | Zeile | Auswirkung |
|---------|-------|--------|
| app/services/batch.py | 56 | N sequenzielle Anfragen |
| app/services/sync.py | 78 | 10-mal langsamer |
| app/crud/bulk.py | 123 | Schlechtere Performance |

**Korrektur**: `asyncio.gather()` verwenden

```python
# Vorher (sequenziell)
for item in items:
    result = await process(item)

# Nachher (nebenläufig)
results = await asyncio.gather(*[process(item) for item in items])
```

### ASYNC004 - Task ohne Referenz

| Datei | Zeile |
|---------|-------|
| app/api/webhooks.py | 45 |
| app/services/notifications.py | 89 |

**Korrektur**: Eine Referenz auf die Tasks behalten

──────────────────────────────────────────────────────────────
ℹ️ INFORMATIONEN
──────────────────────────────────────────────────────────────

### ASYNC005 - gather() ohne return_exceptions

| Datei | Zeile |
|---------|-------|
| app/services/multi.py | 34 |
| app/tasks/parallel.py | 67 |

**Vorschlag**: `return_exceptions=True` ergänzen, um Fehler besser zu behandeln

──────────────────────────────────────────────────────────────
✅ ERKANNTE BEST PRACTICES
──────────────────────────────────────────────────────────────

| Muster | Vorkommen | Dateien |
|---------|-------------|----------|
| asyncio.gather() | 12 | services/, tasks/ |
| async context manager | 8 | db/, cache/ |
| Semaphore zur Begrenzung | 3 | services/ |
| Explizites Timeout | 6 | api/, services/ |

──────────────────────────────────────────────────────────────
🔧 BEFEHLE ZUR KORREKTUR
──────────────────────────────────────────────────────────────

# requests durch httpx ersetzen
pip install httpx
# Danach suchen und ersetzen

# open() durch aiofiles ersetzen
pip install aiofiles

# Analyse starten
python scripts/async_analyzer.py app/

──────────────────────────────────────────────────────────────
🎯 PRIORITÄTEN
──────────────────────────────────────────────────────────────

1. [ ] Die 4 blockierenden Aufrufe beheben (KRITISCH)
2. [ ] Das verschachtelte asyncio.run() beheben (KRITISCH)
3. [ ] Die 3 Schleifen mit await optimieren (PERFORMANCE)
4. [ ] Referenzen für Fire-and-forget-Tasks ergänzen
5. [ ] return_exceptions bei den gather()-Aufrufen ergänzen
```

### Schritt 6: Ruff-Konfiguration für async

```toml
# pyproject.toml
[tool.ruff.lint]
select = [
    "ASYNC",  # flake8-async rules
]

[tool.ruff.lint.flake8-async]
# Async-spezifische Konfiguration
```

### Pre-commit-Konfiguration

```yaml
# .pre-commit-config.yaml
repos:
  - repo: local
    hooks:
      - id: async-check
        name: Check async patterns
        entry: python scripts/async_analyzer.py
        language: system
        types: [python]
        pass_filenames: false
```
