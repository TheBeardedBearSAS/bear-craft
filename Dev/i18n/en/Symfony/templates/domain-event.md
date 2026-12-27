# Template: Domain Event (DDD)

> **DDD Pattern** - Business event representing a fact that has happened
> Reference: `.claude/references/symfony/architecture.md`

## What Is a Domain Event?

A Domain Event is:
- ✅ **Immutable** (readonly class)
- ✅ **Named in the past tense** (ReservationCreated, not CreateReservation)
- ✅ **Carries the necessary data** (aggregate ID + context)
- ✅ **Timestamped** (occurredOn timestamp)
- ✅ **Published by the aggregate root**

**Why use Domain Events?**
- Decoupling between aggregates
- Traceability (audit log)
- Asynchronous communication (message bus)
- Event Sourcing (optional)

---

## PHP 8.2+ Template

```php
<?php

declare(strict_types=1);

namespace App\Domain\Event;

use Symfony\Component\Uid\Uuid;

/**
 * Domain Event: [EventName]
 *
 * Triggered when: [Trigger condition]
 *
 * Scope: [Description of what this event represents]
 *
 * Potential subscribers:
 * - [Subscriber 1]: [Action performed]
 * - [Subscriber 2]: [Action performed]
 */
final readonly class [EventName]
{
    private \DateTimeImmutable $occurredOn;

    public function __construct(
        private Uuid $aggregateId,
        // Other context data...
    ) {
        $this->occurredOn = new \DateTimeImmutable();
    }

    public function getAggregateId(): Uuid
    {
        return $this->aggregateId;
    }

    public function getOccurredOn(): \DateTimeImmutable
    {
        return $this->occurredOn;
    }

    /**
     * Returns the event data (for serialization)
     *
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'aggregate_id' => $this->aggregateId->toRfc4122(),
            'occurred_on' => $this->occurredOn->format(\DateTimeInterface::ATOM),
            // Other fields...
        ];
    }
}
```

---

## Concrete Acme Travel Examples

### 1. ReservationCreated

```php
<?php

declare(strict_types=1);

namespace App\Domain\Event;

use App\Domain\Entity\Reservation;
use Symfony\Component\Uid\Uuid;

/**
 * Domain Event: ReservationCreated
 *
 * Triggered when: A new booking is created
 *
 * Scope: Represents the initial creation of a booking
 *
 * Potential subscribers:
 * - ReservationNotificationSubscriber: Sends a confirmation email to the customer
 * - AdminNotificationSubscriber: Notifies the admin of a new booking
 * - AuditLogSubscriber: Records the event in the logs
 */
final readonly class ReservationCreated
{
    private Uuid $reservationId;
    private Uuid $sejourId;
    private string $emailContact;
    private int $nbParticipants;
    private \DateTimeImmutable $occurredOn;

    public function __construct(Reservation $reservation)
    {
        $this->reservationId = $reservation->getId();
        $this->sejourId = $reservation->getSejour()->getId();
        $this->emailContact = $reservation->getEmailContact();
        $this->nbParticipants = $reservation->getNbParticipants();
        $this->occurredOn = new \DateTimeImmutable();
    }

    public function getReservationId(): Uuid
    {
        return $this->reservationId;
    }

    public function getSejourId(): Uuid
    {
        return $this->sejourId;
    }

    public function getEmailContact(): string
    {
        return $this->emailContact;
    }

    public function getNbParticipants(): int
    {
        return $this->nbParticipants;
    }

    public function getOccurredOn(): \DateTimeImmutable
    {
        return $this->occurredOn;
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'event_type' => 'reservation.created',
            'reservation_id' => $this->reservationId->toRfc4122(),
            'sejour_id' => $this->sejourId->toRfc4122(),
            'email_contact' => $this->emailContact,
            'nb_participants' => $this->nbParticipants,
            'occurred_on' => $this->occurredOn->format(\DateTimeInterface::ATOM),
        ];
    }
}
```

