# Ferramentas de desenvolvimento PHP

> **Nível de patch:** visar PHP ≥ 8.5.14 (17 dez. 2026), versão de segurança (Core, FPM, Session, Phar, SOAP, etc.). Fonte: https://www.php.net/ChangeLog-8.php#8.5.14

> **PHP 8.6:** 8.6.1 é estável. Alvo: PHP 8.6 (≥ 8.6.1); PHP 8.5 (≥ 8.5.14) continua suportado. Fonte: https://www.php.net/releases/8.6/en.php

> **Os exemplos Docker/CI continuam em 8.5** (verificado em 27 dez. 2026): o PHP-CS-Fixer 3.95.33 recusa-se a executar em 8.6 sem `setUnsupportedPhpVersionAllowed(true)`, e as imagens oficiais `php:8.6` (8.6.1) não ativam `mbstring` (exigido pelo PHPUnit): adicionar com `docker-php-ext-install mbstring` (requer `libonig-dev`, ou `oniguruma-dev` em Alpine).

## PHP 8.6 — O que muda

**Novos padrões** (fonte: https://www.php.net/releases/8.6/en.php):

- **Aplicação parcial de funções (Partial Function Application)**: os marcadores `?` devolvem uma `Closure`, p. ex. `array_filter($v, version_compare(?, '8.6', '>='))`.
- **Valores padrão em propriedades `readonly`**: as propriedades `readonly` de instância (inclusive em classes `readonly`) podem declarar um valor padrão; o construtor já não pode sobrescrevê-lo.
- **`#[\Override]`** agora é permitido em constantes de classe e cases de enum; enums podem implementar `__debugInfo()`.
- **`clamp($value, $min, $max)`** devolve o limite mais próximo para qualquer valor comparável.
- **`\Time\Duration`** (precisão de nanossegundos, comparável, utilizável com `min()`/`clamp()`), enum **`SortDirection`** (`Ascending`/`Descending`), **`Uri\Rfc3986\UriBuilder`** / **`Uri\WhatWg\UrlBuilder`**.

**Deprecações**: `return` dentro de `finally`; `spl_object_hash()` (usar `spl_object_id()`); `is_double()` / `is_long()` / `is_integer()` / `doubleval()` (usar `is_float()`, `is_int()`, `floatval()`); `mb_ereg()` / `mb_split()` e outras funções regex do mbstring (usar PCRE com o modificador `u`); o 3.º argumento de `define()`; os objetos gestores de sessão que não implementam `create_sid()` e `validateId()`.

**Quebras de compatibilidade** (fonte: https://raw.githubusercontent.com/php/php-src/PHP-8.6/UPGRADING): `trim()` / `ltrim()` / `rtrim()` agora também removem `\f` por padrão; `preg_grep()` devolve `false` (em vez de um array parcial) em caso de erro de execução PCRE; serializar um `ZipArchive` lança uma exceção; `session.use_strict_mode` e `session.cookie_httponly` valem `1` por padrão, `session.cookie_samesite` vale `Lax` por padrão; `fclose()`, `file_put_contents()` e `copy()` devolvem `false` se a descarga ou o fecho do fluxo falhar; muitas funções lançam agora `ValueError` para valores fora do intervalo, flags inválidas ou bytes NUL.

## Composer - Gerenciamento de dependências

### Comandos essenciais

```bash
# Inicializar um projeto novo
composer init

# Instalar dependências
composer install           # Instalar a partir do composer.lock
composer update            # Atualizar para as versões mais recentes

# Adicionar pacotes
composer require vendor/package
composer require --dev phpunit/phpunit

# Remover pacotes
composer remove vendor/package

# Atualizar o autoload
composer dump-autoload -o  # Otimizado para produção

# Verificar vulnerabilidades
composer audit

# Mostrar pacotes desatualizados
composer outdated

# Validar o composer.json
composer validate
```

### Configuração do composer.json

```json
{
    "name": "app/my-project",
    "description": "Minha aplicação PHP",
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

## PHP-CS-Fixer - Formatação de código

### Configuração (.php-cs-fixer.php)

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

        // Tipos estritos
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

        // Operadores
        'not_operator_with_successor_space' => true,
        'concat_space' => ['spacing' => 'one'],

        // Estruturas de controle
        'yoda_style' => false,
        'no_alternative_syntax' => true,

        // Espaços em branco
        'blank_line_before_statement' => [
            'statements' => ['return', 'throw', 'try'],
        ],
        'method_chaining_indentation' => true,
    ])
    ->setFinder($finder);
```

### Comandos

```bash
# Verificar violações de estilo
php-cs-fixer fix --dry-run --diff

# Corrigir todas as violações
php-cs-fixer fix

# Corrigir um único arquivo
php-cs-fixer fix src/Domain/Entity/User.php
```

## PHPStan - Análise estática

### Configuração (phpstan.neon)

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
        # Ignorar padrões específicos se necessário
        # - '#Call to an undefined method#'

    reportUnmatchedIgnoredErrors: false
```

### Níveis explicados

| Nível | Verificações |
|-------|--------|
| 0 | Verificações básicas, classes e funções desconhecidas |
| 1 | Variáveis, tipos de propriedades |
| 2 | Métodos desconhecidos em expressões |
| 3 | Tipos de retorno, tipos de parâmetros |
| 4 | Código morto, instruções inalcançáveis |
| 5 | Tipos de argumentos em chamadas de função |
| 6 | Reportar typehints ausentes |
| 7 | Tipos união, tipos parcialmente errados |
| 8 | Reportar problemas de nullable |
| 9 | Tipo mixed, nível mais estrito |

### Comandos

```bash
# Executar a análise
vendor/bin/phpstan analyse

# Analisar um caminho específico
vendor/bin/phpstan analyse src/Domain

# Gerar uma baseline para código legado
vendor/bin/phpstan analyse --generate-baseline

# Executar com limite de memória
vendor/bin/phpstan analyse --memory-limit=1G
```

## Rector - Refatoração automatizada

### Configuração (rector.php)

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
        // Ignorar arquivos ou regras específicas
        // Confia nos docblocks: um @var errado faz com que remova um argumento obrigatório.
        RemoveExtraParametersRector::class,
    ]);
```

Se um dry-run não indicar nenhuma alteração, verifique primeiro esta configuração e o limite inferior de `require.php` em `composer.json`: `withPhpSets()` ignora as regras acima desse limite.

### Comandos

```bash
# Pré-visualizar as alterações
vendor/bin/rector process --dry-run

# Aplicar as alterações
vendor/bin/rector process

# Processar um caminho específico
vendor/bin/rector process src/Domain
```

## PHPUnit - Testes

### Configuração (phpunit.xml)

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
# Executar todos os testes
vendor/bin/phpunit

# Executar uma suíte de testes específica
vendor/bin/phpunit --testsuite=Unit

# Executar com cobertura
vendor/bin/phpunit --coverage-html coverage

# Executar um único arquivo de teste
vendor/bin/phpunit tests/Unit/Domain/Entity/UserTest.php

# Executar um único método de teste
vendor/bin/phpunit --filter testUserCanBeCreated

# Executar com saída detalhada
vendor/bin/phpunit --testdox
```

## Pest - Testes modernos

### Configuração (Pest.php em tests/)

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
# Executar os testes
vendor/bin/pest

# Executar com cobertura
vendor/bin/pest --coverage

# Executar em paralelo
vendor/bin/pest --parallel
```

## Fluxo de desenvolvimento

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

echo "Executando as verificações de qualidade..."

# PHP CS Fixer
vendor/bin/php-cs-fixer fix --dry-run --diff
if [ $? -ne 0 ]; then
    echo "❌ O PHP CS Fixer falhou"
    exit 1
fi

# PHPStan
vendor/bin/phpstan analyse
if [ $? -ne 0 ]; then
    echo "❌ O PHPStan falhou"
    exit 1
fi

# PHPUnit
vendor/bin/phpunit --testsuite=Unit
if [ $? -ne 0 ]; then
    echo "❌ Os testes unitários falharam"
    exit 1
fi

echo "✅ Todas as verificações passaram"
```

## Desenvolvimento com Docker

### Dockerfile

```dockerfile
FROM php:8.5-fpm-alpine

# Instalar as extensões
RUN apk add --no-cache \
    postgresql-dev \
    && docker-php-ext-install pdo pdo_pgsql

# Instalar o Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# Configurar o PHP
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

## Checklist de ferramentas

- [ ] Composer configurado com autoload
- [ ] PHP-CS-Fixer configurado (PER-CS 3.0 + strict)
- [ ] PHPStan no nível 10 com regras estritas
- [ ] PHPUnit/Pest configurado com cobertura
- [ ] Rector configurado para atualizações
- [ ] Makefile com os comandos comuns
- [ ] Hooks pre-commit instalados
- [ ] Pipeline de CI/CD configurado
- [ ] Ambiente de desenvolvimento Docker
