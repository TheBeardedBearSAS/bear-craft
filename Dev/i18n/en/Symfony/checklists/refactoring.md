# Checklist: Safe Refactoring

> **Improve code without breaking it** - Refactoring with a safety net
> Reference: `.claude/references/symfony/coding-standards.md`, `.claude/references/symfony/testing.md`

## What is refactoring?

**Refactoring =** Improving the internal structure of the code **WITHOUT** changing its external behavior

### ✅ Refactoring (OK)
- Rename a variable for clarity
- Extract a method to reduce complexity
- Move code to organize it better
- Simplify a condition
- Eliminate duplication

### ❌ Not a refactoring (it's a feature/fix)
- Add new behavior
- Fix a bug
- Change business logic
- Modify the public API

---

## Core principle: Safety net

**BEFORE refactoring:**
```bash
# 1. Make sure ALL tests pass
make test
# ✅ All tests must be green

# 2. Commit the stable state
git commit -m "chore: stable state before refactoring"
```

**DURING refactoring:**
```bash
# Run the tests after EVERY small change
make test
# ✅ If red → revert the change
```

**AFTER refactoring:**
```bash
# Verify that nothing changed behaviorally
make test
# ✅ All tests must still pass
```

---

## Phase 1: Preparation

### ✅ Stable state verified

**1. All tests pass**
```bash
make test
```

**Expected result:**
```
✅ Unit tests: 45 passed
✅ Integration tests: 12 passed
✅ Behat tests: 8 scenarios passed
```

**If tests fail:**
- ❌ DO NOT refactor
- 🔧 Fix the tests first
- ✅ Start again once everything is green

**2. Sufficient coverage**
```bash
make test-coverage
```

**Criterion:**
- ✅ Coverage ≥ 80% on the code to refactor
- ⚠️ If < 80% → Add tests BEFORE refactoring

**Why?** Tests are the safety net. Without tests, you refactor blind.

**3. Safety commit**
```bash
git add .
git commit -m "chore: stable state before refactoring

All tests pass.
Coverage: 85%

Ready for safe refactoring.
"
```

---

## Phase 2: Analysis of the code to refactor

### ✅ Identify the "code smells"

#### Code Smell 1: Long method

**Symptom:**
- Method > 20 lines
- Does several things
- Hard to understand

**Example:**
```php
// ❌ Method too long (47 lines)
public function createReservation(array $data): Reservation
{
    // Validation
    if (empty($data['email'])) {
        throw new InvalidArgumentException('Email required');
    }
    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
        throw new InvalidArgumentException('Invalid email');
    }
    if (empty($data['participants'])) {
        throw new InvalidArgumentException('Participants required');
    }

    // Fetch the stay
    $sejour = $this->sejourRepository->find($data['sejour_id']);
    if (!$sejour) {
        throw new EntityNotFoundException('Stay not found');
    }

    // Check availability
    $nbParticipants = count($data['participants']);
    if ($sejour->getPlacesRestantes() < $nbParticipants) {
        throw new SejourCompletException('Not enough places');
    }

    // Create the booking
    $reservation = new Reservation();
    $reservation->setSejour($sejour);
    $reservation->setEmailContact($data['email']);
    $reservation->setTelephoneContact($data['telephone']);

    // Add participants
    foreach ($data['participants'] as $participantData) {
        $participant = new Participant();
        $participant->setNom($participantData['nom']);
        $participant->setPrenom($participantData['prenom']);
        $participant->setDateNaissance(new \DateTimeImmutable($participantData['date_naissance']));
        $reservation->addParticipant($participant);
    }

    // Calculate the price
    $prixBase = $sejour->getPrixTtc();
    $total = $prixBase->multiply($nbParticipants);
    if ($nbParticipants === 1) {
        $supplement = $total->multiply(0.30);
        $total = $total->add($supplement);
    }
    $reservation->setMontantTotal($total);

    // Save
    $this->entityManager->persist($reservation);
    $this->entityManager->flush();

    return $reservation;
}
```

