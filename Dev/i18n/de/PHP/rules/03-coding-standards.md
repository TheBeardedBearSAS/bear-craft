# PHP-Codierstandards

## Einhaltung der PSR-Standards

### PSR-1: Grundlegender Codierstandard

```php
<?php
// Dateien DÜRFEN NUR <?php-Tags verwenden
// Dateien MÜSSEN UTF-8 ohne BOM verwenden
// Dateien SOLLTEN ENTWEDER Symbole deklarieren ODER Logik ausführen, nicht beides

declare(strict_types=1);

namespace App\Domain\Entity;

// Klassennamen MÜSSEN in PascalCase deklariert werden
class UserAccount
{
    // Klassenkonstanten MÜSSEN in UPPER_SNAKE_CASE deklariert werden
    public const STATUS_ACTIVE = 'active';
    public const MAX_LOGIN_ATTEMPTS = 5;

    // Methodennamen MÜSSEN in camelCase deklariert werden
    public function getUserById(int $id): ?User
    {
        // Implementierung
    }
}
```

### PER-CS 3.0: Erweiterter Codierstil

> PER Coding Style 3.0 erweitert und ersetzt PSR-12 (PSR-1 bleibt verpflichtend). PHP-CS-Fixer-Ruleset: `@PER-CS3x0` (`@PER-CS3.0` ist veraltet).

```php
<?php

declare(strict_types=1);

namespace App\Application\Service;

use App\Domain\Entity\User;
use App\Domain\Repository\UserRepositoryInterface;
use App\Domain\ValueObject\Email;
use Psr\Log\LoggerInterface;

// Öffnende Klammer der Klasse in neuer Zeile
final class UserService
{
    // Constructor Property Promotion (PHP 8+)
    public function __construct(
        private readonly UserRepositoryInterface $userRepository,
        private readonly LoggerInterface $logger,
    ) {}

    // Öffnende Klammer der Methode in neuer Zeile
    public function findByEmail(string $email): ?User
    {
        // Einrückung mit 4 Leerzeichen
        return $this->userRepository->findByEmail(
            Email::fromString($email)
        );
    }

    // Klammern von Kontrollstrukturen in derselben Zeile
    public function processUsers(array $users): void
    {
        if (empty($users)) {
            return;
        }

        foreach ($users as $user) {
            if (!$user->isActive()) {
                continue;
            }

            $this->processUser($user);
        }
    }
}
```

### PSR-4: Autoloading

```json
// composer.json
{
    "autoload": {
        "psr-4": {
            "App\\": "src/"
        }
    },
    "autoload-dev": {
        "psr-4": {
            "App\\Tests\\": "tests/"
        }
    }
}
```

**Zuordnung von Namespace zu Dateipfad:**
- `App\Domain\Entity\User` → `src/Domain/Entity/User.php`
- `App\Application\Service\UserService` → `src/Application/Service/UserService.php`
- `App\Tests\Unit\Domain\Entity\UserTest` → `tests/Unit/Domain/Entity/UserTest.php`

## Moderne PHP-Features (PHP 8.x)

### Constructor Property Promotion

```php
<?php
// ❌ Alte Schreibweise
class UserService
{
    private UserRepositoryInterface $repository;
    private LoggerInterface $logger;

    public function __construct(
        UserRepositoryInterface $repository,
        LoggerInterface $logger
    ) {
        $this->repository = $repository;
        $this->logger = $logger;
    }
}

// ✅ PHP-8+-Schreibweise
class UserService
{
    public function __construct(
        private readonly UserRepositoryInterface $repository,
        private readonly LoggerInterface $logger,
    ) {}
}
```

### Readonly-Klassen und -Properties (PHP 8.1+)

```php
<?php
// Readonly-Properties (PHP 8.1)
class User
{
    public function __construct(
        public readonly string $id,
        public readonly string $email,
    ) {}
}

// Readonly-Klasse (PHP 8.2)
readonly class Email
{
    public function __construct(
        public string $value,
    ) {}
}
```

### Enums (PHP 8.1+)

