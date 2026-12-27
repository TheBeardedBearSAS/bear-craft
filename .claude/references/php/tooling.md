# PHP Development Tools - PHP 8.5

> **Version 2026**: PHP 8.5.x avec pipe operator `|>`, extension URI native, `clone with` (property overrides), `array_first()`/`array_last()`, et attribut `#[\NoDiscard]`.

> **Niveau de correctif :** viser PHP ≥ 8.5.14 (17 déc. 2026), version de sécurité (Core, FPM, Session, Phar, SOAP, etc.). Source : https://www.php.net/ChangeLog-8.php#8.5.14

> **PHP 8.6 :** 8.6.1 est stable. Cible : PHP 8.6 (≥ 8.6.1) ; PHP 8.5 (≥ 8.5.14) reste supporté. Source : https://www.php.net/releases/8.6/en.php

> **Les exemples Docker/CI restent en 8.5** (vérifié le 27 déc. 2026) : PHP-CS-Fixer 3.95.33 refuse de s'exécuter en 8.6 sans `setUnsupportedPhpVersionAllowed(true)`, et les images officielles `php:8.6` (8.6.1) n'activent pas `mbstring` (requis par PHPUnit) : l'ajouter avec `docker-php-ext-install mbstring` (nécessite `libonig-dev`, ou `oniguruma-dev` sur Alpine).

## PHP 8.6 — Ce qui change

