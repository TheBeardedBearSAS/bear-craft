# Estándares de código PHP

## Cumplimiento de los estándares PSR

### PSR-1: estándar básico de codificación

```php
<?php
// Los archivos DEBEN usar solo las etiquetas <?php
// Los archivos DEBEN usar UTF-8 sin BOM
// Los archivos DEBERÍAN declarar símbolos O ejecutar lógica, no ambas cosas

declare(strict_types=1);

namespace App\Domain\Entity;

// Los nombres de clase DEBEN declararse en PascalCase
class UserAccount
{
    // Las constantes de clase DEBEN declararse en UPPER_SNAKE_CASE
    public const STATUS_ACTIVE = 'active';
    public const MAX_LOGIN_ATTEMPTS = 5;

    // Los nombres de método DEBEN declararse en camelCase
    public function getUserById(int $id): ?User
    {
        // Implementación
    }
}
```

### PER-CS 3.0: estilo de código extendido

> PER Coding Style 3.0 extiende, amplía y reemplaza PSR-12 (PSR-1 sigue siendo obligatorio). Ruleset de PHP-CS-Fixer: `@PER-CS3x0` (`@PER-CS3.0` está obsoleto).

```php
<?php

declare(strict_types=1);

namespace App\Application\Service;

use App\Domain\Entity\User;
use App\Domain\Repository\UserRepositoryInterface;
use App\Domain\ValueObject\Email;
use Psr\Log\LoggerInterface;

// Llave de apertura de la clase en una línea nueva
final class UserService
{
    // Promoción de propiedades del constructor (PHP 8+)
    public function __construct(
        private readonly UserRepositoryInterface $userRepository,
        private readonly LoggerInterface $logger,
    ) {}

    // Llave de apertura del método en una línea nueva
    public function findByEmail(string $email): ?User
    {
        // Sangría de 4 espacios
        return $this->userRepository->findByEmail(
            Email::fromString($email)
        );
    }

    // Llaves de las estructuras de control en la misma línea
    public function processUsers(array $users): void
    {
        if (empty($users)) {
            return;
        }

        foreach ($users as $user) {
            if (!$user->isActive()) {
                continue;
            }

            $this->processUser($user);
        }
    }
}
```

### PSR-4: Autoloading

```json
// composer.json
{
    "autoload": {
        "psr-4": {
            "App\\": "src/"
        }
    },
    "autoload-dev": {
        "psr-4": {
            "App\\Tests\\": "tests/"
        }
    }
}
```

**Correspondencia entre namespace y ruta de archivo:**
- `App\Domain\Entity\User` → `src/Domain/Entity/User.php`
- `App\Application\Service\UserService` → `src/Application/Service/UserService.php`
- `App\Tests\Unit\Domain\Entity\UserTest` → `tests/Unit/Domain/Entity/UserTest.php`

## Funcionalidades modernas de PHP (PHP 8.x)

### Promoción de propiedades del constructor

```php
<?php
// ❌ Forma antigua
class UserService
{
    private UserRepositoryInterface $repository;
    private LoggerInterface $logger;

    public function __construct(
        UserRepositoryInterface $repository,
        LoggerInterface $logger
    ) {
        $this->repository = $repository;
        $this->logger = $logger;
    }
}

// ✅ Forma de PHP 8+
class UserService
{
    public function __construct(
        private readonly UserRepositoryInterface $repository,
        private readonly LoggerInterface $logger,
    ) {}
}
```

### Clases y propiedades readonly (PHP 8.1+)

```php
<?php
// Propiedades readonly (PHP 8.1)
class User
{
    public function __construct(
        public readonly string $id,
        public readonly string $email,
    ) {}
}

// Clase readonly (PHP 8.2)
readonly class Email
{
    public function __construct(
        public string $value,
    ) {}
}
```

### Enums (PHP 8.1+)

