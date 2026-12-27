# Template: Service (Application/Domain)

> **DDD-Pattern** - Service mit Fachlogik oder Orchestrierung
> Referenz: `.claude/references/symfony/architecture.md`

## Arten von Services

### Domain Service
- Fachlogik, die zu keiner bestimmten Entität gehört
- Operationen über mehrere Aggregates
- Reine Domäne (keine Infrastruktur-Abhängigkeiten)

### Application Service
- Orchestrierung von Use Cases
- Transaktionsverwaltung
- Aufruf von Domain Services
- Zusammenspiel mit Repositories

---

## Template PHP 8.2+

```php
<?php

declare(strict_types=1);

namespace App\[Domain|Application]\Service;

use App\Domain\Entity\[Entity];
use App\Domain\Repository\[Entity]RepositoryInterface;
use App\Domain\Exception\[DomainException];
use Psr\Log\LoggerInterface;

/**
 * Service: [NameService]
 *
 * Verantwortlichkeit: [Beschreibung der einzigen Verantwortlichkeit]
 *
 * Use cases:
 * - [Use case 1]
 * - [Use case 2]
 *
 * @see [Link zur Fachdokumentation, falls zutreffend]
 */
final readonly class [ServiceName]
{
    /**
     * Constructor injection (Symfony autowiring)
     */
    public function __construct(
        private [Entity]RepositoryInterface $[entity]Repository,
        private LoggerInterface $logger,
        // Weitere Abhängigkeiten...
    ) {
    }

    /**
     * [Beschreibung der Methode]
     *
     * @param array<string, mixed> $data Eingabedaten
     * @return [Entity] Erstellte/geänderte Entität
     * @throws [DomainException] Wenn [Fehlerbedingung]
     */
    public function [nomMethode](array $data): [Entity]
    {
        // 1. Validierung der Eingabedaten
        $this->validateData($data);

        // 2. Fachlogik
        $entity = $this->buildEntity($data);

        // 3. Persistierung
        $this->[entity]Repository->save($entity, true);

        // 4. Logging
        $this->logger->info('[Ausgeführte Aktion]', [
            'entity_id' => $entity->getId(),
            'context' => 'additional_info',
        ]);

        // 5. Rückgabe
        return $entity;
    }

    /**
     * Validierung der Fachdaten
     *
     * @throws [DomainException]
     */
    private function validateData(array $data): void
    {
        if (/* condition invalide */) {
            throw new [DomainException]('Fachliche Fehlermeldung');
        }
    }

    /**
     * Aufbau der Entität
     */
    private function buildEntity(array $data): [Entity]
    {
        $entity = new [Entity]();
        // Hydrierung...
        return $entity;
    }
}
```

---

## Beispiel 1: ReservationService (Application Service)

