---
description: Verificación de patrones async en Python
argument-hint: [arguments]
---

# Verificación de patrones async en Python

Eres un experto en Python asyncio. Debes verificar el uso correcto de los patrones async/await e identificar los antipatrones y los problemas de concurrencia.

## Arguments
$ARGUMENTS

Argumentos:
- (Opcional) Ruta a un módulo específico

Ejemplo: `/bear-python:async-check app/services/`

## Modo Plan

> El modo plan se activa automáticamente cuando el alcance abarca varios módulos o requiere una investigación transversal.

## MISIÓN

### Paso 1: Analizar el código async

```bash
# Buscar las funciones async
grep -rn "async def" app/ --include="*.py"

# Buscar los await
grep -rn "await " app/ --include="*.py"

# Buscar asyncio.run (problema potencial)
grep -rn "asyncio.run" app/ --include="*.py"

# Buscar los .result() sobre futures (bloqueante)
grep -rn "\.result()" app/ --include="*.py"
```

### Paso 2: Antipatrones comunes

#### 1. Bloqueo dentro de async

```python
# ❌ MAL - Bloquea el event loop
async def get_data():
    response = requests.get("https://api.example.com")  # BLOCKING!
    return response.json()

# ✅ BIEN - No bloqueante
async def get_data():
    async with httpx.AsyncClient() as client:
        response = await client.get("https://api.example.com")
        return response.json()
```

#### 2. Sleep síncrono dentro de async

```python
# ❌ MAL - Bloquea el event loop
async def slow_task():
    time.sleep(5)  # BLOCKING!
    return "done"

# ✅ BIEN - No bloqueante
async def slow_task():
    await asyncio.sleep(5)
    return "done"
```

#### 3. Await dentro de un bucle (N+1)

```python
# ❌ MAL - Secuencial, lento
async def fetch_all_users(user_ids: list[int]) -> list[User]:
    users = []
    for user_id in user_ids:
        user = await fetch_user(user_id)  # N peticiones secuenciales
        users.append(user)
    return users

# ✅ BIEN - Concurrente
async def fetch_all_users(user_ids: list[int]) -> list[User]:
    tasks = [fetch_user(user_id) for user_id in user_ids]
    users = await asyncio.gather(*tasks)
    return list(users)

# ✅ AÚN MEJOR - Con límite de concurrencia
async def fetch_all_users(user_ids: list[int], max_concurrent: int = 10) -> list[User]:
    semaphore = asyncio.Semaphore(max_concurrent)

    async def fetch_with_limit(user_id: int) -> User:
        async with semaphore:
            return await fetch_user(user_id)

    tasks = [fetch_with_limit(user_id) for user_id in user_ids]
    users = await asyncio.gather(*tasks)
    return list(users)
```

#### 4. Olvidar await

```python
# ❌ MAL - Corrutina nunca ejecutada
async def process():
    fetch_data()  # RuntimeWarning: coroutine was never awaited
    do_something()

# ✅ BIEN
async def process():
    await fetch_data()
    do_something()
```

#### 5. asyncio.run() anidado

```python
# ❌ MAL - Error "cannot be called from a running event loop"
async def outer():
    result = asyncio.run(inner())  # ¡ERROR!
    return result

# ✅ BIEN
async def outer():
    result = await inner()
    return result
```

#### 6. Sin gestión de errores en gather()

```python
# ❌ MAL - Un error hace fallar todo
async def fetch_all():
    results = await asyncio.gather(
        fetch_a(),
        fetch_b(),
        fetch_c(),
    )
    return results

# ✅ BIEN - Gestión individual de errores
async def fetch_all():
    results = await asyncio.gather(
        fetch_a(),
        fetch_b(),
        fetch_c(),
        return_exceptions=True,
    )

    # Filtrar los errores
    successes = [r for r in results if not isinstance(r, Exception)]
    errors = [r for r in results if isinstance(r, Exception)]

    if errors:
        logger.warning(f"Some requests failed: {errors}")

    return successes
```

#### 7. Task sin referencia (fire and forget mal hecho)

```python
# ❌ MAL - La task puede ser recogida por el garbage collector
async def handler():
    asyncio.create_task(background_job())  # ¡Puede desaparecer!
    return "ok"

# ✅ BIEN - Conservar una referencia
background_tasks: set[asyncio.Task] = set()

async def handler():
    task = asyncio.create_task(background_job())
    background_tasks.add(task)
    task.add_done_callback(background_tasks.discard)
    return "ok"
```

### Paso 3: Patrones recomendados

#### asyncio: TaskGroup y obsolescencias

Prefiere `asyncio.TaskGroup` (3.11+) a `asyncio.gather()` cuando el fallo de una tarea deba cancelar las demás; los errores llegan en un `ExceptionGroup`. Python 3.15 añade `TaskGroup.cancel()` para detener un grupo antes de que termine.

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

Obsoletos desde 3.14, eliminación en 3.16: `asyncio.iscoroutinefunction()` (usa `inspect.iscoroutinefunction()`) y el sistema de políticas de bucle, incluidos `get_event_loop_policy()` / `set_event_loop_policy()` (usa `asyncio.run(main(), loop_factory=...)` o `asyncio.Runner`). Desde 3.14, `asyncio.get_event_loop()` lanza `RuntimeError` si no hay bucle actual. Fuente: https://docs.python.org/3.15/deprecations/pending-removal-in-3.16.html

#### Context manager async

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

