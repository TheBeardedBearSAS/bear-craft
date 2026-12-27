# Rule 07: CQRS - Command Query Responsibility Segregation

## Fundamental Principle

**Strictly separate mutations (Commands) from reads (Queries).**

- **Commands** → Change state, return `void` or an ID
- **Queries** → Read state, return DTOs (NEVER entities)

## CQRS Architecture

```
Presentation Layer
       ↓
Application Layer
├── Commands/        # Mutations
│   ├── CreateClientCommand.php
│   └── CreateClientHandler.php
└── Queries/         # Reads
    ├── GetClientByIdQuery.php
    └── GetClientByIdHandler.php
       ↓
Domain Layer
```

## Commands (Write Side)

### 1. Structure of a Command

```php
// Application/Command/CreateClientCommand.php

final readonly class CreateClientCommand
{
    public function __construct(
        public ClientId $clientId,
        public string $name,
        public Email $email,
        public ?CompanyIdentifier $companyIdentifier = null
    ) {}
}
```

**Characteristics**:
- ✅ `final readonly` class
- ✅ Public properties (DTO pattern)
- ✅ Value Objects (strong types)
- ✅ Named constructor parameters
- ❌ NO business logic
- ❌ NO complex validation (it belongs in the Handler)

### 2. Command Handler

```php
// Application/Handler/CreateClientHandler.php

final readonly class CreateClientHandler
{
    public function __construct(
        private ClientRepositoryInterface $clientRepository,
        private EventBusInterface $eventBus,
        private CompanyIdentifierValidatorInterface $companyValidator
    ) {}

    public function __invoke(CreateClientCommand $command): void
    {
        // Business validation
        if ($command->companyIdentifier !== null) {
            $this->companyValidator->validate($command->companyIdentifier);
        }

        // Check email uniqueness
        $existing = $this->clientRepository->findByEmail($command->email);
        if ($existing !== null) {
            throw new DuplicateEmailException($command->email);
        }

        // Create the entity
        $client = Client::create(
            clientId: $command->clientId,
            name: $command->name,
            email: $command->email,
            companyIdentifier: $command->companyIdentifier
        );

        // Persist
        $this->clientRepository->save($client);

        // Dispatch the domain events
        foreach ($client->releaseEvents() as $event) {
            $this->eventBus->dispatch($event);
        }
    }
}
```

**Characteristics**:
- ✅ Returns `void` (or an ID if necessary)
- ✅ `__invoke()` method for direct invocation
- ✅ Complex business validation
- ✅ Orchestration (Repository + EventBus)
- ❌ NO business logic (delegate to the Domain)

### 3. Symfony Registration

```yaml
# config/services.yaml
services:
    App\Commercial\Application\Handler\:
        resource: '../src/Commercial/Application/Handler'
        tags:
            - { name: messenger.message_handler, bus: command.bus }
```

### 4. Dispatching the Command

```php
// State/ClientProcessor.php (API Platform)

final readonly class ClientProcessor implements ProcessorInterface
{
    public function __construct(
        private CommandBusInterface $commandBus
    ) {}

    public function process(
        mixed $data,
        Operation $operation,
        array $uriVariables = [],
        array $context = []
    ): ClientResource {
        $clientId = ClientId::generate();

        $command = new CreateClientCommand(
            clientId: $clientId,
            name: $data->name,
            email: Email::fromString($data->email)
        );

        $this->commandBus->dispatch($command);

        return new ClientResource($clientId);
    }
}
```

## Queries (Read Side)

### 1. Structure of a Query

```php
// Application/Query/GetClientByIdQuery.php

final readonly class GetClientByIdQuery
{
    public function __construct(
        public ClientId $clientId
    ) {}
}
```

**Simpler than a Command**:
- ✅ Search parameters only
- ✅ Immutable
- ❌ NO logic

### 2. Data Transfer Object (DTO)

```php
// Application/DTO/ClientDto.php

final readonly class ClientDto
{
    public function __construct(
        public string $id,
        public string $name,
        public string $email,
        public ?string $companyIdentifier,
        public string $status,
        public string $createdAt
    ) {}

    public static function fromEntity(Client $client): self
    {
        return new self(
            id: $client->getId()->getValue(),
            name: $client->getName(),
            email: $client->getEmail()->getValue(),
            companyIdentifier: $client->getCompanyIdentifier()?->getValue(),
            status: $client->getStatus()->value,
            createdAt: $client->getCreatedAt()->format(DateTimeInterface::ATOM)
        );
    }

    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'companyIdentifier' => $this->companyIdentifier,
            'status' => $this->status,
            'createdAt' => $this->createdAt,
        ];
    }
}
```

**Why DTOs instead of entities?**
- ✅ Presentation/domain decoupling
- ✅ Exact control over the exposed data
- ✅ Optimization (custom SQL queries)
- ✅ Avoids N+1 lazy loading

### 3. Query Handler