```php
<?php

declare(strict_types=1);

namespace App\Application\Service;

use App\Domain\Entity\Reservation;
use App\Domain\Entity\Sejour;
use App\Domain\Entity\Participant;
use App\Domain\Repository\ReservationRepositoryInterface;
use App\Domain\Repository\SejourRepositoryInterface;
use App\Domain\Exception\SejourCompletException;
use App\Domain\Exception\ParticipantInvalideException;
use App\Application\Mailer\ReservationMailer;
use Doctrine\ORM\EntityManagerInterface;
use Psr\Log\LoggerInterface;

/**
 * Service: Verwaltung der Buchungen
 *
 * Verantwortlichkeit: Anlegen/Ändern von Buchungen orchestrieren
 *
 * Use Cases:
 * - Eine Buchung mit Teilnehmern anlegen
 * - Die Verfügbarkeit der Reise prüfen
 * - Die Bestätigungs-E-Mails versenden
 * - Den Gesamtpreis berechnen
 */
final readonly class ReservationService
{
    public function __construct(
        private ReservationRepositoryInterface $reservationRepository,
        private SejourRepositoryInterface $sejourRepository,
        private ReservationMailer $mailer,
        private EntityManagerInterface $entityManager,
        private LoggerInterface $logger,
    ) {
    }

    /**
     * Legt eine neue Buchung an
     *
     * @param array{
     *     sejour_id: int,
     *     email_contact: string,
     *     telephone_contact: string,
     *     participants: array<array{nom: string, prenom: string, date_naissance: string}>
     * } $data
     *
     * @throws SejourCompletException Wenn nicht genügend Plätze vorhanden sind
     * @throws ParticipantInvalideException Wenn ein Teilnehmer ungültig ist
     */
    public function createReservation(array $data): Reservation
    {
        // 1. Die Reise laden
        $sejour = $this->sejourRepository->find($data['sejour_id']);
        if (!$sejour) {
            throw new \InvalidArgumentException('Reise nicht gefunden');
        }

        // 2. Verfügbarkeit prüfen
        $nbParticipants = count($data['participants']);
        if (!$sejour->hasAvailablePlaces($nbParticipants)) {
            throw new SejourCompletException(
                sprintf(
                    'Reise ausgebucht: %d Plätze angefragt, %d verfügbar',
                    $nbParticipants,
                    $sejour->getPlacesRestantes()
                )
            );
        }

        // 3. Transaktion zur Sicherstellung der Konsistenz
        $this->entityManager->beginTransaction();

        try {
            // 4. Die Buchung anlegen
            $reservation = new Reservation();
            $reservation->setSejour($sejour);
            $reservation->setEmailContact($data['email_contact']);
            $reservation->setTelephoneContact($data['telephone_contact']);
            $reservation->setStatut('en_attente');

            // 5. Die Teilnehmer hinzufügen
            foreach ($data['participants'] as $participantData) {
                $participant = $this->createParticipant($participantData);
                $reservation->addParticipant($participant);
            }

            // 6. Den Gesamtpreis berechnen
            $reservation->calculerMontantTotal();

            // 7. Speichern
            $this->reservationRepository->save($reservation, true);

            // 8. Transaktion committen
            $this->entityManager->commit();

            // 9. E-Mails versenden (außerhalb der Transaktion)
            $this->mailer->sendConfirmationClient($reservation);
            $this->mailer->sendNotificationAdmin($reservation);

            // 10. Log
            $this->logger->info('Buchung erfolgreich angelegt', [
                'reservation_id' => $reservation->getId(),
                'sejour_id' => $sejour->getId(),
                'nb_participants' => $nbParticipants,
            ]);

            return $reservation;

        } catch (\Exception $e) {
            $this->entityManager->rollback();
            $this->logger->error('Fehler beim Anlegen der Buchung', [
                'error' => $e->getMessage(),
                'sejour_id' => $data['sejour_id'],
            ]);
            throw $e;
        }
    }

    /**
     * Bestätigt eine Buchung (Zahlung eingegangen)
     */
    public function confirmReservation(Reservation $reservation): void
    {
        $reservation->setStatut('confirmee');
        $reservation->setDateConfirmation(new \DateTimeImmutable());

        $this->reservationRepository->save($reservation, true);

        $this->mailer->sendReservationConfirmee($reservation);

        $this->logger->info('Buchung bestätigt', [
            'reservation_id' => $reservation->getId(),
        ]);
    }

    /**
     * Storniert eine Buchung
     */
    public function cancelReservation(Reservation $reservation, string $motif): void
    {
        // Die Plätze freigeben
        $sejour = $reservation->getSejour();
        $sejour->libererPlaces($reservation->getNbParticipants());

        // Als storniert markieren
        $reservation->setStatut('annulee');
        $reservation->setMotifAnnulation($motif);
        $reservation->setDateAnnulation(new \DateTimeImmutable());

        $this->reservationRepository->save($reservation, true);

        $this->mailer->sendReservationAnnulee($reservation);

        $this->logger->warning('Buchung storniert', [
            'reservation_id' => $reservation->getId(),
            'motif' => $motif,
        ]);
    }

    /**
     * Erzeugt einen Teilnehmer aus den Daten
     *
     * @throws ParticipantInvalideException
     */
    private function createParticipant(array $data): Participant
    {
        // Validierung
        if (empty($data['nom']) || empty($data['prenom'])) {
            throw new ParticipantInvalideException('Nachname und Vorname sind Pflichtfelder');
        }

        // Altersprüfung (Beispiel: nur Volljährige)
        $dateNaissance = new \DateTimeImmutable($data['date_naissance']);
        $age = $dateNaissance->diff(new \DateTimeImmutable())->y;

        if ($age < 18) {
            throw new ParticipantInvalideException('Der Teilnehmer muss volljährig sein');
        }

        $participant = new Participant();
        $participant->setNom($data['nom']);
        $participant->setPrenom($data['prenom']);
        $participant->setDateNaissance($dateNaissance);

        return $participant;
    }
}
```

