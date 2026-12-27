# Template: Domain Event (DDD)

> **Padrão DDD** - Evento de negócio que representa um facto ocorrido
> Referência: `.claude/references/symfony/architecture.md`

## O que é um Domain Event?

Um Domain Event é:
- ✅ **Imutável** (readonly class)
- ✅ **Nomeado no passado** (ReservationCreated, not CreateReservation)
- ✅ **Transporta os dados necessários** (aggregate ID + contexto)
- ✅ **Com data e hora** (occurredOn timestamp)
- ✅ **Publicado pelo aggregate root**

**Porquê utilizar Domain Events?**
- Desacoplamento entre aggregates
- Rastreabilidade (audit log)
- Comunicação assíncrona (message bus)
- Event Sourcing (opcional)

---

## Template PHP 8.2+

```php
<?php

declare(strict_types=1);

namespace App\Domain\Event;

use Symfony\Component\Uid\Uuid;

/**
 * Domain Event: [NomeEvent]
 *
 * Disparado quando: [Condição de disparo]
 *
 * Âmbito: [Descrição do que este evento representa]
 *
 * Subscribers potenciais:
 * - [Subscriber 1]: [Ação executada]
 * - [Subscriber 2]: [Ação executada]
 */
final readonly class [NomeEvent]
{
    private \DateTimeImmutable $occurredOn;

    public function __construct(
        private Uuid $aggregateId,
        // Outros dados do contexto...
    ) {
        $this->occurredOn = new \DateTimeImmutable();
    }

    public function getAggregateId(): Uuid
    {
        return $this->aggregateId;
    }

    public function getOccurredOn(): \DateTimeImmutable
    {
        return $this->occurredOn;
    }

    /**
     * Devolve os dados do evento (para serialização)
     *
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'aggregate_id' => $this->aggregateId->toRfc4122(),
            'occurred_on' => $this->occurredOn->format(\DateTimeInterface::ATOM),
            // Outros campos...
        ];
    }
}
```

---

## Exemplos concretos da Acme Travel

### 1. ReservationCreated

```php
<?php

declare(strict_types=1);

namespace App\Domain\Event;

use App\Domain\Entity\Reservation;
use Symfony\Component\Uid\Uuid;

/**
 * Domain Event: ReservationCreated
 *
 * Disparado quando: É criada uma nova reserva
 *
 * Âmbito: Representa a criação inicial de uma reserva
 *
 * Subscribers potenciais:
 * - ReservationNotificationSubscriber: Envia e-mail de confirmação ao cliente
 * - AdminNotificationSubscriber: Notifica o admin de uma nova reserva
 * - AuditLogSubscriber: Regista o evento nos logs
 */
final readonly class ReservationCreated
{
    private Uuid $reservationId;
    private Uuid $sejourId;
    private string $emailContact;
    private int $nbParticipants;
    private \DateTimeImmutable $occurredOn;

    public function __construct(Reservation $reservation)
    {
        $this->reservationId = $reservation->getId();
        $this->sejourId = $reservation->getSejour()->getId();
        $this->emailContact = $reservation->getEmailContact();
        $this->nbParticipants = $reservation->getNbParticipants();
        $this->occurredOn = new \DateTimeImmutable();
    }

    public function getReservationId(): Uuid
    {
        return $this->reservationId;
    }

    public function getSejourId(): Uuid
    {
        return $this->sejourId;
    }

    public function getEmailContact(): string
    {
        return $this->emailContact;
    }

    public function getNbParticipants(): int
    {
        return $this->nbParticipants;
    }

    public function getOccurredOn(): \DateTimeImmutable
    {
        return $this->occurredOn;
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'event_type' => 'reservation.created',
            'reservation_id' => $this->reservationId->toRfc4122(),
            'sejour_id' => $this->sejourId->toRfc4122(),
            'email_contact' => $this->emailContact,
            'nb_participants' => $this->nbParticipants,
            'occurred_on' => $this->occurredOn->format(\DateTimeInterface::ATOM),
        ];
    }
}
```

