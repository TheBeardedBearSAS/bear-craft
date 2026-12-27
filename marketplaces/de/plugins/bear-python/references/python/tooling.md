# Werkzeuge für die Python-Entwicklung

> **Referenzversion:** Python **3.15 (stabil, 3.15.3+)**, Basis 3.14.11 — Ruff 0.17+, pytest 9.x (Ende der Unterstützung für Python 3.9).
> **⚠ JIT (PEP 744):** in Python 3.15 weiterhin experimentell, **standardmäßig deaktiviert**. In der Produktion nicht darauf verlassen.

## Paketverwaltung

### Poetry (empfohlen)

```toml
# pyproject.toml
[tool.poetry]
name = "myproject"
version = "0.1.0"
description = "My Python project"
authors = ["Your Name <you@example.com>"]

[tool.poetry.dependencies]
python = "^3.14"
fastapi = "^0.168.0"
sqlalchemy = {extras = ["asyncio"], version = "^2.1.0"}
pydantic = "^2.14.0"
redis = "^8.0.0"
celery = "^5.7.0"

[tool.poetry.group.dev.dependencies]
pytest = "^9.0.0"
pytest-cov = "^7.0.0"
pytest-mock = "^3.17.0"
ruff = "^0.17.0"
mypy = "^2.5.0"
bandit = "^1.9.0"

[build-system]
requires = ["poetry-core"]
build-backend = "poetry.core.masonry.api"
```

```bash
# Installation
curl -sSL https://install.python-poetry.org | python3 -

# Grundbefehle
poetry init                 # Neues Projekt initialisieren
poetry install             # Abhängigkeiten installieren
poetry add fastapi         # Abhängigkeit hinzufügen
poetry add --group dev pytest  # Dev-Abhängigkeit hinzufügen
poetry remove requests     # Abhängigkeit entfernen
poetry update              # Abhängigkeiten aktualisieren
poetry lock                # poetry.lock erzeugen
eval $(poetry env activate)  # Virtuelle Umgebung aktivieren
poetry run python script.py  # Skript ausführen
poetry self add poetry-plugin-export  # Für export erforderlich (Poetry 2.0+)
poetry export -f requirements.txt --output requirements.txt  # Requirements exportieren
```

### uv (moderne Alternative)

```bash
# Installation
curl -LsSf https://astral.sh/uv/install.sh | sh

# Befehle
uv init                    # Projekt initialisieren
uv add fastapi            # Abhängigkeit hinzufügen
uv sync                   # Abhängigkeiten synchronisieren
uv run python script.py   # Skript ausführen
uv lock                   # Abhängigkeiten festschreiben

# Schneller als Poetry, kompatibel mit pyproject.toml
```

## Verwaltung der Python-Versionen

### pyenv

```bash
# Installation (Linux/macOS)
curl https://pyenv.run | bash

# Konfiguration ~/.bashrc oder ~/.zshrc
export PATH="$HOME/.pyenv/bin:$PATH"
eval "$(pyenv init -)"
eval "$(pyenv virtualenv-init -)"

# Befehle
pyenv install 3.14.11      # Python 3.14.11 installieren
pyenv versions            # Installierte Versionen auflisten
pyenv global 3.14.11       # Globale Version
pyenv local 3.14.11        # Projektversion (erzeugt .python-version)
pyenv shell 3.14.11        # Version der Shell-Sitzung

# Virtuelle Umgebung anlegen
pyenv virtualenv 3.14.11 myproject
pyenv activate myproject
pyenv deactivate
```

## Docker + Makefile

### Dockerfile

```dockerfile
# docker/Dockerfile
FROM python:3.14-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# Install poetry
RUN pip install poetry==2.5.3

# Copy dependency files
COPY pyproject.toml poetry.lock ./

# Install dependencies (without dev dependencies for prod)
RUN poetry config virtualenvs.create false \
    && poetry install --without dev --no-root --no-interaction --no-ansi

# Copy application
COPY src/ ./src/

# Run
CMD ["uvicorn", "src.myproject.infrastructure.api.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

```dockerfile
# docker/Dockerfile.dev
FROM python:3.14-slim

WORKDIR /app

