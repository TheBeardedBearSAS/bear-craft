# Règle 06 : Domain Events

## Définition

Un **Domain Event** représente quelque chose qui s'est passé dans le domaine et qui intéresse d'autres parties du système.

## Structure d'un Event

```php
<?php

declare(strict_types=1);

namespace App\Commercial\Domain\Client\Event;

use App\Commercial\Domain\Client\ClientId;
use App\Commercial\Domain\Client\Email;
use App\Shared\Domain\DomainEvent;
use DateTimeImmutable;
use DateTimeInterface;

final readonly class ClientCreated implements DomainEvent
{
    public function __construct(
        public ClientId $clientId,
        public Email $email,
        public DateTimeImmutable $occurredOn = new DateTimeImmutable()
    ) {}

    public function getAggregateId(): string
    {
        return $this->clientId->getValue();
    }

    public function occurredOn(): DateTimeImmutable
    {
        return $this->occurredOn;
    }

    public function toArray(): array
    {
        return [
            'clientId' => $this->clientId->getValue(),
            'email' => $this->email->getValue(),
            'occurredOn' => $this->occurredOn->format(DateTimeInterface::ATOM),
        ];
    }
}
```

## Enregistrement des Events

```php
// Dans l'Aggregate Root
class Client extends AggregateRoot
{
    public function activate(): void
    {
        $this->status = ClientStatus::ACTIVE;
        $this->recordEvent(new ClientActivated($this->id));
    }
}

// Base class AggregateRoot
abstract class AggregateRoot
{
    private array $events = [];

    protected function recordEvent(DomainEvent $event): void
    {
        $this->events[] = $event;
    }

    public function releaseEvents(): array
    {
        $events = $this->events;
        $this->events = [];
        return $events;
    }
}
```

## Event Handlers (Application Layer)

```php
// Application/EventHandler/SendWelcomeEmailOnClientCreated.php

final readonly class SendWelcomeEmailOnClientCreated
{
    public function __construct(
        private EmailService $emailService
    ) {}

    public function __invoke(ClientCreated $event): void
    {
        $this->emailService->sendWelcomeEmail(
            $event->email,
            $event->clientId
        );
    }
}
```

## Dispatch des Events

```php
// Dans le Command Handler
final class CreateClientHandler
{
    public function __invoke(CreateClientCommand $command): void
    {
        $client = Client::create(...);
        $this->repository->save($client);

        // Dispatcher tous les événements
        foreach ($client->releaseEvents() as $event) {
            $this->eventBus->dispatch($event);
        }
    }
}
```

## Publication fiable (Outbox)

Dispatcher après `save()` perd l'événement si le processus s'arrête entre les deux. Avec Symfony 8.2, l'option `outbox` d'un transport Messenger stocke les messages dans la transaction en cours ; consommer `async.outbox` les transmet au transport cible. Enregistrer l'agrégat et dispatcher dans la même transaction. Avant 8.2 : un transport Doctrine sur la même connexion joue ce rôle.

```yaml
# config/packages/messenger.yaml
framework:
    messenger:
        transports:
            async:
                dsn: '%env(MESSENGER_TRANSPORT_DSN)%'
                outbox: 'doctrine://default?auto_setup=0'
```

```php
// Agrégat et messages sont écrits dans la même transaction
$this->entityManager->wrapInTransaction(function () use ($client): void {
    $this->entityManager->persist($client);

    foreach ($client->releaseEvents() as $event) {
        $this->eventBus->dispatch($event);
    }
});
```

Créer la table à l'avance (`messenger:setup-transports`) et désactiver `auto_setup`. Les handlers doivent être idempotents (un message peut être livré plusieurs fois).

## Checklist Domain Events

- [ ] Classe `final readonly`
- [ ] Implements `DomainEvent`
- [ ] Nom au passé (`ClientCreated`, `EmailUpdated`)
- [ ] Contient données minimales nécessaires
- [ ] `occurredOn` timestamp
- [ ] Méthode `toArray()` pour serialization
- [ ] Handler dans Application layer
- [ ] Async via Symfony Messenger si approprié
