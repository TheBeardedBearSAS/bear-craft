# Pre-Implementation Analysis

> **Mandatory before any implementation** - Reference: `.claude/references/symfony/coding-standards.md`

## Objective

**What feature needs to be implemented?**

[Clearly describe the business and technical objective]

**Business value:**
- [How does this improve the user experience or the business?]

**Acceptance criteria:**
- [ ] Criterion 1
- [ ] Criterion 2
- [ ] Criterion 3

---

## Impacted Files

### New Files to Create

```
src/
├── Entity/
│   └── [EntityName].php
├── Repository/
│   └── [EntityName]Repository.php
├── Service/
│   └── [ServiceName].php
└── Controller/
    └── [ControllerName].php

tests/
├── Unit/
│   └── [TestName].php
└── Integration/
    └── [IntegrationTestName].php
```

### Existing Files to Modify

- `src/Entity/Reservation.php` - [Reason for the change]
- `src/Controller/Admin/DashboardController.php` - [Reason for the change]
- `config/services.yaml` - [Configuration to add]

---

## Impacts

### Breaking Changes

**Are there any breaking changes?** ☐ YES ☑ NO

If YES:
- [ ] Impact on the public API
- [ ] Impact on existing forms
- [ ] Impact on CLI commands
- [ ] Data migration required

**Migration plan:**
```
[Describe the migration strategy if necessary]
```

### Database Migration

**Does it require a migration?** ☐ YES ☑ NO

If YES:
```php
// Version20YYMMDDHHMMSS.php
public function up(Schema $schema): void
{
    // SQL DDL
    $this->addSql('ALTER TABLE reservation ADD COLUMN ...');
}

public function down(Schema $schema): void
{
    // Rollback
    $this->addSql('ALTER TABLE reservation DROP COLUMN ...');
}
```

**Test data:**
```bash
make fixtures-load
```

### Performance

**Performance impact?** ☐ YES ☑ NO

If YES:
- [ ] Potential N+1 queries → Check with Symfony Profiler
- [ ] Missing indexes → `CREATE INDEX idx_xxx ON table(column)`
- [ ] Cache needed → Redis/Symfony Cache
- [ ] Pagination required → Pagerfanta

**Benchmark:**
```bash
# Before
ab -n 1000 -c 10 https://acme.localhost/api/endpoint

# After
ab -n 1000 -c 10 https://acme.localhost/api/endpoint
```

### GDPR / Personal Data

**Does it process personal data?** ☐ YES ☑ NO

Reference: `.claude/references/symfony/security.md`

If YES:
- [ ] Data collected: [last name, first name, email, phone, etc.]
- [ ] Explicit consent obtained
- [ ] Retention period defined: [X months/years]
- [ ] Right to be forgotten implemented
- [ ] Encryption in the database: `doctrine-encrypt-bundle`
- [ ] Anonymization in the logs

**Example:**
```php
use Doctrine\ORM\Mapping as ORM;
use DoctrineEncryptBundle\Configuration\Encrypted;

class Participant
{
    #[ORM\Column(type: 'string')]
    #[Encrypted]
    private string $nom; // Encrypted in the database
}
```

---

## Risks and Mitigations

| Risk | Probability | Impact | Mitigation |
|--------|-------------|--------|------------|
| Data loss during the migration | Low | Critical | Database backup before migration + reversible migration |
| Degraded performance | Medium | Medium | Database indexes + Redis cache + load tests |
| Functional regression | Medium | High | Exhaustive automated tests (>80% coverage) |
| GDPR non-compliance | Low | Critical | Security review + encryption + audit logs |

---

## TDD Approach

Reference: `.claude/references/symfony/architecture.md` and `.claude/references/symfony/testing.md`

### 1. Tests to Write BEFORE Implementation

#### Unit Tests (PHPUnit)

```php
// tests/Unit/Service/ReservationServiceTest.php
class ReservationServiceTest extends TestCase
{
    #[Test]
    public function it_creates_reservation_with_valid_data(): void
    {
        // ARRANGE
        $repository = $this->createMock(ReservationRepository::class);
        $service = new ReservationService($repository);

        // ACT
        $reservation = $service->create([...]);

        // ASSERT
        $this->assertInstanceOf(Reservation::class, $reservation);
    }

    #[Test]
    public function it_throws_exception_when_sejour_full(): void
    {
        // ARRANGE
        // ACT
        // ASSERT
        $this->expectException(SejourCompletException::class);
    }
}
```

#### Integration Tests (Symfony Kernel)

```php
// tests/Integration/Controller/ReservationControllerTest.php
class ReservationControllerTest extends WebTestCase
{
    #[Test]
    public function it_submits_reservation_form_successfully(): void
    {
        // ARRANGE
        $client = static::createClient();

        // ACT
        $crawler = $client->request('POST', '/reservation/create', [...]);

        // ASSERT
        $this->assertResponseIsSuccessful();
        $this->assertEmailCount(2); // Client + Admin
    }
}
```

#### BDD Tests (Behat)

```gherkin
# features/reservation.feature
Feature: Booking creation
  As a customer
  I want to book a trip
  So that I can go on holiday

  Scenario: Booking with 2 participants
    Given a trip "Guadeloupe" with 10 places available
    When I create a booking for 2 participants
    Then the booking is confirmed
    And there are 8 places left
    And I receive a confirmation email
```

### 2. TDD Cycle

```
🔴 RED   → Write the failing test
🟢 GREEN → Implement the minimum to make the test pass
🔵 REFACTOR → Improve the code (SOLID, Clean Code)
```

**Commands:**
```bash
# RED: the test fails
make test-unit

# GREEN: minimal implementation
vim src/Service/ReservationService.php

# Check that it passes
make test-unit

# REFACTOR: improve the code
make quality  # PHPStan + CS-Fixer

# Check that it still passes
make test
```

### 3. Expected Coverage

**Target:** 80% minimum (reference: `.claude/references/symfony/testing.md`)

```bash
make test-coverage
# Open build/coverage/index.html
```

---

## Validation Checklist

Before starting the implementation:

- [ ] Analysis completed and reviewed
- [ ] Impacts identified and mitigations defined
- [ ] TDD tests written (RED)
- [ ] Approach validated by the team
- [ ] Database migration prepared (if necessary)
- [ ] GDPR compliance verified (if personal data)

**Analysis date:** [YYYY-MM-DD]
**Analyst:** [Name]
**Reviewers:** [Names]

---

## Concrete Acme Travel Example

### Objective
Add the management of paid options on bookings (cancellation insurance, single supplement, etc.)

### Impacted Files
- `src/Entity/Reservation.php` - OneToMany relation to OptionReservation
- `src/Entity/OptionReservation.php` - New entity
- `src/Form/ReservationFormType.php` - CollectionType added for the options

### Database Migration
```sql
CREATE TABLE option_reservation (
    id INT AUTO_INCREMENT PRIMARY KEY,
    reservation_id INT NOT NULL,
    libelle VARCHAR(255) NOT NULL,
    prix_ttc DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (reservation_id) REFERENCES reservation(id)
);
```

### TDD Tests
```php
#[Test]
public function it_calculates_total_with_options(): void
{
    // ARRANGE
    $reservation = new Reservation();
    $reservation->setPrixBase(1000);
    $reservation->addOption(new OptionReservation('Assurance', 50));

    // ACT
    $total = $reservation->getMontantTotal();

    // ASSERT
    $this->assertEquals(1050, $total);
}
```

### Risks
- Performance: N+1 queries → `$qb->leftJoin('r.options', 'o')`
- GDPR: Not concerned (no personal data)
