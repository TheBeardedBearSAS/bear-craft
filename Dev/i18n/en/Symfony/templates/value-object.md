# Template: Value Object (DDD)

> **DDD Pattern** - Immutable object representing a business value
> Reference: `.claude/references/symfony/architecture.md`

## Characteristics of a Value Object

- ✅ **Immutable** (readonly class, no setters)
- ✅ **Validation in the constructor**
- ✅ **Equality by value** (`equals()` method)
- ✅ **No identity of its own** (no ID)
- ✅ **Self-contained** (holds all of its business logic)

---

## PHP 8.2+ Template

```php
<?php

declare(strict_types=1);

namespace App\Domain\ValueObject;

use InvalidArgumentException;

/**
 * Value Object: [ValueObjectName]
 *
 * Represents: [Business description]
 *
 * Examples:
 * - new [ValueObjectName]([valid_value])
 * - new [ValueObjectName]([other_valid_value])
 *
 * @see https://martinfowler.com/bliki/ValueObject.html
 */
final readonly class [ValueObjectName]
{
    /**
     * @throws InvalidArgumentException If the value is invalid
     */
    private function __construct(
        private [type] $value
    ) {
        $this->validate();
    }

    /**
     * Factory method: creation from [source]
     */
    public static function fromString(string $value): self
    {
        return new self($value);
    }

    /**
     * Factory method: creation from [other source]
     */
    public static function from[Type]([type] $value): self
    {
        return new self($value);
    }

    /**
     * Business validation
     *
     * @throws InvalidArgumentException
     */
    private function validate(): void
    {
        if (/* condition invalide */) {
            throw new InvalidArgumentException(
                sprintf('[Error message]: %s', $this->value)
            );
        }
    }

    /**
     * Equality by value
     */
    public function equals(self $other): bool
    {
        return $this->value === $other->value;
    }

    /**
     * Conversion to a primitive type
     */
    public function toString(): string
    {
        return (string) $this->value;
    }

    public function toInt(): int
    {
        return (int) $this->value;
    }

    public function toFloat(): float
    {
        return (float) $this->value;
    }

    /**
     * String representation (for debugging)
     */
    public function __toString(): string
    {
        return $this->toString();
    }

    /**
     * Getter for the raw value
     */
    public function value(): [type]
    {
        return $this->value;
    }
}
```

---

## Concrete Acme Travel Examples

### 1. Money - Amount in euros

```php
<?php

declare(strict_types=1);

namespace App\Domain\ValueObject;

use InvalidArgumentException;

/**
 * Value Object: Money (monetary amount in EUR)
 *
 * Represents an amount in euros with business validation.
 * Avoids money handling errors (float precision).
 *
 * Examples:
 * - Money::fromEuros(1299.99) → Guadeloupe trip
 * - Money::fromCents(129999) → Same amount in cents
 */
final readonly class Money
{
    private const CURRENCY = 'EUR';
    private const MIN_CENTS = 0;
    private const MAX_CENTS = 99999999; // EUR 999,999.99

    /**
     * @param int $cents Amount in cents (to avoid float errors)
     */
    private function __construct(
        private int $cents
    ) {
        $this->validate();
    }

    public static function fromEuros(float $euros): self
    {
        $cents = (int) round($euros * 100);
        return new self($cents);
    }

    public static function fromCents(int $cents): self
    {
        return new self($cents);
    }

    public static function zero(): self
    {
        return new self(0);
    }

    private function validate(): void
    {
        if ($this->cents < self::MIN_CENTS) {
            throw new InvalidArgumentException(
                sprintf('The amount cannot be negative: %d cents', $this->cents)
            );
        }

        if ($this->cents > self::MAX_CENTS) {
            throw new InvalidArgumentException(
                sprintf('The amount exceeds the limit: %d cents', $this->cents)
            );
        }
    }

    public function equals(self $other): bool
    {
        return $this->cents === $other->cents;
    }

    public function add(self $other): self
    {
        return new self($this->cents + $other->cents);
    }

    public function subtract(self $other): self
    {
        return new self($this->cents - $other->cents);
    }

    public function multiply(float $factor): self
    {
        return new self((int) round($this->cents * $factor));
    }

    public function isGreaterThan(self $other): bool
    {
        return $this->cents > $other->cents;
    }

    public function isZero(): bool
    {
        return $this->cents === 0;
    }

    public function toEuros(): float
    {
        return $this->cents / 100;
    }

    public function toCents(): int
    {
        return $this->cents;
    }

    public function toString(): string
    {
        return number_format($this->toEuros(), 2, ',', ' ') . ' €';
    }

    public function __toString(): string
    {
        return $this->toString();
    }
}
```

**Tests:**
```php
#[Test]
public function it_creates_money_from_euros(): void
{
    $money = Money::fromEuros(1299.99);

    $this->assertEquals(129999, $money->toCents());
    $this->assertEquals(1299.99, $money->toEuros());
    $this->assertEquals('1 299,99 €', $money->toString());
}

#[Test]
public function it_adds_two_amounts(): void
{
    $sejour = Money::fromEuros(1299.99);
    $assurance = Money::fromEuros(50.00);

    $total = $sejour->add($assurance);

    $this->assertEquals(1349.99, $total->toEuros());
}

#[Test]
public function it_throws_exception_for_negative_amount(): void
{
    $this->expectException(InvalidArgumentException::class);

    Money::fromCents(-100);
}
```