**Refactoring: Extract methods**
```php
// ✅ Short, clear method (7 lines)
public function createReservation(array $data): Reservation
{
    $this->validateData($data);

    $sejour = $this->findSejourOrFail($data['sejour_id']);
    $this->ensureAvailability($sejour, count($data['participants']));

    $reservation = $this->buildReservation($sejour, $data);
    $this->addParticipants($reservation, $data['participants']);
    $this->calculatePrice($reservation);

    $this->entityManager->persist($reservation);
    $this->entityManager->flush();

    return $reservation;
}

private function validateData(array $data): void
{
    // 5 lines of validation
}

private function findSejourOrFail(int $sejourId): Sejour
{
    // 3 lines
}

private function ensureAvailability(Sejour $sejour, int $nbParticipants): void
{
    // 3 lines
}

// etc.
```

#### Code Smell 2: Duplication (DRY violation)

**Symptom:**
- Same code repeated several times
- Obvious copy/paste

**Example:**
```php
// ❌ Duplication
public function calculatePriceForSejour(Sejour $sejour, int $nbParticipants): Money
{
    $basePrice = $sejour->getPrixTtc();
    $total = $basePrice->multiply($nbParticipants);

    if ($nbParticipants === 1) {
        $supplement = $total->multiply(0.30);
        $total = $total->add($supplement);
    }

    return $total;
}

public function calculatePriceForReservation(Reservation $reservation): Money
{
    $basePrice = $reservation->getSejour()->getPrixTtc();
    $nbParticipants = $reservation->getNbParticipants();
    $total = $basePrice->multiply($nbParticipants);

    if ($nbParticipants === 1) {
        $supplement = $total->multiply(0.30);
        $total = $total->add($supplement);
    }

    return $total;
}
```

**Refactoring: Extract the common logic**
```php
// ✅ DRY (Don't Repeat Yourself)
public function calculatePriceForSejour(Sejour $sejour, int $nbParticipants): Money
{
    return $this->calculatePrice($sejour->getPrixTtc(), $nbParticipants);
}

public function calculatePriceForReservation(Reservation $reservation): Money
{
    return $this->calculatePrice(
        $reservation->getSejour()->getPrixTtc(),
        $reservation->getNbParticipants()
    );
}

private function calculatePrice(Money $basePrice, int $nbParticipants): Money
{
    $total = $basePrice->multiply($nbParticipants);

    if ($nbParticipants === 1) {
        $supplement = $total->multiply(0.30);
        $total = $total->add($supplement);
    }

    return $total;
}
```

#### Code Smell 3: High cyclomatic complexity

**Symptom:**
- Too many `if`, `else`, `switch`
- Hard to test
- Hard to understand

**Example:**
```php
// ❌ Cyclomatic complexity = 8 (too high)
public function calculateDiscount(Reservation $reservation): Money
{
    $discount = Money::zero();

    if ($reservation->getCodePromo()) {
        $promo = $reservation->getCodePromo();

        if ($promo->getType() === 'percentage') {
            if ($promo->getPourcentage() > 0) {
                $discount = $reservation->getMontantTotal()->multiply($promo->getPourcentage() / 100);
            }
        } elseif ($promo->getType() === 'fixed') {
            if ($promo->getMontantFixe() > 0) {
                $discount = Money::fromEuros($promo->getMontantFixe());
            }
        } elseif ($promo->getType() === 'early_bird') {
            if ($reservation->getCreatedAt() < $promo->getDateLimite()) {
                $discount = $reservation->getMontantTotal()->multiply(0.10);
            }
        }
    }

    return $discount;
}
```

**Refactoring: Strategy pattern / Polymorphism**
```php
// ✅ Reduced complexity + extensible
interface PromoCodeStrategy
{
    public function calculateDiscount(Reservation $reservation): Money;
}

class PercentagePromo implements PromoCodeStrategy
{
    public function calculateDiscount(Reservation $reservation): Money
    {
        return $reservation->getMontantTotal()
            ->multiply($this->pourcentage / 100);
    }
}

class FixedPromo implements PromoCodeStrategy
{
    public function calculateDiscount(Reservation $reservation): Money
    {
        return Money::fromEuros($this->montantFixe);
    }
}

class EarlyBirdPromo implements PromoCodeStrategy
{
    public function calculateDiscount(Reservation $reservation): Money
    {
        if ($reservation->getCreatedAt() < $this->dateLimite) {
            return $reservation->getMontantTotal()->multiply(0.10);
        }
        return Money::zero();
    }
}

// Simple usage
public function calculateDiscount(Reservation $reservation): Money
{
    if (!$promo = $reservation->getCodePromo()) {
        return Money::zero();
    }

    return $promo->getStrategy()->calculateDiscount($reservation);
}
```

