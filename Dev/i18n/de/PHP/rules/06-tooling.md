# PHP-Entwicklungswerkzeuge

> **Patch-Stand:** PHP ≥ 8.5.14 (17. Dez. 2026) anstreben; Sicherheitsrelease (Core, FPM, Session, Phar, SOAP usw.). Quelle: https://www.php.net/ChangeLog-8.php#8.5.14

> **PHP 8.6:** 8.6.1 ist stabil. Ziel: PHP 8.6 (≥ 8.6.1); PHP 8.5 (≥ 8.5.14) bleibt unterstützt. Quelle: https://www.php.net/releases/8.6/en.php

> **Docker-/CI-Beispiele bleiben bei 8.5** (geprüft am 27. Dez. 2026): PHP-CS-Fixer 3.95.33 läuft unter 8.6 nicht ohne `setUnsupportedPhpVersionAllowed(true)`, und die offiziellen `php:8.6`-Images (8.6.1) aktivieren `mbstring` nicht (von PHPUnit benötigt): mit `docker-php-ext-install mbstring` ergänzen (benötigt `libonig-dev`, unter Alpine `oniguruma-dev`).

## PHP 8.6 — Was sich ändert

**Neue Patterns** (Quelle: https://www.php.net/releases/8.6/en.php):

- **Partielle Funktionsanwendung (Partial Function Application)**: `?`-Platzhalter liefern eine `Closure`, z. B. `array_filter($v, version_compare(?, '8.6', '>='))`.
- **Standardwerte für `readonly`-Eigenschaften**: Instanz-`readonly`-Eigenschaften (auch in `readonly`-Klassen) dürfen einen Standardwert deklarieren; der Konstruktor kann ihn nicht mehr überschreiben.
- **`#[\Override]`** ist jetzt auf Klassenkonstanten und Enum-Cases erlaubt; Enums können `__debugInfo()` implementieren.
- **`clamp($value, $min, $max)`** liefert die nächstgelegene Grenze für jeden vergleichbaren Wert.
- **`\Time\Duration`** (Nanosekunden-Genauigkeit, vergleichbar, nutzbar mit `min()`/`clamp()`), Enum **`SortDirection`** (`Ascending`/`Descending`), **`Uri\Rfc3986\UriBuilder`** / **`Uri\WhatWg\UrlBuilder`**.

**Deprecations**: `return` innerhalb von `finally`; `spl_object_hash()` (stattdessen `spl_object_id()`); `is_double()` / `is_long()` / `is_integer()` / `doubleval()` (stattdessen `is_float()`, `is_int()`, `floatval()`); `mb_ereg()` / `mb_split()` und weitere mbstring-Regex-Funktionen (stattdessen PCRE mit dem Modifikator `u`); das 3. Argument von `define()`; Session-Handler-Objekte, die `create_sid()` und `validateId()` nicht implementieren.

**Abwärtskompatibilitätsbrüche** (Quelle: https://raw.githubusercontent.com/php/php-src/PHP-8.6/UPGRADING): `trim()` / `ltrim()` / `rtrim()` entfernen standardmäßig jetzt auch `\f`; `preg_grep()` liefert bei einem PCRE-Ausführungsfehler `false` (statt eines Teil-Arrays); das Serialisieren einer `ZipArchive` wirft eine Exception; `session.use_strict_mode` und `session.cookie_httponly` sind standardmäßig `1`, `session.cookie_samesite` ist standardmäßig `Lax`; `fclose()`, `file_put_contents()` und `copy()` liefern `false`, wenn das Leeren oder Schließen des Streams fehlschlägt; viele Funktionen werfen jetzt einen `ValueError` bei Werten außerhalb des Bereichs, ungültigen Flags oder NUL-Bytes.

## Composer – Abhängigkeitsverwaltung

### Wichtige Befehle

```bash
# Neues Projekt initialisieren
composer init

# Abhängigkeiten installieren
composer install           # Aus composer.lock installieren
composer update            # Auf die neuesten Versionen aktualisieren

# Pakete hinzufügen
composer require vendor/package
composer require --dev phpunit/phpunit

# Pakete entfernen
composer remove vendor/package

# Autoload neu erzeugen
composer dump-autoload -o  # Für die Produktion optimiert

# Auf Schwachstellen prüfen
composer audit

# Veraltete Pakete anzeigen
composer outdated

# composer.json validieren
composer validate
```

### composer.json-Konfiguration

```json
{
    "name": "app/my-project",
    "description": "Meine PHP-Anwendung",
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
        "phpstan/phpstan": "^2.3",
        "friendsofphp/php-cs-fixer": "^3.95",
        "rector/rector": "^2.9",
        "pestphp/pest": "^5.3"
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

## PHP-CS-Fixer – Codeformatierung

### Konfiguration (.php-cs-fixer.php)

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

        // Strikte Typen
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

        // Klassen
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

        // Operatoren
        'not_operator_with_successor_space' => true,
        'concat_space' => ['spacing' => 'one'],

        // Kontrollstrukturen
        'yoda_style' => false,
        'no_alternative_syntax' => true,

        // Leerraum
        'blank_line_before_statement' => [
            'statements' => ['return', 'throw', 'try'],
        ],
        'method_chaining_indentation' => true,
    ])
    ->setFinder($finder);
```

### Befehle

```bash
# Stilverstöße prüfen
php-cs-fixer fix --dry-run --diff

# Alle Verstöße beheben
php-cs-fixer fix

# Eine einzelne Datei korrigieren
php-cs-fixer fix src/Domain/Entity/User.php
```

## PHPStan – Statische Analyse

### Konfiguration (phpstan.neon)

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

    ignoreErrors:
        # Bei Bedarf bestimmte Muster ignorieren
        # - '#Call to an undefined method#'

    reportUnmatchedIgnoredErrors: false
```

### Die Level im Überblick

| Level | Prüfungen |
|-------|--------|
| 0 | Grundprüfungen, unbekannte Klassen und Funktionen |
| 1 | Variablen, Typen von Properties |
| 2 | Unbekannte Methoden auf Ausdrücken |
| 3 | Rückgabetypen, Parametertypen |
| 4 | Toter Code, unerreichbare Anweisungen |
| 5 | Argumenttypen bei Funktionsaufrufen |
| 6 | Fehlende Typehints melden |
| 7 | Union-Typen, teilweise falsche Typen |
| 8 | Nullable-Probleme melden |
| 9 | Typ mixed, strengstes Level |

### Befehle

```bash
# Analyse ausführen
vendor/bin/phpstan analyse

# Bestimmten Pfad analysieren
vendor/bin/phpstan analyse src/Domain

# Baseline für Legacy-Code erzeugen
vendor/bin/phpstan analyse --generate-baseline

# Mit Speicherlimit ausführen
vendor/bin/phpstan analyse --memory-limit=1G
```

## Rector – Automatisiertes Refactoring

### Konfiguration (rector.php)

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
        // Bestimmte Dateien oder Regeln überspringen
        // Vertraut Docblocks: ein falsches @var lässt sie ein Pflichtargument entfernen.
        RemoveExtraParametersRector::class,
    ]);
```

Meldet ein Dry-Run keinerlei Änderung, zuerst diese Konfiguration und die Untergrenze von `require.php` in `composer.json` prüfen: `withPhpSets()` ignoriert Regeln oberhalb dieser Grenze.

### Befehle

```bash
# Änderungen als Vorschau anzeigen
vendor/bin/rector process --dry-run

# Änderungen anwenden
vendor/bin/rector process

# Bestimmten Pfad verarbeiten
vendor/bin/rector process src/Domain
```

## PHPUnit – Testen

### Konfiguration (phpunit.xml)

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

### Befehle

```bash
# Alle Tests ausführen
vendor/bin/phpunit

# Bestimmte Testsuite ausführen
vendor/bin/phpunit --testsuite=Unit

# Mit Abdeckung ausführen
vendor/bin/phpunit --coverage-html coverage

# Eine einzelne Testdatei ausführen
vendor/bin/phpunit tests/Unit/Domain/Entity/UserTest.php

# Eine einzelne Testmethode ausführen
vendor/bin/phpunit --filter testUserCanBeCreated

# Mit ausführlicher Ausgabe ausführen
vendor/bin/phpunit --testdox
```

## Pest – Modernes Testen

### Konfiguration (Pest.php in tests/)

```php
<?php

declare(strict_types=1);

uses()
    ->group('unit')
    ->in('Unit');

uses()
    ->group('integration')
    ->in('Integration');
```

### Befehle

```bash
# Tests ausführen
vendor/bin/pest

# Mit Abdeckung ausführen
vendor/bin/pest --coverage

# Parallel ausführen
vendor/bin/pest --parallel
```

## Entwicklungsworkflow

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

### Pre-commit-Hook (.git/hooks/pre-commit)

```bash
#!/bin/bash

echo "Qualitätsprüfungen werden ausgeführt..."

# PHP CS Fixer
vendor/bin/php-cs-fixer fix --dry-run --diff
if [ $? -ne 0 ]; then
    echo "❌ PHP CS Fixer fehlgeschlagen"
    exit 1
fi

# PHPStan
vendor/bin/phpstan analyse
if [ $? -ne 0 ]; then
    echo "❌ PHPStan fehlgeschlagen"
    exit 1
fi

# PHPUnit
vendor/bin/phpunit --testsuite=Unit
if [ $? -ne 0 ]; then
    echo "❌ Unit-Tests fehlgeschlagen"
    exit 1
fi

echo "✅ Alle Prüfungen bestanden"
```

## Entwicklung mit Docker

### Dockerfile

```dockerfile
FROM php:8.5-fpm-alpine

# Erweiterungen installieren
RUN apk add --no-cache \
    postgresql-dev \
    && docker-php-ext-install pdo pdo_pgsql

# Composer installieren
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# PHP konfigurieren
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

## Werkzeug-Checkliste

- [ ] Composer mit Autoload konfiguriert
- [ ] PHP-CS-Fixer konfiguriert (PER-CS 3.0 + strict)
- [ ] PHPStan auf Level 10 mit strikten Regeln
- [ ] PHPUnit/Pest mit Abdeckung konfiguriert
- [ ] Rector für Upgrades konfiguriert
- [ ] Makefile mit gängigen Befehlen
- [ ] Pre-commit-Hooks installiert
- [ ] CI/CD-Pipeline konfiguriert
- [ ] Docker-Entwicklungsumgebung
