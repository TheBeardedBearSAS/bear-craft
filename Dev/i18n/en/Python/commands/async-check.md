---
description: Python Async Patterns Check
argument-hint: [arguments]
---

# Python Async Patterns Check

You are a Python asyncio expert. You must check the correct use of async/await patterns, and identify anti-patterns and concurrency issues.

## Arguments
$ARGUMENTS

Arguments:
- (Optional) Path to a specific module

Example: `/bear-python:async-check app/services/`

## Plan Mode

> Plan mode is activated automatically when the scope spans multiple modules or requires cross-cutting investigation.

## MISSION

### Step 1: Analyze the Async Code

```bash
# Find async functions
grep -rn "async def" app/ --include="*.py"

# Find await usage
grep -rn "await " app/ --include="*.py"

# Find asyncio.run (potential problem)
grep -rn "asyncio.run" app/ --include="*.py"

# Find .result() calls on futures (blocking)
grep -rn "\.result()" app/ --include="*.py"
```

### Step 2: Common Anti-Patterns

#### 1. Blocking in Async

```python
# ❌ BAD - Blocks the event loop
async def get_data():
    response = requests.get("https://api.example.com")  # BLOCKING!
    return response.json()

# ✅ GOOD - Non-blocking
async def get_data():
    async with httpx.AsyncClient() as client:
        response = await client.get("https://api.example.com")
        return response.json()
```

#### 2. Sync Sleep in Async

```python
# ❌ BAD - Blocks the event loop
async def slow_task():
    time.sleep(5)  # BLOCKING!
    return "done"

# ✅ GOOD - Non-blocking
async def slow_task():
    await asyncio.sleep(5)
    return "done"
```

#### 3. Await in a Loop (N+1)

```python
# ❌ BAD - Sequential, slow
async def fetch_all_users(user_ids: list[int]) -> list[User]:
    users = []
    for user_id in user_ids:
        user = await fetch_user(user_id)  # N sequential requests
        users.append(user)
    return users

# ✅ GOOD - Concurrent
async def fetch_all_users(user_ids: list[int]) -> list[User]:
    tasks = [fetch_user(user_id) for user_id in user_ids]
    users = await asyncio.gather(*tasks)
    return list(users)

# ✅ EVEN BETTER - With a concurrency limit
async def fetch_all_users(user_ids: list[int], max_concurrent: int = 10) -> list[User]:
    semaphore = asyncio.Semaphore(max_concurrent)

    async def fetch_with_limit(user_id: int) -> User:
        async with semaphore:
            return await fetch_user(user_id)

    tasks = [fetch_with_limit(user_id) for user_id in user_ids]
    users = await asyncio.gather(*tasks)
    return list(users)
```

#### 4. Forgetting await

```python
# ❌ BAD - Coroutine never executed
async def process():
    fetch_data()  # RuntimeWarning: coroutine was never awaited
    do_something()

# ✅ GOOD
async def process():
    await fetch_data()
    do_something()
```

#### 5. Nested asyncio.run()

```python
# ❌ BAD - Error "cannot be called from a running event loop"
async def outer():
    result = asyncio.run(inner())  # ERROR!
    return result

# ✅ GOOD
async def outer():
    result = await inner()
    return result
```

#### 6. No Error Handling on gather()

```python
# ❌ BAD - One error makes everything fail
async def fetch_all():
    results = await asyncio.gather(
        fetch_a(),
        fetch_b(),
        fetch_c(),
    )
    return results

# ✅ GOOD - Handle errors individually
async def fetch_all():
    results = await asyncio.gather(
        fetch_a(),
        fetch_b(),
        fetch_c(),
        return_exceptions=True,
    )

    # Filter the errors
    successes = [r for r in results if not isinstance(r, Exception)]
    errors = [r for r in results if isinstance(r, Exception)]

    if errors:
        logger.warning(f"Some requests failed: {errors}")

    return successes
```

#### 7. Unreferenced Task (Fire and Forget done wrong)

```python
# ❌ BAD - The task can be garbage collected
async def handler():
    asyncio.create_task(background_job())  # May disappear!
    return "ok"

# ✅ GOOD - Keep a reference
background_tasks: set[asyncio.Task] = set()

async def handler():
    task = asyncio.create_task(background_job())
    background_tasks.add(task)
    task.add_done_callback(background_tasks.discard)
    return "ok"
```

### Step 3: Recommended Patterns

#### asyncio: TaskGroup and deprecations

Prefer `asyncio.TaskGroup` (3.11+) over `asyncio.gather()` when one failure must cancel the other tasks; errors arrive as an `ExceptionGroup`. Python 3.15 adds `TaskGroup.cancel()` to end a group early.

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

Deprecated since 3.14, removal in 3.16: `asyncio.iscoroutinefunction()` (use `inspect.iscoroutinefunction()`) and the event loop policy system, including `get_event_loop_policy()` / `set_event_loop_policy()` (use `asyncio.run(main(), loop_factory=...)` or `asyncio.Runner`). Since 3.14, `asyncio.get_event_loop()` raises `RuntimeError` when there is no current loop. Source: https://docs.python.org/3.15/deprecations/pending-removal-in-3.16.html