RUN apt-get update && apt-get install -y \
    gcc \
    postgresql-client \
    make \
    && rm -rf /var/lib/apt/lists/*

RUN pip install poetry==2.5.3

COPY pyproject.toml poetry.lock ./

# Install ALL dependencies (including dev)
RUN poetry config virtualenvs.create false \
    && poetry install --no-root --no-interaction --no-ansi

COPY . .

CMD ["uvicorn", "src.myproject.infrastructure.api.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
```

### docker-compose.yml

```yaml
# docker-compose.yml
services:
  app:
    build:
      context: .
      dockerfile: docker/Dockerfile.dev
    ports:
      - "8000:8000"
    volumes:
      - .:/app
      - /app/.venv  # Lokales venv ausschließen
    environment:
      - DATABASE_URL=postgresql://user:password@db:5432/myproject
      - REDIS_URL=redis://redis:6379/0
      - CELERY_BROKER_URL=redis://redis:6379/1
    depends_on:
      - db
      - redis
    command: uvicorn src.myproject.infrastructure.api.main:app --host 0.0.0.0 --port 8000 --reload

  db:
    image: postgres:16-alpine
    environment:
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=password
      - POSTGRES_DB=myproject
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

  celery:
    build:
      context: .
      dockerfile: docker/Dockerfile.dev
    volumes:
      - .:/app
    environment:
      - DATABASE_URL=postgresql://user:password@db:5432/myproject
      - REDIS_URL=redis://redis:6379/0
      - CELERY_BROKER_URL=redis://redis:6379/1
    depends_on:
      - db
      - redis
    command: celery -A src.myproject.infrastructure.messaging.celery_app worker -l info

volumes:
  postgres_data:
```

### Makefile

```makefile
# Makefile
.PHONY: help setup install dev test lint format clean

# Variables
DOCKER_COMPOSE = docker compose
DOCKER_EXEC = $(DOCKER_COMPOSE) exec app
PYTHON = $(DOCKER_EXEC) python
POETRY = $(DOCKER_EXEC) poetry
PYTEST = $(DOCKER_EXEC) pytest

help: ## Zeigt diese Hilfe
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

setup: ## Ersteinrichtung des Projekts
	cp .env.example .env
	$(DOCKER_COMPOSE) build
	$(DOCKER_COMPOSE) up -d
	$(POETRY) install
	$(DOCKER_COMPOSE) exec app alembic upgrade head

install: ## Installiert die Abhängigkeiten
	$(DOCKER_COMPOSE) build
	$(POETRY) install

dev: ## Startet die Entwicklungsumgebung
	$(DOCKER_COMPOSE) up

dev-bg: ## Startet die Umgebung im Hintergrund
	$(DOCKER_COMPOSE) up -d

down: ## Stoppt die Container
	$(DOCKER_COMPOSE) down

shell: ## Öffnet eine Shell im Container
	$(DOCKER_EXEC) bash

logs: ## Zeigt die Logs
	$(DOCKER_COMPOSE) logs -f app

ps: ## Status der Container
	$(DOCKER_COMPOSE) ps

# Tests
test: ## Alle Tests
	$(PYTEST) tests/ -v

test-unit: ## Nur Unit-Tests
	$(PYTEST) tests/unit/ -v

test-integration: ## Integrationstests
	$(PYTEST) tests/integration/ -v

test-e2e: ## End-to-End-Tests
	$(PYTEST) tests/e2e/ -v

test-cov: ## Tests mit Abdeckung
	$(PYTEST) tests/ -v --cov=src --cov-report=html --cov-report=term

# Codequalität
lint: ## Linting mit ruff
	$(DOCKER_EXEC) ruff check src/ tests/

lint-fix: ## Linting mit Auto-Fix
	$(DOCKER_EXEC) ruff check --fix src/ tests/

format: ## Formatierung mit ruff
	$(DOCKER_EXEC) ruff format src/ tests/
	$(DOCKER_EXEC) ruff check --fix --select I src/ tests/

format-check: ## Prüft die Formatierung
	$(DOCKER_EXEC) ruff format --check src/ tests/
	$(DOCKER_EXEC) ruff check --select I src/ tests/

type-check: ## Typprüfung mit mypy
	$(DOCKER_EXEC) mypy src/

security-check: ## Sicherheitsanalyse mit bandit
	$(DOCKER_EXEC) bandit -r src/ -ll

deps-audit: ## Audit der Abhängigkeiten
	$(DOCKER_EXEC) sh -c "pip install pip-audit && pip-audit"

quality: lint type-check security-check ## Alle Qualitätsprüfungen

# Datenbank
db-shell: ## PostgreSQL-Shell
	$(DOCKER_COMPOSE) exec db psql -U user -d myproject

db-migrate: ## Erstellt eine neue Migration
	$(DOCKER_EXEC) alembic revision --autogenerate -m "$(msg)"

db-upgrade: ## Wendet die Migrationen an
	$(DOCKER_EXEC) alembic upgrade head

db-downgrade: ## Rollback der letzten Migration
	$(DOCKER_EXEC) alembic downgrade -1

db-reset: ## Vollständiges Zurücksetzen der DB
	$(DOCKER_COMPOSE) down -v
	$(DOCKER_COMPOSE) up -d db
	sleep 2
	$(DOCKER_EXEC) alembic upgrade head

db-seed: ## Testdaten einspielen
	$(PYTHON) scripts/seed_data.py

# Aufräumen
clean: ## Temporäre Dateien entfernen
	find . -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null || true
	find . -type f -name "*.pyc" -delete
	find . -type f -name "*.pyo" -delete
	find . -type d -name "*.egg-info" -exec rm -rf {} + 2>/dev/null || true
	rm -rf .pytest_cache .mypy_cache .ruff_cache htmlcov .coverage

clean-all: clean down ## Vollständiges Aufräumen
	$(DOCKER_COMPOSE) down -v
	rm -rf .venv
```

## Pre-commit Hooks

### Konfiguration

```yaml
# .pre-commit-config.yaml
repos:
  - repo: https://github.com/pre-commit/pre-commit-hooks
    rev: v6.0.0
    hooks:
      - id: trailing-whitespace
      - id: end-of-file-fixer
      - id: check-yaml
      - id: check-added-large-files
      - id: check-json
      - id: check-toml
      - id: check-merge-conflict
      - id: debug-statements

  - repo: https://github.com/astral-sh/ruff-pre-commit
    rev: v0.17.8
    hooks:
      - id: ruff-check
        args: [--fix, --exit-non-zero-on-fix]
      - id: ruff-format

  - repo: https://github.com/pre-commit/mirrors-mypy
    rev: v2.5.0
    hooks:
      - id: mypy
        files: ^src/
        additional_dependencies: [pydantic, 'sqlalchemy>=2.1']

  - repo: https://github.com/PyCQA/bandit
    rev: 1.9.4
    hooks:
      - id: bandit
        args: [-ll, -r, src/]
```

```bash
# Installation
pip install pre-commit

# Hooks einrichten
pre-commit install

# Manuell auf alle Dateien anwenden
pre-commit run --all-files

# Hooks aktualisieren
pre-commit autoupdate
```

## Linting & Formatting

### Ruff (empfohlen - schnell)

```toml
# pyproject.toml oder ruff.toml
[tool.ruff]
line-length = 88
target-version = "py314"

[tool.ruff.lint]
select = [
    "E",   # pycodestyle errors
    "W",   # pycodestyle warnings
    "F",   # pyflakes
    "I",   # isort
    "N",   # pep8-naming
    "UP",  # pyupgrade
    "B",   # flake8-bugbear
    "C4",  # flake8-comprehensions
    "DTZ", # flake8-datetimez
    "T10", # flake8-debugger
    "EM",  # flake8-errmsg
    "ISC", # flake8-implicit-str-concat
    "ICN", # flake8-import-conventions
    "PIE", # flake8-pie
    "PT",  # flake8-pytest-style
    "Q",   # flake8-quotes
    "RSE", # flake8-raise
    "RET", # flake8-return
    "SIM", # flake8-simplify
    "TID", # flake8-tidy-imports
    "ARG", # flake8-unused-arguments
    "PTH", # flake8-use-pathlib
    "ERA", # eradicate
    "PL",  # pylint
    "RUF", # ruff-specific
]

ignore = [
    "E501",  # line too long (übernimmt ruff format)
    "PLR0913",  # too many arguments
]

[tool.ruff.lint.per-file-ignores]
"tests/**/*.py" = [
    "PLR2004",  # magic values in tests OK
    "S101",     # assert in tests OK
]
```

```bash
# Befehle
ruff check .              # Check
ruff check --fix .        # Fix auto
ruff format .             # Formatieren (ersetzt Black und, mit Regel I, isort)
```

## Typprüfung

### mypy

```toml
# mypy.ini oder pyproject.toml
[tool.mypy]
python_version = "3.14"
strict = true
warn_return_any = true
warn_unused_configs = true
disallow_untyped_defs = true
disallow_any_generics = true
check_untyped_defs = true
no_implicit_optional = true
warn_redundant_casts = true
warn_unused_ignores = true
warn_no_return = true
warn_unreachable = true
strict_equality = true