**Subscriber (Event Handler):**
```php
<?php

declare(strict_types=1);

namespace App\Application\EventSubscriber;

use App\Domain\Event\ReservationCreated;
use App\Application\Mailer\ReservationMailer;
use App\Domain\Repository\ReservationRepositoryInterface;
use Psr\Log\LoggerInterface;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;

/**
 * Subscriber: Notifies the customer when a booking is created
 */
final readonly class ReservationNotificationSubscriber implements EventSubscriberInterface
{
    public function __construct(
        private ReservationRepositoryInterface $reservationRepository,
        private ReservationMailer $mailer,
        private LoggerInterface $logger,
    ) {
    }

    public static function getSubscribedEvents(): array
    {
        return [
            ReservationCreated::class => 'onReservationCreated',
        ];
    }

    public function onReservationCreated(ReservationCreated $event): void
    {
        // Retrieve the complete booking
        $reservation = $this->reservationRepository->find($event->getReservationId());

        if (!$reservation) {
            $this->logger->error('Reservation not found for event', [
                'reservation_id' => $event->getReservationId()->toRfc4122(),
            ]);
            return;
        }

        // Send the confirmation email
        $this->mailer->sendConfirmationClient($reservation);

        $this->logger->info('Confirmation email sent', [
            'reservation_id' => $reservation->getId()->toRfc4122(),
            'email' => $event->getEmailContact(),
        ]);
    }
}
```

---

### 2. ReservationConfirmed

```php
<?php

declare(strict_types=1);

namespace App\Domain\Event;

use App\Domain\Entity\Reservation;
use Symfony\Component\Uid\Uuid;

/**
 * Domain Event: ReservationConfirmed
 *
 * Triggered when: The payment of a booking is confirmed
 *
 * Scope: Represents the final validation of the booking
 *
 * Potential subscribers:
 * - ReservationConfirmedMailer: Sends a payment confirmation email
 * - SejourCapacityUpdater: Updates the remaining places
 * - InvoiceGenerator: Generates the PDF invoice
 * - CalendarSynchronizer: Adds to the shared calendar
 */
final readonly class ReservationConfirmed
{
    private Uuid $reservationId;
    private Uuid $sejourId;
    private int $montantTotalCents;
    private \DateTimeImmutable $confirmedAt;
    private \DateTimeImmutable $occurredOn;

    public function __construct(Reservation $reservation)
    {
        $this->reservationId = $reservation->getId();
        $this->sejourId = $reservation->getSejour()->getId();
        $this->montantTotalCents = $reservation->getMontantTotal()->toCents();
        $this->confirmedAt = $reservation->getConfirmedAt() ?? new \DateTimeImmutable();
        $this->occurredOn = new \DateTimeImmutable();
    }

    public function getReservationId(): Uuid
    {
        return $this->reservationId;
    }

    public function getSejourId(): Uuid
    {
        return $this->sejourId;
    }

    public function getMontantTotalCents(): int
    {
        return $this->montantTotalCents;
    }

    public function getConfirmedAt(): \DateTimeImmutable
    {
        return $this->confirmedAt;
    }

    public function getOccurredOn(): \DateTimeImmutable
    {
        return $this->occurredOn;
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'event_type' => 'reservation.confirmed',
            'reservation_id' => $this->reservationId->toRfc4122(),
            'sejour_id' => $this->sejourId->toRfc4122(),
            'montant_total_cents' => $this->montantTotalCents,
            'confirmed_at' => $this->confirmedAt->format(\DateTimeInterface::ATOM),
            'occurred_on' => $this->occurredOn->format(\DateTimeInterface::ATOM),
        ];
    }
}
```

---

### 3. ReservationCancelled