# Uso
async with AsyncDatabaseConnection() as db:
    result = await db.conn.fetch("SELECT * FROM users")
```

#### Iterador async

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

# Uso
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

#### Reintentos con backoff exponencial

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

### Paso 4: Script de análisis

```python
# scripts/async_analyzer.py
"""Analiza los patrones async del código."""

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
    """Analizador de código async."""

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
            # Verificar las llamadas bloqueantes
            call_name = self._get_call_name(node)
            if call_name in self.BLOCKING_CALLS:
                self.issues.append(AsyncIssue(
                    file=self.file_path,
                    line=node.lineno,
                    severity="error",
                    code="ASYNC001",
                    message=f"Blocking call '{call_name}' in async function",
                ))

            # Verificar asyncio.run dentro de async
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
            # Verificar await dentro de un bucle for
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
    """Analiza un archivo."""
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
    """Punto de entrada."""
    target = Path(target_path)
    all_issues: list[AsyncIssue] = []

    if target.is_file():
        all_issues.extend(analyze_file(target))
    else:
        for py_file in target.rglob('*.py'):
            if '__pycache__' not in str(py_file):
                all_issues.extend(analyze_file(py_file))

    # Mostrar los resultados
    for issue in sorted(all_issues, key=lambda x: (x.file, x.line)):
        print(f"{issue.file}:{issue.line}: [{issue.code}] {issue.message}")

    errors = [i for i in all_issues if i.severity == "error"]
    return 1 if errors else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else 'app/'))
```

### Paso 5: Generar el informe

```
══════════════════════════════════════════════════════════════
🔄 INFORME DE ANÁLISIS ASYNC
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
📊 RESUMEN
──────────────────────────────────────────────────────────────

| Categoría | Cantidad |
|-----------|--------|
| Funciones async | 45 |
| Errores | 8 |
| Advertencias | 12 |
| Info | 5 |

──────────────────────────────────────────────────────────────
❌ ERRORES CRÍTICOS
──────────────────────────────────────────────────────────────

### ASYNC001 - Llamadas bloqueantes

| Archivo | Línea | Llamada |
|---------|-------|-------|
| app/services/external.py | 45 | `requests.get()` |
| app/services/external.py | 67 | `requests.post()` |
| app/utils/files.py | 23 | `open()` |
| app/tasks/report.py | 89 | `time.sleep()` |

**Corrección**: Usar las alternativas async:
- `requests` → `httpx` o `aiohttp`
- `open()` → `aiofiles`
- `time.sleep()` → `asyncio.sleep()`

### ASYNC002 - asyncio.run() dentro de async

| Archivo | Línea |
|---------|-------|
| app/services/worker.py | 34 |

**Corrección**: Usar `await` directamente

──────────────────────────────────────────────────────────────
⚠️ ADVERTENCIAS
──────────────────────────────────────────────────────────────

### ASYNC003 - Await secuencial en un bucle

| Archivo | Línea | Impacto |
|---------|-------|--------|
| app/services/batch.py | 56 | N peticiones secuenciales |
| app/services/sync.py | 78 | 10 veces más lento |
| app/crud/bulk.py | 123 | Rendimiento degradado |

**Corrección**: Usar `asyncio.gather()`

```python
# Antes (secuencial)
for item in items:
    result = await process(item)

# Después (concurrente)
results = await asyncio.gather(*[process(item) for item in items])
```

### ASYNC004 - Task sin referencia

| Archivo | Línea |
|---------|-------|
| app/api/webhooks.py | 45 |
| app/services/notifications.py | 89 |

**Corrección**: Conservar una referencia a las tasks

──────────────────────────────────────────────────────────────
ℹ️ INFORMACIÓN
──────────────────────────────────────────────────────────────

### ASYNC005 - gather() sin return_exceptions

| Archivo | Línea |
|---------|-------|
| app/services/multi.py | 34 |
| app/tasks/parallel.py | 67 |

**Sugerencia**: Añadir `return_exceptions=True` para gestionar mejor los errores

──────────────────────────────────────────────────────────────
✅ BUENAS PRÁCTICAS DETECTADAS
──────────────────────────────────────────────────────────────

| Patrón | Apariciones | Archivos |
|---------|-------------|----------|
| asyncio.gather() | 12 | services/, tasks/ |
| async context manager | 8 | db/, cache/ |
| Semaphore para limitar | 3 | services/ |
| Timeout explícito | 6 | api/, services/ |

──────────────────────────────────────────────────────────────
🔧 COMANDOS DE CORRECCIÓN
──────────────────────────────────────────────────────────────

# Sustituir requests por httpx
pip install httpx
# Después, buscar y reemplazar

# Sustituir open() por aiofiles
pip install aiofiles

# Lanzar el análisis
python scripts/async_analyzer.py app/

──────────────────────────────────────────────────────────────
🎯 PRIORIDADES
──────────────────────────────────────────────────────────────

1. [ ] Corregir las 4 llamadas bloqueantes (CRÍTICO)
2. [ ] Corregir el asyncio.run() anidado (CRÍTICO)
3. [ ] Optimizar los 3 bucles con await (RENDIMIENTO)
4. [ ] Añadir referencias a las tasks fire-and-forget
5. [ ] Añadir return_exceptions a los gather()
```

### Paso 6: Configuración de Ruff para async

```toml
# pyproject.toml
[tool.ruff.lint]
select = [
    "ASYNC",  # flake8-async rules
]

[tool.ruff.lint.flake8-async]
# Configuración específica de async
```

### Configuración de pre-commit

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