[[tool.mypy.overrides]]
module = "tests.*"
disallow_untyped_defs = false

[[tool.mypy.overrides]]
module = "celery.*"
ignore_missing_imports = true
```

```bash
# Befehle
mypy src/                 # Check types
mypy --strict src/        # Strict-Modus
mypy --install-types      # Fehlende Stubs installieren
```

## Tests

### Pytest

```bash
# Installation
pip install pytest pytest-cov pytest-asyncio

# Alle Tests ausführen
pytest

# Mit Abdeckung
pytest --cov=src --cov-report=html

# Ein bestimmter Test
pytest tests/unit/test_user.py::test_create_user

# Ausführlicher Modus
pytest -vv

# Beim ersten Fehler abbrechen
pytest -x
```

Konfiguration:

```toml
[tool.pytest.ini_options]
testpaths = ["tests"]
python_files = ["test_*.py"]
python_classes = ["Test*"]
python_functions = ["test_*"]
addopts = "-ra -q --strict-markers"
markers = [
    "unit: Unit-Tests",
    "integration: Integrationstests",
    "e2e: End-to-End-Tests",
    "slow: Langsame Tests",
]
```

## Sicherheit

### Bandit

```ini
# .bandit
[bandit]
exclude = /tests,/scripts
skips = B101,B601
```

```bash
# Befehle
bandit -r src/            # Scan
bandit -r src/ -ll        # Nur high/medium
bandit -r src/ -f json -o report.json  # JSON-Format
```

### Safety (Audit der Abhängigkeiten)

```bash
# Scan des Projekts (Konto erforderlich)
safety scan

