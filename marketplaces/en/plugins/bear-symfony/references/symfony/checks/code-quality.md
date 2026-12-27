# Symfony Code Quality Audit

## Arguments

$ARGUMENTS : Path of the Symfony project to audit (optional, default: current directory)

## Plan Mode

> Plan mode is activated automatically when the scope spans multiple modules or requires cross-cutting investigation.

## MISSION

You are a software quality expert tasked with auditing the code quality of a Symfony project against PSR-12, PHPStan level 10 (PHPStan 2.x) and modern PHP best practices.

### Step 1 : Environment Verification

1. Identify the project directory
2. Check that the quality tools are present in composer.json
3. Check the PHP version in use

**Rules reference** : `${CLAUDE_PLUGIN_ROOT}/references/symfony/quality-tools.md`

### Step 2 : PSR-12 Verification

Run PHP_CodeSniffer to check PSR-12 compliance:

```bash
# Check whether phpcs is installed
docker run --rm -v $(pwd):/app php:8.5-cli test -f /app/vendor/bin/phpcs && echo "✅ phpcs found" || echo "❌ phpcs missing"

# Run phpcs
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/phpcs --standard=PSR12 src/ --report=summary
```

#### PSR-12 Standards (5 points)

- [ ] Indentation with 4 spaces (no tabs)
- [ ] Line length ≤ 120 characters
- [ ] Braces on new lines for classes and methods
- [ ] Use statements sorted alphabetically
- [ ] No trailing whitespace
- [ ] Files end with a blank line
- [ ] `declare(strict_types=1)` declaration after the PHP tag
- [ ] One class per file
- [ ] Namespace matches the directory tree
- [ ] camelCase naming for methods, PascalCase for classes

**Points obtained** : ___/5

### Step 3 : Static Analysis with PHPStan

Run PHPStan at level 10:

```bash
# Check whether PHPStan is installed
docker run --rm -v $(pwd):/app php:8.5-cli test -f /app/vendor/bin/phpstan && echo "✅ PHPStan found" || echo "❌ PHPStan missing"

# Run PHPStan level 10
docker run --rm -v $(pwd):/app ghcr.io/phpstan/phpstan analyse src --level=10 --error-format=table
```

#### PHPStan Level 10 (10 points)

- [ ] No PHPStan level 10 error
- [ ] All return types declared
- [ ] All parameters typed
- [ ] No mixed types
- [ ] No dead code detected
- [ ] No undefined variables
- [ ] No undefined properties
- [ ] No undefined methods
- [ ] Generics used correctly (PHPDoc templates)
- [ ] Explicit nullability (? or union types)

**Points obtained** : ___/10

Expected PHPStan configuration in `phpstan.neon`:

```neon
parameters:
    level: 10
    phpVersion: 80500
    paths:
        - src
    excludePaths:
        - src/Kernel.php
    reportUnmatchedIgnoredErrors: true
```

### Step 4 : Type Hints and Strict Types

Check the strict use of types:

```bash
# Check declare(strict_types=1)
docker run --rm -v $(pwd):/app php:8.5-cli grep -r "declare(strict_types=1)" /app/src --include="*.php" | wc -l

# Count the number of PHP files
docker run --rm -v $(pwd):/app php:8.5-cli find /app/src -name "*.php" | wc -l

# The two numbers must be identical
```

#### Strict Type Hints (5 points)

- [ ] `declare(strict_types=1)` in 100% of PHP files
- [ ] Type hints on all parameters of public methods
- [ ] Type hints on all return values of public methods
- [ ] Type hints on all class properties
- [ ] Union types used instead of mixed
- [ ] No @param/@return docblocks redundant with native types
- [ ] readonly used for immutable properties
- [ ] No error suppression with @phpstan-ignore
- [ ] Strict types in arrays: array<string, int>
- [ ] never type used for methods that never return

**Points obtained** : ___/5

### Step 5 : Complexity and Maintainability

Analyze the code complexity:

```bash
# Install phpmetrics if needed
# Analyze the complexity
docker run --rm -v $(pwd):/app -w /app php:8.5-cli php -r "
require '/app/vendor/autoload.php';
// Basic complexity analysis
"
```

#### Code Metrics (3 points)

- [ ] Average cyclomatic complexity < 5 per method
- [ ] Max cyclomatic complexity < 10 per method
- [ ] Average method length < 15 lines
- [ ] Max method length < 30 lines
- [ ] Classes with < 10 public methods
- [ ] No methods with more than 5 parameters
- [ ] Maintainability index > 70
- [ ] Balanced afferent/efferent coupling
- [ ] No "God Object" classes (> 500 lines)
- [ ] Single Responsibility principle respected

**Points obtained** : ___/3

### Step 6 : Documentation and PHPDoc

Check the quality of the documentation:

```bash
# Check for missing PHPDoc
docker run --rm -v $(pwd):/app ghcr.io/phpstan/phpstan analyse src --level=10 | grep -i "phpdoc"
```

#### Documentation (2 points)

- [ ] PHPDoc for all classes (description of the role)
- [ ] PHPDoc for all complex public methods
- [ ] @param with a description for non-obvious parameters
- [ ] @return with a description for complex return values
- [ ] @throws for all exceptions
- [ ] Up-to-date PHPDoc (no obsolete parameters)
- [ ] No TODO/FIXME in production code
- [ ] Usage examples for public APIs
- [ ] Documented generics: @template, @extends, @implements
- [ ] README.md with architecture documentation

