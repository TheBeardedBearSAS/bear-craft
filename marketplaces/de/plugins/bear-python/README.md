# Bear Craft — Python

Python 3.15 / 3.14+: Backend with FastAPI, Pydantic, free-threading, JIT. Audit and generation commands, reviewer agent and stack skills.

## Installation

Inside Claude Code:

```
/plugin marketplace add TheBeardedBearSAS/bear-craft
/plugin install bear-python@bear-craft
```

Requires Claude Code 2.1.352 or later. Version 11.3.1.

## Commands

- `/bear-python:async-check` — Prüfung der Async-Muster in Python
- `/bear-python:check` — Python-Audit nach Achse: architecture, code-quality, security, testing oder all (bewertet)
- `/bear-python:dependency-audit` — Audit der Python-Abhängigkeiten
- `/bear-python:generate-endpoint` — Generierung eines FastAPI-Endpoints
- `/bear-python:generate-model` — Generierung eines SQLAlchemy-Modells
- `/bear-python:type-coverage` — Prüfung der Typabdeckung in Python

## Agents

`python-reviewer`

## Skills

`architecture`, `coding-standards`, `testing-python`, `tooling`

## About

Part of [Bear Craft](https://github.com/TheBeardedBearSAS/bear-craft) by The Bearded Bear. Each plugin is generated from the framework installers (`npm run plugins:generate`); do not edit it by hand.

License: MIT. Author: The Bearded Bear.