```php
<?php

declare(strict_types=1);

namespace App\Domain\Event;

use App\Domain\Entity\Reservation;
use Symfony\Component\Uid\Uuid;

/**
 * Domain Event: ReservationCancelled
 *
 * Triggered when: A booking is cancelled
 *
 * Scope: Represents the cancellation of a booking (customer or admin)
 *
 * Potential subscribers:
 * - ReservationCancelledMailer: Sends a cancellation email
 * - SejourCapacityUpdater: Releases the reserved places
 * - RefundProcessor: Handles the refund if applicable
 */
final readonly class ReservationCancelled
{
    private Uuid $reservationId;
    private Uuid $sejourId;
    private string $motif;
    private bool $wasConfirmed;
    private \DateTimeImmutable $occurredOn;

    public function __construct(Reservation $reservation, string $motif)
    {
        $this->reservationId = $reservation->getId();
        $this->sejourId = $reservation->getSejour()->getId();
        $this->motif = $motif;
        $this->wasConfirmed = $reservation->isConfirmee();
        $this->occurredOn = new \DateTimeImmutable();
    }

    public function getReservationId(): Uuid
    {
        return $this->reservationId;
    }

    public function getSejourId(): Uuid
    {
        return $this->sejourId;
    }

    public function getMotif(): string
    {
        return $this->motif;
    }

    public function wasConfirmed(): bool
    {
        return $this->wasConfirmed;
    }

    public function getOccurredOn(): \DateTimeImmutable
    {
        return $this->occurredOn;
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'event_type' => 'reservation.cancelled',
            'reservation_id' => $this->reservationId->toRfc4122(),
            'sejour_id' => $this->sejourId->toRfc4122(),
            'motif' => $this->motif,
            'was_confirmed' => $this->wasConfirmed,
            'occurred_on' => $this->occurredOn->format(\DateTimeInterface::ATOM),
        ];
    }
}
```

---

### 4. ParticipantAdded

```php
<?php

declare(strict_types=1);

namespace App\Domain\Event;

use App\Domain\Entity\Reservation;
use App\Domain\Entity\Participant;
use Symfony\Component\Uid\Uuid;

/**
 * Domain Event: ParticipantAdded
 *
 * Triggered when: A participant is added to a booking
 *
 * Scope: Represents the addition of a participant (impacts the price)
 *
 * Potential subscribers:
 * - PriceRecalculationSubscriber: Recalculates the total price
 * - ParticipantDataValidator: Validates the GDPR data
 */
final readonly class ParticipantAdded
{
    private Uuid $reservationId;
    private Uuid $participantId;
    private string $participantNom;
    private string $participantPrenom;
    private int $numeroOrdre;
    private \DateTimeImmutable $occurredOn;

    public function __construct(Reservation $reservation, Participant $participant)
    {
        $this->reservationId = $reservation->getId();
        $this->participantId = $participant->getId();
        $this->participantNom = $participant->getNom();
        $this->participantPrenom = $participant->getPrenom();
        $this->numeroOrdre = $participant->getNumeroOrdre();
        $this->occurredOn = new \DateTimeImmutable();
    }

    public function getReservationId(): Uuid
    {
        return $this->reservationId;
    }

    public function getParticipantId(): Uuid
    {
        return $this->participantId;
    }

    public function getParticipantNom(): string
    {
        return $this->participantNom;
    }

    public function getParticipantPrenom(): string
    {
        return $this->participantPrenom;
    }

    public function getNumeroOrdre(): int
    {
        return $this->numeroOrdre;
    }

    public function getOccurredOn(): \DateTimeImmutable
    {
        return $this->occurredOn;
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'event_type' => 'participant.added',
            'reservation_id' => $this->reservationId->toRfc4122(),
            'participant_id' => $this->participantId->toRfc4122(),
            'participant_nom' => $this->participantNom,
            'participant_prenom' => $this->participantPrenom,
            'numero_ordre' => $this->numeroOrdre,
            'occurred_on' => $this->occurredOn->format(\DateTimeInterface::ATOM),
        ];
    }
}
```

---

## Publishing Events (Event Dispatcher)

### Symfony Configuration

```yaml
# config/services.yaml
services:
    # Event subscribers auto-tagging
    App\Application\EventSubscriber\:
        resource: '../src/Application/EventSubscriber'
        tags: ['kernel.event_subscriber']

    # Event dispatcher
    Symfony\Contracts\EventDispatcher\EventDispatcherInterface: '@event_dispatcher'
```

### Dispatcher in a Service

```php
<?php

namespace App\Application\Service;

use App\Domain\Entity\Reservation;
use App\Domain\Repository\ReservationRepositoryInterface;
use Symfony\Contracts\EventDispatcher\EventDispatcherInterface;
use Doctrine\ORM\EntityManagerInterface;

final readonly class ReservationService
{
    public function __construct(
        private ReservationRepositoryInterface $reservationRepository,
        private EntityManagerInterface $entityManager,
        private EventDispatcherInterface $eventDispatcher,
    ) {
    }

    public function createReservation(array $data): Reservation
    {
        $reservation = new Reservation(...);

        // Save
        $this->reservationRepository->save($reservation, true);

        // Publish the domain events
        foreach ($reservation->pullDomainEvents() as $event) {
            $this->eventDispatcher->dispatch($event);
        }

        return $reservation;
    }
}
```

