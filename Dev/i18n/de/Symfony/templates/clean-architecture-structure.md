# Clean-Architecture- und DDD-Struktur

## Überblick

Dieses Dokument zeigt die **vollständige** Verzeichnisstruktur für die Migration des Projekts Acme Travel zu Clean Architecture + DDD.

> **Referenzen:**
> - `.claude/references/symfony/architecture.md` - Gesamtarchitektur
> - `.claude/references/symfony/ddd-patterns.md` - DDD-Patterns im Detail
> - `.claude/examples/aggregate-examples.md` - Aggregate-Beispiele
> - `.claude/examples/value-object-examples.md` - Value-Object-Beispiele

---

## Inhaltsverzeichnis

1. [Vollständige Architektur](#vollständige-architektur)
2. [Bounded Contexts im Detail](#bounded-contexts-im-detail)
3. [Organisationsprinzipien](#organisationsprinzipien)
4. [Schrittweise Migration](#schrittweise-migration)
5. [Geschätzte Dateianzahl](#geschätzte-dateianzahl)

---

## Vollständige Architektur

### Vollständige src/-Struktur

```
src/
├── Domain/                                    # DOMÄNENSCHICHT (reines PHP, 0 Abhängigkeiten)
│   ├── Catalog/                              # BC: Reisekatalog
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
│   │   │   └── SejourFinderInterface.php     # Für reine Lese-Queries
│   │   ├── Service/
│   │   │   ├── SejourAvailabilityService.php # Berechnung der Verfügbarkeit
│   │   │   └── SejourPricingService.php      # Berechnung der Saisonpreise
│   │   ├── Event/
│   │   │   ├── SejourPublishedEvent.php
│   │   │   ├── SejourUnpublishedEvent.php
│   │   │   └── SejourCapacityChangedEvent.php
│   │   └── Exception/
│   │       ├── SejourNotFoundException.php
│   │       ├── SejourFullyBookedException.php
│   │       └── InvalidSejourException.php
│   │
│   ├── Reservation/                          # BC: Buchungen
│   │   ├── Entity/
│   │   │   ├── Reservation.php               # Aggregate Root
│   │   │   └── Participant.php               # Entity (Teil des Aggregate)
│   │   ├── ValueObject/
│   │   │   ├── ReservationId.php
│   │   │   ├── ParticipantId.php
│   │   │   ├── ReservationStatus.php         # Enum: EN_ATTENTE, CONFIRMEE, ANNULEE
│   │   │   ├── Money.php
│   │   │   ├── PersonName.php
│   │   │   ├── Gender.php                    # Enum: MALE, FEMALE, OTHER
│   │   │   ├── MedicalInfo.php               # Verschlüsselte medizinische Daten
│   │   │   └── EmergencyContact.php
│   │   ├── Repository/
│   │   │   ├── ReservationRepositoryInterface.php
│   │   │   └── ReservationFinderInterface.php
│   │   ├── Service/
│   │   │   ├── ReservationPricingService.php # Berechnung des Gesamtpreises
│   │   │   ├── ReservationValidator.php      # Prüfung der Geschäftsregeln
│   │   │   └── DiscountCalculator.php        # Berechnung der Rabatte
│   │   ├── Pricing/                          # Subdomäne: Rabattregeln
│   │   │   ├── DiscountPolicyInterface.php
│   │   │   └── Policy/
│   │   │       ├── FamilyDiscountPolicy.php  # Rabatt für kinderreiche Familien
│   │   │       ├── EarlyBookingDiscountPolicy.php
│   │   │       ├── ChildDiscountPolicy.php   # -50 % für Kinder
│   │   │       └── InfantDiscountPolicy.php  # Kostenlos < 3 Jahre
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
│   ├── Notification/                         # BC: Benachrichtigungen
│   │   ├── Service/
│   │   │   └── NotificationServiceInterface.php
│   │   ├── ValueObject/
│   │   │   ├── EmailTemplate.php             # Enum: CONFIRMATION, CANCELLATION
│   │   │   ├── NotificationChannel.php       # Enum: EMAIL, SMS (zukünftig)
│   │   │   └── NotificationStatus.php        # Enum: PENDING, SENT, FAILED
│   │   ├── Event/
│   │   │   ├── NotificationSentEvent.php
│   │   │   └── NotificationFailedEvent.php
│   │   └── Exception/
│   │       └── NotificationFailedException.php
│   │
│   └── Shared/                               # SHARED KERNEL (von den BCs gemeinsam genutzt)
│       ├── ValueObject/
│       │   ├── Email.php                     # E-Mail-Validierung
│       │   ├── PhoneNumber.php               # FR-Format: +33 oder 06/07
│       │   ├── PostalAddress.php             # Vollständige Postanschrift
│       │   ├── PersonName.php                # Nachname + Vorname
│       │   └── DateTimeValueObject.php       # Wrapper um DateTimeImmutable
│       ├── Exception/
│       │   ├── DomainException.php           # Basis-Exception
│       │   ├── ValidationException.php
│       │   └── NotFoundException.php
│       └── Interface/
│           ├── AggregateRootInterface.php    # Marker interface
│           ├── DomainEventInterface.php      # getOccurredOn()
│           └── ValueObjectInterface.php      # equals()
│
├── Application/                              # ANWENDUNGSSCHICHT (Use Cases)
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
├── Infrastructure/                           # INFRASTRUKTURSCHICHT (Technik)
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
│   │   │   ├── Mapping/                      # XML/YAML-Mappings (keine Annotations)
│   │   │   │   ├── Reservation.orm.xml
│   │   │   │   ├── Participant.orm.xml
│   │   │   │   └── Sejour.orm.xml
│   │   │   └── Migration/                    # Doctrine-Migrationen
│   │   │       └── Version20250126000000.php
│   │   └── InMemory/                         # Für Unit-Tests
│   │       ├── InMemoryReservationRepository.php
│   │       └── InMemorySejourRepository.php
│   │
│   ├── Notification/
│   │   ├── EmailNotificationService.php      # Implementierung von NotificationServiceInterface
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
│   │   ├── SymfonyEventBusAdapter.php        # Wrapper um den Symfony EventDispatcher
│   │   └── Middleware/
│   │       └── DomainEventDispatcherMiddleware.php
│   │
│   ├── Http/
│   │   └── Client/
│   │       └── ExternalApiClient.php         # Für zukünftige Integrationen
│   │
│   └── Security/
│       ├── Encryption/
│       │   ├── MedicalDataEncryptor.php      # Verschlüsselung medizinischer Daten (DSGVO)
│       │   └── EncryptionKeyProvider.php
│       └── Voter/
│           └── ReservationVoter.php          # Symfony Security Voters
│
└── Presentation/                             # PRÄSENTATIONSSCHICHT (UI)
    ├── Controller/
    │   ├── Web/
    │   │   ├── HomeController.php
    │   │   ├── SejourController.php          # Reiseliste und Reisedetails
    │   │   ├── ReservationController.php     # Buchungsformular
    │   │   └── AvantApresController.php      # Vorher/Nachher-Seite
    │   ├── Api/                              # REST API (zukünftig)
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
    └── Validator/                            # Constraints des Symfony Validator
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

## Bounded Contexts im Detail

### 1. Catalog (Reisekatalog)

**Verantwortlichkeit:** Verwaltung des Katalogs mit Reisen, Reisezielen, Preisen und Verfügbarkeiten.

**Ubiquitous Language:**
- **Séjour** (Reise): Organisierte Reise mit Terminen, Reiseziel und Kapazität
- **Destination** (Reiseziel): Ort der Reise (Stadt, Land, Region)
- **Capacité** (Kapazität): Anzahl verfügbarer Plätze
- **Tarif** (Preis): Preis pro Person je nach Saison
- **Publication** (Veröffentlichung): Eine Reise sichtbar/buchbar machen

**Entities:**
- `Sejour` (Aggregate Root)

**Value Objects:**
- `SejourId`, `Destination`, `DateRange`, `Price`, `Capacity`, `SlugValue`

**Domain Services:**
- `SejourAvailabilityService`: Berechnung der verbleibenden Plätze
- `SejourPricingService`: Berechnung der Saisonpreise

**Events:**
- `SejourPublishedEvent`, `SejourUnpublishedEvent`, `SejourCapacityChangedEvent`

**Use Cases:**
- Eine Reise veröffentlichen
- Eine Reise aus dem Verkauf nehmen
- Die Kapazität aktualisieren
- Reisen suchen (Query)

---

### 2. Reservation (Buchungen)

**Verantwortlichkeit:** Vollständige Verwaltung der Buchungen und Teilnehmer.

**Ubiquitous Language:**
- **Réservation** (Buchung): Anmeldung zur Teilnahme an einer Reise
- **Participant** (Teilnehmer): Angemeldete Person (Identität, medizinische Angaben)
- **Statut** (Status): EN_ATTENTE, CONFIRMEE, ANNULEE, TERMINEE
- **Montant** (Betrag): Gesamtpreis nach Abzug der Rabatte
- **Remise** (Rabatt): Ermäßigung (kinderreiche Familie, Frühbücher, Kind)

**Entities:**
- `Reservation` (Aggregate Root)
- `Participant` (Entity, Teil des Aggregate)

**Value Objects:**
- `ReservationId`, `ParticipantId`, `ReservationStatus`, `Money`, `PersonName`, `Gender`, `MedicalInfo`, `EmergencyContact`

**Domain Services:**
- `ReservationPricingService`: Berechnung des Gesamtpreises
- `ReservationValidator`: Prüfung der Geschäftsregeln
- `DiscountCalculator`: Berechnung der Rabatte

**Pricing Policies:**
- `FamilyDiscountPolicy`: -10 % ab 3 Teilnehmern
- `EarlyBookingDiscountPolicy`: -15 % bei Buchung mehr als 2 Monate im Voraus
- `ChildDiscountPolicy`: -50 % für Kinder (< 18 Jahre)
- `InfantDiscountPolicy`: Kostenlos für Babys (< 3 Jahre)

**Events:**
- `ReservationCreatedEvent`, `ReservationConfirmedEvent`, `ReservationCancelledEvent`
- `ParticipantAddedEvent`, `ParticipantRemovedEvent`

**Use Cases:**
- Eine Buchung anlegen
- Eine Buchung bestätigen
- Eine Buchung stornieren
- Einen Teilnehmer hinzufügen/entfernen
- Buchungsdetails einsehen (Query)
- Buchungen mit Filtern auflisten (Query)

---

### 3. Notification (Benachrichtigungen)

**Verantwortlichkeit:** Versand von E-Mails und Benachrichtigungen an Kunden und Admins.

**Ubiquitous Language:**
- **Notification** (Benachrichtigung): Nachricht an einen Empfänger
- **Template** (Vorlage): Nachrichtenvorlage (Bestätigung, Stornierung)
- **Canal** (Kanal): E-Mail (SMS zukünftig)
- **Statut** (Status): PENDING, SENT, FAILED

**Value Objects:**
- `EmailTemplate`, `NotificationChannel`, `NotificationStatus`

**Services:**
- `NotificationServiceInterface` (Domain)
- `EmailNotificationService` (Infrastructure)

**Events:**
- `NotificationSentEvent`, `NotificationFailedEvent`

**Use Cases:**
- Bestätigungs-E-Mail versenden
- Stornierungs-E-Mail versenden
- Admin-Benachrichtigung versenden (neue Buchung)

---

## Organisationsprinzipien

### 1. Abhängigkeitsregel

```
Domain (0 Abhängigkeiten)
  ↑
Application (hängt von Domain ab)
  ↑
Infrastructure (hängt von Domain + Application ab)
  ↑
Presentation (hängt von Application + Infrastructure ab)
```

### 2. Testbarkeit je Schicht

| Schicht | Testart | Isolation |
|--------|-------------|-----------|
| **Domain** | Unit (PHPUnit) | Vollständig (0 Abhängigkeiten) |
| **Application** | Integration (mocks) | Use Cases mit gemockten Repositories |
| **Infrastructure** | Integration (DB) | Mit Testdatenbank |
| **Presentation** | Functional (Behat) | E2E mit Browser |

### 3. Strikte Benennung

| Typ | Suffix | Beispiel |
|------|---------|---------|
| Aggregate Root | Keines | `Reservation`, `Sejour` |
| Entity | Keines | `Participant` |
| Value Object | Keines | `Money`, `Email`, `ReservationId` |
| Repository Interface | `Interface` | `ReservationRepositoryInterface` |
| Repository Impl | `Repository` | `DoctrineReservationRepository` |
| Finder Interface | `Interface` | `ReservationFinderInterface` |
| Finder Impl | `Finder` | `DoctrineReservationFinder` |
| Domain Service | `Service` | `ReservationPricingService` |
| Use Case | `UseCase` | `CreateReservationUseCase` |
| Command | `Command` | `CreateReservationCommand` |
| Query | `Query` | `GetReservationDetailsQuery` |
| Handler | `Handler` oder `QueryHandler` | `CreateReservationCommandHandler` |
| Event | `Event` | `ReservationConfirmedEvent` |
| DTO | `DTO` | `ReservationDetailsDTO` |
| Exception | `Exception` | `ReservationNotFoundException` |

---

## Schrittweise Migration

### Phase 1: Shared Kernel (Woche 1)

Zuerst die gemeinsam genutzten Value Objects erstellen:

```
Domain/Shared/ValueObject/
├── Email.php
├── PhoneNumber.php
├── PersonName.php
└── PostalAddress.php
```

**Vorteil:** Sofort im bestehenden Code verwendbar.

### Phase 2: Reservation Bounded Context (Woche 2-3)

`Reservation` und `Participant` auf DDD umstellen:

1. `Domain/Reservation/Entity/` mit Aggregate Root anlegen
2. Value Objects erstellen (`ReservationId`, `Money`, `ReservationStatus`)
3. Repository Interface erstellen
4. `Infrastructure/Persistence/Doctrine/Repository/` implementieren
5. Use Cases migrieren

### Phase 3: Catalog Bounded Context (Woche 4)

`Sejour` migrieren:

1. `Domain/Catalog/Entity/Sejour.php` anlegen
2. Value Objects erstellen (`SejourId`, `Destination`, `DateRange`)
3. Domain Services (`SejourAvailabilityService`)

### Phase 4: Application Layer (Woche 5-6)

Die Use Cases erstellen:

- Commands (write): `CreateReservation`, `ConfirmReservation`, etc.
- Queries (read): `GetReservationDetails`, `ListReservations`
- Event Handlers

### Phase 5: Notification Bounded Context (Woche 7)

Das Benachrichtigungssystem migrieren:

- Asynchron mit Symfony Messenger
- Domain Events → Event Handlers → Notifications

---

## Geschätzte Dateianzahl

### Anzahl der Dateien je Schicht

| Schicht | Verzeichnis | Geschätzte Dateien |
|--------|-----------|------------------|
| **Domain** | | **~120 Dateien** |
| | Domain/Catalog/ | 15 |
| | Domain/Reservation/ | 35 |
| | Domain/Notification/ | 10 |
| | Domain/Shared/ | 15 |
| **Application** | | **~50 Dateien** |
| | Application/Reservation/ | 30 |
| | Application/Catalog/ | 15 |
| | Application/Notification/ | 5 |
| **Infrastructure** | | **~40 Dateien** |
| | Infrastructure/Persistence/ | 20 |
| | Infrastructure/Notification/ | 10 |
| | Infrastructure/Cache/ | 3 |
| | Infrastructure/EventBus/ | 2 |
| | Infrastructure/Security/ | 5 |
| **Presentation** | | **~30 Dateien** |
| | Presentation/Controller/ | 10 |
| | Presentation/Form/ | 5 |
| | Presentation/Twig/ | 8 |
| | Presentation/Command/ | 3 |
| | Presentation/Validator/ | 4 |
| **TOTAL** | | **~240 Dateien** |

### Verhältnis aktueller Code zu Clean Architecture

- **Aktueller Code:** ~50 Dateien (klassisches MVC)
- **Clean Architecture:** ~240 Dateien
- **Verhältnis:** 5-mal so viele Dateien

**Warum?**
- Strikte Trennung der Verantwortlichkeiten
- Interfaces + Implementierungen
- CQRS Commands/Queries
- Explizite Value Objects
- Eigene Event Handlers

**Vorteile:**
- ✅ Vollständige Testbarkeit mit Unit-Tests
- ✅ Leichtere Weiterentwicklung
- ✅ Einfachere Wartung (SRP)
- ✅ Geschützte Fachlogik
- ✅ Schrittweise Migration möglich

---

## Validierung der Architektur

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
        # ✅ Domain hängt von NICHTS ab
        Domain: []

        # ✅ Application hängt nur von Domain ab
        Application:
            - Domain

        # ✅ Infrastructure hängt von Domain und Application ab
        Infrastructure:
            - Domain
            - Application

        # ✅ Presentation hängt von allem ab
        Presentation:
            - Application
            - Infrastructure
            - Domain  # Für VOs in DTOs
```

**Befehl:**
```bash
make deptrac
```

---

## Checkliste Migration

### Vor dem Anlegen einer neuen Datei

- [ ] **Schicht:** Die richtige Schicht bestimmen (Domain/Application/Infrastructure/Presentation)
- [ ] **Bounded Context:** Den BC bestimmen (Catalog, Reservation, Notification, Shared)
- [ ] **Typ:** Entity, VO, Service, Repository, UseCase usw.
- [ ] **Benennung:** Das vorgeschriebene Suffix einhalten
- [ ] **Abhängigkeiten:** Die Abhängigkeitsregel prüfen
- [ ] **Tests:** Den Unit-Test VOR der Implementierung schreiben (TDD)

### Nach dem Anlegen

- [ ] **PHPStan:** `make phpstan` (höchstes Level)
- [ ] **CS-Fixer:** `make cs-fix`
- [ ] **Deptrac:** `make deptrac`
- [ ] **Tests:** `make test`
- [ ] **Coverage:** Coverage > 80 % prüfen

---

**Erstellungsdatum:** 2025-11-26
**Version:** 1.0.0
**Autor:** The Bearded Bear
