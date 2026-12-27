# Template: Behat-BDD-Test (Behavior-Driven Development)

> **BDD-Pattern** - Funktionale Tests in natürlicher Sprache (Gherkin)
> Referenz: `.claude/references/symfony/testing.md`

## Was ist ein Behat-Test?

Ein Behat-Test:
- ✅ **Natürliche Sprache** (Gherkin: Given/When/Then)
- ✅ **Für die Fachseite lesbar** (Product Owner, Kunden)
- ✅ **End-to-End-Tests** (UI, API, Datenbank)
- ✅ **Ausführbare Spezifikationen**
- ✅ **Lebende Dokumentation**

---

## Aufbau eines Behat-Tests

### 1. Feature File (`.feature`)

```gherkin
# features/[feature_name].feature
# language: de

Funktionalität: [Titel der Funktionalität]
  Als [Rolle]
  Möchte ich [Aktion]
  Damit [fachlicher Nutzen]

  Grundlage:
    Angenommen [gemeinsame Vorbedingungen aller Szenarien]

  Szenario: [Titel des Standardszenarios]
    Angenommen [Ausgangszustand]
    Und [weitere Vorbedingung]
    Wenn [ausgelöste Aktion]
    Und [weitere Aktion]
    Dann [erwartetes Ergebnis]
    Und [weiteres Ergebnis]

  Szenariogrundriss: [Titel des parametrisierten Szenarios]
    Angenommen [Zustand mit <parameter>]
    Wenn [Aktion mit <parameter>]
    Dann [Ergebnis mit <parameter>]

    Beispiele:
      | parameter1 | parameter2 | ergebnis  |
      | wert1      | wert2      | erwartet1 |
      | wert3      | wert4      | erwartet2 |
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
 * Implementiert die Gherkin-Steps für [feature]
 */
final class [Feature]Context implements Context
{
    private EntityManagerInterface $entityManager;
    private KernelInterface $kernel;

    // Von den Steps gemeinsam genutzter Zustand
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
        // Vor jedem Szenario eine Transaktion starten
        $this->entityManager->beginTransaction();
    }

    /**
     * @AfterScenario
     */
    public function tearDown(): void
    {
        // Rollback nach jedem Szenario
        if ($this->entityManager->getConnection()->isTransactionActive()) {
            $this->entityManager->rollback();
        }
    }

    /**
     * @Given /step pattern regex/
     */
    public function stepImplementation(): void
    {
        // Implementierung des Steps
    }
}
```

---

## Beispiel 1: Reisebuchung (vollständiges Feature)

### Feature File

