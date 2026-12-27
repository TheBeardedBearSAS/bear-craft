# Docker & Hadolint

## Overview

Using **Docker is MANDATORY** for the whole project. No command may be run directly on the local machine.

> **Global user reminder (CLAUDE.md):**
> - ALWAYS use docker for commands to abstract away the local env
> - Do not store files in /tmp

> **References:**
> - `01-symfony-best-practices.md` - Symfony standards
> - `08-quality-tools.md` - Quality validation
> - `07-testing-tdd-bdd.md` - Testing with Docker

---

## Table of contents

1. [Mandatory Docker rules](#mandatory-docker-rules)
2. [Docker structure](#docker-structure)
3. [Mandatory Makefile](#mandatory-makefile)
4. [Hadolint configuration](#hadolint-configuration)
5. [Dockerfile best practices](#dockerfile-best-practices)
6. [Docker Compose](#docker-compose)
7. [Validation checklist](#validation-checklist)

---

## Mandatory Docker rules

### 1. EVERYTHING goes through Docker

```bash
# ❌ FORBIDDEN: direct commands
php bin/console cache:clear
composer install
npm run dev

# ✅ MANDATORY: through Docker
make console CMD="cache:clear"
make composer-install
make npm-dev
```

### 2. EVERYTHING goes through the Makefile

```bash
# ❌ FORBIDDEN: docker-compose directly
docker-compose exec php bin/console cache:clear

# ✅ MANDATORY: through the Makefile
make console CMD="cache:clear"
```

### 3. No local files in /tmp

```bash
# ❌ FORBIDDEN
docker-compose exec php php -r "file_put_contents('/tmp/export.csv', 'data');"

# ✅ MANDATORY: mounted volumes
docker-compose exec php php -r "file_put_contents('/app/var/export.csv', 'data');"
```

---

## Docker structure

```
acme-symfony/
├── Dockerfile                      # Production
├── Dockerfile.dev                  # Development
├── docker-compose.yml              # Services
├── compose.override.yaml           # Local overrides
├── Makefile                        # Mandatory commands
├── .hadolint.yaml                  # Configuration Hadolint
└── docker/
    ├── nginx/
    │   └── nginx.conf
    ├── php/
    │   ├── php.ini
    │   ├── php-fpm.conf
    │   └── www.conf
    └── postgres/
        └── init.sql
```

---

## Mandatory Makefile

### Full Makefile

```makefile
# Makefile - Acme Travel
# All commands MUST go through this Makefile

.DEFAULT_GOAL := help
.PHONY: help

# Colors for the help output
CYAN := \033[36m
RESET := \033[0m

##
## 🚀 MAIN COMMANDS
##

help: ## Show the help
	@grep -E '(^[a-zA-Z_-]+:.*?##.*$$)|(^##)' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[32m%-30s\033[0m %s\n", $$1, $$2}' | sed -e 's/\[32m##/[33m/'

##
## 🐳 DOCKER
##

build: ## Build the Docker images
	docker-compose build --pull

up: ## Start the containers
	docker-compose up -d

down: ## Stop the containers
	docker-compose down

restart: down up ## Restart the containers

ps: ## List the containers
	docker-compose ps

logs: ## Show the logs
	docker-compose logs -f

logs-php: ## PHP logs only
	docker-compose logs -f php

logs-nginx: ## Nginx logs only
	docker-compose logs -f nginx

shell: ## Shell in the PHP container
	docker-compose exec php sh

shell-root: ## Root shell in the PHP container
	docker-compose exec -u root php sh

##
## 📦 COMPOSER
##

composer-install: ## Install Composer dependencies
	docker-compose exec php composer install

composer-update: ## Update Composer dependencies
	docker-compose exec php composer update

composer-require: ## Install a package (usage: make composer-require PKG=vendor/package)
	docker-compose exec php composer require $(PKG)

composer-require-dev: ## Install a dev package
	docker-compose exec php composer require --dev $(PKG)

##
## 📦 NPM
##

npm-install: ## Install NPM dependencies
	docker-compose exec php npm install

npm-dev: ## Build the assets (dev)
	docker-compose exec php npm run dev

npm-watch: ## Watch the assets
	docker-compose exec php npm run watch

npm-build: ## Build the assets (prod)
	docker-compose exec php npm run build

##
## 🎯 SYMFONY
##

console: ## Run a Symfony command (usage: make console CMD="cache:clear")
	docker-compose exec php bin/console $(CMD)

cc: ## Clear cache
	docker-compose exec php bin/console cache:clear

cache-warmup: ## Warm up the cache
	docker-compose exec php bin/console cache:warmup

fixtures: ## Load the fixtures
	docker-compose exec php bin/console doctrine:fixtures:load --no-interaction

migration-diff: ## Generate a migration
	docker-compose exec php bin/console doctrine:migrations:diff

migration-migrate: ## Run the migrations
	docker-compose exec php bin/console doctrine:migrations:migrate --no-interaction

migration-rollback: ## Roll back the last migration
	docker-compose exec php bin/console doctrine:migrations:migrate prev --no-interaction

##
## 🧪 TESTS
##

test: ## Run all tests
	docker-compose exec php vendor/bin/phpunit

test-unit: ## Unit tests only
	docker-compose exec php vendor/bin/phpunit --testsuite=unit

test-integration: ## Integration tests
	docker-compose exec php vendor/bin/phpunit --testsuite=integration

test-functional: ## Functional tests
	docker-compose exec php vendor/bin/phpunit --testsuite=functional

test-coverage: ## Generate coverage
	docker-compose exec php vendor/bin/phpunit --coverage-html var/coverage

behat: ## Run Behat tests
	docker-compose exec php vendor/bin/behat

infection: ## Mutation testing
	docker-compose exec php vendor/bin/infection --min-msi=80 --min-covered-msi=90

##
## 🔍 QUALITY
##

phpstan: ## PHPStan analysis
	docker-compose exec php vendor/bin/phpstan analyse

phpstan-baseline: ## Generate the PHPStan baseline
	docker-compose exec php vendor/bin/phpstan analyse --generate-baseline

cs-fixer-dry: ## Check code style (dry-run)
	docker-compose exec php vendor/bin/php-cs-fixer fix --dry-run --diff

cs-fixer: ## Fix code style
	docker-compose exec php vendor/bin/php-cs-fixer fix

rector-dry: ## Check Rector (dry-run)
	docker-compose exec php vendor/bin/rector process --dry-run

rector: ## Apply Rector
	docker-compose exec php vendor/bin/rector process

deptrac: ## Architecture analysis
	docker-compose exec php vendor/bin/deptrac analyze

phpcpd: ## Detect code duplication
	docker-compose exec php vendor/bin/phpcpd src/

phpmetrics: ## Generate metrics
	docker-compose exec php vendor/bin/phpmetrics --report-html=var/phpmetrics src/

hadolint: ## Validate the Dockerfiles
	docker run --rm -i hadolint/hadolint < Dockerfile
	docker run --rm -i hadolint/hadolint < Dockerfile.dev

quality: phpstan cs-fixer-dry rector-dry deptrac phpcpd ## Run all quality checks

quality-fix: cs-fixer rector ## Apply automatic fixes

##
## 🗄️ DATABASE
##

db-create: ## Create the database
	docker-compose exec php bin/console doctrine:database:create --if-not-exists

db-drop: ## Drop the database
	docker-compose exec php bin/console doctrine:database:drop --force --if-exists

db-reset: db-drop db-create migration-migrate fixtures ## Full database reset

db-validate: ## Validate the Doctrine mapping
	docker-compose exec php bin/console doctrine:schema:validate

##
## 🔒 SECURITY
##

security-check: ## Check for vulnerabilities
	docker-compose exec php composer audit

##
## 🧹 CLEANUP
##

clean: ## Clean generated files
	docker-compose exec php rm -rf var/cache/* var/log/*

clean-all: clean ## Full cleanup
	docker-compose exec php rm -rf vendor/ node_modules/
	docker-compose down -v

##
## 🚀 CI/CD
##

ci: build up composer-install npm-install db-reset quality test ## Full CI pipeline

ci-fast: quality test ## Fast CI pipeline (no setup)

##
## 📊 MONITORING
##

stats: ## Project statistics
	@echo "$(CYAN)Lines of code:$(RESET)"
	@docker-compose exec php find src -name '*.php' | xargs wc -l | tail -1
	@echo "$(CYAN)Number of tests:$(RESET)"
	@docker-compose exec php find tests -name '*Test.php' | wc -l
	@echo "$(CYAN)Current coverage:$(RESET)"
	@docker-compose exec php vendor/bin/phpunit --coverage-text | grep "Lines:"
```

### Using the Makefile

```bash
# Project startup
make build
make up
make composer-install
make npm-install
make db-reset

# Daily development
make console CMD="make:entity Participant"
make migration-diff
make migration-migrate
make test

# Code quality
make quality
make quality-fix

# CI
make ci
```

---

## Hadolint configuration

### .hadolint.yaml

```yaml
# .hadolint.yaml - Hadolint configuration for Acme Travel

# Ignore some rules if needed
ignored:
  # DL3008: Pin versions apt packages - OK in dev
  # - DL3008

# Strict rules
failure-threshold: warning

# Trusted registries
trustedRegistries:
  - docker.io
  - ghcr.io

# Mandatory labels
label-schema:
  author: required
  version: required
  description: required
```

### Hadolint validation

```bash
# Through the Makefile (MANDATORY)
make hadolint

# Direct (for debugging only)
docker run --rm -i hadolint/hadolint < Dockerfile
```

---

## Dockerfile best practices

### Dockerfile (Production)

```dockerfile
# Dockerfile - Production - Acme Travel
# Validated by Hadolint

# Mandatory metadata
# hadolint ignore=DL3006
FROM php:8.5-fpm-alpine AS base

LABEL author="The Bearded Bear"
LABEL version="1.0.0"
LABEL description="Acme Travel - Symfony 8.2 application"

# ✅ Hadolint good practices
# 1. Use a specific version
# 2. Combine RUN commands
# 3. Clean the APK cache
# 4. Non-root user

# Install system dependencies
RUN apk add --no-cache \
        postgresql-dev \
        icu-dev \
        libzip-dev \
        oniguruma-dev \
        git \
        unzip \
    && apk add --no-cache --virtual .build-deps \
        $PHPIZE_DEPS \
    # PHP extensions
    && docker-php-ext-install \
        pdo_pgsql \
        intl \
        zip \
    # Redis
    && pecl install redis-6.3.0 \
    && docker-php-ext-enable redis \
    # Cleanup
    && apk del .build-deps \
    && rm -rf /tmp/pear

# PHP configuration (production)
COPY docker/php/php.ini /usr/local/etc/php/conf.d/custom.ini
COPY docker/php/php-fpm.conf /usr/local/etc/php-fpm.d/zz-custom.conf

# Composer (pinned version)
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# Workdir
WORKDIR /app

# Non-root user
RUN addgroup -g 1000 appgroup \
    && adduser -D -u 1000 -G appgroup appuser \
    && chown -R appuser:appgroup /app

USER appuser

# Copy files
COPY --chown=appuser:appgroup composer.json composer.lock symfony.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist

COPY --chown=appuser:appgroup . .

# Production Composer optimizations
RUN composer dump-autoload --optimize --classmap-authoritative \
    && composer check-platform-reqs

# Healthcheck
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
    CMD php-fpm -t || exit 1

EXPOSE 9000

CMD ["php-fpm"]
```

### Dockerfile.dev (Development)

```dockerfile
# Dockerfile.dev - Development - Acme Travel

FROM php:8.5-fpm-alpine

LABEL author="The Bearded Bear"
LABEL version="1.0.0-dev"
LABEL description="Acme Travel - Dev Environment"

# Install dependencies + dev tools
RUN apk add --no-cache \
        postgresql-dev \
        icu-dev \
        libzip-dev \
        oniguruma-dev \
        git \
        unzip \
        npm \
        nodejs \
    && apk add --no-cache --virtual .build-deps \
        $PHPIZE_DEPS \
        linux-headers \
    # PHP extensions
    && docker-php-ext-install \
        pdo_pgsql \
        intl \
        zip \
    # Redis
    && pecl install redis-6.3.0 \
    && docker-php-ext-enable redis \
    # Xdebug (dev only)
    && pecl install xdebug-3.5.0 \
    && docker-php-ext-enable xdebug \
    # Cleanup
    && apk del .build-deps \
    && rm -rf /tmp/pear

# PHP dev configuration
COPY docker/php/php.ini /usr/local/etc/php/conf.d/custom.ini
COPY docker/php/xdebug.ini /usr/local/etc/php/conf.d/xdebug.ini

# Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app

# Non-root user
RUN addgroup -g 1000 appgroup \
    && adduser -D -u 1000 -G appgroup appuser \
    && chown -R appuser:appgroup /app

USER appuser

# No COPY in dev (mounted volume)

EXPOSE 9000

CMD ["php-fpm"]
```

### Hadolint rules applied

| Rule | Description | How it is applied |
|-------|-------------|-------------|
| **DL3006** | Always tag image version | `php:8.5-fpm-alpine` |
| **DL3008** | Pin apt/apk packages | Versioned PHP extensions |
| **DL3009** | Delete apt cache | `rm -rf /tmp/pear` |
| **DL3013** | Pin pip versions | N/A (no Python) |
| **DL3018** | Pin apk packages | `redis-6.3.0`, `xdebug-3.5.0` |
| **DL3020** | Use COPY not ADD | `COPY` used everywhere |
| **DL3025** | Use CMD/ENTRYPOINT array | `CMD ["php-fpm"]` |
| **DL4006** | Set SHELL option | Alpine uses sh |
| **SC2046** | Quote to prevent splitting | Variables are quoted |

---

## Docker Compose

### docker-compose.yml (Production-ready)

```yaml
services:
  # PHP-FPM
  php:
    build:
      context: .
      dockerfile: Dockerfile.dev
      target: base
    container_name: acme_php
    restart: unless-stopped
    volumes:
      - ./:/app:cached
      - php_var:/app/var
    environment:
      APP_ENV: dev
      DATABASE_URL: postgresql://acme:acme@postgres:5432/acme?serverVersion=16&charset=utf8
      REDIS_URL: redis://redis:6379
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    networks:
      - acme_network
    healthcheck:
      test: ["CMD", "php-fpm", "-t"]
      interval: 30s
      timeout: 3s
      retries: 3
      start_period: 40s

  # Nginx
  nginx:
    image: nginx:1.30-alpine
    container_name: acme_nginx
    restart: unless-stopped
    ports:
      - "8080:80"
    volumes:
      - ./public:/app/public:ro
      - ./docker/nginx/nginx.conf:/etc/nginx/conf.d/default.conf:ro
    depends_on:
      php:
        condition: service_healthy
    networks:
      - acme_network
    healthcheck:
      test: ["CMD", "wget", "--quiet", "--tries=1", "--spider", "http://localhost/health"]
      interval: 30s
      timeout: 3s
      retries: 3

  # PostgreSQL
  postgres:
    image: postgres:16-alpine
    container_name: acme_postgres
    restart: unless-stopped
    ports:
      - "5432:5432"
    environment:
      POSTGRES_DB: acme
      POSTGRES_USER: acme
      POSTGRES_PASSWORD: acme
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./docker/postgres/init.sql:/docker-entrypoint-initdb.d/init.sql:ro
    networks:
      - acme_network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U acme"]
      interval: 10s
      timeout: 5s
      retries: 5

  # Redis
  redis:
    image: redis:7-alpine
    container_name: acme_redis
    restart: unless-stopped
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    networks:
      - acme_network
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 3s
      retries: 5
    command: redis-server --appendonly yes

  # MailHog (dev only)
  mailhog:
    image: mailhog/mailhog:v1.0.1
    container_name: acme_mailhog
    restart: unless-stopped
    ports:
      - "8025:8025"  # Web UI
      - "1025:1025"  # SMTP
    networks:
      - acme_network

volumes:
  postgres_data:
    driver: local
  redis_data:
    driver: local
  php_var:
    driver: local

networks:
  acme_network:
    driver: bridge
```

### compose.override.yaml (Local)

```yaml
# Local overrides (gitignored)
services:
  php:
    environment:
      # Xdebug
      XDEBUG_MODE: debug
      XDEBUG_CLIENT_HOST: host.docker.internal
      XDEBUG_CLIENT_PORT: 9003

  nginx:
    # Custom ports
    ports:
      - "80:80"
```

---

## Validation checklist

### Before each commit

- [ ] **Makefile:** All commands go through `make`
- [ ] **Hadolint:** `make hadolint` passes with no error
- [ ] **Docker:** No direct commands (php, composer, npm)
- [ ] **Volumes:** No files in `/tmp`
- [ ] **Images:** Pinned versions (no `latest`)
- [ ] **User:** Non-root containers
- [ ] **Healthchecks:** Configured for every service
- [ ] **Networks:** Services isolated in a network

### Hadolint validation

```bash
# ✅ Must pass
make hadolint

# Expected output:
# Validating Dockerfile...
# ✅ No issues found
# Validating Dockerfile.dev...
# ✅ No issues found
```

### Docker tests

```bash
# Build and start
make build
make up

# Check services
make ps

# Should display:
#       Name                     State          Ports
# acme_php         Up (healthy)   9000/tcp
# acme_nginx       Up (healthy)   0.0.0.0:8080->80/tcp
# acme_postgres    Up (healthy)   0.0.0.0:5432->5432/tcp
# acme_redis       Up (healthy)   0.0.0.0:6379->6379/tcp
```

---

## Forbidden commands

```bash
# ❌ FORBIDDEN (NEVER USE)
php bin/console cache:clear
composer install
npm run dev
./vendor/bin/phpunit
psql -U acme

# ✅ MANDATORY (ALWAYS USE)
make console CMD="cache:clear"
make composer-install
make npm-dev
make test
make shell  # then psql
```

---

## Resources

- **Documentation:** [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- **Hadolint:** [GitHub](https://github.com/hadolint/hadolint)
- **Composer Docker:** [Official Image](https://hub.docker.com/_/composer)
- **PHP Docker:** [Official Image](https://hub.docker.com/_/php)

---

**Last updated:** 2025-01-26
**Version:** 1.0.0
**Author:** The Bearded Bear
