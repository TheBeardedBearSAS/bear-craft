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

- `/bear-python:async-check` — Verificação de padrões async em Python
- `/bear-python:check` — Auditoria Python por eixo: architecture, code-quality, security, testing ou all (nota agregada)
- `/bear-python:dependency-audit` — Auditoria de dependências Python
- `/bear-python:generate-endpoint` — Geração de um endpoint FastAPI
- `/bear-python:generate-model` — Geração de um modelo SQLAlchemy
- `/bear-python:type-coverage` — Verificação da cobertura de tipos em Python

## Agents

`python-reviewer`

## Skills

`architecture`, `coding-standards`, `testing-python`, `tooling`

## About

Part of [Bear Craft](https://github.com/TheBeardedBearSAS/bear-craft) by The Bearded Bear. Each plugin is generated from the framework installers (`npm run plugins:generate`); do not edit it by hand.

License: MIT. Author: The Bearded Bear.
