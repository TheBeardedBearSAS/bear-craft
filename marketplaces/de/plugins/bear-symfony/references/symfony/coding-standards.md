# Code-Standards

> **Stack-Referenz:** Symfony 8.2 / PHP 8.5+ | API Platform 5.0 | JsonStreamer (Symfony 8.2, stabil) | PHPStan Level 10 | Pest 5.x

## Allgemeine Prinzipien

### PER-CS 3.0 + Symfony Coding Standards

Das Projekt folgt strikt:
1. **PER-CS 3.0**: Offizieller PHP-Standard
2. **@Symfony**: Symfony-Konventionen
3. **@Symfony:risky**: Strikte Symfony-Regeln
4. **@PHP8x5Migration**: PHP 8.5+ Modernisierung (Property Hooks, Pipe-Operator, `#[\NoDiscard]`)

Konfiguration: `.php-cs-fixer.dist.php`

### Automatische Überprüfung

```bash
# Konformität prüfen
make cs-check

# Automatisch korrigieren
make cs-fix
```

## OBLIGATORISCHE Sprachen

### Absolute Regel

| Element | Sprache | Begründung |
|---------|---------|------------|
| **Code** (Klassen, Methoden, Variablen, Konstanten) | 🇬🇧 **ENGLISCH** | Internationaler Standard, Interoperabilität |
| **Commits** | 🇬🇧 **ENGLISCH** | Git-Historie international lesbar |
| **Code-Kommentare** | 🇬🇧 **ENGLISCH** | Teilbarer, wartbarer Code |
| **Dokumentation** (.md, README, Anleitungen) | 🇩🇪 **DEUTSCH** | Deutschsprachiges Team und Kunden |
| **UI-Nachrichten** (Labels, Fehler, E-Mails) | 🇩🇪 **DEUTSCH** | Deutschsprachige Endbenutzer |
| **Anwendungs-Logs** | 🇩🇪 **DEUTSCH** | Debugging und Kundensupport |

### Konforme Beispiele

#### ✅ Code EN + Dok DE
```php
<?php

declare(strict_types=1);

namespace App\Domain\ValueObject;

/**
 * Represents a monetary amount with currency.
 * Immutable value object following DDD principles.
 */
final readonly class Money
{
    public function __construct(
        private float $amount,
        private Currency $currency
    ) {
        if ($amount < 0) {
            throw new InvalidArgumentException('Amount cannot be negative');
        }
    }

    public function add(Money $other): self
    {
        if (!$this->currency->equals($other->currency)) {
            throw new CurrencyMismatchException('Cannot add different currencies');
        }

        return new self($this->amount + $other->amount, $this->currency);
    }

    public function format(): string
    {
        return number_format($this->amount, 2) . ' ' . $this->currency->code();
    }
}
```

#### ✅ UI-Nachricht DE
```php
<?php

// Controller
$this->addFlash('success', 'Ihre Reservierung wurde erfolgreich bestätigt.');
$this->addFlash('error', 'Die Reise hat keine verfügbaren Plätze mehr.');

// Validierung
#[Assert\NotBlank(message: 'Der Name ist erforderlich')]
#[Assert\Email(message: 'Die E-Mail-Adresse ist ungültig')]
private string $email;

// Exception für Endbenutzer
throw new InsufficientSlotsException('Es sind nur noch 2 Plätze für diese Reise verfügbar.');
```

#### ✅ Log DE
```php
<?php

$this->logger->info('Neue Reservierung erstellt', [
    'reservation_id' => $reservation->getId(),
    'sejour' => $reservation->getSejour()->getTitle(),
    'participants' => count($reservation->getParticipants()),
]);

$this->logger->error('Fehler beim Senden der Bestätigungs-E-Mail', [
    'reservation_id' => $reservationId,
    'error' => $exception->getMessage(),
]);
```

