# Ferramentas de qualidade de código PHP

## Análise estática

### Configuração do PHPStan

```neon
# phpstan.neon
includes:
    - vendor/phpstan/phpstan-strict-rules/rules.neon
    - vendor/phpstan/phpstan-deprecation-rules/rules.neon

parameters:
    phpVersion: 80500
    level: 10

    paths:
        - src
        - tests

    excludePaths:
        - src/*/Migrations/*
        - var/*
        - vendor/*

    # Configurações estritas
    checkTooWideReturnTypesInProtectedAndPublicMethods: true
    checkUninitializedProperties: true

    # Regras personalizadas
    ignoreErrors:
        # Permitir mixed nos testes
        - '#Parameter \#\d+ \$callback of function array_map expects callable#'

    reportUnmatchedIgnoredErrors: false

    # Funcionalidades bleeding edge
    treatPhpDocTypesAsCertain: false
```

### Extensões do PHPStan

```bash
# Instalar as regras estritas
composer require --dev phpstan/phpstan-strict-rules

# Específico de cada framework
composer require --dev phpstan/phpstan-doctrine
composer require --dev phpstan/phpstan-symfony
composer require --dev phpstan/phpstan-phpunit

# Regras de depreciação
composer require --dev phpstan/phpstan-deprecation-rules
```

### Configuração do Psalm

```xml
<?xml version="1.0"?>
<!-- psalm.xml -->
<psalm
    errorLevel="1"
    resolveFromConfigFile="true"
    xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
    xmlns="https://getpsalm.org/schema/config"
    xsi:schemaLocation="https://getpsalm.org/schema/config vendor/vimeo/psalm/config.xsd"
    findUnusedBaselineEntry="true"
    findUnusedCode="true"
    cacheDirectory="var/psalm"
>
    <projectFiles>
        <directory name="src"/>
        <ignoreFiles>
            <directory name="vendor"/>
        </ignoreFiles>
    </projectFiles>

    <plugins>
        <pluginClass class="Psalm\PhpUnitPlugin\Plugin"/>
    </plugins>
</psalm>
```

### Executar a análise estática

```bash
# PHPStan
vendor/bin/phpstan analyse
vendor/bin/phpstan analyse --level=max
vendor/bin/phpstan analyse --generate-baseline

# Psalm
vendor/bin/psalm
vendor/bin/psalm --set-baseline=psalm-baseline.xml
vendor/bin/psalm --show-info=true
```

## Estilo de código

### Configuração do PHP-CS-Fixer

```php
<?php
// .php-cs-fixer.php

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

        // Modo estrito
        'declare_strict_types' => true,
        'strict_comparison' => true,
        'strict_param' => true,

        // PHP moderno
        'modernize_strpos' => true,
        'get_class_to_class_keyword' => true,
        'use_arrow_functions' => true,

        // Arrays
        'array_syntax' => ['syntax' => 'short'],
        'trailing_comma_in_multiline' => [
            'elements' => ['arrays', 'arguments', 'parameters', 'match'],
        ],
        'no_whitespace_before_comma_in_array' => true,

        // Classes
        'final_class' => true,
        'final_public_method_for_abstract_class' => true,
        'class_definition' => [
            'single_line' => true,
            'inline_constructor_arguments' => false,
        ],

        // Métodos
        'method_argument_space' => [
            'on_multiline' => 'ensure_fully_multiline',
            'keep_multiple_spaces_after_comma' => false,
        ],
        'function_declaration' => [
            'closure_function_spacing' => 'none',
        ],

        // PHPDoc
        'phpdoc_align' => ['align' => 'left'],
        'phpdoc_order' => true,
        'phpdoc_separation' => true,
        'phpdoc_summary' => true,
        'phpdoc_to_comment' => [
            'ignored_tags' => ['todo', 'psalm-suppress'],
        ],
        'no_superfluous_phpdoc_tags' => [
            'allow_mixed' => true,
            'remove_inheritdoc' => true,
        ],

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

        // Operadores
        'binary_operator_spaces' => [
            'default' => 'single_space',
        ],
        'concat_space' => ['spacing' => 'one'],
        'not_operator_with_successor_space' => true,
        'ternary_to_null_coalescing' => true,

        // Estruturas de controle
        'yoda_style' => false,
        'simplified_if_return' => true,
        'simplified_null_return' => true,
    ])
    ->setFinder($finder);
```

### Comandos

```bash
# Verificar as violações
vendor/bin/php-cs-fixer fix --dry-run --diff

# Corrigir todas as violações
vendor/bin/php-cs-fixer fix

# Corrigir um único arquivo
vendor/bin/php-cs-fixer fix src/Domain/Entity/User.php

# Mostrar a explicação das regras
vendor/bin/php-cs-fixer describe @PER-CS3x0
```

