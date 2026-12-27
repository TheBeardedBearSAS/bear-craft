# Rule 06: Domain Events

## Definition

A **Domain Event** represents something that happened in the domain and that matters to other parts of the system.

## Structure of an Event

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

## Recording Events

```php
// In the Aggregate Root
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

## Dispatching Events

```php
// In the Command Handler
final class CreateClientHandler
{
    public function __invoke(CreateClientCommand $command): void
    {
        $client = Client::create(...);
        $this->repository->save($client);

        // Dispatch all events
        foreach ($client->releaseEvents() as $event) {
            $this->eventBus->dispatch($event);
        }
    }
}
```

## Reliable publishing (Outbox)

Dispatching after `save()` loses the event if the process stops in between. With Symfony 8.2, the `outbox` option of a Messenger transport stores messages in the current transaction; consuming `async.outbox` forwards them to the target transport. Save the aggregate and dispatch inside one transaction. Before 8.2: a Doctrine transport on the same connection plays this role.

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
// Aggregate and messages are written in the same transaction
$this->entityManager->wrapInTransaction(function () use ($client): void {
    $this->entityManager->persist($client);

    foreach ($client->releaseEvents() as $event) {
        $this->eventBus->dispatch($event);
    }
});
```

Create the table beforehand (`messenger:setup-transports`) and disable `auto_setup`. Handlers must be idempotent (a message can be delivered more than once).

## Domain Events Checklist

- [ ] `final readonly` class
- [ ] Implements `DomainEvent`
- [ ] Past-tense name (`ClientCreated`, `EmailUpdated`)
- [ ] Contains the minimum required data
- [ ] `occurredOn` timestamp
- [ ] `toArray()` method for serialization
- [ ] Handler in the Application layer
- [ ] Async through Symfony Messenger if appropriate