#### ❌ Sprachmischung (VERBOTEN)
```php
<?php

// SCHLECHT: Code auf Deutsch
class GestionReservation { // ❌ Deutsch
    public function creerReservation() { // ❌ Französisch
        $sejour = $this->trouverSejour($id); // ❌ Französisch
    }
}

// SCHLECHT: UI-Nachricht auf Englisch
$this->addFlash('success', 'Your booking has been confirmed'); // ❌ Englisch
```

## Namenskonventionen

### Klassen

```php
<?php

// ✅ KORREKT: PascalCase, Singular, explizites Suffix
class ReservationRepository { }
class CreateReservationCommand { }
class ReservationCreatedEvent { }
class MoneyValueObject { }
class InsufficientSlotsException { }

// ❌ FALSCH
class reservationRepository { } // Nicht PascalCase
class Reservations { } // Plural
class Reservation_Repository { } // Snake_case
```

### Methoden und Variablen

```php
<?php

// ✅ KORREKT: camelCase, Verben für Aktionen, Nomen für Getter
public function createReservation(CreateReservationCommand $command): Reservation { }
public function findAvailableTrips(DateRange $dateRange): array { }
public function isConfirmed(): bool { }
public function getParticipants(): Collection { }

private string $primaryContactEmail;
private int $availableSlots;

// ❌ FALSCH
public function CreateReservation() { } // PascalCase verboten
public function get_participants() { } // Snake_case verboten
private $email; // Kein Typ
```

### Konstanten

```php
<?php

// ✅ KORREKT: SCREAMING_SNAKE_CASE
final class ReservationStatus
{
    public const STATUS_PENDING = 'pending';
    public const STATUS_CONFIRMED = 'confirmed';
    public const STATUS_CANCELLED = 'cancelled';

    public const MAX_PARTICIPANTS_PER_BOOKING = 10;
}

// ❌ FALSCH
const status_pending = 'pending'; // Nicht SCREAMING_SNAKE_CASE
const StatusPending = 'pending'; // Falsches Format
```

## PHPDoc-Dokumentation

### Regeln

1. **Obligatorisch** bei öffentlichen Methoden und Properties
2. **Strikte Typen** mit PHPStan Generics
3. **Englisch** ausschließlich
4. **Nützliche Beschreibungen** (keine Paraphrase)

### Beispiele

#### ✅ Konformes PHPDoc
```php
<?php

declare(strict_types=1);

namespace App\Domain\Entity;

use Doctrine\Common\Collections\Collection;

class Reservation
{
    /**
     * @var Collection<int, Participant>
     */
    private Collection $participants;

    /**
     * Adds a participant to this reservation.
     *
     * @throws InsufficientSlotsException if no slots available
     * @throws InvalidParticipantException if participant data is invalid
     */
    public function addParticipant(Participant $participant): void
    {
        if ($this->isFull()) {
            throw new InsufficientSlotsException();
        }

        $this->participants->add($participant);
    }

    /**
     * Checks if this reservation can still accept participants.
     *
     * @return bool true if slots available, false otherwise
     */
    public function hasAvailableSlots(): bool
    {
        return $this->participants->count() < $this->maxParticipants;
    }
}
```

#### ❌ Falsches PHPDoc
```php
<?php

// SCHLECHT: Keine Generics
/** @var Collection */
private Collection $participants; // ❌ Unvollständiger Typ

// SCHLECHT: Nutzlose Paraphrase
/** Adds a participant */ // ❌ Wiederholt Methodenname
public function addParticipant(Participant $participant): void { }

// SCHLECHT: Deutsch
/** Prüft ob die Reservierung voll ist */ // ❌ Deutsch
public function isFull(): bool { }
```

## Strict Types

### Obligatorisch in ALLEN PHP-Dateien

```php
<?php

declare(strict_types=1);

// Rest des Codes...
```

PHP-CS-Fixer Konfiguration:
```php
'declare_strict_types' => true,
```

## Imports

### Alphabetische Reihenfolge + Gruppen

