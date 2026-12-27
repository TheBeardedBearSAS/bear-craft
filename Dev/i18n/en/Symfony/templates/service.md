# Template: Service (Application/Domain)

> **DDD Pattern** - Service holding business logic or orchestration
> Reference: `.claude/references/symfony/architecture.md`

## Types of Services

### Domain Service
- Business logic that does not belong to a specific entity
- Operations across several aggregates
- Pure domain (no infrastructure dependencies)

### Application Service
- Use case orchestration
- Transaction management
- Calls to domain services
- Interaction with repositories

---

## PHP 8.2+ Template

```php
<?php

declare(strict_types=1);

namespace App\[Domain|Application]\Service;

use App\Domain\Entity\[Entity];
use App\Domain\Repository\[Entity]RepositoryInterface;
use App\Domain\Exception\[DomainException];
use Psr\Log\LoggerInterface;

/**
 * Service: [ServiceName]
 *
 * Responsibility: [Description of the single responsibility]
 *
 * Use cases:
 * - [Use case 1]
 * - [Use case 2]
 *
 * @see [Link to business documentation if applicable]
 */
final readonly class [ServiceName]
{
    /**
     * Constructor injection (Symfony autowiring)
     */
    public function __construct(
        private [Entity]RepositoryInterface $[entity]Repository,
        private LoggerInterface $logger,
        // Other dependencies...
    ) {
    }

    /**
     * [Method description]
     *
     * @param array<string, mixed> $data Input data
     * @return [Entity] Created/modified entity
     * @throws [DomainException] If [error condition]
     */
    public function [nomMethode](array $data): [Entity]
    {
        // 1. Validate the input data
        $this->validateData($data);

        // 2. Business logic
        $entity = $this->buildEntity($data);

        // 3. Persistence
        $this->[entity]Repository->save($entity, true);

        // 4. Logging
        $this->logger->info('[Action performed]', [
            'entity_id' => $entity->getId(),
            'context' => 'additional_info',
        ]);

        // 5. Return
        return $entity;
    }

    /**
     * Business data validation
     *
     * @throws [DomainException]
     */
    private function validateData(array $data): void
    {
        if (/* condition invalide */) {
            throw new [DomainException]('Business error message');
        }
    }

    /**
     * Entity construction
     */
    private function buildEntity(array $data): [Entity]
    {
        $entity = new [Entity]();
        // Hydration...
        return $entity;
    }
}
```

---

