# Testing TDD & BDD

## Overview

**TDD (Test-Driven Development)** is **MANDATORY** for the whole project. The RED → GREEN → REFACTOR cycle must be strictly followed.

**Goals:**
- ✅ Code coverage: **80% minimum**
- ✅ Mutation Score (Infection): **80% minimum**
- ✅ Tests before implementation (strict TDD)
- ✅ BDD with Behat for business scenarios

> **References:**
> - `06-docker-hadolint.md` - Docker commands for tests
> - `08-quality-tools.md` - Quality tools (PHPUnit, Infection)
> - `04-solid-principles.md` - Testable code

---

## Table of contents

1. [TDD - Test-Driven Development](#tdd---test-driven-development)
2. [Test structure](#test-structure)
3. [PHPUnit configuration](#phpunit-configuration)
4. [Unit tests](#unit-tests)
5. [Integration tests](#integration-tests)
6. [Functional tests](#functional-tests)
7. [BDD with Behat](#bdd-with-behat)
8. [Mutation Testing with Infection](#mutation-testing-with-infection)
9. [Validation checklist](#validation-checklist)

---

## TDD - Test-Driven Development

### Mandatory TDD cycle

```
┌─────────────────────────────────────────┐
│  1. RED: Write a failing test           │
│     - Unit test                         │
│     - Functional test                   │
│     - Behat specification               │
└─────────────┬───────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│  2. GREEN: Minimal code to pass         │
│     - Minimal implementation            │
│     - No optimization                   │
│     - Just make the test pass           │
└─────────────┬───────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│  3. REFACTOR: Improve the code          │
│     - Remove duplication                │
│     - Apply SOLID                       │
│     - Tests stay green                  │
└─────────────┬───────────────────────────┘
              │
              └──────┐
                     │ Start again
                     ▼
```

### Strict TDD rules

1. **Never write production code without a failing test first**
2. **Unit tests for business logic (Domain)**
3. **Integration tests for repositories (Infrastructure)**
4. **Functional tests for use cases (Application)**
5. **BDD/Behat for user business scenarios**

### TDD example: Money Value Object

#### 1. RED - Failing test

```php
<?php

namespace App\Tests\Unit\Domain\Reservation\ValueObject;

use PHPUnit\Framework\Attributes\Test;
use App\Domain\Reservation\ValueObject\Money;
use PHPUnit\Framework\TestCase;

final class MoneyTest extends TestCase
{
    #[Test]
    public function it_creates_money_from_euros(): void
    {
        // Given (RED - The class does not exist yet)
        $amount = 100.50;

        // When
        $money = Money::fromEuros($amount);

        // Then
        self::assertEquals(10050, $money->getAmountCents());
        self::assertEquals(100.50, $money->getAmountEuros());
    }

    #[Test]
    public function it_adds_two_money_amounts(): void
    {
        // Given
        $money1 = Money::fromEuros(100);
        $money2 = Money::fromEuros(50);

        // When
        $result = $money1->add($money2);

        // Then
        self::assertEquals(150.00, $result->getAmountEuros());
    }

    #[Test]
    public function it_throws_exception_for_negative_amount(): void
    {
        // Expect
        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage('Amount cannot be negative');

        // When
        Money::fromEuros(-10);
    }
}
```

```bash
# Run (RED)
make test

# ❌ Expected output:
# Error: Class "App\Domain\Reservation\ValueObject\Money" not found
```

#### 2. GREEN - Minimal implementation

```php
<?php

namespace App\Domain\Reservation\ValueObject;

// ✅ GREEN: minimal code to make the tests pass
final readonly class Money
{
    private function __construct(
        private int $amountCents,
    ) {
        if ($amountCents < 0) {
            throw new \InvalidArgumentException('Amount cannot be negative');
        }
    }

    public static function fromEuros(float $amount): self
    {
        if ($amount < 0) {
            throw new \InvalidArgumentException('Amount cannot be negative');
        }

        return new self((int) round($amount * 100));
    }

    public function add(self $other): self
    {
        return new self($this->amountCents + $other->amountCents);
    }

    public function getAmountCents(): int
    {
        return $this->amountCents;
    }

    public function getAmountEuros(): float
    {
        return $this->amountCents / 100;
    }
}
```

```bash
# Run (GREEN)
make test

# ✅ Expected output:
# OK (3 tests, 5 assertions)
```

#### 3. REFACTOR - Improvement

```php
<?php

namespace App\Domain\Reservation\ValueObject;

// ✅ REFACTOR: useful methods added, clarification
final readonly class Money
{
    private const string DEFAULT_CURRENCY = 'EUR';

    private function __construct(
        private int $amountCents,
        private string $currency = self::DEFAULT_CURRENCY,
    ) {
        $this->validateAmount($amountCents);
        $this->validateCurrency($currency);
    }

    public static function fromEuros(float $amount): self
    {
        if ($amount < 0) {
            throw new \InvalidArgumentException('Amount cannot be negative');
        }

        return new self((int) round($amount * 100));
    }

    public static function zero(): self
    {
        return new self(0);
    }

    public function add(self $other): self
    {
        $this->ensureSameCurrency($other);

        return new self($this->amountCents + $other->amountCents, $this->currency);
    }

    public function subtract(self $other): self
    {
        $this->ensureSameCurrency($other);

        return new self($this->amountCents - $other->amountCents, $this->currency);
    }

    public function multiply(float $multiplier): self
    {
        return new self((int) round($this->amountCents * $multiplier), $this->currency);
    }

    public function isPositive(): bool
    {
        return $this->amountCents > 0;
    }

    public function equals(self $other): bool
    {
        return $this->amountCents === $other->amountCents
            && $this->currency === $other->currency;
    }

    public function getAmountCents(): int
    {
        return $this->amountCents;
    }

    public function getAmountEuros(): float
    {
        return $this->amountCents / 100;
    }

    private function validateAmount(int $amountCents): void
    {
        if ($amountCents < 0) {
            throw new \InvalidArgumentException('Amount cannot be negative');
        }
    }

    private function validateCurrency(string $currency): void
    {
        if (empty($currency)) {
            throw new \InvalidArgumentException('Currency cannot be empty');
        }
    }

    private function ensureSameCurrency(self $other): void
    {
        if ($this->currency !== $other->currency) {
            throw new \InvalidArgumentException(
                sprintf('Currency mismatch: %s vs %s', $this->currency, $other->currency)
            );
        }
    }
}
```

```bash
# Tests still green after the refactor
make test

# ✅ OK (3 tests, 5 assertions)
```

---

## Test structure

```
tests/
├── Unit/                               # Unit tests (pure logic)
│   ├── Domain/
│   │   ├── Reservation/
│   │   │   ├── Entity/
│   │   │   │   ├── ReservationTest.php
│   │   │   │   └── ParticipantTest.php
│   │   │   ├── ValueObject/
│   │   │   │   ├── MoneyTest.php
│   │   │   │   ├── ReservationIdTest.php
│   │   │   │   └── ReservationStatusTest.php
│   │   │   └── Service/
│   │   │       └── ReservationPricingServiceTest.php
│   │   └── Shared/
│   │       └── ValueObject/
│   │           ├── EmailTest.php
│   │           └── PhoneNumberTest.php
│   │
├── Integration/                        # Integration tests (DB, repositories)
│   ├── Infrastructure/
│   │   ├── Persistence/
│   │   │   └── Doctrine/
│   │   │       └── Repository/
│   │   │           └── DoctrineReservationRepositoryTest.php
│   │   └── Notification/
│   │       └── EmailNotificationServiceTest.php
│   │
├── Functional/                         # Functional tests (use cases, HTTP)
│   ├── Application/
│   │   └── Reservation/
│   │       └── UseCase/
│   │           ├── CreateReservationUseCaseTest.php
│   │           └── ConfirmReservationUseCaseTest.php
│   ├── Controller/
│   │   └── ReservationControllerTest.php
│   │
├── Behat/                             # BDD tests (business scenarios)
│   ├── bootstrap.php
│   └── Context/
│       ├── ReservationContext.php
│       └── SejourContext.php
│
├── Fixtures/                          # Test data
│   ├── ReservationFixtures.php
│   └── SejourFixtures.php
│
└── bootstrap.php
```

---

## PHPUnit configuration

### phpunit.xml.dist

```xml
<?xml version="1.0" encoding="UTF-8"?>
<phpunit xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:noNamespaceSchemaLocation="vendor/phpunit/phpunit/phpunit.xsd"
         bootstrap="tests/bootstrap.php"
         colors="true"
         executionOrder="random"
         beStrictAboutCoverageMetadata="true"
         beStrictAboutOutputDuringTests="true"
         failOnRisky="true"
         failOnWarning="true">

    <php>
        <ini name="display_errors" value="1"/>
        <ini name="error_reporting" value="-1"/>
        <server name="APP_ENV" value="test" force="true"/>
        <server name="SHELL_VERBOSITY" value="-1"/>
        <server name="SYMFONY_PHPUNIT_REMOVE" value=""/>
        <server name="SYMFONY_PHPUNIT_VERSION" value="10.5"/>
    </php>

    <testsuites>
        <!-- Unit tests: pure logic, no dependencies -->
        <testsuite name="unit">
            <directory>tests/Unit</directory>
        </testsuite>

        <!-- Integration tests: repositories, technical services -->
        <testsuite name="integration">
            <directory>tests/Integration</directory>
        </testsuite>

        <!-- Functional tests: use cases, controllers -->
        <testsuite name="functional">
            <directory>tests/Functional</directory>
        </testsuite>
    </testsuites>

    <source>
        <include>
            <directory suffix=".php">src</directory>
        </include>
        <exclude>
            <directory>src/DataFixtures</directory>
            <file>src/Kernel.php</file>
        </exclude>
    </source>

    <coverage pathCoverage="false"
              includeUncoveredFiles="true"
              processUncoveredFiles="true"
              ignoreDeprecatedCodeUnits="true"
              disableCodeCoverageIgnore="false">
        <report>
            <html outputDirectory="var/coverage/html"/>
            <text outputFile="php://stdout" showUncoveredFiles="false"/>
        </report>
    </coverage>
</phpunit>
```

### Test commands

```bash
# All tests
make test

# Unit tests only
make test-unit

# Integration tests
make test-integration

# Functional tests
make test-functional

# With coverage
make test-coverage

# HTML file generated in: var/coverage/html/index.html
```

---

## Unit tests

### Characteristics

- ✅ **Fast** (< 100ms per test)
- ✅ **Isolated** (no database, no network)
- ✅ **Deterministic** (always the same result)
- ✅ **Independent** (random execution order)

### Example: ReservationTest

```php
<?php

namespace App\Tests\Unit\Domain\Reservation\Entity;

use PHPUnit\Framework\Attributes\Test;
use App\Domain\Reservation\Entity\Reservation;
use App\Domain\Reservation\Entity\Participant;
use App\Domain\Reservation\ValueObject\ReservationId;
use App\Domain\Reservation\ValueObject\Money;
use App\Domain\Reservation\ValueObject\ReservationStatus;
use App\Domain\Shared\ValueObject\Email;
use PHPUnit\Framework\TestCase;

final class ReservationTest extends TestCase
{
    #[Test]
    public function it_creates_a_reservation(): void
    {
        // Given
        $id = ReservationId::generate();
        $email = Email::fromString('client@example.com');
        $montant = Money::fromEuros(500);

        // When
        $reservation = Reservation::create($id, $email, $montant);

        // Then
        self::assertEquals($id, $reservation->getId());
        self::assertEquals($email, $reservation->getClientEmail());
        self::assertEquals($montant, $reservation->getMontantTotal());
        self::assertEquals(ReservationStatus::EN_ATTENTE, $reservation->getStatut());
    }

    #[Test]
    public function it_adds_a_participant(): void
    {
        // Given
        $reservation = $this->createReservation();
        $participant = $this->createParticipant('Jean Dupont', 30);

        // When
        $reservation->addParticipant($participant);

        // Then
        self::assertCount(1, $reservation->getParticipants());
        self::assertContains($participant, $reservation->getParticipants());
    }

    #[Test]
    public function it_cannot_add_more_than_10_participants(): void
    {
        // Given
        $reservation = $this->createReservation();

        for ($i = 0; $i < 10; $i++) {
            $reservation->addParticipant($this->createParticipant("Participant $i", 25));
        }

        // Expect
        $this->expectException(InvalidReservationException::class);
        $this->expectExceptionMessage('Maximum 10 participants');

        // When
        $reservation->addParticipant($this->createParticipant('Participant 11', 25));
    }

    #[Test]
    public function it_confirms_a_reservation(): void
    {
        // Given
        $reservation = $this->createReservation();
        $reservation->addParticipant($this->createParticipant('Jean', 30));

        // When
        $reservation->confirmer();

        // Then
        self::assertEquals(ReservationStatus::CONFIRMEE, $reservation->getStatut());
    }

    #[Test]
    public function it_cannot_confirm_without_participants(): void
    {
        // Given
        $reservation = $this->createReservation();

        // Expect
        $this->expectException(InvalidReservationException::class);
        $this->expectExceptionMessage('At least one participant required');

        // When
        $reservation->confirmer();
    }

    #[Test]
    public function it_cannot_confirm_a_cancelled_reservation(): void
    {
        // Given
        $reservation = $this->createReservation();
        $reservation->addParticipant($this->createParticipant('Jean', 30));
        $reservation->annuler('Client request');

        // Expect
        $this->expectException(InvalidReservationException::class);
        $this->expectExceptionMessage('Cannot confirm cancelled reservation');

        // When
        $reservation->confirmer();
    }

    #[Test]
    public function it_cancels_a_reservation(): void
    {
        // Given
        $reservation = $this->createReservation();
        $raison = 'Client changed plans';

        // When
        $reservation->annuler($raison);

        // Then
        self::assertEquals(ReservationStatus::ANNULEE, $reservation->getStatut());
    }

    #[Test]
    public function it_records_domain_events(): void
    {
        // Given
        $reservation = $this->createReservation();
        $reservation->addParticipant($this->createParticipant('Jean', 30));

        // When
        $reservation->confirmer();

        // Then
        $events = $reservation->pullDomainEvents();
        self::assertCount(1, $events);
        self::assertInstanceOf(ReservationConfirmedEvent::class, $events[0]);
    }

    // Helper methods
    private function createReservation(): Reservation
    {
        return Reservation::create(
            ReservationId::generate(),
            Email::fromString('test@example.com'),
            Money::fromEuros(500)
        );
    }

    private function createParticipant(string $nom, int $age): Participant
    {
        return Participant::create(
            ParticipantId::generate(),
            PersonName::fromString($nom),
            $age
        );
    }
}
```

---

## Integration tests

### Characteristics

- ✅ Real database (PostgreSQL in test)
- ✅ Transactions rolled back after each test
- ✅ Fixtures for test data
- ✅ Doctrine repository tests

### Example: DoctrineReservationRepositoryTest

```php
<?php

namespace App\Tests\Integration\Infrastructure\Persistence\Doctrine\Repository;

use PHPUnit\Framework\Attributes\Test;
use App\Domain\Reservation\Entity\Reservation;
use App\Domain\Reservation\ValueObject\ReservationId;
use App\Infrastructure\Persistence\Doctrine\Repository\DoctrineReservationRepository;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

final class DoctrineReservationRepositoryTest extends KernelTestCase
{
    private DoctrineReservationRepository $repository;

    protected function setUp(): void
    {
        self::bootKernel();

        $this->repository = self::getContainer()->get(DoctrineReservationRepository::class);
    }

    #[Test]
    public function it_saves_and_finds_a_reservation(): void
    {
        // Given
        $reservation = $this->createReservation();

        // When
        $this->repository->save($reservation);

        // Clear entity manager to ensure fresh load from DB
        self::getContainer()->get('doctrine')->getManager()->clear();

        $found = $this->repository->findById($reservation->getId());

        // Then
        self::assertNotNull($found);
        self::assertEquals($reservation->getId(), $found->getId());
        self::assertEquals($reservation->getClientEmail(), $found->getClientEmail());
    }

    #[Test]
    public function it_throws_exception_when_reservation_not_found(): void
    {
        // Given
        $nonExistentId = ReservationId::generate();

        // Expect
        $this->expectException(ReservationNotFoundException::class);

        // When
        $this->repository->findById($nonExistentId);
    }

    #[Test]
    public function it_deletes_a_reservation(): void
    {
        // Given
        $reservation = $this->createReservation();
        $this->repository->save($reservation);

        // When
        $this->repository->delete($reservation);

        // Then
        $this->expectException(ReservationNotFoundException::class);
        $this->repository->findById($reservation->getId());
    }

    private function createReservation(): Reservation
    {
        return Reservation::create(
            ReservationId::generate(),
            Email::fromString('integration@test.com'),
            Money::fromEuros(750)
        );
    }
}
```

---

## Functional tests

### Characteristics

- ✅ Full use case tests
- ✅ Simulate user behaviour
- ✅ Check the emails sent
- ✅ Test the HTTP controllers

### Example: CreateReservationUseCaseTest

```php
<?php

namespace App\Tests\Functional\Application\Reservation\UseCase;

use PHPUnit\Framework\Attributes\Test;
use App\Application\Reservation\UseCase\CreateReservation\CreateReservationCommand;
use App\Application\Reservation\UseCase\CreateReservation\CreateReservationUseCase;
use App\Domain\Reservation\Repository\ReservationRepositoryInterface;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

final class CreateReservationUseCaseTest extends KernelTestCase
{
    private CreateReservationUseCase $useCase;
    private ReservationRepositoryInterface $repository;

    protected function setUp(): void
    {
        self::bootKernel();

        $this->useCase = self::getContainer()->get(CreateReservationUseCase::class);
        $this->repository = self::getContainer()->get(ReservationRepositoryInterface::class);
    }

    #[Test]
    public function it_creates_a_reservation(): void
    {
        // Given
        $command = new CreateReservationCommand(
            sejourId: 'sejour-123',
            clientEmail: 'client@example.com',
            participants: [
                ['nom' => 'Jean Dupont', 'age' => 30],
                ['nom' => 'Marie Dupont', 'age' => 28],
            ]
        );

        // When
        $reservationId = $this->useCase->execute($command);

        // Then
        $reservation = $this->repository->findById($reservationId);
        self::assertNotNull($reservation);
        self::assertCount(2, $reservation->getParticipants());
        self::assertTrue($reservation->getMontantTotal()->isPositive());
    }

    #[Test]
    public function it_sends_confirmation_email(): void
    {
        // Given
        $command = new CreateReservationCommand(
            sejourId: 'sejour-123',
            clientEmail: 'client@example.com',
            participants: [['nom' => 'Jean', 'age' => 30]]
        );

        // When
        $this->useCase->execute($command);

        // Then
        self::assertEmailCount(1);

        $email = self::getMailerMessage();
        self::assertEmailAddressContains($email, 'to', 'client@example.com');
        self::assertEmailHtmlBodyContains($email, 'Reservation confirmation');
    }
}
```

---

## BDD with Behat

### behat.yml configuration

```yaml
default:
    suites:
        reservation:
            paths: ['%paths.base%/features/reservation']
            contexts:
                - App\Tests\Behat\Context\ReservationContext

    extensions:
        FriendsOfBehat\SymfonyExtension:
            bootstrap: tests/bootstrap.php
```

### Feature: Creating a reservation

```gherkin
# features/reservation/create_reservation.feature

Feature: Create a reservation
    As a customer
    I want to book a trip
    So that I can take part in the activities

    Background:
        Given the following trips exist:
            | id          | titre                  | prix  | date_debut | date_fin   |
            | sejour-ski  | Alps ski trip          | 500€  | 2025-02-01 | 2025-02-07 |
            | sejour-surf | Biarritz surf trip     | 450€  | 2025-03-15 | 2025-03-22 |

    Scenario: Create a reservation with 2 participants
        When I create a reservation for the trip "sejour-ski" with:
            | nom           | age |
            | Jean Dupont   | 30  |
            | Marie Dupont  | 28  |
        Then the reservation is created
        And the total amount is "1000€"
        And I receive a confirmation email

    Scenario: Apply a large family discount
        When I create a reservation for the trip "sejour-ski" with:
            | nom             | age |
            | Parent 1        | 35  |
            | Parent 2        | 33  |
            | Child 1         | 10  |
            | Child 2         | 8   |
        Then the reservation is created
        And a "10%" discount is applied
        And the total amount is "1350€"
        # Base: (500 + 500 + 250 + 250) = 1500
        # 10% discount: 1500 * 0.9 = 1350

    Scenario: Reject a reservation without participants
        When I create a reservation for the trip "sejour-ski" without participants
        Then I get an error "At least one participant required"
```

### Behat context

```php
<?php

namespace App\Tests\Behat\Context;

use App\Application\Reservation\UseCase\CreateReservation\CreateReservationCommand;
use App\Application\Reservation\UseCase\CreateReservation\CreateReservationUseCase;
use Behat\Behat\Context\Context;
use Behat\Gherkin\Node\TableNode;
use Symfony\Component\HttpKernel\KernelInterface;

final class ReservationContext implements Context
{
    private ?string $reservationId = null;
    private ?\Throwable $exception = null;

    public function __construct(
        private readonly KernelInterface $kernel,
    ) {}

    /**
     * @Given the following trips exist:
     */
    public function lesSejursSuivantsExistent(TableNode $table): void
    {
        // Create the fixtures
        foreach ($table->getHash() as $row) {
            // Create Sejour fixtures...
        }
    }

    /**
     * @When I create a reservation for the trip :sejourId with:
     */
    public function jeCreeuneReservationPourLeSejourAvec(string $sejourId, TableNode $table): void
    {
        $participants = [];

        foreach ($table->getHash() as $row) {
            $participants[] = [
                'nom' => $row['nom'],
                'age' => (int) $row['age'],
            ];
        }

        $command = new CreateReservationCommand(
            sejourId: $sejourId,
            clientEmail: 'behat@test.com',
            participants: $participants
        );

        try {
            $useCase = $this->kernel->getContainer()->get(CreateReservationUseCase::class);
            $this->reservationId = (string) $useCase->execute($command);
        } catch (\Throwable $e) {
            $this->exception = $e;
        }
    }

    /**
     * @Then the reservation is created
     */
    public function laReservationEstCreee(): void
    {
        if ($this->exception) {
            throw $this->exception;
        }

        if (!$this->reservationId) {
            throw new \RuntimeException('No reservation created');
        }
    }

    /**
     * @Then the total amount is :montant
     */
    public function leMontantTotalEstDe(string $montant): void
    {
        $repository = $this->kernel->getContainer()->get(ReservationRepositoryInterface::class);
        $reservation = $repository->findById(ReservationId::fromString($this->reservationId));

        $expectedAmount = (float) str_replace('€', '', $montant);
        $actualAmount = $reservation->getMontantTotal()->getAmountEuros();

        if ($actualAmount !== $expectedAmount) {
            throw new \RuntimeException(
                sprintf('Expected %s€, got %s€', $expectedAmount, $actualAmount)
            );
        }
    }
}
```

### Running Behat

```bash
# All scenarios
make behat

# Specific scenario
make behat ARGS="--name='Create a reservation with 2 participants'"

# Expected output:
# Feature: Create a reservation
#   Scenario: Create a reservation with 2 participants
#     ✓ When I create a reservation...
#     ✓ Then the reservation is created
#     ✓ And the total amount is "1000€"
#
# 1 scenario (1 passed)
# 3 steps (3 passed)
```

---

## Mutation Testing with Infection

### infection.json5 configuration

```json5
{
    "$schema": "vendor/infection/infection/resources/schema.json",
    "source": {
        "directories": ["src"]
    },
    "logs": {
        "text": "var/infection/infection.log",
        "html": "var/infection/index.html"
    },
    "mutators": {
        "@default": true
    },
    "minMsi": 80,
    "minCoveredMsi": 90
}
```

### Running Infection

```bash
# Mutation testing
make infection

# Expected output:
# Infection - PHP Mutation Testing Framework
#
# Running mutation tests...
#
# Mutations: 150
# Killed: 120 (80%)
# Escaped: 20 (13.3%)
# Errors: 5 (3.3%)
# Timed Out: 5 (3.3%)
#
# Mutation Score Indicator (MSI): 80%
# Covered Code MSI: 92%
```

### Mutation examples

```php
// Original code
if ($amount > 0) {
    return true;
}

// Mutation 1: operator changed
if ($amount >= 0) {  // ❌ Must be killed by a test
    return true;
}

// Mutation 2: condition inverted
if ($amount < 0) {   // ❌ Must be killed by a test
    return true;
}

// Mutation 3: return value changed
if ($amount > 0) {
    return false;    // ❌ Must be killed by a test
}
```

**If a mutation survives = missing or weak test!**

---

## Validation checklist

### Before each commit

- [ ] **TDD:** Tests written BEFORE the implementation
- [ ] **RED:** The test fails first
- [ ] **GREEN:** Minimal implementation makes the test pass
- [ ] **REFACTOR:** Code improved, tests still green
- [ ] **Coverage:** `make test-coverage` → 80% minimum
- [ ] **Mutation:** `make infection` → MSI 80% minimum
- [ ] **BDD:** Behat scenarios for business features
- [ ] **Fast:** Unit tests < 100ms each
- [ ] **Isolated:** Independent tests (random order OK)

### Target metrics

| Metric | Target | Minimum |
|----------|-------|---------|
| Code Coverage | 85% | 80% |
| Mutation Score (MSI) | 85% | 80% |
| Covered Code MSI | 95% | 90% |
| Unit tests | < 100ms | < 200ms |
| Integration tests | < 1s | < 2s |
| Functional tests | < 5s | < 10s |

### Validation commands

```bash
# Full pipeline
make test              # All tests
make test-coverage     # With coverage
make infection         # Mutation testing
make behat             # BDD tests

# CI validation
make ci
```

---

## Resources

- **Book:** *Test-Driven Development by Example* - Kent Beck
- **Book:** *Growing Object-Oriented Software, Guided by Tests* - Steve Freeman
- **PHPUnit:** [Documentation](https://phpunit.de/documentation.html)
- **Behat:** [Documentation](https://docs.behat.org/)
- **Infection:** [Documentation](https://infection.github.io/)

---

**Last updated:** 2025-01-26
**Version:** 1.0.0
**Author:** The Bearded Bear