```php
<?php

declare(strict_types=1);

namespace App\Domain\Enum;

// Einfaches Enum
enum UserStatus: string
{
    case PENDING = 'pending';
    case ACTIVE = 'active';
    case SUSPENDED = 'suspended';
    case DELETED = 'deleted';

    public function isActive(): bool
    {
        return $this === self::ACTIVE;
    }

    public function canLogin(): bool
    {
        return match ($this) {
            self::ACTIVE => true,
            default => false,
        };
    }
}

// Verwendung
$status = UserStatus::ACTIVE;
$status->value; // 'active'
$status->name;  // 'ACTIVE'
UserStatus::from('active'); // UserStatus::ACTIVE
UserStatus::tryFrom('invalid'); // null
```

### Benannte Argumente

```php
<?php
// ✅ Benannte Argumente für mehr Klarheit
$user = new User(
    id: UserId::generate(),
    email: Email::fromString('john@example.com'),
    name: 'John Doe',
    status: UserStatus::PENDING,
);

// ✅ Optionale Parameter überspringen
function createNotification(
    string $message,
    string $type = 'info',
    bool $persistent = false,
    ?string $icon = null,
): Notification {
    // ...
}

createNotification(
    message: 'Benutzer erstellt',
    persistent: true,
    // type und icon nutzen die Standardwerte
);
```

### Match-Ausdruck

```php
<?php
// ❌ Altes switch
function getStatusLabel(UserStatus $status): string
{
    switch ($status) {
        case UserStatus::PENDING:
            return 'En attente';
        case UserStatus::ACTIVE:
            return 'Actif';
        default:
            return 'Inconnu';
    }
}

// ✅ Match-Ausdruck (PHP 8+)
function getStatusLabel(UserStatus $status): string
{
    return match ($status) {
        UserStatus::PENDING => 'En attente',
        UserStatus::ACTIVE => 'Actif',
        UserStatus::SUSPENDED => 'Suspendu',
        UserStatus::DELETED => 'Supprimé',
    };
}
```

### Nullsafe-Operator

```php
<?php
// ❌ Alte Schreibweise
$country = null;
if ($user !== null) {
    $address = $user->getAddress();
    if ($address !== null) {
        $country = $address->getCountry();
    }
}

// ✅ Nullsafe-Operator (PHP 8+)
$country = $user?->getAddress()?->getCountry();
```

### Union- und Intersection-Typen

```php
<?php
// Union-Typen (PHP 8.0)
function process(string|int $value): string|null
{
    // Akzeptiert string oder int, gibt string oder null zurück
}

// Intersection-Typen (PHP 8.1)
function handleRequest(RequestInterface&LoggableInterface $request): void
{
    // Muss beide Interfaces implementieren
}

// DNF-Typen (PHP 8.2)
function handle((A&B)|C $value): void
{
    // (A und B) oder C
}
```

### Property Hooks (PHP 8.4)

```php
<?php
// Property Hooks in PHP 8.4
class User
{
    public string $email {
        set {
            if (!filter_var($value, FILTER_VALIDATE_EMAIL)) {
                throw new InvalidArgumentException('Ungültige E-Mail-Adresse');
            }
            $this->email = strtolower($value);
        }
        get => $this->email;
    }

    public string $fullName {
        get => $this->firstName . ' ' . $this->lastName;
    }
}
```

## Typdeklarationen

### PHP 8.5 — Neuerungen und Deprecations

- `(void)`-Cast: kennzeichnet einen Rückgabewert als bewusst ignoriert und unterdrückt die Warnung von `#[\NoDiscard]`.
- `#[\Override]` kann jetzt auf Properties angewendet werden.
- `Closure::getCurrent()` liefert die aktuell ausgeführte Closure (Rekursion ohne `use (&$fn)`).
- `curl_share_init_persistent(array $share_options)`: Share-Handle, der über Requests hinweg bestehen bleibt (Wiederverwendung von DNS/Verbindungen); `CURL_LOCK_DATA_COOKIE` ist verboten (`ValueError`).
- `__sleep()` / `__wakeup()` sind soft-deprecated: stattdessen `__serialize()` / `__unserialize()` implementieren. Ebenfalls deprecated: der Backtick-Operator, die Casts `(boolean)`/`(integer)`/`(double)`/`(binary)`, `case X;`, `null` als Array-Offset.

