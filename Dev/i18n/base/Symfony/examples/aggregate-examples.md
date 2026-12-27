# Aggregate Examples

## Overview

This document presents a **complete implementation** of the `Reservation` Aggregate with its child entity `Participant` for the Acme Travel project.

> **References:**
> - `.claude/references/symfony/ddd-patterns.md` - DDD patterns
> - `.claude/references/symfony/architecture.md` - Architecture
> - `.claude/examples/value-object-examples.md` - Value Objects used

---

## Table of Contents

1. [Aggregate Principles](#aggregate-principles)
2. [Reservation (Aggregate Root)](#reservation-aggregate-root)
3. [Participant (Entity)](#participant-entity)
4. [Business invariants](#business-invariants)
5. [Domain Events](#domain-events)
6. [Factory](#factory)
7. [Repository Interface](#repository-interface)

---

## Aggregate Principles

### Fundamental Rules

1. **Aggregate Root:** Single entry point for modifications
2. **Transactional consistency:** One Aggregate = One transaction
3. **Invariants:** Business rules that always hold
4. **Domain Events:** Recorded in the Aggregate Root
5. **Size limit:** Avoid Aggregates that are too large (10-15 entities max)

### Reservation Aggregate

**Responsibilities:**
- Manage the list of participants
- Validate business rules (max participants, status, etc.)
- Calculate the total amount
- Record Domain Events

**Invariants:**
- At least 1 participant
- At most 10 participants
- Valid status (EN_ATTENTE → CONFIRMEE → TERMINEE or ANNULEE)
- Confirmed booking = participants cannot be modified
- Positive amount

---

## Reservation (Aggregate Root)

**Location:** `src/Domain/Reservation/Entity/Reservation.php`

```php
<?php

declare(strict_types=1);

namespace App\Domain\Reservation\Entity;

use App\Domain\Reservation\Event\ParticipantAddedEvent;
use App\Domain\Reservation\Event\ParticipantRemovedEvent;
use App\Domain\Reservation\Event\ReservationCancelledEvent;
use App\Domain\Reservation\Event\ReservationConfirmedEvent;
use App\Domain\Reservation\Event\ReservationCreatedEvent;
use App\Domain\Reservation\Exception\InvalidReservationException;
use App\Domain\Reservation\Exception\MaxParticipantsExceededException;
use App\Domain\Reservation\Exception\ParticipantNotFoundException;
use App\Domain\Reservation\ValueObject\Money;
use App\Domain\Reservation\ValueObject\ParticipantId;
use App\Domain\Reservation\ValueObject\ReservationId;
use App\Domain\Reservation\ValueObject\ReservationStatus;
use App\Domain\Shared\Interface\AggregateRootInterface;
use App\Domain\Shared\Interface\DomainEventInterface;
use App\Domain\Shared\ValueObject\Email;
use App\Domain\Shared\ValueObject\PhoneNumber;

/**
 * Reservation Aggregate Root
 *
 * Responsibilities:
 * - Manage participants (add/remove)
 * - Maintain the business invariants
 * - Record Domain Events
 * - Calculate the total amount
 */
final class Reservation implements AggregateRootInterface
{
    private const MAX_PARTICIPANTS = 10;

    private ReservationId $id;
    private string $sejourId; // Reference to the Catalog BC (no Sejour object here)
    private Email $contactEmail;
    private PhoneNumber $contactPhone;
    private string $contactName;
    private ReservationStatus $status;
    private Money $totalAmount;
    private bool $rgpdAccepted;
    private bool $newsletterAccepted;
    private ?string $comments;
    private \DateTimeImmutable $requestedAt;
    private \DateTimeImmutable $createdAt;
    private \DateTimeImmutable $updatedAt;

    /** @var array<Participant> */
    private array $participants = [];

    /** @var array<DomainEventInterface> */
    private array $domainEvents = [];

    /**
     * Private constructor: use the factory methods
     */
    private function __construct(
        ReservationId $id,
        string $sejourId,
        Email $contactEmail,
        PhoneNumber $contactPhone,
        string $contactName,
        bool $rgpdAccepted
    ) {
        $this->id = $id;
        $this->sejourId = $sejourId;
        $this->contactEmail = $contactEmail;
        $this->contactPhone = $contactPhone;
        $this->contactName = $contactName;
        $this->status = ReservationStatus::EN_ATTENTE;
        $this->totalAmount = Money::zero();
        $this->rgpdAccepted = $rgpdAccepted;
        $this->newsletterAccepted = false;
        $this->comments = null;
        $this->requestedAt = new \DateTimeImmutable();
        $this->createdAt = new \DateTimeImmutable();
        $this->updatedAt = new \DateTimeImmutable();
    }

    /**
     * Factory method: create a new booking
     */
    public static function create(
        ReservationId $id,
        string $sejourId,
        Email $contactEmail,
        PhoneNumber $contactPhone,
        string $contactName,
        bool $rgpdAccepted
    ): self {
        if (!$rgpdAccepted) {
            throw new InvalidReservationException('RGPD consent is required');
        }

        $reservation = new self(
            $id,
            $sejourId,
            $contactEmail,
            $contactPhone,
            $contactName,
            $rgpdAccepted
        );

        // Records a domain event
        $reservation->recordEvent(new ReservationCreatedEvent(
            $id,
            $sejourId,
            $contactEmail,
            new \DateTimeImmutable()
        ));

        return $reservation;
    }

    /**
     * Add a participant to the booking
     *
     * @throws MaxParticipantsExceededException
     * @throws InvalidReservationException
     */
    public function addParticipant(Participant $participant): void
    {
        // ✅ INVARIANT: At most 10 participants
        if (count($this->participants) >= self::MAX_PARTICIPANTS) {
            throw new MaxParticipantsExceededException(
                sprintf('Cannot add more than %d participants', self::MAX_PARTICIPANTS)
            );
        }

        // ✅ INVARIANT: Cannot modify a confirmed booking
        if ($this->status->isConfirmed() || $this->status->isCompleted()) {
            throw new InvalidReservationException(
                'Cannot add participant to confirmed or completed reservation'
            );
        }

        // ✅ INVARIANT: Cannot add if cancelled
        if ($this->status->isCancelled()) {
            throw new InvalidReservationException(
                'Cannot add participant to cancelled reservation'
            );
        }

        // Assign the participant to this booking
        $participant->assignToReservation($this);

        // Add to the collection
        $this->participants[] = $participant;

        // Update the timestamp
        $this->updatedAt = new \DateTimeImmutable();

        // Record the event
        $this->recordEvent(new ParticipantAddedEvent(
            $this->id,
            $participant->getId(),
            new \DateTimeImmutable()
        ));
    }

    /**
     * Remove a participant from the booking
     *
     * @throws ParticipantNotFoundException
     * @throws InvalidReservationException
     */
    public function removeParticipant(ParticipantId $participantId): void
    {
        // ✅ INVARIANT: Cannot modify a confirmed booking
        if ($this->status->isConfirmed() || $this->status->isCompleted()) {
            throw new InvalidReservationException(
                'Cannot remove participant from confirmed or completed reservation'
            );
        }

        // Find the participant
        $found = false;
        foreach ($this->participants as $key => $participant) {
            if ($participant->getId()->equals($participantId)) {
                unset($this->participants[$key]);
                $found = true;
                break;
            }
        }

        if (!$found) {
            throw ParticipantNotFoundException::withId($participantId);
        }

        // Reindex the array
        $this->participants = array_values($this->participants);

        // Update the timestamp
        $this->updatedAt = new \DateTimeImmutable();

        // Record the event
        $this->recordEvent(new ParticipantRemovedEvent(
            $this->id,
            $participantId,
            new \DateTimeImmutable()
        ));
    }

    /**
     * Confirm the booking
     *
     * @throws InvalidReservationException
     */
    public function confirm(): void
    {
        // ✅ INVARIANT: Only if EN_ATTENTE
        if (!$this->status->canBeConfirmed()) {
            throw new InvalidReservationException(
                sprintf('Cannot confirm reservation with status: %s', $this->status->value)
            );
        }

        // ✅ INVARIANT: At least 1 participant
        if (count($this->participants) === 0) {
            throw new InvalidReservationException('At least one participant is required');
        }

        // ✅ INVARIANT: Positive amount
        if (!$this->totalAmount->isPositive()) {
            throw new InvalidReservationException('Total amount must be positive');
        }

        // Change the status
        $this->status = ReservationStatus::CONFIRMEE;
        $this->updatedAt = new \DateTimeImmutable();

        // Record the event
        $this->recordEvent(new ReservationConfirmedEvent(
            $this->id,
            $this->totalAmount,
            count($this->participants),
            new \DateTimeImmutable()
        ));
    }

    /**
     * Cancel the booking
     *
     * @throws InvalidReservationException
     */
    public function cancel(string $reason): void
    {
        // ✅ INVARIANT: Only if EN_ATTENTE or CONFIRMEE
        if (!$this->status->canBeCancelled()) {
            throw new InvalidReservationException(
                sprintf('Cannot cancel reservation with status: %s', $this->status->value)
            );
        }

        if (empty($reason)) {
            throw new InvalidReservationException('Cancellation reason is required');
        }

        // Change the status
        $this->status = ReservationStatus::ANNULEE;
        $this->updatedAt = new \DateTimeImmutable();

        // Record the event
        $this->recordEvent(new ReservationCancelledEvent(
            $this->id,
            $reason,
            new \DateTimeImmutable()
        ));
    }

    /**
     * Mark as completed (after the trip)
     *
     * @throws InvalidReservationException
     */
    public function complete(): void
    {
        if (!$this->status->isConfirmed()) {
            throw new InvalidReservationException(
                'Only confirmed reservations can be completed'
            );
        }

        $this->status = ReservationStatus::TERMINEE;
        $this->updatedAt = new \DateTimeImmutable();
    }

    /**
     * Set the total amount (calculated by ReservationPricingService)
     */
    public function setTotalAmount(Money $amount): void
    {
        if (!$amount->isPositive() && !$amount->isZero()) {
            throw new InvalidReservationException('Total amount must be positive or zero');
        }

        $this->totalAmount = $amount;
        $this->updatedAt = new \DateTimeImmutable();
    }

    /**
     * Set the newsletter preferences
     */
    public function setNewsletterAccepted(bool $accepted): void
    {
        $this->newsletterAccepted = $accepted;
        $this->updatedAt = new \DateTimeImmutable();
    }

    /**
     * Add comments
     */
    public function setComments(?string $comments): void
    {
        $this->comments = $comments;
        $this->updatedAt = new \DateTimeImmutable();
    }

    /**
     * Check whether the booking is valid
     */
    public function isValid(): bool
    {
        return count($this->participants) > 0
            && $this->totalAmount->isPositive()
            && $this->rgpdAccepted;
    }

    // ========================================
    // Domain Events Management
    // ========================================

    private function recordEvent(DomainEventInterface $event): void
    {
        $this->domainEvents[] = $event;
    }

    /**
     * Retrieves and clears the domain events (for dispatch)
     *
     * @return array<DomainEventInterface>
     */
    public function pullDomainEvents(): array
    {
        $events = $this->domainEvents;
        $this->domainEvents = [];

        return $events;
    }

    // ========================================
    // Getters
    // ========================================

    public function getId(): ReservationId
    {
        return $this->id;
    }

    public function getSejourId(): string
    {
        return $this->sejourId;
    }

    public function getContactEmail(): Email
    {
        return $this->contactEmail;
    }

    public function getContactPhone(): PhoneNumber
    {
        return $this->contactPhone;
    }

    public function getContactName(): string
    {
        return $this->contactName;
    }

    public function getStatus(): ReservationStatus
    {
        return $this->status;
    }

    public function getTotalAmount(): Money
    {
        return $this->totalAmount;
    }

    public function isRgpdAccepted(): bool
    {
        return $this->rgpdAccepted;
    }

    public function isNewsletterAccepted(): bool
    {
        return $this->newsletterAccepted;
    }

    public function getComments(): ?string
    {
        return $this->comments;
    }

    public function getRequestedAt(): \DateTimeImmutable
    {
        return $this->requestedAt;
    }

    public function getCreatedAt(): \DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function getUpdatedAt(): \DateTimeImmutable
    {
        return $this->updatedAt;
    }

    /**
     * @return array<Participant>
     */
    public function getParticipants(): array
    {
        return $this->participants;
    }

    public function getParticipantCount(): int
    {
        return count($this->participants);
    }

    /**
     * Find a participant by ID
     */
    public function findParticipant(ParticipantId $id): ?Participant
    {
        foreach ($this->participants as $participant) {
            if ($participant->getId()->equals($id)) {
                return $participant;
            }
        }

        return null;
    }
}
```

---

## Participant (Entity)

**Location:** `src/Domain/Reservation/Entity/Participant.php`

```php
<?php

declare(strict_types=1);

namespace App\Domain\Reservation\Entity;

use App\Domain\Reservation\ValueObject\EmergencyContact;
use App\Domain\Reservation\ValueObject\Gender;
use App\Domain\Reservation\ValueObject\MedicalInfo;
use App\Domain\Reservation\ValueObject\ParticipantId;
use App\Domain\Shared\ValueObject\PersonName;

/**
 * Participant Entity (part of the Reservation Aggregate)
 *
 * Responsibilities:
 * - Store participant information
 * - Calculate the age
 * - Determine the category (baby/child/adult)
 */
final class Participant
{
    private ParticipantId $id;
    private PersonName $name;
    private \DateTimeImmutable $birthDate;
    private Gender $gender;
    private ?MedicalInfo $medicalInfo;
    private ?EmergencyContact $emergencyContact;
    private bool $photoAuthorization;
    private bool $exitAuthorization;
    private \DateTimeImmutable $createdAt;
    private \DateTimeImmutable $updatedAt;

    /** @var Reservation|null Reference to the Aggregate Root */
    private ?Reservation $reservation = null;

    private function __construct(
        ParticipantId $id,
        PersonName $name,
        \DateTimeImmutable $birthDate,
        Gender $gender
    ) {
        $this->id = $id;
        $this->name = $name;
        $this->birthDate = $birthDate;
        $this->gender = $gender;
        $this->medicalInfo = null;
        $this->emergencyContact = null;
        $this->photoAuthorization = false;
        $this->exitAuthorization = false;
        $this->createdAt = new \DateTimeImmutable();
        $this->updatedAt = new \DateTimeImmutable();
    }

    /**
     * Factory method
     */
    public static function create(
        ParticipantId $id,
        PersonName $name,
        \DateTimeImmutable $birthDate,
        Gender $gender
    ): self {
        // Validation: no date in the future
        if ($birthDate > new \DateTimeImmutable()) {
            throw new \InvalidArgumentException('Birth date cannot be in the future');
        }

        // Validation: maximum age 120 years
        $age = self::calculateAge($birthDate);
        if ($age > 120) {
            throw new \InvalidArgumentException('Invalid birth date (age > 120)');
        }

        return new self($id, $name, $birthDate, $gender);
    }

    /**
     * Assign to a booking (called by Reservation::addParticipant)
     */
    public function assignToReservation(Reservation $reservation): void
    {
        $this->reservation = $reservation;
        $this->updatedAt = new \DateTimeImmutable();
    }

    /**
     * Set medical information (encrypted in Infrastructure)
     */
    public function setMedicalInfo(MedicalInfo $medicalInfo): void
    {
        $this->medicalInfo = $medicalInfo;
        $this->updatedAt = new \DateTimeImmutable();
    }

    /**
     * Set the emergency contact
     */
    public function setEmergencyContact(EmergencyContact $contact): void
    {
        $this->emergencyContact = $contact;
        $this->updatedAt = new \DateTimeImmutable();
    }

    /**
     * Set the authorizations
     */
    public function setAuthorizations(bool $photo, bool $exit): void
    {
        $this->photoAuthorization = $photo;
        $this->exitAuthorization = $exit;
        $this->updatedAt = new \DateTimeImmutable();
    }

    /**
     * Calculate the current age
     */
    public function getAge(): int
    {
        return self::calculateAge($this->birthDate);
    }

    private static function calculateAge(\DateTimeImmutable $birthDate): int
    {
        $now = new \DateTimeImmutable();
        $interval = $birthDate->diff($now);

        return (int) $interval->y;
    }

    /**
     * Is a baby (< 3 years) - Free
     */
    public function isInfant(): bool
    {
        return $this->getAge() < 3;
    }

    /**
     * Is a child (< 18 years) - 50% discount
     */
    public function isChild(): bool
    {
        return $this->getAge() < 18;
    }

    /**
     * Is an adult (>= 18 years) - Full price
     */
    public function isAdult(): bool
    {
        return $this->getAge() >= 18;
    }

    /**
     * Pricing category
     */
    public function getPricingCategory(): string
    {
        if ($this->isInfant()) {
            return 'infant';
        }

        if ($this->isChild()) {
            return 'child';
        }

        return 'adult';
    }

    // ========================================
    // Getters
    // ========================================

    public function getId(): ParticipantId
    {
        return $this->id;
    }

    public function getName(): PersonName
    {
        return $this->name;
    }

    public function getBirthDate(): \DateTimeImmutable
    {
        return $this->birthDate;
    }

    public function getGender(): Gender
    {
        return $this->gender;
    }

    public function getMedicalInfo(): ?MedicalInfo
    {
        return $this->medicalInfo;
    }

    public function getEmergencyContact(): ?EmergencyContact
    {
        return $this->emergencyContact;
    }

    public function hasPhotoAuthorization(): bool
    {
        return $this->photoAuthorization;
    }

    public function hasExitAuthorization(): bool
    {
        return $this->exitAuthorization;
    }

    public function getCreatedAt(): \DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function getUpdatedAt(): \DateTimeImmutable
    {
        return $this->updatedAt;
    }

    public function getReservation(): ?Reservation
    {
        return $this->reservation;
    }
}
```

---

## Business Invariants

### Reservation Invariants

| Invariant | Validation | Exception |
|-----------|-----------|-----------|
| **Max participants** | <= 10 | `MaxParticipantsExceededException` |
| **Min participants** | >= 1 (to confirm) | `InvalidReservationException` |
| **Valid status** | EN_ATTENTE → CONFIRMEE → TERMINEE/ANNULEE | `InvalidReservationException` |
| **Confirmed booking** | Participants cannot be modified | `InvalidReservationException` |
| **Positive amount** | > 0 (to confirm) | `InvalidReservationException` |
| **GDPR mandatory** | `true` | `InvalidReservationException` |

### State Machine

```
┌─────────────┐
│ EN_ATTENTE  │
└──────┬──────┘
       │
       │ confirm()
       ▼
┌─────────────┐
│  CONFIRMEE  │──────────┐
└──────┬──────┘          │
       │                 │ cancel()
       │ complete()      │
       ▼                 ▼
┌─────────────┐   ┌─────────────┐
│  TERMINEE   │   │   ANNULEE   │
└─────────────┘   └─────────────┘
```

---

## Domain Events

### ReservationCreatedEvent

**Location:** `src/Domain/Reservation/Event/ReservationCreatedEvent.php`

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

### ReservationConfirmedEvent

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

### ReservationCancelledEvent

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

### ParticipantAddedEvent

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

## Factory

**Location:** `src/Domain/Reservation/Factory/ReservationFactory.php`

```php
<?php

declare(strict_types=1);

namespace App\Domain\Reservation\Factory;

use App\Domain\Reservation\Entity\Participant;
use App\Domain\Reservation\Entity\Reservation;
use App\Domain\Reservation\ValueObject\Gender;
use App\Domain\Reservation\ValueObject\ParticipantId;
use App\Domain\Reservation\ValueObject\ReservationId;
use App\Domain\Shared\ValueObject\Email;
use App\Domain\Shared\ValueObject\PersonName;
use App\Domain\Shared\ValueObject\PhoneNumber;

final readonly class ReservationFactory
{
    /**
     * Create a complete booking with participants
     *
     * @param array<array{firstName: string, lastName: string, birthDate: string, gender: string}> $participantsData
     */
    public function createFromData(
        string $sejourId,
        string $contactEmail,
        string $contactPhone,
        string $contactName,
        array $participantsData,
        bool $rgpdAccepted = true
    ): Reservation {
        // Create the booking
        $reservation = Reservation::create(
            ReservationId::generate(),
            $sejourId,
            Email::fromString($contactEmail),
            PhoneNumber::fromString($contactPhone),
            $contactName,
            $rgpdAccepted
        );

        // Add the participants
        foreach ($participantsData as $data) {
            $participant = Participant::create(
                ParticipantId::generate(),
                PersonName::fromParts($data['firstName'], $data['lastName']),
                new \DateTimeImmutable($data['birthDate']),
                Gender::from($data['gender'])
            );

            $reservation->addParticipant($participant);
        }

        return $reservation;
    }
}
```

---

## Repository Interface

**Location:** `src/Domain/Reservation/Repository/ReservationRepositoryInterface.php`

```php
<?php

declare(strict_types=1);

namespace App\Domain\Reservation\Repository;

use App\Domain\Reservation\Entity\Reservation;
use App\Domain\Reservation\Exception\ReservationNotFoundException;
use App\Domain\Reservation\ValueObject\ReservationId;

interface ReservationRepositoryInterface
{
    /**
     * @throws ReservationNotFoundException
     */
    public function findById(ReservationId $id): Reservation;

    /**
     * @return Reservation|null
     */
    public function findByIdOrNull(ReservationId $id): ?Reservation;

    /**
     * Save (create or update)
     */
    public function save(Reservation $reservation): void;

    /**
     * Delete
     */
    public function delete(Reservation $reservation): void;

    /**
     * Generate a new unique ID
     */
    public function nextIdentity(): ReservationId;
}
```

---

## Usage Example

```php
<?php

// Use Case: CreateReservation

use App\Domain\Reservation\Factory\ReservationFactory;
use App\Domain\Reservation\Repository\ReservationRepositoryInterface;
use App\Domain\Reservation\Service\ReservationPricingService;

final readonly class CreateReservationUseCase
{
    public function __construct(
        private ReservationFactory $factory,
        private ReservationRepositoryInterface $repository,
        private ReservationPricingService $pricingService,
        private MessageBusInterface $eventBus,
    ) {}

    public function execute(CreateReservationCommand $command): ReservationId
    {
        // 1. Create the booking with participants
        $reservation = $this->factory->createFromData(
            $command->sejourId,
            $command->contactEmail,
            $command->contactPhone,
            $command->contactName,
            $command->participants,
            $command->rgpdAccepted
        );

        // 2. Calculate the price (Domain Service)
        $totalAmount = $this->pricingService->calculateTotalPrice($reservation);
        $reservation->setTotalAmount($totalAmount);

        // 3. Save
        $this->repository->save($reservation);

        // 4. Dispatch the events
        foreach ($reservation->pullDomainEvents() as $event) {
            $this->eventBus->dispatch($event);
        }

        return $reservation->getId();
    }
}
```

---

## Checklist Aggregate

- [ ] **Aggregate Root:** Single entry point
- [ ] **Invariants:** Validated in the methods
- [ ] **Domain Events:** Recorded and dispatched
- [ ] **Factory:** For complex creation
- [ ] **Repository Interface:** In the Domain layer
- [ ] **Unit tests:** 100% coverage
- [ ] **Reasonable size:** < 15 entities

---

**Creation date:** 2025-11-26
**Version:** 1.0.0
**Author:** The Bearded Bear
