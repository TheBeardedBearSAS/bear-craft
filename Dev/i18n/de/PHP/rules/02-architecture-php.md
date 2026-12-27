# PHP-Architektur - Clean Architecture und moderne Muster

## Architekturprinzipien

### 1. Schichten der Clean Architecture

PHP-Anwendungen sollten der Clean Architecture folgen, mit klarer Trennung der Zuständigkeiten:

```
src/
├── Domain/                    # Zentrale Geschäftslogik (keine Abhängigkeiten)
│   ├── Entity/                # Geschäftsentitäten
│   ├── ValueObject/           # Unveränderliche Werttypen
│   ├── Repository/            # Repository-Schnittstellen (Verträge)
│   ├── Service/               # Domänendienste
│   ├── Event/                 # Domänenereignisse
│   └── Exception/             # Domänenausnahmen
│
├── Application/               # Anwendungsfälle und Orchestrierung
│   ├── UseCase/               # Anwendungsfälle der Applikation
│   │   ├── User/
│   │   │   ├── CreateUser/
│   │   │   │   ├── CreateUserCommand.php
│   │   │   │   ├── CreateUserHandler.php
│   │   │   │   └── CreateUserResponse.php
│   │   │   └── GetUser/
│   │   └── Order/
│   ├── DTO/                   # Datentransferobjekte
│   ├── Service/               # Anwendungsdienste
│   └── Exception/             # Anwendungsausnahmen
│
├── Infrastructure/            # Externe Belange
│   ├── Persistence/           # Datenbankimplementierungen
│   │   ├── Doctrine/          # Doctrine-ORM-Repositories
│   │   └── PDO/               # Reine PDO-Repositories
│   ├── Http/                  # HTTP-Client-Implementierungen
│   ├── Mailer/                # Implementierungen des E-Mail-Dienstes
│   ├── Cache/                 # Cache-Implementierungen
│   └── Queue/                 # Queue-Implementierungen
│
└── Presentation/              # UI- und API-Schicht
    ├── Controller/            # HTTP-Controller
    ├── Console/               # CLI-Befehle
    ├── Api/                   # API-Endpunkte
    │   ├── v1/
    │   └── v2/
    └── Middleware/            # HTTP-Middleware
```

### 2. Abhängigkeitsregel

```
┌─────────────────────────────────────────────────────┐
│                   Presentation                       │
│              (Controllers, Console)                  │
└────────────────────────┬────────────────────────────┘
                         │ hängt ab von
┌────────────────────────▼────────────────────────────┐
│                   Infrastructure                     │
│         (Doctrine, PDO, HTTP Clients)                │
└────────────────────────┬────────────────────────────┘
                         │ hängt ab von
┌────────────────────────▼────────────────────────────┐
│                    Application                       │
│           (Use Cases, Services, DTOs)                │
└────────────────────────┬────────────────────────────┘
                         │ hängt ab von
┌────────────────────────▼────────────────────────────┐
│                      Domain                          │
│     (Entities, Value Objects, Interfaces)            │
└─────────────────────────────────────────────────────┘
```

**KRITISCH**: Abhängigkeiten DÜRFEN NUR nach innen zeigen. Die Domain hat KEINE externen Abhängigkeiten.

## Domain-Schicht

### Entitätsentwurf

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
            throw new InvalidUserStateException('Nur ausstehende Benutzer können aktiviert werden');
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

### Repository-Schnittstelle (Domain)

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

## Application-Schicht

### Use-Case-Muster (Command/Handler)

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

        // Prüfen, ob der Benutzer existiert
        if ($this->userRepository->findByEmail($email) !== null) {
            throw new UserAlreadyExistsException($email);
        }

        // Benutzer erstellen
        $user = User::create(
            id: $this->userRepository->nextIdentity(),
            email: $email,
            name: $command->name,
        );

        // Speichern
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

### Query-Muster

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

## Infrastructure-Schicht

### Implementierung des Doctrine-Repository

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

## Presentation-Schicht

### Controller (frameworkunabhängig)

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

## Domänenereignisse

Die Domain veröffentlicht Fakten; die Application-Schicht reagiert darauf, über einen Port statt über eine Infrastructure-Klasse.

```php
<?php

declare(strict_types=1);

namespace App\Domain\Event;

use App\Domain\ValueObject\UserId;

// Domain: ein unveränderliches, vergangenes Faktum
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

## Struktur eines modernen PHP-Projekts

### Standardstruktur eines PHP-Pakets

```
project/
├── public/                    # Document Root
│   └── index.php              # Einziger Einstiegspunkt
│
├── src/                       # Quellcode der Anwendung
│   ├── Domain/
│   ├── Application/
│   ├── Infrastructure/
│   └── Presentation/
│
├── config/                    # Konfigurationsdateien
│   ├── services.php           # Konfiguration des DI-Containers
│   ├── routes.php             # Routendefinitionen
│   └── packages/              # Paketspezifische Konfiguration
│
├── tests/                     # Testsuite
│   ├── Unit/
│   │   ├── Domain/
│   │   └── Application/
│   ├── Integration/
│   │   └── Infrastructure/
│   └── Functional/
│       └── Presentation/
│
├── var/                       # Generierte Dateien (von Git ignoriert)
│   ├── cache/
│   └── log/
│
├── vendor/                    # Composer-Abhängigkeiten
│
├── composer.json              # Abhängigkeitsverwaltung
├── phpunit.xml                # PHPUnit-Konfiguration
├── phpstan.neon               # PHPStan-Konfiguration
└── .php-cs-fixer.php          # PHP-CS-Fixer-Konfiguration
```

## Entwurfsmuster

### Repository-Muster

```php
// Die Domain definiert den Vertrag
interface OrderRepositoryInterface
{
    public function find(OrderId $id): ?Order;
    public function save(Order $order): void;
}

// Die Infrastructure liefert die Implementierung
final class DoctrineOrderRepository implements OrderRepositoryInterface
{
    // Implementierungsdetails vor der Domain verborgen
}
```

### Factory-Muster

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

### Strategy-Muster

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

## Architektur-Checkliste

- [ ] Die Domain-Schicht hat KEINE externen Abhängigkeiten
- [ ] Die Application-Schicht hängt nur von der Domain ab
- [ ] Die Infrastructure implementiert die Schnittstellen der Domain
- [ ] Die Presentation hängt von der Application ab (nicht direkt von der Domain)
- [ ] Entitäten haben private Setter und Factory-Methoden
- [ ] Value Objects sind unveränderlich (readonly-Klassen)
- [ ] Die Repository-Schnittstellen liegen in der Domain-Schicht
- [ ] Für den Datentransfer werden DTOs verwendet, keine Entitäten
- [ ] Use Cases folgen dem Prinzip der einzigen Verantwortung
- [ ] Abhängigkeiten werden injiziert, nicht intern erzeugt