---

### 2. Email - Validated email address

```php
<?php

declare(strict_types=1);

namespace App\Domain\ValueObject;

use InvalidArgumentException;

/**
 * Value Object: Email
 *
 * Represents a validated email address.
 * Guarantees that an email is always valid within the domain.
 */
final readonly class Email
{
    private const PATTERN = '/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/';

    private function __construct(
        private string $value
    ) {
        $this->validate();
    }

    public static function fromString(string $email): self
    {
        return new self(trim(strtolower($email)));
    }

    private function validate(): void
    {
        if (!filter_var($this->value, FILTER_VALIDATE_EMAIL)) {
            throw new InvalidArgumentException(
                sprintf('Invalid email address: %s', $this->value)
            );
        }

        if (!preg_match(self::PATTERN, $this->value)) {
            throw new InvalidArgumentException(
                sprintf('Non-compliant email format: %s', $this->value)
            );
        }
    }

    public function equals(self $other): bool
    {
        return $this->value === $other->value;
    }

    public function getDomain(): string
    {
        return substr($this->value, strpos($this->value, '@') + 1);
    }

    public function toString(): string
    {
        return $this->value;
    }

    public function __toString(): string
    {
        return $this->toString();
    }
}
```

---

### 3. DateRange - Date period

```php
<?php

declare(strict_types=1);

namespace App\Domain\ValueObject;

use DateTimeImmutable;
use InvalidArgumentException;

/**
 * Value Object: DateRange (period)
 *
 * Represents a period with a start date and an end date.
 * Used for trips, bookings, etc.
 *
 * Example:
 * - DateRange::fromDates($debut, $fin) → Trip from 15/02 to 22/02
 */
final readonly class DateRange
{
    private function __construct(
        private DateTimeImmutable $start,
        private DateTimeImmutable $end
    ) {
        $this->validate();
    }

    public static function fromDates(DateTimeImmutable $start, DateTimeImmutable $end): self
    {
        return new self($start, $end);
    }

    public static function fromStrings(string $start, string $end): self
    {
        return new self(
            new DateTimeImmutable($start),
            new DateTimeImmutable($end)
        );
    }

    private function validate(): void
    {
        if ($this->start >= $this->end) {
            throw new InvalidArgumentException(
                sprintf(
                    'The start date must be before the end date: %s >= %s',
                    $this->start->format('Y-m-d'),
                    $this->end->format('Y-m-d')
                )
            );
        }
    }

    public function equals(self $other): bool
    {
        return $this->start == $other->start && $this->end == $other->end;
    }

    public function contains(DateTimeImmutable $date): bool
    {
        return $date >= $this->start && $date <= $this->end;
    }

    public function overlaps(self $other): bool
    {
        return $this->start < $other->end && $other->start < $this->end;
    }

    public function getDurationInDays(): int
    {
        return $this->start->diff($this->end)->days;
    }

    public function start(): DateTimeImmutable
    {
        return $this->start;
    }

    public function end(): DateTimeImmutable
    {
        return $this->end;
    }

    public function toString(): string
    {
        return sprintf(
            'From %s to %s',
            $this->start->format('d/m/Y'),
            $this->end->format('d/m/Y')
        );
    }

    public function __toString(): string
    {
        return $this->toString();
    }
}
```

**Tests:**
```php
#[Test]
public function it_calculates_duration_in_days(): void
{
    $range = DateRange::fromStrings('2025-02-15', '2025-02-22');

    $this->assertEquals(7, $range->getDurationInDays());
}

#[Test]
public function it_detects_overlapping_periods(): void
{
    $sejour1 = DateRange::fromStrings('2025-02-15', '2025-02-22');
    $sejour2 = DateRange::fromStrings('2025-02-20', '2025-02-27');

    $this->assertTrue($sejour1->overlaps($sejour2));
}

#[Test]
public function it_throws_exception_when_start_after_end(): void
{
    $this->expectException(InvalidArgumentException::class);

    DateRange::fromStrings('2025-02-22', '2025-02-15');
}
```

---

## Usage in a Doctrine Entity

```php
use App\Domain\ValueObject\Money;
use App\Domain\ValueObject\Email;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
class Reservation
{
    #[ORM\Column(type: 'integer')]
    private int $prixCents; // Stored in cents

    #[ORM\Column(type: 'string')]
    private string $emailContact;

    public function getPrix(): Money
    {
        return Money::fromCents($this->prixCents);
    }

    public function setPrix(Money $prix): void
    {
        $this->prixCents = $prix->toCents();
    }

    public function getEmail(): Email
    {
        return Email::fromString($this->emailContact);
    }

    public function setEmail(Email $email): void
    {
        $this->emailContact = $email->toString();
    }
}
```

---

## Value Object Checklist

- [ ] `final readonly` class
- [ ] `private` constructor
- [ ] `public static` factory methods
- [ ] Validation in the constructor
- [ ] `equals()` method for comparison
- [ ] `toString()` method for representation
- [ ] No setters (immutable)
- [ ] Exhaustive unit tests (>90% coverage)
- [ ] Complete PHPDoc documentation
- [ ] Usage examples in comments
