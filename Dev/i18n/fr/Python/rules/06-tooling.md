# Outils de Développement Python

> **Version de référence :** Python **3.15 (stable, 3.15.3+)**, socle 3.14.11 — Ruff 0.17+, pytest 9.x (fin du support Python 3.9).
> **⚠ JIT (PEP 744) :** toujours expérimental en Python 3.15, **désactivé par défaut**. Ne pas en dépendre en production.

## Package Management

### Poetry (Recommandé)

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

# Commandes de base
poetry init                 # Initialiser un nouveau projet
poetry install             # Installer les dépendances
poetry add fastapi         # Ajouter une dépendance
poetry add --group dev pytest  # Ajouter une dépendance dev
poetry remove requests     # Supprimer une dépendance
poetry update              # Mettre à jour les dépendances
poetry lock                # Générer poetry.lock
eval $(poetry env activate)  # Activer l'environnement virtuel
poetry run python script.py  # Exécuter un script
poetry self add poetry-plugin-export  # Requis pour export (Poetry 2.0+)
poetry export -f requirements.txt --output requirements.txt  # Export requirements
```

### uv (Alternative Moderne)

```bash
# Installation
curl -LsSf https://astral.sh/uv/install.sh | sh

# Commandes
uv init                    # Initialiser projet
uv add fastapi            # Ajouter dépendance
uv sync                   # Synchroniser dépendances
uv run python script.py   # Exécuter script
uv lock                   # Lock dépendances

# Plus rapide que Poetry, compatible pyproject.toml
```

## Python Version Management

### pyenv

```bash
# Installation (Linux/macOS)
curl https://pyenv.run | bash

# Configuration ~/.bashrc ou ~/.zshrc
export PATH="$HOME/.pyenv/bin:$PATH"
eval "$(pyenv init -)"
eval "$(pyenv virtualenv-init -)"

# Commandes
pyenv install 3.14.11      # Installer Python 3.14.11
pyenv versions            # Lister versions installées
pyenv global 3.14.11       # Version globale
pyenv local 3.14.11        # Version pour projet (créé .python-version)
pyenv shell 3.14.11        # Version pour session shell

# Créer virtual env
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
      - /app/.venv  # Exclure le venv local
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

help: ## Affiche cette aide
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

setup: ## Configuration initiale du projet
	cp .env.example .env
	$(DOCKER_COMPOSE) build
	$(DOCKER_COMPOSE) up -d
	$(POETRY) install
	$(DOCKER_COMPOSE) exec app alembic upgrade head

install: ## Installation des dépendances
	$(DOCKER_COMPOSE) build
	$(POETRY) install

dev: ## Lance l'environnement de développement
	$(DOCKER_COMPOSE) up

dev-bg: ## Lance l'environnement en background
	$(DOCKER_COMPOSE) up -d

down: ## Arrête les containers
	$(DOCKER_COMPOSE) down

shell: ## Ouvre un shell dans le container
	$(DOCKER_EXEC) bash

logs: ## Affiche les logs
	$(DOCKER_COMPOSE) logs -f app

ps: ## État des containers
	$(DOCKER_COMPOSE) ps

# Tests
test: ## Tous les tests
	$(PYTEST) tests/ -v

test-unit: ## Tests unitaires uniquement
	$(PYTEST) tests/unit/ -v

test-integration: ## Tests d'intégration
	$(PYTEST) tests/integration/ -v

test-e2e: ## Tests end-to-end
	$(PYTEST) tests/e2e/ -v

test-cov: ## Tests avec couverture
	$(PYTEST) tests/ -v --cov=src --cov-report=html --cov-report=term

# Qualité de code
lint: ## Linting avec ruff
	$(DOCKER_EXEC) ruff check src/ tests/

lint-fix: ## Linting avec auto-fix
	$(DOCKER_EXEC) ruff check --fix src/ tests/

format: ## Formatage avec ruff
	$(DOCKER_EXEC) ruff format src/ tests/
	$(DOCKER_EXEC) ruff check --fix --select I src/ tests/

format-check: ## Vérifie le formatage
	$(DOCKER_EXEC) ruff format --check src/ tests/
	$(DOCKER_EXEC) ruff check --select I src/ tests/

