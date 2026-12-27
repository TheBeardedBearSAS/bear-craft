# Checklist: New Feature

> **Complete process** for implementing a new feature
> Reference: `.claude/references/symfony/architecture.md`, `.claude/references/symfony/testing.md`

## Overview

```
1. ANALYSIS (30 min)   → Template: .claude/templates/analysis.md
2. TDD RED (1h)         → Template: .claude/templates/test-*.md
3. TDD GREEN (2h)       → Templates: .claude/templates/*.md
4. TDD REFACTOR (1h)    → SOLID principles
5. VALIDATION (30 min)  → Pre-commit checklist
```

**Estimated total time:** 5 hours for a medium-sized feature

---

## Phase 1: Pre-implementation Analysis

### ✅ Complete, documented analysis

**Template:** `.claude/templates/analysis.md`

```bash
# Create the analysis document
vim docs/analysis/[YYYY-MM-DD]-[feature-name].md
```

**Mandatory content:**
- [ ] **Business goal** clearly defined
- [ ] **Acceptance criteria** (3-5 testable criteria)
- [ ] **Impacted files** (new + modified)
- [ ] **Identified impacts:**
  - [ ] Breaking changes (yes/no + details)
  - [ ] Database migration (yes/no + script)
  - [ ] Performance (benchmarks if needed)
  - [ ] GDPR (personal data + encryption)
- [ ] **Risks + mitigations** (table)
- [ ] **TDD approach** (tests to write FIRST)
- [ ] **Validation** (team review)

**Concrete example:**
```markdown
# Analysis: Single supplement on bookings

## Goal
Add a 30% supplement to the total price if the booking
contains only one participant.

## Acceptance criteria
- [ ] 1 participant → price × 1.30
- [ ] 2+ participants → no supplement
- [ ] Breakdown shown in the summary
- [ ] Confirmation email includes the breakdown

## Impacted files
New:
- tests/Unit/Service/PrixCalculatorServiceTest.php

Modified:
- src/Service/PrixCalculatorService.php
- src/Entity/Reservation.php
- templates/emails/confirmation_client.html.twig

## Impacts
- Breaking changes: NO
- Database migration: NO
- Performance: OK (simple calculation)
- GDPR: NO (no personal data)

## TDD tests
1. it_applies_single_supplement_when_one_participant()
2. it_does_not_apply_supplement_when_multiple_participants()
3. it_calculates_correct_total_with_supplement()
```

**Validation before moving on:**
- [ ] Analysis reviewed by at least 1 person
- [ ] Technical approach validated
- [ ] TDD tests defined

---

## Phase 2: TDD - RED (Failing tests)

### ✅ Tests written BEFORE the implementation

**Templates:**
- `.claude/templates/test-unit.md`
- `.claude/templates/test-integration.md`
- `.claude/templates/test-behat.md`

### 2.1 Unit tests

```bash
# Create the test BEFORE the code
vim tests/Unit/Service/PrixCalculatorServiceTest.php
```

```php
<?php
// Test that will fail (the class does not exist yet)

class PrixCalculatorServiceTest extends TestCase
{
    #[Test]
    public function it_applies_single_supplement_when_one_participant(): void
    {
        // ARRANGE
        $calculator = new PrixCalculatorService();
        $reservation = $this->createReservation(1); // 1 participant

        // ACT
        $total = $calculator->calculate($reservation);

        // ASSERT
        $basePrice = 1000.00;
        $expectedWithSupplement = 1300.00; // +30%
        $this->assertEquals($expectedWithSupplement, $total->toEuros());
    }
}
```

**Run the test (it must FAIL):**
```bash
make test-unit
# ❌ Class PrixCalculatorService not found (EXPECTED)
```

### 2.2 Integration tests

```bash
vim tests/Integration/Controller/ReservationControllerTest.php
```

```php
#[Test]
public function it_calculates_price_with_single_supplement(): void
{
    // ARRANGE
    $client = static::createClient();
    $sejour = $this->createSejour(1000.00); // Base price

    // ACT
    $client->request('POST', '/api/reservation/create', [
        'sejour_id' => $sejour->getId(),
        'participants' => [
            ['nom' => 'Dupont', 'prenom' => 'Jean', 'date_naissance' => '1990-01-15'],
        ],
    ]);

    // ASSERT
    $response = json_decode($client->getResponse()->getContent(), true);
    $this->assertEquals(1300.00, $response['montant_total']);
}
```

### 2.3 BDD tests (Behat)

```bash
vim features/reservation_pricing.feature
```