#### Code Smell 4: Primitive Obsession

**Symptom:**
- Using primitive types (int, string, float) instead of domain objects
- No validation

**Example:**
```php
// ❌ Primitive obsession
class Reservation
{
    private string $email;
    private int $prixCents;

    public function setEmail(string $email): void
    {
        $this->email = $email; // No validation
    }

    public function setPrix(int $cents): void
    {
        $this->prixCents = $cents; // Can be negative
    }
}
```

**Refactoring: Value Objects**
```php
// ✅ Value Objects with validation
class Reservation
{
    private Email $email;
    private Money $prix;

    public function setEmail(Email $email): void
    {
        $this->email = $email; // Already validated in Email::fromString()
    }

    public function setPrix(Money $prix): void
    {
        $this->prix = $prix; // Already validated (not negative)
    }
}
```

#### Code Smell 5: God Class

**Symptom:**
- Class that does everything
- Too many responsibilities (SRP violation)
- > 300 lines

**Example:**
```php
// ❌ God Class (500 lignes)
class ReservationManager
{
    public function create() {}
    public function update() {}
    public function delete() {}
    public function sendEmail() {}
    public function generatePdf() {}
    public function calculatePrice() {}
    public function validateData() {}
    public function exportCsv() {}
    // ... 20 other methods
}
```

**Refactoring: Separate the responsibilities**
```php
// ✅ Single Responsibility Principle
class ReservationService         // Booking management
class ReservationMailer          // Email sending
class ReservationPdfGenerator    // PDF generation
class PrixCalculatorService      // Price calculation
class ReservationValidator       // Validation
class ReservationExporter        // CSV export
```

---

## Phase 3: Refactoring in small steps

### ✅ Technique: Baby Steps

**Golden rule:** One change at a time + green tests

#### Step 1: Rename a variable

```bash
# BEFORE
git status  # Clean

# REFACTORING
vim src/Service/ReservationService.php
# Rename $data to $reservationData (clearer)

# TESTS
make test
# ✅ All pass

# COMMIT
git commit -m "refactor(reservation): rename data variable to reservationData"
```

#### Step 2: Extract a method

```bash
# REFACTORING
vim src/Service/ReservationService.php
# Extract the validation into validateReservationData()

# TESTS
make test
# ✅ All pass

# COMMIT
git commit -m "refactor(reservation): extract validateReservationData method"
```

#### Step 3: Move the method

```bash
# REFACTORING
vim src/Validator/ReservationValidator.php
# Move validateReservationData() into a dedicated class

# TESTS
make test
# ✅ All pass

# COMMIT
git commit -m "refactor(reservation): move validation to ReservationValidator"
```

**Principle:** Every commit = compiling code + green tests

---

## Phase 4: Common refactoring patterns

### Pattern 1: Extract Method

**When:** Method too long

```php
// BEFORE
public function process(): void
{
    // 10 lines of code A
    // 15 lines of code B
    // 8 lines of code C
}

// AFTER
public function process(): void
{
    $this->doA();
    $this->doB();
    $this->doC();
}

private function doA(): void { /* 10 lines */ }
private function doB(): void { /* 15 lines */ }
private function doC(): void { /* 8 lines */ }
```

### Pattern 2: Extract Class

**When:** Class with too many responsibilities

```php
// BEFORE
class ReservationService
{
    public function create() {}
    public function sendEmail() {}
    public function generatePdf() {}
}

// AFTER
class ReservationService { public function create() {} }
class ReservationMailer { public function sendEmail() {} }
class ReservationPdfGenerator { public function generatePdf() {} }
```

### Pattern 3: Replace Conditional with Polymorphism

**When:** Many if/switch statements on a type

```php
// BEFORE
public function calculate(Promo $promo): Money
{
    if ($promo->type === 'percentage') {
        return $this->calculatePercentage($promo);
    } elseif ($promo->type === 'fixed') {
        return $this->calculateFixed($promo);
    }
}

// AFTER
interface PromoStrategy { public function calculate(): Money; }
class PercentagePromo implements PromoStrategy { /* ... */ }
class FixedPromo implements PromoStrategy { /* ... */ }

public function calculate(PromoStrategy $promo): Money
{
    return $promo->calculate();
}
```

