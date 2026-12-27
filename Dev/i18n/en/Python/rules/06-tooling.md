# Python Development Tools

> **Reference version:** Python **3.15 (stable, 3.15.3+)**, baseline 3.14.11 — Ruff 0.17+, pytest 9.x (ends Python 3.9 support).
> **⚠ JIT (PEP 744):** still experimental in Python 3.15, **disabled by default**. Do not rely on it in production.

## Package Management

### Poetry (Recommended)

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

# Basic commands
poetry init                 # Initialize a new project
poetry install             # Install the dependencies
poetry add fastapi         # Add a dependency
poetry add --group dev pytest  # Add a dev dependency
poetry remove requests     # Remove a dependency
poetry update              # Update the dependencies
poetry lock                # Generate poetry.lock
eval $(poetry env activate)  # Activate the virtual environment
poetry run python script.py  # Run a script
poetry self add poetry-plugin-export  # Required for export (Poetry 2.0+)
poetry export -f requirements.txt --output requirements.txt  # Export requirements
```

### uv (Modern Alternative)

```bash
# Installation
curl -LsSf https://astral.sh/uv/install.sh | sh

# Commands
uv init                    # Initialize a project
uv add fastapi            # Add a dependency
uv sync                   # Sync the dependencies
uv run python script.py   # Run a script
uv lock                   # Lock the dependencies

# Faster than Poetry, pyproject.toml compatible
```

## Python Version Management

### pyenv

```bash
# Installation (Linux/macOS)
curl https://pyenv.run | bash

# Configure ~/.bashrc or ~/.zshrc
export PATH="$HOME/.pyenv/bin:$PATH"
eval "$(pyenv init -)"
eval "$(pyenv virtualenv-init -)"

# Commands
pyenv install 3.14.11      # Install Python 3.14.11
pyenv versions            # List installed versions
pyenv global 3.14.11       # Global version
pyenv local 3.14.11        # Project version (creates .python-version)
pyenv shell 3.14.11        # Shell session version

# Create a virtual env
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
      - /app/.venv  # Exclude the local venv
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

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

setup: ## Initial project setup
	cp .env.example .env
	$(DOCKER_COMPOSE) build
	$(DOCKER_COMPOSE) up -d
	$(POETRY) install
	$(DOCKER_COMPOSE) exec app alembic upgrade head

install: ## Install the dependencies
	$(DOCKER_COMPOSE) build
	$(POETRY) install

dev: ## Start the development environment
	$(DOCKER_COMPOSE) up

dev-bg: ## Start the environment in the background
	$(DOCKER_COMPOSE) up -d

down: ## Stop the containers
	$(DOCKER_COMPOSE) down

shell: ## Open a shell in the container
	$(DOCKER_EXEC) bash

logs: ## Show the logs
	$(DOCKER_COMPOSE) logs -f app

ps: ## Container status
	$(DOCKER_COMPOSE) ps

# Tests
test: ## All tests
	$(PYTEST) tests/ -v

test-unit: ## Unit tests only
	$(PYTEST) tests/unit/ -v

test-integration: ## Integration tests
	$(PYTEST) tests/integration/ -v

test-e2e: ## End-to-end tests
	$(PYTEST) tests/e2e/ -v

test-cov: ## Tests with coverage
	$(PYTEST) tests/ -v --cov=src --cov-report=html --cov-report=term

# Code quality
lint: ## Lint with ruff
	$(DOCKER_EXEC) ruff check src/ tests/

lint-fix: ## Lint with auto-fix
	$(DOCKER_EXEC) ruff check --fix src/ tests/

format: ## Format with ruff
	$(DOCKER_EXEC) ruff format src/ tests/
	$(DOCKER_EXEC) ruff check --fix --select I src/ tests/

format-check: ## Check formatting
	$(DOCKER_EXEC) ruff format --check src/ tests/
	$(DOCKER_EXEC) ruff check --select I src/ tests/

type-check: ## Type check with mypy
	$(DOCKER_EXEC) mypy src/

security-check: ## Security analysis with bandit
	$(DOCKER_EXEC) bandit -r src/ -ll