**Tests:**
```php
class ReservationServiceTest extends KernelTestCase
{
    private ReservationService $service;
    private EntityManagerInterface $entityManager;

    protected function setUp(): void
    {
        self::bootKernel();
        $this->service = self::getContainer()->get(ReservationService::class);
        $this->entityManager = self::getContainer()->get(EntityManagerInterface::class);
    }

    #[Test]
    public function it_creates_reservation_successfully(): void
    {
        // ARRANGE
        $sejour = $this->createSejour('Guadeloupe', 10);
        $data = [
            'sejour_id' => $sejour->getId(),
            'email_contact' => 'client@example.com',
            'telephone_contact' => '0612345678',
            'participants' => [
                ['nom' => 'Dupont', 'prenom' => 'Jean', 'date_naissance' => '1990-01-15'],
                ['nom' => 'Martin', 'prenom' => 'Marie', 'date_naissance' => '1985-05-20'],
            ],
        ];

        // ACT
        $reservation = $this->service->createReservation($data);

        // ASSERT
        $this->assertInstanceOf(Reservation::class, $reservation);
        $this->assertCount(2, $reservation->getParticipants());
        $this->assertEquals('en_attente', $reservation->getStatut());
        $this->assertEquals(8, $sejour->getPlacesRestantes()); // 10 - 2
    }

    #[Test]
    public function it_throws_exception_when_sejour_full(): void
    {
        // ARRANGE
        $sejour = $this->createSejour('Martinique', 1); // nur 1 Platz
        $data = [
            'sejour_id' => $sejour->getId(),
            'email_contact' => 'client@example.com',
            'telephone_contact' => '0612345678',
            'participants' => [
                ['nom' => 'Dupont', 'prenom' => 'Jean', 'date_naissance' => '1990-01-15'],
                ['nom' => 'Martin', 'prenom' => 'Marie', 'date_naissance' => '1985-05-20'],
            ],
        ];

        // ASSERT
        $this->expectException(SejourCompletException::class);
        $this->expectExceptionMessage('Reise ausgebucht: 2 Plätze angefragt, 1 verfügbar');

        // ACT
        $this->service->createReservation($data);
    }

    #[Test]
    public function it_sends_emails_after_reservation(): void
    {
        // ARRANGE
        $sejour = $this->createSejour('Guadeloupe', 10);
        $data = [...];

        // ACT
        $this->service->createReservation($data);

        // ASSERT
        $this->assertEmailCount(2); // Client + Admin
        $this->assertEmailAddressContains($emails[0], 'to', 'client@example.com');
        $this->assertEmailAddressContains($emails[1], 'to', 'admin@example.com');
    }
}
```

---

## Beispiel 2: PrixCalculatorService (Domain Service)

