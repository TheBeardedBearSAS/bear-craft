# Template: Value Object (DDD)

> **DDD-Pattern** - Unveränderliches Objekt, das einen fachlichen Wert darstellt
> Referenz: `.claude/references/symfony/architecture.md`

## Merkmale eines Value Object

- ✅ **Unveränderlich** (readonly class, keine Setter)
- ✅ **Validierung im Konstruktor**
- ✅ **Gleichheit nach Wert** (Methode `equals()`)
- ✅ **Keine eigene Identität** (keine ID)
- ✅ **Eigenständig** (enthält seine gesamte Fachlogik)

---

## Template PHP 8.2+

```php
<?php

declare(strict_types=1);

namespace App\Domain\ValueObject;

use InvalidArgumentException;

/**
 * Value Object: [NameValueObject]
 *
 * Repräsentiert: [Fachliche Beschreibung]
 *
 * Beispiele:
 * - new [NameValueObject]([gueltiger_wert])
 * - new [NameValueObject]([anderer_gueltiger_wert])
 *
 * @see https://martinfowler.com/bliki/ValueObject.html
 */
final readonly class [ValueObjectName]
{
    /**
     * @throws InvalidArgumentException Wenn der Wert ungültig ist
     */
    private function __construct(
        private [type] $value
    ) {
        $this->validate();
    }

    /**
     * Factory-Methode: Erzeugung aus [Quelle]
     */
    public static function fromString(string $value): self
    {
        return new self($value);
    }

    /**
     * Factory-Methode: Erzeugung aus [anderer Quelle]
     */
    public static function from[Type]([type] $value): self
    {
        return new self($value);
    }

    /**
     * Fachliche Validierung
     *
     * @throws InvalidArgumentException
     */
    private function validate(): void
    {
        if (/* condition invalide */) {
            throw new InvalidArgumentException(
                sprintf('[Fehlermeldung]: %s', $this->value)
            );
        }
    }

    /**
     * Gleichheit nach Wert
     */
    public function equals(self $other): bool
    {
        return $this->value === $other->value;
    }

    /**
     * Umwandlung in einen primitiven Typ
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
     * String-Darstellung (zum Debuggen)
     */
    public function __toString(): string
    {
        return $this->toString();
    }

    /**
     * Getter für den Rohwert
     */
    public function value(): [type]
    {
        return $this->value;
    }
}
```

---

## Konkrete Beispiele von Acme Travel

### 1. Money - Betrag in Euro

```php
<?php

declare(strict_types=1);

namespace App\Domain\ValueObject;

use InvalidArgumentException;

/**
 * Value Object: Money (Geldbetrag in EUR)
 *
 * Repräsentiert einen Betrag in Euro mit fachlicher Validierung.
 * Vermeidet Fehler beim Rechnen mit Geld (Float-Genauigkeit).
 *
 * Beispiele:
 * - Money::fromEuros(1299.99) → Reise nach Guadeloupe
 * - Money::fromCents(129999) → Derselbe Betrag in Cent
 */
final readonly class Money
{
    private const CURRENCY = 'EUR';
    private const MIN_CENTS = 0;
    private const MAX_CENTS = 99999999; // 999.999,99 EUR

    /**
     * @param int $cents Betrag in Cent (um Float-Fehler zu vermeiden)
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
                sprintf('Der Betrag darf nicht negativ sein: %d Cent', $this->cents)
            );
        }

        if ($this->cents > self::MAX_CENTS) {
            throw new InvalidArgumentException(
                sprintf('Der Betrag überschreitet das Limit: %d Cent', $this->cents)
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

### 2. Email - Validierte E-Mail-Adresse

```php
<?php

declare(strict_types=1);

namespace App\Domain\ValueObject;

use InvalidArgumentException;

/**
 * Value Object: Email
 *
 * Repräsentiert eine validierte E-Mail-Adresse.
 * Garantiert, dass eine E-Mail in der Domäne immer gültig ist.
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
                sprintf('Ungültige E-Mail-Adresse: %s', $this->value)
            );
        }

        if (!preg_match(self::PATTERN, $this->value)) {
            throw new InvalidArgumentException(
                sprintf('E-Mail-Format nicht konform: %s', $this->value)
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

### 3. DateRange - Zeitraum

```php
<?php

declare(strict_types=1);

namespace App\Domain\ValueObject;

use DateTimeImmutable;
use InvalidArgumentException;

/**
 * Value Object: DateRange (Zeitraum)
 *
 * Repräsentiert einen Zeitraum mit Start- und Enddatum.
 * Wird für Reisen, Buchungen usw. verwendet.
 *
 * Beispiel:
 * - DateRange::fromDates($debut, $fin) → Reise vom 15.02. bis 22.02.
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
                    'Das Startdatum muss vor dem Enddatum liegen: %s >= %s',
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
            'Vom %s bis %s',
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

## Verwendung in einer Doctrine-Entität

```php
use App\Domain\ValueObject\Money;
use App\Domain\ValueObject\Email;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
class Reservation
{
    #[ORM\Column(type: 'integer')]
    private int $prixCents; // Speicherung in Cent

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

## Checkliste Value Object

- [ ] Klasse `final readonly`
- [ ] Konstruktor `private`
- [ ] Factory-Methoden `public static`
- [ ] Validierung im Konstruktor
- [ ] Methode `equals()` zum Vergleich
- [ ] Methode `toString()` zur Darstellung
- [ ] Keine Setter (unveränderlich)
- [ ] Umfassende Unit-Tests (>90 % Coverage)
- [ ] Vollständige PHPDoc-Dokumentation
- [ ] Verwendungsbeispiele im Kommentar
