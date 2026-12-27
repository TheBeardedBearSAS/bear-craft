# Architecture PHP - Clean Architecture et patterns modernes

## Principes architecturaux

### 1. Couches de la Clean Architecture

Les applications PHP doivent suivre la Clean Architecture avec une séparation claire des responsabilités :

```
src/
├── Domain/                    # Logique métier centrale (sans dépendances)
│   ├── Entity/                # Entités métier
│   ├── ValueObject/           # Types valeur immuables
│   ├── Repository/            # Interfaces de repository (contrats)
│   ├── Service/               # Services de domaine
│   ├── Event/                 # Événements de domaine
│   └── Exception/             # Exceptions de domaine
│
├── Application/               # Cas d'usage et orchestration
│   ├── UseCase/               # Cas d'usage applicatifs
│   │   ├── User/
│   │   │   ├── CreateUser/
│   │   │   │   ├── CreateUserCommand.php
│   │   │   │   ├── CreateUserHandler.php
│   │   │   │   └── CreateUserResponse.php
│   │   │   └── GetUser/
│   │   └── Order/
│   ├── DTO/                   # Objets de transfert de données
│   ├── Service/               # Services applicatifs
│   └── Exception/             # Exceptions applicatives
│
├── Infrastructure/            # Préoccupations externes
│   ├── Persistence/           # Implémentations de base de données
│   │   ├── Doctrine/          # Repositories Doctrine ORM
│   │   └── PDO/               # Repositories PDO bruts
│   ├── Http/                  # Implémentations de clients HTTP
│   ├── Mailer/                # Implémentations du service e-mail
│   ├── Cache/                 # Implémentations de cache
│   └── Queue/                 # Implémentations de files d'attente
│
└── Presentation/              # Couche interface utilisateur et API
    ├── Controller/            # Contrôleurs HTTP
    ├── Console/               # Commandes CLI
    ├── Api/                   # Endpoints de l'API
    │   ├── v1/
    │   └── v2/
    └── Middleware/            # Middleware HTTP
```

### 2. Règle de dépendance

```
┌─────────────────────────────────────────────────────┐
│                   Presentation                       │
│              (Controllers, Console)                  │
└────────────────────────┬────────────────────────────┘
                         │ dépend de
┌────────────────────────▼────────────────────────────┐
│                   Infrastructure                     │
│         (Doctrine, PDO, HTTP Clients)                │
└────────────────────────┬────────────────────────────┘
                         │ dépend de
┌────────────────────────▼────────────────────────────┐
│                    Application                       │
│           (Use Cases, Services, DTOs)                │
└────────────────────────┬────────────────────────────┘
                         │ dépend de
┌────────────────────────▼────────────────────────────┐
│                      Domain                          │
│     (Entities, Value Objects, Interfaces)            │
└─────────────────────────────────────────────────────┘
```

**CRITIQUE** : les dépendances DOIVENT pointer uniquement vers l'intérieur. Le Domain n'a AUCUNE dépendance externe.

## Couche Domain

### Conception des entités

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
            throw new InvalidUserStateException('Seuls les utilisateurs en attente peuvent être activés');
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

## Couche Application

### Pattern Use Case (Command/Handler)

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

        // Vérifier si l'utilisateur existe
        if ($this->userRepository->findByEmail($email) !== null) {
            throw new UserAlreadyExistsException($email);
        }

        // Créer l'utilisateur
        $user = User::create(
            id: $this->userRepository->nextIdentity(),
            email: $email,
            name: $command->name,
        );

        // Enregistrer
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

### Pattern Query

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

## Couche Infrastructure

### Implémentation du Repository Doctrine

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

## Couche Présentation

### Contrôleur (indépendant du framework)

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

## Événements de domaine

Le Domain publie des faits ; la couche Application réagit, via un port et non une classe d'Infrastructure.

```php
<?php

declare(strict_types=1);

namespace App\Domain\Event;

use App\Domain\ValueObject\UserId;

// Domain : un fait passé, immuable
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

## Structure d'un projet PHP moderne

### Structure standard d'un package PHP

```
project/
├── public/                    # Racine web
│   └── index.php              # Point d'entrée unique
│
├── src/                       # Code source de l'application
│   ├── Domain/
│   ├── Application/
│   ├── Infrastructure/
│   └── Presentation/
│
├── config/                    # Fichiers de configuration
│   ├── services.php           # Configuration du conteneur de dépendances
│   ├── routes.php             # Définition des routes
│   └── packages/              # Configuration propre à chaque package
│
├── tests/                     # Suite de tests
│   ├── Unit/
│   │   ├── Domain/
│   │   └── Application/
│   ├── Integration/
│   │   └── Infrastructure/
│   └── Functional/
│       └── Presentation/
│
├── var/                       # Fichiers générés (ignorés par git)
│   ├── cache/
│   └── log/
│
├── vendor/                    # Dépendances Composer
│
├── composer.json              # Gestion des dépendances
├── phpunit.xml                # Configuration PHPUnit
├── phpstan.neon               # Configuration PHPStan
└── .php-cs-fixer.php          # Configuration PHP-CS-Fixer
```

## Design patterns

### Pattern Repository

```php
// Le Domain définit le contrat
interface OrderRepositoryInterface
{
    public function find(OrderId $id): ?Order;
    public function save(Order $order): void;
}

// L'Infrastructure fournit l'implémentation
final class DoctrineOrderRepository implements OrderRepositoryInterface
{
    // Détails d'implémentation masqués au Domain
}
```

### Pattern Factory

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

### Pattern Strategy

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

## Checklist Architecture

- [ ] La couche Domain n'a AUCUNE dépendance externe
- [ ] La couche Application ne dépend que du Domain
- [ ] L'Infrastructure implémente les interfaces du Domain
- [ ] La Présentation dépend de l'Application (pas directement du Domain)
- [ ] Les entités ont des setters privés et des méthodes de fabrique
- [ ] Les Value Objects sont immuables (classes readonly)
- [ ] Les interfaces de Repository sont dans la couche Domain
- [ ] Des DTO servent au transfert de données, pas les entités
- [ ] Les Use Cases respectent la responsabilité unique
- [ ] Les dépendances sont injectées, pas créées en interne
