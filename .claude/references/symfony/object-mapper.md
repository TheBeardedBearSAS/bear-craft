# ObjectMapper Component - Symfony 8.0+

## Overview

Le **ObjectMapper Component** de Symfony 8.0+ fournit un mapping type-safe entre objets, parfait pour les transformations Entity ↔ DTO dans une architecture Clean.

**Avantages:**
- Type-safe avec attributs PHP
- Plus léger que le Serializer pour un mapping objet à objet
- Support des Value Objects
- Intégration native avec Symfony

## Installation

```bash
composer require symfony/object-mapper symfony/property-access
```

Aucune configuration : FrameworkBundle enregistre le service, à injecter via `ObjectMapperInterface`. `property-access` est requis pour lire une propriété privée exposée par un getter.

## Mapping Simple

### Entity vers DTO

```php
<?php

declare(strict_types=1);

namespace App\Domain\Entity;

use App\Domain\ValueObject\CustomerId;
use App\Domain\ValueObject\Money;
use App\Domain\ValueObject\OrderId;
use App\Domain\ValueObject\OrderStatus;

final class Order
{
    /** @var list<OrderItem> */
    private array $items = [];

    public function __construct(
        private readonly OrderId $id,
        private readonly CustomerId $customerId,
        private readonly Money $total,
        private readonly OrderStatus $status = OrderStatus::Draft,
        private readonly \DateTimeImmutable $createdAt = new \DateTimeImmutable(),
    ) {}

    public function addItem(OrderItem $item): void { $this->items[] = $item; }

    public function getId(): OrderId { return $this->id; }
    public function getCustomerId(): CustomerId { return $this->customerId; }
    public function getTotal(): Money { return $this->total; }
    public function getStatus(): OrderStatus { return $this->status; }
    public function getCreatedAt(): \DateTimeImmutable { return $this->createdAt; }

    /** @return list<OrderItem> */
    public function getItems(): array { return $this->items; }
}
```

L'option `transform` accepte une fonction, une méthode statique, ou la classe d'un service qui implémente `TransformCallableInterface` :

```php
<?php

declare(strict_types=1);

namespace App\Application\Dto;

use App\Application\Mapper\Transformer\DateTransformer;
use App\Application\Mapper\Transformer\StatusTransformer;
use App\Domain\Entity\Order;
use Symfony\Component\ObjectMapper\Attribute\Map;

#[Map(source: Order::class)]
final readonly class OrderDto
{
    public function __construct(
        #[Map(transform: 'strval')]
        public string $id,

        #[Map(transform: 'strval')]
        public string $customerId,

        #[Map(transform: StatusTransformer::class)]
        public string $status,

        #[Map(transform: DateTransformer::class)]
        public string $createdAt,
    ) {}
}
```

### Usage

```php
<?php

declare(strict_types=1);

namespace App\Application\Query;

use App\Application\Dto\OrderDto;
use App\Domain\Repository\OrderRepositoryInterface;
use App\Domain\ValueObject\OrderId;
use Symfony\Component\ObjectMapper\ObjectMapperInterface;

final readonly class GetOrderQueryHandler
{
    public function __construct(
        private ObjectMapperInterface $mapper,
        private OrderRepositoryInterface $repository,
    ) {}

    public function __invoke(GetOrderQuery $query): ?OrderDto
    {
        $order = $this->repository->findById(OrderId::fromString($query->orderId));

        return $order === null ? null : $this->mapper->map($order, OrderDto::class);
    }
}
```

## Transformers Personnalisés

Un service qui implémente `TransformCallableInterface` est autoconfiguré : aucun tag à déclarer.

```php
<?php

declare(strict_types=1);

namespace App\Application\Mapper\Transformer;

use App\Domain\ValueObject\Money;
use Symfony\Component\ObjectMapper\TransformCallableInterface;

/** @implements TransformCallableInterface<object, object> */
final class MoneyTransformer implements TransformCallableInterface
{
    public function __invoke(mixed $value, object $source, ?object $target): string
    {
        if (!$value instanceof Money) {
            throw new \InvalidArgumentException('Expected Money instance');
        }

        return sprintf('%.2f %s', $value->amount / 100, $value->currency);
    }
}
```

```php
<?php

declare(strict_types=1);

namespace App\Application\Mapper\Transformer;

use App\Domain\ValueObject\OrderStatus;
use Symfony\Component\ObjectMapper\TransformCallableInterface;

/** @implements TransformCallableInterface<object, object> */
final class StatusTransformer implements TransformCallableInterface
{
    public function __invoke(mixed $value, object $source, ?object $target): string
    {
        assert($value instanceof OrderStatus);

        return $value->value;
    }
}
```

```php
<?php

declare(strict_types=1);

namespace App\Application\Mapper\Transformer;

use Symfony\Component\ObjectMapper\TransformCallableInterface;

/** @implements TransformCallableInterface<object, object> */
final class DateTransformer implements TransformCallableInterface
{
    public function __invoke(mixed $value, object $source, ?object $target): string
    {
        assert($value instanceof \DateTimeInterface);

        return $value->format(\DateTimeInterface::ATOM);
    }
}
```

```php
<?php

declare(strict_types=1);

namespace App\Application\Dto;

use App\Application\Mapper\Transformer\MoneyTransformer;
use App\Domain\Entity\Order;
use Symfony\Component\ObjectMapper\Attribute\Map;

#[Map(source: Order::class)]
final readonly class OrderSummaryDto
{
    public function __construct(
        #[Map(source: 'total', transform: MoneyTransformer::class)]
        public string $formattedTotal,
    ) {}
}
```

## Mapping Collections

`Transform\MapCollection` mappe chaque élément d'un itérable vers `targetClass` :