```gherkin
Scenario: Single supplement for 1 participant
  Given a stay priced at "1000.00" €
  When I book with "1" participant
  Then the total amount is "1300.00 €"
  And I see the detail "Single supplement: +300.00 €"
```

**Run all the tests (they must ALL FAIL):**
```bash
make test
# ❌ All tests fail (EXPECTED - RED phase)
```

**RED phase checklist:**
- [ ] Unit tests written and failing
- [ ] Integration tests written and failing
- [ ] Behat tests written and failing
- [ ] At least 3 tests per feature
- [ ] Tests cover nominal cases + errors
- [ ] Tests committed (even though they fail)

```bash
git add tests/ features/
git commit -m "test(reservation): add single supplement tests (RED)

TDD RED phase tests for the single supplement feature.
All tests fail because the implementation does not exist yet.

- Unit tests: PrixCalculatorServiceTest
- Integration tests: ReservationControllerTest
- BDD tests: reservation_pricing.feature

Ref: #42
"
```

---

## Phase 3: TDD - GREEN (Minimal implementation)

### ✅ Implement the bare minimum to pass the tests

**Templates:**
- `.claude/templates/value-object.md`
- `.claude/templates/service.md`
- `.claude/templates/aggregate-root.md`

### 3.1 Implement the business code

```bash
# Create the service
vim src/Service/PrixCalculatorService.php
```

```php
<?php

declare(strict_types=1);

namespace App\Service;

use App\Entity\Reservation;
use App\ValueObject\Money;

final readonly class PrixCalculatorService
{
    private const SUPPLEMENT_SINGLE_PERCENT = 30;

    public function calculate(Reservation $reservation): Money
    {
        $basePrice = $reservation->getSejour()->getPrixTtc();
        $nbParticipants = $reservation->getNbParticipants();

        $total = $basePrice->multiply($nbParticipants);

        // Single supplement when there is only 1 participant
        if ($nbParticipants === 1) {
            $supplement = $total->multiply(self::SUPPLEMENT_SINGLE_PERCENT / 100);
            $total = $total->add($supplement);
        }

        return $total;
    }
}
```

### 3.2 Integrate into the aggregate

```bash
vim src/Entity/Reservation.php
```

```php
public function calculerMontantTotal(): void
{
    $calculator = new PrixCalculatorService(); // TODO: inject via service
    $total = $calculator->calculate($this);
    $this->montantTotalCents = $total->toCents();
}
```

### 3.3 Run the tests (they must PASS)

```bash
make test
# ✅ All tests pass (GREEN phase)
```

**If tests fail:**
- 🔧 Debug the failing test
- 🔧 Fix the implementation
- 🔁 Run again until GREEN

**GREEN phase checklist:**
- [ ] All unit tests pass
- [ ] All integration tests pass
- [ ] All Behat tests pass
- [ ] Minimal implementation (no over-engineering)
- [ ] No dead code
- [ ] Implementation committed

```bash
git add src/
git commit -m "feat(reservation): implement single supplement (GREEN)

Minimal implementation to pass the TDD tests.

Logic:
- 1 participant → price × 1.30
- 2+ participants → no supplement

Tests: ✅ 8/8 passed

Ref: #42
"
```

---

## Phase 4: TDD - REFACTOR (Code improvement)

### ✅ Improve the code without changing behavior