## Testes de arquitetura

### PHPat (testes de arquitetura)

```php
<?php

declare(strict_types=1);

namespace App\Tests\Architecture;

use PHPat\Selector\Selector;
use PHPat\Test\Builder\Rule;
use PHPat\Test\PHPat;

final class ArchitectureTest
{
    public function test_domain_should_not_depend_on_infrastructure(): Rule
    {
        return PHPat::rule()
            ->classes(Selector::inNamespace('App\Domain'))
            ->shouldNotDependOn()
            ->classes(Selector::inNamespace('App\Infrastructure'))
            ->because('O Domain deve ser independente da infraestrutura');
    }

    public function test_domain_should_not_depend_on_application(): Rule
    {
        return PHPat::rule()
            ->classes(Selector::inNamespace('App\Domain'))
            ->shouldNotDependOn()
            ->classes(Selector::inNamespace('App\Application'))
            ->because('O Domain não deve conhecer a camada de aplicação');
    }

    public function test_application_should_not_depend_on_infrastructure(): Rule
    {
        return PHPat::rule()
            ->classes(Selector::inNamespace('App\Application'))
            ->shouldNotDependOn()
            ->classes(Selector::inNamespace('App\Infrastructure'))
            ->because('A Application deve depender de abstrações, não de implementações');
    }

    public function test_controllers_should_not_use_doctrine_directly(): Rule
    {
        return PHPat::rule()
            ->classes(Selector::inNamespace('App\Presentation\Controller'))
            ->shouldNotDependOn()
            ->classes(Selector::inNamespace('Doctrine'))
            ->because('Os controladores devem usar serviços de aplicação, não repositories diretamente');
    }

    public function test_entities_should_be_final(): Rule
    {
        return PHPat::rule()
            ->classes(Selector::inNamespace('App\Domain\Entity'))
            ->shouldBeFinal()
            ->because('As entidades não devem ser estendidas');
    }
}
```

```neon
# phpstan.neon
# O PHPat não executa nenhuma regra enquanto a classe de teste não estiver registrada aqui (composer require --dev phpat/phpat)
includes:
    - vendor/phpat/phpat/extension.neon

services:
    -
        class: App\Tests\Architecture\ArchitectureTest
        tags:
            - phpat.test
```

### Deptrac (dependências entre camadas)

```yaml
# deptrac.yaml
deptrac:
  paths:
    - ./src

  layers:
    - name: Domain
      collectors:
        - type: classLike
          value: ^App\\Domain\\.*

    - name: Application
      collectors:
        - type: classLike
          value: ^App\\Application\\.*

    - name: Infrastructure
      collectors:
        - type: classLike
          value: ^App\\Infrastructure\\.*

    - name: Presentation
      collectors:
        - type: classLike
          value: ^App\\Presentation\\.*

  ruleset:
    Domain: []  # O Domain não depende de nada
    Application:
      - Domain
    Infrastructure:
      - Domain
      - Application
    Presentation:
      - Application
      - Domain
```

```bash
# Executar o deptrac
vendor/bin/deptrac analyse
```

## Métricas de código

### PHP Insights

```php
<?php
// phpinsights.php

declare(strict_types=1);

return [
    'preset' => 'default',
    'ide' => 'phpstorm',
    'exclude' => [
        'var',
        'vendor',
        'tests',
    ],
    'add' => [],
    'remove' => [],
    'config' => [
        \NunoMaduro\PhpInsights\Domain\Insights\ForbiddenDefineFunctions::class => [
            'ignore' => ['src/Kernel.php'],
        ],
        \PHP_CodeSniffer\Standards\Generic\Sniffs\Files\LineLengthSniff::class => [
            'lineLimit' => 120,
            'absoluteLineLimit' => 160,
        ],
        \SlevomatCodingStandard\Sniffs\Functions\FunctionLengthSniff::class => [
            'maxLinesLength' => 50,
        ],
    ],
    'requirements' => [
        'min-quality' => 80,
        'min-complexity' => 80,
        'min-architecture' => 80,
        'min-style' => 80,
    ],
];
```

```bash
# Executar o insights
vendor/bin/phpinsights

# Com correção
vendor/bin/phpinsights --fix
```

### PHPMD (Mess Detector)

