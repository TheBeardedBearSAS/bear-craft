# Clean Architecture + DDD Structure

## Overview

This document presents the **complete** directory structure for migrating the Acme Travel project to Clean Architecture + DDD.

> **References:**
> - `.claude/references/symfony/architecture.md` - Overall architecture
> - `.claude/references/symfony/ddd-patterns.md` - Detailed DDD patterns
> - `.claude/examples/aggregate-examples.md` - Aggregate examples
> - `.claude/examples/value-object-examples.md` - Value Object examples

---

## Table of Contents

1. [Complete architecture](#complete-architecture)
2. [Detailed Bounded Contexts](#detailed-bounded-contexts)
3. [Organization principles](#organization-principles)
4. [Gradual migration](#gradual-migration)
5. [File estimate](#file-estimate)

---

## Complete Architecture

### Complete src/ Structure

```
src/
├── Domain/                                    # DOMAIN LAYER (Pure PHP, 0 dependencies)
│   ├── Catalog/                              # BC: Trip catalog
│   │   ├── Entity/
│   │   │   └── Sejour.php                    # Aggregate Root
│   │   ├── ValueObject/
│   │   │   ├── SejourId.php
│   │   │   ├── Destination.php
│   │   │   ├── DateRange.php
│   │   │   ├── Price.php
│   │   │   ├── Capacity.php
│   │   │   └── SlugValue.php
│   │   ├── Repository/
│   │   │   ├── SejourRepositoryInterface.php
│   │   │   └── SejourFinderInterface.php     # For read-only queries
│   │   ├── Service/
│   │   │   ├── SejourAvailabilityService.php # Availability calculation
│   │   │   └── SejourPricingService.php      # Seasonal price calculation
│   │   ├── Event/
│   │   │   ├── SejourPublishedEvent.php
│   │   │   ├── SejourUnpublishedEvent.php
│   │   │   └── SejourCapacityChangedEvent.php
│   │   └── Exception/
│   │       ├── SejourNotFoundException.php
│   │       ├── SejourFullyBookedException.php
│   │       └── InvalidSejourException.php
│   │
│   ├── Reservation/                          # BC: Bookings
│   │   ├── Entity/
│   │   │   ├── Reservation.php               # Aggregate Root
│   │   │   └── Participant.php               # Entity (part of the Aggregate)
│   │   ├── ValueObject/
│   │   │   ├── ReservationId.php
│   │   │   ├── ParticipantId.php
│   │   │   ├── ReservationStatus.php         # Enum: EN_ATTENTE, CONFIRMEE, ANNULEE
│   │   │   ├── Money.php
│   │   │   ├── PersonName.php
│   │   │   ├── Gender.php                    # Enum: MALE, FEMALE, OTHER
│   │   │   ├── MedicalInfo.php               # Encrypted medical data
│   │   │   └── EmergencyContact.php
│   │   ├── Repository/
│   │   │   ├── ReservationRepositoryInterface.php
│   │   │   └── ReservationFinderInterface.php
│   │   ├── Service/
│   │   │   ├── ReservationPricingService.php # Total price calculation
│   │   │   ├── ReservationValidator.php      # Business rule validation
│   │   │   └── DiscountCalculator.php        # Discount calculation
│   │   ├── Pricing/                          # Subdomain: discount policies
│   │   │   ├── DiscountPolicyInterface.php
│   │   │   └── Policy/
│   │   │       ├── FamilyDiscountPolicy.php  # Large family discount
│   │   │       ├── EarlyBookingDiscountPolicy.php
│   │   │       ├── ChildDiscountPolicy.php   # -50% children
│   │   │       └── InfantDiscountPolicy.php  # Free < 3 years old
│   │   ├── Event/
│   │   │   ├── ReservationCreatedEvent.php
│   │   │   ├── ReservationConfirmedEvent.php
│   │   │   ├── ReservationCancelledEvent.php
│   │   │   ├── ParticipantAddedEvent.php
│   │   │   └── ParticipantRemovedEvent.php
│   │   ├── Specification/
│   │   │   ├── ConfirmedReservationSpecification.php
│   │   │   ├── HighAmountReservationSpecification.php
│   │   │   └── PendingPaymentSpecification.php
│   │   └── Exception/
│   │       ├── ReservationNotFoundException.php
│   │       ├── InvalidReservationException.php
│   │       ├── ParticipantNotFoundException.php
│   │       └── MaxParticipantsExceededException.php
│   │
│   ├── Notification/                         # BC: Notifications
│   │   ├── Service/
│   │   │   └── NotificationServiceInterface.php
│   │   ├── ValueObject/
│   │   │   ├── EmailTemplate.php             # Enum: CONFIRMATION, CANCELLATION
│   │   │   ├── NotificationChannel.php       # Enum: EMAIL, SMS (future)
│   │   │   └── NotificationStatus.php        # Enum: PENDING, SENT, FAILED
│   │   ├── Event/
│   │   │   ├── NotificationSentEvent.php
│   │   │   └── NotificationFailedEvent.php
│   │   └── Exception/
│   │       └── NotificationFailedException.php
│   │
│   └── Shared/                               # SHARED KERNEL (shared between BCs)
│       ├── ValueObject/
│       │   ├── Email.php                     # Email validation
│       │   ├── PhoneNumber.php               # FR format: +33 or 06/07
│       │   ├── PostalAddress.php             # Complete postal address
│       │   ├── PersonName.php                # Last name + first name
│       │   └── DateTimeValueObject.php       # DateTimeImmutable wrapper
│       ├── Exception/
│       │   ├── DomainException.php           # Base exception
│       │   ├── ValidationException.php
│       │   └── NotFoundException.php
│       └── Interface/
│           ├── AggregateRootInterface.php    # Marker interface
│           ├── DomainEventInterface.php      # getOccurredOn()
│           └── ValueObjectInterface.php      # equals()
│
├── Application/                              # APPLICATION LAYER (Use Cases)
│   ├── Reservation/
│   │   ├── UseCase/
│   │   │   ├── CreateReservation/
│   │   │   │   ├── CreateReservationUseCase.php
│   │   │   │   ├── CreateReservationCommand.php
│   │   │   │   └── CreateReservationCommandHandler.php
│   │   │   ├── ConfirmReservation/
│   │   │   │   ├── ConfirmReservationUseCase.php
│   │   │   │   ├── ConfirmReservationCommand.php
│   │   │   │   └── ConfirmReservationCommandHandler.php
│   │   │   ├── CancelReservation/
│   │   │   │   ├── CancelReservationUseCase.php
│   │   │   │   ├── CancelReservationCommand.php
│   │   │   │   └── CancelReservationCommandHandler.php
│   │   │   ├── AddParticipant/
│   │   │   │   ├── AddParticipantUseCase.php
│   │   │   │   └── AddParticipantCommand.php
│   │   │   └── RemoveParticipant/
│   │   │       ├── RemoveParticipantUseCase.php
│   │   │       └── RemoveParticipantCommand.php
│   │   ├── Query/                            # CQRS: Read side
│   │   │   ├── GetReservationDetails/
│   │   │   │   ├── GetReservationDetailsQuery.php
│   │   │   │   ├── GetReservationDetailsQueryHandler.php
│   │   │   │   └── ReservationDetailsDTO.php
│   │   │   ├── ListReservations/
│   │   │   │   ├── ListReservationsQuery.php
│   │   │   │   ├── ListReservationsQueryHandler.php
│   │   │   │   └── ReservationListItemDTO.php
│   │   │   └── GetReservationStats/
│   │   │       ├── GetReservationStatsQuery.php
│   │   │       └── ReservationStatsDTO.php
│   │   └── EventHandler/
│   │       ├── SendConfirmationEmailOnReservationConfirmed.php
│   │       ├── SendCancellationEmailOnReservationCancelled.php
│   │       ├── UpdateSejourCapacityOnReservationConfirmed.php
│   │       └── UpdateStatisticsOnReservationCreated.php
│   │
│   ├── Catalog/
│   │   ├── UseCase/
│   │   │   ├── PublishSejour/
│   │   │   │   ├── PublishSejourUseCase.php
│   │   │   │   └── PublishSejourCommand.php
│   │   │   ├── UnpublishSejour/
│   │   │   │   ├── UnpublishSejourUseCase.php
│   │   │   │   └── UnpublishSejourCommand.php
│   │   │   └── UpdateSejourCapacity/
│   │   │       ├── UpdateSejourCapacityUseCase.php
│   │   │       └── UpdateSejourCapacityCommand.php
│   │   ├── Query/
│   │   │   ├── SearchSejours/
│   │   │   │   ├── SearchSejoursQuery.php
│   │   │   │   ├── SearchSejoursQueryHandler.php
│   │   │   │   └── SejourSearchResultDTO.php
│   │   │   └── GetSejourDetails/
│   │   │       ├── GetSejourDetailsQuery.php
│   │   │       └── SejourDetailsDTO.php
│   │   └── EventHandler/
│   │       └── InvalidateCacheOnSejourPublished.php
│   │
│   └── Notification/
│       ├── UseCase/
│       │   └── SendEmail/
│       │       ├── SendEmailUseCase.php
│       │       └── SendEmailCommand.php
│       └── EventHandler/
│           └── LogNotificationFailure.php
│
├── Infrastructure/                           # INFRASTRUCTURE LAYER (Technical)
│   ├── Persistence/
│   │   ├── Doctrine/
│   │   │   ├── Repository/
│   │   │   │   ├── DoctrineReservationRepository.php
│   │   │   │   ├── DoctrineReservationFinder.php
│   │   │   │   ├── DoctrineSejourRepository.php
│   │   │   │   └── DoctrineSejourFinder.php
│   │   │   ├── Type/                         # Custom Doctrine Types
│   │   │   │   ├── EmailType.php
│   │   │   │   ├── MoneyType.php
│   │   │   │   ├── ReservationIdType.php
│   │   │   │   ├── SejourIdType.php
│   │   │   │   ├── ParticipantIdType.php
│   │   │   │   ├── PhoneNumberType.php
│   │   │   │   ├── ReservationStatusType.php
│   │   │   │   └── GenderType.php
│   │   │   ├── Mapping/                      # XML/YAML mappings (no annotations)
│   │   │   │   ├── Reservation.orm.xml
│   │   │   │   ├── Participant.orm.xml
│   │   │   │   └── Sejour.orm.xml
│   │   │   └── Migration/                    # Doctrine migrations
│   │   │       └── Version20250126000000.php
│   │   └── InMemory/                         # For unit tests
│   │       ├── InMemoryReservationRepository.php
│   │       └── InMemorySejourRepository.php
│   │
│   ├── Notification/
│   │   ├── EmailNotificationService.php      # NotificationServiceInterface implementation
│   │   ├── Mailer/
│   │   │   ├── SymfonyMailerAdapter.php
│   │   │   └── Template/
│   │   │       ├── ReservationConfirmationTemplate.php
│   │   │       ├── ReservationCancellationTemplate.php
│   │   │       └── AdminNotificationTemplate.php
│   │   └── Message/                          # Symfony Messenger
│   │       ├── SendReservationConfirmationEmail.php
│   │       ├── SendReservationCancellationEmail.php
│   │       └── Handler/
│   │           ├── SendReservationConfirmationEmailHandler.php
│   │           └── SendReservationCancellationEmailHandler.php
│   │
│   ├── Cache/
│   │   ├── RedisSejourCacheAdapter.php
│   │   ├── RedisReservationCacheAdapter.php
│   │   └── RedisCacheWarmer.php
│   │
│   ├── EventBus/
│   │   ├── SymfonyEventBusAdapter.php        # Symfony EventDispatcher wrapper
│   │   └── Middleware/
│   │       └── DomainEventDispatcherMiddleware.php
│   │
│   ├── Http/
│   │   └── Client/
│   │       └── ExternalApiClient.php         # For future integrations
│   │
│   └── Security/
│       ├── Encryption/
│       │   ├── MedicalDataEncryptor.php      # Medical data encryption (GDPR)
│       │   └── EncryptionKeyProvider.php
│       └── Voter/
│           └── ReservationVoter.php          # Symfony security voters
│
└── Presentation/                             # PRESENTATION LAYER (UI)
    ├── Controller/
    │   ├── Web/
    │   │   ├── HomeController.php
    │   │   ├── SejourController.php          # Trip list and details
    │   │   ├── ReservationController.php     # Booking form
    │   │   └── AvantApresController.php      # Before/After page
    │   ├── Api/                              # REST API (future)
    │   │   ├── ReservationApiController.php
    │   │   └── SejourApiController.php
    │   └── Admin/
    │       ├── DashboardController.php       # EasyAdmin Dashboard
    │       ├── ReservationCrudController.php
    │       ├── ParticipantCrudController.php
    │       ├── SejourCrudController.php
    │       └── AvisSejourCrudController.php
    │
    ├── Form/
    │   ├── ReservationFormType.php
    │   ├── ParticipantType.php
    │   └── DataTransformer/
    │       ├── MoneyTransformer.php
    │       └── EmailTransformer.php
    │
    ├── Twig/
    │   ├── Component/
    │   │   ├── ReservationForm.php           # LiveComponent
    │   │   └── SejourCard.php
    │   ├── Extension/
    │   │   ├── MoneyExtension.php            # {{ money|euros }}
    │   │   └── DateRangeExtension.php
    │   └── Runtime/
    │       └── SejourRuntime.php
    │
    ├── Command/                              # CLI Symfony Console
    │   ├── ImportSejoursCommand.php
    │   ├── SendPendingNotificationsCommand.php
    │   └── GenerateReservationReportCommand.php
    │
    └── Validator/                            # Symfony Validator constraints
        ├── Constraints/
        │   ├── ValidReservation.php
        │   ├── ValidParticipant.php
        │   └── ValidSejourDates.php
        └── ConstraintsValidator/
            ├── ValidReservationValidator.php
            ├── ValidParticipantValidator.php
            └── ValidSejourDatesValidator.php
```

---

## Detailed Bounded Contexts

### 1. Catalog (Trip Catalog)

**Responsibility:** Management of the catalog of trips, destinations, prices and availability.

**Ubiquitous Language:**
- **Séjour** (trip): Organized journey with dates, destination, capacity
- **Destination**: Location of the trip (city, country, region)
- **Capacité** (capacity): Number of available places
- **Tarif** (price): Price per person depending on the season
- **Publication**: Making a trip visible/bookable

**Entities:**
- `Sejour` (Aggregate Root)

**Value Objects:**
- `SejourId`, `Destination`, `DateRange`, `Price`, `Capacity`, `SlugValue`

**Domain Services:**
- `SejourAvailabilityService`: Remaining places calculation
- `SejourPricingService`: Seasonal price calculation

**Events:**
- `SejourPublishedEvent`, `SejourUnpublishedEvent`, `SejourCapacityChangedEvent`

**Use Cases:**
- Publish a trip
- Withdraw a trip from sale
- Update the capacity
- Search for trips (Query)

---

### 2. Reservation (Bookings)

**Responsibility:** Complete management of bookings and participants.

**Ubiquitous Language:**
- **Réservation** (booking): Request to take part in a trip
- **Participant**: Registered person (identity, medical information)
- **Statut** (status): EN_ATTENTE, CONFIRMEE, ANNULEE, TERMINEE
- **Montant** (amount): Total price calculated with discounts
- **Remise** (discount): Reduction (large family, early booking, child)

**Entities:**
- `Reservation` (Aggregate Root)
- `Participant` (Entity, part of the Aggregate)

**Value Objects:**
- `ReservationId`, `ParticipantId`, `ReservationStatus`, `Money`, `PersonName`, `Gender`, `MedicalInfo`, `EmergencyContact`

**Domain Services:**
- `ReservationPricingService`: Total price calculation
- `ReservationValidator`: Business rule validation
- `DiscountCalculator`: Discount calculation

**Pricing Policies:**
- `FamilyDiscountPolicy`: -10% if 3+ participants
- `EarlyBookingDiscountPolicy`: -15% if booked > 2 months in advance
- `ChildDiscountPolicy`: -50% for children (< 18 years old)
- `InfantDiscountPolicy`: Free for babies (< 3 years old)

**Events:**
- `ReservationCreatedEvent`, `ReservationConfirmedEvent`, `ReservationCancelledEvent`
- `ParticipantAddedEvent`, `ParticipantRemovedEvent`

**Use Cases:**
- Create a booking
- Confirm a booking
- Cancel a booking
- Add/Remove a participant
- View booking details (Query)
- List bookings with filters (Query)

---

### 3. Notification (Notifications)

**Responsibility:** Sending emails and notifications to customers and admins.

**Ubiquitous Language:**
- **Notification**: Message sent to a recipient
- **Template**: Message model (confirmation, cancellation)
- **Canal** (channel): Email (SMS in the future)
- **Statut** (status): PENDING, SENT, FAILED

**Value Objects:**
- `EmailTemplate`, `NotificationChannel`, `NotificationStatus`

**Services:**
- `NotificationServiceInterface` (Domain)
- `EmailNotificationService` (Infrastructure)

**Events:**
- `NotificationSentEvent`, `NotificationFailedEvent`

**Use Cases:**
- Send a confirmation email
- Send a cancellation email
- Send an admin notification (new booking)

---

## Organization Principles

### 1. Dependency Rule

```
Domain (0 dependencies)
  ↑
Application (depends on Domain)
  ↑
Infrastructure (depends on Domain + Application)
  ↑
Presentation (depends on Application + Infrastructure)
```

### 2. Testability by Layer

| Layer | Test type | Isolation |
|--------|-------------|-----------|
| **Domain** | Unit (PHPUnit) | Complete (0 dependencies) |
| **Application** | Integration (mocks) | Use Cases with mock repos |
| **Infrastructure** | Integration (DB) | With a test database |
| **Presentation** | Functional (Behat) | E2E with a browser |

### 3. Strict Naming

| Type | Suffix | Example |
|------|---------|---------|
| Aggregate Root | None | `Reservation`, `Sejour` |
| Entity | None | `Participant` |
| Value Object | None | `Money`, `Email`, `ReservationId` |
| Repository Interface | `Interface` | `ReservationRepositoryInterface` |
| Repository Impl | `Repository` | `DoctrineReservationRepository` |
| Finder Interface | `Interface` | `ReservationFinderInterface` |
| Finder Impl | `Finder` | `DoctrineReservationFinder` |
| Domain Service | `Service` | `ReservationPricingService` |
| Use Case | `UseCase` | `CreateReservationUseCase` |
| Command | `Command` | `CreateReservationCommand` |
| Query | `Query` | `GetReservationDetailsQuery` |
| Handler | `Handler` or `QueryHandler` | `CreateReservationCommandHandler` |
| Event | `Event` | `ReservationConfirmedEvent` |
| DTO | `DTO` | `ReservationDetailsDTO` |
| Exception | `Exception` | `ReservationNotFoundException` |

---

## Gradual Migration

### Phase 1: Shared Kernel (Week 1)

Create the shared Value Objects first:

```
Domain/Shared/ValueObject/
├── Email.php
├── PhoneNumber.php
├── PersonName.php
└── PostalAddress.php
```

**Benefit:** Immediately usable in the existing code.

### Phase 2: Reservation Bounded Context (Weeks 2-3)

Migrate `Reservation` and `Participant` to DDD:

1. Create `Domain/Reservation/Entity/` with the Aggregate Root
2. Create the Value Objects (`ReservationId`, `Money`, `ReservationStatus`)
3. Create the Repository Interface
4. Implement `Infrastructure/Persistence/Doctrine/Repository/`
5. Migrate the Use Cases

### Phase 3: Catalog Bounded Context (Week 4)

Migrate `Sejour`:

1. Create `Domain/Catalog/Entity/Sejour.php`
2. Create the Value Objects (`SejourId`, `Destination`, `DateRange`)
3. Domain Services (`SejourAvailabilityService`)

### Phase 4: Application Layer (Weeks 5-6)

Create the Use Cases:

- Commands (write): `CreateReservation`, `ConfirmReservation`, etc.
- Queries (read): `GetReservationDetails`, `ListReservations`
- Event Handlers

### Phase 5: Notification Bounded Context (Week 7)

Migrate the notification system:

- Async with Symfony Messenger
- Domain Events → Event Handlers → Notifications

---

## File Estimate

### Number of Files per Layer

| Layer | Directory | Estimated files |
|--------|-----------|------------------|
| **Domain** | | **~120 files** |
| | Domain/Catalog/ | 15 |
| | Domain/Reservation/ | 35 |
| | Domain/Notification/ | 10 |
| | Domain/Shared/ | 15 |
| **Application** | | **~50 files** |
| | Application/Reservation/ | 30 |
| | Application/Catalog/ | 15 |
| | Application/Notification/ | 5 |
| **Infrastructure** | | **~40 files** |
| | Infrastructure/Persistence/ | 20 |
| | Infrastructure/Notification/ | 10 |
| | Infrastructure/Cache/ | 3 |
| | Infrastructure/EventBus/ | 2 |
| | Infrastructure/Security/ | 5 |
| **Presentation** | | **~30 files** |
| | Presentation/Controller/ | 10 |
| | Presentation/Form/ | 5 |
| | Presentation/Twig/ | 8 |
| | Presentation/Command/ | 3 |
| | Presentation/Validator/ | 4 |
| **TOTAL** | | **~240 files** |

### Current Code vs Clean Architecture Ratio

- **Current code:** ~50 files (classic MVC)
- **Clean Architecture:** ~240 files
- **Ratio:** 5x more files

**Why?**
- Strict separation of responsibilities
- Interfaces + implementations
- CQRS Commands/Queries
- Explicit Value Objects
- Dedicated Event Handlers

**Benefits:**
- ✅ Complete unit testability
- ✅ Easier evolution
- ✅ Simplified maintenance (SRP)
- ✅ Protected business logic
- ✅ Gradual migration possible

---

## Architecture Validation

### Deptrac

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

        # ✅ Presentation depends on everything
        Presentation:
            - Application
            - Infrastructure
            - Domain  # For VOs in DTOs
```

**Command:**
```bash
make deptrac
```

---

## Migration Checklist

### Before Creating a New File

- [ ] **Layer:** Identify the correct layer (Domain/Application/Infrastructure/Presentation)
- [ ] **Bounded Context:** Identify the BC (Catalog, Reservation, Notification, Shared)
- [ ] **Type:** Entity, VO, Service, Repository, UseCase, etc.
- [ ] **Naming:** Respect the mandatory suffix
- [ ] **Dependencies:** Check the dependency rule
- [ ] **Tests:** Create the unit test BEFORE implementation (TDD)

### After Creation

- [ ] **PHPStan:** `make phpstan` (max level)
- [ ] **CS-Fixer:** `make cs-fix`
- [ ] **Deptrac:** `make deptrac`
- [ ] **Tests:** `make test`
- [ ] **Coverage:** Check coverage > 80%

---

**Creation date:** 2025-11-26
**Version:** 1.0.0
**Author:** The Bearded Bear
