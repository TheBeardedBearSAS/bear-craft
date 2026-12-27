# Outils de Développement PHP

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

## Composer - Gestion des Dépendances

### Commandes Essentielles

```bash
# Initialiser un nouveau projet
composer init

# Installer les dépendances
composer install           # Installer depuis composer.lock
composer update            # Mettre à jour vers les dernières versions

# Ajouter des packages
composer require vendor/package
composer require --dev phpunit/phpunit

# Supprimer des packages
composer remove vendor/package

# Rafraîchir l'autoload
composer dump-autoload -o  # Optimisé pour la production

# Vérifier les vulnérabilités
composer audit

# Afficher les packages obsolètes
composer outdated

# Valider composer.json
composer validate
```

### Configuration composer.json

```json
{
    "name": "app/my-project",
    "description": "Mon Application PHP",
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

## PHP-CS-Fixer - Formatage du Code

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

        // Types stricts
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

        // Tableaux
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

        // Opérateurs
        'not_operator_with_successor_space' => true,
        'concat_space' => ['spacing' => 'one'],

        // Structures de contrôle
        'yoda_style' => false,
        'no_alternative_syntax' => true,

        // Espaces
        'blank_line_before_statement' => [
            'statements' => ['return', 'throw', 'try'],
        ],
        'method_chaining_indentation' => true,
    ])
    ->setFinder($finder);
```

### Commandes

```bash
# Vérifier les violations de style
php-cs-fixer fix --dry-run --diff

# Corriger toutes les violations
php-cs-fixer fix

# Corriger un seul fichier
php-cs-fixer fix src/Domain/Entity/User.php
```

## PHPStan - Analyse Statique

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

    ignoreErrors:
        # Ignorer des patterns spécifiques si nécessaire
        # - '#Call to an undefined method#'

    reportUnmatchedIgnoredErrors: false
```

### Niveaux Expliqués

| Niveau | Vérifications |
|--------|---------------|
| 0 | Vérifications basiques, classes/fonctions inconnues |
| 1 | Variables, types de propriétés |
| 2 | Méthodes inconnues sur les expressions |
| 3 | Types de retour, types de paramètres |
| 4 | Code mort, instructions inatteignables |
| 5 | Types d'arguments dans les appels de fonction |
| 6 | Signaler les typehints manquants |
| 7 | Types union, types partiellement erronés |
| 8 | Signaler les problèmes de nullable |
| 9 | Type mixed, niveau le plus strict |

### Commandes

```bash
# Exécuter l'analyse
vendor/bin/phpstan analyse

# Analyser un chemin spécifique
vendor/bin/phpstan analyse src/Domain

# Générer une baseline pour le code legacy
vendor/bin/phpstan analyse --generate-baseline

# Exécuter avec limite mémoire
vendor/bin/phpstan analyse --memory-limit=1G
```

## Rector - Refactoring Automatisé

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
        // Ignorer des fichiers ou règles spécifiques
        // Se fie aux docblocks : un @var faux lui fait supprimer un argument obligatoire.
        RemoveExtraParametersRector::class,
    ]);
```

Si un dry-run n'annonce aucun changement, vérifiez d'abord cette configuration et la borne basse de `require.php` dans `composer.json` : `withPhpSets()` ignore les règles au-dessus de cette borne.

### Commandes

```bash
# Prévisualiser les changements
vendor/bin/rector process --dry-run

# Appliquer les changements
vendor/bin/rector process

# Traiter un chemin spécifique
vendor/bin/rector process src/Domain
```

## PHPUnit - Tests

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

### Commandes

```bash
# Exécuter tous les tests
vendor/bin/phpunit

# Exécuter une suite de tests spécifique
vendor/bin/phpunit --testsuite=Unit

# Exécuter avec couverture
vendor/bin/phpunit --coverage-html coverage

# Exécuter un seul fichier de test
vendor/bin/phpunit tests/Unit/Domain/Entity/UserTest.php

# Exécuter une seule méthode de test
vendor/bin/phpunit --filter testUserCanBeCreated

# Exécuter avec sortie détaillée
vendor/bin/phpunit --testdox
```

## Pest - Tests Modernes

### Configuration (Pest.php dans tests/)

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

### Commandes

```bash
# Exécuter les tests
vendor/bin/pest

# Exécuter avec couverture
vendor/bin/pest --coverage

# Exécuter en parallèle
vendor/bin/pest --parallel
```

## Workflow de Développement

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

### Hook Pre-commit (.git/hooks/pre-commit)

```bash
#!/bin/bash

echo "Exécution des vérifications de qualité..."

# PHP CS Fixer
vendor/bin/php-cs-fixer fix --dry-run --diff
if [ $? -ne 0 ]; then
    echo "❌ PHP CS Fixer a échoué"
    exit 1
fi

# PHPStan
vendor/bin/phpstan analyse
if [ $? -ne 0 ]; then
    echo "❌ PHPStan a échoué"
    exit 1
fi

# PHPUnit
vendor/bin/phpunit --testsuite=Unit
if [ $? -ne 0 ]; then
    echo "❌ Les tests unitaires ont échoué"
    exit 1
fi

echo "✅ Toutes les vérifications sont passées"
```

## Développement Docker

### Dockerfile

```dockerfile
FROM php:8.5-fpm-alpine

# Installer les extensions
RUN apk add --no-cache \
    postgresql-dev \
    && docker-php-ext-install pdo pdo_pgsql

# Installer Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# Configurer PHP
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

## Checklist Outils

- [ ] Composer configuré avec autoload
- [ ] PHP-CS-Fixer configuré (PER-CS 3.0 + strict)
- [ ] PHPStan au niveau 10 avec règles strictes
- [ ] PHPUnit/Pest configuré avec couverture
- [ ] Rector configuré pour les mises à jour
- [ ] Makefile avec commandes communes
- [ ] Hooks pre-commit installés
- [ ] Pipeline CI/CD configuré
- [ ] Environnement de développement Docker
