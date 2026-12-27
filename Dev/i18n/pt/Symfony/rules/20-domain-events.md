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

## Publicação fiável (Outbox)

Despachar depois de `save()` perde o evento se o processo parar entre os dois. Com o Symfony 8.2, a opção `outbox` de um transporte do Messenger guarda as mensagens na transação em curso; consumir `async.outbox` reencaminha-as para o transporte de destino. Guarde o agregado e despache dentro da mesma transação. Antes da 8.2: um transporte Doctrine na mesma ligação desempenha este papel.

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
// O agregado e as mensagens são escritos na mesma transação
$this->entityManager->wrapInTransaction(function () use ($client): void {
    $this->entityManager->persist($client);

    foreach ($client->releaseEvents() as $event) {
        $this->eventBus->dispatch($event);
    }
});
```

Crie a tabela previamente (`messenger:setup-transports`) e desative `auto_setup`. Os handlers devem ser idempotentes (uma mensagem pode ser entregue mais de uma vez).

## Checklist Domain Events

- [ ] Classe `final readonly`
- [ ] Implements `DomainEvent`
- [ ] Nom au passé (`ClientCreated`, `EmailUpdated`)
- [ ] Contient données minimales nécessaires
- [ ] `occurredOn` timestamp
- [ ] Méthode `toArray()` pour serialization
- [ ] Handler dans Application layer
- [ ] Async via Symfony Messenger si approprié