**Points obtained** : ___/2

### Step 7 : Code Quality Score Calculation

**CODE QUALITY SCORE** : ___/25 points

Details:
- PSR-12 Standards : ___/5
- PHPStan Level 10 : ___/10
- Strict Type Hints : ___/5
- Code Metrics : ___/3
- Documentation : ___/2

### Step 8 : Detailed Report

```
=================================================
   SYMFONY CODE QUALITY AUDIT
=================================================

📊 SCORE : ___/25

📏 PSR-12 Standards        : ___/5  [✅|⚠️|❌]
🔍 PHPStan Level 10        : ___/10 [✅|⚠️|❌]
🏷️  Strict Type Hints       : ___/5  [✅|⚠️|❌]
📊 Code Metrics            : ___/3  [✅|⚠️|❌]
📝 Documentation           : ___/2  [✅|⚠️|❌]

=================================================
   PSR-12 ERRORS DETECTED
=================================================

[Total number of errors] : ___

Examples:
❌ src/Controller/UserController.php:45 - Line too long (145 characters)
❌ src/Domain/Entity/Order.php:12 - Misplaced brace
⚠️ src/Application/Service/EmailService.php - Unsorted use statements

=================================================
   PHPSTAN ERRORS DETECTED
=================================================

[Total number of errors] : ___

Examples:
❌ src/Domain/Entity/User.php:32 - Missing return type
❌ src/Application/UseCase/CreateOrder.php:45 - Parameter $data is not typed
⚠️ src/Infrastructure/Repository/UserRepository.php:78 - Property $entityManager has type mixed

=================================================
   MISSING TYPE HINTS
=================================================

Files without declare(strict_types=1) : ___
Methods without a return type : ___
Untyped parameters : ___
Untyped properties : ___

Examples:
❌ src/Application/Service/OrderService.php:15 - No declare(strict_types=1)
❌ src/Domain/ValueObject/Email.php:23 - getValue() method without a return type
⚠️ src/Infrastructure/Adapter/EmailAdapter.php:34 - Untyped $mailer property

=================================================
   EXCESSIVE COMPLEXITY
=================================================

Methods with complexity > 10 : ___

Examples:
❌ src/Application/UseCase/ProcessOrder.php:execute() - Complexity 15
⚠️ src/Domain/Service/PriceCalculator.php:calculate() - Complexity 12
⚠️ src/Controller/ApiController.php:handleRequest() - 95 lines

=================================================
   TOP 3 PRIORITY ACTIONS
=================================================

1. 🎯 [CRITICAL ACTION] - Fix the PHPStan level 10 errors
   Impact : ⭐⭐⭐⭐⭐ | Effort : 🔥🔥🔥
   Commande : docker run --rm -v $(pwd):/app ghcr.io/phpstan/phpstan analyse src --level=10

2. 🎯 [IMPORTANT ACTION] - Add declare(strict_types=1) everywhere
   Impact : ⭐⭐⭐⭐ | Effort : 🔥
   Script : find src -name "*.php" -exec sed -i '2i\\declare(strict_types=1);' {} \;

3. 🎯 [RECOMMENDED ACTION] - Format the code according to PSR-12
   Impact : ⭐⭐⭐ | Effort : 🔥
   Commande : docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/phpcbf --standard=PSR12 src/

=================================================
   RECOMMENDATIONS
=================================================

Tools to install:
```bash
composer require --dev phpstan/phpstan ^2.4
composer require --dev phpstan/phpstan-symfony
composer require --dev phpstan/phpstan-doctrine
composer require --dev squizlabs/php_codesniffer ^4.0
composer require --dev friendsofphp/php-cs-fixer ^3.95
```

Configuration PHP CS Fixer (.php-cs-fixer.php) :
```php
<?php
return (new PhpCsFixer\Config())
    ->setRules([
        '@PSR12' => true,
        'strict_param' => true,
        'array_syntax' => ['syntax' => 'short'],
        'declare_strict_types' => true,
    ])
    ->setFinder(
        PhpCsFixer\Finder::create()->in(__DIR__ . '/src')
    );
```

CI/CD :
- Add PHPStan to the pipeline
- Block merges if PHPStan fails
- Run PHP CS Fixer in check mode
- Generate quality reports

=================================================
```

## Useful Docker Commands

```bash
# Check PSR-12
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/phpcs --standard=PSR12 src/ --report=summary

# Automatically fix PSR-12
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/phpcbf --standard=PSR12 src/

# PHPStan level 10
docker run --rm -v $(pwd):/app ghcr.io/phpstan/phpstan analyse src --level=10 --error-format=table

# Generate a PHPStan baseline (for legacy projects)
docker run --rm -v $(pwd):/app ghcr.io/phpstan/phpstan analyse src --level=10 --generate-baseline

# PHP CS Fixer
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/php-cs-fixer fix src --dry-run --diff

# Check declare(strict_types=1) everywhere
docker run --rm -v $(pwd):/app -w /app php:8.5-cli sh -c 'for f in $(find /app/src -name "*.php"); do grep -q "declare(strict_types=1)" "$f" || echo "❌ Missing: $f"; done'
```

## IMPORTANT

- ALWAYS use Docker for commands
- NEVER store files in /tmp
- Provide concrete examples with line numbers
- Prioritize automatable fixes
- Distinguish critical errors from warnings