**Nouveaux patterns** (source : https://www.php.net/releases/8.6/en.php) :

- **Application partielle de fonction (Partial Function Application)** : les placeholders `?` renvoient une `Closure`, p. ex. `array_filter($v, version_compare(?, '8.6', '>='))`.
- **Valeurs par défaut sur propriétés `readonly`** : les propriétés `readonly` d'instance (y compris dans les classes `readonly`) peuvent déclarer une valeur par défaut ; le constructeur ne peut plus l'écraser.
- **`#[\Override]`** est désormais autorisé sur les constantes de classe et les cases d'enum ; les enums peuvent implémenter `__debugInfo()`.
- **`clamp($value, $min, $max)`** renvoie la borne la plus proche pour toute valeur comparable.
- **`\Time\Duration`** (précision à la nanoseconde, comparable, utilisable avec `min()`/`clamp()`), enum **`SortDirection`** (`Ascending`/`Descending`), **`Uri\Rfc3986\UriBuilder`** / **`Uri\WhatWg\UrlBuilder`**.

**Dépréciations** : `return` dans un bloc `finally` ; `spl_object_hash()` (utiliser `spl_object_id()`) ; `is_double()` / `is_long()` / `is_integer()` / `doubleval()` (utiliser `is_float()`, `is_int()`, `floatval()`) ; `mb_ereg()` / `mb_split()` et autres fonctions regex de mbstring (utiliser PCRE avec le modificateur `u`) ; 3e argument de `define()` ; les objets gestionnaires de session qui n'implémentent pas `create_sid()` et `validateId()`.

**Ruptures de compatibilité** (source : https://raw.githubusercontent.com/php/php-src/PHP-8.6/UPGRADING) : `trim()` / `ltrim()` / `rtrim()` retirent désormais aussi `\f` par défaut ; `preg_grep()` renvoie `false` (au lieu d'un tableau partiel) en cas d'erreur d'exécution PCRE ; sérialiser un `ZipArchive` lève une exception ; `session.use_strict_mode` et `session.cookie_httponly` valent `1` par défaut, `session.cookie_samesite` vaut `Lax` par défaut ; `fclose()`, `file_put_contents()` et `copy()` renvoient `false` si le vidage ou la fermeture du flux échoue ; de nombreuses fonctions lèvent désormais une `ValueError` pour les valeurs hors limites, les flags invalides ou les octets NUL.



## Composer - Dependency Management

### Essential Commands

```bash
# Initialize new project
composer init

# Install dependencies
composer install           # Install from composer.lock
composer update            # Update to latest versions

# Add packages
composer require vendor/package
composer require --dev phpunit/phpunit

# Remove packages
composer remove vendor/package

# Autoload refresh
composer dump-autoload -o  # Optimized for production

# Check for vulnerabilities
composer audit

# Show outdated packages
composer outdated

# Validate composer.json
composer validate
```

### composer.json Configuration

> **Choose one path per project:** Pest 4 requires PHPUnit ≤12.5.30, while Pest 5 (PHP 8.4+) requires PHPUnit 13 — never mix majors. Pick the Pest variant (recommended, Pest 5 + PHPUnit 13) or the plain PHPUnit variant.

#### Variant A — Pest 5 (recommended)

Pest 5 manages its PHPUnit 13 pin transitively; do not add an explicit `phpunit/phpunit` entry.

```json
{
    "name": "app/my-project",
    "description": "My PHP Application",
    "type": "project",
    "license": "MIT",
    "minimum-stability": "stable",
    "prefer-stable": true,
    "require": {
        "php": ">=8.5",
        "ext-pdo": "*",
        "ext-json": "*",
        "ramsey/uuid": "^4.7",
        "psr/log": "^3.0",
        "psr/container": "^2.0"
    },
    "require-dev": {
        "pestphp/pest": "^5.3",
        "pestphp/pest-plugin-browser": "^5.1",
        "phpstan/phpstan": "^2.3",
        "friendsofphp/php-cs-fixer": "^3.95",
        "rector/rector": "^2.9",
        "deptrac/deptrac": "^4.0"
    },
    "autoload": {
        "psr-4": {
            "App\\": "src/"
        }
    },
    "autoload-dev": {
        "psr-4": {
            "App\\Tests\\": "tests/"
        }
    },
    "config": {
        "optimize-autoloader": true,
        "sort-packages": true,
        "allow-plugins": {
            "pestphp/pest-plugin": true
        }
    },
    "scripts": {
        "test": "pest",
        "test:coverage": "pest --coverage --min=80",
        "analyse": "phpstan analyse",
        "cs:check": "php-cs-fixer fix --dry-run --diff",
        "cs:fix": "php-cs-fixer fix",
        "quality": [
            "@cs:check",
            "@analyse",
            "@test"
        ]
    }
}
```

#### Variant B — Plain PHPUnit 13 (no Pest)

PHPUnit 13 is the current stable (released February 2026, supported until February 2028).

```json
{
    "name": "app/my-project",
    "description": "My PHP Application",
    "type": "project",
    "license": "MIT",
    "minimum-stability": "stable",
    "prefer-stable": true,
    "require": {
        "php": ">=8.5",
        "ext-pdo": "*",
        "ext-json": "*",
        "ramsey/uuid": "^4.7",
        "psr/log": "^3.0",
        "psr/container": "^2.0"
    },
    "require-dev": {
        "phpunit/phpunit": "^13.0",
        "phpstan/phpstan": "^2.3",
        "friendsofphp/php-cs-fixer": "^3.95",
        "rector/rector": "^2.9",
        "deptrac/deptrac": "^4.0"
    },
    "autoload": {
        "psr-4": {
            "App\\": "src/"
        }
    },
    "autoload-dev": {
        "psr-4": {
            "App\\Tests\\": "tests/"
        }
    },
    "config": {
        "optimize-autoloader": true,
        "sort-packages": true
    },
    "scripts": {
        "test": "phpunit",
        "test:coverage": "phpunit --coverage-html coverage",
        "analyse": "phpstan analyse",
        "cs:check": "php-cs-fixer fix --dry-run --diff",
        "cs:fix": "php-cs-fixer fix",
        "quality": [
            "@cs:check",
            "@analyse",
            "@test"
        ]
    }
}
```

## PHP-CS-Fixer - Code Formatting

### Configuration (.php-cs-fixer.php)

```php
<?php

declare(strict_types=1);

$finder = PhpCsFixer\Finder::create()
    ->in(__DIR__ . '/src')
    ->in(__DIR__ . '/tests')
    ->exclude('var')
    ->exclude('vendor');

return (new PhpCsFixer\Config())
    ->setRiskyAllowed(true)
    ->setRules([
        '@PER-CS3x0' => true,
        '@PHP8x5Migration' => true,
        '@Symfony' => true,
        '@Symfony:risky' => true,

        // Strict types
        'declare_strict_types' => true,

        // Imports
        'global_namespace_import' => [
            'import_classes' => true,
            'import_constants' => false,
            'import_functions' => false,
        ],
        'ordered_imports' => [
            'imports_order' => ['class', 'function', 'const'],
            'sort_algorithm' => 'alpha',
        ],
        'no_unused_imports' => true,

        // Arrays
        'array_syntax' => ['syntax' => 'short'],
        'trailing_comma_in_multiline' => [
            'elements' => ['arrays', 'arguments', 'parameters'],
        ],

        // Classes
        'final_class' => true,
        'final_internal_class' => true,
        'self_accessor' => true,

        // PHPDoc
        'phpdoc_align' => ['align' => 'left'],
        'phpdoc_order' => true,
        'phpdoc_separation' => true,
        'phpdoc_to_comment' => false,
        'no_superfluous_phpdoc_tags' => [
            'allow_mixed' => true,
            'remove_inheritdoc' => true,
        ],

        // Operators
        'not_operator_with_successor_space' => true,
        'concat_space' => ['spacing' => 'one'],

        // Control structures
        'yoda_style' => false,
        'no_alternative_syntax' => true,

        // Whitespace
        'blank_line_before_statement' => [
            'statements' => ['return', 'throw', 'try'],
        ],
        'method_chaining_indentation' => true,
    ])
    ->setFinder($finder);
```

### Commands

```bash
# Check style violations
php-cs-fixer fix --dry-run --diff

# Fix all violations
php-cs-fixer fix

# Fix single file
php-cs-fixer fix src/Domain/Entity/User.php
```

## PHPStan - Static Analysis

### Configuration (phpstan.neon)

```neon
includes:
    - vendor/phpstan/phpstan-strict-rules/rules.neon

parameters:
    phpVersion: 80500
    level: 10

    paths:
        - src
        - tests

    excludePaths:
        - src/Kernel.php (?)
        - tests/bootstrap.php (?)

    checkTooWideReturnTypesInProtectedAndPublicMethods: true
    checkImplicitMixed: true
    checkBenevolentUnionTypes: true

    ignoreErrors:
        # Ignore specific patterns if needed
        # - '#Call to an undefined method#'

    reportUnmatchedIgnoredErrors: false
```

### Levels Explained

| Level | Checks | Source |
|-------|--------|--------|
| 0 | Basic checks, unknown classes, functions | — |
| 1 | Variables, properties types | — |
| 2 | Unknown methods on expressions | — |
| 3 | Return types, parameter types | — |
| 4 | Dead code, unreachable statements | — |
| 5 | Argument types in function calls | — |
| 6 | Report missing typehints | — |
| 7 | Union types, partially wrong types | — |
| 8 | Report nullable issues | — |
| 9 | Mixed type, strictest level (legacy) | — |
| **10** | **Zero mixed, strict generics, strict comparisons** | [PHPStan 2.0 Blog](https://phpstan.org/blog/phpstan-2-0-released-level-10-elephpants) |

**PHPStan Level 10** (PHPStan 2.0+) : zero `mixed` autorise, typage strict sur les generiques, comparaisons strictes enforces.

### Commands

```bash
# Run analysis
vendor/bin/phpstan analyse

# Analyse specific path
vendor/bin/phpstan analyse src/Domain

# Generate baseline for legacy code
vendor/bin/phpstan analyse --generate-baseline

# Run with memory limit
vendor/bin/phpstan analyse --memory-limit=1G
```

## Rector - Automated Refactoring

### Configuration (rector.php)

```php
<?php

declare(strict_types=1);

use Rector\Config\RectorConfig;
use Rector\Php71\Rector\FuncCall\RemoveExtraParametersRector;

return RectorConfig::configure()
    ->withPaths([
        __DIR__ . '/src',
        __DIR__ . '/tests',
    ])
    ->withPhpSets(php85: true)
    ->withPreparedSets(
        deadCode: true,
        codeQuality: true,
        typeDeclarations: true,
        privatization: true,
    )
    ->withSkip([
        // Skip specific files or rules
        // Trusts docblocks: a wrong @var makes it remove a required argument.
        RemoveExtraParametersRector::class,
    ]);
```

If a dry-run reports no change at all, check this configuration and the lower bound of `require.php` in `composer.json` first: `withPhpSets()` ignores the rules above that bound.

### Commands

```bash
# Preview changes
vendor/bin/rector process --dry-run

# Apply changes
vendor/bin/rector process

# Process specific path
vendor/bin/rector process src/Domain
```

## PHPUnit - Testing

### Configuration (phpunit.xml)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<phpunit xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:noNamespaceSchemaLocation="vendor/phpunit/phpunit/phpunit.xsd"
         bootstrap="tests/bootstrap.php"
         colors="true"
         failOnRisky="true"
         failOnWarning="true"
         cacheDirectory=".phpunit.cache"
         executionOrder="defects"
         resolveDependencies="true"
         requireCoverageMetadata="true"
         beStrictAboutCoverageMetadata="true"
         beStrictAboutOutputDuringTests="true">

    <testsuites>
        <testsuite name="Unit">
            <directory>tests/Unit</directory>
        </testsuite>
        <testsuite name="Integration">
            <directory>tests/Integration</directory>
        </testsuite>
        <testsuite name="Functional">
            <directory>tests/Functional</directory>
        </testsuite>
    </testsuites>

    <source>
        <include>
            <directory>src</directory>
        </include>
        <exclude>
            <file>src/Kernel.php</file>
        </exclude>
    </source>

    <coverage>
        <report>
            <html outputDirectory="coverage"/>
            <clover outputFile="coverage.xml"/>
        </report>
    </coverage>

    <php>
        <env name="APP_ENV" value="test"/>
    </php>
</phpunit>
```

### Commands

```bash
# Run all tests
vendor/bin/phpunit

# Run specific test suite
vendor/bin/phpunit --testsuite=Unit

# Run with coverage
vendor/bin/phpunit --coverage-html coverage

# Run single test file
vendor/bin/phpunit tests/Unit/Domain/Entity/UserTest.php

# Run single test method
vendor/bin/phpunit --filter testUserCanBeCreated

# Run with verbose output
vendor/bin/phpunit --testdox
```

## Pest - Modern Testing

> **Version 2026 :** Pest 5 (PHP 8.4+) integre PHPUnit 13 + browser testing (Playwright via pest-plugin-browser) + architecture tests + mutation testing.
> Sources : [Pest](https://pestphp.com/docs/installation), [PHPUnit 13 Release](https://phpunit.de/announcements/phpunit-13.html)

### Configuration (Pest.php in tests/)

```php
<?php

declare(strict_types=1);

uses()
    ->group('unit')
    ->in('Unit');

uses()
    ->group('integration')
    ->in('Integration');

uses()
    ->group('browser')
    ->in('Browser');
```

### Pest 5 Browser Testing (Playwright via pest-plugin-browser)

```php
<?php

test('user can login', function () {
    visit('/login')
        ->type('email', 'user@example.com')
        ->type('password', 'secret')
        ->press('Login')
        ->assertPathIs('/dashboard')
        ->assertSee('Welcome');
});
```

### Architecture Tests (Pest 5 presets ameliores)

```php
<?php

arch('domain layer has no external dependencies')
    ->expect('App\Domain')
    ->not->toUse([
        'Doctrine',
        'Symfony',
        'Laravel',
    ]);

arch('value objects are readonly')
    ->expect('App\Domain\ValueObject')
    ->classes()->toBeReadonly();
```

### Mutation Testing (Pest 5 + pest-plugin-mutate)

```bash
# pest-plugin-mutate est une dependance de Pest 5 (Xdebug 3+ ou PCOV requis)
vendor/bin/pest --mutate
```

### Commands

```bash
# Run tests
vendor/bin/pest

# Run with coverage
vendor/bin/pest --coverage

# Run in parallel (opt-in)
vendor/bin/pest --parallel

# Browser tests only
vendor/bin/pest --group=browser

# Architecture tests only
vendor/bin/pest --arch
```

## Development Workflow

### Makefile

```makefile
.PHONY: install test analyse cs quality

install:
	composer install

test:
	vendor/bin/phpunit

test-coverage:
	vendor/bin/phpunit --coverage-html coverage

analyse:
	vendor/bin/phpstan analyse

cs-check:
	vendor/bin/php-cs-fixer fix --dry-run --diff

cs-fix:
	vendor/bin/php-cs-fixer fix

rector-check:
	vendor/bin/rector process --dry-run

rector-fix:
	vendor/bin/rector process

quality: cs-check analyse test

ci: install quality
```

### Pre-commit Hook (.git/hooks/pre-commit)

```bash
#!/bin/bash

echo "Running quality checks..."

# PHP CS Fixer
vendor/bin/php-cs-fixer fix --dry-run --diff
if [ $? -ne 0 ]; then
    echo "❌ PHP CS Fixer failed"
    exit 1
fi

# PHPStan
vendor/bin/phpstan analyse
if [ $? -ne 0 ]; then
    echo "❌ PHPStan failed"
    exit 1
fi

# PHPUnit
vendor/bin/phpunit --testsuite=Unit
if [ $? -ne 0 ]; then
    echo "❌ Unit tests failed"
    exit 1
fi

echo "✅ All checks passed"
```

## Docker Development

### Dockerfile

```dockerfile
FROM php:8.5-fpm-alpine

# Install extensions
RUN apk add --no-cache \
    postgresql-dev \
    linux-headers \
    && docker-php-ext-install pdo pdo_pgsql sockets

# Install Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# Configure PHP
COPY docker/php.ini /usr/local/etc/php/conf.d/app.ini

WORKDIR /var/www/html
```

### docker-compose.yml

```yaml
services:
  php:
    build:
      context: .
      dockerfile: Dockerfile
    volumes:
      - .:/var/www/html
    environment:
      - APP_ENV=dev

  nginx:
    image: nginx:alpine
    ports:
      - "8080:80"
    volumes:
      - .:/var/www/html
      - ./docker/nginx.conf:/etc/nginx/conf.d/default.conf
    depends_on:
      - php

  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: app
      POSTGRES_USER: app
      POSTGRES_PASSWORD: secret
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  postgres_data:
```

## Claude Code LSP Plugin

The LSP plugin gives Claude structural code understanding via the Language Server Protocol: automatic diagnostics after each edit, go-to-definition, find references, and type information on hover.

### Capabilities

| Capability | Description |
|------------|-------------|
| **Automatic diagnostics** | Errors and warnings detected after each modification |
| **Go to Definition** | Navigate to the exact definition of a symbol |
| **Find References** | All usages of a symbol across the project |
| **Hover** | Type information and documentation |
| **Workspace Symbols** | Search symbols across the entire project |
| **Call Hierarchy** | Trace incoming/outgoing calls |

### Installation

```bash
# 1. Install the language server
npm install -g intelephense

# 2. Install the Claude Code plugin (official marketplace)
/plugins install php-lsp@claude-plugins-official
```

### Benefits for PHP

- Real-time detection of type errors, undefined methods, and missing imports
- Accurate navigation through Composer autoloaded classes
- PHPDoc type inference for better hover information
- Framework-aware completions (Symfony, Laravel services)

---

## Tooling Checklist (2026)

- [ ] Composer configured with autoload
- [ ] PHP-CS-Fixer configured (PER-CS 3.0 + strict)
- [ ] PHPStan at **level 10** (PHPStan 2.0+) with strict rules
- [ ] Pest 5 configured (browser testing, architecture tests, mutation)
- [ ] Rector configured for PHP 8.5 upgrades
- [ ] Makefile with common commands
- [ ] Pre-commit hooks installed
- [ ] CI/CD pipeline configured
- [ ] Docker development environment (PHP 8.5)
- [ ] Claude Code LSP plugin installed