```php
<?php

declare(strict_types=1);

namespace App\Domain\Enum;

// Enum básico
enum UserStatus: string
{
    case PENDING = 'pending';
    case ACTIVE = 'active';
    case SUSPENDED = 'suspended';
    case DELETED = 'deleted';

    public function isActive(): bool
    {
        return $this === self::ACTIVE;
    }

    public function canLogin(): bool
    {
        return match ($this) {
            self::ACTIVE => true,
            default => false,
        };
    }
}

// Uso
$status = UserStatus::ACTIVE;
$status->value; // 'active'
$status->name;  // 'ACTIVE'
UserStatus::from('active'); // UserStatus::ACTIVE
UserStatus::tryFrom('invalid'); // null
```

### Argumentos con nombre

```php
<?php
// ✅ Argumentos con nombre para mayor claridad
$user = new User(
    id: UserId::generate(),
    email: Email::fromString('john@example.com'),
    name: 'John Doe',
    status: UserStatus::PENDING,
);

// ✅ Omitir parámetros opcionales
function createNotification(
    string $message,
    string $type = 'info',
    bool $persistent = false,
    ?string $icon = null,
): Notification {
    // ...
}

createNotification(
    message: 'Usuario creado',
    persistent: true,
    // type e icon usan los valores por defecto
);
```

### Expresión match

```php
<?php
// ❌ switch antiguo
function getStatusLabel(UserStatus $status): string
{
    switch ($status) {
        case UserStatus::PENDING:
            return 'En attente';
        case UserStatus::ACTIVE:
            return 'Actif';
        default:
            return 'Inconnu';
    }
}

// ✅ Expresión match (PHP 8+)
function getStatusLabel(UserStatus $status): string
{
    return match ($status) {
        UserStatus::PENDING => 'En attente',
        UserStatus::ACTIVE => 'Actif',
        UserStatus::SUSPENDED => 'Suspendu',
        UserStatus::DELETED => 'Supprimé',
    };
}
```

### Operador null safe

```php
<?php
// ❌ Forma antigua
$country = null;
if ($user !== null) {
    $address = $user->getAddress();
    if ($address !== null) {
        $country = $address->getCountry();
    }
}

// ✅ Operador null safe (PHP 8+)
$country = $user?->getAddress()?->getCountry();
```

### Tipos unión e intersección

```php
<?php
// Tipos unión (PHP 8.0)
function process(string|int $value): string|null
{
    // Puede aceptar string o int, devuelve string o null
}

// Tipos intersección (PHP 8.1)
function handleRequest(RequestInterface&LoggableInterface $request): void
{
    // Debe implementar ambas interfaces
}

// Tipos DNF (PHP 8.2)
function handle((A&B)|C $value): void
{
    // (A y B) o C
}
```

### Property hooks (PHP 8.4)

```php
<?php
// Property hooks de PHP 8.4
class User
{
    public string $email {
        set {
            if (!filter_var($value, FILTER_VALIDATE_EMAIL)) {
                throw new InvalidArgumentException('Email no válido');
            }
            $this->email = strtolower($value);
        }
        get => $this->email;
    }

    public string $fullName {
        get => $this->firstName . ' ' . $this->lastName;
    }
}
```

## Declaraciones de tipos

### PHP 8.5 — Novedades y deprecaciones

- Cast `(void)`: marca un valor de retorno como ignorado a propósito y silencia el aviso de `#[\NoDiscard]`.
- `#[\Override]` ahora puede aplicarse a propiedades.
- `Closure::getCurrent()` devuelve la closure en ejecución (recursión sin `use (&$fn)`).
- `curl_share_init_persistent(array $share_options)`: handle compartido persistente entre peticiones (reutilización de DNS/conexiones); `CURL_LOCK_DATA_COOKIE` está prohibido (`ValueError`).
- `__sleep()` / `__wakeup()` están en deprecación suave (soft-deprecated): implementar `__serialize()` / `__unserialize()`. También deprecados: el operador backtick, los casts `(boolean)`/`(integer)`/`(double)`/`(binary)`, `case X;`, `null` como offset de array.

