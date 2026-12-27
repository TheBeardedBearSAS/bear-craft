# Template: Value Object (DDD)

> **Padrão DDD** - Objeto imutável que representa um valor de negócio
> Referência: `.claude/references/symfony/architecture.md`

## Características de um Value Object

- ✅ **Imutável** (readonly class, sem setters)
- ✅ **Validação no construtor**
- ✅ **Igualdade por valor** (método `equals()`)
- ✅ **Sem identidade própria** (sem ID)
- ✅ **Autossuficiente** (contém toda a sua lógica de negócio)

---

## Template PHP 8.2+

```php
<?php

declare(strict_types=1);

namespace App\Domain\ValueObject;

use InvalidArgumentException;

/**
 * Value Object: [NomeValueObject]
 *
 * Representa: [Descrição de negócio]
 *
 * Exemplos:
 * - new [NomeValueObject]([valor_valido])
 * - new [NomeValueObject]([outro_valor_valido])
 *
 * @see https://martinfowler.com/bliki/ValueObject.html
 */
final readonly class [NomeValueObject]
{
    /**
     * @throws InvalidArgumentException Se o valor for inválido
     */
    private function __construct(
        private [type] $value
    ) {
        $this->validate();
    }

    /**
     * Factory method: criação a partir de [origem]
     */
    public static function fromString(string $value): self
    {
        return new self($value);
    }

    /**
     * Factory method: criação a partir de [outra origem]
     */
    public static function from[Type]([type] $value): self
    {
        return new self($value);
    }

    /**
     * Validação de negócio
     *
     * @throws InvalidArgumentException
     */
    private function validate(): void
    {
        if (/* condition invalide */) {
            throw new InvalidArgumentException(
                sprintf('[Mensagem de erro]: %s', $this->value)
            );
        }
    }

    /**
     * Igualdade por valor
     */
    public function equals(self $other): bool
    {
        return $this->value === $other->value;
    }

    /**
     * Conversão para tipo primitivo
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
     * Representação em string (para debug)
     */
    public function __toString(): string
    {
        return $this->toString();
    }

    /**
     * Getter do valor bruto
     */
    public function value(): [type]
    {
        return $this->value;
    }
}
```

---

## Exemplos concretos da Acme Travel

### 1. Money - Montante em euros

```php
<?php

declare(strict_types=1);

namespace App\Domain\ValueObject;

use InvalidArgumentException;

/**
 * Value Object: Money (montante monetário em EUR)
 *
 * Representa um montante em euros com validação de negócio.
 * Evita erros na manipulação de dinheiro (precisão de float).
 *
 * Exemplos:
 * - Money::fromEuros(1299.99) → Estadia em Guadalupe
 * - Money::fromCents(129999) → Mesmo montante em cêntimos
 */
final readonly class Money
{
    private const CURRENCY = 'EUR';
    private const MIN_CENTS = 0;
    private const MAX_CENTS = 99999999; // 999.999,99 EUR

    /**
     * @param int $cents Montante em cêntimos (para evitar erros de float)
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
                sprintf('O montante não pode ser negativo: %d cêntimos', $this->cents)
            );
        }

        if ($this->cents > self::MAX_CENTS) {
            throw new InvalidArgumentException(
                sprintf('O montante excede o limite: %d cêntimos', $this->cents)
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

### 2. Email - Endereço de e-mail validado

```php
<?php

declare(strict_types=1);

namespace App\Domain\ValueObject;

use InvalidArgumentException;

/**
 * Value Object: Email
 *
 * Representa um endereço de e-mail validado.
 * Garante que um e-mail é sempre válido no domínio.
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
                sprintf('Endereço de e-mail inválido: %s', $this->value)
            );
        }

        if (!preg_match(self::PATTERN, $this->value)) {
            throw new InvalidArgumentException(
                sprintf('Formato de e-mail não conforme: %s', $this->value)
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

### 3. DateRange - Período de datas

```php
<?php

declare(strict_types=1);

namespace App\Domain\ValueObject;

use DateTimeImmutable;
use InvalidArgumentException;

/**
 * Value Object: DateRange (período)
 *
 * Representa um período com data de início e de fim.
 * Utilizado para as estadias, as reservas, etc.
 *
 * Exemplo:
 * - DateRange::fromDates($debut, $fin) → Estadia de 15/02 a 22/02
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
                    'A data de início deve ser anterior à data de fim: %s >= %s',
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
            'De %s a %s',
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

## Utilização numa entidade Doctrine

```php
use App\Domain\ValueObject\Money;
use App\Domain\ValueObject\Email;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
class Reservation
{
    #[ORM\Column(type: 'integer')]
    private int $prixCents; // Armazenamento em cêntimos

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

## Checklist Value Object

- [ ] Classe `final readonly`
- [ ] Construtor `private`
- [ ] Factory methods `public static`
- [ ] Validação no construtor
- [ ] Método `equals()` para comparação
- [ ] Método `toString()` para representação
- [ ] Sem setters (imutável)
- [ ] Testes unitários exaustivos (cobertura >90%)
- [ ] Documentação PHPDoc completa
- [ ] Exemplos de utilização em comentário
