# Coding Standards

> **Stack reference:** Symfony 8.2 / PHP 8.5+ | API Platform 5.0 | JsonStreamer (Symfony 8.2, stable) | PHPStan Level 10 | Pest 5.x

## General Principles

### PER-CS 3.0 + Symfony Coding Standards

The project strictly follows:
1. **PER-CS 3.0**: Official PHP standard
2. **@Symfony**: Symfony conventions
3. **@Symfony:risky**: Strict Symfony rules
4. **@PHP8x5Migration**: PHP 8.5+ modernization (property hooks, pipe operator, `#[\NoDiscard]`)

Configuration: `.php-cs-fixer.dist.php`

### Automatic Verification

```bash
# Check compliance
make cs-check

# Fix automatically
make cs-fix
```

## MANDATORY Languages

### Absolute Rule

| Element | Language | Rationale |
|---------|--------|---------------|
| **Code** (classes, methods, variables, constants) | 🇬🇧 **ENGLISH** | International standard, interoperability |
| **Commits** | 🇬🇧 **ENGLISH** | Git history readable internationally |
| **Code comments** | 🇬🇧 **ENGLISH** | Shareable, maintainable code |
| **Documentation** (.md, README, guides) | 🇬🇧 **ENGLISH** | English-speaking team and clients |
| **UI messages** (labels, errors, emails) | 🇬🇧 **ENGLISH** | English-speaking end users |
| **Application logs** | 🇬🇧 **ENGLISH** | Debugging and customer support |

### Compliant Examples

#### ✅ EN Code + EN Doc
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

#### ✅ EN UI Message
```php
<?php

// Controller
$this->addFlash('success', 'Your booking has been confirmed successfully.');
$this->addFlash('error', 'There are no places left for this trip.');

// Validation
#[Assert\NotBlank(message: 'The name is required')]
#[Assert\Email(message: 'The email address is not valid')]
private string $email;

// Exception shown to the end user
throw new InsufficientSlotsException('Only 2 places are left for this trip.');
```

#### ✅ EN Log
```php
<?php

$this->logger->info('New booking created', [
    'reservation_id' => $reservation->getId(),
    'sejour' => $reservation->getSejour()->getTitle(),
    'participants' => count($reservation->getParticipants()),
]);

$this->logger->error('Failed to send confirmation email', [
    'reservation_id' => $reservationId,
    'error' => $exception->getMessage(),
]);
```

#### ❌ Mixing Languages (FORBIDDEN)
```php
<?php

// BAD: Code in French
class GestionReservation { // ❌ French
    public function creerReservation() { // ❌ French
        $sejour = $this->trouverSejour($id); // ❌ French
    }
}

// BAD: UI message in French
$this->addFlash('success', 'Votre réservation a été confirmée'); // ❌ French
```

## Naming Conventions

### Classes

```php
<?php

// ✅ CORRECT: PascalCase, singular noun, explicit suffix
class ReservationRepository { }
class CreateReservationCommand { }
class ReservationCreatedEvent { }
class MoneyValueObject { }
class InsufficientSlotsException { }

// ❌ INCORRECT
class reservationRepository { } // Not PascalCase
class Reservations { } // Plural
class Reservation_Repository { } // Snake_case
```

### Methods and Variables

```php
<?php

// ✅ CORRECT: camelCase, verbs for actions, nouns for getters
public function createReservation(CreateReservationCommand $command): Reservation { }
public function findAvailableTrips(DateRange $dateRange): array { }
public function isConfirmed(): bool { }
public function getParticipants(): Collection { }

private string $primaryContactEmail;
private int $availableSlots;

// ❌ INCORRECT
public function CreateReservation() { } // PascalCase forbidden
public function get_participants() { } // Snake_case forbidden
private $email; // No type
```

### Constants

