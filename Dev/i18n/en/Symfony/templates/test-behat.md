# Template: Behat BDD Test (Behavior-Driven Development)

> **BDD Pattern** - Functional tests in natural language (Gherkin)
> Reference: `.claude/references/symfony/testing.md`

## What Is a Behat Test?

A Behat test:
- ✅ **Natural language** (Gherkin: Given/When/Then)
- ✅ **Readable by the business** (Product Owner, clients)
- ✅ **End-to-end tests** (UI, API, database)
- ✅ **Executable specifications**
- ✅ **Living documentation**

---

## Structure of a Behat Test

### 1. Feature File (`.feature`)

```gherkin
# features/[feature_name].feature
# language: en

Feature: [Feature title]
  As a [role]
  I want to [action]
  So that [business benefit]

  Background:
    Given [preconditions shared by all scenarios]

  Scenario: [Title of the nominal scenario]
    Given [initial state]
    And [another precondition]
    When [triggered action]
    And [another action]
    Then [expected result]
    And [another result]

  Scenario Outline: [Title of the parameterized scenario]
    Given [state with <parameter>]
    When [action with <parameter>]
    Then [result with <parameter>]

    Examples:
      | parameter1 | parameter2 | result    |
      | value1     | value2     | expected1 |
      | value3     | value4     | expected2 |
```

### 2. Context Class (PHP)

```php
<?php

declare(strict_types=1);

namespace App\Tests\Behat;

use Behat\Behat\Context\Context;
use Behat\Gherkin\Node\TableNode;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\HttpKernel\KernelInterface;
use PHPUnit\Framework\Assert;

/**
 * Behat Context: [Feature]
 *
 * Implements the Gherkin steps for [feature]
 */
final class [Feature]Context implements Context
{
    private EntityManagerInterface $entityManager;
    private KernelInterface $kernel;

    // State shared between steps
    private mixed $result;
    private ?\Exception $lastException = null;

    public function __construct(
        EntityManagerInterface $entityManager,
        KernelInterface $kernel
    ) {
        $this->entityManager = $entityManager;
        $this->kernel = $kernel;
    }

    /**
     * @BeforeScenario
     */
    public function setUp(): void
    {
        // Start a transaction before each scenario
        $this->entityManager->beginTransaction();
    }

    /**
     * @AfterScenario
     */
    public function tearDown(): void
    {
        // Rollback after each scenario
        if ($this->entityManager->getConnection()->isTransactionActive()) {
            $this->entityManager->rollback();
        }
    }

    /**
     * @Given /step pattern regex/
     */
    public function stepImplementation(): void
    {
        // Step implementation
    }
}
```

---

## Example 1: Trip Booking (complete feature)

### Feature File

```gherkin
# features/reservation.feature
# language: en

Feature: Trip booking
  As a customer
  I want to book a trip with several participants
  So that I can go on holiday to the Caribbean

  Background:
    Given the following trips:
      | destination  | date_debut | date_fin   | capacite | prix_ttc |
      | Guadeloupe   | 2025-02-15 | 2025-02-22 | 10       | 1299.99  |
      | Martinique   | 2025-03-10 | 2025-03-17 | 8        | 1499.99  |
      | Saint-Martin | 2025-04-05 | 2025-04-12 | 5        | 1799.99  |

  Scenario: Successful booking with 2 participants
    Given I am on the booking page
    When I select the trip "Guadeloupe"
    And I fill in my contact details:
      | email     | client@example.com |
      | telephone | 0612345678         |
    And I add the following participants:
      | nom    | prenom | date_naissance |
      | Dupont | Jean   | 1990-01-15     |
      | Martin | Marie  | 1985-05-20     |
    And I submit the booking form
    Then my booking is recorded with the status "en_attente"
    And I receive a confirmation email at "client@example.com"
    And the administrator receives a notification
    And the total amount is "2599.98 €"
    And there are "8" places left for the trip "Guadeloupe"

  Scenario: Booking with a single supplement (1 participant)
    Given I am on the booking page
    When I select the trip "Martinique"
    And I fill in my contact details:
      | email     | solo@example.com |
      | telephone | 0687654321       |
    And I add the following participants:
      | nom    | prenom | date_naissance |
      | Dupont | Jean   | 1990-01-15     |
    And I submit the booking form
    Then my booking is recorded
    And the total amount is "1949.99 €"
    # 1499.99 + 30% single supplement = 1949.99

  Scenario: Error when the trip is full
    Given the trip "Saint-Martin" has 0 places available
    When I try to book the trip "Saint-Martin" with 2 participants
    Then I see the error message "Trip full"
    And my booking is not recorded

  Scenario: Error with invalid data
    Given I am on the booking page
    When I submit the form with an invalid email "not-an-email"
    Then I see the error message "Invalid email address"
    And my booking is not recorded

  Scenario Outline: Price calculation based on the number of participants
    Given a trip priced at "<prix_base>" €
    When I book with "<nb_participants>" participants
    Then the total amount is "<montant_total>" €

    Examples:
      | prix_base | nb_participants | montant_total |
      | 1000.00   | 1               | 1300.00       |
      | 1000.00   | 2               | 2000.00       |
      | 1000.00   | 3               | 3000.00       |
      | 1500.00   | 1               | 1950.00       |
      | 1500.00   | 2               | 3000.00       |

  Scenario: Confirming a booking (payment received)
    Given a pending booking with the reference "RES-001"
    When the administrator confirms the booking "RES-001"
    Then the booking status becomes "confirmee"
    And the confirmation date is recorded
    And the customer receives a payment confirmation email
    And the places are reserved on the trip

  Scenario: Cancelling a booking
    Given a confirmed booking with 2 participants
    When the customer cancels their booking with the reason "Change of dates"
    Then the booking status becomes "annulee"
    And the 2 places are released on the trip
    And the customer receives a cancellation email
```