**Principles to apply:**
- SOLID (Single Responsibility, Open/Closed, etc.)
- DRY (Don't Repeat Yourself)
- KISS (Keep It Simple, Stupid)
- Clean Code

### 4.1 Refactoring: Dependency Injection

**BEFORE (tight coupling):**
```php
public function calculerMontantTotal(): void
{
    $calculator = new PrixCalculatorService(); // ❌ New inside the method
    $total = $calculator->calculate($this);
}
```

**AFTER (injection):**
```php
// Reservation.php
public function calculerMontantTotal(PrixCalculatorService $calculator): void
{
    $total = $calculator->calculate($this);
    $this->montantTotalCents = $total->toCents();
}

// ReservationService.php
public function __construct(
    private readonly PrixCalculatorService $calculator
) {}

public function createReservation(array $data): Reservation
{
    // ...
    $reservation->calculerMontantTotal($this->calculator);
}
```

### 4.2 Refactoring: Extract a Value Object

**BEFORE (primitive obsession):**
```php
private const SUPPLEMENT_SINGLE_PERCENT = 30;

$supplement = $total->multiply(self::SUPPLEMENT_SINGLE_PERCENT / 100);
```

**AFTER (Value Object):**
```php
final readonly class SupplementRate
{
    public static function single(): self
    {
        return new self(30); // 30%
    }

    private function __construct(private int $percent) {}

    public function apply(Money $amount): Money
    {
        return $amount->multiply($this->percent / 100);
    }
}

// Usage
$supplement = SupplementRate::single()->apply($total);
```

### 4.3 Run the tests (they must STILL PASS)

```bash
make test
# ✅ All tests pass (no regression)
```

**REFACTOR phase checklist:**
- [ ] Tests still pass (no regression)
- [ ] Code more readable/maintainable
- [ ] SOLID principles respected
- [ ] No duplication
- [ ] Expressive names (methods, variables)
- [ ] Reduced complexity
- [ ] PHPStan level 10 OK
- [ ] Refactoring committed

```bash
git add src/
git commit -m "refactor(reservation): improve PrixCalculatorService (REFACTOR)

TDD refactoring with no change in behavior:

- Dependency injection (no more new)
- SupplementRate Value Object extracted
- Better separation of responsibilities

Tests: ✅ 8/8 passed (no regression)
PHPStan: level 10 OK

Ref: #42
"
```

---

## Phase 5: Final Validation

### ✅ Complete checklist before merge

### 5.1 Code quality

```bash
# PHPStan
make phpstan
# ✅ Level 10, 0 errors

# CS-Fixer
make cs-fix
# ✅ Code formatted to PER-CS 3.0

# Hadolint (if Dockerfile changed)
make hadolint
# ✅ No errors
```

### 5.2 Full test run

```bash
# All tests
make test
# ✅ All pass

# Coverage
make test-coverage
# ✅ Coverage ≥ 80%
```

**Check the coverage report:**
```bash
open build/coverage/index.html
```

- [ ] New classes/methods ≥ 80% covered
- [ ] Main branches tested
- [ ] Error cases tested

### 5.3 Clean Architecture respected

**Check the structure:**
```
src/
├── Domain/               # Entities, Value Objects, Events
│   ├── Entity/
│   ├── ValueObject/
│   ├── Event/
│   └── Exception/
├── Application/          # Use cases, Services
│   └── Service/
└── Infrastructure/       # Repositories, Controllers
    ├── Repository/
    └── Controller/
```

**Architecture checklist:**
- [ ] Domain depends on NOTHING
- [ ] Application depends on Domain only
- [ ] Infrastructure depends on Domain + Application
- [ ] No circular coupling
- [ ] Interfaces in Domain, implementations in Infrastructure

### 5.4 SOLID respected

#### Single Responsibility Principle
- [ ] Each class has ONE single responsibility
- [ ] Each method does ONE single thing

#### Open/Closed Principle
- [ ] Extensible without modifying existing code
- [ ] Uses interfaces/abstract classes for extension

#### Liskov Substitution Principle
- [ ] Implementations honor the contract
- [ ] No surprises in subclasses

#### Interface Segregation Principle
- [ ] Small, focused interfaces
- [ ] No "catch-all" interfaces

#### Dependency Inversion Principle
- [ ] Depends on abstractions (interfaces)
- [ ] No concrete dependencies

### 5.5 Documentation

- [ ] Complete PHPDoc on public methods
- [ ] README.md updated (if public API)
- [ ] CHANGELOG.md updated
- [ ] ADR if a significant architectural decision

**PHPDoc example:**
```php
/**
 * Calculates the total price of a booking
 *
 * Applies the business rules:
 * - Base price × number of participants
 * - Single supplement (+30%) if only 1 participant
 * - Paid options
 *
 * @param Reservation $reservation Booking to calculate
 * @return Money Total amount including tax
 *
 * @throws ReservationInvalideException If the booking has no participants
 */
public function calculate(Reservation $reservation): Money
{
    // ...
}
```

### 5.6 Security & GDPR

**If personal data:**
- [ ] Database encryption (`doctrine-encrypt-bundle`)
- [ ] Strict input validation
- [ ] No sensitive data in logs
- [ ] GDPR consent
- [ ] Retention period defined

**If an API is exposed:**
- [ ] Authentication/Authorization
- [ ] Rate limiting
- [ ] Input validation
- [ ] Output sanitization
- [ ] CORS configured

---

## Phase 6: Pull Request

### ✅ Create a high-quality PR

```bash
# Push the branch
git push origin feature/supplement-single

# Create the PR (via GitHub/GitLab)
```

**PR template:**
```markdown
## Description

Adds a 30% supplement to the total price of bookings
with a single participant (single room).

## Motivation

Alignment with the partner hotels' pricing policy.

## Changes

- ✅ `PrixCalculatorService`: Supplement calculation
- ✅ `Reservation::calculerMontantTotal()`: Uses the service
- ✅ `SupplementRate` Value Object: Encapsulates the rate
- ✅ Email templates: Breakdown displayed

## Tests

- ✅ 8 unit tests (100% coverage)
- ✅ 3 integration tests
- ✅ 2 Behat scenarios

**Coverage:** 85% (+5%)

## Checklist

- [x] Tests pass
- [x] PHPStan level 10 OK
- [x] Code formatted (PER-CS 3.0)
- [x] Documentation up to date
- [x] No breaking changes
- [x] Database migration: N/A
- [x] GDPR: N/A

## Screenshots

[Screenshots if UI]

## Closes

Closes #42
```

**PR checklist:**
- [ ] Clear and concise title
- [ ] Complete description
- [ ] Link to the ticket/issue
- [ ] Screenshots if UI
- [ ] Tests pass on CI/CD
- [ ] Reviewers assigned
- [ ] Appropriate labels

---

## Full example: "Paid options" feature

### Step 1: Analysis (30 min)

```markdown
# Analysis: Paid options on bookings

## Goal
Allow paid options (insurance, extra luggage) to be added
to bookings.

## Acceptance criteria
- [ ] Options added via a form
- [ ] Total price includes the options
- [ ] Confirmation email lists the options
- [ ] Admin can manage the available options

## Impacted files
New:
- src/Entity/OptionReservation.php
- src/Form/OptionType.php
- tests/Unit/Entity/OptionReservationTest.php

Modified:
- src/Entity/Reservation.php (OneToMany relation)
- src/Service/PrixCalculatorService.php (calculation with options)
- templates/reservation/index.html.twig (form)

## Database migration
```sql
CREATE TABLE option_reservation (
    id INT AUTO_INCREMENT PRIMARY KEY,
    reservation_id INT NOT NULL,
    libelle VARCHAR(255) NOT NULL,
    prix_ttc_cents INT NOT NULL,
    FOREIGN KEY (reservation_id) REFERENCES reservation(id) ON DELETE CASCADE
);
```

## TDD tests
1. it_adds_option_to_reservation()
2. it_calculates_total_with_options()
3. it_removes_option_from_reservation()
```

### Step 2: TDD RED (1h)

```bash
# Unit tests
vim tests/Unit/Entity/ReservationTest.php

# Integration tests
vim tests/Integration/Service/ReservationServiceTest.php

# Behat tests
vim features/reservation_options.feature

# Run (must fail)
make test
# ❌ 12 tests failed (EXPECTED)

# Commit
git commit -m "test(reservation): add paid options tests (RED)"
```

### Step 3: TDD GREEN (2h)

```bash
# Migration
docker compose exec php bin/console make:migration
vim migrations/Version20YYMMDDHHMMSS.php
docker compose exec php bin/console doctrine:migrations:migrate

# Entity
vim src/Entity/OptionReservation.php

# Relation
vim src/Entity/Reservation.php

# Service
vim src/Service/PrixCalculatorService.php

# Run (must pass)
make test
# ✅ 12/12 tests passed

# Commit
git commit -m "feat(reservation): implement paid options (GREEN)"
```

### Step 4: TDD REFACTOR (1h)

```bash
# Extract Value Object
vim src/ValueObject/OptionPrice.php

# Dependency injection
vim src/Service/PrixCalculatorService.php

# Run (must still pass)
make test
# ✅ 12/12 tests passed

# Commit
git commit -m "refactor(reservation): improve options handling (REFACTOR)"
```

### Step 5: Validation (30 min)

```bash
# Quality
make quality
# ✅ PHPStan + CS-Fixer OK

# Coverage
make test-coverage
# ✅ 88%

# Pre-commit checklist
make pre-commit
# ✅ All OK
```

### Step 6: PR

```bash
git push origin feature/options-payantes
# Create the PR on GitHub/GitLab
```

---

## Estimated time by feature size

| Size | Analysis | TDD RED | TDD GREEN | REFACTOR | Validation | Total |
|--------|---------|---------|-----------|----------|------------|-------|
| **Small** (1 file) | 15 min | 30 min | 1h | 30 min | 15 min | **2h30** |
| **Medium** (3-5 files) | 30 min | 1h | 2h | 1h | 30 min | **5h** |
| **Large** (10+ files) | 1h | 2h | 4h | 2h | 1h | **10h** |

---

## Final checklist

- [ ] Phase 1: Analysis documented and validated
- [ ] Phase 2: Tests written (RED)
- [ ] Phase 3: Minimal implementation (GREEN)
- [ ] Phase 4: SOLID refactoring (REFACTOR)
- [ ] Phase 5: Complete validation (quality + tests)
- [ ] Phase 6: PR created and reviewed

**If every box is checked → MERGE!** 🎉
