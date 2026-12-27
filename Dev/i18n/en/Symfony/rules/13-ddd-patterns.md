# DDD Patterns

## Overview

This document details the **Domain-Driven Design patterns** that are mandatory for the project.

> **References:**
> - `02-architecture-clean-ddd.md` - Overall architecture
> - `04-solid-principles.md` - SOLID principles
> - `01-symfony-best-practices.md` - Symfony standards

---

## Table of Contents

1. [Aggregates](#aggregates)
2. [Entities vs Value Objects](#entities-vs-value-objects)
3. [Value Objects](#value-objects)
4. [Domain Events](#domain-events)
5. [Domain Services](#domain-services)
6. [Repositories](#repositories)
7. [Factories](#factories)
8. [Specifications](#specifications)

---

## Aggregates

### Definition

An **Aggregate** is a cluster of domain objects treated as a consistent unit for data changes.

**Rules:**
1. An Aggregate has an **Aggregate Root**
2. External entities may only reference the Aggregate Root
3. Changes ALWAYS go through the Aggregate Root
4. One transaction modifies ONLY ONE Aggregate

### Aggregate: Reservation

```php
<?php

namespace App\Domain\Reservation\Entity;

use App\Domain\Reservation\ValueObject\ReservationId;
use App\Domain\Sejour\Entity\Sejour;
use App\Domain\Reservation\ValueObject\Money;
use App\Domain\Reservation\ValueObject\ReservationStatus;
use App\Domain\Shared\ValueObject\Email;

// ✅ AGGREGATE ROOT
final class Reservation
{
    private ReservationId $id;
    private Email $clientEmail;
    private Money $montantTotal;
    private ?Sejour $sejour = null;
    private ReservationStatus $statut;

    // ✅ Collection of child entities (parts of the aggregate)
    /** @var list<Participant> */
    private array $participants = [];

    /** @var list<DomainEventInterface> */
    private array $domainEvents = [];

    private function __construct(
        ReservationId $id,
        Email $clientEmail,
        Money $montantTotal
    ) {
        $this->id = $id;
        $this->clientEmail = $clientEmail;
        $this->montantTotal = $montantTotal;
        $this->statut = ReservationStatus::EN_ATTENTE;
    }

    public static function create(
        ReservationId $id,
        Email $clientEmail,
        Money $montantTotal
    ): self {
        $reservation = new self($id, $clientEmail, $montantTotal);

        // ✅ Domain event
        $reservation->recordEvent(
            new ReservationCreatedEvent($id, $clientEmail)
        );

        return $reservation;
    }

    // ✅ Modification through the Aggregate Root
    public function addParticipant(Participant $participant): void
    {
        // ✅ Business rule validation
        if (count($this->participants) >= 10) {
            throw new InvalidReservationException('Maximum 10 participants');
        }

        // ✅ The participant belongs to the booking
        $participant->assignToReservation($this);

        $this->participants[] = $participant;

        $this->recordEvent(
            new ParticipantAddedEvent($this->id, $participant->getId())
        );
    }

    // ✅ Removal through the Aggregate Root
    public function removeParticipant(ParticipantId $participantId): void
    {
        foreach ($this->participants as $key => $participant) {
            if ($participant->getId()->equals($participantId)) {
                unset($this->participants[$key]);

                $this->recordEvent(
                    new ParticipantRemovedEvent($this->id, $participantId)
                );

                return;
            }
        }

        throw ParticipantNotFoundException::withId($participantId);
    }

    // ✅ Business logic inside the aggregate
    public function confirmer(): void
    {
        if ($this->statut === ReservationStatus::ANNULEE) {
            throw new InvalidReservationException('Cannot confirm cancelled reservation');
        }

        if (count($this->participants) === 0) {
            throw new InvalidReservationException('At least one participant required');
        }

        $this->statut = ReservationStatus::CONFIRMEE;

        $this->recordEvent(new ReservationConfirmedEvent($this->id));
    }

    public function annuler(string $raison): void
    {
        if ($this->statut === ReservationStatus::TERMINEE) {
            throw new InvalidReservationException('Cannot cancel completed reservation');
        }

        $this->statut = ReservationStatus::ANNULEE;

        $this->recordEvent(
            new ReservationCancelledEvent($this->id, $raison)
        );
    }

    // ✅ Aggregate invariants
    public function isValid(): bool
    {
        return count($this->participants) > 0
            && $this->montantTotal->isPositive();
    }

    private function recordEvent(DomainEventInterface $event): void
    {
        $this->domainEvents[] = $event;
    }

    public function pullDomainEvents(): array
    {
        $events = $this->domainEvents;
        $this->domainEvents = [];
        return $events;
    }

    // Getters
    public function getId(): ReservationId
    {
        return $this->id;
    }

    /**
     * @return list<Participant>
     */
    public function getParticipants(): array
    {
        return $this->participants;
    }

    public function getMontantTotal(): Money
    {
        return $this->montantTotal;
    }

    public function setMontantTotal(Money $montant): void
    {
        $this->montantTotal = $montant;
    }

    public function affecterSejour(Sejour $sejour): void
    {
        $this->sejour = $sejour;
    }

    public function getSejour(): Sejour
    {
        return $this->sejour ?? throw new \LogicException('Trip not assigned');
    }

    public function getStatut(): ReservationStatus
    {
        return $this->statut;
    }
}
```

### Child Entity: Participant

```php
<?php

namespace App\Domain\Reservation\Entity;

use App\Domain\Reservation\ValueObject\ParticipantId;
use App\Domain\Shared\ValueObject\PersonName;

// ✅ Entity (not an Aggregate Root)
final class Participant
{
    private ParticipantId $id;
    private PersonName $nom;
    private int $age;
    private ?Reservation $reservation = null;

    private function __construct(
        ParticipantId $id,
        PersonName $nom,
        int $age
    ) {
        $this->id = $id;
        $this->nom = $nom;
        $this->setAge($age);
    }

    public static function create(
        ParticipantId $id,
        PersonName $nom,
        int $age
    ): self {
        return new self($id, $nom, $age);
    }

    // ✅ Assignment through the Aggregate Root
    public function assignToReservation(Reservation $reservation): void
    {
        $this->reservation = $reservation;
    }

    private function setAge(int $age): void
    {
        if ($age < 0 || $age > 120) {
            throw new \InvalidArgumentException('Age must be between 0 and 120');
        }

        $this->age = $age;
    }

    public function getId(): ParticipantId
    {
        return $this->id;
    }

    public function getNom(): PersonName
    {
        return $this->nom;
    }

    public function getAge(): int
    {
        return $this->age;
    }

    public function isEnfant(): bool
    {
        return $this->age < 18;
    }

    public function isBebe(): bool
    {
        return $this->age < 3;
    }
}
```

### Aggregate Rules

1. **External access only through the Aggregate Root**

```php
// ❌ BAD: Direct access to the participant
$participant = $participantRepository->find($participantId);
$participant->setAge(25);
$participantRepository->save($participant);

// ✅ GOOD: Modification through the Aggregate Root
$reservation = $reservationRepository->find($reservationId);
$reservation->updateParticipantAge($participantId, 25);
$reservationRepository->save($reservation);
```

2. **One transaction = One aggregate**

```php
// ❌ BAD: Modifying 2 aggregates in one transaction
public function transferParticipant(
    ReservationId $fromId,
    ReservationId $toId,
    ParticipantId $participantId
): void {
    $from = $this->repository->find($fromId);
    $to = $this->repository->find($toId);

    $participant = $from->removeParticipant($participantId);
    $to->addParticipant($participant);

    $this->repository->save($from);
    $this->repository->save($to); // ❌ 2 aggregates modified
}

// ✅ GOOD: Use a Domain Event
public function removeParticipant(ParticipantId $id): void
{
    $reservation = $this->repository->find($reservationId);
    $reservation->removeParticipant($participantId);
    $this->repository->save($reservation);

    // Event for a possible transfer
    $this->eventBus->dispatch(
        new ParticipantRemovedFromReservationEvent($reservationId, $participantId)
    );
}
```

3. **Reasonably sized aggregates**

```php
// ❌ TOO BIG: Aggregate with 1000+ participants
class Sejour // Aggregate Root
{
    private array $reservations = []; // 100 reservations
    // Each reservation has 10 participants
    // = 1000+ objects loaded!
}

// ✅ GOOD: Smaller aggregates
class Sejour // Aggregate Root
{
    // References IDs only
    private array $reservationIds = [];
}

class Reservation // Separate Aggregate Root
{
    private SejourId $sejourId; // Reference by ID
    private array $participants = []; // Max 10
}
```

---

## Entities vs Value Objects

### Entities

**Definition:** Object identified by its identity, not its attributes.

**Characteristics:**
- ✅ Unique identity (ID)
- ✅ Mutable (can change)
- ✅ Comparable by ID
- ✅ Lifecycle

**Acme Travel examples:**
- `Reservation` (unique ID)
- `Participant` (unique ID)
- `Sejour` (unique ID)

```php
<?php

namespace App\Domain\Reservation\Entity;

// ✅ ENTITY: Identity = ID
final class Reservation
{
    private ReservationId $id; // ✅ Unique identity

    // ✅ Mutable: the status can change
    private ReservationStatus $statut;

    public function confirmer(): void
    {
        $this->statut = ReservationStatus::CONFIRMEE;
    }

    // ✅ Equality based on the ID
    public function equals(self $other): bool
    {
        return $this->id->equals($other->id);
    }
}
```

### Value Objects

**Definition:** Object identified by its attributes, not its identity.

**Characteristics:**
- ✅ Immutable (readonly)
- ✅ Comparable by value
- ✅ No identity
- ✅ Replaceable

**Acme Travel examples:**
- `Money` (amount)
- `Email` (email address)
- `DateRange` (period)
- `ReservationId` (identifier)

```php
<?php

namespace App\Domain\Reservation\ValueObject;

// ✅ VALUE OBJECT: Identity = value
final readonly class Money
{
    private function __construct(
        private int $amountCents,
        private string $currency = 'EUR',
    ) {
        if ($amountCents < 0) {
            throw new \InvalidArgumentException('Amount cannot be negative');
        }
    }

    public static function fromEuros(float $amount): self
    {
        return new self((int) round($amount * 100));
    }

    // ✅ Immutable: returns a NEW instance
    public function add(self $other): self
    {
        $this->ensureSameCurrency($other);

        return new self($this->amountCents + $other->amountCents);
    }

    public function multiply(float $multiplier): self
    {
        return new self((int) round($this->amountCents * $multiplier));
    }

    // ✅ Equality by value
    public function equals(self $other): bool
    {
        return $this->amountCents === $other->amountCents
            && $this->currency === $other->currency;
    }

    public function getAmountEuros(): float
    {
        return $this->amountCents / 100;
    }

    private function ensureSameCurrency(self $other): void
    {
        if ($this->currency !== $other->currency) {
            throw new \InvalidArgumentException('Currency mismatch');
        }
    }
}
```

### When to Use Which?

| Criterion | Entity | Value Object |
|---------|--------|--------------|
| **Identity** | Important | Not important |
| **Mutability** | Can change | Immutable |
| **Equality** | By ID | By value |
| **Example** | `Reservation`, `Participant` | `Money`, `Email`, `DateRange` |

```php
// ❌ BAD: Money as an entity
class Money
{
    private int $id; // ❌ No identity needed
    private float $amount;

    public function setAmount(float $amount): void // ❌ Mutable
    {
        $this->amount = $amount;
    }
}

// ✅ GOOD: Money as a Value Object
final readonly class Money
{
    private function __construct(
        private int $amountCents
    ) {}

    public function add(self $other): self // ✅ Immutable
    {
        return new self($this->amountCents + $other->amountCents);
    }
}
```

---

## Value Objects

### Money

```php
<?php

namespace App\Domain\Reservation\ValueObject;

final readonly class Money
{
    private function __construct(
        private int $amountCents,
        private string $currency = 'EUR',
    ) {
        if ($amountCents < 0) {
            throw new \InvalidArgumentException('Amount cannot be negative');
        }

        if (empty($currency)) {
            throw new \InvalidArgumentException('Currency cannot be empty');
        }
    }

    public static function fromEuros(float $amount): self
    {
        if ($amount < 0) {
            throw new \InvalidArgumentException('Amount cannot be negative');
        }

        return new self((int) round($amount * 100), 'EUR');
    }

    public static function fromCents(int $cents): self
    {
        return new self($cents);
    }

    public static function zero(): self
    {
        return new self(0);
    }

    public function add(self $other): self
    {
        $this->ensureSameCurrency($other);

        return new self($this->amountCents + $other->amountCents, $this->currency);
    }

    public function subtract(self $other): self
    {
        $this->ensureSameCurrency($other);

        return new self($this->amountCents - $other->amountCents, $this->currency);
    }

    public function multiply(float $multiplier): self
    {
        return new self(
            (int) round($this->amountCents * $multiplier),
            $this->currency
        );
    }

    public function isPositive(): bool
    {
        return $this->amountCents > 0;
    }

    public function isZero(): bool
    {
        return $this->amountCents === 0;
    }

    public function isGreaterThan(self $other): bool
    {
        $this->ensureSameCurrency($other);

        return $this->amountCents > $other->amountCents;
    }

    public function equals(self $other): bool
    {
        return $this->amountCents === $other->amountCents
            && $this->currency === $other->currency;
    }

    public function getAmountEuros(): float
    {
        return $this->amountCents / 100;
    }

    public function getAmountCents(): int
    {
        return $this->amountCents;
    }

    public function getCurrency(): string
    {
        return $this->currency;
    }

    private function ensureSameCurrency(self $other): void
    {
        if ($this->currency !== $other->currency) {
            throw new \InvalidArgumentException(
                sprintf('Currency mismatch: %s vs %s', $this->currency, $other->currency)
            );
        }
    }
}
```

### Email

```php
<?php

namespace App\Domain\Shared\ValueObject;

final readonly class Email
{
    private function __construct(
        private string $value,
    ) {
        if (!filter_var($value, FILTER_VALIDATE_EMAIL)) {
            throw new \InvalidArgumentException(
                sprintf('Invalid email address: %s', $value)
            );
        }
    }

    public static function fromString(string $email): self
    {
        return new self(strtolower(trim($email)));
    }

    public function getValue(): string
    {
        return $this->value;
    }

    public function equals(self $other): bool
    {
        return $this->value === $other->value;
    }

    public function getDomain(): string
    {
        return explode('@', $this->value)[1];
    }

    public function __toString(): string
    {
        return $this->value;
    }
}
```

### DateRange (Period)

```php
<?php

namespace App\Domain\Sejour\ValueObject;

final readonly class DateRange
{
    private function __construct(
        private \DateTimeImmutable $start,
        private \DateTimeImmutable $end,
    ) {
        if ($start >= $end) {
            throw new \InvalidArgumentException('Start date must be before end date');
        }
    }

    public static function fromDates(
        \DateTimeImmutable $start,
        \DateTimeImmutable $end
    ): self {
        return new self($start, $end);
    }

    public static function fromStrings(string $start, string $end): self
    {
        return new self(
            new \DateTimeImmutable($start),
            new \DateTimeImmutable($end)
        );
    }

    public function getStart(): \DateTimeImmutable
    {
        return $this->start;
    }

    public function getEnd(): \DateTimeImmutable
    {
        return $this->end;
    }

    public function getDurationDays(): int
    {
        return $this->start->diff($this->end)->days;
    }

    public function contains(\DateTimeImmutable $date): bool
    {
        return $date >= $this->start && $date <= $this->end;
    }

    public function overlaps(self $other): bool
    {
        return $this->start < $other->end && $other->start < $this->end;
    }

    public function equals(self $other): bool
    {
        return $this->start == $other->start && $this->end == $other->end;
    }
}
```

### ReservationId (Identity VO)

```php
<?php

namespace App\Domain\Reservation\ValueObject;

use Symfony\Component\Uid\Uuid;

final readonly class ReservationId
{
    private function __construct(
        private string $value,
    ) {
        if (!Uuid::isValid($value)) {
            throw new \InvalidArgumentException('Invalid UUID format');
        }
    }

    public static function generate(): self
    {
        return new self(Uuid::v4()->toRfc4122());
    }

    public static function fromString(string $id): self
    {
        return new self($id);
    }

    public function getValue(): string
    {
        return $this->value;
    }

    public function equals(self $other): bool
    {
        return $this->value === $other->value;
    }

    public function __toString(): string
    {
        return $this->value;
    }
}
```

---

## Domain Events

### Definition

A **Domain Event** represents something that happened in the domain and that matters to other parts of the system.

### Characteristics

- ✅ Immutable
- ✅ Past (event already happened)
- ✅ Named with a past-tense verb
- ✅ Contains the required data

### Example: ReservationConfirmedEvent

```php
<?php

namespace App\Domain\Reservation\Event;

use App\Domain\Reservation\ValueObject\ReservationId;

final readonly class ReservationConfirmedEvent implements DomainEventInterface
{
    public function __construct(
        private ReservationId $reservationId,
        private \DateTimeImmutable $occurredOn = new \DateTimeImmutable(),
    ) {}

    public function getReservationId(): ReservationId
    {
        return $this->reservationId;
    }

    public function getOccurredOn(): \DateTimeImmutable
    {
        return $this->occurredOn;
    }
}
```

### Interface DomainEvent

```php
<?php

namespace App\Domain\Shared\Interface;

interface DomainEventInterface
{
    public function getOccurredOn(): \DateTimeImmutable;
}
```

### Recording and Dispatching

```php
<?php

// In the Aggregate Root
final class Reservation
{
    /** @var list<DomainEventInterface> */
    private array $domainEvents = [];

    public function confirmer(): void
    {
        $this->statut = ReservationStatus::CONFIRMEE;

        // ✅ Record the event
        $this->recordEvent(new ReservationConfirmedEvent($this->id));
    }

    private function recordEvent(DomainEventInterface $event): void
    {
        $this->domainEvents[] = $event;
    }

    public function pullDomainEvents(): array
    {
        $events = $this->domainEvents;
        $this->domainEvents = [];
        return $events;
    }
}

// In the Use Case
final readonly class ConfirmReservationUseCase
{
    public function execute(ConfirmReservationCommand $command): void
    {
        $reservation = $this->repository->findById($command->reservationId);

        $reservation->confirmer();

        $this->repository->save($reservation);

        // ✅ Dispatch the events
        foreach ($reservation->pullDomainEvents() as $event) {
            $this->eventBus->dispatch($event);
        }
    }
}
```

### Event Handlers

```php
<?php

namespace App\Application\Reservation\EventHandler;

use App\Domain\Reservation\Event\ReservationConfirmedEvent;
use App\Domain\Notification\Service\NotificationServiceInterface;
use Symfony\Component\Messenger\Attribute\AsMessageHandler;

#[AsMessageHandler]
final readonly class SendConfirmationEmailOnReservationConfirmed
{
    public function __construct(
        private NotificationServiceInterface $notificationService,
    ) {}

    public function __invoke(ReservationConfirmedEvent $event): void
    {
        $this->notificationService->sendReservationConfirmation(
            $event->getReservationId()
        );
    }
}
```

---

## Domain Services

### When to Use a Domain Service?

Use a Domain Service when:
1. The logic does not "belong" to any specific entity
2. The operation requires several aggregates
3. A complex calculation involves several Value Objects

### Example: ReservationPricingService

```php
<?php

namespace App\Domain\Reservation\Service;

use App\Domain\Reservation\Entity\Participant;
use App\Domain\Reservation\Entity\Reservation;
use App\Domain\Reservation\ValueObject\Money;
use App\Domain\Reservation\Pricing\DiscountPolicyInterface;

// ✅ DOMAIN SERVICE: Business logic that belongs to no entity
final readonly class ReservationPricingService
{
    /**
     * @param iterable<DiscountPolicyInterface> $discountPolicies
     */
    public function __construct(
        private iterable $discountPolicies,
    ) {}

    public function calculateTotalPrice(Reservation $reservation): Money
    {
        $basePrice = $this->calculateBasePrice($reservation);

        return $this->applyDiscounts($basePrice, $reservation);
    }

    private function calculateBasePrice(Reservation $reservation): Money
    {
        $total = Money::zero();

        foreach ($reservation->getParticipants() as $participant) {
            $participantPrice = $this->calculateParticipantPrice(
                $participant,
                $reservation->getSejour()->getPrixBase()
            );

            $total = $total->add($participantPrice);
        }

        return $total;
    }

    private function calculateParticipantPrice(
        Participant $participant,
        Money $basePrice
    ): Money {
        // Free for infants (< 3 years old)
        if ($participant->isBebe()) {
            return Money::zero();
        }

        // 50% for children (< 18 years old)
        if ($participant->isEnfant()) {
            return $basePrice->multiply(0.5);
        }

        return $basePrice;
    }

    private function applyDiscounts(Money $amount, Reservation $reservation): Money
    {
        foreach ($this->discountPolicies as $policy) {
            if ($policy->isApplicable($reservation)) {
                $amount = $policy->apply($amount, $reservation);
            }
        }

        return $amount;
    }
}
```

---

## Repositories

### Interface (Domain)

```php
<?php

namespace App\Domain\Reservation\Repository;

use App\Domain\Reservation\Entity\Reservation;
use App\Domain\Reservation\ValueObject\ReservationId;

// ✅ Interface in the domain
interface ReservationRepositoryInterface
{
    /**
     * @throws ReservationNotFoundException
     */
    public function findById(ReservationId $id): Reservation;

    public function save(Reservation $reservation): void;

    public function delete(Reservation $reservation): void;
}
```

### Implementation (Infrastructure)

```php
<?php

namespace App\Infrastructure\Persistence\Doctrine\Repository;

use App\Domain\Reservation\Entity\Reservation;
use App\Domain\Reservation\Repository\ReservationRepositoryInterface;
use App\Domain\Reservation\ValueObject\ReservationId;
use Doctrine\ORM\EntityManagerInterface;

// ✅ Doctrine implementation in the infrastructure
final readonly class DoctrineReservationRepository implements ReservationRepositoryInterface
{
    public function __construct(
        private EntityManagerInterface $entityManager,
    ) {}

    public function findById(ReservationId $id): Reservation
    {
        $reservation = $this->entityManager->find(
            Reservation::class,
            $id->getValue()
        );

        if (!$reservation) {
            throw ReservationNotFoundException::withId($id);
        }

        return $reservation;
    }

    public function save(Reservation $reservation): void
    {
        $this->entityManager->persist($reservation);
        $this->entityManager->flush();
    }

    public function delete(Reservation $reservation): void
    {
        $this->entityManager->remove($reservation);
        $this->entityManager->flush();
    }
}
```

---

## Factories

### When to Use a Factory?

- Complex creation of aggregates
- Reconstitution from persistence
- Business creation logic

```php
<?php

namespace App\Domain\Reservation\Factory;

use App\Domain\Reservation\Entity\Reservation;
use App\Domain\Reservation\Entity\Participant;
use App\Domain\Reservation\ValueObject\ReservationId;
use App\Domain\Shared\ValueObject\Email;
use App\Domain\Reservation\Service\ReservationPricingService;
use App\Domain\Reservation\ValueObject\Money;
use App\Domain\Reservation\ValueObject\ParticipantId;
use App\Domain\Shared\ValueObject\PersonName;
use App\Domain\Sejour\Entity\Sejour;

final readonly class ReservationFactory
{
    public function __construct(
        private ReservationPricingService $pricingService,
    ) {}

    /**
     * @param array<array{nom: string, age: int}> $participantsData
     */
    public function createFromData(
        Email $clientEmail,
        Sejour $sejour,
        array $participantsData
    ): Reservation {
        $reservation = Reservation::create(
            ReservationId::generate(),
            $clientEmail,
            Money::zero()
        );

        // Add the participants
        foreach ($participantsData as $data) {
            $participant = Participant::create(
                ParticipantId::generate(),
                PersonName::fromString($data['nom']),
                $data['age']
            );

            $reservation->addParticipant($participant);
        }

        $reservation->affecterSejour($sejour);

        // Compute the price
        $montant = $this->pricingService->calculateTotalPrice($reservation);
        $reservation->setMontantTotal($montant);

        return $reservation;
    }
}
```

---

## Specifications

### Specification Pattern

Encapsulate business selection rules.

```php
<?php

namespace App\Domain\Reservation\Specification;

use App\Domain\Reservation\Entity\Reservation;

interface ReservationSpecificationInterface
{
    public function isSatisfiedBy(Reservation $reservation): bool;
}

// Specification: Confirmed booking
final readonly class ConfirmedReservationSpecification implements ReservationSpecificationInterface
{
    public function isSatisfiedBy(Reservation $reservation): bool
    {
        return $reservation->getStatut() === ReservationStatus::CONFIRMEE;
    }
}

// Specification: High amount
final readonly class HighAmountReservationSpecification implements ReservationSpecificationInterface
{
    public function __construct(
        private Money $threshold,
    ) {}

    public function isSatisfiedBy(Reservation $reservation): bool
    {
        return $reservation->getMontantTotal()->isGreaterThan($this->threshold);
    }
}

// Composite specification: AND
final readonly class AndSpecification implements ReservationSpecificationInterface
{
    public function __construct(
        private ReservationSpecificationInterface $spec1,
        private ReservationSpecificationInterface $spec2,
    ) {}

    public function isSatisfiedBy(Reservation $reservation): bool
    {
        return $this->spec1->isSatisfiedBy($reservation)
            && $this->spec2->isSatisfiedBy($reservation);
    }
}

// Usage
$confirmedAndHighAmount = new AndSpecification(
    new ConfirmedReservationSpecification(),
    new HighAmountReservationSpecification(Money::fromEuros(1000))
);

if ($confirmedAndHighAmount->isSatisfiedBy($reservation)) {
    // ...
}
```

---

## DDD Checklist

- [ ] **Aggregates:** Identified with Aggregate Roots
- [ ] **Entities:** Have an identity (ID Value Object)
- [ ] **Value Objects:** Immutable (readonly)
- [ ] **Domain Events:** Recorded in the aggregates
- [ ] **Domain Services:** For logic that belongs to no entity
- [ ] **Repositories:** Interfaces in Domain, implementation in Infrastructure
- [ ] **Factories:** For complex creation of aggregates
- [ ] **Specifications:** To encapsulate selection rules

---

**Last updated:** 2025-01-26
**Version:** 1.0.0
**Author:** The Bearded Bear