**Subscriber (Event Handler):**
```php
<?php

declare(strict_types=1);

namespace App\Application\EventSubscriber;

use App\Domain\Event\ReservationCreated;
use App\Application\Mailer\ReservationMailer;
use App\Domain\Repository\ReservationRepositoryInterface;
use Psr\Log\LoggerInterface;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;

/**
 * Subscriber: Notificação ao cliente na criação de uma reserva
 */
final readonly class ReservationNotificationSubscriber implements EventSubscriberInterface
{
    public function __construct(
        private ReservationRepositoryInterface $reservationRepository,
        private ReservationMailer $mailer,
        private LoggerInterface $logger,
    ) {
    }

    public static function getSubscribedEvents(): array
    {
        return [
            ReservationCreated::class => 'onReservationCreated',
        ];
    }

    public function onReservationCreated(ReservationCreated $event): void
    {
        // Obter a reserva completa
        $reservation = $this->reservationRepository->find($event->getReservationId());

        if (!$reservation) {
            $this->logger->error('Reservation not found for event', [
                'reservation_id' => $event->getReservationId()->toRfc4122(),
            ]);
            return;
        }

        // Enviar o e-mail de confirmação
        $this->mailer->sendConfirmationClient($reservation);

        $this->logger->info('E-mail de confirmação enviado', [
            'reservation_id' => $reservation->getId()->toRfc4122(),
            'email' => $event->getEmailContact(),
        ]);
    }
}
```

---

### 2. ReservationConfirmed

```php
<?php

declare(strict_types=1);

namespace App\Domain\Event;

use App\Domain\Entity\Reservation;
use Symfony\Component\Uid\Uuid;

/**
 * Domain Event: ReservationConfirmed
 *
 * Disparado quando: O pagamento de uma reserva é confirmado
 *
 * Âmbito: Representa a validação definitiva da reserva
 *
 * Subscribers potenciais:
 * - ReservationConfirmedMailer: Envia e-mail de confirmação do pagamento
 * - SejourCapacityUpdater: Atualiza os lugares restantes
 * - InvoiceGenerator: Gera a fatura em PDF
 * - CalendarSynchronizer: Adiciona ao calendário partilhado
 */
final readonly class ReservationConfirmed
{
    private Uuid $reservationId;
    private Uuid $sejourId;
    private int $montantTotalCents;
    private \DateTimeImmutable $confirmedAt;
    private \DateTimeImmutable $occurredOn;

    public function __construct(Reservation $reservation)
    {
        $this->reservationId = $reservation->getId();
        $this->sejourId = $reservation->getSejour()->getId();
        $this->montantTotalCents = $reservation->getMontantTotal()->toCents();
        $this->confirmedAt = $reservation->getConfirmedAt() ?? new \DateTimeImmutable();
        $this->occurredOn = new \DateTimeImmutable();
    }

    public function getReservationId(): Uuid
    {
        return $this->reservationId;
    }

    public function getSejourId(): Uuid
    {
        return $this->sejourId;
    }

    public function getMontantTotalCents(): int
    {
        return $this->montantTotalCents;
    }

    public function getConfirmedAt(): \DateTimeImmutable
    {
        return $this->confirmedAt;
    }

    public function getOccurredOn(): \DateTimeImmutable
    {
        return $this->occurredOn;
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'event_type' => 'reservation.confirmed',
            'reservation_id' => $this->reservationId->toRfc4122(),
            'sejour_id' => $this->sejourId->toRfc4122(),
            'montant_total_cents' => $this->montantTotalCents,
            'confirmed_at' => $this->confirmedAt->format(\DateTimeInterface::ATOM),
            'occurred_on' => $this->occurredOn->format(\DateTimeInterface::ATOM),
        ];
    }
}
```

---

### 3. ReservationCancelled

