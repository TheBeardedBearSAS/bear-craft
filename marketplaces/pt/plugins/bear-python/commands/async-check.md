---
description: Verificação de padrões async em Python
argument-hint: [arguments]
---

# Verificação de padrões async em Python

Você é um especialista em Python asyncio. Deve verificar o uso correto dos padrões async/await e identificar antipadrões e problemas de concorrência.

## Arguments
$ARGUMENTS

Argumentos:
- (Opcional) Caminho para um módulo específico

Exemplo: `/bear-python:async-check app/services/`

## Modo Plano

> O modo plano é ativado automaticamente quando o escopo abrange vários módulos ou exige uma investigação transversal.

## MISSÃO

### Etapa 1: Analisar o código async

```bash
# Procurar as funções async
grep -rn "async def" app/ --include="*.py"

# Procurar os await
grep -rn "await " app/ --include="*.py"

# Procurar asyncio.run (problema potencial)
grep -rn "asyncio.run" app/ --include="*.py"

# Procurar .result() em futures (bloqueante)
grep -rn "\.result()" app/ --include="*.py"
```

### Etapa 2: Antipadrões comuns

#### 1. Bloqueio dentro de async

```python
# ❌ RUIM - Bloqueia o event loop
async def get_data():
    response = requests.get("https://api.example.com")  # BLOCKING!
    return response.json()

# ✅ BOM - Não bloqueante
async def get_data():
    async with httpx.AsyncClient() as client:
        response = await client.get("https://api.example.com")
        return response.json()
```

#### 2. Sleep síncrono dentro de async

```python
# ❌ RUIM - Bloqueia o event loop
async def slow_task():
    time.sleep(5)  # BLOCKING!
    return "done"

# ✅ BOM - Não bloqueante
async def slow_task():
    await asyncio.sleep(5)
    return "done"
```

#### 3. Await dentro de um laço (N+1)

```python
# ❌ RUIM - Sequencial, lento
async def fetch_all_users(user_ids: list[int]) -> list[User]:
    users = []
    for user_id in user_ids:
        user = await fetch_user(user_id)  # N requisições sequenciais
        users.append(user)
    return users

# ✅ BOM - Concorrente
async def fetch_all_users(user_ids: list[int]) -> list[User]:
    tasks = [fetch_user(user_id) for user_id in user_ids]
    users = await asyncio.gather(*tasks)
    return list(users)

# ✅ AINDA MELHOR - Com limite de concorrência
async def fetch_all_users(user_ids: list[int], max_concurrent: int = 10) -> list[User]:
    semaphore = asyncio.Semaphore(max_concurrent)

    async def fetch_with_limit(user_id: int) -> User:
        async with semaphore:
            return await fetch_user(user_id)

    tasks = [fetch_with_limit(user_id) for user_id in user_ids]
    users = await asyncio.gather(*tasks)
    return list(users)
```

#### 4. Esquecer o await

```python
# ❌ RUIM - Corrotina nunca executada
async def process():
    fetch_data()  # RuntimeWarning: coroutine was never awaited
    do_something()

# ✅ BOM
async def process():
    await fetch_data()
    do_something()
```

#### 5. asyncio.run() aninhado

```python
# ❌ RUIM - Erro "cannot be called from a running event loop"
async def outer():
    result = asyncio.run(inner())  # ERRO!
    return result

# ✅ BOM
async def outer():
    result = await inner()
    return result
```

#### 6. Sem tratamento de erros no gather()

```python
# ❌ RUIM - Um erro faz tudo falhar
async def fetch_all():
    results = await asyncio.gather(
        fetch_a(),
        fetch_b(),
        fetch_c(),
    )
    return results

# ✅ BOM - Tratamento individual dos erros
async def fetch_all():
    results = await asyncio.gather(
        fetch_a(),
        fetch_b(),
        fetch_c(),
        return_exceptions=True,
    )

    # Filtrar os erros
    successes = [r for r in results if not isinstance(r, Exception)]
    errors = [r for r in results if isinstance(r, Exception)]

    if errors:
        logger.warning(f"Some requests failed: {errors}")

    return successes
```

#### 7. Task sem referência (fire and forget malfeito)

```python
# ❌ RUIM - A task pode ser coletada pelo garbage collector
async def handler():
    asyncio.create_task(background_job())  # Pode desaparecer!
    return "ok"

# ✅ BOM - Manter uma referência
background_tasks: set[asyncio.Task] = set()

async def handler():
    task = asyncio.create_task(background_job())
    background_tasks.add(task)
    task.add_done_callback(background_tasks.discard)
    return "ok"
```

### Etapa 3: Padrões recomendados

#### asyncio: TaskGroup e descontinuações

Prefira `asyncio.TaskGroup` (3.11+) a `asyncio.gather()` quando a falha de uma tarefa precisar cancelar as outras; os erros chegam em um `ExceptionGroup`. Python 3.15 adiciona `TaskGroup.cancel()` para encerrar um grupo antes do fim.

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

Obsoletos desde 3.14, remoção em 3.16: `asyncio.iscoroutinefunction()` (use `inspect.iscoroutinefunction()`) e o sistema de políticas de loop, incluindo `get_event_loop_policy()` / `set_event_loop_policy()` (use `asyncio.run(main(), loop_factory=...)` ou `asyncio.Runner`). Desde 3.14, `asyncio.get_event_loop()` lança `RuntimeError` quando não há loop atual. Fonte: https://docs.python.org/3.15/deprecations/pending-removal-in-3.16.html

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