Fuente: https://www.php.net/manual/en/migration85.php

### PHP 8.6 — Novedades y deprecaciones

- Aplicación parcial de funciones: los marcadores `?` devuelven una `Closure`, p. ej. `$trimSlashes = trim(?, '/');`.
- Las propiedades `readonly` pueden declarar un valor por defecto; el constructor ya no puede asignarlas.
- `clamp($value, $min, $max)`, `\Time\Duration`, el enum `SortDirection`; `#[\Override]` en constantes de clase y casos de enum.
- Deprecado: `return` dentro de `finally`, `spl_object_hash()`, `is_double()` / `is_long()` / `is_integer()` / `doubleval()`, el 3.er argumento de `define()`.

Fuente: https://www.php.net/releases/8.6/en.php

### Tipos estrictos

```php
<?php
// Declarar SIEMPRE strict_types al principio de cada archivo
declare(strict_types=1);

namespace App\Domain\Service;

class PriceCalculator
{
    // Declaraciones de tipo completas
    public function calculate(
        float $basePrice,
        int $quantity,
        ?float $discount = null,
    ): float {
        $total = $basePrice * $quantity;

        if ($discount !== null) {
            $total -= $total * ($discount / 100);
        }

        return round($total, 2);
    }
}
```

### Tipos de retorno

```php
<?php
declare(strict_types=1);

class UserRepository
{
    // Tipo único
    public function find(string $id): ?User
    {
        // Devuelve User o null
    }

    // Array con PHPDoc para genéricos
    /** @return User[] */
    public function findAll(): array
    {
        // Devuelve un array de User
    }

    // Void
    public function save(User $user): void
    {
        // No devuelve nada
    }

    // Never (PHP 8.1): la función nunca retorna
    public function throwException(): never
    {
        throw new RuntimeException('Error');
    }

    // Self
    public function withEmail(Email $email): self
    {
        $clone = clone $this;
        $clone->email = $email;
        return $clone;
    }
}
```

## Convenciones de nomenclatura

| Elemento | Convención | Ejemplo |
|---------|-----------|---------|
| Clases | PascalCase | `UserRepository`, `OrderService` |
| Interfaces | PascalCase + sufijo Interface | `UserRepositoryInterface` |
| Métodos | camelCase | `findById`, `calculateTotal` |
| Variables | camelCase | `$userCount`, `$isActive` |
| Constantes | UPPER_SNAKE_CASE | `MAX_ATTEMPTS`, `DEFAULT_LOCALE` |
| Propiedades | camelCase | `$createdAt`, `$emailAddress` |
| Enums | PascalCase | `UserStatus`, `OrderState` |
| Traits | PascalCase + sufijo Trait | `TimestampableTrait` |

## Documentación

### Estándares PHPDoc

```php
<?php

declare(strict_types=1);

namespace App\Application\Service;

use App\Domain\Entity\User;
use App\Domain\Exception\UserNotFoundException;

/**
 * Servicio de gestión de las operaciones de usuario.
 *
 * Este servicio se encarga de crear, actualizar y recuperar usuarios
 * siguiendo las reglas de negocio del dominio.
 */
final class UserService
{
    /**
     * Busca un usuario por su identificador único.
     *
     * @param string $id El UUID del usuario
     *
     * @throws UserNotFoundException Si no se encuentra el usuario
     *
     * @return User La entidad de usuario encontrada
     */
    public function findOrFail(string $id): User
    {
        $user = $this->repository->find($id);

        if ($user === null) {
            throw new UserNotFoundException($id);
        }

        return $user;
    }

    /**
     * Busca todos los usuarios activos.
     *
     * @param int $limit Número máximo de usuarios a devolver
     * @param int $offset Número de usuarios a omitir
     *
     * @return User[] Array de entidades de usuario activas
     */
    public function findActive(int $limit = 10, int $offset = 0): array
    {
        return $this->repository->findByStatus(
            status: UserStatus::ACTIVE,
            limit: $limit,
            offset: $offset,
        );
    }
}
```

