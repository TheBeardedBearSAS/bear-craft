# Clean Architecture + DDD + Hexagonal

## Overview

This document defines the **mandatory** architecture of the project, based on:
- **Clean Architecture** (Uncle Bob)
- **Domain-Driven Design** (Eric Evans)
- **Hexagonal Architecture / Ports & Adapters** (Alistair Cockburn)

> **References:**
> - `01-symfony-best-practices.md` - Symfony standards
> - `04-solid-principles.md` - SOLID principles
> - `13-ddd-patterns.md` - Detailed DDD patterns
> - `08-quality-tools.md` - Architecture validation (Deptrac)

---

## Table of contents

1. [Architectural principles](#architectural-principles)
2. [Directory structure](#directory-structure)
3. [Bounded Contexts](#bounded-contexts)
4. [Architecture layers](#architecture-layers)
5. [Data flow](#data-flow)
6. [Dependency rules](#dependency-rules)
7. [Validation checklist](#validation-checklist)

---

## Architectural principles

### 1. Independence of the business domain

The business code **must not depend** on:
- ❌ Frameworks (Symfony, Doctrine)
- ❌ UI (Controllers, Forms, Templates)
- ❌ Database (PostgreSQL, MySQL)
- ❌ External services (APIs, Email, SMS)

### 2. Dependency rule

```
┌──────────────────────────────────────────────────┐
│                                                  │
│   DOMAIN (Business Logic)                       │
│   ↑                                              │
│   │ depends on                                   │
│   │                                              │
├───┴──────────────────────────────────────────────┤
│   APPLICATION (Use Cases)                        │
│   ↑                                              │
│   │ depends on                                   │
│   │                                              │
├───┴──────────────────────────────────────────────┤
│   INFRASTRUCTURE (Technical)                     │
│   ↑                                              │
│   │ used by                                      │
│   │                                              │
├───┴──────────────────────────────────────────────┤
│   PRESENTATION (UI)                              │
│                                                  │
└──────────────────────────────────────────────────┘
```

**Golden rule:** Dependencies always point inwards (towards the domain).

### 3. Testability

Each layer must be testable **independently**:
- **Domain:** Unit tests without Symfony/Doctrine
- **Application:** Integration tests with mocks
- **Infrastructure:** Integration tests with a database
- **Presentation:** E2E functional tests

---

## Directory structure

### Current structure

```
src/
├── Domain/                          # DOMAIN LAYER (Business Logic)
│   ├── Catalog/                     # Bounded Context: Catalog
│   │   ├── Entity/
│   │   │   └── Sejour.php
│   │   ├── ValueObject/
│   │   │   ├── SejourId.php
│   │   │   ├── DateRange.php
│   │   │   └── Destination.php
│   │   ├── Repository/
│   │   │   └── SejourRepositoryInterface.php
│   │   ├── Service/
│   │   │   └── SejourAvailabilityService.php
│   │   ├── Event/
│   │   │   └── SejourPublishedEvent.php
│   │   └── Exception/
│   │       └── SejourNotFoundException.php
│   │
│   ├── Reservation/                 # Bounded Context: Booking
│   │   ├── Entity/
│   │   │   ├── Reservation.php      # Aggregate Root
│   │   │   └── Participant.php      # Entity
│   │   ├── ValueObject/
│   │   │   ├── ReservationId.php
│   │   │   ├── ReservationStatus.php
│   │   │   └── Money.php
│   │   ├── Repository/
│   │   │   ├── ReservationRepositoryInterface.php
│   │   │   └── ReservationFinderInterface.php
│   │   ├── Service/                 # Domain Services
│   │   │   ├── ReservationPricingService.php
│   │   │   └── ReservationValidator.php
│   │   ├── Pricing/                 # Pricing subdomain
│   │   │   ├── DiscountPolicyInterface.php
│   │   │   └── Policy/
│   │   │       ├── FamilyDiscountPolicy.php
│   │   │       └── EarlyBookingDiscountPolicy.php
│   │   ├── Event/
│   │   │   ├── ReservationCreatedEvent.php
│   │   │   ├── ReservationConfirmedEvent.php
│   │   │   └── ReservationCancelledEvent.php
│   │   └── Exception/
│   │       ├── ReservationNotFoundException.php
│   │       └── InvalidReservationException.php
│   │
│   ├── Notification/                # Bounded Context: Notifications
│   │   ├── Service/
│   │   │   └── NotificationServiceInterface.php
│   │   ├── ValueObject/
│   │   │   ├── EmailTemplate.php
│   │   │   └── NotificationChannel.php
│   │   └── Exception/
│   │       └── NotificationFailedException.php
│   │
│   └── Shared/                      # Shared Kernel
│       ├── ValueObject/
│       │   ├── Email.php
│       │   ├── PhoneNumber.php
│       │   ├── PostalAddress.php
│       │   └── PersonName.php
│       ├── Exception/
│       │   └── DomainException.php
│       └── Interface/
│           ├── AggregateRootInterface.php
│           └── DomainEventInterface.php
│
├── Application/                     # APPLICATION LAYER (Use Cases)
│   ├── Reservation/
│   │   ├── UseCase/
│   │   │   ├── CreateReservation/
│   │   │   │   ├── CreateReservationUseCase.php
│   │   │   │   ├── CreateReservationCommand.php
│   │   │   │   └── CreateReservationCommandHandler.php
│   │   │   ├── ConfirmReservation/
│   │   │   │   ├── ConfirmReservationUseCase.php
│   │   │   │   └── ConfirmReservationCommand.php
│   │   │   └── CancelReservation/
│   │   │       ├── CancelReservationUseCase.php
│   │   │       └── CancelReservationCommand.php
│   │   ├── Query/
│   │   │   ├── GetReservationDetails/
│   │   │   │   ├── GetReservationDetailsQuery.php
│   │   │   │   ├── GetReservationDetailsQueryHandler.php
│   │   │   │   └── ReservationDetailsDTO.php
│   │   │   └── ListReservations/
│   │   │       └── ListReservationsQuery.php
│   │   └── EventHandler/
│   │       ├── SendConfirmationEmailOnReservationConfirmed.php
│   │       └── UpdateStatisticsOnReservationCreated.php
│   │
│   └── Catalog/
│       ├── UseCase/
│       │   └── PublishSejour/
│       └── Query/
│           └── SearchSejours/
│
├── Infrastructure/                  # INFRASTRUCTURE LAYER (Technical)
│   ├── Persistence/
│   │   ├── Doctrine/
│   │   │   ├── Repository/
│   │   │   │   ├── DoctrineReservationRepository.php
│   │   │   │   └── DoctrineSejourRepository.php
│   │   │   ├── Type/
│   │   │   │   ├── EmailType.php
│   │   │   │   ├── MoneyType.php
│   │   │   │   └── ReservationIdType.php
│   │   │   └── Mapping/
│   │   │       ├── Reservation.orm.xml
│   │   │       └── Sejour.orm.xml
│   │   └── InMemory/                # For tests
│   │       └── InMemoryReservationRepository.php
│   │
│   ├── Notification/
│   │   ├── EmailNotificationService.php
│   │   ├── Mailer/
│   │   │   ├── SymfonyMailerAdapter.php
│   │   │   └── Template/
│   │   │       ├── ReservationConfirmationTemplate.php
│   │   │       └── ReservationCancellationTemplate.php
│   │   └── Message/                 # Symfony Messenger
│   │       ├── SendReservationConfirmationEmail.php
│   │       └── Handler/
│   │           └── SendReservationConfirmationEmailHandler.php
│   │
│   ├── Cache/
│   │   ├── RedisSejourCacheAdapter.php
│   │   └── RedisCacheWarmer.php
│   │
│   ├── EventBus/
│   │   └── SymfonyEventBusAdapter.php
│   │
│   └── Http/
│       └── Client/
│           └── ExternalApiClient.php
│
└── Presentation/                    # PRESENTATION LAYER (UI)
    ├── Controller/
    │   ├── Web/
    │   │   ├── ReservationController.php
    │   │   ├── HomeController.php
    │   │   └── SejourController.php
    │   ├── Api/
    │   │   └── ReservationApiController.php
    │   └── Admin/
    │       ├── DashboardController.php
    │       ├── ReservationCrudController.php
    │       └── SejourCrudController.php
    │
    ├── Form/
    │   ├── ReservationFormType.php
    │   └── ParticipantType.php
    │
    ├── Twig/
    │   ├── Component/
    │   │   └── ReservationForm.php
    │   └── Extension/
    │       └── MoneyExtension.php
    │
    └── Command/                     # CLI
        ├── ImportSejoursCommand.php
        └── SendPendingNotificationsCommand.php
```

### Naming rules

| Layer | Suffix | Example |
|--------|---------|---------|
| Entity | No suffix | `Reservation`, `Sejour` |
| Value Object | No suffix | `Money`, `Email`, `ReservationId` |
| Repository Interface | `Interface` | `ReservationRepositoryInterface` |
| Repository Impl | `Repository` | `DoctrineReservationRepository` |
| Domain Service | `Service` | `ReservationPricingService` |
| Use Case | `UseCase` | `CreateReservationUseCase` |
| Command | `Command` | `CreateReservationCommand` |
| Query | `Query` | `GetReservationDetailsQuery` |
| Handler | `Handler` | `CreateReservationCommandHandler` |
| Event | `Event` | `ReservationConfirmedEvent` |
| Exception | `Exception` | `ReservationNotFoundException` |
| DTO | `DTO` | `ReservationDetailsDTO` |

---

## Bounded Contexts

The system is split into 3 main **Bounded Contexts**:

### 1. Catalog

**Responsibility:** Management of trips, destinations, availability

**Ubiquitous Language:**
- **Trip (Sejour):** Organized journey with dates, destination, price
- **Destination:** Location of the trip (city, country, region)
- **Availability:** Places available for a trip
- **Season:** Validity period of the rates

**Main entities:**
- `Sejour` (Aggregate Root)
- `Destination` (Value Object)
- `DateRange` (Value Object)

**Use cases:**
- Publish a new trip
- Search for trips
- Check availability
- Manage seasonal rates

### 2. Reservation

**Responsibility:** Management of bookings, participants, payments

**Ubiquitous Language:**
- **Reservation:** Request to take part in a trip
- **Participant:** Registered person (child/adult)
- **Status:** State of the reservation (pending, confirmed, cancelled)
- **Amount:** Total price of the reservation
- **Discount:** Reduction applied (large family, early booking)

**Main entities:**
- `Reservation` (Aggregate Root)
- `Participant` (Entity)
- `Money` (Value Object)
- `ReservationStatus` (Value Object / Enum)

**Use cases:**
- Create a reservation
- Confirm a reservation
- Cancel a reservation
- Calculate the total price
- Apply discounts

### 3. Notification

**Responsibility:** Sending emails and notifications

**Ubiquitous Language:**
- **Notification:** Message sent to the customer
- **Template:** Message model (confirmation, cancellation)
- **Channel:** Delivery method (email, SMS in the future)

**Services:**
- `NotificationServiceInterface`
- `EmailNotificationService`

**Use cases:**
- Send a reservation confirmation
- Send a reservation cancellation
- Send a payment reminder

### Anti-Corruption Layer (ACL)

Communication between Bounded Contexts through **interfaces** and **DTOs**:

```php
<?php

namespace App\Application\Reservation\UseCase\CreateReservation;

use App\Domain\Catalog\Repository\SejourRepositoryInterface;
use App\Domain\Reservation\Repository\ReservationRepositoryInterface;

// ✅ Reservation BC communicates with Catalog BC through interfaces
final readonly class CreateReservationUseCase
{
    public function __construct(
        private ReservationRepositoryInterface $reservationRepository,
        private SejourRepositoryInterface $sejourRepository, // ACL
    ) {}

    public function execute(CreateReservationCommand $command): void
    {
        // Fetches the Sejour (Catalog BC)
        $sejour = $this->sejourRepository->findById($command->sejourId);

        // Creates the Reservation (Reservation BC)
        $reservation = Reservation::create(
            // ...
            $sejour, // Reference to the Sejour
        );

        $this->reservationRepository->save($reservation);
    }
}
```

---

## Architecture layers

### LAYER 1: Domain

**Responsibility:** Pure business logic, business rules

**Contents:**
- Entities (Aggregate Roots)
- Value Objects
- Domain Services
- Repository Interfaces
- Domain Events
- Business exceptions

**Rules:**
- ✅ Pure PHP (no framework dependency)
- ✅ Unit testable without a database
- ✅ Holds the critical business logic
- ❌ No Doctrine annotations
- ❌ No Symfony dependency
- ❌ No persistence logic

**Example:**

```php
<?php

namespace App\Domain\Reservation\Entity;

use App\Domain\Reservation\ValueObject\ReservationId;
use App\Domain\Reservation\ValueObject\Money;
use App\Domain\Reservation\ValueObject\ReservationStatus;
use App\Domain\Reservation\Event\ReservationConfirmedEvent;

// ✅ Pure domain entity (no Doctrine annotations here)
final class Reservation
{
    private ReservationId $id;
    private Money $montantTotal;
    private ReservationStatus $statut;
    /** @var list<DomainEventInterface> */
    private array $domainEvents = [];

    private function __construct(
        ReservationId $id,
        Money $montantTotal,
        ReservationStatus $statut
    ) {
        $this->id = $id;
        $this->montantTotal = $montantTotal;
        $this->statut = $statut;
    }

    public static function create(
        ReservationId $id,
        Money $montantTotal
    ): self {
        return new self(
            $id,
            $montantTotal,
            ReservationStatus::EN_ATTENTE
        );
    }

    // ✅ Business logic in the domain
    public function confirmer(): void
    {
        if ($this->statut === ReservationStatus::ANNULEE) {
            throw new InvalidReservationException('Cannot confirm cancelled reservation');
        }

        $this->statut = ReservationStatus::CONFIRMEE;

        // Records a domain event
        $this->recordEvent(new ReservationConfirmedEvent($this->id));
    }

    public function annuler(string $raison): void
    {
        if ($this->statut === ReservationStatus::TERMINEE) {
            throw new InvalidReservationException('Cannot cancel completed reservation');
        }

        $this->statut = ReservationStatus::ANNULEE;
        $this->recordEvent(new ReservationCancelledEvent($this->id, $raison));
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

    public function getMontantTotal(): Money
    {
        return $this->montantTotal;
    }

    public function setMontantTotal(Money $montant): void
    {
        $this->montantTotal = $montant;
    }

    public function getStatut(): ReservationStatus
    {
        return $this->statut;
    }
}
```

### LAYER 2: Application (Use cases)

**Responsibility:** Orchestration, coordination of use cases

**Contents:**
- Use Cases
- Commands / Queries (CQRS)
- Command/Query Handlers
- DTOs
- Event Handlers

**Rules:**
- ✅ Coordinates domain entities
- ✅ Manages transactions
- ✅ Dispatches events
- ❌ No business logic
- ❌ No direct database access (through repositories)

**Example:**

```php
<?php

namespace App\Application\Reservation\UseCase\ConfirmReservation;

use App\Domain\Reservation\Repository\ReservationRepositoryInterface;
use App\Domain\Reservation\ValueObject\ReservationId;
use Symfony\Component\Messenger\MessageBusInterface;

// ✅ Use Case: orchestrates the domain
final readonly class ConfirmReservationUseCase
{
    public function __construct(
        private ReservationRepositoryInterface $repository,
        private MessageBusInterface $eventBus,
    ) {}

    public function execute(ConfirmReservationCommand $command): void
    {
        // 1. Retrieval
        $reservation = $this->repository->findById(
            ReservationId::fromString($command->reservationId)
        );

        // 2. Business logic (in the domain)
        $reservation->confirmer();

        // 3. Persistence
        $this->repository->save($reservation);

        // 4. Domain events
        foreach ($reservation->pullDomainEvents() as $event) {
            $this->eventBus->dispatch($event);
        }
    }
}

// ✅ Command: simple DTO
final readonly class ConfirmReservationCommand
{
    public function __construct(
        public string $reservationId,
    ) {}
}
```

### LAYER 3: Infrastructure (Technical)

**Responsibility:** Technical implementation, frameworks, database

**Contents:**
- Repository Implementations (Doctrine)
- Doctrine Types
- ORM Mappings
- Email Services
- Cache Adapters
- HTTP Clients

**Rules:**
- ✅ Implements the domain interfaces
- ✅ Uses Doctrine, Symfony, etc.
- ✅ Manages persistence
- ❌ No business logic

**Example:**

```php
<?php

namespace App\Infrastructure\Persistence\Doctrine\Repository;

use App\Domain\Reservation\Entity\Reservation;
use App\Domain\Reservation\Repository\ReservationRepositoryInterface;
use App\Domain\Reservation\ValueObject\ReservationId;
use Doctrine\ORM\EntityManagerInterface;

// ✅ Doctrine implementation (Infrastructure)
final readonly class DoctrineReservationRepository implements ReservationRepositoryInterface
{
    public function __construct(
        private EntityManagerInterface $entityManager,
    ) {}

    public function findById(ReservationId $id): Reservation
    {
        $reservation = $this->entityManager->find(Reservation::class, $id->getValue());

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
}
```

### LAYER 4: Presentation (UI)

**Responsibility:** User interface, API, CLI

**Contents:**
- Controllers (Web, API, Admin)
- Forms
- Commands (Console)
- Twig Components

**Rules:**
- ✅ Delegates to use cases
- ✅ Validates user input
- ✅ Turns responses into HTTP/JSON
- ❌ No business logic
- ❌ No direct access to repositories

**Example:**

```php
<?php

namespace App\Presentation\Controller\Web;

use App\Application\Reservation\UseCase\ConfirmReservation\ConfirmReservationCommand;
use App\Application\Reservation\UseCase\ConfirmReservation\ConfirmReservationUseCase;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

// ✅ Controller: delegates to the use case
final class ReservationController extends AbstractController
{
    public function __construct(
        private readonly ConfirmReservationUseCase $confirmReservationUseCase,
    ) {}

    #[Route('/reservations/{id}/confirm', name: 'reservation_confirm', methods: ['POST'])]
    public function confirm(string $id): Response
    {
        // Basic validation
        if (empty($id)) {
            throw $this->createNotFoundException();
        }

        // Delegate to the use case
        $command = new ConfirmReservationCommand($id);
        $this->confirmReservationUseCase->execute($command);

        $this->addFlash('success', 'Reservation confirmed successfully');

        return $this->redirectToRoute('reservation_show', ['id' => $id]);
    }
}
```

---

## Data flow

### Reservation creation flow

```
1. PRESENTATION
   │
   ├─> ReservationController::create(Request)
   │   └─> Form validation
   │
2. APPLICATION
   │
   ├─> CreateReservationUseCase::execute(Command)
   │   ├─> Repository::findSejour()
   │   ├─> Reservation::create()           (Domain)
   │   ├─> ReservationPricingService       (Domain)
   │   ├─> Repository::save()
   │   └─> EventBus::dispatch(Event)
   │
3. EVENT HANDLERS
   │
   ├─> SendConfirmationEmailHandler
   │   └─> NotificationService::send()     (Infrastructure)
   │
   └─> UpdateStatisticsHandler
       └─> StatisticsService::update()     (Infrastructure)
```

### Full code of the flow

```php
<?php

// 1. PRESENTATION - Controller
namespace App\Presentation\Controller\Web;

final class ReservationController extends AbstractController
{
    public function __construct(
        private readonly CreateReservationUseCase $createReservation,
    ) {}

    #[Route('/reservations/create', methods: ['POST'])]
    public function create(Request $request): Response
    {
        $form = $this->createForm(ReservationFormType::class);
        $form->handleRequest($request);

        if ($form->isSubmitted() && $form->isValid()) {
            $data = $form->getData();

            // ✅ Builds a Command from the form
            $command = new CreateReservationCommand(
                sejourId: $data['sejourId'],
                clientEmail: $data['email'],
                participants: $data['participants'],
            );

            // ✅ Delegates to the use case
            $reservationId = $this->createReservation->execute($command);

            return $this->redirectToRoute('reservation_confirmation', [
                'id' => (string) $reservationId,
            ]);
        }

        return $this->render('reservation/create.html.twig', [
            'form' => $form,
        ]);
    }
}

// 2. APPLICATION - Use Case
namespace App\Application\Reservation\UseCase\CreateReservation;

final readonly class CreateReservationUseCase
{
    public function __construct(
        private ReservationRepositoryInterface $reservationRepository,
        private SejourRepositoryInterface $sejourRepository,
        private ReservationPricingService $pricingService,
        private MessageBusInterface $eventBus,
    ) {}

    public function execute(CreateReservationCommand $command): ReservationId
    {
        // ✅ Fetches the trip (Catalog BC)
        $sejour = $this->sejourRepository->findById(
            SejourId::fromString($command->sejourId)
        );

        // ✅ Creates the reservation (Domain)
        $reservation = Reservation::create(
            ReservationId::generate(),
            $sejour,
            Email::fromString($command->clientEmail)
        );

        // Adds the participants
        foreach ($command->participants as $participantData) {
            $reservation->addParticipant(
                Participant::create(
                    PersonName::fromString($participantData['nom']),
                    $participantData['age']
                )
            );
        }

        // ✅ Calculates the price (Domain Service)
        $montant = $this->pricingService->calculateTotalPrice($reservation);
        $reservation->setMontantTotal($montant);

        // ✅ Saves
        $this->reservationRepository->save($reservation);

        // ✅ Dispatches the domain events
        foreach ($reservation->pullDomainEvents() as $event) {
            $this->eventBus->dispatch($event);
        }

        return $reservation->getId();
    }
}

// 3. INFRASTRUCTURE - Event Handler
namespace App\Application\Reservation\EventHandler;

use Symfony\Component\Messenger\Attribute\AsMessageHandler;

#[AsMessageHandler]
final readonly class SendConfirmationEmailOnReservationCreated
{
    public function __construct(
        private NotificationServiceInterface $notificationService,
    ) {}

    public function __invoke(ReservationCreatedEvent $event): void
    {
        // ✅ Sends the confirmation email
        $this->notificationService->sendReservationConfirmation(
            $event->reservationId
        );
    }
}
```

---

## Dependency rules

### Validation with Deptrac

```yaml
# deptrac.yaml
deptrac:
    paths:
        - src/

    layers:
        - name: Domain
          collectors:
              - type: directory
                value: src/Domain/.*

        - name: Application
          collectors:
              - type: directory
                value: src/Application/.*

        - name: Infrastructure
          collectors:
              - type: directory
                value: src/Infrastructure/.*

        - name: Presentation
          collectors:
              - type: directory
                value: src/Presentation/.*

    ruleset:
        # ✅ Domain depends on NOTHING
        Domain: []

        # ✅ Application depends only on Domain
        Application:
            - Domain

        # ✅ Infrastructure depends on Domain and Application
        Infrastructure:
            - Domain
            - Application

        # ✅ Presentation depends on Application and Infrastructure
        Presentation:
            - Application
            - Infrastructure
            - Domain  # Only for the VOs in DTOs
```

### Running it

```bash
# Validate the architecture
vendor/bin/deptrac analyze

# Should display: ✅ All rules validated successfully
```

### Common violations

#### ❌ VIOLATION: Domain depends on Symfony

```php
<?php

namespace App\Domain\Reservation\Entity;

use Doctrine\ORM\Mapping as ORM; // ❌ VIOLATION

#[ORM\Entity] // ❌ Doctrine in the Domain
class Reservation
{
    // ...
}
```

#### ✅ FIX: separate XML mapping

```php
<?php

namespace App\Domain\Reservation\Entity;

// ✅ Pure entity
final class Reservation
{
    private ReservationId $id;
    private Money $montantTotal;
    // ...
}
```

```xml
<!-- Infrastructure/Persistence/Doctrine/Mapping/Reservation.orm.xml -->
<?xml version="1.0" encoding="UTF-8"?>
<doctrine-mapping>
    <entity name="App\Domain\Reservation\Entity\Reservation"
            table="reservation">
        <id name="id" type="reservation_id">
            <generator strategy="NONE"/>
        </id>
        <embedded name="montantTotal" class="App\Domain\Reservation\ValueObject\Money"/>
    </entity>
</doctrine-mapping>
```

---

## Validation checklist

### Before each commit

- [ ] **Domain:** No external dependency (Symfony, Doctrine)
- [ ] **Domain:** Unit testable entities
- [ ] **Application:** Use cases coordinate and hold no business logic
- [ ] **Infrastructure:** Implements the domain interfaces
- [ ] **Presentation:** Delegates to use cases
- [ ] **Deptrac:** `vendor/bin/deptrac analyze` passes
- [ ] **Tests:** Each layer tested independently

### PHPStan

```bash
# Max level + strict rules
vendor/bin/phpstan analyse -l max src/
```

### Architecture Decision Records

Document the important architectural choices in `docs/adr/`:

```markdown
# ADR-001: Using Value Objects for Money

**Status:** Accepted

**Context:**
Handling monetary amounts with precision (cents).

**Decision:**
Use a `Money` Value Object stored in cents (int).

**Consequences:**
- ✅ Guaranteed precision (no float)
- ✅ Immutability
- ✅ Type safety
- ❌ Slightly more verbose
```

---

## Resources

- **Book:** *Clean Architecture* - Robert C. Martin
- **Book:** *Domain-Driven Design* - Eric Evans
- **Book:** *Implementing Domain-Driven Design* - Vaughn Vernon
- **Article:** [Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture/)
- **Tool:** [Deptrac](https://github.com/deptrac/deptrac)

---

**Last updated:** 2025-01-26
**Version:** 1.0.0
**Author:** The Bearded Bear
