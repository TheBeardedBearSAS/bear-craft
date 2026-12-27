# Arquitetura PHP - Clean Architecture e padrões modernos

## Princípios de arquitetura

### 1. Camadas da Clean Architecture

As aplicações PHP devem seguir a Clean Architecture com uma separação clara de responsabilidades:

```
src/
├── Domain/                    # Lógica de negócio central (sem dependências)
│   ├── Entity/                # Entidades de negócio
│   ├── ValueObject/           # Tipos de valor imutáveis
│   ├── Repository/            # Interfaces de repositório (contratos)
│   ├── Service/               # Serviços de domínio
│   ├── Event/                 # Eventos de domínio
│   └── Exception/             # Exceções de domínio
│
├── Application/               # Casos de uso e orquestração
│   ├── UseCase/               # Casos de uso da aplicação
│   │   ├── User/
│   │   │   ├── CreateUser/
│   │   │   │   ├── CreateUserCommand.php
│   │   │   │   ├── CreateUserHandler.php
│   │   │   │   └── CreateUserResponse.php
│   │   │   └── GetUser/
│   │   └── Order/
│   ├── DTO/                   # Objetos de transferência de dados
│   ├── Service/               # Serviços de aplicação
│   └── Exception/             # Exceções de aplicação
│
├── Infrastructure/            # Aspectos externos
│   ├── Persistence/           # Implementações de banco de dados
│   │   ├── Doctrine/          # Repositórios Doctrine ORM
│   │   └── PDO/               # Repositórios PDO puros
│   ├── Http/                  # Implementações de cliente HTTP
│   ├── Mailer/                # Implementações do serviço de e-mail
│   ├── Cache/                 # Implementações de cache
│   └── Queue/                 # Implementações de filas
│
└── Presentation/              # Camada de interface e API
    ├── Controller/            # Controladores HTTP
    ├── Console/               # Comandos CLI
    ├── Api/                   # Endpoints da API
    │   ├── v1/
    │   └── v2/
    └── Middleware/            # Middleware HTTP
```

### 2. Regra de dependência

```
┌─────────────────────────────────────────────────────┐
│                   Presentation                       │
│              (Controllers, Console)                  │
└────────────────────────┬────────────────────────────┘
                         │ depende de
┌────────────────────────▼────────────────────────────┐
│                   Infrastructure                     │
│         (Doctrine, PDO, HTTP Clients)                │
└────────────────────────┬────────────────────────────┘
                         │ depende de
┌────────────────────────▼────────────────────────────┐
│                    Application                       │
│           (Use Cases, Services, DTOs)                │
└────────────────────────┬────────────────────────────┘
                         │ depende de
┌────────────────────────▼────────────────────────────┐
│                      Domain                          │
│     (Entities, Value Objects, Interfaces)            │
└─────────────────────────────────────────────────────┘
```

**CRÍTICO**: as dependências DEVEM apontar apenas para dentro. O Domain NÃO tem dependências externas.

## Camada Domain

### Design de entidades

```php
<?php

declare(strict_types=1);

namespace App\Domain\Entity;

use App\Domain\ValueObject\Email;
use App\Domain\ValueObject\UserId;
use App\Domain\Event\UserCreatedEvent;
use DateTimeImmutable;

final class User
{
    private array $domainEvents = [];

    private function __construct(
        private readonly UserId $id,
        private Email $email,
        private string $name,
        private UserStatus $status,
        private readonly DateTimeImmutable $createdAt,
    ) {}

    public static function create(
        UserId $id,
        Email $email,
        string $name,
    ): self {
        $user = new self(
            id: $id,
            email: $email,
            name: $name,
            status: UserStatus::PENDING,
            createdAt: new DateTimeImmutable(),
        );

        $user->recordEvent(new UserCreatedEvent($id));

        return $user;
    }

    public function activate(): void
    {
        if ($this->status !== UserStatus::PENDING) {
            throw new InvalidUserStateException('Apenas usuários pendentes podem ser ativados');
        }

        $this->status = UserStatus::ACTIVE;
        $this->recordEvent(new UserActivatedEvent($this->id));
    }

    public function changeEmail(Email $newEmail): void
    {
        $this->email = $newEmail;
    }

    public function getId(): UserId
    {
        return $this->id;
    }

    public function getEmail(): Email
    {
        return $this->email;
    }

    public function getName(): string
    {
        return $this->name;
    }

    public function getStatus(): UserStatus
    {
        return $this->status;
    }

    public function pullDomainEvents(): array
    {
        $events = $this->domainEvents;
        $this->domainEvents = [];
        return $events;
    }

    private function recordEvent(object $event): void
    {
        $this->domainEvents[] = $event;
    }
}
```

