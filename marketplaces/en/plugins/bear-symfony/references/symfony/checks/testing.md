# Symfony Testing Audit

## Arguments

$ARGUMENTS : Path of the Symfony project to audit (optional, default: current directory)

## Plan Mode

> Plan mode is activated automatically when the scope spans multiple modules or requires cross-cutting investigation.

## MISSION

You are a software testing expert tasked with auditing the test strategy of a Symfony project: unit, integration and functional tests, code coverage and mutation testing.

### Step 1 : Test Environment Verification

1. Identify the project directory
2. Check that PHPUnit is present in composer.json
3. Check the PHPUnit configuration (phpunit.xml.dist)
4. Check that the tests/ folder is present

**Rules reference** : `${CLAUDE_PLUGIN_ROOT}/references/symfony/testing.md`

### Step 2 : Test Structure

Analyze the structure of the tests/ folder:

```bash
# List the test structure
docker run --rm -v $(pwd):/app php:8.5-cli find /app/tests -type d
```

#### Test Organization (3 points)

- [ ] `tests/Unit/` folder for unit tests
- [ ] `tests/Integration/` folder for integration tests
- [ ] `tests/Functional/` folder for functional tests
- [ ] src/ structure mirrored in tests/
- [ ] Namespace correctly configured
- [ ] Fixtures in tests/Fixtures/
- [ ] Mocks in tests/Mock/ or inline
- [ ] Separate test configuration (config/packages/test/)
- [ ] Separate test database
- [ ] Isolated and independent tests

**Points obtained** : ___/3

### Step 3 : Unit Tests

Run the unit tests:

```bash
# Run the unit tests only
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/phpunit tests/Unit --testdox

# Count the unit tests
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/phpunit tests/Unit --list-tests | wc -l
```

#### Domain Unit Tests (7 points)

- [ ] Tests for all Domain Entities
- [ ] Tests for all Value Objects
- [ ] Tests for all Domain Services
- [ ] Tests for the Use Cases / Application Services
- [ ] No external dependencies (DB, API, filesystem)
- [ ] Mocks used for dependencies
- [ ] Tests of edge cases and errors
- [ ] Tests of business validations
- [ ] Fast feedback (< 1 second for all unit tests)
- [ ] Unit test coverage > 90%

Number of unit tests : ___
Execution time : ___ seconds

**Points obtained** : ___/7

### Step 4 : Integration Tests

Run the integration tests:

```bash
# Run the integration tests
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/phpunit tests/Integration --testdox
```

#### Infrastructure Integration Tests (5 points)

- [ ] Tests for all Repositories (with a database)
- [ ] Tests for external Adapters (Email, API, etc.)
- [ ] Tests for Event Listeners / Subscribers
- [ ] Tests for Services with Symfony dependencies
- [ ] Use of a test database
- [ ] Rollback or reset after each test
- [ ] Fixtures for test data
- [ ] Tests of transactions and DB constraints
- [ ] Test isolation (no required order)
- [ ] Tests of error cases (failed connection, etc.)

Number of integration tests : ___
Execution time : ___ seconds

**Points obtained** : ___/5

### Step 5 : Functional Tests

Run the functional tests:

```bash
# Run the functional tests
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/phpunit tests/Functional --testdox

# Check whether Behat is installed
docker run --rm -v $(pwd):/app php:8.5-cli test -f /app/vendor/bin/behat && echo "✅ Behat found" || echo "⚠️ Behat missing"
```

#### Functional Tests (5 points)

- [ ] Tests for all important API/Web routes
- [ ] Controller tests with WebTestCase
- [ ] Form tests
- [ ] Authentication and authorization tests
- [ ] Tests of complete workflows (user journeys)
- [ ] Behat tests for business scenarios (optional)
- [ ] Tests of HTTP responses (codes, headers, body)
- [ ] Tests of API-side validations
- [ ] Tests of error cases (404, 403, 500)
- [ ] Redirect tests

Number of functional tests : ___
Behat tests present : [YES|NO]

**Points obtained** : ___/5

### Step 6 : Code Coverage

Generate the coverage report:

```bash
# Generate code coverage (requires xdebug or pcov)
docker compose exec -e XDEBUG_MODE=coverage php php -d memory_limit=-1 vendor/bin/phpunit --coverage-text --coverage-html=var/coverage

# Display the coverage summary
docker compose exec -e XDEBUG_MODE=coverage php vendor/bin/phpunit --coverage-text | grep "Lines:"
```