```php
<?php

declare(strict_types=1);

namespace App\Domain\Event;

use App\Domain\Entity\Reservation;
use Symfony\Component\Uid\Uuid;

/**
 * Domain Event: ReservationCancelled
 *
 * Disparado quando: Uma reserva é cancelada
 *
 * Âmbito: Representa o cancelamento de uma reserva (cliente ou admin)
 *
 * Subscribers potenciais:
 * - ReservationCancelledMailer: Envia e-mail de cancelamento
 * - SejourCapacityUpdater: Liberta os lugares reservados
 * - RefundProcessor: Trata o reembolso, se aplicável
 */
final readonly class ReservationCancelled
{
    private Uuid $reservationId;
    private Uuid $sejourId;
    private string $motif;
    private bool $wasConfirmed;
    private \DateTimeImmutable $occurredOn;

    public function __construct(Reservation $reservation, string $motif)
    {
        $this->reservationId = $reservation->getId();
        $this->sejourId = $reservation->getSejour()->getId();
        $this->motif = $motif;
        $this->wasConfirmed = $reservation->isConfirmee();
        $this->occurredOn = new \DateTimeImmutable();
    }

    public function getReservationId(): Uuid
    {
        return $this->reservationId;
    }

    public function getSejourId(): Uuid
    {
        return $this->sejourId;
    }

    public function getMotif(): string
    {
        return $this->motif;
    }

    public function wasConfirmed(): bool
    {
        return $this->wasConfirmed;
    }

    public function getOccurredOn(): \DateTimeImmutable
    {
        return $this->occurredOn;
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'event_type' => 'reservation.cancelled',
            'reservation_id' => $this->reservationId->toRfc4122(),
            'sejour_id' => $this->sejourId->toRfc4122(),
            'motif' => $this->motif,
            'was_confirmed' => $this->wasConfirmed,
            'occurred_on' => $this->occurredOn->format(\DateTimeInterface::ATOM),
        ];
    }
}
```

---

### 4. ParticipantAdded

```php
<?php

declare(strict_types=1);

namespace App\Domain\Event;

use App\Domain\Entity\Reservation;
use App\Domain\Entity\Participant;
use Symfony\Component\Uid\Uuid;

/**
 * Domain Event: ParticipantAdded
 *
 * Disparado quando: Um participante é adicionado a uma reserva
 *
 * Âmbito: Representa a adição de um participante (com impacto no preço)
 *
 * Subscribers potenciais:
 * - PriceRecalculationSubscriber: Recalcula o preço total
 * - ParticipantDataValidator: Valida os dados RGPD
 */
final readonly class ParticipantAdded
{
    private Uuid $reservationId;
    private Uuid $participantId;
    private string $participantNom;
    private string $participantPrenom;
    private int $numeroOrdre;
    private \DateTimeImmutable $occurredOn;

    public function __construct(Reservation $reservation, Participant $participant)
    {
        $this->reservationId = $reservation->getId();
        $this->participantId = $participant->getId();
        $this->participantNom = $participant->getNom();
        $this->participantPrenom = $participant->getPrenom();
        $this->numeroOrdre = $participant->getNumeroOrdre();
        $this->occurredOn = new \DateTimeImmutable();
    }

    public function getReservationId(): Uuid
    {
        return $this->reservationId;
    }

    public function getParticipantId(): Uuid
    {
        return $this->participantId;
    }

    public function getParticipantNom(): string
    {
        return $this->participantNom;
    }

    public function getParticipantPrenom(): string
    {
        return $this->participantPrenom;
    }

    public function getNumeroOrdre(): int
    {
        return $this->numeroOrdre;
    }

    public function getOccurredOn(): \DateTimeImmutable
    {
        return $this->occurredOn;
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'event_type' => 'participant.added',
            'reservation_id' => $this->reservationId->toRfc4122(),
            'participant_id' => $this->participantId->toRfc4122(),
            'participant_nom' => $this->participantNom,
            'participant_prenom' => $this->participantPrenom,
            'numero_ordre' => $this->numeroOrdre,
            'occurred_on' => $this->occurredOn->format(\DateTimeInterface::ATOM),
        ];
    }
}
```

---

## Publicação dos eventos (Event Dispatcher)

### Configuração Symfony

```yaml
# config/services.yaml
services:
    # Event subscribers auto-tagging
    App\Application\EventSubscriber\:
        resource: '../src/Application/EventSubscriber'
        tags: ['kernel.event_subscriber']

    # Event dispatcher
    Symfony\Contracts\EventDispatcher\EventDispatcherInterface: '@event_dispatcher'
```

### Dispatcher num serviço

```php
<?php

namespace App\Application\Service;

use App\Domain\Entity\Reservation;
use App\Domain\Repository\ReservationRepositoryInterface;
use Symfony\Contracts\EventDispatcher\EventDispatcherInterface;
use Doctrine\ORM\EntityManagerInterface;

final readonly class ReservationService
{
    public function __construct(
        private ReservationRepositoryInterface $reservationRepository,
        private EntityManagerInterface $entityManager,
        private EventDispatcherInterface $eventDispatcher,
    ) {
    }

    public function createReservation(array $data): Reservation
    {
        $reservation = new Reservation(...);

        // Guardar
        $this->reservationRepository->save($reservation, true);

        // Publicar os eventos de domínio
        foreach ($reservation->pullDomainEvents() as $event) {
            $this->eventDispatcher->dispatch($event);
        }

        return $reservation;
    }
}
```

