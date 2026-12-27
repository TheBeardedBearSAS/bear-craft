# Herramientas de desarrollo PHP

> **Nivel de parche:** apuntar a PHP ≥ 8.5.14 (17 dic. 2026), versión de seguridad (Core, FPM, Session, Phar, SOAP, etc.). Fuente: https://www.php.net/ChangeLog-8.php#8.5.14

> **PHP 8.6:** 8.6.1 es estable. Objetivo: PHP 8.6 (≥ 8.6.1); PHP 8.5 (≥ 8.5.14) sigue soportado. Fuente: https://www.php.net/releases/8.6/en.php

> **Los ejemplos Docker/CI siguen en 8.5** (comprobado el 27 dic. 2026): PHP-CS-Fixer 3.95.33 se niega a ejecutarse en 8.6 sin `setUnsupportedPhpVersionAllowed(true)`, y las imágenes oficiales `php:8.6` (8.6.1) no activan `mbstring` (requerido por PHPUnit): añadirla con `docker-php-ext-install mbstring` (necesita `libonig-dev`, u `oniguruma-dev` en Alpine).

## PHP 8.6 — Qué cambia

**Nuevos patrones** (fuente: https://www.php.net/releases/8.6/en.php):

- **Aplicación parcial de funciones (Partial Function Application)**: los marcadores `?` devuelven una `Closure`, p. ej. `array_filter($v, version_compare(?, '8.6', '>='))`.
- **Valores por defecto en propiedades `readonly`**: las propiedades `readonly` de instancia (incluidas las de clases `readonly`) pueden declarar un valor por defecto; el constructor ya no puede sobrescribirlo.
- **`#[\Override]`** ahora se permite en constantes de clase y casos de enum; los enums pueden implementar `__debugInfo()`.
- **`clamp($value, $min, $max)`** devuelve el límite más cercano para cualquier valor comparable.
- **`\Time\Duration`** (precisión de nanosegundos, comparable, utilizable con `min()`/`clamp()`), enum **`SortDirection`** (`Ascending`/`Descending`), **`Uri\Rfc3986\UriBuilder`** / **`Uri\WhatWg\UrlBuilder`**.

**Deprecaciones**: `return` dentro de `finally`; `spl_object_hash()` (usar `spl_object_id()`); `is_double()` / `is_long()` / `is_integer()` / `doubleval()` (usar `is_float()`, `is_int()`, `floatval()`); `mb_ereg()` / `mb_split()` y otras funciones regex de mbstring (usar PCRE con el modificador `u`); el 3.er argumento de `define()`; los objetos gestores de sesión que no implementan `create_sid()` y `validateId()`.

**Rupturas de compatibilidad** (fuente: https://raw.githubusercontent.com/php/php-src/PHP-8.6/UPGRADING): `trim()` / `ltrim()` / `rtrim()` ahora también eliminan `\f` por defecto; `preg_grep()` devuelve `false` (en lugar de un array parcial) ante un error de ejecución PCRE; serializar un `ZipArchive` lanza una excepción; `session.use_strict_mode` y `session.cookie_httponly` valen `1` por defecto, `session.cookie_samesite` vale `Lax` por defecto; `fclose()`, `file_put_contents()` y `copy()` devuelven `false` si falla el vaciado o el cierre del flujo; muchas funciones lanzan ahora `ValueError` ante valores fuera de rango, flags no válidos o bytes NUL.

## Composer: gestión de dependencias

### Comandos esenciales

```bash
# Inicializar un proyecto nuevo
composer init

# Instalar dependencias
composer install           # Instalar desde composer.lock
composer update            # Actualizar a las últimas versiones

# Añadir paquetes
composer require vendor/package
composer require --dev phpunit/phpunit

# Eliminar paquetes
composer remove vendor/package

# Refrescar el autoload
composer dump-autoload -o  # Optimizado para producción

# Buscar vulnerabilidades
composer audit

# Mostrar paquetes obsoletos
composer outdated

# Validar composer.json
composer validate
```

### Configuración de composer.json

```json
{
    "name": "app/my-project",
    "description": "Mi aplicación PHP",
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

## PHP-CS-Fixer: formato del código

### Configuración (.php-cs-fixer.php)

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

        // Tipos estrictos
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

        // Clases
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

        // Operadores
        'not_operator_with_successor_space' => true,
        'concat_space' => ['spacing' => 'one'],

        // Estructuras de control
        'yoda_style' => false,
        'no_alternative_syntax' => true,

        // Espacios en blanco
        'blank_line_before_statement' => [
            'statements' => ['return', 'throw', 'try'],
        ],
        'method_chaining_indentation' => true,
    ])
    ->setFinder($finder);
```

### Comandos

```bash
# Comprobar las infracciones de estilo
php-cs-fixer fix --dry-run --diff

# Corregir todas las infracciones
php-cs-fixer fix

# Corregir un solo archivo
php-cs-fixer fix src/Domain/Entity/User.php
```

## PHPStan: análisis estático

### Configuración (phpstan.neon)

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
        # Ignorar patrones concretos si es necesario
        # - '#Call to an undefined method#'

    reportUnmatchedIgnoredErrors: false
```

### Niveles explicados

| Nivel | Comprobaciones |
|-------|--------|
| 0 | Comprobaciones básicas, clases y funciones desconocidas |
| 1 | Variables, tipos de propiedades |
| 2 | Métodos desconocidos en expresiones |
| 3 | Tipos de retorno, tipos de parámetros |
| 4 | Código muerto, sentencias inalcanzables |
| 5 | Tipos de argumentos en llamadas a funciones |
| 6 | Señalar typehints ausentes |
| 7 | Tipos unión, tipos parcialmente erróneos |
| 8 | Señalar problemas de nullable |
| 9 | Tipo mixed, nivel más estricto |

### Comandos

```bash
# Ejecutar el análisis
vendor/bin/phpstan analyse

# Analizar una ruta concreta
vendor/bin/phpstan analyse src/Domain

# Generar una baseline para el código heredado
vendor/bin/phpstan analyse --generate-baseline

# Ejecutar con límite de memoria
vendor/bin/phpstan analyse --memory-limit=1G
```

## Rector: refactorización automatizada

### Configuración (rector.php)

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
        // Omitir archivos o reglas concretas
        // Se fía de los docblocks: un @var erróneo le hace eliminar un argumento obligatorio.
        RemoveExtraParametersRector::class,
    ]);
```

Si un dry-run no muestra ningún cambio, revise primero esta configuración y el límite inferior de `require.php` en `composer.json`: `withPhpSets()` ignora las reglas por encima de ese límite.

### Comandos

```bash
# Previsualizar los cambios
vendor/bin/rector process --dry-run

# Aplicar los cambios
vendor/bin/rector process

# Procesar una ruta concreta
vendor/bin/rector process src/Domain
```

## PHPUnit: testing

### Configuración (phpunit.xml)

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

### Comandos

```bash
# Ejecutar todos los tests
vendor/bin/phpunit

# Ejecutar una suite de tests concreta
vendor/bin/phpunit --testsuite=Unit

# Ejecutar con cobertura
vendor/bin/phpunit --coverage-html coverage

# Ejecutar un solo archivo de test
vendor/bin/phpunit tests/Unit/Domain/Entity/UserTest.php

# Ejecutar un solo método de test
vendor/bin/phpunit --filter testUserCanBeCreated

# Ejecutar con salida detallada
vendor/bin/phpunit --testdox
```

## Pest: testing moderno

### Configuración (Pest.php en tests/)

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

### Comandos

```bash
# Ejecutar los tests
vendor/bin/pest

# Ejecutar con cobertura
vendor/bin/pest --coverage

# Ejecutar en paralelo
vendor/bin/pest --parallel
```

## Flujo de trabajo de desarrollo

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

### Hook pre-commit (.git/hooks/pre-commit)

```bash
#!/bin/bash

echo "Ejecutando las comprobaciones de calidad..."

# PHP CS Fixer
vendor/bin/php-cs-fixer fix --dry-run --diff
if [ $? -ne 0 ]; then
    echo "❌ PHP CS Fixer ha fallado"
    exit 1
fi

# PHPStan
vendor/bin/phpstan analyse
if [ $? -ne 0 ]; then
    echo "❌ PHPStan ha fallado"
    exit 1
fi

# PHPUnit
vendor/bin/phpunit --testsuite=Unit
if [ $? -ne 0 ]; then
    echo "❌ Los tests unitarios han fallado"
    exit 1
fi

echo "✅ Todas las comprobaciones han pasado"
```

## Desarrollo con Docker

### Dockerfile

```dockerfile
FROM php:8.5-fpm-alpine

# Instalar las extensiones
RUN apk add --no-cache \
    postgresql-dev \
    && docker-php-ext-install pdo pdo_pgsql

# Instalar Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# Configurar PHP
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

## Checklist de herramientas

- [ ] Composer configurado con autoload
- [ ] PHP-CS-Fixer configurado (PER-CS 3.0 + strict)
- [ ] PHPStan en nivel 10 con reglas estrictas
- [ ] PHPUnit/Pest configurado con cobertura
- [ ] Rector configurado para las actualizaciones
- [ ] Makefile con los comandos habituales
- [ ] Hooks pre-commit instalados
- [ ] Pipeline CI/CD configurado
- [ ] Entorno de desarrollo Docker