```php
<?php

declare(strict_types=1);

namespace App\Domain\Entity;

// 1. Externe Klassen (Vendors)
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Validator\Constraints as Assert;

// 2. Interne Klassen (App\)
use App\Domain\Event\ReservationCreatedEvent;
use App\Domain\Exception\InsufficientSlotsException;
use App\Domain\ValueObject\Money;

// Klassen-Code...
```

PHP-CS-Fixer Konfiguration:
```php
'no_unused_imports' => true,
'ordered_imports' => [
    'imports_order' => ['class', 'function', 'const'],
    'sort_algorithm' => 'alpha',
],
```

## Einrückung und Formatierung

### PER-CS 3.0 Regeln

```php
<?php

// ✅ Einrückung 4 Leerzeichen (keine Tabs)
class Example
{
    public function method(
        string $param1,
        int $param2,
        bool $param3
    ): void {
        if ($condition) {
            // Code...
        }
    }
}

// ✅ Geschweifte Klammern auf neuer Zeile für Klassen/Methoden
class Reservation
{
    public function __construct()
    {
        // ...
    }
}

// ✅ Geschweifte Klammern auf gleicher Zeile für Kontrollstrukturen
if ($reservation->isConfirmed()) {
    $this->sendEmail($reservation);
}

// ✅ Verkettung mit Leerzeichen
$message = 'Hallo ' . $participant->getFirstName() . ' !';
```

## Kommentare

### Wann kommentieren?

```php
<?php

// ✅ Das "Warum" kommentieren, nicht das "Was"
// We use bcrypt instead of argon2 for compatibility with legacy systems
$hashedPassword = password_hash($password, PASSWORD_BCRYPT);

// ✅ Temporäre Hacks mit TODO kommentieren
// TODO: Remove this workaround once the upstream fix is released
$query->setHint('knp_paginator.count', $countQuery);

// ✅ Komplexe Geschäftslogik kommentieren
// DSGVO: Daten müssen vor Speicherung verschlüsselt und automatisch
// 3 Jahre nach Reiseabschluss gelöscht werden (Artikel 5 DSGVO)
$this->encryptSensitiveData($participant);

// ❌ Code paraphrasieren (nutzlos)
// Set status to confirmed
$reservation->setStatus('confirmed'); // ❌ Offensichtlich
```

## Überprüfungs-Tools

### PHP-CS-Fixer (Automatisch)

```bash
# Prüfen ohne Änderung
make cs-check

# Automatisch korrigieren
make cs-fix
```

### PHPStan (Statische Analyse)

```bash
# Typen und Standards prüfen
make phpstan
```

### Pre-Commit Integration

Siehe `${CLAUDE_PLUGIN_ROOT}/checklists/pre-commit.md` für vollständige Checkliste.

## Referenzen

- **PER-CS 3.0**: https://www.php-fig.org/per/coding-style/
- **Symfony Coding Standards**: https://symfony.com/doc/current/contributing/code/standards.html
- **PHP-CS-Fixer**: https://github.com/PHP-CS-Fixer/PHP-CS-Fixer
- **PHPStan**: https://phpstan.org/

## Symfony 8.1: Deprecations und BC-Breaks

| Komponente | Änderung in 8.1 | Maßnahme |
|------------|-----------------|----------|
| DependencyInjection | Benannte Autowiring-Aliase ohne `#[Target]` sind deprecated | `#[Target]` am Konstruktorparameter ergänzen |
| Messenger | Serializer geben `Envelope<MessageDecodingFailedException>` zurück, statt eine Exception zu werfen; Receiver löschen die Nachricht bei Decode-Fehlern nicht mehr | Eigene Serializer anpassen; `$fetchSize` zu `ReceiverInterface::get()` / `QueueReceiverInterface::getFromQueues()` hinzugefügt; `forceRetry()` zu `RecoverableExceptionInterface` hinzugefügt |
| Messenger | `StopWorkerOnTimeLimitListener` ist deprecated | Worker-Option `time_limit` verwenden |
| HttpKernel | `Bundle::registerCommands()` ist deprecated | `#[AsCommand]` oder das Tag `console.command` verwenden |
| SecurityBundle | `security.erase_credentials` ist deprecated (`eraseCredentials()` wurde in 8.0 entfernt) | Option entfernen |
| Validator | `ConstraintValidatorInterface::initialize()`/`validate()` sind deprecated | `validateInContext()` implementieren (nichts zu tun, wenn `ConstraintValidator` erweitert wird) |
| HttpFoundation | Direktes Setzen öffentlicher Properties von `Request`/`Response` ist deprecated | Setter oder Konstruktorargumente verwenden |
| HttpFoundation | `ParameterBag::getInt()`/`getBoolean()` werfen `UnexpectedValueException`, wenn der Wert nicht konvertierbar ist (zuvor `0`/`false`) | Eingabe validieren oder Exception abfangen |