#### Retentativas com backoff exponencial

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

### Etapa 4: Script de análise

```python
# scripts/async_analyzer.py
"""Analisa os padrões async no código."""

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
    """Analisador de código async."""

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
            # Verificar as chamadas bloqueantes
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
            # Verificar await dentro de um laço for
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
    """Analisa um arquivo."""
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
    """Ponto de entrada."""
    target = Path(target_path)
    all_issues: list[AsyncIssue] = []

    if target.is_file():
        all_issues.extend(analyze_file(target))
    else:
        for py_file in target.rglob('*.py'):
            if '__pycache__' not in str(py_file):
                all_issues.extend(analyze_file(py_file))

    # Exibir os resultados
    for issue in sorted(all_issues, key=lambda x: (x.file, x.line)):
        print(f"{issue.file}:{issue.line}: [{issue.code}] {issue.message}")

    errors = [i for i in all_issues if i.severity == "error"]
    return 1 if errors else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else 'app/'))
```

### Etapa 5: Gerar o relatório

```
══════════════════════════════════════════════════════════════
🔄 RELATÓRIO DE ANÁLISE ASYNC
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
📊 RESUMO
──────────────────────────────────────────────────────────────

| Categoria | Quantidade |
|-----------|--------|
| Funções async | 45 |
| Erros | 8 |
| Avisos | 12 |
| Info | 5 |

──────────────────────────────────────────────────────────────
❌ ERROS CRÍTICOS
──────────────────────────────────────────────────────────────

### ASYNC001 - Chamadas bloqueantes

| Arquivo | Linha | Chamada |
|---------|-------|-------|
| app/services/external.py | 45 | `requests.get()` |
| app/services/external.py | 67 | `requests.post()` |
| app/utils/files.py | 23 | `open()` |
| app/tasks/report.py | 89 | `time.sleep()` |

**Correção**: Usar as alternativas async:
- `requests` → `httpx` ou `aiohttp`
- `open()` → `aiofiles`
- `time.sleep()` → `asyncio.sleep()`

### ASYNC002 - asyncio.run() dentro de async

| Arquivo | Linha |
|---------|-------|
| app/services/worker.py | 34 |

**Correção**: Usar `await` diretamente

──────────────────────────────────────────────────────────────
⚠️ AVISOS
──────────────────────────────────────────────────────────────

### ASYNC003 - Await sequencial em um laço

| Arquivo | Linha | Impacto |
|---------|-------|--------|
| app/services/batch.py | 56 | N requisições sequenciais |
| app/services/sync.py | 78 | 10 vezes mais lento |
| app/crud/bulk.py | 123 | Desempenho degradado |

**Correção**: Usar `asyncio.gather()`

```python
# Antes (sequencial)
for item in items:
    result = await process(item)

# Depois (concorrente)
results = await asyncio.gather(*[process(item) for item in items])
```

### ASYNC004 - Task sem referência

| Arquivo | Linha |
|---------|-------|
| app/api/webhooks.py | 45 |
| app/services/notifications.py | 89 |

**Correção**: Manter uma referência às tasks

──────────────────────────────────────────────────────────────
ℹ️ INFORMAÇÕES
──────────────────────────────────────────────────────────────

### ASYNC005 - gather() sem return_exceptions

| Arquivo | Linha |
|---------|-------|
| app/services/multi.py | 34 |
| app/tasks/parallel.py | 67 |

**Sugestão**: Adicionar `return_exceptions=True` para tratar melhor os erros

──────────────────────────────────────────────────────────────
✅ BOAS PRÁTICAS DETECTADAS
──────────────────────────────────────────────────────────────

| Padrão | Ocorrências | Arquivos |
|---------|-------------|----------|
| asyncio.gather() | 12 | services/, tasks/ |
| async context manager | 8 | db/, cache/ |
| Semaphore para limitar | 3 | services/ |
| Timeout explícito | 6 | api/, services/ |

──────────────────────────────────────────────────────────────
🔧 COMANDOS DE CORREÇÃO
──────────────────────────────────────────────────────────────

# Substituir requests por httpx
pip install httpx
# Depois, localizar e substituir

# Substituir open() por aiofiles
pip install aiofiles

# Executar a análise
python scripts/async_analyzer.py app/

──────────────────────────────────────────────────────────────
🎯 PRIORIDADES
──────────────────────────────────────────────────────────────

1. [ ] Corrigir as 4 chamadas bloqueantes (CRÍTICO)
2. [ ] Corrigir o asyncio.run() aninhado (CRÍTICO)
3. [ ] Otimizar os 3 laços com await (DESEMPENHO)
4. [ ] Adicionar referências às tasks fire-and-forget
5. [ ] Adicionar return_exceptions aos gather()
```

### Etapa 6: Configuração do Ruff para async

```toml
# pyproject.toml
[tool.ruff.lint]
select = [
    "ASYNC",  # flake8-async rules
]

[tool.ruff.lint.flake8-async]
# Configuração específica de async
```

### Configuração do pre-commit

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
