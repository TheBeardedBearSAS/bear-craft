---
description: Python Async Check
argument-hint: [arguments]
---

# Python Async Check

## Arguments

$ARGUMENTS (optional: path to analyze)

## Plan Mode

> Plan mode is activated automatically when the scope spans multiple modules or requires cross-cutting investigation.

## MISSION

Analyze asynchronous code usage in the Python project and identify issues with async/await patterns, blocking calls, and performance problems.

### Step 1: Identify Async Functions

```bash
# Find all async functions
rg "async def" --type py

# Find await usage
rg "await " --type py
```

Check for:
- [ ] Async functions properly declared
- [ ] Await used for async calls
- [ ] No blocking code in async functions
- [ ] Proper exception handling in async

### Step 2: Detect Blocking Calls

```python
# Common blocking calls to avoid in async:
- time.sleep()        # Use asyncio.sleep()
- requests.get()      # Use httpx or aiohttp
- open()              # Use aiofiles
- db.execute()        # Use async DB driver
```

### Step 3: Check Async Patterns

```python
# Good patterns
async def fetch_data(url: str) -> dict:
    async with httpx.AsyncClient() as client:
        response = await client.get(url)
        return response.json()

# Check for:
- [ ] async with for context managers
- [ ] await for async operations
- [ ] asyncio.TaskGroup for concurrent tasks (gather() when partial failures are expected)
- [ ] Proper error handling with try/except
```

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

### Step 4: Generate Report

```
ASYNC CODE ANALYSIS
=====================================

ASYNC FUNCTIONS: XX
AWAIT STATEMENTS: XX
BLOCKING CALLS FOUND: XX

ISSUES DETECTED:

1. Blocking call in async function
   File: app/services/user.py:45
   Issue: Using time.sleep() instead of asyncio.sleep()
   Fix: Replace with asyncio.sleep()

2. Missing await
   File: app/api/endpoints.py:78
   Issue: Async function called without await
   Fix: Add await keyword

RECOMMENDATIONS:
- Replace blocking calls with async alternatives
- Use asyncio.TaskGroup for concurrent operations
- Add proper timeout handling
```
