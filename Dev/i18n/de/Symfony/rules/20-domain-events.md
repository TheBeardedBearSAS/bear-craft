# Regel 06: Domain Events

## Definition

Ein **Domain Event** repräsentiert etwas, das in der Domain passiert ist und für andere Teile des Systems von Interesse ist.

## Struktur eines Events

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

## Event-Aufzeichnung

```php
// In der Aggregate Root
class Client extends AggregateRoot
{
    public function activate(): void
    {
        $this->status = ClientStatus::ACTIVE;
        $this->recordEvent(new ClientActivated($this->id));
    }
}

// AggregateRoot Basisklasse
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

## Event-Versand

```php
// Im Command Handler
final class CreateClientHandler
{
    public function __invoke(CreateClientCommand $command): void
    {
        $client = Client::create(...);
        $this->repository->save($client);

        // Alle Events versenden
        foreach ($client->releaseEvents() as $event) {
            $this->eventBus->dispatch($event);
        }
    }
}
```

## Zuverlässige Veröffentlichung (Outbox)

Wird erst nach `save()` dispatcht, geht das Event verloren, wenn der Prozess dazwischen abbricht. Seit Symfony 8.2 speichert die Option `outbox` eines Messenger-Transports die Nachrichten in der laufenden Transaktion; das Konsumieren von `async.outbox` leitet sie an den Zieltransport weiter. Aggregat speichern und in derselben Transaktion dispatchen. Vor 8.2 übernimmt ein Doctrine-Transport auf derselben Verbindung diese Rolle.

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
// Aggregat und Nachrichten werden in derselben Transaktion geschrieben
$this->entityManager->wrapInTransaction(function () use ($client): void {
    $this->entityManager->persist($client);

    foreach ($client->releaseEvents() as $event) {
        $this->eventBus->dispatch($event);
    }
});
```

Die Tabelle vorab anlegen (`messenger:setup-transports`) und `auto_setup` deaktivieren. Handler müssen idempotent sein (eine Nachricht kann mehrfach zugestellt werden).

## Domain Events Checkliste

- [ ] Klasse `final readonly`
- [ ] Implements `DomainEvent`
- [ ] Name in Vergangenheit (`ClientCreated`, `EmailUpdated`)
- [ ] Enthält minimal notwendige Daten
- [ ] `occurredOn` Zeitstempel
- [ ] `toArray()` Methode für Serialisierung
- [ ] Handler in Application Layer
- [ ] Async über Symfony Messenger wenn angemessen