```php
// Application/Handler/GetClientByIdHandler.php

final readonly class GetClientByIdHandler
{
    public function __construct(
        private ClientRepositoryInterface $clientRepository
    ) {}

    public function __invoke(GetClientByIdQuery $query): ClientDto
    {
        $client = $this->clientRepository->findById($query->clientId);

        if ($client === null) {
            throw new ClientNotFoundException($query->clientId);
        }

        return ClientDto::fromEntity($client);
    }
}
```

**Characteristics**:
- ✅ Returns a DTO (NEVER the entity)
- ✅ Read-only (no save())
- ✅ Exception if not found
- ❌ NO state modification

### 4. Query with Pagination

```php
// Application/Query/SearchClientsQuery.php

final readonly class SearchClientsQuery
{
    public function __construct(
        public ?string $name = null,
        public ?string $email = null,
        public ?ClientStatus $status = null,
        public int $page = 1,
        public int $limit = 20
    ) {}
}

// Handler

final readonly class SearchClientsHandler
{
    public function __invoke(SearchClientsQuery $query): ClientDtoCollection
    {
        $clients = $this->clientRepository->search(
            name: $query->name,
            email: $query->email,
            status: $query->status,
            page: $query->page,
            limit: $query->limit
        );

        return ClientDtoCollection::fromEntities($clients);
    }
}
```

## Query Optimization

### 1. Custom SQL Queries (Doctrine)

```php
// Infrastructure/Persistence/Doctrine/DoctrineClientRepository.php

public function findByIdAsDto(ClientId $id): ?ClientDto
{
    $qb = $this->createQueryBuilder('c')
        ->select('NEW ' . ClientDto::class . '(
            c.id,
            c.name,
            c.email,
            c.companyIdentifier,
            c.status,
            c.createdAt
        )')
        ->where('c.id = :id')
        ->setParameter('id', $id->getValue());

    return $qb->getQuery()->getOneOrNullResult();
}
```

### 2. Optimized Projections

```php
public function searchAsDto(SearchClientsQuery $query): array
{
    $qb = $this->createQueryBuilder('c')
        ->select('c.id, c.name, c.email, c.status')  // Minimal columns
        ->where('1 = 1');

    if ($query->name !== null) {
        $qb->andWhere('c.name LIKE :name')
            ->setParameter('name', '%' . $query->name . '%');
    }

    if ($query->status !== null) {
        $qb->andWhere('c.status = :status')
            ->setParameter('status', $query->status->value);
    }

    $qb->setFirstResult(($query->page - 1) * $query->limit)
        ->setMaxResults($query->limit);

    return $qb->getQuery()->getArrayResult();
}
```

## Event Sourcing (optional, advanced)

For pure CQRS with an Event Store:

```php
// Write side - Event Store
final class ClientEventStoreRepository
{
    public function save(Client $client): void
    {
        foreach ($client->releaseEvents() as $event) {
            $this->eventStore->append($event);
        }
    }

    public function load(ClientId $id): Client
    {
        $events = $this->eventStore->loadStream($id);
        return Client::reconstituteFromEvents($events);
    }
}

// Read side - Projection
final class ClientProjection
{
    public function onClientCreated(ClientCreated $event): void
    {
        $this->connection->insert('read_clients', [
            'id' => $event->clientId->getValue(),
            'name' => $event->name,
            'email' => $event->email->getValue(),
        ]);
    }

    public function onClientEmailUpdated(ClientEmailUpdated $event): void
    {
        $this->connection->update('read_clients', [
            'email' => $event->newEmail->getValue(),
        ], ['id' => $event->clientId->getValue()]);
    }
}
```

## Anti-patterns to Avoid

### ❌ Returning an Entity from a Query

```php
// FORBIDDEN
public function __invoke(GetClientByIdQuery $query): Client
{
    return $this->clientRepository->findById($query->clientId);
}
```

### ❌ Modifying State in a Query

```php
// FORBIDDEN
public function __invoke(GetClientByIdQuery $query): ClientDto
{
    $client = $this->clientRepository->findById($query->clientId);
    $client->incrementViewCount();  // ❌ Mutation in a Query!
    return ClientDto::fromEntity($client);
}
```

### ❌ Returning a Complex ID from a Command

```php
// AVOID
public function __invoke(CreateClientCommand $command): Client
{
    // ...
    return $client;  // ❌ Too much information, the ID is enough
}

// PREFER
public function __invoke(CreateClientCommand $command): void
{
    // Or ClientId if really necessary
}
```

## CQRS Checklist

- [ ] Commands return `void` or an ID
- [ ] Queries return DTOs
- [ ] No entity exposed outside the Domain
- [ ] Handlers with `__invoke()`
- [ ] DTOs have a `fromEntity()` factory
- [ ] Optimized queries (minimal SELECT)
- [ ] Pagination on all lists
- [ ] Clear business exceptions
- [ ] Separate Command/Query tests
- [ ] Symfony message bus configured