```php
<?php

// ✅ CORRECT: SCREAMING_SNAKE_CASE
final class ReservationStatus
{
    public const STATUS_PENDING = 'pending';
    public const STATUS_CONFIRMED = 'confirmed';
    public const STATUS_CANCELLED = 'cancelled';

    public const MAX_PARTICIPANTS_PER_BOOKING = 10;
}

// ❌ INCORRECT
const status_pending = 'pending'; // Not SCREAMING_SNAKE_CASE
const StatusPending = 'pending'; // Wrong format
```

## PHPDoc Documentation

### Rules

1. **Mandatory** on public methods and properties
2. **Strict types** with PHPStan generics
3. **English** only
4. **Useful descriptions** (no paraphrasing)

### Examples

#### ✅ Compliant PHPDoc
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

#### ❌ Incorrect PHPDoc
```php
<?php

// BAD: No generics
/** @var Collection */
private Collection $participants; // ❌ Incomplete type

// BAD: Useless paraphrase
/** Adds a participant */ // ❌ Repeats the method name
public function addParticipant(Participant $participant): void { }

// BAD: French
/** Vérifie si la réservation est pleine */ // ❌ French
public function isFull(): bool { }
```

## Strict Types

### Mandatory on ALL PHP files

```php
<?php

declare(strict_types=1);

// Rest of the code...
```

PHP-CS-Fixer configuration:
```php
'declare_strict_types' => true,
```

## Imports

### Alphabetical Order + Groups

```php
<?php

declare(strict_types=1);

namespace App\Domain\Entity;

// 1. External classes (vendors)
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Validator\Constraints as Assert;

// 2. Internal classes (App\)
use App\Domain\Event\ReservationCreatedEvent;
use App\Domain\Exception\InsufficientSlotsException;
use App\Domain\ValueObject\Money;

// Class code...
```

PHP-CS-Fixer configuration:
```php
'no_unused_imports' => true,
'ordered_imports' => [
    'imports_order' => ['class', 'function', 'const'],
    'sort_algorithm' => 'alpha',
],
```

## Indentation and Formatting

### PER-CS 3.0 Rules

```php
<?php

// ✅ 4-space indentation (no tabs)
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

// ✅ Braces on a new line for classes/methods
class Reservation
{
    public function __construct()
    {
        // ...
    }
}

// ✅ Braces on the same line for control structures
if ($reservation->isConfirmed()) {
    $this->sendEmail($reservation);
}

// ✅ Concatenation with spaces
$message = 'Hello ' . $participant->getFirstName() . '!';
```

## Comments

### When to Comment?

```php
<?php

// ✅ Comment the "why", not the "what"
// We use bcrypt instead of argon2 for compatibility with legacy systems
$hashedPassword = password_hash($password, PASSWORD_BCRYPT);

// ✅ Comment temporary hacks with TODO
// TODO: Remove this workaround once the upstream fix is released
$query->setHint('knp_paginator.count', $countQuery);

// ✅ Comment complex business logic
// GDPR: Data must be encrypted before storage and automatically
// deleted 3 years after trip completion (Article 5 GDPR)
$this->encryptSensitiveData($participant);

// ❌ Paraphrasing the code (useless)
// Set status to confirmed
$reservation->setStatus('confirmed'); // ❌ Obvious
```

## Verification Tools

### PHP-CS-Fixer (Automatic)

```bash
# Check without modifying
make cs-check

# Fix automatically
make cs-fix
```

### PHPStan (Static Analysis)

```bash
# Check types and standards
make phpstan
```

### Pre-Commit Integration

See `${CLAUDE_PLUGIN_ROOT}/checklists/pre-commit.md` for the full checklist.

## References

- **PER-CS 3.0** : https://www.php-fig.org/per/coding-style/
- **Symfony Coding Standards** : https://symfony.com/doc/current/contributing/code/standards.html
- **PHP-CS-Fixer** : https://github.com/PHP-CS-Fixer/PHP-CS-Fixer
- **PHPStan** : https://phpstan.org/

## Symfony 8.1 Deprecations and BC Breaks