### Tipos genéricos con PHPStan/Psalm

```php
<?php

declare(strict_types=1);

namespace App\Domain\Repository;

/**
 * @template T of object
 */
interface RepositoryInterface
{
    /**
     * @param string $id
     * @return T|null
     */
    public function find(string $id): ?object;

    /**
     * @return array<T>
     */
    public function findAll(): array;

    /**
     * @param T $entity
     */
    public function save(object $entity): void;
}

/**
 * @implements RepositoryInterface<User>
 */
final class UserRepository implements RepositoryInterface
{
    // Implementación
}
```

## Gestión de errores

### Jerarquía de excepciones

```php
<?php

declare(strict_types=1);

namespace App\Domain\Exception;

// Excepción base del dominio
abstract class DomainException extends \Exception
{
}

// Excepciones específicas
final class UserNotFoundException extends DomainException
{
    public function __construct(string $userId)
    {
        parent::__construct(
            sprintf('No se encontró el usuario con ID "%s"', $userId)
        );
    }
}

final class InvalidEmailException extends DomainException
{
    public function __construct(string $email)
    {
        parent::__construct(
            sprintf('El email "%s" no es válido', $email)
        );
    }
}
```

### Buenas prácticas de try-catch

```php
<?php
// ✅ Capturar excepciones específicas
try {
    $user = $this->userService->findOrFail($id);
} catch (UserNotFoundException $e) {
    return new JsonResponse(['error' => 'Usuario no encontrado'], 404);
} catch (DomainException $e) {
    $this->logger->error($e->getMessage());
    return new JsonResponse(['error' => 'Se ha producido un error'], 400);
}

// ❌ Evitar capturar Exception genérica sin relanzarla
try {
    $this->process();
} catch (\Exception $e) {
    // Se perdieron los detalles de la excepción
}

// ✅ Si se captura la genérica, registrar y relanzar o tratarla correctamente
try {
    $this->process();
} catch (\Exception $e) {
    $this->logger->critical($e->getMessage(), ['exception' => $e]);
    throw $e;
}
```

## Organización del código

### Estructura de archivos

```php
<?php
// Una clase por archivo
// El nombre del archivo coincide con la clase: UserService.php

declare(strict_types=1);

namespace App\Application\Service;

// Imports ordenados:
// 1. Clases nativas de PHP
use DateTimeImmutable;
use InvalidArgumentException;

// 2. Paquetes de terceros
use Psr\Log\LoggerInterface;
use Doctrine\ORM\EntityManagerInterface;

// 3. Clases de la aplicación (orden alfabético)
use App\Domain\Entity\User;
use App\Domain\Repository\UserRepositoryInterface;
use App\Domain\ValueObject\Email;

final class UserService
{
    // Implementación de la clase
}
```

### Clases final por defecto

```php
<?php
// ✅ Usar final por defecto: composición antes que herencia
final class UserService
{
    // No se puede extender
}

// ✅ Usar abstract cuando se prevé la extensión
abstract class AbstractRepository
{
    // Pensada para ser extendida
}

// ✅ Usar interfaces para los contratos
interface UserRepositoryInterface
{
    public function find(string $id): ?User;
}
```

## Checklist de estándares de código

- [ ] `declare(strict_types=1)` al principio de cada archivo
- [ ] Formato PER-CS 3.0 aplicado
- [ ] Autoloading PSR-4 configurado
- [ ] Todos los métodos declaran su tipo de retorno
- [ ] Todos los parámetros declaran su tipo
- [ ] Las propiedades usan readonly cuando procede
- [ ] Enums en lugar de constantes de clase para los estados
- [ ] PHPDoc en métodos complejos y genéricos
- [ ] Clases final por defecto
- [ ] Excepciones específicas para los errores de dominio
- [ ] Argumentos con nombre para clarificar las llamadas complejas
