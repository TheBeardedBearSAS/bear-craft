# Quality tools

## Overview

Using the quality tools is **MANDATORY** to guarantee maintainable, safe and high-performance code.

**Goals:**
- ✅ PHPStan at max level (no error tolerated)
- ✅ Automatic PHP-CS-Fixer
- ✅ Rector for code modernization
- ✅ Deptrac for architecture validation
- ✅ Infection for mutation testing

> **References:**
> - `03-coding-standards.md` - Coding standards
> - `07-testing-tdd-bdd.md` - Testing and coverage
> - `02-architecture-clean-ddd.md` - Validated architecture

---

## Table of contents

1. [PHPStan - Static analysis](#phpstan---static-analysis)
2. [PHP-CS-Fixer - Code style](#php-cs-fixer---code-style)
3. [Rector - Automated refactoring](#rector---automated-refactoring)
4. [Deptrac - Architecture boundaries](#deptrac---architecture-boundaries)
5. [Infection - Mutation testing](#infection---mutation-testing)
6. [PHPCPD - Duplication detection](#phpcpd---duplication-detection)
7. [PHPMetrics - Metrics](#phpmetrics---metrics)
8. [Quality pipeline](#quality-pipeline)

---

## PHPStan - Static analysis

### phpstan.neon configuration

```neon
# phpstan.neon - Strict configuration for Acme Travel

parameters:
    # ✅ MANDATORY: maximum level
    level: max

    paths:
        - src
        - tests

    # Justified exclusions
    excludePaths:
        - src/Kernel.php
        - tests/bootstrap.php

    # ✅ Additional strict checks
    checkExplicitMixedMissingReturn: true
    checkFunctionNameCase: true
    checkInternalClassCaseSensitivity: true
    checkMissingVarTagTypehint: true
    checkTooWideReturnTypesInProtectedAndPublicMethods: true
    checkUninitializedProperties: true
    checkDynamicProperties: true

    # ✅ Strict Doctrine rules
    doctrine:
        repositoryClass: App\Infrastructure\Persistence\Doctrine\Repository\DoctrineReservationRepository
        objectManagerLoader: tests/object-manager.php

    # ✅ Strict Symfony rules
    symfony:
        containerXmlPath: var/cache/dev/App_KernelDevDebugContainer.xml
        consoleApplicationLoader: tests/console-application.php

    # Baseline for a gradual migration (to be removed)
    # includes:
    #     - phpstan-baseline.neon

    # ✅ Mandatory extensions
    # (installed through composer)
    # - phpstan/phpstan-doctrine
    # - phpstan/phpstan-symfony
    # - phpstan/phpstan-phpunit
    # - phpstan/phpstan-strict-rules
    # - phpstan/phpstan-deprecation-rules

    # Temporarily ignore some patterns
    ignoreErrors:
        # Example: legacy errors (to be fixed gradually)
        # - '#Call to an undefined method.*Repository::findCustom#'

    # Report unmatched errors (detects an outdated baseline)
    reportUnmatchedIgnoredErrors: true

    # Parallelization
    parallel:
        jobSize: 20
        maximumNumberOfProcesses: 4
        minimumNumberOfJobsPerProcess: 2
```

### Mandatory PHPStan extensions

```bash
# Installation through Composer
make composer-require-dev PKG="phpstan/phpstan"
make composer-require-dev PKG="phpstan/extension-installer"
make composer-require-dev PKG="phpstan/phpstan-doctrine"
make composer-require-dev PKG="phpstan/phpstan-symfony"
make composer-require-dev PKG="phpstan/phpstan-phpunit"
make composer-require-dev PKG="phpstan/phpstan-strict-rules"
make composer-require-dev PKG="phpstan/phpstan-deprecation-rules"
```

### Usage

```bash
# Full analysis
make phpstan

# Baseline generation (ONLY for migration)
make phpstan-baseline

# ⚠️ The baseline must be removed gradually
# Goal: 0 errors without a baseline
```

### Examples of detected errors

#### ❌ Undocumented mixed type

```php
<?php

class ReservationService
{
    // ❌ PHPStan error: Missing return type
    public function calculate($reservation)
    {
        return $reservation->getTotal();
    }
}
```

#### ✅ Fix: explicit types

```php
<?php

final readonly class ReservationService
{
    // ✅ Explicit types
    public function calculate(Reservation $reservation): Money
    {
        return $reservation->getTotal();
    }
}
```

#### ❌ Uninitialized property

```php
<?php

class Reservation
{
    // ❌ PHPStan error: Property not initialized
    private Money $montantTotal;

    public function __construct()
    {
        // Initialization forgotten
    }
}
```

#### ✅ Fix: mandatory initialization

```php
<?php

final class Reservation
{
    // ✅ Initialized in the constructor
    private Money $montantTotal;

    public function __construct(Money $montantTotal)
    {
        $this->montantTotal = $montantTotal;
    }
}

// Or with a readonly property (PHP 8.2+)
final readonly class Reservation
{
    // ✅ readonly forces initialization
    public function __construct(
        private Money $montantTotal,
    ) {}
}
```

### PHPStan metrics

| State | Errors | Action |
|------|---------|--------|
| 🔴 BLOCKING | > 0 | Fix immediately |
| 🟢 OK | 0 | Keep it that way |

**Golden rule: ZERO PHPStan errors at max level**

---

## PHP-CS-Fixer - Code style

### .php-cs-fixer.dist.php configuration

```php
<?php

// .php-cs-fixer.dist.php

declare(strict_types=1);

use PhpCsFixer\Config;
use PhpCsFixer\Finder;

$finder = Finder::create()
    ->in(__DIR__ . '/src')
    ->in(__DIR__ . '/tests')
    ->exclude('var')
    ->exclude('vendor')
    ->name('*.php')
    ->notName('*.blade.php')
    ->ignoreDotFiles(true)
    ->ignoreVCS(true);

return (new Config())
    ->setRules([
        '@Symfony' => true,
        '@PER-CS3x0' => true,

        // ✅ Additional strict rules
        'array_syntax' => ['syntax' => 'short'],
        'declare_strict_types' => true,
        'final_class' => true,
        'final_internal_class' => true,
        'global_namespace_import' => [
            'import_classes' => true,
            'import_constants' => true,
            'import_functions' => true,
        ],
        'no_unused_imports' => true,
        'ordered_imports' => [
            'imports_order' => ['class', 'function', 'const'],
            'sort_algorithm' => 'alpha',
        ],
        'php_unit_test_class_requires_covers' => false,
        'phpdoc_align' => ['align' => 'left'],
        'phpdoc_order' => true,
        'phpdoc_to_comment' => false,
        'strict_comparison' => true,
        'strict_param' => true,

        // ✅ Void return type
        'void_return' => true,

        // ✅ Strict type hints
        'fully_qualified_strict_types' => true,

        // ✅ Trailing comma in multiline arrays
        'trailing_comma_in_multiline' => [
            'elements' => ['arrays', 'arguments', 'parameters'],
        ],

        // ✅ Mandatory visibility
        'visibility_required' => [
            'elements' => ['const', 'method', 'property'],
        ],

        // ✅ Readonly properties (PHP 8.1+)
        'readonly_property' => true,
    ])
    ->setFinder($finder)
    ->setRiskyAllowed(true)
    ->setUsingCache(true)
    ->setCacheFile(__DIR__ . '/var/.php-cs-fixer.cache');
```

### Usage

```bash
# Dry-run (check without modifying)
make cs-fixer-dry

# Apply the fixes
make cs-fixer

# Output:
# Loaded config default.
# Using cache file ".php-cs-fixer.cache".
#
# Legend: ?-unknown, I-invalid file syntax, file ignored, S-skipped, .-no changes, F-fixed, E-error
#
# ................F.F........F...
#
# Fixed 3 files in 2.5 seconds
```

### Examples of automatic fixes

#### Before PHP-CS-Fixer

```php
<?php

namespace App\Domain\Reservation\Entity;

use App\Domain\Reservation\ValueObject\Money;
use App\Domain\Reservation\ValueObject\ReservationId;

class Reservation {

    private $id;
    private $montantTotal;

    function __construct(ReservationId $id, Money $montantTotal) {
        $this->id = $id;
        $this->montantTotal = $montantTotal;
    }

    public function getId()
    {
        return $this->id;
    }
}
```

#### After PHP-CS-Fixer

```php
<?php

declare(strict_types=1);

namespace App\Domain\Reservation\Entity;

use App\Domain\Reservation\ValueObject\Money;
use App\Domain\Reservation\ValueObject\ReservationId;

final class Reservation
{
    private ReservationId $id;
    private Money $montantTotal;

    public function __construct(ReservationId $id, Money $montantTotal)
    {
        $this->id = $id;
        $this->montantTotal = $montantTotal;
    }

    public function getId(): ReservationId
    {
        return $this->id;
    }
}
```

---

## Rector - Automated refactoring

### rector.php configuration

```php
<?php

// rector.php

declare(strict_types=1);

use Rector\Config\RectorConfig;
use Rector\Php71\Rector\FuncCall\RemoveExtraParametersRector;
use Rector\Symfony\Set\SymfonySetList;

return RectorConfig::configure()
    ->withPaths([
        __DIR__ . '/src',
        __DIR__ . '/tests',
    ])
    ->withSkip([
        __DIR__ . '/src/Kernel.php',
        // Relies on docblocks: a wrong @var makes it remove a mandatory argument.
        RemoveExtraParametersRector::class,
    ])
    ->withPhpSets(php84: true)
    ->withPreparedSets(
        deadCode: true,
        codeQuality: true,
        codingStyle: true,
        typeDeclarations: true,
        privatization: true,
        phpunitCodeQuality: true,
        doctrineCodeQuality: true,
        symfonyCodeQuality: true,
    )
    // Sets derived from the installed versions: run after `composer install`.
    ->withComposerBased(doctrine: true, phpunit: true, symfony: true)
    ->withSets([
        SymfonySetList::SYMFONY_CONSTRUCTOR_INJECTION,
    ])
    ->withImportNames(
        importNames: true,
        importDocBlockNames: true,
        importShortClasses: false,
        removeUnusedImports: true,
    );
```

If a dry-run reports no change, first check this configuration and the lower bound of `require.php` in `composer.json`: `withPhpSets()` ignores rules above that bound.

### Usage

```bash
# Dry-run (preview the changes)
make rector-dry

# Apply the changes
make rector

# Output:
# [OK] Rector is done! 25 files changed
#
# Changes:
# - src/Domain/Reservation/Entity/Reservation.php:15
#   Array to readonly property
# - src/Application/UseCase/CreateReservation.php:23
#   Constructor injection instead of setter injection
```

### Examples of Rector refactoring

#### Before Rector

```php
<?php

class ReservationService
{
    private ReservationRepository $repository;

    // ❌ Setter injection
    public function setRepository(ReservationRepository $repository): void
    {
        $this->repository = $repository;
    }

    public function find(string $id): ?Reservation
    {
        // ❌ No explicit return type
        return $this->repository->find($id);
    }
}
```

#### After Rector

```php
<?php

final readonly class ReservationService
{
    // ✅ Constructor injection
    public function __construct(
        private ReservationRepository $repository,
    ) {}

    // ✅ Explicit return type
    public function find(string $id): ?Reservation
    {
        return $this->repository->find($id);
    }
}
```

---

## Deptrac - Architecture boundaries

### deptrac.yaml configuration

```yaml
# deptrac.yaml - DDD architecture validation

deptrac:
    paths:
        - ./src

    exclude_files:
        - '#.*test.*#'

    layers:
        - name: Domain
          collectors:
              - type: directory
                value: src/Domain/.*

        - name: Application
          collectors:
              - type: directory
                value: src/Application/.*

        - name: Infrastructure
          collectors:
              - type: directory
                value: src/Infrastructure/.*

        - name: Presentation
          collectors:
              - type: directory
                value: src/Presentation/.*

    ruleset:
        # ✅ Domain depends on NOTHING
        Domain: []

        # ✅ Application depends only on Domain
        Application:
            - Domain

        # ✅ Infrastructure depends on Domain and Application
        Infrastructure:
            - Domain
            - Application

        # ✅ Presentation depends on Application, Infrastructure and Domain
        Presentation:
            - Application
            - Infrastructure
            - Domain

    # Report formatters
    formatters:
        graphviz:
            hidden_layers: []
            groups: []
            pointToGroups: false

    # Analyse vendor if needed
    analyser:
        types:
            - class
            - class_superglobal
            - function
            - function_superglobal
```

### Usage

```bash
# Architecture validation
make deptrac

# Expected output (success):
# ✅ Domain layer: 0 violations
# ✅ Application layer: 0 violations
# ✅ Infrastructure layer: 0 violations
# ✅ Presentation layer: 0 violations
#
# All rules validated successfully!

# Output (violation detected):
# ❌ Domain layer: 1 violation
#
# src/Domain/Reservation/Entity/Reservation.php:5
# Domain must not depend on Infrastructure
# Doctrine\ORM\Mapping\Entity
```

### Examples of violations

#### ❌ VIOLATION: Domain depends on Doctrine

```php
<?php

namespace App\Domain\Reservation\Entity;

use Doctrine\ORM\Mapping as ORM; // ❌ VIOLATION

#[ORM\Entity]
class Reservation
{
    // ...
}
```

#### ✅ FIX: separate XML mapping (Infrastructure)

```php
<?php

namespace App\Domain\Reservation\Entity;

// ✅ No Doctrine dependency
final class Reservation
{
    private ReservationId $id;
    // ...
}
```

```xml
<!-- Infrastructure/Persistence/Doctrine/Mapping/Reservation.orm.xml -->
<doctrine-mapping>
    <entity name="App\Domain\Reservation\Entity\Reservation" table="reservation">
        <id name="id" type="reservation_id"/>
    </entity>
</doctrine-mapping>
```

---

## Infection - Mutation testing

### infection.json5 configuration

```json5
{
    "$schema": "vendor/infection/infection/resources/schema.json",

    "source": {
        "directories": ["src"],
        "excludes": [
            "Kernel.php",
            "DataFixtures"
        ]
    },

    "timeout": 10,

    "logs": {
        "text": "var/infection/infection.log",
        "html": "var/infection/index.html",
        "summary": "var/infection/summary.log",
        "json": "var/infection/infection.json",
        "github": true,
        "stryker": {
            "badge": "main"
        }
    },

    "tmpDir": "var/infection",

    "mutators": {
        "@default": true,

        // ✅ Additional strict mutators
        "@function_signature": true,
        "@number": true,
        "@operator": true,
        "@regex": true,
        "@unwrap": true,
        "@cast": true,

        // Ignore some mutators if needed
        "MethodCallRemoval": {
            "ignore": [
                // "Symfony\\Component\\HttpFoundation\\Response::setStatusCode"
            ]
        }
    },

    // ✅ MANDATORY minimum scores
    "minMsi": 80,
    "minCoveredMsi": 90,

    // Parallelization
    "threads": 4,

    // Bootstrap for tests
    "bootstrap": "tests/bootstrap.php",

    // Use PHPUnit
    "testFramework": "phpunit",
    "testFrameworkOptions": "--configuration=phpunit.xml.dist"
}
```

### Utilisation

```bash
# Full mutation testing
make infection

# With a file filter
docker-compose exec php vendor/bin/infection \
    --filter=src/Domain/Reservation/ValueObject/Money.php

# Output:
# Infection - PHP Mutation Testing Framework
#
# You are running Infection with xdebug enabled.
#
# Running mutation tests...
#
#  150/150 [▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓] 100% 2 mins
#
# Metrics:
#     Mutation Score Indicator (MSI): 82%
#     Mutation Code Coverage: 95%
#     Covered Code MSI: 92%
#
# Mutations:
#     Total: 150
#     Killed: 123 (82%)
#     Errors: 5 (3.3%)
#     Escaped: 15 (10%)
#     Timed Out: 7 (4.7%)
#     Not Covered: 0 (0%)
```

### Mutation analysis

#### Killed mutation (✅ GOOD)

```php
// Original code
if ($amount > 0) {
    return true;
}

// Mutation: operator changed
if ($amount >= 0) {  // ✅ KILLED by the test
    return true;
}

// Test that kills the mutation:
public function testAmountMustBeStrictlyPositive(): void
{
    self::assertTrue(Money::fromEuros(1)->isPositive());
    self::assertFalse(Money::fromEuros(0)->isPositive()); // ✅ Detects >= instead of >
}
```

#### Escaped mutation (❌ BAD)

```php
// Original code
public function add(Money $other): Money
{
    return new Money($this->amount + $other->amount);
}

// Mutation: operator changed
public function add(Money $other): Money
{
    return new Money($this->amount - $other->amount); // ❌ ESCAPED
}

// ❌ No test checking that the addition is correct!
// ✅ FIX: add this test
public function testAddTwoMoneyAmounts(): void
{
    $money1 = Money::fromEuros(100);
    $money2 = Money::fromEuros(50);

    $result = $money1->add($money2);

    self::assertEquals(150, $result->getAmountEuros());
}
```

---

## PHPCPD - Duplication detection

### Usage

```bash
# Code duplication detection
make phpcpd

# Output:
# phpcpd 6.0.3 by Sebastian Bergmann.
#
# Found 2 clones with 45 duplicated lines in 4 files:
#
#   - src/Domain/Reservation/Service/PricingService.php:23-35
#     src/Domain/Sejour/Service/PricingService.php:28-40
#
# 0.50% duplicated lines out of 9000 total lines of code.
```

### Acceptable thresholds

| Duplication | State | Action |
|-------------|------|--------|
| 0% | 🟢 EXCELLENT | Keep it that way |
| < 3% | 🟡 ACCEPTABLE | Monitor |
| 3-5% | 🟠 WARNING | Refactor |
| > 5% | 🔴 BLOCKING | Fix immediately |

---

## PHPMetrics - Metrics

### Usage

```bash
# Generate the metrics
make phpmetrics

# Opens: var/phpmetrics/index.html
```

### Tracked metrics

| Metric | Target | Limit |
|----------|-------|--------|
| Cyclomatic complexity | < 5 | < 10 |
| Maintainability (0-100) | > 80 | > 60 |
| LOC per class | < 150 | < 200 |
| Coupling (afferent) | < 5 | < 10 |
| Coupling (efferent) | < 5 | < 10 |

---

## Quality pipeline

### Makefile: make quality

```makefile
quality: phpstan cs-fixer-dry rector-dry deptrac phpcpd
	@echo "✅ All quality checks passed"

quality-fix: cs-fixer rector
	@echo "✅ Code automatically fixed"
```

### Usage

```bash
# Check (dry-run)
make quality

# Automatic fixes
make quality-fix

# Full CI pipeline
make ci
```

### CI pipeline (.github/workflows/ci.yml)

```yaml
name: CI

on: [push, pull_request]

jobs:
  quality:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - name: Build Docker
        run: make build

      - name: Start services
        run: make up

      - name: Install dependencies
        run: make composer-install

      - name: PHPStan
        run: make phpstan

      - name: CS-Fixer (dry-run)
        run: make cs-fixer-dry

      - name: Rector (dry-run)
        run: make rector-dry

      - name: Deptrac
        run: make deptrac

      - name: PHPCPD
        run: make phpcpd

  tests:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - name: Build Docker
        run: make build

      - name: Start services
        run: make up

      - name: Install dependencies
        run: make composer-install

      - name: Reset database
        run: make db-reset

      - name: PHPUnit
        run: make test-coverage

      - name: Infection
        run: make infection

      - name: Behat
        run: make behat
```

---

## Validation checklist

### Before each commit

- [ ] **PHPStan:** `make phpstan` → 0 errors
- [ ] **CS-Fixer:** `make cs-fixer-dry` → 0 violations
- [ ] **Rector:** `make rector-dry` → 0 suggestion
- [ ] **Deptrac:** `make deptrac` → 0 architecture violations
- [ ] **PHPCPD:** Duplication < 3%
- [ ] **Tests:** Coverage > 80%
- [ ] **Infection:** MSI > 80%

### Quick commands

```bash
# ✅ Full quality pipeline
make quality

# ✅ Automatic fixes
make quality-fix

# ✅ Tests + quality
make ci
```

---

## Resources

- **PHPStan:** [Documentation](https://phpstan.org/user-guide/getting-started)
- **PHP-CS-Fixer:** [Documentation](https://cs.symfony.com/)
- **Rector:** [Documentation](https://getrector.org/documentation)
- **Deptrac:** [Documentation](https://deptrac.github.io/deptrac/)
- **Infection:** [Documentation](https://infection.github.io/guide/)

---

**Last updated:** 2025-01-26
**Version:** 1.0.0
**Author:** The Bearded Bear