type-check: ## Vérification des types avec mypy
	$(DOCKER_EXEC) mypy src/

security-check: ## Analyse de sécurité avec bandit
	$(DOCKER_EXEC) bandit -r src/ -ll

deps-audit: ## Audit des dépendances
	$(DOCKER_EXEC) sh -c "pip install pip-audit && pip-audit"

quality: lint type-check security-check ## Tous les checks de qualité

# Base de données
db-shell: ## Shell PostgreSQL
	$(DOCKER_COMPOSE) exec db psql -U user -d myproject

db-migrate: ## Crée une nouvelle migration
	$(DOCKER_EXEC) alembic revision --autogenerate -m "$(msg)"

db-upgrade: ## Applique les migrations
	$(DOCKER_EXEC) alembic upgrade head

db-downgrade: ## Rollback dernière migration
	$(DOCKER_EXEC) alembic downgrade -1

db-reset: ## Reset complet de la DB
	$(DOCKER_COMPOSE) down -v
	$(DOCKER_COMPOSE) up -d db
	sleep 2
	$(DOCKER_EXEC) alembic upgrade head

db-seed: ## Seed data
	$(PYTHON) scripts/seed_data.py

# Nettoyage
clean: ## Nettoyage des fichiers temporaires
	find . -type d -name __pycache__ -exec rm -rf {} + 2>/dev/null || true
	find . -type f -name "*.pyc" -delete
	find . -type f -name "*.pyo" -delete
	find . -type d -name "*.egg-info" -exec rm -rf {} + 2>/dev/null || true
	rm -rf .pytest_cache .mypy_cache .ruff_cache htmlcov .coverage

clean-all: clean down ## Nettoyage complet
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

# Run manuellement sur tous les fichiers
pre-commit run --all-files

# Update hooks
pre-commit autoupdate
```

## Linting & Formatting

### Ruff (Recommandé - Rapide)

```toml
# pyproject.toml ou ruff.toml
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
    "E501",  # line too long (géré par ruff format)
    "PLR0913",  # too many arguments
]

[tool.ruff.lint.per-file-ignores]
"tests/**/*.py" = [
    "PLR2004",  # magic values in tests OK
    "S101",     # assert in tests OK
]
```

```bash
# Commandes
ruff check .              # Check
ruff check --fix .        # Fix auto
ruff format .             # Format (remplace Black et, avec la règle I, isort)
```

## Type Checking

### mypy

```toml
# mypy.ini ou pyproject.toml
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
# Commandes
mypy src/                 # Check types
mypy --strict src/        # Mode strict
mypy --install-types      # Installer stubs manquants
```

## Tests

### Pytest

```bash
# Installation
pip install pytest pytest-cov pytest-asyncio

# Lancer tous les tests
pytest

# Avec couverture
pytest --cov=src --cov-report=html

# Un test précis
pytest tests/unit/test_user.py::test_create_user

# Mode verbeux
pytest -vv

# Arrêter au premier échec
pytest -x
```

Configuration :

```toml
[tool.pytest.ini_options]
testpaths = ["tests"]
python_files = ["test_*.py"]
python_classes = ["Test*"]
python_functions = ["test_*"]
addopts = "-ra -q --strict-markers"
markers = [
    "unit: Tests unitaires",
    "integration: Tests d'intégration",
    "e2e: Tests de bout en bout",
    "slow: Tests lents",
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
# Commandes
bandit -r src/            # Scan
bandit -r src/ -ll        # Seulement high/medium
bandit -r src/ -f json -o report.json  # Format JSON
```

### Safety (Audit Dépendances)

```bash
# Scan du projet (compte requis)
safety scan

# En CI, avec une clé API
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

## Configuration Complète

### pyproject.toml complet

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

## Checklist Tooling

- [ ] Poetry ou uv configuré
- [ ] pyenv pour gestion versions Python
- [ ] Docker + docker-compose setup
- [ ] Makefile avec commandes Docker
- [ ] Pre-commit hooks configurés
- [ ] Ruff pour linting
- [ ] ruff format pour le formatage et les imports
- [ ] mypy pour type checking
- [ ] Bandit pour sécurité
- [ ] CI/CD configuré (GitHub Actions)
- [ ] .gitignore Python complet