```xml
<?xml version="1.0"?>
<!-- phpmd.xml -->
<ruleset name="Project Rules"
         xmlns="http://pmd.sf.net/ruleset/1.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://pmd.sf.net/ruleset/1.0.0
                             http://pmd.sf.net/ruleset_xml_schema.xsd"
         xsi:noNamespaceSchemaLocation="http://pmd.sf.net/ruleset_xml_schema.xsd">

    <description>Regras de codificação do projeto</description>

    <rule ref="rulesets/cleancode.xml">
        <exclude name="StaticAccess"/>
    </rule>
    <rule ref="rulesets/codesize.xml">
        <exclude name="ExcessivePublicCount"/>
    </rule>
    <rule ref="rulesets/controversial.xml"/>
    <rule ref="rulesets/design.xml"/>
    <rule ref="rulesets/naming.xml">
        <exclude name="ShortVariable"/>
    </rule>
    <rule ref="rulesets/unusedcode.xml"/>

    <!-- Limites personalizados -->
    <rule ref="rulesets/codesize.xml/CyclomaticComplexity">
        <properties>
            <property name="reportLevel" value="10"/>
        </properties>
    </rule>
    <rule ref="rulesets/codesize.xml/NPathComplexity">
        <properties>
            <property name="minimum" value="200"/>
        </properties>
    </rule>
</ruleset>
```

```bash
# Executar o PHPMD
# No PHP 8.6, o PHPMD 3.0.0 falha no modo paralelo: adicionar --threads 1
vendor/bin/phpmd analyze src --format text --ruleset phpmd.xml
```

## Integração CI/CD

### GitHub Actions

```yaml
# .github/workflows/quality.yml
name: Qualidade do código

on: [push, pull_request]

jobs:
  quality:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v7

      - name: Setup PHP
        uses: shivammathur/setup-php@v2
        with:
          php-version: '8.5'
          coverage: xdebug

      - name: Instalar dependências
        run: composer install --prefer-dist --no-progress

      - name: Verificar o estilo do código
        run: vendor/bin/php-cs-fixer fix --dry-run --diff

      - name: Executar PHPStan
        run: vendor/bin/phpstan analyse

      - name: Executar Psalm
        run: vendor/bin/psalm --no-progress

      - name: Executar os testes com cobertura
        run: vendor/bin/phpunit --coverage-clover coverage.xml

      - name: Verificar o limite de cobertura
        run: |
          COVERAGE=$(php -r "echo round(simplexml_load_file('coverage.xml')->project->metrics['coveredstatements'] / simplexml_load_file('coverage.xml')->project->metrics['statements'] * 100);")
          echo "Cobertura: $COVERAGE%"
          if [ "$COVERAGE" -lt 80 ]; then
            echo "A cobertura está abaixo de 80%"
            exit 1
          fi

      - name: Enviar a cobertura
        uses: codecov/codecov-action@v7
        with:
          files: coverage.xml
```

### GitLab CI

```yaml
# .gitlab-ci.yml
stages:
  - quality
  - test

variables:
  COMPOSER_CACHE_DIR: "$CI_PROJECT_DIR/.composer-cache"

cache:
  paths:
    - .composer-cache/

default:
  before_script:
    - apt-get update && apt-get install -y git unzip
    # https://getcomposer.org/doc/faqs/how-to-install-composer-programmatically.md
    - php -r "copy('https://getcomposer.org/installer', 'composer-setup.php');"
    - php -r "if (hash_file('sha384', 'composer-setup.php') !== trim(file_get_contents('https://composer.github.io/installer.sig'))) { exit(1); }"
    - php composer-setup.php --install-dir=/usr/local/bin --filename=composer

code-style:
  stage: quality
  image: php:8.5-cli
  script:
    - composer install --prefer-dist --no-progress
    - vendor/bin/php-cs-fixer fix --dry-run --diff

static-analysis:
  stage: quality
  image: php:8.5-cli
  script:
    - composer install --prefer-dist --no-progress
    - vendor/bin/phpstan analyse
    - vendor/bin/psalm --no-progress

tests:
  stage: test
  image: php:8.5-cli
  script:
    - composer install --prefer-dist --no-progress
    - pecl install pcov && docker-php-ext-enable pcov
    - vendor/bin/phpunit --coverage-text
  coverage: '/^\s*Lines:\s*\d+.\d+\%/'
```

## Quality Gates

### Limites mínimos

| Métrica | Meta | Mínimo |
|--------|--------|---------|
| Nível do PHPStan | 10 | 9 |
| Cobertura de código | 85% | 80% |
| Complexidade ciclomática | < 10 | < 15 |
| Tamanho de método | < 30 linhas | < 50 linhas |
| Tamanho de classe | < 200 linhas | < 300 linhas |
| Qualidade do PHP Insights | 90 | 80 |

### Checklist de qualidade

- [ ] O PHPStan passa no nível 10+
- [ ] Nenhuma violação do PHP-CS-Fixer
- [ ] Cobertura de código > 80%
- [ ] Nenhum problema crítico do Psalm
- [ ] Os testes de arquitetura passam (PHPat/Deptrac)
- [ ] As regras do PHPMD passam
- [ ] Sem vulnerabilidades de segurança (composer audit)
- [ ] Dependências atualizadas