Quelle: https://www.php.net/manual/en/migration85.php

### PHP 8.6 — Neuerungen und Veraltetes

- Partielle Funktionsanwendung: `?`-Platzhalter liefern eine `Closure`, z. B. `$trimSlashes = trim(?, '/');`.
- `readonly`-Eigenschaften dürfen einen Standardwert deklarieren; der Konstruktor kann sie dann nicht mehr zuweisen.
- `clamp($value, $min, $max)`, `\Time\Duration`, das Enum `SortDirection`; `#[\Override]` auf Klassenkonstanten und Enum-Fällen.
- Veraltet: `return` in `finally`, `spl_object_hash()`, `is_double()` / `is_long()` / `is_integer()` / `doubleval()`, das 3. Argument von `define()`.

Quelle: https://www.php.net/releases/8.6/en.php

### Strikte Typisierung

```php
<?php
// IMMER strict_types am Anfang jeder Datei deklarieren
declare(strict_types=1);

namespace App\Domain\Service;

class PriceCalculator
{
    // Vollständige Typdeklarationen
    public function calculate(
        float $basePrice,
        int $quantity,
        ?float $discount = null,
    ): float {
        $total = $basePrice * $quantity;

        if ($discount !== null) {
            $total -= $total * ($discount / 100);
        }

        return round($total, 2);
    }
}
```

### Rückgabetypen

```php
<?php
declare(strict_types=1);

class UserRepository
{
    // Einzelner Typ
    public function find(string $id): ?User
    {
        // Gibt User oder null zurück
    }

    // Array mit PHPDoc für Generics
    /** @return User[] */
    public function findAll(): array
    {
        // Gibt ein Array von User zurück
    }

    // Void
    public function save(User $user): void
    {
        // Gibt nichts zurück
    }

    // Never (PHP 8.1): Die Funktion kehrt nie zurück
    public function throwException(): never
    {
        throw new RuntimeException('Error');
    }

    // Self
    public function withEmail(Email $email): self
    {
        $clone = clone $this;
        $clone->email = $email;
        return $clone;
    }
}
```

## Namenskonventionen

| Element | Konvention | Beispiel |
|---------|-----------|---------|
| Klassen | PascalCase | `UserRepository`, `OrderService` |
| Interfaces | PascalCase + Suffix Interface | `UserRepositoryInterface` |
| Methoden | camelCase | `findById`, `calculateTotal` |
| Variablen | camelCase | `$userCount`, `$isActive` |
| Konstanten | UPPER_SNAKE_CASE | `MAX_ATTEMPTS`, `DEFAULT_LOCALE` |
| Properties | camelCase | `$createdAt`, `$emailAddress` |
| Enums | PascalCase | `UserStatus`, `OrderState` |
| Traits | PascalCase + Suffix Trait | `TimestampableTrait` |

## Dokumentation

### PHPDoc-Standards

```php
<?php

declare(strict_types=1);

namespace App\Application\Service;

use App\Domain\Entity\User;
use App\Domain\Exception\UserNotFoundException;

/**
 * Dienst zur Verwaltung von Benutzeroperationen.
 *
 * Dieser Dienst übernimmt das Erstellen, Aktualisieren und Abrufen
 * von Benutzern gemäß den Geschäftsregeln der Domain.
 */
final class UserService
{
    /**
     * Sucht einen Benutzer anhand seiner eindeutigen Kennung.
     *
     * @param string $id Die UUID des Benutzers
     *
     * @throws UserNotFoundException Wenn der Benutzer nicht gefunden wird
     *
     * @return User Die gefundene Benutzerentität
     */
    public function findOrFail(string $id): User
    {
        $user = $this->repository->find($id);

        if ($user === null) {
            throw new UserNotFoundException($id);
        }

        return $user;
    }

    /**
     * Sucht alle aktiven Benutzer.
     *
     * @param int $limit Maximale Anzahl zurückzugebender Benutzer
     * @param int $offset Anzahl zu überspringender Benutzer
     *
     * @return User[] Array aktiver Benutzerentitäten
     */
    public function findActive(int $limit = 10, int $offset = 0): array
    {
        return $this->repository->findByStatus(
            status: UserStatus::ACTIVE,
            limit: $limit,
            offset: $offset,
        );
    }
}
```

