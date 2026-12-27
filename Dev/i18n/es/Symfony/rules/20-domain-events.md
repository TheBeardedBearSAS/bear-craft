# Regla 06: Domain Events

## Definición

Un **Domain Event** representa algo que ha sucedido en el dominio y que interesa a otras partes del sistema.

## Estructura de un Event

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

## Registro de Events

```php
// En el Aggregate Root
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

## Dispatch de Events

```php
// En el Command Handler
final class CreateClientHandler
{
    public function __invoke(CreateClientCommand $command): void
    {
        $client = Client::create(...);
        $this->repository->save($client);

        // Dispatcher todos los eventos
        foreach ($client->releaseEvents() as $event) {
            $this->eventBus->dispatch($event);
        }
    }
}
```

## Publicación fiable (Outbox)

Despachar después de `save()` pierde el evento si el proceso se detiene entre ambos. Con Symfony 8.2, la opción `outbox` de un transporte de Messenger guarda los mensajes en la transacción en curso; consumir `async.outbox` los reenvía al transporte de destino. Guarda el agregado y despacha dentro de la misma transacción. Antes de 8.2: un transporte Doctrine en la misma conexión cumple ese papel.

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
// El agregado y los mensajes se escriben en la misma transacción
$this->entityManager->wrapInTransaction(function () use ($client): void {
    $this->entityManager->persist($client);

    foreach ($client->releaseEvents() as $event) {
        $this->eventBus->dispatch($event);
    }
});
```

Crea la tabla de antemano (`messenger:setup-transports`) y desactiva `auto_setup`. Los handlers deben ser idempotentes (un mensaje puede entregarse más de una vez).

## Checklist Domain Events

- [ ] Clase `final readonly`
- [ ] Implements `DomainEvent`
- [ ] Nombre en pasado (`ClientCreated`, `EmailUpdated`)
- [ ] Contiene datos mínimos necesarios
- [ ] `occurredOn` timestamp
- [ ] Método `toArray()` para serialización
- [ ] Handler en Application layer
- [ ] Async vía Symfony Messenger si apropiado