| Component | 8.1 change | Action |
|-----------|-----------|--------|
| DependencyInjection | Named autowiring aliases without `#[Target]` are deprecated | Add `#[Target]` to the constructor parameter |
| Messenger | Serializers return `Envelope<MessageDecodingFailedException>` instead of throwing; receivers no longer delete the message on decode failure | Adapt custom serializers; `$fetchSize` added to `ReceiverInterface::get()` / `QueueReceiverInterface::getFromQueues()`; `forceRetry()` added to `RecoverableExceptionInterface` |
| Messenger | `StopWorkerOnTimeLimitListener` is deprecated | Use the `time_limit` worker option |
| HttpKernel | `Bundle::registerCommands()` is deprecated | Use `#[AsCommand]` or the `console.command` tag |
| SecurityBundle | `security.erase_credentials` is deprecated (`eraseCredentials()` was removed in 8.0) | Remove the option |
| Validator | `ConstraintValidatorInterface::initialize()`/`validate()` are deprecated | Implement `validateInContext()` (nothing to do if extending `ConstraintValidator`) |
| HttpFoundation | Setting public properties of `Request`/`Response` directly is deprecated | Use setters or constructor arguments |
| HttpFoundation | `ParameterBag::getInt()`/`getBoolean()` throw `UnexpectedValueException` when the value cannot be converted (they used to return `0`/`false`) | Validate input or catch the exception |

Source: https://github.com/symfony/symfony/blob/8.1/UPGRADE-8.1.md

## Symfony 8.2 Deprecations and BC Breaks

| Component | 8.2 change | Action |
|-----------|-----------|--------|
| Messenger | `AsMessageHandler::$priority` is now `?int` (default `null`, BC break) | Read `$attribute->priority ?? 0` |
| Messenger | `RedispatchMessageHandler` deprecated (`RedispatchMessage` still usable in schedules) | `$bus->dispatch($message, [new TransportNamesStamp('async')])` |
| DependencyInjection | `#[AutowireCallable]` / `#[AutowireMethodOf]` now instantiate the target on first call (BC break) | Pass `lazy: false` to keep instantiation at injection time |
| Routing | `RouteLoaderInterface` deprecated; the attribute is not inherited by subclasses | Use `#[AsRouteLoader]` (also on subclasses) |
| Scheduler | `Schedule::with()` deprecated (returns an empty schedule, dropping lock/state) | `clone $schedule` then `->add($message)`, or `(new Schedule())->add($message)` |
| SecurityBundle | `remember_me` option of `form_login`, `json_login`, `login_link`, `access_token` deprecated (no effect) | Remove the option |
| ErrorHandler | `SerializerErrorRenderer` serves RFC 9457 documents as `application/problem+json` | Update clients/tests expecting `application/json` |
| HttpClient | https to http redirects are no longer followed (the 3xx response is returned) | Request the `redirect_url` info yourself if needed |
| JsonStreamer | `JsonStreamWriter` / `JsonStreamReader` autowiring aliases deprecated | Type-hint `StreamWriterInterface` / `StreamReaderInterface` |
| DependencyInjection / EventDispatcher | `AsDecorator::$priority` and `AsEventListener::$priority` are now `?int` (default `null`, BC break) | Read `$attribute->priority ?? 0` |
| DependencyInjection | `ServicesResetter::reset()` gains a `bool $shutdown = false` argument (BC break); extending `ServicesResetter` is deprecated | Implement `ServicesResetterInterface` |
| SecurityBundle | `access_control` rule with several `roles`, or with both `allow_if` and `roles`: deprecated | Use `allow_if` or the role hierarchy |
| Scheduler | Not setting `scheduler.use_messenger_routing` is deprecated (defaults to `true` in 9.0) | Set the option explicitly |
| DoctrineBridge | `DoctrineCloseConnectionMiddleware` and `DoctrineOpenTransactionLoggerMiddleware` deprecated | Use the `DoctrineDbal*` variants (different argument order) |

Source: https://github.com/symfony/symfony/blob/8.2/UPGRADE-8.2.md
