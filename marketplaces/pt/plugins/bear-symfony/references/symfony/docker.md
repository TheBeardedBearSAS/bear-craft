# Docker & Hadolint

## Visão geral

O uso do **Docker é OBRIGATÓRIO** em todo o projeto. Nenhum comando deve ser executado diretamente na máquina local.

> **Lembrete global do usuário (CLAUDE.md):**
> - SEMPRE usar docker nos comandos para se abstrair do ambiente local
> - Não armazenar arquivos em /tmp

> **Referências:**
> - `01-symfony-best-practices.md` - Padrões Symfony
> - `08-quality-tools.md` - Validação de qualidade
> - `07-testing-tdd-bdd.md` - Testes com Docker

---

## Índice

1. [Regras Docker obrigatórias](#regras-docker-obrigatórias)
2. [Estrutura Docker](#estrutura-docker)
3. [Makefile obrigatório](#makefile-obrigatório)
4. [Configuração do Hadolint](#configuração-do-hadolint)
5. [Boas práticas de Dockerfile](#boas-práticas-de-dockerfile)
6. [Docker Compose](#docker-compose)
7. [Checklist de validação](#checklist-de-validação)

---

## Regras Docker obrigatórias

### 1. TUDO passa pelo Docker

```bash
# ❌ PROIBIDO: comandos diretos
php bin/console cache:clear
composer install
npm run dev

# ✅ OBRIGATÓRIO: via Docker
make console CMD="cache:clear"
make composer-install
make npm-dev
```

### 2. TUDO passa pelo Makefile

```bash
# ❌ PROIBIDO: docker-compose diretamente
docker-compose exec php bin/console cache:clear

# ✅ OBRIGATÓRIO: via Makefile
make console CMD="cache:clear"
```

### 3. Nenhum arquivo local em /tmp

```bash
# ❌ PROIBIDO
docker-compose exec php php -r "file_put_contents('/tmp/export.csv', 'data');"

# ✅ OBRIGATÓRIO: volumes montados
docker-compose exec php php -r "file_put_contents('/app/var/export.csv', 'data');"
```

---

## Estrutura Docker

```
acme-symfony/
├── Dockerfile                      # Produção
├── Dockerfile.dev                  # Desenvolvimento
├── docker-compose.yml              # Serviços
├── compose.override.yaml           # Sobrescritas locais
├── Makefile                        # Comandos obrigatórios
├── .hadolint.yaml                  # Configuração do Hadolint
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

## Makefile obrigatório

### Makefile completo

```makefile
# Makefile - Acme Travel
# Todos os comandos DEVEM passar por este Makefile

.DEFAULT_GOAL := help
.PHONY: help

# Cores para a ajuda
CYAN := \033[36m
RESET := \033[0m

##
## 🚀 COMANDOS PRINCIPAIS
##

help: ## Exibe a ajuda
	@grep -E '(^[a-zA-Z_-]+:.*?##.*$$)|(^##)' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[32m%-30s\033[0m %s\n", $$1, $$2}' | sed -e 's/\[32m##/[33m/'

##
## 🐳 DOCKER
##

build: ## Constrói as imagens Docker
	docker-compose build --pull

up: ## Inicia os contêineres
	docker-compose up -d

down: ## Para os contêineres
	docker-compose down

restart: down up ## Reinicia os contêineres

ps: ## Lista os contêineres
	docker-compose ps

logs: ## Exibe os logs
	docker-compose logs -f

logs-php: ## Somente logs do PHP
	docker-compose logs -f php

logs-nginx: ## Somente logs do Nginx
	docker-compose logs -f nginx

shell: ## Shell no contêiner PHP
	docker-compose exec php sh

shell-root: ## Shell root no contêiner PHP
	docker-compose exec -u root php sh

##
## 📦 COMPOSER
##

composer-install: ## Instala as dependências do Composer
	docker-compose exec php composer install

composer-update: ## Atualiza as dependências do Composer
	docker-compose exec php composer update

composer-require: ## Instala um pacote (uso: make composer-require PKG=vendor/package)
	docker-compose exec php composer require $(PKG)

composer-require-dev: ## Instala um pacote de dev
	docker-compose exec php composer require --dev $(PKG)

##
## 📦 NPM
##

npm-install: ## Instala as dependências do NPM
	docker-compose exec php npm install

npm-dev: ## Compila os assets (dev)
	docker-compose exec php npm run dev

npm-watch: ## Observa os assets
	docker-compose exec php npm run watch

npm-build: ## Compila os assets (prod)
	docker-compose exec php npm run build

##
## 🎯 SYMFONY
##

console: ## Executa um comando Symfony (uso: make console CMD="cache:clear")
	docker-compose exec php bin/console $(CMD)

cc: ## Limpa o cache
	docker-compose exec php bin/console cache:clear

cache-warmup: ## Aquece o cache
	docker-compose exec php bin/console cache:warmup

fixtures: ## Carrega as fixtures
	docker-compose exec php bin/console doctrine:fixtures:load --no-interaction

migration-diff: ## Gera uma migração
	docker-compose exec php bin/console doctrine:migrations:diff

migration-migrate: ## Executa as migrações
	docker-compose exec php bin/console doctrine:migrations:migrate --no-interaction

migration-rollback: ## Reverte a última migração
	docker-compose exec php bin/console doctrine:migrations:migrate prev --no-interaction

##
## 🧪 TESTS
##

test: ## Executa todos os testes
	docker-compose exec php vendor/bin/phpunit

test-unit: ## Somente testes unitários
	docker-compose exec php vendor/bin/phpunit --testsuite=unit

test-integration: ## Testes de integração
	docker-compose exec php vendor/bin/phpunit --testsuite=integration

test-functional: ## Testes funcionais
	docker-compose exec php vendor/bin/phpunit --testsuite=functional

test-coverage: ## Gera a cobertura
	docker-compose exec php vendor/bin/phpunit --coverage-html var/coverage

behat: ## Executa os testes Behat
	docker-compose exec php vendor/bin/behat

infection: ## Mutation testing
	docker-compose exec php vendor/bin/infection --min-msi=80 --min-covered-msi=90

##
## 🔍 QUALIDADE
##

phpstan: ## Análise PHPStan
	docker-compose exec php vendor/bin/phpstan analyse

phpstan-baseline: ## Gera a baseline do PHPStan
	docker-compose exec php vendor/bin/phpstan analyse --generate-baseline

cs-fixer-dry: ## Verifica o estilo de código (dry-run)
	docker-compose exec php vendor/bin/php-cs-fixer fix --dry-run --diff

cs-fixer: ## Corrige o estilo de código
	docker-compose exec php vendor/bin/php-cs-fixer fix

rector-dry: ## Verifica o Rector (dry-run)
	docker-compose exec php vendor/bin/rector process --dry-run

rector: ## Aplica o Rector
	docker-compose exec php vendor/bin/rector process

deptrac: ## Análise de arquitetura
	docker-compose exec php vendor/bin/deptrac analyze

phpcpd: ## Detecta duplicação de código
	docker-compose exec php vendor/bin/phpcpd src/

phpmetrics: ## Gera as métricas
	docker-compose exec php vendor/bin/phpmetrics --report-html=var/phpmetrics src/

hadolint: ## Valida os Dockerfiles
	docker run --rm -i hadolint/hadolint < Dockerfile
	docker run --rm -i hadolint/hadolint < Dockerfile.dev

quality: phpstan cs-fixer-dry rector-dry deptrac phpcpd ## Executa todas as verificações de qualidade

quality-fix: cs-fixer rector ## Aplica as correções automáticas

##
## 🗄️ DATABASE
##

db-create: ## Cria o banco de dados
	docker-compose exec php bin/console doctrine:database:create --if-not-exists

db-drop: ## Remove o banco de dados
	docker-compose exec php bin/console doctrine:database:drop --force --if-exists

db-reset: db-drop db-create migration-migrate fixtures ## Reinicialização completa do banco

db-validate: ## Valida o mapeamento do Doctrine
	docker-compose exec php bin/console doctrine:schema:validate

##
## 🔒 SEGURANÇA
##

security-check: ## Verifica vulnerabilidades
	docker-compose exec php composer audit

##
## 🧹 LIMPEZA
##

clean: ## Limpa os arquivos gerados
	docker-compose exec php rm -rf var/cache/* var/log/*

clean-all: clean ## Limpeza completa
	docker-compose exec php rm -rf vendor/ node_modules/
	docker-compose down -v

##
## 🚀 CI/CD
##

ci: build up composer-install npm-install db-reset quality test ## Pipeline de CI completo

ci-fast: quality test ## Pipeline de CI rápido (sem setup)

##
## 📊 MONITORING
##

stats: ## Estatísticas do projeto
	@echo "$(CYAN)Linhas de código:$(RESET)"
	@docker-compose exec php find src -name '*.php' | xargs wc -l | tail -1
	@echo "$(CYAN)Número de testes:$(RESET)"
	@docker-compose exec php find tests -name '*Test.php' | wc -l
	@echo "$(CYAN)Cobertura atual:$(RESET)"
	@docker-compose exec php vendor/bin/phpunit --coverage-text | grep "Lines:"
```

### Uso do Makefile

```bash
# Inicialização do projeto
make build
make up
make composer-install
make npm-install
make db-reset

# Desenvolvimento diário
make console CMD="make:entity Participant"
make migration-diff
make migration-migrate
make test

# Qualidade de código
make quality
make quality-fix

# CI
make ci
```

---

## Configuração do Hadolint

### .hadolint.yaml

```yaml
# .hadolint.yaml - Configuração do Hadolint para Acme Travel

# Ignora certas regras se necessário
ignored:
  # DL3008: Fixar versões dos pacotes apt - OK em dev
  # - DL3008

# Regras estritas
failure-threshold: warning

# Registries confiáveis
trustedRegistries:
  - docker.io
  - ghcr.io

# Labels obrigatórias
label-schema:
  author: required
  version: required
  description: required
```

### Validação com Hadolint

```bash
# Via Makefile (OBRIGATÓRIO)
make hadolint

# Direto (somente para depuração)
docker run --rm -i hadolint/hadolint < Dockerfile
```

---

## Boas práticas de Dockerfile

### Dockerfile (Produção)

```dockerfile
# Dockerfile - Produção - Acme Travel
# Validado pelo Hadolint

# Metadados obrigatórios
# hadolint ignore=DL3006
FROM php:8.5-fpm-alpine AS base

LABEL author="The Bearded Bear"
LABEL version="1.0.0"
LABEL description="Acme Travel - Aplicação Symfony 8.2"

# ✅ Boas práticas do Hadolint
# 1. Usar uma versão específica
# 2. Combinar os comandos RUN
# 3. Limpar o cache do APK
# 4. Usuário não root

# Instalação das dependências do sistema
RUN apk add --no-cache \
        postgresql-dev \
        icu-dev \
        libzip-dev \
        oniguruma-dev \
        git \
        unzip \
    && apk add --no-cache --virtual .build-deps \
        $PHPIZE_DEPS \
    # Extensões PHP
    && docker-php-ext-install \
        pdo_pgsql \
        intl \
        zip \
    # Redis
    && pecl install redis-6.3.0 \
    && docker-php-ext-enable redis \
    # Limpeza
    && apk del .build-deps \
    && rm -rf /tmp/pear

# Configuração PHP (produção)
COPY docker/php/php.ini /usr/local/etc/php/conf.d/custom.ini
COPY docker/php/php-fpm.conf /usr/local/etc/php-fpm.d/zz-custom.conf

# Composer (versão fixa)
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# Workdir
WORKDIR /app

# Usuário não root
RUN addgroup -g 1000 appgroup \
    && adduser -D -u 1000 -G appgroup appuser \
    && chown -R appuser:appgroup /app

USER appuser

# Cópia dos arquivos
COPY --chown=appuser:appgroup composer.json composer.lock symfony.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --prefer-dist

COPY --chown=appuser:appgroup . .

# Otimizações do Composer para produção
RUN composer dump-autoload --optimize --classmap-authoritative \
    && composer check-platform-reqs

# Healthcheck
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
    CMD php-fpm -t || exit 1

EXPOSE 9000

CMD ["php-fpm"]
```

### Dockerfile.dev (Desenvolvimento)

```dockerfile
# Dockerfile.dev - Desenvolvimento - Acme Travel

FROM php:8.5-fpm-alpine

LABEL author="The Bearded Bear"
LABEL version="1.0.0-dev"
LABEL description="Acme Travel - Ambiente de desenvolvimento"

# Instalação das dependências + ferramentas de dev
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
    # Extensões PHP
    && docker-php-ext-install \
        pdo_pgsql \
        intl \
        zip \
    # Redis
    && pecl install redis-6.3.0 \
    && docker-php-ext-enable redis \
    # Xdebug (somente dev)
    && pecl install xdebug-3.5.0 \
    && docker-php-ext-enable xdebug \
    # Limpeza
    && apk del .build-deps \
    && rm -rf /tmp/pear

# Configuração PHP de dev
COPY docker/php/php.ini /usr/local/etc/php/conf.d/custom.ini
COPY docker/php/xdebug.ini /usr/local/etc/php/conf.d/xdebug.ini

# Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app

# Usuário não root
RUN addgroup -g 1000 appgroup \
    && adduser -D -u 1000 -G appgroup appuser \
    && chown -R appuser:appgroup /app

USER appuser

# Sem COPY em dev (volume montado)

EXPOSE 9000

CMD ["php-fpm"]
```

### Regras do Hadolint aplicadas

| Regra | Descrição | Aplicação |
|-------|-------------|-------------|
| **DL3006** | Sempre marcar a versão da imagem | `php:8.5-fpm-alpine` |
| **DL3008** | Fixar pacotes apt/apk | Extensões PHP versionadas |
| **DL3009** | Remover o cache do apt | `rm -rf /tmp/pear` |
| **DL3013** | Fixar versões do pip | N/A (sem Python) |
| **DL3018** | Fixar pacotes apk | `redis-6.3.0`, `xdebug-3.5.0` |
| **DL3020** | Usar COPY em vez de ADD | `COPY` usado em todo lugar |
| **DL3025** | Usar array em CMD/ENTRYPOINT | `CMD ["php-fpm"]` |
| **DL4006** | Definir a opção SHELL | Alpine usa sh |
| **SC2046** | Usar aspas para evitar divisão | Variáveis entre aspas |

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

  # MailHog (somente dev)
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
# Sobrescritas locais (gitignored)
services:
  php:
    environment:
      # Xdebug
      XDEBUG_MODE: debug
      XDEBUG_CLIENT_HOST: host.docker.internal
      XDEBUG_CLIENT_PORT: 9003

  nginx:
    # Portas personalizadas
    ports:
      - "80:80"
```

---

## Checklist de validação

### Antes de cada commit

- [ ] **Makefile:** Todos os comandos passam por `make`
- [ ] **Hadolint:** `make hadolint` passa sem erros
- [ ] **Docker:** Nenhum comando direto (php, composer, npm)
- [ ] **Volumes:** Nenhum arquivo em `/tmp`
- [ ] **Imagens:** Versões fixadas (sem `latest`)
- [ ] **User:** Contêineres não root
- [ ] **Healthchecks:** Configurados para todos os serviços
- [ ] **Networks:** Serviços isolados em uma network

### Validação com Hadolint

```bash
# ✅ Deve passar
make hadolint

# Saída esperada:
# Validating Dockerfile...
# ✅ No issues found
# Validating Dockerfile.dev...
# ✅ No issues found
```

### Testes Docker

```bash
# Build e inicialização
make build
make up

# Verificação dos serviços
make ps

# Deve exibir:
#       Name                     State          Ports
# acme_php         Up (healthy)   9000/tcp
# acme_nginx       Up (healthy)   0.0.0.0:8080->80/tcp
# acme_postgres    Up (healthy)   0.0.0.0:5432->5432/tcp
# acme_redis       Up (healthy)   0.0.0.0:6379->6379/tcp
```

---

## Comandos proibidos

```bash
# ❌ PROIBIDOS (NUNCA USAR)
php bin/console cache:clear
composer install
npm run dev
./vendor/bin/phpunit
psql -U acme

# ✅ OBRIGATÓRIOS (SEMPRE USAR)
make console CMD="cache:clear"
make composer-install
make npm-dev
make test
make shell  # depois psql
```

---

## Recursos

- **Documentação:** [Boas práticas do Docker](https://docs.docker.com/develop/dev-best-practices/)
- **Hadolint:** [GitHub](https://github.com/hadolint/hadolint)
- **Composer Docker:** [Imagem oficial](https://hub.docker.com/_/composer)
- **PHP Docker:** [Imagem oficial](https://hub.docker.com/_/php)

---

**Data da última atualização:** 2025-01-26
**Versão:** 1.0.0
**Autor:** The Bearded Bear