### Context Class

```php
<?php

declare(strict_types=1);

namespace App\Tests\Behat;

use App\Entity\Reservation;
use App\Entity\Sejour;
use App\Entity\Participant;
use App\Domain\ValueObject\Money;
use App\Application\Service\ReservationService;
use Behat\Behat\Context\Context;
use Behat\Gherkin\Node\TableNode;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Assert;
use Symfony\Component\Mailer\MailerInterface;

/**
 * Behat Context: Booking
 */
final class ReservationContext implements Context
{
    private EntityManagerInterface $entityManager;
    private ReservationService $reservationService;
    private MailerInterface $mailer;

    // Scenario state
    private ?Sejour $currentSejour = null;
    private array $currentData = [];
    private ?Reservation $currentReservation = null;
    private ?\Exception $lastException = null;

    public function __construct(
        EntityManagerInterface $entityManager,
        ReservationService $reservationService,
        MailerInterface $mailer
    ) {
        $this->entityManager = $entityManager;
        $this->reservationService = $reservationService;
        $this->mailer = $mailer;
    }

    /**
     * @BeforeScenario
     */
    public function setUp(): void
    {
        $this->entityManager->beginTransaction();
        $this->currentData = [];
        $this->currentReservation = null;
        $this->lastException = null;
    }

    /**
     * @AfterScenario
     */
    public function tearDown(): void
    {
        if ($this->entityManager->getConnection()->isTransactionActive()) {
            $this->entityManager->rollback();
        }
    }

    // ========================================
    // GIVEN (Preconditions)
    // ========================================

    /**
     * @Given the following trips:
     */
    public function lesSejours(TableNode $table): void
    {
        foreach ($table->getHash() as $row) {
            $sejour = new Sejour();
            $sejour->setDestination($row['destination']);
            $sejour->setDateDebut(new \DateTimeImmutable($row['date_debut']));
            $sejour->setDateFin(new \DateTimeImmutable($row['date_fin']));
            $sejour->setCapacite((int) $row['capacite']);
            $sejour->setPlacesRestantes((int) $row['capacite']);
            $sejour->setPrixTtc(Money::fromEuros((float) $row['prix_ttc']));

            $this->entityManager->persist($sejour);
        }

        $this->entityManager->flush();
    }

    /**
     * @Given I am on the booking page
     */
    public function queJeSuisSurLaPageDeReservation(): void
    {
        // In a UI test (Mink), this would be:
        // $this->visitPath('/reservation/new');

        // In a service test, we only initialize the data
        $this->currentData = [];
    }

    /**
     * @Given the trip :destination has :places places available
     */
    public function queLeSejourAPlacesDisponibles(string $destination, int $places): void
    {
        $sejour = $this->entityManager
            ->getRepository(Sejour::class)
            ->findOneBy(['destination' => $destination]);

        Assert::assertNotNull($sejour, "Trip '$destination' not found");

        $sejour->setPlacesRestantes($places);
        $this->entityManager->flush();
    }

    /**
     * @Given a pending booking with the reference :reference
     */
    public function uneReservationEnAttente(string $reference): void
    {
        $sejour = $this->entityManager
            ->getRepository(Sejour::class)
            ->findOneBy([]);

        $reservation = new Reservation($sejour, 'client@example.com', '0612345678');
        $reservation->setReference($reference);

        $participant = new Participant();
        $participant->setNom('Dupont');
        $participant->setPrenom('Jean');
        $participant->setDateNaissance(new \DateTimeImmutable('1990-01-15'));

        $reservation->addParticipant($participant);

        $this->entityManager->persist($reservation);
        $this->entityManager->flush();

        $this->currentReservation = $reservation;
    }

    // ========================================
    // WHEN (Actions)
    // ========================================

    /**
     * @When I select the trip :destination
     */
    public function jeSelectionneLeSejour(string $destination): void
    {
        $sejour = $this->entityManager
            ->getRepository(Sejour::class)
            ->findOneBy(['destination' => $destination]);

        Assert::assertNotNull($sejour, "Trip '$destination' not found");

        $this->currentSejour = $sejour;
        $this->currentData['sejour_id'] = $sejour->getId();
    }

    /**
     * @When I fill in my contact details:
     */
    public function jeRemplisMesCoordonnees(TableNode $table): void
    {
        $data = $table->getRowsHash();

        $this->currentData['email_contact'] = $data['email'];
        $this->currentData['telephone_contact'] = $data['telephone'];
    }

    /**
     * @When I add the following participants:
     */
    public function jAjouteLesParticipants(TableNode $table): void
    {
        $this->currentData['participants'] = [];

        foreach ($table->getHash() as $row) {
            $this->currentData['participants'][] = [
                'nom' => $row['nom'],
                'prenom' => $row['prenom'],
                'date_naissance' => $row['date_naissance'],
            ];
        }
    }

    /**
     * @When I submit the booking form
     */
    public function jeSoumetsLeFormulaire(): void
    {
        try {
            $this->currentReservation = $this->reservationService->createReservation($this->currentData);
        } catch (\Exception $e) {
            $this->lastException = $e;
        }
    }

    /**
     * @When I try to book the trip :destination with :nb participants
     */
    public function jeTenteDeReserver(string $destination, int $nb): void
    {
        $this->jeSelectionneLeSejour($destination);

        $this->currentData['email_contact'] = 'client@example.com';
        $this->currentData['telephone_contact'] = '0612345678';
        $this->currentData['participants'] = [];

        for ($i = 0; $i < $nb; $i++) {
            $this->currentData['participants'][] = [
                'nom' => "Participant$i",
                'prenom' => "Prenom$i",
                'date_naissance' => '1990-01-15',
            ];
        }

        $this->jeSoumetsLeFormulaire();
    }

    /**
     * @When I submit the form with an invalid email :email
     */
    public function jeSoumetsAvecEmailInvalide(string $email): void
    {
        $this->currentData['email_contact'] = $email;
        $this->currentData['telephone_contact'] = '0612345678';
        $this->currentData['participants'] = [
            ['nom' => 'Dupont', 'prenom' => 'Jean', 'date_naissance' => '1990-01-15'],
        ];

        $this->jeSoumetsLeFormulaire();
    }

    /**
     * @When the administrator confirms the booking :reference
     */
    public function lAdministrateurConfirme(string $reference): void
    {
        $reservation = $this->entityManager
            ->getRepository(Reservation::class)
            ->findOneBy(['reference' => $reference]);

        Assert::assertNotNull($reservation, "Booking '$reference' not found");

        $this->reservationService->confirmReservation($reservation);
        $this->currentReservation = $reservation;
    }

    /**
     * @When the customer cancels their booking with the reason :motif
     */
    public function leClientAnnule(string $motif): void
    {
        $this->reservationService->cancelReservation($this->currentReservation, $motif);
    }

    // ========================================
    // THEN (Assertions)
    // ========================================

    /**
     * @Then my booking is recorded with the status :statut
     * @Then my booking is recorded
     */
    public function maReservationEstEnregistree(?string $statut = null): void
    {
        Assert::assertNotNull($this->currentReservation, 'No booking created');

        if ($statut) {
            Assert::assertEquals($statut, $this->currentReservation->getStatut());
        }

        // Check in the database
        $this->entityManager->refresh($this->currentReservation);
        Assert::assertNotNull($this->currentReservation->getId());
    }

    /**
     * @Then I receive a confirmation email at :email
     */
    public function jeRecoisUnEmail(string $email): void
    {
        // In a real test, we would check the emails sent
        // via the Symfony test mailer
        // Assert::assertEmailCount(1);
        // Assert::assertEmailAddressContains($message, 'to', $email);

        // For the example, we only check that the contact email matches
        Assert::assertEquals($email, $this->currentReservation->getEmailContact());
    }

    /**
     * @Then the administrator receives a notification
     */
    public function lAdministrateurRecoitUneNotification(): void
    {
        // Assert::assertEmailCount(2); // Customer + Admin
    }

    /**
     * @Then the total amount is :montant
     */
    public function leMontantTotalEst(string $montant): void
    {
        // Remove the spaces and the € symbol
        $expectedAmount = (float) str_replace([' ', '€'], '', $montant);

        $actualAmount = $this->currentReservation->getMontantTotal()->toEuros();

        Assert::assertEquals($expectedAmount, $actualAmount, '', 0.01);
    }

    /**
     * @Then there are :places places left for the trip :destination
     */
    public function ilRestePlaces(int $places, string $destination): void
    {
        $sejour = $this->entityManager
            ->getRepository(Sejour::class)
            ->findOneBy(['destination' => $destination]);

        $this->entityManager->refresh($sejour);

        Assert::assertEquals($places, $sejour->getPlacesRestantes());
    }

    /**
     * @Then I see the error message :message
     */
    public function jeVoisLeMessageErreur(string $message): void
    {
        Assert::assertNotNull($this->lastException, 'No exception thrown');
        Assert::assertStringContainsString($message, $this->lastException->getMessage());
    }

    /**
     * @Then my booking is not recorded
     */
    public function maReservationNestPasEnregistree(): void
    {
        Assert::assertNull($this->currentReservation, 'A booking was created although it should not have been');
    }

    /**
     * @Then the booking status becomes :statut
     */
    public function leStatutDevient(string $statut): void
    {
        $this->entityManager->refresh($this->currentReservation);
        Assert::assertEquals($statut, $this->currentReservation->getStatut());
    }

    /**
     * @Then the confirmation date is recorded
     */
    public function laDateDeConfirmationEstEnregistree(): void
    {
        Assert::assertNotNull($this->currentReservation->getConfirmedAt());
    }

    /**
     * @Then the places are reserved on the trip
     */
    public function lesPlacesSontReservees(): void
    {
        $sejour = $this->currentReservation->getSejour();
        $this->entityManager->refresh($sejour);

        $placesReservees = $sejour->getCapacite() - $sejour->getPlacesRestantes();
        Assert::assertGreaterThan(0, $placesReservees);
    }

    /**
     * @Then the :nb places are released on the trip
     */
    public function lesPlacesSontLiberees(int $nb): void
    {
        $sejour = $this->currentReservation->getSejour();
        $this->entityManager->refresh($sejour);

        // Check that the places have indeed been released
        // (implementation depends on the business logic)
    }
}
```

