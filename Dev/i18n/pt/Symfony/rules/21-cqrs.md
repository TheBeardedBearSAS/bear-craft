# Regra 07: CQRS - Command Query Responsibility Segregation

## Princípio fundamental

**Separar estritamente as mutações (Commands) das leituras (Queries).**

- **Commands** → Modificam o estado, retornam `void` ou ID
- **Queries** → Leem o estado, retornam DTOs (NUNCA entidades)

## Arquitetura CQRS

```
Presentation Layer
       ↓
Application Layer
├── Commands/        # Mutações
│   ├── CreateClientCommand.php
│   └── CreateClientHandler.php
└── Queries/         # Leituras
    ├── GetClientByIdQuery.php
    └── GetClientByIdHandler.php
       ↓
Domain Layer
```

## Commands (Write Side)

### 1. Estrutura de um Command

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

**Características**:
- ✅ `final readonly` class
- ✅ Public properties (DTO pattern)
- ✅ Value Objects (tipos fortes)
- ✅ Named constructor parameters
- ❌ SEM lógica de negócio
- ❌ SEM validação complexa (fica no Handler)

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
        // Validação de negócio
        if ($command->companyIdentifier !== null) {
            $this->companyValidator->validate($command->companyIdentifier);
        }

        // Verificar a unicidade do e-mail
        $existing = $this->clientRepository->findByEmail($command->email);
        if ($existing !== null) {
            throw new DuplicateEmailException($command->email);
        }

        // Criar a entidade
        $client = Client::create(
            clientId: $command->clientId,
            name: $command->name,
            email: $command->email,
            companyIdentifier: $command->companyIdentifier
        );

        // Persistir
        $this->clientRepository->save($client);

        // Despachar os eventos de domínio
        foreach ($client->releaseEvents() as $event) {
            $this->eventBus->dispatch($event);
        }
    }
}
```

**Características**:
- ✅ Retorna `void` (ou ID se necessário)
- ✅ Método `__invoke()` para invocação direta
- ✅ Validação de negócio complexa
- ✅ Orquestração (Repository + EventBus)
- ❌ SEM lógica de negócio (delegar ao Domain)

### 3. Registro no Symfony

```yaml
# config/services.yaml
services:
    App\Commercial\Application\Handler\:
        resource: '../src/Commercial/Application/Handler'
        tags:
            - { name: messenger.message_handler, bus: command.bus }
```

### 4. Dispatch do Command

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

### 1. Estrutura de uma Query

```php
// Application/Query/GetClientByIdQuery.php

final readonly class GetClientByIdQuery
{
    public function __construct(
        public ClientId $clientId
    ) {}
}
```

**Mais simples que um Command**:
- ✅ Somente parâmetros de busca
- ✅ Imutável
- ❌ SEM lógica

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

**Por que DTOs em vez de entidades?**
- ✅ Desacoplamento entre apresentação e domain
- ✅ Controle exato dos dados expostos
- ✅ Otimização (queries SQL customizadas)
- ✅ Evita o lazy loading N+1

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

**Características**:
- ✅ Retorna um DTO (NUNCA a entidade)
- ✅ Somente leitura (sem save())
- ✅ Exceção se não for encontrado
- ❌ SEM modificação de estado

### 4. Query com paginação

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

## Otimização das Queries

### 1. Queries SQL customizadas (Doctrine)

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

### 2. Projeções otimizadas

```php
public function searchAsDto(SearchClientsQuery $query): array
{
    $qb = $this->createQueryBuilder('c')
        ->select('c.id, c.name, c.email, c.status')  // Colunas mínimas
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

## Event Sourcing (opcional, avançado)

Para CQRS puro com Event Store:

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

## Anti-patterns a evitar

### ❌ Retornar uma entidade em uma Query

```php
// PROIBIDO
public function __invoke(GetClientByIdQuery $query): Client
{
    return $this->clientRepository->findById($query->clientId);
}
```

### ❌ Modificar o estado em uma Query

```php
// PROIBIDO
public function __invoke(GetClientByIdQuery $query): ClientDto
{
    $client = $this->clientRepository->findById($query->clientId);
    $client->incrementViewCount();  // ❌ Mutação em uma Query!
    return ClientDto::fromEntity($client);
}
```

### ❌ Retornar um ID complexo em um Command

```php
// EVITAR
public function __invoke(CreateClientCommand $command): Client
{
    // ...
    return $client;  // ❌ Informação demais, o ID basta
}

// PREFERIR
public function __invoke(CreateClientCommand $command): void
{
    // Ou ClientId se for realmente necessário
}
```

## Checklist CQRS

- [ ] Commands retornam `void` ou ID
- [ ] Queries retornam DTOs
- [ ] Nenhuma entidade exposta fora do Domain
- [ ] Handlers com `__invoke()`
- [ ] DTOs têm a factory `fromEntity()`
- [ ] Queries otimizadas (SELECT mínimo)
- [ ] Paginação em todas as listas
- [ ] Exceções de negócio claras
- [ ] Testes separados para Commands/Queries
- [ ] Message bus do Symfony configurado