## Example 1: ReservationService (Application Service)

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
 * Service: Booking management
 *
 * Responsibility: Orchestrate the creation/modification of bookings
 *
 * Use cases:
 * - Create a booking with participants
 * - Validate trip availability
 * - Send the confirmation emails
 * - Calculate the total price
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
     * Creates a new booking
     *
     * @param array{
     *     sejour_id: int,
     *     email_contact: string,
     *     telephone_contact: string,
     *     participants: array<array{nom: string, prenom: string, date_naissance: string}>
     * } $data
     *
     * @throws SejourCompletException If not enough places
     * @throws ParticipantInvalideException If a participant is invalid
     */
    public function createReservation(array $data): Reservation
    {
        // 1. Retrieve the trip
        $sejour = $this->sejourRepository->find($data['sejour_id']);
        if (!$sejour) {
            throw new \InvalidArgumentException('Trip not found');
        }

        // 2. Check availability
        $nbParticipants = count($data['participants']);
        if (!$sejour->hasAvailablePlaces($nbParticipants)) {
            throw new SejourCompletException(
                sprintf(
                    'Trip full: %d places requested, %d available',
                    $nbParticipants,
                    $sejour->getPlacesRestantes()
                )
            );
        }

        // 3. Transaction to guarantee consistency
        $this->entityManager->beginTransaction();

        try {
            // 4. Create the booking
            $reservation = new Reservation();
            $reservation->setSejour($sejour);
            $reservation->setEmailContact($data['email_contact']);
            $reservation->setTelephoneContact($data['telephone_contact']);
            $reservation->setStatut('en_attente');

            // 5. Add the participants
            foreach ($data['participants'] as $participantData) {
                $participant = $this->createParticipant($participantData);
                $reservation->addParticipant($participant);
            }

            // 6. Calculate the total price
            $reservation->calculerMontantTotal();

            // 7. Save
            $this->reservationRepository->save($reservation, true);

            // 8. Commit transaction
            $this->entityManager->commit();

            // 9. Send emails (outside the transaction)
            $this->mailer->sendConfirmationClient($reservation);
            $this->mailer->sendNotificationAdmin($reservation);

            // 10. Log
            $this->logger->info('Booking created successfully', [
                'reservation_id' => $reservation->getId(),
                'sejour_id' => $sejour->getId(),
                'nb_participants' => $nbParticipants,
            ]);

            return $reservation;

        } catch (\Exception $e) {
            $this->entityManager->rollback();
            $this->logger->error('Booking creation error', [
                'error' => $e->getMessage(),
                'sejour_id' => $data['sejour_id'],
            ]);
            throw $e;
        }
    }

    /**
     * Confirms a booking (payment received)
     */
    public function confirmReservation(Reservation $reservation): void
    {
        $reservation->setStatut('confirmee');
        $reservation->setDateConfirmation(new \DateTimeImmutable());

        $this->reservationRepository->save($reservation, true);

        $this->mailer->sendReservationConfirmee($reservation);

        $this->logger->info('Booking confirmed', [
            'reservation_id' => $reservation->getId(),
        ]);
    }

    /**
     * Cancels a booking
     */
    public function cancelReservation(Reservation $reservation, string $motif): void
    {
        // Release the places
        $sejour = $reservation->getSejour();
        $sejour->libererPlaces($reservation->getNbParticipants());

        // Mark as cancelled
        $reservation->setStatut('annulee');
        $reservation->setMotifAnnulation($motif);
        $reservation->setDateAnnulation(new \DateTimeImmutable());

        $this->reservationRepository->save($reservation, true);

        $this->mailer->sendReservationAnnulee($reservation);

        $this->logger->warning('Booking cancelled', [
            'reservation_id' => $reservation->getId(),
            'motif' => $motif,
        ]);
    }

    /**
     * Creates a participant from the data
     *
     * @throws ParticipantInvalideException
     */
    private function createParticipant(array $data): Participant
    {
        // Validation
        if (empty($data['nom']) || empty($data['prenom'])) {
            throw new ParticipantInvalideException('Last name and first name are required');
        }

        // Age validation (example: adults only)
        $dateNaissance = new \DateTimeImmutable($data['date_naissance']);
        $age = $dateNaissance->diff(new \DateTimeImmutable())->y;

        if ($age < 18) {
            throw new ParticipantInvalideException('Participant must be an adult');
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
        $sejour = $this->createSejour('Martinique', 1); // only 1 place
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
        $this->expectExceptionMessage('Trip full: 2 places requested, 1 available');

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

## Example 2: PrixCalculatorService (Domain Service)

```php
<?php

declare(strict_types=1);

namespace App\Domain\Service;

use App\Domain\Entity\Reservation;
use App\Domain\ValueObject\Money;

/**
 * Service: Booking price calculation
 *
 * Responsibility: Calculate the total price according to the business rules
 *
 * Rules:
 * - Base price × number of participants
 * - + Single supplement if 1 participant
 * - + Options (insurance, etc.)
 * - - Promo code discount
 */
final readonly class PrixCalculatorService
{
    private const SUPPLEMENT_SINGLE_PERCENT = 30; // +30% if 1 participant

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

## SOLID Principles

### Single Responsibility Principle (SRP)
✅ One service = one business responsibility

```php
// ❌ BAD: Catch-all service
class ReservationManager {
    public function create() {}
    public function sendEmail() {}
    public function generatePdf() {}
    public function calculatePrice() {}
}

// ✅ GOOD: Separate services
class ReservationService {} // Booking management
class ReservationMailer {} // Email sending
class PdfGenerator {} // PDF generation
class PrixCalculator {} // Price calculation
```

### Dependency Inversion Principle (DIP)
✅ Depend on interfaces, not implementations

```php
// Interface (domain)
interface ReservationRepositoryInterface {
    public function save(Reservation $reservation): void;
}

// The service depends on the interface
class ReservationService {
    public function __construct(
        private ReservationRepositoryInterface $repository // Interface, not implementation
    ) {}
}

// Implementation (infrastructure)
class DoctrineReservationRepository implements ReservationRepositoryInterface {
    public function save(Reservation $reservation): void {
        // Doctrine ORM
    }
}
```

---

## Service Checklist

- [ ] `final readonly` class
- [ ] Constructor injection only
- [ ] A single responsibility (SRP)
- [ ] No business logic in the constructor
- [ ] Public methods documented (PHPDoc)
- [ ] Business exception handling
- [ ] Logging of important operations
- [ ] Transactions to guarantee consistency
- [ ] Unit + integration tests (>80% coverage)
- [ ] Dependencies injected via interfaces (DIP)