#### Async Context Manager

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

# Usage
async with AsyncDatabaseConnection() as db:
    result = await db.conn.fetch("SELECT * FROM users")
```

#### Async Iterator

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

# Usage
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

#### Retry with Exponential Backoff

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

### Step 4: Analysis Script

```python
# scripts/async_analyzer.py
"""Analyzes async patterns in the code."""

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
    """Async code analyzer."""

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
            # Check for blocking calls
            call_name = self._get_call_name(node)
            if call_name in self.BLOCKING_CALLS:
                self.issues.append(AsyncIssue(
                    file=self.file_path,
                    line=node.lineno,
                    severity="error",
                    code="ASYNC001",
                    message=f"Blocking call '{call_name}' in async function",
                ))

            # Check for asyncio.run inside async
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
            # Check for await inside a for loop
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
    """Analyzes a file."""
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
    """Entry point."""
    target = Path(target_path)
    all_issues: list[AsyncIssue] = []

    if target.is_file():
        all_issues.extend(analyze_file(target))
    else:
        for py_file in target.rglob('*.py'):
            if '__pycache__' not in str(py_file):
                all_issues.extend(analyze_file(py_file))

    # Print the results
    for issue in sorted(all_issues, key=lambda x: (x.file, x.line)):
        print(f"{issue.file}:{issue.line}: [{issue.code}] {issue.message}")

    errors = [i for i in all_issues if i.severity == "error"]
    return 1 if errors else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else 'app/'))
```

### Step 5: Generate the Report

```
══════════════════════════════════════════════════════════════
🔄 ASYNC ANALYSIS REPORT
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
📊 SUMMARY
──────────────────────────────────────────────────────────────

| Category | Count |
|-----------|--------|
| Async functions | 45 |
| Errors | 8 |
| Warnings | 12 |
| Info | 5 |

──────────────────────────────────────────────────────────────
❌ CRITICAL ERRORS
──────────────────────────────────────────────────────────────

### ASYNC001 - Blocking Calls

| File | Line | Call |
|---------|-------|-------|
| app/services/external.py | 45 | `requests.get()` |
| app/services/external.py | 67 | `requests.post()` |
| app/utils/files.py | 23 | `open()` |
| app/tasks/report.py | 89 | `time.sleep()` |

**Fix**: Use the async alternatives:
- `requests` → `httpx` or `aiohttp`
- `open()` → `aiofiles`
- `time.sleep()` → `asyncio.sleep()`

### ASYNC002 - asyncio.run() in Async

| File | Line |
|---------|-------|
| app/services/worker.py | 34 |

**Fix**: Use `await` directly

──────────────────────────────────────────────────────────────
⚠️ WARNINGS
──────────────────────────────────────────────────────────────

### ASYNC003 - Sequential Await in Loop

| File | Line | Impact |
|---------|-------|--------|
| app/services/batch.py | 56 | N sequential requests |
| app/services/sync.py | 78 | 10x slower |
| app/crud/bulk.py | 123 | Degraded performance |

**Fix**: Use `asyncio.gather()`

```python
# Before (sequential)
for item in items:
    result = await process(item)

# After (concurrent)
results = await asyncio.gather(*[process(item) for item in items])
```

### ASYNC004 - Unreferenced Task

| File | Line |
|---------|-------|
| app/api/webhooks.py | 45 |
| app/services/notifications.py | 89 |

**Fix**: Keep a reference to the tasks

──────────────────────────────────────────────────────────────
ℹ️ INFORMATION
──────────────────────────────────────────────────────────────

### ASYNC005 - gather() without return_exceptions

| File | Line |
|---------|-------|
| app/services/multi.py | 34 |
| app/tasks/parallel.py | 67 |

**Suggestion**: Add `return_exceptions=True` for better error handling

──────────────────────────────────────────────────────────────
✅ GOOD PRACTICES DETECTED
──────────────────────────────────────────────────────────────

| Pattern | Occurrences | Files |
|---------|-------------|----------|
| asyncio.gather() | 12 | services/, tasks/ |
| async context manager | 8 | db/, cache/ |
| Semaphore for limiting | 3 | services/ |
| Explicit timeout | 6 | api/, services/ |

──────────────────────────────────────────────────────────────
🔧 FIX COMMANDS
──────────────────────────────────────────────────────────────

# Replace requests with httpx
pip install httpx
# Then search and replace

# Replace open() with aiofiles
pip install aiofiles

# Run the analysis
python scripts/async_analyzer.py app/

──────────────────────────────────────────────────────────────
🎯 PRIORITIES
──────────────────────────────────────────────────────────────

1. [ ] Fix the 4 blocking calls (CRITICAL)
2. [ ] Fix the nested asyncio.run() (CRITICAL)
3. [ ] Optimize the 3 loops with await (PERF)
4. [ ] Keep references to fire-and-forget tasks
5. [ ] Add return_exceptions to the gather() calls
```

### Step 6: Ruff Configuration for Async

```toml
# pyproject.toml
[tool.ruff.lint]
select = [
    "ASYNC",  # flake8-async rules
]

[tool.ruff.lint.flake8-async]
# Async-specific configuration
```

### Pre-commit Configuration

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