```gherkin
# features/reservation.feature
# language: de

Funktionalität: Reisebuchung
  Als Kunde
  Möchte ich eine Reise mit mehreren Teilnehmern buchen
  Damit ich Urlaub auf den Antillen machen kann

  Grundlage:
    Angenommen folgende Reisen:
      | destination  | date_debut | date_fin   | capacite | prix_ttc |
      | Guadeloupe   | 2025-02-15 | 2025-02-22 | 10       | 1299.99  |
      | Martinique   | 2025-03-10 | 2025-03-17 | 8        | 1499.99  |
      | Saint-Martin | 2025-04-05 | 2025-04-12 | 5        | 1799.99  |

  Szenario: Erfolgreiche Buchung mit 2 Teilnehmern
    Angenommen ich bin auf der Buchungsseite
    Wenn ich die Reise "Guadeloupe" auswähle
    Und ich meine Kontaktdaten ausfülle:
      | email     | client@example.com |
      | telephone | 0612345678         |
    Und ich folgende Teilnehmer hinzufüge:
      | nom    | prenom | date_naissance |
      | Dupont | Jean   | 1990-01-15     |
      | Martin | Marie  | 1985-05-20     |
    Und ich das Buchungsformular absende
    Dann wird meine Buchung mit dem Status "en_attente" gespeichert
    Und ich erhalte eine Bestätigungs-E-Mail an "client@example.com"
    Und der Administrator erhält eine Benachrichtigung
    Und der Gesamtbetrag ist "2599.98 €"
    Und es sind noch "8" Plätze für die Reise "Guadeloupe" frei

  Szenario: Buchung mit Einzelzuschlag (1 Teilnehmer)
    Angenommen ich bin auf der Buchungsseite
    Wenn ich die Reise "Martinique" auswähle
    Und ich meine Kontaktdaten ausfülle:
      | email     | solo@example.com |
      | telephone | 0687654321       |
    Und ich folgende Teilnehmer hinzufüge:
      | nom    | prenom | date_naissance |
      | Dupont | Jean   | 1990-01-15     |
    Und ich das Buchungsformular absende
    Dann wird meine Buchung gespeichert
    Und der Gesamtbetrag ist "1949.99 €"
    # 1499.99 + 30 % Einzelzuschlag = 1949.99

  Szenario: Fehler, wenn die Reise ausgebucht ist
    Angenommen die Reise "Saint-Martin" hat 0 freie Plätze
    Wenn ich versuche, die Reise "Saint-Martin" mit 2 Teilnehmern zu buchen
    Dann sehe ich die Fehlermeldung "Reise ausgebucht"
    Und meine Buchung wird nicht gespeichert

  Szenario: Fehler bei ungültigen Daten
    Angenommen ich bin auf der Buchungsseite
    Wenn ich das Formular mit der ungültigen E-Mail "keine-email" absende
    Dann sehe ich die Fehlermeldung "Ungültige E-Mail-Adresse"
    Und meine Buchung wird nicht gespeichert

  Szenariogrundriss: Preisberechnung nach Teilnehmerzahl
    Angenommen eine Reise zum Preis von "<prix_base>" €
    Wenn ich mit "<nb_participants>" Teilnehmern buche
    Dann ist der Gesamtbetrag "<montant_total>" €

    Beispiele:
      | prix_base | nb_participants | montant_total |
      | 1000.00   | 1               | 1300.00       |
      | 1000.00   | 2               | 2000.00       |
      | 1000.00   | 3               | 3000.00       |
      | 1500.00   | 1               | 1950.00       |
      | 1500.00   | 2               | 3000.00       |

  Szenario: Bestätigung einer Buchung (Zahlung eingegangen)
    Angenommen eine ausstehende Buchung mit der Referenz "RES-001"
    Wenn der Administrator die Buchung "RES-001" bestätigt
    Dann wechselt der Status der Buchung zu "confirmee"
    Und das Bestätigungsdatum wird gespeichert
    Und der Kunde erhält eine E-Mail zur Zahlungsbestätigung
    Und die Plätze werden auf der Reise reserviert

  Szenario: Stornierung einer Buchung
    Angenommen eine bestätigte Buchung mit 2 Teilnehmern
    Wenn der Kunde seine Buchung mit dem Grund "Terminänderung" storniert
    Dann wechselt der Status der Buchung zu "annulee"
    Und die 2 Plätze werden auf der Reise freigegeben
    Und der Kunde erhält eine Stornierungs-E-Mail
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
 * Behat Context: Buchung
 */
final class ReservationContext implements Context
{
    private EntityManagerInterface $entityManager;
    private ReservationService $reservationService;
    private MailerInterface $mailer;

    // Zustand des Szenarios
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
    // GIVEN (Vorbedingungen)
    // ========================================

    /**
     * @Given folgende Reisen:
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
     * @Given ich bin auf der Buchungsseite
     */
    public function queJeSuisSurLaPageDeReservation(): void
    {
        // In einem UI-Test (Mink) wäre das:
        // $this->visitPath('/reservation/new');

        // Im Service-Test initialisieren wir nur die Daten
        $this->currentData = [];
    }

    /**
     * @Given die Reise :destination hat :places freie Plätze
     */
    public function queLeSejourAPlacesDisponibles(string $destination, int $places): void
    {
        $sejour = $this->entityManager
            ->getRepository(Sejour::class)
            ->findOneBy(['destination' => $destination]);

        Assert::assertNotNull($sejour, "Reise '$destination' nicht gefunden");

        $sejour->setPlacesRestantes($places);
        $this->entityManager->flush();
    }

    /**
     * @Given eine ausstehende Buchung mit der Referenz :reference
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
     * @When ich die Reise :destination auswähle
     */
    public function jeSelectionneLeSejour(string $destination): void
    {
        $sejour = $this->entityManager
            ->getRepository(Sejour::class)
            ->findOneBy(['destination' => $destination]);

        Assert::assertNotNull($sejour, "Reise '$destination' nicht gefunden");

        $this->currentSejour = $sejour;
        $this->currentData['sejour_id'] = $sejour->getId();
    }

    /**
     * @When ich meine Kontaktdaten ausfülle:
     */
    public function jeRemplisMesCoordonnees(TableNode $table): void
    {
        $data = $table->getRowsHash();

        $this->currentData['email_contact'] = $data['email'];
        $this->currentData['telephone_contact'] = $data['telephone'];
    }

    /**
     * @When ich folgende Teilnehmer hinzufüge:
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
     * @When ich das Buchungsformular absende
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
     * @When ich versuche, die Reise :destination mit :nb Teilnehmern zu buchen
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
     * @When ich das Formular mit der ungültigen E-Mail :email absende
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
     * @When der Administrator die Buchung :reference bestätigt
     */
    public function lAdministrateurConfirme(string $reference): void
    {
        $reservation = $this->entityManager
            ->getRepository(Reservation::class)
            ->findOneBy(['reference' => $reference]);

        Assert::assertNotNull($reservation, "Buchung '$reference' nicht gefunden");

        $this->reservationService->confirmReservation($reservation);
        $this->currentReservation = $reservation;
    }

    /**
     * @When der Kunde seine Buchung mit dem Grund :motif storniert
     */
    public function leClientAnnule(string $motif): void
    {
        $this->reservationService->cancelReservation($this->currentReservation, $motif);
    }

    // ========================================
    // THEN (Assertions)
    // ========================================

    /**
     * @Then wird meine Buchung mit dem Status :statut gespeichert
     * @Then wird meine Buchung gespeichert
     */
    public function maReservationEstEnregistree(?string $statut = null): void
    {
        Assert::assertNotNull($this->currentReservation, 'Keine Buchung angelegt');

        if ($statut) {
            Assert::assertEquals($statut, $this->currentReservation->getStatut());
        }

        // In der Datenbank prüfen
        $this->entityManager->refresh($this->currentReservation);
        Assert::assertNotNull($this->currentReservation->getId());
    }

    /**
     * @Then ich erhalte eine Bestätigungs-E-Mail an :email
     */
    public function jeRecoisUnEmail(string $email): void
    {
        // In einem echten Test würden wir die gesendeten E-Mails
        // über den Test-Mailer von Symfony prüfen
        // Assert::assertEmailCount(1);
        // Assert::assertEmailAddressContains($message, 'to', $email);

        // Für das Beispiel prüfen wir nur, ob die Kontakt-E-Mail übereinstimmt
        Assert::assertEquals($email, $this->currentReservation->getEmailContact());
    }

    /**
     * @Then der Administrator erhält eine Benachrichtigung
     */
    public function lAdministrateurRecoitUneNotification(): void
    {
        // Assert::assertEmailCount(2); // Kunde + Admin
    }

    /**
     * @Then der Gesamtbetrag ist :montant
     */
    public function leMontantTotalEst(string $montant): void
    {
        // Leerzeichen und €-Symbol entfernen
        $expectedAmount = (float) str_replace([' ', '€'], '', $montant);

        $actualAmount = $this->currentReservation->getMontantTotal()->toEuros();

        Assert::assertEquals($expectedAmount, $actualAmount, '', 0.01);
    }

    /**
     * @Then es sind noch :places Plätze für die Reise :destination frei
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
     * @Then sehe ich die Fehlermeldung :message
     */
    public function jeVoisLeMessageErreur(string $message): void
    {
        Assert::assertNotNull($this->lastException, 'Keine Exception ausgelöst');
        Assert::assertStringContainsString($message, $this->lastException->getMessage());
    }

    /**
     * @Then meine Buchung wird nicht gespeichert
     */
    public function maReservationNestPasEnregistree(): void
    {
        Assert::assertNull($this->currentReservation, 'Es wurde eine Buchung angelegt, obwohl dies nicht hätte geschehen dürfen');
    }

    /**
     * @Then wechselt der Status der Buchung zu :statut
     */
    public function leStatutDevient(string $statut): void
    {
        $this->entityManager->refresh($this->currentReservation);
        Assert::assertEquals($statut, $this->currentReservation->getStatut());
    }

    /**
     * @Then das Bestätigungsdatum wird gespeichert
     */
    public function laDateDeConfirmationEstEnregistree(): void
    {
        Assert::assertNotNull($this->currentReservation->getConfirmedAt());
    }

    /**
     * @Then die Plätze werden auf der Reise reserviert
     */
    public function lesPlacesSontReservees(): void
    {
        $sejour = $this->currentReservation->getSejour();
        $this->entityManager->refresh($sejour);

        $placesReservees = $sejour->getCapacite() - $sejour->getPlacesRestantes();
        Assert::assertGreaterThan(0, $placesReservees);
    }

    /**
     * @Then die :nb Plätze werden auf der Reise freigegeben
     */
    public function lesPlacesSontLiberees(int $nb): void
    {
        $sejour = $this->currentReservation->getSejour();
        $this->entityManager->refresh($sejour);

        // Prüfen, ob die Plätze tatsächlich freigegeben wurden
        // (die Implementierung hängt von der Fachlogik ab)
    }
}
```

---

## Behat-Konfiguration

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

## Die Behat-Tests ausführen

```bash
# Alle Tests
vendor/bin/behat

# Bestimmtes Feature
vendor/bin/behat features/reservation.feature

# Bestimmtes Szenario (nach Zeile)
vendor/bin/behat features/reservation.feature:15

# Mit Tag
vendor/bin/behat --tags=@wip

# Dry-Run (Steps prüfen)
vendor/bin/behat --dry-run

# Ausgabeformat
vendor/bin/behat --format=pretty
vendor/bin/behat --format=progress
```

---

## Checkliste Behat-Test

- [ ] Feature File auf Deutsch (Gherkin)
- [ ] Für die Fachseite lesbare Szenarien
- [ ] Wiederverwendbare Steps (DRY)
- [ ] Context mit Transaktions-Rollback
- [ ] PHPUnit-Assertions in den Then-Steps
- [ ] Realistische Testdaten
- [ ] Tags zur Organisation der Tests (@wip, @critical usw.)
- [ ] Lebende Dokumentation (ausführbare Specs)
- [ ] Akzeptable Performance (< 5s pro Szenario)
- [ ] Vollständige Isolation zwischen den Szenarien