### Alternativa: Event Listener Doctrine

```php
<?php

namespace App\Infrastructure\EventListener;

use App\Domain\Entity\Reservation;
use Doctrine\Bundle\DoctrineBundle\Attribute\AsEntityListener;
use Doctrine\ORM\Event\PostPersistEventArgs;
use Doctrine\ORM\Events;
use Symfony\Contracts\EventDispatcher\EventDispatcherInterface;

/**
 * Listener Doctrine: Publica automaticamente os domain events após o persist
 */
#[AsEntityListener(event: Events::postPersist, entity: Reservation::class)]
final readonly class ReservationDomainEventPublisher
{
    public function __construct(
        private EventDispatcherInterface $eventDispatcher
    ) {
    }

    public function postPersist(Reservation $reservation, PostPersistEventArgs $event): void
    {
        // Publicar todos os eventos de domínio
        foreach ($reservation->pullDomainEvents() as $domainEvent) {
            $this->eventDispatcher->dispatch($domainEvent);
        }
    }
}
```

---

## Testes dos Domain Events

```php
<?php

namespace App\Tests\Unit\Domain\Event;

use PHPUnit\Framework\Attributes\Test;
use App\Domain\Entity\Reservation;
use App\Domain\Entity\Sejour;
use App\Domain\Event\ReservationCreated;
use PHPUnit\Framework\TestCase;

class ReservationCreatedTest extends TestCase
{
    #[Test]
    public function it_creates_event_from_reservation(): void
    {
        // ARRANGE
        $sejour = new Sejour();
        $reservation = new Reservation($sejour, 'client@example.com', '0612345678');

        // ACT
        $event = new ReservationCreated($reservation);

        // ASSERT
        $this->assertEquals($reservation->getId(), $event->getReservationId());
        $this->assertEquals($sejour->getId(), $event->getSejourId());
        $this->assertEquals('client@example.com', $event->getEmailContact());
        $this->assertInstanceOf(\DateTimeImmutable::class, $event->getOccurredOn());
    }

    #[Test]
    public function it_serializes_to_array(): void
    {
        // ARRANGE
        $sejour = new Sejour();
        $reservation = new Reservation($sejour, 'client@example.com', '0612345678');
        $event = new ReservationCreated($reservation);

        // ACT
        $array = $event->toArray();

        // ASSERT
        $this->assertArrayHasKey('event_type', $array);
        $this->assertEquals('reservation.created', $array['event_type']);
        $this->assertArrayHasKey('reservation_id', $array);
        $this->assertArrayHasKey('occurred_on', $array);
    }
}
```

```php
<?php

namespace App\Tests\Integration\EventSubscriber;

use PHPUnit\Framework\Attributes\Test;
use App\Domain\Entity\Reservation;
use App\Domain\Event\ReservationCreated;
use App\Application\EventSubscriber\ReservationNotificationSubscriber;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

class ReservationNotificationSubscriberTest extends KernelTestCase
{
    #[Test]
    public function it_sends_email_on_reservation_created(): void
    {
        // ARRANGE
        self::bootKernel();
        $container = self::getContainer();

        $reservation = $this->createReservation();
        $event = new ReservationCreated($reservation);

        // ACT
        $container->get('event_dispatcher')->dispatch($event);

        // ASSERT
        $this->assertEmailCount(1);
        $this->assertEmailAddressContains(
            $this->getMailerMessage(0),
            'to',
            'client@example.com'
        );
    }
}
```

---

## Checklist Domain Event

- [ ] Classe `final readonly`
- [ ] Nomeado no passado (ReservationCreated, not CreateReservation)
- [ ] Propriedade `occurredOn` (timestamp)
- [ ] Referencia o aggregate ID (Uuid)
- [ ] O construtor recebe a entidade completa
- [ ] Método `toArray()` para serialização
- [ ] Sem lógica de negócio (apenas dados)
- [ ] Contexto e subscribers potenciais documentados
- [ ] Testes unitários (criação, serialização)
- [ ] Testes de integração (subscribers)