### Pattern 4: Introduce Parameter Object

**When:** Too many parameters (> 3)

```php
// BEFORE
public function create(
    string $email,
    string $telephone,
    int $sejourId,
    array $participants,
    ?string $codePromo
): Reservation {}

// AFTER
class ReservationData
{
    public function __construct(
        public readonly string $email,
        public readonly string $telephone,
        public readonly int $sejourId,
        public readonly array $participants,
        public readonly ?string $codePromo
    ) {}
}

public function create(ReservationData $data): Reservation {}
```

### Pattern 5: Replace Magic Number with Constant

**When:** "Magic" numbers in the code

```php
// BEFORE
if ($nbParticipants === 1) {
    $supplement = $total->multiply(0.30);
}

// AFTER
private const SUPPLEMENT_SINGLE_PERCENT = 30;

if ($nbParticipants === 1) {
    $supplement = $total->multiply(self::SUPPLEMENT_SINGLE_PERCENT / 100);
}
```

---

## Phase 5: Post-refactoring validation

### ✅ Complete checklist

#### 1. Tests still green

```bash
make test
```

**Criterion:**
- ✅ Exactly the same number of tests pass as before
- ✅ No test added/removed (unless justified)
- ✅ Same coverage (or better)

**If tests fail:**
- ❌ The refactoring changed the behavior (BUG)
- 🔧 Fix or revert the refactoring

#### 2. Performance not degraded

```bash
# Simple benchmark
time make test
```

**Criterion:**
- ✅ Similar execution time (± 10%)
- ⚠️ If > +20% → Investigate

**For a critical refactoring:**
```bash
# Before refactoring
ab -n 1000 -c 10 https://acme.localhost/api/reservation
# Requests per second: 150

# After refactoring
ab -n 1000 -c 10 https://acme.localhost/api/reservation
# Requests per second: 148  (OK, -1.3%)
```

#### 3. Reduced complexity

**Metrics to check:**

```bash
# Cyclomatic complexity
docker compose exec php vendor/bin/phpmetrics src/
```

**Criterion:**
- ✅ Average complexity ≤ 5
- ✅ No method > 10
- ✅ Classes < 300 lines

#### 4. SOLID respected

**Checklist:**
- [ ] **S**ingle Responsibility: Each class/method does ONE thing
- [ ] **O**pen/Closed: Extensible without modification
- [ ] **L**iskov Substitution: Implementations are substitutable
- [ ] **I**nterface Segregation: Focused interfaces
- [ ] **D**ependency Inversion: Depends on abstractions

#### 5. Simplicity (KISS)

**Questions:**
- Is the code easier to read?
- Would a junior understand it easily?
- Are there fewer levels of indentation?
- Are the names clearer?

**If "no" to any question → Rework the refactoring**

#### 6. Code quality

```bash
# PHPStan
make phpstan
# ✅ Level 10, 0 errors (or fewer than before)

# CS-Fixer
make cs-fix
# ✅ Code formatted

# Overall quality
make quality
# ✅ All OK
```

---

## Phase 6: Commit & Documentation

### ✅ Refactoring commit

**Format:**
```bash
git commit -m "refactor([scope]): [description]

[Detail of the change]

[Benefits]

Tests: ✅ [X]/[X] passed (no regression)
Performance: OK (±[Y]%)
Complexity: [before] → [after]
"
```

**Example:**
```bash
git commit -m "refactor(reservation): extract PrixCalculatorService

Moves the price calculation logic into a dedicated service.

Benefits:
- Better separation of responsibilities (SRP)
- Reusable code (DRY)
- Easier to test

Tests: ✅ 45/45 passed (no regression)
Performance: OK (-2%)
Complexity: 8 → 3
"
```

### ✅ Documenting the refactoring

**If a significant refactoring → ADR (Architecture Decision Record)**