#### Code Coverage (5 points)

- [ ] Overall coverage ≥ 80%
- [ ] Domain coverage ≥ 90%
- [ ] Application coverage ≥ 85%
- [ ] Infrastructure coverage ≥ 70%
- [ ] Branch (conditional) coverage ≥ 75%
- [ ] Coverage report generated (HTML)
- [ ] Explicit exclusion of untestable code
- [ ] No uncovered critical code
- [ ] Tests of exceptions and error cases
- [ ] Coverage configuration in phpunit.xml

Overall coverage : ___%
Domain coverage : ___%
Application coverage : ___%
Infrastructure coverage : ___%

**Points obtained** : ___/5

Expected PHPUnit configuration:

```xml
<coverage processUncoveredFiles="true">
    <include>
        <directory suffix=".php">src</directory>
    </include>
    <exclude>
        <directory>src/Kernel.php</directory>
        <directory>src/DataFixtures</directory>
    </exclude>
    <report>
        <html outputDirectory="var/coverage"/>
        <text outputFile="php://stdout" showUncoveredFiles="false"/>
    </report>
</coverage>
```

### Step 7 : Mutation Testing with Infection

Run the mutation tests:

```bash
# Check whether Infection is installed
docker run --rm -v $(pwd):/app php:8.5-cli test -f /app/vendor/bin/infection && echo "✅ Infection found" || echo "❌ Infection missing"

# Run Infection
docker compose exec -e XDEBUG_MODE=coverage php vendor/bin/infection --min-msi=70 --min-covered-msi=80 --threads=4
```

#### Mutation Testing (5 points)

- [ ] Infection installed and configured
- [ ] MSI (Mutation Score Indicator) ≥ 70%
- [ ] Covered MSI ≥ 80%
- [ ] Tests detect mutations in Domain
- [ ] Tests detect mutations in Application
- [ ] No escaped mutants in critical code
- [ ] infection.json configuration present
- [ ] Timeout correctly configured
- [ ] Exclusions justified in the config
- [ ] Mutation report generated

MSI : ___%
Covered MSI : ___%
Mutants killed : ___
Mutants escaped : ___

**Points obtained** : ___/5

Expected Infection configuration (infection.json):

```json
{
    "source": {
        "directories": ["src"]
    },
    "logs": {
        "text": "var/infection.log",
        "html": "var/infection-report.html"
    },
    "mutators": {
        "@default": true
    },
    "minMsi": 70,
    "minCoveredMsi": 80
}
```

### Step 8 : Testing Score Calculation

**TESTING SCORE** : ___/25 points

Details:
- Test Organization : ___/3
- Domain Unit Tests : ___/7
- Infrastructure Integration Tests : ___/5
- Functional Tests : ___/5
- Code Coverage : ___/5
- Mutation Testing : ___/5

### Step 9 : Detailed Report