### Value Objects

```php
<?php

declare(strict_types=1);

namespace App\Domain\ValueObject;

use App\Domain\Exception\InvalidEmailException;

final readonly class Email
{
    private function __construct(
        private string $value,
    ) {}

    public static function fromString(string $email): self
    {
        $email = trim(strtolower($email));

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new InvalidEmailException($email);
        }

        return new self($email);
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

```php
<?php

declare(strict_types=1);

namespace App\Domain\ValueObject;

use Ramsey\Uuid\Uuid;
use Ramsey\Uuid\UuidInterface;

final readonly class UserId
{
    private function __construct(
        private UuidInterface $value,
    ) {}

    public static function generate(): self
    {
        return new self(Uuid::uuid4());
    }

    public static function fromString(string $id): self
    {
        return new self(Uuid::fromString($id));
    }

    public function getValue(): string
    {
        return $this->value->toString();
    }

    public function equals(self $other): bool
    {
        return $this->value->equals($other->value);
    }

    public function __toString(): string
    {
        return $this->value->toString();
    }
}
```

### Interface de Repository (Domain)

```php
<?php

declare(strict_types=1);

namespace App\Domain\Repository;

use App\Domain\Entity\User;
use App\Domain\ValueObject\UserId;
use App\Domain\ValueObject\Email;

interface UserRepositoryInterface
{
    public function find(UserId $id): ?User;

    public function findByEmail(Email $email): ?User;

    /** @return User[] */
    public function findAll(): array;

    public function save(User $user): void;

    public function delete(User $user): void;

    public function nextIdentity(): UserId;
}
```

## Camada Application

### Padrão Use Case (Command/Handler)

```php
<?php

declare(strict_types=1);

namespace App\Application\UseCase\User\CreateUser;

final readonly class CreateUserCommand
{
    public function __construct(
        public string $email,
        public string $name,
        public string $password,
    ) {}
}
```

```php
<?php

declare(strict_types=1);

namespace App\Application\UseCase\User\CreateUser;

use App\Domain\Entity\User;
use App\Domain\Repository\UserRepositoryInterface;
use App\Domain\ValueObject\Email;
use App\Application\Exception\UserAlreadyExistsException;
use App\Application\Service\PasswordHasherInterface;

final readonly class CreateUserHandler
{
    public function __construct(
        private UserRepositoryInterface $userRepository,
        private PasswordHasherInterface $passwordHasher,
    ) {}

    public function handle(CreateUserCommand $command): CreateUserResponse
    {
        $email = Email::fromString($command->email);

        // Verificar se o usuário existe
        if ($this->userRepository->findByEmail($email) !== null) {
            throw new UserAlreadyExistsException($email);
        }

        // Criar o usuário
        $user = User::create(
            id: $this->userRepository->nextIdentity(),
            email: $email,
            name: $command->name,
        );

        // Salvar
        $this->userRepository->save($user);

        return new CreateUserResponse(
            id: $user->getId()->getValue(),
            email: $user->getEmail()->getValue(),
            name: $user->getName(),
        );
    }
}
```

```php
<?php

declare(strict_types=1);

namespace App\Application\UseCase\User\CreateUser;

final readonly class CreateUserResponse
{
    public function __construct(
        public string $id,
        public string $email,
        public string $name,
    ) {}
}
```

### Padrão Query

```php
<?php

declare(strict_types=1);

namespace App\Application\UseCase\User\GetUser;

final readonly class GetUserQuery
{
    public function __construct(
        public string $userId,
    ) {}
}
```

```php
<?php