```markdown
# ADR-005: Extraction of PrixCalculatorService

## Status
Accepted

## Context
The price calculation was scattered across several places:
- ReservationService
- Reservation entity
- Controller

Duplication and SRP violation.

## Decision
Create a dedicated PrixCalculatorService with:
- Base price calculation
- Single supplement
- Paid options
- Promo code

## Consequences

### Positive
- A single place for the pricing logic
- Easily testable
- Reusable
- Easier to evolve (new type of supplement, etc.)

### Negative
- One more class (but justified)

## Alternatives considered
1. Keep it in the Reservation entity → Rejected (too many responsibilities)
2. Static helper → Rejected (not injectable, not testable)
```

---

## Complete refactoring examples

### Example 1: Simplify validation

**BEFORE (15 lines, complexity 5):**
```php
private function validateReservationData(array $data): void
{
    if (empty($data['email'])) {
        throw new InvalidArgumentException('Email required');
    }

    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
        throw new InvalidArgumentException('Invalid email');
    }

    if (empty($data['participants'])) {
        throw new InvalidArgumentException('Participants required');
    }

    if (count($data['participants']) > 10) {
        throw new InvalidArgumentException('Maximum 10 participants');
    }
}
```

**AFTER (3 lines, complexity 1):**
```php
private function validateReservationData(array $data): void
{
    Assert::email($data['email'] ?? null, 'Invalid email');
    Assert::notEmpty($data['participants'], 'Participants required');
    Assert::maxCount($data['participants'], 10, 'Maximum 10 participants');
}
```

**Commit:**
```bash
git commit -m "refactor(reservation): use Assert for validation

Replaces the if/throw statements with webmozart/assert for clarity.

Complexity: 5 → 1
Lines: 15 → 3
"
```

### Example 2: Extract a Value Object

**BEFORE:**
```php
class Reservation
{
    private int $montantTotalCents;

    public function setMontantTotal(int $cents): void
    {
        $this->montantTotalCents = $cents;
    }

    public function getMontantTotal(): float
    {
        return $this->montantTotalCents / 100;
    }
}
```

**AFTER:**
```php
class Reservation
{
    private Money $montantTotal;

    public function setMontantTotal(Money $montant): void
    {
        $this->montantTotal = $montant;
    }

    public function getMontantTotal(): Money
    {
        return $this->montantTotal;
    }
}
```

**Commit:**
```bash
git commit -m "refactor(reservation): replace int with Money VO

Extracts a Money Value Object to:
- Avoid float calculation errors
- Validate automatically (not negative)
- Encapsulate monetary logic

Tests: ✅ 45/45 passed
"
```

---

## Final checklist

Before merging the refactoring:

- [ ] All tests pass (same number as before)
- [ ] Performance not degraded (< +10%)
- [ ] Reduced complexity (measured metric)
- [ ] Simpler code (KISS)
- [ ] SOLID respected
- [ ] PHPStan level 10 OK
- [ ] Code formatted (PER-CS 3.0)
- [ ] Atomic commits (1 change = 1 commit)
- [ ] Clear commit message
- [ ] Documentation if a major refactoring (ADR)
- [ ] Review done

**If every box is checked → MERGE!** 🎉

---

## Anti-patterns to avoid

### ❌ "Big Bang" refactoring

```bash
# ❌ BAD
# 3 days of refactoring without a commit
# Then 1 huge commit with 50 modified files
git commit -m "refactor: improve all the code"
```

**Why it's bad:**
- Impossible to review
- High risk of regression
- Hard to roll back
- History is lost

```bash
# ✅ GOOD
# Atomic commits
git commit -m "refactor: rename data variable"
git commit -m "refactor: extract validateData method"
git commit -m "refactor: move validation to a dedicated class"
```

### ❌ Refactoring without tests

```bash
# ❌ BAD
make test
# ❌ 5 tests failed

# Refactoring anyway...
```

**Consequence:** Risk of breaking the code without noticing

```bash
# ✅ GOOD
make test
# ❌ 5 tests failed

# 1. Fix the tests
# 2. THEN refactor
```

### ❌ Mixing refactoring and feature

```bash
# ❌ BAD
git commit -m "feat: add paid options + refactor pricing"
```

**Consequence:** If the feature is rejected, the refactoring is lost

```bash
# ✅ GOOD
git commit -m "refactor: extract PrixCalculatorService"
git commit -m "feat: add paid options"
```

---

**Estimated time for a refactoring:** 30 min - 4h depending on the scope

**Rule:** If > 4h → Split into several smaller refactorings