deps-audit: ## Dependency audit
	$(DOCKER_EXEC) sh -c "pip install pip-audit && pip-audit"

quality: lint type-check security-check ## All quality checks

# Database
db-shell: ## PostgreSQL shell
	$(DOCKER_COMPOSE) exec db psql -U user -d myproject

db-migrate: ## Create a new migration
	$(DOCKER_EXEC) alembic revision --autogenerate -m "$(msg)"

db-upgrade: ## Apply the migrations
	$(DOCKER_EXEC) alembic upgrade head

db-downgrade: ## Roll back the last migration
	$(DOCKER_EXEC) alembic downgrade -1

db-reset: ## Full DB reset
	$(DOCKER_COMPOSE) down -v
	$(DOCKER_COMPOSE) up -d db
	sleep 2
	$(DOCKER_EXEC) alembic upgrade head

db-seed: ## Seed data
	$(PYTHON) scripts/seed_data.py

# Cleanup
clean: ## Clean temporary files
	find . -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null || true
	find . -type f -name "*.pyc" -delete
	find . -type f -name "*.pyo" -delete
	find . -type d -name "*.egg-info" -exec rm -rf {} + 2>/dev/null || true
	rm -rf .pytest_cache .mypy_cache .ruff_cache htmlcov .coverage

clean-all: clean down ## Full cleanup
	$(DOCKER_COMPOSE) down -v
	rm -rf .venv
```

## Pre-commit Hooks

### Configuration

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

# Setup hooks
pre-commit install

# Run manually on all files
pre-commit run --all-files

# Update hooks
pre-commit autoupdate
```

## Linting & Formatting

### Ruff (Recommended - Fast)

```toml
# pyproject.toml or ruff.toml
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
    "E501",  # line too long (handled by ruff format)
    "PLR0913",  # too many arguments
]

[tool.ruff.lint.per-file-ignores]
"tests/**/*.py" = [
    "PLR2004",  # magic values in tests OK
    "S101",     # assert in tests OK
]
```

```bash
# Commands
ruff check .              # Check
ruff check --fix .        # Fix auto
ruff format .             # Format (replaces Black and, with rule I, isort)
```

## Type Checking

### mypy

```toml
# mypy.ini or pyproject.toml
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
# Commands
mypy src/                 # Check types
mypy --strict src/        # Strict mode
mypy --install-types      # Install missing stubs
```

## Tests

### Pytest

```bash
# Installation
pip install pytest pytest-cov pytest-asyncio

# Run all tests
pytest

# With coverage
pytest --cov=src --cov-report=html

# A specific test
pytest tests/unit/test_user.py::test_create_user

# Verbose mode
pytest -vv

# Stop at the first failure
pytest -x
```

Configuration:

```toml
[tool.pytest.ini_options]
testpaths = ["tests"]
python_files = ["test_*.py"]
python_classes = ["Test*"]
python_functions = ["test_*"]
addopts = "-ra -q --strict-markers"
markers = [
    "unit: Unit tests",
    "integration: Integration tests",
    "e2e: End-to-end tests",
    "slow: Slow tests",
]
```

## Security

### Bandit

```ini
# .bandit
[bandit]
exclude = /tests,/scripts
skips = B101,B601
```

```bash
# Commands
bandit -r src/            # Scan
bandit -r src/ -ll        # High/medium only
bandit -r src/ -f json -o report.json  # JSON format
```

### Safety (Dependency Audit)

```bash
# Scan the project (account required)
safety scan

# In CI, with an API key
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

## Complete Configuration

### Complete pyproject.toml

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

## Tooling Checklist

- [ ] Poetry or uv configured
- [ ] pyenv for Python version management
- [ ] Docker + docker-compose setup
- [ ] Makefile with Docker commands
- [ ] Pre-commit hooks configured
- [ ] Ruff for linting
- [ ] ruff format for formatting and imports
- [ ] mypy for type checking
- [ ] Bandit for security
- [ ] CI/CD configured (GitHub Actions)
- [ ] Complete Python .gitignore