declare(strict_types=1);

namespace App\Application\UseCase\User\GetUser;

use App\Domain\Repository\UserRepositoryInterface;
use App\Domain\ValueObject\UserId;
use App\Application\Exception\UserNotFoundException;

final readonly class GetUserHandler
{
    public function __construct(
        private UserRepositoryInterface $userRepository,
    ) {}

    public function handle(GetUserQuery $query): GetUserResponse
    {
        $user = $this->userRepository->find(
            UserId::fromString($query->userId)
        );

        if ($user === null) {
            throw new UserNotFoundException($query->userId);
        }

        return new GetUserResponse(
            id: $user->getId()->getValue(),
            email: $user->getEmail()->getValue(),
            name: $user->getName(),
            status: $user->getStatus()->value,
        );
    }
}
```

## Camada Infrastructure

### Implementação do Repository Doctrine

```php
<?php

declare(strict_types=1);

namespace App\Infrastructure\Persistence\Doctrine;

use App\Domain\Entity\User;
use App\Domain\Repository\UserRepositoryInterface;
use App\Domain\ValueObject\Email;
use App\Domain\ValueObject\UserId;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\EntityRepository;

final class DoctrineUserRepository implements UserRepositoryInterface
{
    private EntityRepository $repository;

    public function __construct(
        private readonly EntityManagerInterface $entityManager,
    ) {
        $this->repository = $entityManager->getRepository(User::class);
    }

    public function find(UserId $id): ?User
    {
        return $this->repository->find($id->getValue());
    }

    public function findByEmail(Email $email): ?User
    {
        return $this->repository->findOneBy(['email.value' => $email->getValue()]);
    }

    public function findAll(): array
    {
        return $this->repository->findAll();
    }

    public function save(User $user): void
    {
        $this->entityManager->persist($user);
        $this->entityManager->flush();
    }

    public function delete(User $user): void
    {
        $this->entityManager->remove($user);
        $this->entityManager->flush();
    }

    public function nextIdentity(): UserId
    {
        return UserId::generate();
    }
}
```

## Camada Presentation

### Controlador (independente do framework)

```php
<?php

declare(strict_types=1);

namespace App\Presentation\Controller;

use App\Application\UseCase\User\CreateUser\CreateUserCommand;
use App\Application\UseCase\User\CreateUser\CreateUserHandler;
use App\Application\UseCase\User\GetUser\GetUserQuery;
use App\Application\UseCase\User\GetUser\GetUserHandler;
use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface;

final readonly class UserController
{
    public function __construct(
        private CreateUserHandler $createUserHandler,
        private GetUserHandler $getUserHandler,
    ) {}

    public function create(ServerRequestInterface $request): ResponseInterface
    {
        $data = $request->getParsedBody();

        $command = new CreateUserCommand(
            email: $data['email'] ?? '',
            name: $data['name'] ?? '',
            password: $data['password'] ?? '',
        );

        $response = $this->createUserHandler->handle($command);

        return new JsonResponse($response, 201);
    }

    public function show(ServerRequestInterface $request, string $id): ResponseInterface
    {
        $query = new GetUserQuery($id);
        $response = $this->getUserHandler->handle($query);

        return new JsonResponse($response);
    }
}
```

## Eventos de domínio

O Domain publica fatos; a camada Application reage, através de uma porta e não de uma classe de Infrastructure.

```php
<?php

declare(strict_types=1);

namespace App\Domain\Event;

use App\Domain\ValueObject\UserId;

// Domain: um fato passado e imutável
final readonly class UserCreatedEvent implements DomainEvent
{
    public function __construct(
        public UserId $userId,
        public \DateTimeImmutable $occurredAt = new \DateTimeImmutable(),
    ) {}
}
```

```php
<?php

declare(strict_types=1);

namespace App\Application\EventListener;

use App\Application\Port\WelcomeMailerInterface;
use App\Domain\Event\UserCreatedEvent;
use App\Domain\Repository\UserRepositoryInterface;

