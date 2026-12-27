# Ferramentas de qualidade

## Visão geral

O uso das ferramentas de qualidade é **OBRIGATÓRIO** para garantir um código manutenível, seguro e performático.

**Objetivos:**
- ✅ PHPStan no nível máximo (nenhum erro tolerado)
- ✅ PHP-CS-Fixer automático
- ✅ Rector para modernização do código
- ✅ Deptrac para validação da arquitetura
- ✅ Infection para mutation testing

> **Referências:**
> - `03-coding-standards.md` - Padrões de código
> - `07-testing-tdd-bdd.md` - Testes e cobertura
> - `02-architecture-clean-ddd.md` - Arquitetura validada

---

## Índice

1. [PHPStan - Análise estática](#phpstan---análise-estática)
2. [PHP-CS-Fixer - Estilo de código](#php-cs-fixer---estilo-de-código)
3. [Rector - Refatoração automática](#rector---refatoração-automática)
4. [Deptrac - Limites de arquitetura](#deptrac---limites-de-arquitetura)
5. [Infection - Mutation testing](#infection---mutation-testing)
6. [PHPCPD - Detecção de duplicação](#phpcpd---detecção-de-duplicação)
7. [PHPMetrics - Métricas](#phpmetrics---métricas)
8. [Pipeline de qualidade](#pipeline-de-qualidade)

---

## PHPStan - Análise estática

### Configuração phpstan.neon

```neon
# phpstan.neon - Configuração estrita para Acme Travel

parameters:
    # ✅ OBRIGATÓRIO: nível máximo
    level: max

    paths:
        - src
        - tests

    # Exclusões justificadas
    excludePaths:
        - src/Kernel.php
        - tests/bootstrap.php

    # ✅ Verificações estritas adicionais
    checkExplicitMixedMissingReturn: true
    checkFunctionNameCase: true
    checkInternalClassCaseSensitivity: true
    checkMissingVarTagTypehint: true
    checkTooWideReturnTypesInProtectedAndPublicMethods: true
    checkUninitializedProperties: true
    checkDynamicProperties: true

    # ✅ Regras estritas do Doctrine
    doctrine:
        repositoryClass: App\Infrastructure\Persistence\Doctrine\Repository\DoctrineReservationRepository
        objectManagerLoader: tests/object-manager.php

    # ✅ Regras estritas do Symfony
    symfony:
        containerXmlPath: var/cache/dev/App_KernelDevDebugContainer.xml
        consoleApplicationLoader: tests/console-application.php

    # Baseline para migração progressiva (a eliminar)
    # includes:
    #     - phpstan-baseline.neon

    # ✅ Extensões obrigatórias
    # (instaladas via composer)
    # - phpstan/phpstan-doctrine
    # - phpstan/phpstan-symfony
    # - phpstan/phpstan-phpunit
    # - phpstan/phpstan-strict-rules
    # - phpstan/phpstan-deprecation-rules

    # Ignorar temporariamente certos padrões
    ignoreErrors:
        # Exemplo: erros legados (a corrigir progressivamente)
        # - '#Call to an undefined method.*Repository::findCustom#'

    # Reportar erros sem correspondência (detecta baseline obsoleta)
    reportUnmatchedIgnoredErrors: true

    # Paralelização
    parallel:
        jobSize: 20
        maximumNumberOfProcesses: 4
        minimumNumberOfJobsPerProcess: 2
```

### Extensões PHPStan obrigatórias

```bash
# Instalação via Composer
make composer-require-dev PKG="phpstan/phpstan"
make composer-require-dev PKG="phpstan/extension-installer"
make composer-require-dev PKG="phpstan/phpstan-doctrine"
make composer-require-dev PKG="phpstan/phpstan-symfony"
make composer-require-dev PKG="phpstan/phpstan-phpunit"
make composer-require-dev PKG="phpstan/phpstan-strict-rules"
make composer-require-dev PKG="phpstan/phpstan-deprecation-rules"
```

### Uso

```bash
# Análise completa
make phpstan

# Geração da baseline (SOMENTE para migração)
make phpstan-baseline

# ⚠️ A baseline deve ser eliminada progressivamente
# Objetivo: 0 erros sem baseline
```

### Exemplos de erros detectados

#### ❌ Tipo misto não documentado

```php
<?php

class ReservationService
{
    // ❌ Erro do PHPStan: Missing return type
    public function calculate($reservation)
    {
        return $reservation->getTotal();
    }
}
```

#### ✅ Correção: tipos explícitos

```php
<?php

final readonly class ReservationService
{
    // ✅ Tipos explícitos
    public function calculate(Reservation $reservation): Money
    {
        return $reservation->getTotal();
    }
}
```

#### ❌ Propriedade não inicializada

```php
<?php

class Reservation
{
    // ❌ Erro do PHPStan: Property not initialized
    private Money $montantTotal;

    public function __construct()
    {
        // Inicialização esquecida
    }
}
```

#### ✅ Correção: inicialização obrigatória

```php
<?php

final class Reservation
{
    // ✅ Inicializado no construtor
    private Money $montantTotal;

    public function __construct(Money $montantTotal)
    {
        $this->montantTotal = $montantTotal;
    }
}

// Ou com uma propriedade readonly (PHP 8.2+)
final readonly class Reservation
{
    // ✅ readonly força a inicialização
    public function __construct(
        private Money $montantTotal,
    ) {}
}
```

### Métricas do PHPStan

| Estado | Erros | Ação |
|------|---------|--------|
| 🔴 BLOQUEANTE | > 0 | Corrigir imediatamente |
| 🟢 OK | 0 | Manter |

**Regra de ouro: ZERO erros PHPStan no nível máximo**

---

## PHP-CS-Fixer - Estilo de código

### Configuração .php-cs-fixer.dist.php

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

        // ✅ Regras estritas adicionais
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

        // ✅ Tipo de retorno void
        'void_return' => true,

        // ✅ Type hints estritos
        'fully_qualified_strict_types' => true,

        // ✅ Vírgula final em arrays multilinha
        'trailing_comma_in_multiline' => [
            'elements' => ['arrays', 'arguments', 'parameters'],
        ],

        // ✅ Visibilidade obrigatória
        'visibility_required' => [
            'elements' => ['const', 'method', 'property'],
        ],

        // ✅ Propriedades readonly (PHP 8.1+)
        'readonly_property' => true,
    ])
    ->setFinder($finder)
    ->setRiskyAllowed(true)
    ->setUsingCache(true)
    ->setCacheFile(__DIR__ . '/var/.php-cs-fixer.cache');
```

### Uso

```bash
# Dry-run (verificação sem modificar)
make cs-fixer-dry

# Aplicação das correções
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

### Exemplos de correções automáticas

#### Antes do PHP-CS-Fixer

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

#### Depois do PHP-CS-Fixer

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

## Rector - Refatoração automática

### Configuração rector.php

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
        // Confia nos docblocks: um @var errado faz com que remova um argumento obrigatório.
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
    // Sets deduzidos das versões instaladas: executar após `composer install`.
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

Se um dry-run não indicar nenhuma alteração, verifique primeiro esta configuração e o limite inferior de `require.php` em `composer.json`: `withPhpSets()` ignora as regras acima desse limite.

### Uso

```bash
# Dry-run (prévia das alterações)
make rector-dry

# Aplicação das alterações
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

### Exemplos de refatoração com Rector

#### Antes do Rector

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
        // ❌ Sem tipo de retorno explícito
        return $this->repository->find($id);
    }
}
```

#### Depois do Rector

```php
<?php

final readonly class ReservationService
{
    // ✅ Constructor injection
    public function __construct(
        private ReservationRepository $repository,
    ) {}

    // ✅ Tipo de retorno explícito
    public function find(string $id): ?Reservation
    {
        return $this->repository->find($id);
    }
}
```

---

## Deptrac - Limites de arquitetura

### Configuração deptrac.yaml

```yaml
# deptrac.yaml - Validação da arquitetura DDD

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
        # ✅ Domain não depende de NADA
        Domain: []

        # ✅ Application depende somente de Domain
        Application:
            - Domain

        # ✅ Infrastructure depende de Domain e Application
        Infrastructure:
            - Domain
            - Application

        # ✅ Presentation depende de Application, Infrastructure e Domain
        Presentation:
            - Application
            - Infrastructure
            - Domain

    # Formatadores dos relatórios
    formatters:
        graphviz:
            hidden_layers: []
            groups: []
            pointToGroups: false

    # Analisar vendor se necessário
    analyser:
        types:
            - class
            - class_superglobal
            - function
            - function_superglobal
```

### Uso

```bash
# Validação da arquitetura
make deptrac

# Saída esperada (sucesso):
# ✅ Domain layer: 0 violations
# ✅ Application layer: 0 violations
# ✅ Infrastructure layer: 0 violations
# ✅ Presentation layer: 0 violations
#
# All rules validated successfully!

# Saída (violação detectada):
# ❌ Domain layer: 1 violation
#
# src/Domain/Reservation/Entity/Reservation.php:5
# Domain must not depend on Infrastructure
# Doctrine\ORM\Mapping\Entity
```

### Exemplos de violações

#### ❌ VIOLAÇÃO: Domain depende do Doctrine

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

#### ✅ CORREÇÃO: mapeamento XML separado (Infrastructure)

```php
<?php

namespace App\Domain\Reservation\Entity;

// ✅ Sem dependência do Doctrine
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

### Configuração infection.json5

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

        // ✅ Mutadores estritos adicionais
        "@function_signature": true,
        "@number": true,
        "@operator": true,
        "@regex": true,
        "@unwrap": true,
        "@cast": true,

        // Ignorar certos mutadores se necessário
        "MethodCallRemoval": {
            "ignore": [
                // "Symfony\\Component\\HttpFoundation\\Response::setStatusCode"
            ]
        }
    },

    // ✅ Pontuações mínimas OBRIGATÓRIAS
    "minMsi": 80,
    "minCoveredMsi": 90,

    // Paralelização
    "threads": 4,

    // Bootstrap para os testes
    "bootstrap": "tests/bootstrap.php",

    // Usar PHPUnit
    "testFramework": "phpunit",
    "testFrameworkOptions": "--configuration=phpunit.xml.dist"
}
```

### Uso

```bash
# Mutation testing completo
make infection

# Com filtro por arquivos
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

### Análise das mutações

#### Mutação eliminada (✅ BOM)

```php
// Código original
if ($amount > 0) {
    return true;
}

// Mutação: operador alterado
if ($amount >= 0) {  // ✅ KILLED pelo teste
    return true;
}

// Teste que elimina a mutação:
public function testAmountMustBeStrictlyPositive(): void
{
    self::assertTrue(Money::fromEuros(1)->isPositive());
    self::assertFalse(Money::fromEuros(0)->isPositive()); // ✅ Detecta >= em vez de >
}
```

#### Mutação sobrevivente (❌ RUIM)

```php
// Código original
public function add(Money $other): Money
{
    return new Money($this->amount + $other->amount);
}

// Mutação: operador alterado
public function add(Money $other): Money
{
    return new Money($this->amount - $other->amount); // ❌ ESCAPED
}

// ❌ Nenhum teste verifica se a soma está correta!
// ✅ CORREÇÃO: adicionar este teste
public function testAddTwoMoneyAmounts(): void
{
    $money1 = Money::fromEuros(100);
    $money2 = Money::fromEuros(50);

    $result = $money1->add($money2);

    self::assertEquals(150, $result->getAmountEuros());
}
```

---

## PHPCPD - Detecção de duplicação

### Uso

```bash
# Detecção de código duplicado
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

### Limites aceitáveis

| Duplicação | Estado | Ação |
|-------------|------|--------|
| 0% | 🟢 EXCELENTE | Manter |
| < 3% | 🟡 ACEITÁVEL | Monitorar |
| 3-5% | 🟠 ATENÇÃO | Refatorar |
| > 5% | 🔴 BLOQUEANTE | Corrigir imediatamente |

---

## PHPMetrics - Métricas

### Uso

```bash
# Geração das métricas
make phpmetrics

# Abre: var/phpmetrics/index.html
```

### Métricas acompanhadas

| Métrica | Meta | Limite |
|----------|-------|--------|
| Complexidade ciclomática | < 5 | < 10 |
| Manutenibilidade (0-100) | > 80 | > 60 |
| LOC por classe | < 150 | < 200 |
| Acoplamento (aferente) | < 5 | < 10 |
| Acoplamento (eferente) | < 5 | < 10 |

---

## Pipeline de qualidade

### Makefile: make quality

```makefile
quality: phpstan cs-fixer-dry rector-dry deptrac phpcpd
	@echo "✅ All quality checks passed"

quality-fix: cs-fixer rector
	@echo "✅ Code automatically fixed"
```

### Uso

```bash
# Verificação (dry-run)
make quality

# Correções automáticas
make quality-fix

# Pipeline de CI completo
make ci
```

### Pipeline de CI (.github/workflows/ci.yml)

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

## Checklist de validação

### Antes de cada commit

- [ ] **PHPStan:** `make phpstan` → 0 erros
- [ ] **CS-Fixer:** `make cs-fixer-dry` → 0 violações
- [ ] **Rector:** `make rector-dry` → 0 sugestões
- [ ] **Deptrac:** `make deptrac` → 0 violações de arquitetura
- [ ] **PHPCPD:** Duplicação < 3%
- [ ] **Tests:** Cobertura > 80%
- [ ] **Infection:** MSI > 80%

### Comandos rápidos

```bash
# ✅ Pipeline de qualidade completo
make quality

# ✅ Correções automáticas
make quality-fix

# ✅ Testes + qualidade
make ci
```

---

## Recursos

- **PHPStan:** [Documentação](https://phpstan.org/user-guide/getting-started)
- **PHP-CS-Fixer:** [Documentação](https://cs.symfony.com/)
- **Rector:** [Documentação](https://getrector.org/documentation)
- **Deptrac:** [Documentação](https://deptrac.github.io/deptrac/)
- **Infection:** [Documentação](https://infection.github.io/guide/)

---

**Data da última atualização:** 2025-01-26
**Versão:** 1.0.0
**Autor:** The Bearded Bear
