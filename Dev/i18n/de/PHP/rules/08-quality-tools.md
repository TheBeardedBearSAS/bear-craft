# Werkzeuge für die PHP-Codequalität

## Statische Analyse

### PHPStan-Konfiguration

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

    # Strikte Einstellungen
    checkTooWideReturnTypesInProtectedAndPublicMethods: true
    checkUninitializedProperties: true

    # Eigene Regeln
    ignoreErrors:
        # mixed in Tests erlauben
        - '#Parameter \#\d+ \$callback of function array_map expects callable#'

    reportUnmatchedIgnoredErrors: false

    # Bleeding-Edge-Funktionen
    treatPhpDocTypesAsCertain: false
```

### PHPStan-Erweiterungen

```bash
# Strikte Regeln installieren
composer require --dev phpstan/phpstan-strict-rules

# Frameworkspezifisch
composer require --dev phpstan/phpstan-doctrine
composer require --dev phpstan/phpstan-symfony
composer require --dev phpstan/phpstan-phpunit

# Deprecation-Regeln
composer require --dev phpstan/phpstan-deprecation-rules
```

### Psalm-Konfiguration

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

### Statische Analyse ausführen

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

## Codestil

### PHP-CS-Fixer-Konfiguration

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

        // Strikter Modus
        'declare_strict_types' => true,
        'strict_comparison' => true,
        'strict_param' => true,

        // Modernes PHP
        'modernize_strpos' => true,
        'get_class_to_class_keyword' => true,
        'use_arrow_functions' => true,

        // Arrays
        'array_syntax' => ['syntax' => 'short'],
        'trailing_comma_in_multiline' => [
            'elements' => ['arrays', 'arguments', 'parameters', 'match'],
        ],
        'no_whitespace_before_comma_in_array' => true,

        // Klassen
        'final_class' => true,
        'final_public_method_for_abstract_class' => true,
        'class_definition' => [
            'single_line' => true,
            'inline_constructor_arguments' => false,
        ],

        // Methoden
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

        // Operatoren
        'binary_operator_spaces' => [
            'default' => 'single_space',
        ],
        'concat_space' => ['spacing' => 'one'],
        'not_operator_with_successor_space' => true,
        'ternary_to_null_coalescing' => true,

        // Kontrollstrukturen
        'yoda_style' => false,
        'simplified_if_return' => true,
        'simplified_null_return' => true,
    ])
    ->setFinder($finder);
```

### Befehle

```bash
# Verstöße prüfen
vendor/bin/php-cs-fixer fix --dry-run --diff

# Alle Verstöße beheben
vendor/bin/php-cs-fixer fix

# Eine einzelne Datei korrigieren
vendor/bin/php-cs-fixer fix src/Domain/Entity/User.php

# Erklärung der Regeln anzeigen
vendor/bin/php-cs-fixer describe @PER-CS3x0
```

## Architekturtests

### PHPat (Architekturtests)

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
            ->because('Die Domain sollte von der Infrastruktur unabhängig sein');
    }

    public function test_domain_should_not_depend_on_application(): Rule
    {
        return PHPat::rule()
            ->classes(Selector::inNamespace('App\Domain'))
            ->shouldNotDependOn()
            ->classes(Selector::inNamespace('App\Application'))
            ->because('Die Domain sollte die Application-Schicht nicht kennen');
    }

    public function test_application_should_not_depend_on_infrastructure(): Rule
    {
        return PHPat::rule()
            ->classes(Selector::inNamespace('App\Application'))
            ->shouldNotDependOn()
            ->classes(Selector::inNamespace('App\Infrastructure'))
            ->because('Die Application sollte von Abstraktionen abhängen, nicht von Implementierungen');
    }

    public function test_controllers_should_not_use_doctrine_directly(): Rule
    {
        return PHPat::rule()
            ->classes(Selector::inNamespace('App\Presentation\Controller'))
            ->shouldNotDependOn()
            ->classes(Selector::inNamespace('Doctrine'))
            ->because('Controller sollten Anwendungsdienste verwenden, nicht direkt Repositories');
    }

    public function test_entities_should_be_final(): Rule
    {
        return PHPat::rule()
            ->classes(Selector::inNamespace('App\Domain\Entity'))
            ->shouldBeFinal()
            ->because('Entitäten sollten nicht erweitert werden');
    }
}
```

```neon
# phpstan.neon
# PHPat führt keine Regel aus, solange die Testklasse hier nicht registriert ist (composer require --dev phpat/phpat)
includes:
    - vendor/phpat/phpat/extension.neon

services:
    -
        class: App\Tests\Architecture\ArchitectureTest
        tags:
            - phpat.test
```

### Deptrac (Schichtabhängigkeiten)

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
    Domain: []  # Die Domain hängt von nichts ab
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
# deptrac ausführen
vendor/bin/deptrac analyse
```

## Codemetriken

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
# Insights ausführen
vendor/bin/phpinsights

# Mit Korrektur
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

    <description>Codierregeln des Projekts</description>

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

    <!-- Eigene Schwellenwerte -->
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
# PHPMD ausführen
# Unter PHP 8.6 stürzt PHPMD 3.0.0 im Parallelmodus ab: --threads 1 ergänzen
vendor/bin/phpmd analyze src --format text --ruleset phpmd.xml
```

## CI/CD-Integration

### GitHub Actions

```yaml
# .github/workflows/quality.yml
name: Codequalität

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

      - name: Abhängigkeiten installieren
        run: composer install --prefer-dist --no-progress

      - name: Codestil prüfen
        run: vendor/bin/php-cs-fixer fix --dry-run --diff

      - name: PHPStan ausführen
        run: vendor/bin/phpstan analyse

      - name: Psalm ausführen
        run: vendor/bin/psalm --no-progress

      - name: Tests mit Abdeckung ausführen
        run: vendor/bin/phpunit --coverage-clover coverage.xml

      - name: Abdeckungsschwelle prüfen
        run: |
          COVERAGE=$(php -r "echo round(simplexml_load_file('coverage.xml')->project->metrics['coveredstatements'] / simplexml_load_file('coverage.xml')->project->metrics['statements'] * 100);")
          echo "Abdeckung: $COVERAGE%"
          if [ "$COVERAGE" -lt 80 ]; then
            echo "Die Abdeckung liegt unter 80%"
            exit 1
          fi

      - name: Abdeckung hochladen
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

### Mindestschwellen

| Metrik | Ziel | Minimum |
|--------|--------|---------|
| PHPStan-Level | 10 | 9 |
| Codeabdeckung | 85% | 80% |
| Zyklomatische Komplexität | < 10 | < 15 |
| Methodenlänge | < 30 Zeilen | < 50 Zeilen |
| Klassenlänge | < 200 Zeilen | < 300 Zeilen |
| PHP-Insights-Qualität | 90 | 80 |

### Qualitäts-Checkliste

- [ ] PHPStan läuft auf Level 10+ fehlerfrei
- [ ] Keine PHP-CS-Fixer-Verstöße
- [ ] Codeabdeckung > 80%
- [ ] Keine kritischen Psalm-Probleme
- [ ] Architekturtests bestehen (PHPat/Deptrac)
- [ ] PHPMD-Regeln bestehen
- [ ] Keine Sicherheitslücken (composer audit)
- [ ] Abhängigkeiten aktuell