final readonly class SendWelcomeEmailOnUserCreated
{
    public function __construct(
        private WelcomeMailerInterface $mailer,
        private UserRepositoryInterface $users,
    ) {}

    public function __invoke(UserCreatedEvent $event): void
    {
        $user = $this->users->find($event->userId);

        if ($user !== null) {
            $this->mailer->send($user->getEmail());
        }
    }
}
```

## Estrutura de um projeto PHP moderno

### Estrutura padrão de um pacote PHP

```
project/
├── public/                    # Raiz de documentos
│   └── index.php              # Ponto de entrada único
│
├── src/                       # Código-fonte da aplicação
│   ├── Domain/
│   ├── Application/
│   ├── Infrastructure/
│   └── Presentation/
│
├── config/                    # Arquivos de configuração
│   ├── services.php           # Configuração do contêiner de dependências
│   ├── routes.php             # Definição de rotas
│   └── packages/              # Configuração específica por pacote
│
├── tests/                     # Conjunto de testes
│   ├── Unit/
│   │   ├── Domain/
│   │   └── Application/
│   ├── Integration/
│   │   └── Infrastructure/
│   └── Functional/
│       └── Presentation/
│
├── var/                       # Arquivos gerados (ignorados pelo Git)
│   ├── cache/
│   └── log/
│
├── vendor/                    # Dependências do Composer
│
├── composer.json              # Gestão de dependências
├── phpunit.xml                # Configuração do PHPUnit
├── phpstan.neon               # Configuração do PHPStan
└── .php-cs-fixer.php          # Configuração do PHP-CS-Fixer
```

## Padrões de projeto

### Padrão Repository

```php
// O Domain define o contrato
interface OrderRepositoryInterface
{
    public function find(OrderId $id): ?Order;
    public function save(Order $order): void;
}

// A Infrastructure fornece a implementação
final class DoctrineOrderRepository implements OrderRepositoryInterface
{
    // Detalhes de implementação ocultos do Domain
}
```

### Padrão Factory

```php
<?php

declare(strict_types=1);

namespace App\Domain\Factory;

use App\Domain\Entity\Order;
use App\Domain\Entity\OrderItem;
use App\Domain\ValueObject\OrderId;
use App\Domain\ValueObject\CustomerId;

final class OrderFactory
{
    public function createFromCart(
        CustomerId $customerId,
        array $cartItems,
    ): Order {
        $order = Order::create(
            id: OrderId::generate(),
            customerId: $customerId,
        );

        foreach ($cartItems as $item) {
            $order->addItem(
                new OrderItem(
                    productId: $item->getProductId(),
                    quantity: $item->getQuantity(),
                    price: $item->getPrice(),
                )
            );
        }

        return $order;
    }
}
```

### Padrão Strategy

```php
<?php

declare(strict_types=1);

namespace App\Domain\Service\Pricing;

interface PricingStrategyInterface
{
    public function calculate(Money $basePrice, int $quantity): Money;
}

final readonly class StandardPricing implements PricingStrategyInterface
{
    public function calculate(Money $basePrice, int $quantity): Money
    {
        return $basePrice->multiply($quantity);
    }
}

final readonly class BulkPricing implements PricingStrategyInterface
{
    public function __construct(
        private int $threshold,
        private float $discountPercent,
    ) {}

    public function calculate(Money $basePrice, int $quantity): Money
    {
        $total = $basePrice->multiply($quantity);

        if ($quantity >= $this->threshold) {
            return $total->subtract(
                $total->multiply($this->discountPercent / 100)
            );
        }

        return $total;
    }
}
```

## Checklist de arquitetura

- [ ] A camada Domain NÃO tem dependências externas
- [ ] A camada Application depende apenas do Domain
- [ ] A Infrastructure implementa as interfaces do Domain
- [ ] A Presentation depende da Application (não diretamente do Domain)
- [ ] As entidades têm setters privados e métodos de fábrica
- [ ] Os Value Objects são imutáveis (classes readonly)
- [ ] As interfaces de Repository estão na camada Domain
- [ ] São usados DTO para transferir dados, não entidades
- [ ] Os Use Cases seguem a responsabilidade única
- [ ] As dependências são injetadas, não criadas internamente