### Generische Typen mit PHPStan/Psalm

```php
<?php

declare(strict_types=1);

namespace App\Domain\Repository;

/**
 * @template T of object
 */
interface RepositoryInterface
{
    /**
     * @param string $id
     * @return T|null
     */
    public function find(string $id): ?object;

    /**
     * @return array<T>
     */
    public function findAll(): array;

    /**
     * @param T $entity
     */
    public function save(object $entity): void;
}

/**
 * @implements RepositoryInterface<User>
 */
final class UserRepository implements RepositoryInterface
{
    // Implementierung
}
```

## Fehlerbehandlung

### Exception-Hierarchie

```php
<?php

declare(strict_types=1);

namespace App\Domain\Exception;

// Basis-Exception der Domain
abstract class DomainException extends \Exception
{
}

// Spezifische Exceptions
final class UserNotFoundException extends DomainException
{
    public function __construct(string $userId)
    {
        parent::__construct(
            sprintf('Benutzer mit der ID "%s" wurde nicht gefunden', $userId)
        );
    }
}

final class InvalidEmailException extends DomainException
{
    public function __construct(string $email)
    {
        parent::__construct(
            sprintf('Die E-Mail "%s" ist ungültig', $email)
        );
    }
}
```

### Bewährte Try-Catch-Praktiken

```php
<?php
// ✅ Spezifische Exceptions abfangen
try {
    $user = $this->userService->findOrFail($id);
} catch (UserNotFoundException $e) {
    return new JsonResponse(['error' => 'Benutzer nicht gefunden'], 404);
} catch (DomainException $e) {
    $this->logger->error($e->getMessage());
    return new JsonResponse(['error' => 'Ein Fehler ist aufgetreten'], 400);
}

// ❌ Generische Exception nicht ohne erneutes Werfen abfangen
try {
    $this->process();
} catch (\Exception $e) {
    // Die Details der Exception gehen verloren
}

// ✅ Wird die generische gefangen: protokollieren und erneut werfen oder korrekt behandeln
try {
    $this->process();
} catch (\Exception $e) {
    $this->logger->critical($e->getMessage(), ['exception' => $e]);
    throw $e;
}
```

## Code-Organisation

### Dateistruktur

```php
<?php
// Eine Klasse pro Datei
// Der Dateiname entspricht dem Klassennamen: UserService.php

declare(strict_types=1);

namespace App\Application\Service;

// Imports sortiert:
// 1. Eingebaute PHP-Klassen
use DateTimeImmutable;
use InvalidArgumentException;

// 2. Pakete von Drittanbietern
use Psr\Log\LoggerInterface;
use Doctrine\ORM\EntityManagerInterface;

// 3. Anwendungsklassen (alphabetisch)
use App\Domain\Entity\User;
use App\Domain\Repository\UserRepositoryInterface;
use App\Domain\ValueObject\Email;

final class UserService
{
    // Implementierung der Klasse
}
```

### Klassen standardmäßig final

```php
<?php
// ✅ Standardmäßig final: Komposition statt Vererbung
final class UserService
{
    // Kann nicht erweitert werden
}

// ✅ abstract verwenden, wenn Erweiterung beabsichtigt ist
abstract class AbstractRepository
{
    // Zum Erweitern vorgesehen
}

// ✅ Interfaces für Verträge verwenden
interface UserRepositoryInterface
{
    public function find(string $id): ?User;
}
```

## Checkliste Codierstandards

- [ ] `declare(strict_types=1)` am Anfang jeder Datei
- [ ] PER-CS-3.0-Formatierung angewendet
- [ ] PSR-4-Autoloading konfiguriert
- [ ] Alle Methoden haben Rückgabetypdeklarationen
- [ ] Alle Parameter haben Typdeklarationen
- [ ] Properties sind wo sinnvoll readonly
- [ ] Enums statt Klassenkonstanten für Zustände
- [ ] PHPDoc für komplexe Methoden und Generics
- [ ] Klassen standardmäßig final
- [ ] Spezifische Exceptions für Domänenfehler
- [ ] Benannte Argumente für Klarheit bei komplexen Aufrufen