### Alternative: Doctrine Event Listener

```php
<?php

namespace App\Infrastructure\EventListener;

use App\Domain\Entity\Reservation;
use Doctrine\Bundle\DoctrineBundle\Attribute\AsEntityListener;
use Doctrine\ORM\Event\PostPersistEventArgs;
use Doctrine\ORM\Events;
use Symfony\Contracts\EventDispatcher\EventDispatcherInterface;

/**
 * Doctrine listener: Automatically publishes domain events after persist
 */
#[AsEntityListener(event: Events::postPersist, entity: Reservation::class)]
final readonly class ReservationDomainEventPublisher
{
    public function __construct(
        private EventDispatcherInterface $eventDispatcher
    ) {
    }

    public function postPersist(Reservation $reservation, PostPersistEventArgs $event): void
    {
        // Publish all domain events
        foreach ($reservation->pullDomainEvents() as $domainEvent) {
            $this->eventDispatcher->dispatch($domainEvent);
        }
    }
}
```

---

## Domain Event Tests

```php
<?php

namespace App\Tests\Unit\Domain\Event;

use PHPUnit\Framework\Attributes\Test;
use App\Domain\Entity\Reservation;
use App\Domain\Entity\Sejour;
use App\Domain\Event\ReservationCreated;
use PHPUnit\Framework\TestCase;

class ReservationCreatedTest extends TestCase
{
    #[Test]
    public function it_creates_event_from_reservation(): void
    {
        // ARRANGE
        $sejour = new Sejour();
        $reservation = new Reservation($sejour, 'client@example.com', '0612345678');

        // ACT
        $event = new ReservationCreated($reservation);

        // ASSERT
        $this->assertEquals($reservation->getId(), $event->getReservationId());
        $this->assertEquals($sejour->getId(), $event->getSejourId());
        $this->assertEquals('client@example.com', $event->getEmailContact());
        $this->assertInstanceOf(\DateTimeImmutable::class, $event->getOccurredOn());
    }

    #[Test]
    public function it_serializes_to_array(): void
    {
        // ARRANGE
        $sejour = new Sejour();
        $reservation = new Reservation($sejour, 'client@example.com', '0612345678');
        $event = new ReservationCreated($reservation);

        // ACT
        $array = $event->toArray();

        // ASSERT
        $this->assertArrayHasKey('event_type', $array);
        $this->assertEquals('reservation.created', $array['event_type']);
        $this->assertArrayHasKey('reservation_id', $array);
        $this->assertArrayHasKey('occurred_on', $array);
    }
}
```

```php
<?php

namespace App\Tests\Integration\EventSubscriber;

use PHPUnit\Framework\Attributes\Test;
use App\Domain\Entity\Reservation;
use App\Domain\Event\ReservationCreated;
use App\Application\EventSubscriber\ReservationNotificationSubscriber;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

class ReservationNotificationSubscriberTest extends KernelTestCase
{
    #[Test]
    public function it_sends_email_on_reservation_created(): void
    {
        // ARRANGE
        self::bootKernel();
        $container = self::getContainer();

        $reservation = $this->createReservation();
        $event = new ReservationCreated($reservation);

        // ACT
        $container->get('event_dispatcher')->dispatch($event);

        // ASSERT
        $this->assertEmailCount(1);
        $this->assertEmailAddressContains(
            $this->getMailerMessage(0),
            'to',
            'client@example.com'
        );
    }
}
```

---

## Domain Event Checklist

- [ ] `final readonly` class
- [ ] Named in the past tense (ReservationCreated, not CreateReservation)
- [ ] `occurredOn` property (timestamp)
- [ ] References the aggregate ID (Uuid)
- [ ] Constructor takes the complete entity
- [ ] `toArray()` method for serialization
- [ ] No business logic (data only)
- [ ] Context and potential subscribers documented
- [ ] Unit tests (creation, serialization)
- [ ] Integration tests (subscribers)
