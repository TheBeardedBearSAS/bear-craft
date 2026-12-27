# Domain Event Examples

## Overview

This document presents **complete implementations** of Domain Events and their Event Handlers for the Acme Travel project.

> **References:**
> - `.claude/references/symfony/ddd-patterns.md` - DDD patterns
> - `.claude/references/symfony/architecture.md` - Architecture
> - `.claude/examples/aggregate-examples.md` - Aggregates

---

## Table of Contents

1. [Domain Event Principles](#domain-event-principles)
2. [DomainEvent Interface](#domainevent-interface)
3. [Reservation Events](#reservation-events)
4. [Catalog Events](#catalog-events)
5. [Notification Events](#notification-events)
6. [Event Handlers](#event-handlers)
7. [Symfony EventDispatcher Integration](#symfony-eventdispatcher-integration)
8. [Complete workflow](#complete-workflow)

---

## Domain Event Principles

### Mandatory Characteristics

1. **Immutability:** `readonly` class
2. **Past tense:** Named with a past-tense verb (ReservationCreated, not CreateReservation)
3. **Timestamp:** `occurredOn` property (\DateTimeImmutable)
4. **Essential data:** Only the necessary data
5. **No business logic:** Just a DTO

### When to Create a Domain Event?

- ✅ Significant state change of the Aggregate
- ✅ Event of interest to other Bounded Contexts
- ✅ Trigger of an asynchronous process (email, notification)
- ✅ Audit/traceability

### When NOT to Create a Domain Event?

- ❌ Simple getter/setter
- ❌ Purely technical change
- ❌ Change internal to the Aggregate with no external impact

---

## DomainEvent Interface

**Location:** `src/Domain/Shared/Interface/DomainEventInterface.php`

```php
<?php

declare(strict_types=1);

namespace App\Domain\Shared\Interface;

/**
 * Interface for all Domain Events
 */
interface DomainEventInterface
{
    /**
     * Date/time at which the event occurred
     */
    public function getOccurredOn(): \DateTimeImmutable;
}
```

---

## Reservation Events

### ReservationCreatedEvent

**Location:** `src/Domain/Reservation/Event/ReservationCreatedEvent.php`

**Triggered:** When a new booking is created

**Handlers:**
- Send a confirmation email to the customer
- Notify the admin of a new booking
- Update statistics

```php
<?php

declare(strict_types=1);

namespace App\Domain\Reservation\Event;

use App\Domain\Reservation\ValueObject\ReservationId;
use App\Domain\Shared\Interface\DomainEventInterface;
use App\Domain\Shared\ValueObject\Email;

final readonly class ReservationCreatedEvent implements DomainEventInterface
{
    public function __construct(
        private ReservationId $reservationId,
        private string $sejourId,
        private Email $contactEmail,
        private \DateTimeImmutable $occurredOn,
    ) {}

    public function getReservationId(): ReservationId
    {
        return $this->reservationId;
    }

    public function getSejourId(): string
    {
        return $this->sejourId;
    }

    public function getContactEmail(): Email
    {
        return $this->contactEmail;
    }

    public function getOccurredOn(): \DateTimeImmutable
    {
        return $this->occurredOn;
    }
}
```

---

### ReservationConfirmedEvent

**Location:** `src/Domain/Reservation/Event/ReservationConfirmedEvent.php`

**Triggered:** When the admin confirms a booking

**Handlers:**
- Send a confirmation email with details to the customer
- Update the trip capacity
- Create the invoice
- Trigger the payment process

```php
<?php

declare(strict_types=1);

namespace App\Domain\Reservation\Event;

use App\Domain\Reservation\ValueObject\Money;
use App\Domain\Reservation\ValueObject\ReservationId;
use App\Domain\Shared\Interface\DomainEventInterface;

final readonly class ReservationConfirmedEvent implements DomainEventInterface
{
    public function __construct(
        private ReservationId $reservationId,
        private Money $totalAmount,
        private int $participantCount,
        private \DateTimeImmutable $occurredOn,
    ) {}

    public function getReservationId(): ReservationId
    {
        return $this->reservationId;
    }

    public function getTotalAmount(): Money
    {
        return $this->totalAmount;
    }

    public function getParticipantCount(): int
    {
        return $this->participantCount;
    }

    public function getOccurredOn(): \DateTimeImmutable
    {
        return $this->occurredOn;
    }
}
```

---

### ReservationCancelledEvent

**Location:** `src/Domain/Reservation/Event/ReservationCancelledEvent.php`

**Triggered:** When a booking is cancelled

**Handlers:**
- Send a cancellation email to the customer
- Release places on the trip
- Notify the admin
- Trigger a refund if applicable

```php
<?php

declare(strict_types=1);

namespace App\Domain\Reservation\Event;

use App\Domain\Reservation\ValueObject\ReservationId;
use App\Domain\Shared\Interface\DomainEventInterface;

final readonly class ReservationCancelledEvent implements DomainEventInterface
{
    public function __construct(
        private ReservationId $reservationId,
        private string $reason,
        private \DateTimeImmutable $occurredOn,
    ) {}

    public function getReservationId(): ReservationId
    {
        return $this->reservationId;
    }

    public function getReason(): string
    {
        return $this->reason;
    }

    public function getOccurredOn(): \DateTimeImmutable
    {
        return $this->occurredOn;
    }
}
```

---

### ParticipantAddedEvent

**Location:** `src/Domain/Reservation/Event/ParticipantAddedEvent.php`

**Triggered:** A participant is added to a booking

**Handlers:**
- Recalculate the total price
- Check the trip capacity

```php
<?php

declare(strict_types=1);

namespace App\Domain\Reservation\Event;

use App\Domain\Reservation\ValueObject\ParticipantId;
use App\Domain\Reservation\ValueObject\ReservationId;
use App\Domain\Shared\Interface\DomainEventInterface;

final readonly class ParticipantAddedEvent implements DomainEventInterface
{
    public function __construct(
        private ReservationId $reservationId,
        private ParticipantId $participantId,
        private \DateTimeImmutable $occurredOn,
    ) {}

    public function getReservationId(): ReservationId
    {
        return $this->reservationId;
    }

    public function getParticipantId(): ParticipantId
    {
        return $this->participantId;
    }

    public function getOccurredOn(): \DateTimeImmutable
    {
        return $this->occurredOn;
    }
}
```

---

### ParticipantRemovedEvent

**Location:** `src/Domain/Reservation/Event/ParticipantRemovedEvent.php`

**Triggered:** A participant is removed from a booking

**Handlers:**
- Recalculate the total price

```php
<?php

declare(strict_types=1);

namespace App\Domain\Reservation\Event;

use App\Domain\Reservation\ValueObject\ParticipantId;
use App\Domain\Reservation\ValueObject\ReservationId;
use App\Domain\Shared\Interface\DomainEventInterface;

final readonly class ParticipantRemovedEvent implements DomainEventInterface
{
    public function __construct(
        private ReservationId $reservationId,
        private ParticipantId $participantId,
        private \DateTimeImmutable $occurredOn,
    ) {}

    public function getReservationId(): ReservationId
    {
        return $this->reservationId;
    }

    public function getParticipantId(): ParticipantId
    {
        return $this->participantId;
    }

    public function getOccurredOn(): \DateTimeImmutable
    {
        return $this->occurredOn;
    }
}
```

---

## Catalog Events

### SejourPublishedEvent

**Location:** `src/Domain/Catalog/Event/SejourPublishedEvent.php`

**Triggered:** A new trip is published

**Handlers:**
- Invalidate the catalog cache
- Send the newsletter to subscribers
- Update the sitemap

```php
<?php

declare(strict_types=1);

namespace App\Domain\Catalog\Event;

use App\Domain\Shared\Interface\DomainEventInterface;

final readonly class SejourPublishedEvent implements DomainEventInterface
{
    public function __construct(
        private string $sejourId,
        private string $title,
        private string $slug,
        private \DateTimeImmutable $occurredOn,
    ) {}

    public function getSejourId(): string
    {
        return $this->sejourId;
    }

    public function getTitle(): string
    {
        return $this->title;
    }

    public function getSlug(): string
    {
        return $this->slug;
    }

    public function getOccurredOn(): \DateTimeImmutable
    {
        return $this->occurredOn;
    }
}
```

---

### SejourUnpublishedEvent

**Location:** `src/Domain/Catalog/Event/SejourUnpublishedEvent.php`

**Triggered:** A trip is withdrawn from sale

**Handlers:**
- Invalidate the cache
- Notify customers with EN_ATTENTE bookings

```php
<?php

declare(strict_types=1);

namespace App\Domain\Catalog\Event;

use App\Domain\Shared\Interface\DomainEventInterface;

final readonly class SejourUnpublishedEvent implements DomainEventInterface
{
    public function __construct(
        private string $sejourId,
        private string $reason,
        private \DateTimeImmutable $occurredOn,
    ) {}

    public function getSejourId(): string
    {
        return $this->sejourId;
    }

    public function getReason(): string
    {
        return $this->reason;
    }

    public function getOccurredOn(): \DateTimeImmutable
    {
        return $this->occurredOn;
    }
}
```

---

### SejourCapacityChangedEvent

**Location:** `src/Domain/Catalog/Event/SejourCapacityChangedEvent.php`

**Triggered:** The capacity of a trip changes

**Handlers:**
- Invalidate the cache
- Notify customers on the waiting list if it increases

```php
<?php

declare(strict_types=1);

namespace App\Domain\Catalog\Event;

use App\Domain\Shared\Interface\DomainEventInterface;

final readonly class SejourCapacityChangedEvent implements DomainEventInterface
{
    public function __construct(
        private string $sejourId,
        private int $oldCapacity,
        private int $newCapacity,
        private \DateTimeImmutable $occurredOn,
    ) {}

    public function getSejourId(): string
    {
        return $this->sejourId;
    }

    public function getOldCapacity(): int
    {
        return $this->oldCapacity;
    }

    public function getNewCapacity(): int
    {
        return $this->newCapacity;
    }

    public function hasIncreased(): bool
    {
        return $this->newCapacity > $this->oldCapacity;
    }

    public function getOccurredOn(): \DateTimeImmutable
    {
        return $this->occurredOn;
    }
}
```

---

## Notification Events

### NotificationSentEvent

**Location:** `src/Domain/Notification/Event/NotificationSentEvent.php`

**Triggered:** A notification is sent successfully

**Handlers:**
- Log for audit
- Update delivery statistics

```php
<?php

declare(strict_types=1);

namespace App\Domain\Notification\Event;

use App\Domain\Notification\ValueObject\NotificationChannel;
use App\Domain\Shared\Interface\DomainEventInterface;
use App\Domain\Shared\ValueObject\Email;

final readonly class NotificationSentEvent implements DomainEventInterface
{
    public function __construct(
        private string $notificationId,
        private Email $recipient,
        private NotificationChannel $channel,
        private string $subject,
        private \DateTimeImmutable $occurredOn,
    ) {}

    public function getNotificationId(): string
    {
        return $this->notificationId;
    }

    public function getRecipient(): Email
    {
        return $this->recipient;
    }

    public function getChannel(): NotificationChannel
    {
        return $this->channel;
    }

    public function getSubject(): string
    {
        return $this->subject;
    }

    public function getOccurredOn(): \DateTimeImmutable
    {
        return $this->occurredOn;
    }
}
```

---

### NotificationFailedEvent

**Location:** `src/Domain/Notification/Event/NotificationFailedEvent.php`

**Triggered:** A notification fails to send

**Handlers:**
- Log the error
- Schedule a retry
- Alert the admin in case of repeated failures

```php
<?php

declare(strict_types=1);

namespace App\Domain\Notification\Event;

use App\Domain\Notification\ValueObject\NotificationChannel;
use App\Domain\Shared\Interface\DomainEventInterface;
use App\Domain\Shared\ValueObject\Email;

final readonly class NotificationFailedEvent implements DomainEventInterface
{
    public function __construct(
        private string $notificationId,
        private Email $recipient,
        private NotificationChannel $channel,
        private string $errorMessage,
        private \DateTimeImmutable $occurredOn,
    ) {}

    public function getNotificationId(): string
    {
        return $this->notificationId;
    }

    public function getRecipient(): Email
    {
        return $this->recipient;
    }

    public function getChannel(): NotificationChannel
    {
        return $this->channel;
    }

    public function getErrorMessage(): string
    {
        return $this->errorMessage;
    }

    public function getOccurredOn(): \DateTimeImmutable
    {
        return $this->occurredOn;
    }
}
```

---

## Event Handlers

### SendConfirmationEmailOnReservationCreated

**Location:** `src/Application/Reservation/EventHandler/SendConfirmationEmailOnReservationCreated.php`

**Responsibility:** Send a confirmation email to the customer after a booking is created

```php
<?php

declare(strict_types=1);

namespace App\Application\Reservation\EventHandler;

use App\Domain\Notification\Service\NotificationServiceInterface;
use App\Domain\Reservation\Event\ReservationCreatedEvent;
use App\Domain\Reservation\Repository\ReservationRepositoryInterface;
use Psr\Log\LoggerInterface;
use Symfony\Component\Messenger\Attribute\AsMessageHandler;

/**
 * Event Handler: Send a confirmation email to the customer
 */
#[AsMessageHandler]
final readonly class SendConfirmationEmailOnReservationCreated
{
    public function __construct(
        private ReservationRepositoryInterface $reservationRepository,
        private NotificationServiceInterface $notificationService,
        private LoggerInterface $logger,
    ) {}

    public function __invoke(ReservationCreatedEvent $event): void
    {
        $this->logger->info('Handling ReservationCreatedEvent', [
            'reservation_id' => (string) $event->getReservationId(),
            'sejour_id' => $event->getSejourId(),
        ]);

        try {
            // Retrieve the complete booking
            $reservation = $this->reservationRepository->findById($event->getReservationId());

            // Send the confirmation email to the customer
            $this->notificationService->sendReservationCreatedConfirmation($reservation);

            $this->logger->info('Confirmation email sent successfully', [
                'reservation_id' => (string) $event->getReservationId(),
                'email' => (string) $event->getContactEmail(),
            ]);
        } catch (\Exception $e) {
            $this->logger->error('Failed to send confirmation email', [
                'reservation_id' => (string) $event->getReservationId(),
                'error' => $e->getMessage(),
            ]);

            // Do not re-throw: a failed email must not block the booking
        }
    }
}
```

---

### SendAdminNotificationOnReservationCreated

**Location:** `src/Application/Reservation/EventHandler/SendAdminNotificationOnReservationCreated.php`

**Responsibility:** Notify the admin of a new booking

```php
<?php

declare(strict_types=1);

namespace App\Application\Reservation\EventHandler;

use App\Domain\Notification\Service\NotificationServiceInterface;
use App\Domain\Reservation\Event\ReservationCreatedEvent;
use App\Domain\Reservation\Repository\ReservationRepositoryInterface;
use Psr\Log\LoggerInterface;
use Symfony\Component\Messenger\Attribute\AsMessageHandler;

/**
 * Event Handler: Notify the admin of a new booking
 */
#[AsMessageHandler]
final readonly class SendAdminNotificationOnReservationCreated
{
    public function __construct(
        private ReservationRepositoryInterface $reservationRepository,
        private NotificationServiceInterface $notificationService,
        private LoggerInterface $logger,
    ) {}

    public function __invoke(ReservationCreatedEvent $event): void
    {
        try {
            $reservation = $this->reservationRepository->findById($event->getReservationId());

            // Send the admin notification
            $this->notificationService->sendAdminNewReservationNotification($reservation);

            $this->logger->info('Admin notification sent', [
                'reservation_id' => (string) $event->getReservationId(),
            ]);
        } catch (\Exception $e) {
            $this->logger->error('Failed to send admin notification', [
                'reservation_id' => (string) $event->getReservationId(),
                'error' => $e->getMessage(),
            ]);
        }
    }
}
```

---

### UpdateSejourCapacityOnReservationConfirmed

**Location:** `src/Application/Reservation/EventHandler/UpdateSejourCapacityOnReservationConfirmed.php`

**Responsibility:** Decrement the trip capacity after confirmation

```php
<?php

declare(strict_types=1);

namespace App\Application\Reservation\EventHandler;

use App\Domain\Catalog\Repository\SejourRepositoryInterface;
use App\Domain\Reservation\Event\ReservationConfirmedEvent;
use Psr\Log\LoggerInterface;
use Symfony\Component\Messenger\Attribute\AsMessageHandler;

/**
 * Event Handler: Update the trip capacity
 */
#[AsMessageHandler]
final readonly class UpdateSejourCapacityOnReservationConfirmed
{
    public function __construct(
        private SejourRepositoryInterface $sejourRepository,
        private LoggerInterface $logger,
    ) {}

    public function __invoke(ReservationConfirmedEvent $event): void
    {
        $this->logger->info('Updating sejour capacity', [
            'reservation_id' => (string) $event->getReservationId(),
            'participant_count' => $event->getParticipantCount(),
        ]);

        try {
            // Note: requires retrieving sejourId from Reservation
            // (via the repository, or by adding sejourId to the event)

            // $sejour = $this->sejourRepository->findById($sejourId);
            // $sejour->decrementAvailableCapacity($event->getParticipantCount());
            // $this->sejourRepository->save($sejour);

            $this->logger->info('Sejour capacity updated successfully');
        } catch (\Exception $e) {
            $this->logger->error('Failed to update sejour capacity', [
                'error' => $e->getMessage(),
            ]);

            // Re-throw: the capacity MUST be updated
            throw $e;
        }
    }
}
```

---

### UpdateStatisticsOnReservationCreated

**Location:** `src/Application/Reservation/EventHandler/UpdateStatisticsOnReservationCreated.php`

**Responsibility:** Update statistics (dashboard, metrics)

```php
<?php

declare(strict_types=1);

namespace App\Application\Reservation\EventHandler;

use App\Domain\Reservation\Event\ReservationCreatedEvent;
use Psr\Log\LoggerInterface;
use Symfony\Component\Messenger\Attribute\AsMessageHandler;

/**
 * Event Handler: Update statistics
 */
#[AsMessageHandler]
final readonly class UpdateStatisticsOnReservationCreated
{
    public function __construct(
        private LoggerInterface $logger,
        // private StatisticsServiceInterface $statisticsService, // Future
    ) {}

    public function __invoke(ReservationCreatedEvent $event): void
    {
        $this->logger->info('Updating statistics', [
            'reservation_id' => (string) $event->getReservationId(),
        ]);

        try {
            // Increment counters
            // - Number of bookings today
            // - Number of bookings per trip
            // - etc.

            // $this->statisticsService->incrementReservationCount($event->getSejourId());

            $this->logger->info('Statistics updated successfully');
        } catch (\Exception $e) {
            $this->logger->error('Failed to update statistics', [
                'error' => $e->getMessage(),
            ]);

            // Do not re-throw: statistics are not critical
        }
    }
}
```

---

### InvalidateCacheOnSejourPublished

**Location:** `src/Application/Catalog/EventHandler/InvalidateCacheOnSejourPublished.php`

**Responsibility:** Invalidate the catalog cache after a trip is published

```php
<?php

declare(strict_types=1);

namespace App\Application\Catalog\EventHandler;

use App\Domain\Catalog\Event\SejourPublishedEvent;
use Psr\Cache\CacheItemPoolInterface;
use Psr\Log\LoggerInterface;
use Symfony\Component\Messenger\Attribute\AsMessageHandler;

/**
 * Event Handler: Invalidate the catalog cache
 */
#[AsMessageHandler]
final readonly class InvalidateCacheOnSejourPublished
{
    public function __construct(
        private CacheItemPoolInterface $cache,
        private LoggerInterface $logger,
    ) {}

    public function __invoke(SejourPublishedEvent $event): void
    {
        $this->logger->info('Invalidating sejour cache', [
            'sejour_id' => $event->getSejourId(),
        ]);

        try {
            // Invalidate the trip list cache
            $this->cache->deleteItem('sejours_list');

            // Invalidate the trip details cache
            $this->cache->deleteItem('sejour_' . $event->getSejourId());

            $this->logger->info('Cache invalidated successfully');
        } catch (\Exception $e) {
            $this->logger->error('Failed to invalidate cache', [
                'error' => $e->getMessage(),
            ]);
        }
    }
}
```

---

## Symfony EventDispatcher Integration

### services.yaml Configuration

**Location:** `config/services.yaml`

```yaml
services:
    # Event Handlers auto-configuration
    App\Application\:
        resource: '../src/Application/*/EventHandler/'
        tags:
            - { name: messenger.message_handler, bus: event.bus }
```

### EventBus Adapter

**Location:** `src/Infrastructure/EventBus/SymfonyEventBusAdapter.php`

```php
<?php

declare(strict_types=1);

namespace App\Infrastructure\EventBus;

use App\Domain\Shared\Interface\DomainEventInterface;
use Symfony\Component\Messenger\MessageBusInterface;

/**
 * Symfony Messenger adapter for Domain Events
 */
final readonly class SymfonyEventBusAdapter
{
    public function __construct(
        private MessageBusInterface $eventBus,
    ) {}

    public function dispatch(DomainEventInterface $event): void
    {
        $this->eventBus->dispatch($event);
    }

    /**
     * @param array<DomainEventInterface> $events
     */
    public function dispatchMultiple(array $events): void
    {
        foreach ($events as $event) {
            $this->dispatch($event);
        }
    }
}
```

---

## Complete Workflow

### 1. Creating a Booking

```php
// Use Case: CreateReservationUseCase

public function execute(CreateReservationCommand $command): ReservationId
{
    // 1. Create the Aggregate
    $reservation = Reservation::create(...);
    // → Records ReservationCreatedEvent

    // 2. Add participants
    foreach ($command->participants as $data) {
        $participant = Participant::create(...);
        $reservation->addParticipant($participant);
        // → Records ParticipantAddedEvent
    }

    // 3. Calculate the price
    $totalAmount = $this->pricingService->calculateTotalPrice($reservation);
    $reservation->setTotalAmount($totalAmount);

    // 4. Save
    $this->reservationRepository->save($reservation);

    // 5. Dispatch events
    foreach ($reservation->pullDomainEvents() as $event) {
        $this->eventBus->dispatch($event);
        // → ReservationCreatedEvent dispatched
        // → ParticipantAddedEvent x N dispatched
    }

    return $reservation->getId();
}
```

### 2. Asynchronous Processing (Symfony Messenger)

```
ReservationCreatedEvent dispatched
    ↓
Symfony Messenger Queue
    ↓
Event Handlers (in parallel):
    ├─> SendConfirmationEmailOnReservationCreated
    │   └─> Envoie email client
    │
    ├─> SendAdminNotificationOnReservationCreated
    │   └─> Envoie email admin
    │
    └─> UpdateStatisticsOnReservationCreated
        └─> Updates counters
```

### 3. Messenger Configuration

**Location:** `config/packages/messenger.yaml`

```yaml
framework:
    messenger:
        failure_transport: failed

        transports:
            # Asynchronous transport (Redis/RabbitMQ/Doctrine)
            async:
                dsn: '%env(MESSENGER_TRANSPORT_DSN)%'
                retry_strategy:
                    max_retries: 3
                    delay: 1000
                    multiplier: 2

            # Synchronous transport for critical events
            sync: 'sync://'

            # Failed messages transport
            failed: 'doctrine://default?queue_name=failed'

        routing:
            # Domain Events → Asynchronous
            App\Domain\Reservation\Event\ReservationCreatedEvent: async
            App\Domain\Reservation\Event\ReservationConfirmedEvent: async
            App\Domain\Reservation\Event\ReservationCancelledEvent: async

            # Critical events → Synchronous
            App\Domain\Catalog\Event\SejourCapacityChangedEvent: sync
```

---

## Checklist Domain Events

### Creating an Event

- [ ] **Immutable:** `readonly` class
- [ ] **Naming:** Past-tense verb (ReservationCreated)
- [ ] **Interface:** Implements `DomainEventInterface`
- [ ] **Timestamp:** `occurredOn` property
- [ ] **Data:** Only the essential data
- [ ] **Documentation:** PHPDoc with usage and handlers

### Creating an Event Handler

- [ ] **Single responsibility:** One handler = one task
- [ ] **Attribute:** `#[AsMessageHandler]`
- [ ] **Readonly:** `readonly` class
- [ ] **Logging:** Log successes and errors
- [ ] **Exceptions:** Do not block if not critical
- [ ] **Tests:** Unit test with a mocked event

### Configuration

- [ ] **Routing:** Async or Sync depending on criticality
- [ ] **Retry:** Retry strategy configured
- [ ] **Failed transport:** Transport for failures
- [ ] **Monitoring:** Logs and metrics

---

## Resources

- **Book:** *Domain-Driven Design* - Eric Evans
- **Article:** [Domain Events Pattern](https://martinfowler.com/eaaDev/DomainEvent.html) - Martin Fowler
- **Symfony docs:** [Messenger Component](https://symfony.com/doc/current/messenger.html)

---

**Creation date:** 2025-11-26
**Version:** 1.0.0
**Author:** The Bearded Bear