# In der CI, mit einem API-Schlüssel
safety --key "$SAFETY_API_KEY" scan
```

## CI/CD

### GitHub Actions

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  test:
    runs-on: ubuntu-latest

    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test
          POSTGRES_DB: test_db
        ports:
          - 5432:5432
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

      redis:
        image: redis:7
        ports:
          - 6379:6379

    steps:
      - uses: actions/checkout@v7

      - name: Set up Python
        uses: actions/setup-python@v7
        with:
          python-version: '3.14'

      - name: Install Poetry
        run: |
          curl -sSL https://install.python-poetry.org | python3 -
          echo "$HOME/.local/bin" >> $GITHUB_PATH

      - name: Install dependencies
        run: poetry install

      - name: Lint with ruff
        run: poetry run ruff check src/ tests/

      - name: Type check with mypy
        run: poetry run mypy src/

      - name: Security check with bandit
        run: poetry run bandit -r src/ -ll

      - name: Run tests
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/test_db
          REDIS_URL: redis://localhost:6379/0
        run: |
          poetry run pytest tests/ -v --cov=src --cov-report=xml

      - name: Upload coverage
        uses: codecov/codecov-action@v7
        with:
          files: ./coverage.xml
```

## Vollständige Konfiguration

### Vollständige pyproject.toml

```toml
# pyproject.toml
[tool.poetry]
name = "myproject"
version = "0.1.0"
description = ""
authors = ["Author <author@example.com>"]

[tool.poetry.dependencies]
python = "^3.14"
fastapi = "^0.168.0"
uvicorn = {extras = ["standard"], version = "^0.58.0"}
sqlalchemy = {extras = ["asyncio"], version = "^2.1.0"}
alembic = "^1.20.0"
pydantic = "^2.14.0"
pydantic-settings = "^2.16.0"
asyncpg = "^0.32.0"
redis = "^8.0.0"
celery = "^5.7.0"
pyjwt = {extras = ["crypto"], version = "^2.13.0"}
pwdlib = {extras = ["argon2"], version = "^0.4.0"}
python-multipart = "^0.0.32"

[tool.poetry.group.dev.dependencies]
pytest = "^9.0.0"
pytest-cov = "^7.0.0"
pytest-mock = "^3.17.0"
pytest-asyncio = "^1.5.0"
ruff = "^0.17.0"
mypy = "^2.5.0"
bandit = "^1.9.0"
pre-commit = "^4.7.0"

[tool.mypy]
python_version = "3.14"
strict = true

[tool.ruff]
line-length = 88
target-version = "py314"

[tool.pytest.ini_options]
testpaths = ["tests"]
python_files = ["test_*.py"]
addopts = "-v --strict-markers"

[tool.coverage.run]
source = ["src"]
omit = ["*/tests/*", "*/migrations/*"]

[tool.coverage.report]
exclude_lines = [
    "pragma: no cover",
    "def __repr__",
    "raise AssertionError",
    "raise NotImplementedError",
    "if __name__ == .__main__.:",
]

[build-system]
requires = ["poetry-core"]
build-backend = "poetry.core.masonry.api"
```

## Checkliste Tooling

- [ ] Poetry oder uv eingerichtet
- [ ] pyenv zur Verwaltung der Python-Versionen
- [ ] Docker- und docker-compose-Setup
- [ ] Makefile mit Docker-Befehlen
- [ ] Pre-commit-Hooks eingerichtet
- [ ] Ruff für das Linting
- [ ] ruff format für Formatierung und Imports
- [ ] mypy für die Typprüfung
- [ ] Bandit für die Sicherheit
- [ ] CI/CD eingerichtet (GitHub Actions)
- [ ] Vollständige Python-.gitignore
