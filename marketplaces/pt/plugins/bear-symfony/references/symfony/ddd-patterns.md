# Padrões DDD

## Visão Geral

Este documento detalha os **padrões Domain-Driven Design** obrigatórios para o projeto.

> **Referências:**
> - `02-architecture-clean-ddd.md` - Arquitetura global
> - `04-solid-principles.md` - Princípios SOLID
> - `01-symfony-best-practices.md` - Padrões Symfony

---

## Sumário

1. [Aggregates (Agregados)](#aggregates-agregados)
2. [Entities vs Value Objects](#entities-vs-value-objects)
3. [Value Objects](#value-objects)
4. [Domain Events](#domain-events)
5. [Domain Services](#domain-services)
6. [Repositories](#repositories)
7. [Factories](#factories)
8. [Specifications](#specifications)

---

## Aggregates (Agregados)

### Definição

Um **Aggregate** é um cluster de objetos de domínio tratados como uma unidade coerente para as modificações de dados.

**Regras:**
1. Um Aggregate tem uma **Aggregate Root** (raiz)
2. Entidades externas só podem referenciar a Aggregate Root
3. As modificações passam SEMPRE pela Aggregate Root
4. Uma transação modifica UM ÚNICO Aggregate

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

    // ✅ Coleção de entidades filhas (partes do agregado)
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

        // ✅ Evento de domínio
        $reservation->recordEvent(
            new ReservationCreatedEvent($id, $clientEmail)
        );

        return $reservation;
    }

    // ✅ Modificação via Aggregate Root
    public function addParticipant(Participant $participant): void
    {
        // ✅ Validação das regras de negócio
        if (count($this->participants) >= 10) {
            throw new InvalidReservationException('Maximum 10 participants');
        }

        // ✅ O participante pertence à reserva
        $participant->assignToReservation($this);

        $this->participants[] = $participant;

        $this->recordEvent(
            new ParticipantAddedEvent($this->id, $participant->getId())
        );
    }

    // ✅ Remoção via Aggregate Root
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

    // ✅ Lógica de negócio dentro do agregado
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

    // ✅ Invariantes do agregado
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
        return $this->sejour ?? throw new \LogicException('Viagem não atribuída');
    }

    public function getStatut(): ReservationStatus
    {
        return $this->statut;
    }
}
```

### Entidade filha: Participant

```php
<?php

namespace App\Domain\Reservation\Entity;

use App\Domain\Reservation\ValueObject\ParticipantId;
use App\Domain\Shared\ValueObject\PersonName;

// ✅ Entidade (não é Aggregate Root)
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

    // ✅ Atribuição via Aggregate Root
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

### Regras dos Aggregates

1. **Acesso externo somente pela Aggregate Root**

```php
// ❌ RUIM: acesso direto ao participante
$participant = $participantRepository->find($participantId);
$participant->setAge(25);
$participantRepository->save($participant);

// ✅ BOM: modificação via Aggregate Root
$reservation = $reservationRepository->find($reservationId);
$reservation->updateParticipantAge($participantId, 25);
$reservationRepository->save($reservation);
```

2. **Uma transação = Um aggregate**

```php
// ❌ RUIM: modificar 2 aggregates em uma transação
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
    $this->repository->save($to); // ❌ 2 aggregates modificados
}

// ✅ BOM: usar um Domain Event
public function removeParticipant(ParticipantId $id): void
{
    $reservation = $this->repository->find($reservationId);
    $reservation->removeParticipant($participantId);
    $this->repository->save($reservation);

    // Evento para uma eventual transferência
    $this->eventBus->dispatch(
        new ParticipantRemovedFromReservationEvent($reservationId, $participantId)
    );
}
```

3. **Tamanho razoável dos aggregates**

```php
// ❌ GRANDE DEMAIS: Aggregate com mais de 1000 participantes
class Sejour // Aggregate Root
{
    private array $reservations = []; // 100 reservations
    // Cada reservation tem 10 participantes
    // = mais de 1000 objetos carregados!
}

// ✅ BOM: Aggregates menores
class Sejour // Aggregate Root
{
    // Referencia apenas os IDs
    private array $reservationIds = [];
}

class Reservation // Aggregate Root separado
{
    private SejourId $sejourId; // Referência por ID
    private array $participants = []; // Max 10
}
```

---

## Entities vs Value Objects

### Entities (Entidades)

**Definição:** Objeto identificado por sua identidade, não por seus atributos.

**Características:**
- ✅ Identidade única (ID)
- ✅ Mutável (pode mudar)
- ✅ Comparável por ID
- ✅ Ciclo de vida

**Exemplos Acme Travel:**
- `Reservation` (ID único)
- `Participant` (ID único)
- `Sejour` (ID único)

```php
<?php

namespace App\Domain\Reservation\Entity;

// ✅ ENTIDADE: identidade = ID
final class Reservation
{
    private ReservationId $id; // ✅ Identidade única

    // ✅ Mutável: o status pode mudar
    private ReservationStatus $statut;

    public function confirmer(): void
    {
        $this->statut = ReservationStatus::CONFIRMEE;
    }

    // ✅ Igualdade baseada no ID
    public function equals(self $other): bool
    {
        return $this->id->equals($other->id);
    }
}
```

### Value Objects (Objetos de Valor)

**Definição:** Objeto identificado por seus atributos, não por sua identidade.

**Características:**
- ✅ Imutável (readonly)
- ✅ Comparável por valor
- ✅ Sem identidade
- ✅ Substituível

**Exemplos Acme Travel:**
- `Money` (valor monetário)
- `Email` (endereço de e-mail)
- `DateRange` (período)
- `ReservationId` (identificador)

```php
<?php

namespace App\Domain\Reservation\ValueObject;

// ✅ VALUE OBJECT: identidade = valor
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

    // ✅ Imutável: retorna uma NOVA instância
    public function add(self $other): self
    {
        $this->ensureSameCurrency($other);

        return new self($this->amountCents + $other->amountCents);
    }

    public function multiply(float $multiplier): self
    {
        return new self((int) round($this->amountCents * $multiplier));
    }

    // ✅ Igualdade por valor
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

### Quando usar o quê?

| Critério | Entity | Value Object |
|---------|--------|--------------|
| **Identidade** | Importante | Não importante |
| **Mutabilidade** | Pode mudar | Imutável |
| **Igualdade** | Por ID | Por valor |
| **Exemplo** | `Reservation`, `Participant` | `Money`, `Email`, `DateRange` |

```php
// ❌ RUIM: Money como entidade
class Money
{
    private int $id; // ❌ Identidade desnecessária
    private float $amount;

    public function setAmount(float $amount): void // ❌ Mutável
    {
        $this->amount = $amount;
    }
}

// ✅ BOM: Money como Value Object
final readonly class Money
{
    private function __construct(
        private int $amountCents
    ) {}

    public function add(self $other): self // ✅ Imutável
    {
        return new self($this->amountCents + $other->amountCents);
    }
}
```

---

## Value Objects

### Money (Dinheiro)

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

### DateRange (Período)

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

### Definição

Um **Domain Event** representa algo que aconteceu no domínio e que interessa a outras partes do sistema.

### Características

- ✅ Imutável
- ✅ Passado (evento já ocorrido)
- ✅ Nomeado com um verbo no passado
- ✅ Contém os dados necessários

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

### Registro e dispatch

```php
<?php

// Na Aggregate Root
final class Reservation
{
    /** @var list<DomainEventInterface> */
    private array $domainEvents = [];

    public function confirmer(): void
    {
        $this->statut = ReservationStatus::CONFIRMEE;

        // ✅ Registra o evento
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

// No Use Case
final readonly class ConfirmReservationUseCase
{
    public function execute(ConfirmReservationCommand $command): void
    {
        $reservation = $this->repository->findById($command->reservationId);

        $reservation->confirmer();

        $this->repository->save($reservation);

        // ✅ Despacha os eventos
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

### Quando usar um Domain Service?

Use um Domain Service quando:
1. A lógica não "pertence" a nenhuma entidade específica
2. A operação exige vários aggregates
3. Há um cálculo complexo envolvendo vários Value Objects

### Example: ReservationPricingService

```php
<?php

namespace App\Domain\Reservation\Service;

use App\Domain\Reservation\Entity\Participant;
use App\Domain\Reservation\Entity\Reservation;
use App\Domain\Reservation\ValueObject\Money;
use App\Domain\Reservation\Pricing\DiscountPolicyInterface;

// ✅ DOMAIN SERVICE: lógica de negócio que não pertence a nenhuma entidade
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
        // Gratuito para bebês (< 3 anos)
        if ($participant->isBebe()) {
            return Money::zero();
        }

        // 50% para crianças (< 18 anos)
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

// ✅ Interface no domínio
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

// ✅ Implementação Doctrine na infraestrutura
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

### Quando usar uma Factory?

- Criação complexa de aggregates
- Reconstituição a partir da persistência
- Lógica de criação de negócio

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

        // Adiciona os participantes
        foreach ($participantsData as $data) {
            $participant = Participant::create(
                ParticipantId::generate(),
                PersonName::fromString($data['nom']),
                $data['age']
            );

            $reservation->addParticipant($participant);
        }

        $reservation->affecterSejour($sejour);

        // Calcula o preço
        $montant = $this->pricingService->calculateTotalPrice($reservation);
        $reservation->setMontantTotal($montant);

        return $reservation;
    }
}
```

---

## Specifications

### Padrão Specification

Encapsular as regras de negócio de seleção.

```php
<?php

namespace App\Domain\Reservation\Specification;

use App\Domain\Reservation\Entity\Reservation;

interface ReservationSpecificationInterface
{
    public function isSatisfiedBy(Reservation $reservation): bool;
}

// Especificação: reserva confirmada
final readonly class ConfirmedReservationSpecification implements ReservationSpecificationInterface
{
    public function isSatisfiedBy(Reservation $reservation): bool
    {
        return $reservation->getStatut() === ReservationStatus::CONFIRMEE;
    }
}

// Especificação: valor elevado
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

// Especificação composta: AND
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

// Utilização
$confirmedAndHighAmount = new AndSpecification(
    new ConfirmedReservationSpecification(),
    new HighAmountReservationSpecification(Money::fromEuros(1000))
);

if ($confirmedAndHighAmount->isSatisfiedBy($reservation)) {
    // ...
}
```

---

## Checklist DDD

- [ ] **Aggregates:** Identificados com Aggregate Roots
- [ ] **Entities:** Têm identidade (ID Value Object)
- [ ] **Value Objects:** Imutáveis (readonly)
- [ ] **Domain Events:** Registrados nos aggregates
- [ ] **Domain Services:** Para lógica que não pertence a nenhuma entidade
- [ ] **Repositories:** Interfaces no Domain, implementação na Infrastructure
- [ ] **Factories:** Para criação complexa de aggregates
- [ ] **Specifications:** Para encapsular as regras de seleção

---

**Última atualização:** 2025-01-26
**Versão:** 1.0.0
**Autor:** The Bearded Bear