```php
<?php

declare(strict_types=1);

namespace App\Domain\Service;

use App\Domain\Entity\Reservation;
use App\Domain\ValueObject\Money;

/**
 * Service: Preisberechnung für Buchungen
 *
 * Verantwortlichkeit: Den Gesamtpreis nach den Geschäftsregeln berechnen
 *
 * Regeln:
 * - Grundpreis × Anzahl der Teilnehmer
 * - + Einzelzuschlag bei 1 Teilnehmer
 * - + Optionen (Versicherung usw.)
 * - - Rabatt durch Aktionscode
 */
final readonly class PrixCalculatorService
{
    private const SUPPLEMENT_SINGLE_PERCENT = 30; // +30 % bei 1 Teilnehmer

    public function calculate(Reservation $reservation): Money
    {
        $total = $this->calculateBasePrice($reservation);
        $total = $this->applySingleSupplement($reservation, $total);
        $total = $this->addOptions($reservation, $total);
        $total = $this->applyPromoCode($reservation, $total);

        return $total;
    }

    private function calculateBasePrice(Reservation $reservation): Money
    {
        $prixUnitaire = $reservation->getSejour()->getPrixTtc();
        $nbParticipants = $reservation->getNbParticipants();

        return $prixUnitaire->multiply($nbParticipants);
    }

    private function applySingleSupplement(Reservation $reservation, Money $current): Money
    {
        if ($reservation->getNbParticipants() === 1) {
            $supplement = $current->multiply(self::SUPPLEMENT_SINGLE_PERCENT / 100);
            return $current->add($supplement);
        }

        return $current;
    }

    private function addOptions(Reservation $reservation, Money $current): Money
    {
        $total = $current;

        foreach ($reservation->getOptions() as $option) {
            $total = $total->add($option->getPrix());
        }

        return $total;
    }

    private function applyPromoCode(Reservation $reservation, Money $current): Money
    {
        if ($codePromo = $reservation->getCodePromo()) {
            $reduction = $current->multiply($codePromo->getPourcentageReduction() / 100);
            return $current->subtract($reduction);
        }

        return $current;
    }
}
```

---

## SOLID-Prinzipien

### Single Responsibility Principle (SRP)
✅ Ein Service = eine fachliche Verantwortlichkeit

```php
// ❌ SCHLECHT: Sammelbecken-Service
class ReservationManager {
    public function create() {}
    public function sendEmail() {}
    public function generatePdf() {}
    public function calculatePrice() {}
}

// ✅ GUT: Getrennte Services
class ReservationService {} // Buchungsverwaltung
class ReservationMailer {} // E-Mail-Versand
class PdfGenerator {} // PDF-Erzeugung
class PrixCalculator {} // Preisberechnung
```

### Dependency Inversion Principle (DIP)
✅ Von Interfaces abhängen, nicht von Implementierungen

```php
// Interface (domain)
interface ReservationRepositoryInterface {
    public function save(Reservation $reservation): void;
}

// Der Service hängt vom Interface ab
class ReservationService {
    public function __construct(
        private ReservationRepositoryInterface $repository // Interface, keine Implementierung
    ) {}
}

// Implementierung (infrastructure)
class DoctrineReservationRepository implements ReservationRepositoryInterface {
    public function save(Reservation $reservation): void {
        // Doctrine ORM
    }
}
```

---

## Checkliste Service

- [ ] Klasse `final readonly`
- [ ] Ausschließlich Constructor Injection
- [ ] Nur eine Verantwortlichkeit (SRP)
- [ ] Keine Fachlogik im Konstruktor
- [ ] Öffentliche Methoden dokumentiert (PHPDoc)
- [ ] Behandlung fachlicher Exceptions
- [ ] Logging wichtiger Operationen
- [ ] Transaktionen zur Sicherstellung der Konsistenz
- [ ] Unit- und Integrationstests (>80 % Coverage)
- [ ] Abhängigkeiten über Interfaces injiziert (DIP)