Quelle: https://github.com/symfony/symfony/blob/8.1/UPGRADE-8.1.md

## Deprecations und BC Breaks in Symfony 8.2

| Komponente | Änderung in 8.2 | Maßnahme |
|------------|-----------------|----------|
| Messenger | `AsMessageHandler::$priority` ist jetzt `?int` (Standard `null`, BC Break) | `$attribute->priority ?? 0` lesen |
| Messenger | `RedispatchMessageHandler` deprecated (`RedispatchMessage` bleibt in Schedules nutzbar) | `$bus->dispatch($message, [new TransportNamesStamp('async')])` |
| DependencyInjection | `#[AutowireCallable]` / `#[AutowireMethodOf]` instanziieren das Ziel jetzt beim ersten Aufruf (BC Break) | `lazy: false` übergeben, um die Instanziierung bei der Injektion beizubehalten |
| Routing | `RouteLoaderInterface` deprecated; das Attribut wird nicht an Unterklassen vererbt | `#[AsRouteLoader]` verwenden (auch an Unterklassen) |
| Scheduler | `Schedule::with()` deprecated (liefert einen leeren Schedule, Lock/State gehen verloren) | `clone $schedule` und dann `->add($message)`, oder `(new Schedule())->add($message)` |
| SecurityBundle | Option `remember_me` der Authenticators `form_login`, `json_login`, `login_link`, `access_token` deprecated (ohne Wirkung) | Option entfernen |
| ErrorHandler | `SerializerErrorRenderer` liefert RFC-9457-Dokumente als `application/problem+json` | Clients/Tests anpassen, die `application/json` erwarten |
| HttpClient | Weiterleitungen von https auf http werden nicht mehr verfolgt (3xx-Antwort wird zurückgegeben) | Bei Bedarf die Info `redirect_url` selbst anfragen |
| JsonStreamer | Autowiring-Aliase `JsonStreamWriter` / `JsonStreamReader` deprecated | `StreamWriterInterface` / `StreamReaderInterface` typisieren |
| DependencyInjection / EventDispatcher | `AsDecorator::$priority` und `AsEventListener::$priority` sind jetzt `?int` (Standard `null`, BC-Break) | `$attribute->priority ?? 0` lesen |
| DependencyInjection | `ServicesResetter::reset()` erhält das Argument `bool $shutdown = false` (BC-Break); das Erweitern von `ServicesResetter` ist veraltet | `ServicesResetterInterface` implementieren |
| SecurityBundle | `access_control`-Regel mit mehreren `roles` oder mit `allow_if` und `roles`: veraltet | `allow_if` oder die Rollenhierarchie verwenden |
| Scheduler | `scheduler.use_messenger_routing` nicht zu setzen ist veraltet (Standard `true` in 9.0) | Option explizit setzen |
| DoctrineBridge | `DoctrineCloseConnectionMiddleware` und `DoctrineOpenTransactionLoggerMiddleware` veraltet | Die `DoctrineDbal*`-Varianten verwenden (andere Argumentreihenfolge) |

Quelle: https://github.com/symfony/symfony/blob/8.2/UPGRADE-8.2.md