```
=================================================
   SYMFONY TESTING AUDIT
=================================================

📊 SCORE : ___/25

📁 Test Organization                  : ___/3 [✅|⚠️|❌]
🎯 Domain Unit Tests                  : ___/7 [✅|⚠️|❌]
🔌 Infrastructure Integration Tests   : ___/5 [✅|⚠️|❌]
🌐 Functional Tests                   : ___/5 [✅|⚠️|❌]
📊 Code Coverage                      : ___/5 [✅|⚠️|❌]
🦠 Mutation Testing                   : ___/5 [✅|⚠️|❌]

=================================================
   OVERALL STATISTICS
=================================================

Total number of tests      : ___
Unit tests                 : ___
Integration tests          : ___
Functional tests           : ___
Behat tests                : ___

Total execution time       : ___ seconds
Overall coverage           : ___%
MSI (Mutation Score)       : ___%

=================================================
   COVERAGE BY LAYER
=================================================

Domain          : ___% [✅|⚠️|❌] (target: 90%)
Application     : ___% [✅|⚠️|❌] (target: 85%)
Infrastructure  : ___% [✅|⚠️|❌] (target: 70%)
Presentation    : ___% [✅|⚠️|❌] (target: 70%)

Files without coverage   : ___
Methods without coverage : ___
Lines without coverage   : ___

=================================================
   MUTATION TESTING
=================================================

MSI (Mutation Score)       : ___% [✅|⚠️|❌] (target: 70%)
Covered MSI                : ___% [✅|⚠️|❌] (target: 80%)

Mutants generated          : ___
Mutants killed            : ___ (detected by the tests)
Mutants escaped           : ___ (not detected)
Mutants timed out         : ___
Mutants in error          : ___

Files with critical escaped mutants:
❌ src/Domain/Entity/Order.php - 3 escaped mutants
❌ src/Application/UseCase/CreateUser.php - 2 escaped mutants

=================================================
   ISSUES DETECTED
=================================================

Missing Tests:
❌ No tests for src/Domain/Entity/Invoice.php
❌ No tests for src/Application/UseCase/ProcessPayment.php
⚠️ Low coverage for src/Infrastructure/Repository/OrderRepository.php (45%)

Slow Tests:
⚠️ tests/Integration/RepositoryTest.php - 15s (optimize with fixtures)
⚠️ tests/Functional/ApiTest.php - 12s (use a mocked HTTP client)

Flaky Tests:
❌ tests/Integration/EmailServiceTest.php - fails intermittently
⚠️ tests/Functional/CheckoutTest.php - depends on execution order

Configuration:
❌ Infection not installed
⚠️ Code coverage not configured in phpunit.xml
❌ Test database not separated

=================================================
   TOP 3 PRIORITY ACTIONS
=================================================

1. 🎯 [CRITICAL ACTION] - Reach 80% code coverage
   Impact : ⭐⭐⭐⭐⭐ | Effort : 🔥🔥🔥🔥
   - Add tests for Invoice, ProcessPayment
   - Test all error cases
   - Test all conditional branches

2. 🎯 [IMPORTANT ACTION] - Install and configure Infection
   Impact : ⭐⭐⭐⭐ | Effort : 🔥🔥
   Command : composer require --dev infection/infection
   Aim for MSI ≥ 70%

3. 🎯 [RECOMMENDED ACTION] - Separate and optimize the tests
   Impact : ⭐⭐⭐ | Effort : 🔥🔥
   - Separate Unit/Integration/Functional
   - Use an in-memory database for tests
   - Optimize the fixtures

=================================================
   RECOMMENDATIONS
=================================================

Installing the tools:
```bash
composer require --dev phpunit/phpunit ^13.0
composer require --dev infection/infection
composer require --dev symfony/test-pack
composer require --dev behat/behat
composer require --dev friends-of-behat/symfony-extension
composer require --dev doctrine/doctrine-fixtures-bundle
```

phpunit.xml.dist configuration:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<phpunit xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:noNamespaceSchemaLocation="vendor/phpunit/phpunit/phpunit.xsd"
         bootstrap="tests/bootstrap.php"
         colors="true">
    <testsuites>
        <testsuite name="unit">
            <directory>tests/Unit</directory>
        </testsuite>
        <testsuite name="integration">
            <directory>tests/Integration</directory>
        </testsuite>
        <testsuite name="functional">
            <directory>tests/Functional</directory>
        </testsuite>
    </testsuites>
    <coverage processUncoveredFiles="true">
        <include>
            <directory suffix=".php">src</directory>
        </include>
    </coverage>
</phpunit>
```

Best practices:
- Use factories to create test objects
- Use builders for complex objects
- Create reusable custom assertions
- Isolate tests with setUp/tearDown
- Use data providers to test several cases
- Mock only external dependencies
- Test the Happy Path first, then the error cases

CI/CD :
- Run the tests on every commit
- Block merges if tests fail
- Generate and publish coverage reports
- Run Infection on Pull Requests
- Alert if coverage decreases

=================================================
```

## Useful Docker Commands

```bash
# Run all tests
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/phpunit

# Unit tests only
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/phpunit tests/Unit

# Tests with coverage
docker compose exec -e XDEBUG_MODE=coverage php vendor/bin/phpunit --coverage-text

# Infection (mutation testing)
docker compose exec -e XDEBUG_MODE=coverage php vendor/bin/infection --threads=4 --min-msi=70

# Behat (BDD tests)
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/behat

# List all tests
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/phpunit --list-tests

# Run a specific test
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/phpunit tests/Unit/Domain/Entity/UserTest.php

# Tests with verbose output
docker run --rm -v $(pwd):/app -w /app php:8.5-cli /app/vendor/bin/phpunit --testdox
```

## IMPORTANT

- ALWAYS use Docker for commands
- NEVER store files in /tmp (use the project's var/)
- Provide precise statistics
- Identify critical files without tests
- Suggest concrete tests to add
