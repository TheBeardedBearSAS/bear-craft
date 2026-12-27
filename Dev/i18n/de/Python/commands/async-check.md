---
description: Python Async-Prüfung
argument-hint: [arguments]
---

# Python Async-Prüfung

## Argumente

$ARGUMENTS (optional: Pfad zur Analyse)

## Plan-Modus

> Der Plan-Modus wird automatisch aktiviert, wenn der Umfang mehrere Module umfasst oder eine modulübergreifende Untersuchung erfordert.

## MISSION

Analysieren Sie die Verwendung von asynchronem Code im Python-Projekt und identifizieren Sie Probleme mit async/await-Mustern, blockierenden Aufrufen und Leistungsproblemen.

### Schritt 1: Async-Funktionen identifizieren

```bash
# Alle async-Funktionen finden
rg "async def" --type py

# await-Verwendung finden
rg "await " --type py
```

Prüfen Sie:
- [ ] Async-Funktionen ordnungsgemäß deklariert
- [ ] Await für async-Aufrufe verwendet
- [ ] Kein blockierender Code in async-Funktionen
- [ ] Ordnungsgemäße Exception-Behandlung in async

### Schritt 2: Blockierende Aufrufe erkennen

```python
# Häufige blockierende Aufrufe, die in async vermieden werden sollten:
- time.sleep()        # asyncio.sleep() verwenden
- requests.get()      # httpx oder aiohttp verwenden
- open()              # aiofiles verwenden
- db.execute()        # Async-DB-Treiber verwenden
```

### Schritt 3: Async-Muster prüfen

```python
# Gute Muster
async def fetch_data(url: str) -> dict:
    async with httpx.AsyncClient() as client:
        response = await client.get(url)
        return response.json()

# Prüfen Sie:
- [ ] async with für Context Manager
- [ ] await für async-Operationen
- [ ] asyncio.TaskGroup für nebenläufige Tasks (gather(), wenn Teilfehler erwartet werden)
- [ ] Ordnungsgemäße Fehlerbehandlung mit try/except
```

#### asyncio: TaskGroup und Abkündigungen

`asyncio.TaskGroup` (3.11+) gegenüber `asyncio.gather()` bevorzugen, wenn der Fehler einer Task die anderen abbrechen soll; die Fehler kommen als `ExceptionGroup` an. Python 3.15 ergänzt `TaskGroup.cancel()`, um eine Gruppe vorzeitig zu beenden.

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

Seit 3.14 veraltet, Entfernung in 3.16: `asyncio.iscoroutinefunction()` (stattdessen `inspect.iscoroutinefunction()`) und das Event-Loop-Policy-System, einschließlich `get_event_loop_policy()` / `set_event_loop_policy()` (stattdessen `asyncio.run(main(), loop_factory=...)` oder `asyncio.Runner`). Seit 3.14 löst `asyncio.get_event_loop()` ohne aktuelle Schleife einen `RuntimeError` aus. Quelle: https://docs.python.org/3.15/deprecations/pending-removal-in-3.16.html

### Schritt 4: Bericht generieren

```
ASYNC-CODE-ANALYSE
=====================================

ASYNC-FUNKTIONEN: XX
AWAIT-ANWEISUNGEN: XX
BLOCKIERENDE AUFRUFE GEFUNDEN: XX

ERKANNTE PROBLEME:

1. Blockierender Aufruf in async-Funktion
   Datei: app/services/user.py:45
   Problem: time.sleep() statt asyncio.sleep() verwendet
   Behebung: Durch asyncio.sleep() ersetzen

2. Fehlendes await
   Datei: app/api/endpoints.py:78
   Problem: Async-Funktion ohne await aufgerufen
   Behebung: await-Schlüsselwort hinzufügen

EMPFEHLUNGEN:
- Blockierende Aufrufe durch async-Alternativen ersetzen
- asyncio.TaskGroup für gleichzeitige Operationen verwenden
- Ordnungsgemäße Timeout-Behandlung hinzufügen
```