```php
<?php

declare(strict_types=1);

namespace App\Application\Dto;

use App\Domain\Entity\Order;
use Symfony\Component\ObjectMapper\Attribute\Map;
use Symfony\Component\ObjectMapper\Transform\MapCollection;

#[Map(source: Order::class)]
final readonly class OrderWithItemsDto
{
    public function __construct(
        #[Map(transform: 'strval')]
        public string $id,

        /** @var list<OrderItemDto> */
        #[Map(transform: new MapCollection(targetClass: OrderItemDto::class))]
        public array $items,

        #[Map(source: 'items', transform: 'count')]
        public int $itemCount,
    ) {}
}
```

```php
<?php

declare(strict_types=1);

namespace App\Application\Dto;

use App\Domain\Entity\OrderItem;
use Symfony\Component\ObjectMapper\Attribute\Map;

#[Map(source: OrderItem::class)]
final readonly class OrderItemDto
{
    public function __construct(
        #[Map(transform: 'strval')]
        public string $productId,

        public string $productName,

        public int $quantity,
    ) {}
}
```

## Mapping Bidirectionnel

### DTO vers Entity (Create)

Quand l'entité se construit par une fabrique, un `transform` au niveau de la classe fournit l'instance cible :

```php
<?php

declare(strict_types=1);

namespace App\Application\Command;

use App\Application\Mapper\CreateOrderTransformer;
use App\Domain\Entity\Order;
use Symfony\Component\ObjectMapper\Attribute\Map;

#[Map(target: Order::class, transform: CreateOrderTransformer::class)]
final readonly class CreateOrderCommand
{
    public function __construct(
        public string $customerId,

        /** @var list<CreateOrderItemCommand> */
        public array $items = [],
    ) {}
}
```

```php
<?php

declare(strict_types=1);

namespace App\Application\Mapper;

use App\Application\Command\CreateOrderCommand;
use App\Domain\Entity\Order;
use App\Domain\ValueObject\CustomerId;
use App\Domain\ValueObject\Money;
use App\Domain\ValueObject\OrderId;
use Symfony\Component\ObjectMapper\TransformCallableInterface;

/** @implements TransformCallableInterface<CreateOrderCommand, Order> */
final class CreateOrderTransformer implements TransformCallableInterface
{
    public function __invoke(mixed $value, object $source, ?object $target): Order
    {
        assert($source instanceof CreateOrderCommand);

        return new Order(
            OrderId::generate(),
            CustomerId::fromString($source->customerId),
            new Money(0, 'EUR'),
        );
    }
}
```

> `items` n'est volontairement pas mappé : le handler ajoute chaque ligne via `Order::addItem()`. L'entité est simplifiée ici ; dans un agrégat réel, `addItem()` recalcule aussi le total.

## Mapping Conditionnel

`if: false` écarte une propriété du mapping (elle garde sa valeur par défaut) ; `if` accepte aussi un callable ou la classe d'un service `ConditionCallableInterface`.

```php
<?php

declare(strict_types=1);

namespace App\Application\Dto;

use App\Domain\Entity\Order;
use Symfony\Component\ObjectMapper\Attribute\Map;

#[Map(source: Order::class)]
final readonly class PublicOrderDto
{
    public function __construct(
        #[Map(transform: 'strval')]
        public string $id,

        // Champ sensible : jamais mappé
        #[Map(if: false)]
        public ?string $customerId = null,
    ) {}
}
```

## Validation Post-Mapping

### Avec Symfony Validator

```php
<?php

declare(strict_types=1);

namespace App\Application\UseCase\Order;

use App\Application\Dto\OrderDto;
use App\Domain\Entity\Order;
use Symfony\Component\ObjectMapper\ObjectMapperInterface;
use Symfony\Component\Validator\Exception\ValidationFailedException;
use Symfony\Component\Validator\Validator\ValidatorInterface;

final readonly class ValidatingOrderMapper
{
    public function __construct(
        private ObjectMapperInterface $mapper,
        private ValidatorInterface $validator,
    ) {}

    public function mapAndValidate(Order $order): OrderDto
    {
        $dto = $this->mapper->map($order, OrderDto::class);

        $violations = $this->validator->validate($dto);

        if (count($violations) > 0) {
            throw new ValidationFailedException($dto, $violations);
        }

        return $dto;
    }
}
```

## Best Practices

### 1. Un DTO par Use Case

```php
// ✅ BON - DTOs spécifiques
class OrderListItemDto { }      // Pour les listes
class OrderDetailsDto { }       // Pour le détail
class OrderSummaryDto { }       // Pour les résumés

// ❌ MAUVAIS - DTO générique avec champs optionnels
class OrderDto {
    public ?array $items = null;      // Parfois null
    public ?ShippingDto $shipping;     // Parfois null
}
```

### 2. Transformers Réutilisables

```php
// ✅ BON - Transformers réutilisables
#[Map(transform: DateTransformer::class)]
public string $createdAt;

#[Map(transform: MoneyTransformer::class)]
public string $total;

// ❌ MAUVAIS - Logique inline
public string $createdAt; // Format géré ailleurs
```

### 3. Séparation Read/Write

```php
// ✅ BON - DTOs séparés pour lecture et écriture
class OrderDto { }           // Lecture (Entity → DTO)
class CreateOrderCommand { } // Écriture (DTO → Entity)
class UpdateOrderCommand { } // Écriture (DTO → Entity)
```

## Ressources

- [Symfony ObjectMapper Docs](https://symfony.com/doc/current/object_mapper.html)
- [Clean Architecture Mapping](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)

---

**Date de dernière mise à jour:** 2026-12-27
**Version:** 1.1.0