---

## Behat Configuration

```yaml
# behat.yml
default:
  suites:
    default:
      contexts:
        - App\Tests\Behat\ReservationContext

  extensions:
    Behat\Symfony2Extension:
      kernel:
        bootstrap: features/bootstrap.php
        class: App\Kernel
```

```php
// features/bootstrap.php
<?php

use Symfony\Component\Dotenv\Dotenv;

require dirname(__DIR__).'/vendor/autoload.php';

if (file_exists(dirname(__DIR__).'/config/bootstrap.php')) {
    require dirname(__DIR__).'/config/bootstrap.php';
} elseif (method_exists(Dotenv::class, 'bootEnv')) {
    (new Dotenv())->bootEnv(dirname(__DIR__).'/.env');
}
```

---

## Running the Behat Tests

```bash
# All tests
vendor/bin/behat

# Specific feature
vendor/bin/behat features/reservation.feature

# Specific scenario (by line)
vendor/bin/behat features/reservation.feature:15

# With a tag
vendor/bin/behat --tags=@wip

# Dry run (check the steps)
vendor/bin/behat --dry-run

# Output format
vendor/bin/behat --format=pretty
vendor/bin/behat --format=progress
```

---

## Behat Test Checklist

- [ ] Feature file in English (Gherkin)
- [ ] Scenarios readable by the business
- [ ] Reusable steps (DRY)
- [ ] Context with transaction rollback
- [ ] PHPUnit assertions in the Then steps
- [ ] Realistic test data
- [ ] Tags to organize the tests (@wip, @critical, etc.)
- [ ] Living documentation (executable specs)
- [ ] Acceptable performance (< 5s per scenario)
- [ ] Complete isolation between scenarios
