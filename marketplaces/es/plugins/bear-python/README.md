# Bear Craft — Python

Python 3.15 / 3.14+: Backend with FastAPI, Pydantic, free-threading, JIT. Audit and generation commands, reviewer agent and stack skills.

## Installation

Inside Claude Code:

```
/plugin marketplace add TheBeardedBearSAS/bear-craft
/plugin install bear-python@bear-craft
```

Requires Claude Code 2.1.352 or later. Version 11.3.2.

## Commands

- `/bear-python:async-check` — Verificación de patrones async en Python
- `/bear-python:check` — Auditoría Python por eje: architecture, code-quality, security, testing o all (puntuado)
- `/bear-python:dependency-audit` — Auditoría de dependencias Python
- `/bear-python:generate-endpoint` — Generación de un endpoint FastAPI
- `/bear-python:generate-model` — Generación de un modelo SQLAlchemy
- `/bear-python:type-coverage` — Verificación de la cobertura de tipos en Python

## Agents

`python-reviewer`

## Skills

`architecture`, `coding-standards`, `testing-python`, `tooling`

## About

Part of [Bear Craft](https://github.com/TheBeardedBearSAS/bear-craft) by The Bearded Bear. Each plugin is generated from the framework installers (`npm run plugins:generate`); do not edit it by hand.

License: MIT. Author: The Bearded Bear.
