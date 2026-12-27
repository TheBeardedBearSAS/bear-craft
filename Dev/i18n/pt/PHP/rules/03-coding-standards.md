# Padrões de código PHP

## Conformidade com os padrões PSR

### PSR-1: padrão básico de codificação

```php
<?php
// Os arquivos DEVEM usar apenas as tags <?php
// Os arquivos DEVEM usar UTF-8 sem BOM
// Os arquivos DEVEM declarar símbolos OU executar lógica, não ambos

declare(strict_types=1);

namespace App\Domain\Entity;

// Os nomes de classe DEVEM ser declarados em PascalCase
class UserAccount
{
    // As constantes de classe DEVEM ser declaradas em UPPER_SNAKE_CASE
    public const STATUS_ACTIVE = 'active';
    public const MAX_LOGIN_ATTEMPTS = 5;

    // Os nomes de método DEVEM ser declarados em camelCase
    public function getUserById(int $id): ?User
    {
        // Implementação
    }
}
```

### PER-CS 3.0: estilo de código estendido

> PER Coding Style 3.0 estende, amplia e substitui o PSR-12 (PSR-1 continua obrigatório). Ruleset do PHP-CS-Fixer: `@PER-CS3x0` (`@PER-CS3.0` está obsoleto).

```php
<?php

declare(strict_types=1);

namespace App\Application\Service;

use App\Domain\Entity\User;
use App\Domain\Repository\UserRepositoryInterface;
use App\Domain\ValueObject\Email;
use Psr\Log\LoggerInterface;

// Chave de abertura da classe em nova linha
final class UserService
{
    // Promoção de propriedades no construtor (PHP 8+)
    public function __construct(
        private readonly UserRepositoryInterface $userRepository,
        private readonly LoggerInterface $logger,
    ) {}

    // Chave de abertura do método em nova linha
    public function findByEmail(string $email): ?User
    {
        // Indentação de 4 espaços
        return $this->userRepository->findByEmail(
            Email::fromString($email)
        );
    }

    // Chaves das estruturas de controle na mesma linha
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

**Mapeamento de namespace para caminho de arquivo:**
- `App\Domain\Entity\User` → `src/Domain/Entity/User.php`
- `App\Application\Service\UserService` → `src/Application/Service/UserService.php`
- `App\Tests\Unit\Domain\Entity\UserTest` → `tests/Unit/Domain/Entity/UserTest.php`

## Recursos modernos do PHP (PHP 8.x)

### Promoção de propriedades no construtor

```php
<?php
// ❌ Forma antiga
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

// ✅ Forma do PHP 8+
class UserService
{
    public function __construct(
        private readonly UserRepositoryInterface $repository,
        private readonly LoggerInterface $logger,
    ) {}
}
```

### Classes e propriedades readonly (PHP 8.1+)

```php
<?php
// Propriedades readonly (PHP 8.1)
class User
{
    public function __construct(
        public readonly string $id,
        public readonly string $email,
    ) {}
}

// Classe readonly (PHP 8.2)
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

### Argumentos nomeados

```php
<?php
// ✅ Argumentos nomeados para maior clareza
$user = new User(
    id: UserId::generate(),
    email: Email::fromString('john@example.com'),
    name: 'John Doe',
    status: UserStatus::PENDING,
);

// ✅ Pular parâmetros opcionais
function createNotification(
    string $message,
    string $type = 'info',
    bool $persistent = false,
    ?string $icon = null,
): Notification {
    // ...
}

createNotification(
    message: 'Usuário criado',
    persistent: true,
    // type e icon usam os valores padrão
);
```

### Expressão match

```php
<?php
// ❌ switch antigo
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

// ✅ Expressão match (PHP 8+)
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
// ❌ Forma antiga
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

### Tipos união e interseção

```php
<?php
// Tipos união (PHP 8.0)
function process(string|int $value): string|null
{
    // Pode aceitar string ou int, retorna string ou null
}

// Tipos interseção (PHP 8.1)
function handleRequest(RequestInterface&LoggableInterface $request): void
{
    // Deve implementar ambas as interfaces
}

// Tipos DNF (PHP 8.2)
function handle((A&B)|C $value): void
{
    // (A e B) ou C
}
```

### Property hooks (PHP 8.4)

```php
<?php
// Property hooks do PHP 8.4
class User
{
    public string $email {
        set {
            if (!filter_var($value, FILTER_VALIDATE_EMAIL)) {
                throw new InvalidArgumentException('E-mail inválido');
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

## Declarações de tipos

### PHP 8.5 — Novidades e depreciações

- Cast `(void)`: marca um valor de retorno como ignorado de propósito e silencia o aviso de `#[\NoDiscard]`.
- `#[\Override]` agora pode ser aplicado a propriedades.
- `Closure::getCurrent()` retorna a closure em execução (recursão sem `use (&$fn)`).
- `curl_share_init_persistent(array $share_options)`: handle de compartilhamento persistente entre requisições (reutilização de DNS/conexões); `CURL_LOCK_DATA_COOKIE` é proibido (`ValueError`).
- `__sleep()` / `__wakeup()` estão em depreciação suave (soft-deprecated): implementar `__serialize()` / `__unserialize()`. Também depreciados: o operador backtick, os casts `(boolean)`/`(integer)`/`(double)`/`(binary)`, `case X;`, `null` como offset de array.

Fonte: https://www.php.net/manual/en/migration85.php

### PHP 8.6 — Novidades e depreciações

- Aplicação parcial de funções: os marcadores `?` devolvem uma `Closure`, p. ex. `$trimSlashes = trim(?, '/');`.
- Propriedades `readonly` podem declarar um valor padrão; o construtor deixa de poder atribuí-las.
- `clamp($value, $min, $max)`, `\Time\Duration`, o enum `SortDirection`; `#[\Override]` em constantes de classe e casos de enum.
- Depreciado: `return` dentro de `finally`, `spl_object_hash()`, `is_double()` / `is_long()` / `is_integer()` / `doubleval()`, o 3.º argumento de `define()`.

Fonte: https://www.php.net/releases/8.6/en.php

### Tipos estritos

```php
<?php
// SEMPRE declare strict_types no topo de cada arquivo
declare(strict_types=1);

namespace App\Domain\Service;

class PriceCalculator
{
    // Declarações de tipo completas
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
        // Retorna User ou null
    }

    // Array com PHPDoc para genéricos
    /** @return User[] */
    public function findAll(): array
    {
        // Retorna um array de User
    }

    // Void
    public function save(User $user): void
    {
        // Não retorna nada
    }

    // Never (PHP 8.1): a função nunca retorna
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

## Convenções de nomenclatura

| Elemento | Convenção | Exemplo |
|---------|-----------|---------|
| Classes | PascalCase | `UserRepository`, `OrderService` |
| Interfaces | PascalCase + sufixo Interface | `UserRepositoryInterface` |
| Métodos | camelCase | `findById`, `calculateTotal` |
| Variáveis | camelCase | `$userCount`, `$isActive` |
| Constantes | UPPER_SNAKE_CASE | `MAX_ATTEMPTS`, `DEFAULT_LOCALE` |
| Propriedades | camelCase | `$createdAt`, `$emailAddress` |
| Enums | PascalCase | `UserStatus`, `OrderState` |
| Traits | PascalCase + sufixo Trait | `TimestampableTrait` |

## Documentação

### Padrões PHPDoc

```php
<?php

declare(strict_types=1);

namespace App\Application\Service;

use App\Domain\Entity\User;
use App\Domain\Exception\UserNotFoundException;

/**
 * Serviço de gerenciamento das operações de usuário.
 *
 * Este serviço trata da criação, atualização e consulta de usuários
 * seguindo as regras de negócio do domínio.
 */
final class UserService
{
    /**
     * Busca um usuário pelo identificador único.
     *
     * @param string $id O UUID do usuário
     *
     * @throws UserNotFoundException Quando o usuário não é encontrado
     *
     * @return User A entidade de usuário encontrada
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
     * Busca todos os usuários ativos.
     *
     * @param int $limit Número máximo de usuários a retornar
     * @param int $offset Número de usuários a pular
     *
     * @return User[] Array de entidades de usuários ativos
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

### Tipos genéricos com PHPStan/Psalm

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
    // Implementação
}
```

## Tratamento de erros

### Hierarquia de exceções

```php
<?php

declare(strict_types=1);

namespace App\Domain\Exception;

// Exceção base do domínio
abstract class DomainException extends \Exception
{
}

// Exceções específicas
final class UserNotFoundException extends DomainException
{
    public function __construct(string $userId)
    {
        parent::__construct(
            sprintf('Usuário com ID "%s" não encontrado', $userId)
        );
    }
}

final class InvalidEmailException extends DomainException
{
    public function __construct(string $email)
    {
        parent::__construct(
            sprintf('O e-mail "%s" não é válido', $email)
        );
    }
}
```

### Boas práticas de try-catch

```php
<?php
// ✅ Capture exceções específicas
try {
    $user = $this->userService->findOrFail($id);
} catch (UserNotFoundException $e) {
    return new JsonResponse(['error' => 'Usuário não encontrado'], 404);
} catch (DomainException $e) {
    $this->logger->error($e->getMessage());
    return new JsonResponse(['error' => 'Ocorreu um erro'], 400);
}

// ❌ Evite capturar Exception genérica sem relançar
try {
    $this->process();
} catch (\Exception $e) {
    // Os detalhes da exceção foram perdidos
}

// ✅ Se capturar a genérica, registre e relance ou trate corretamente
try {
    $this->process();
} catch (\Exception $e) {
    $this->logger->critical($e->getMessage(), ['exception' => $e]);
    throw $e;
}
```

## Organização do código

### Estrutura de arquivos

```php
<?php
// Uma classe por arquivo
// O nome do arquivo corresponde ao da classe: UserService.php

declare(strict_types=1);

namespace App\Application\Service;

// Imports ordenados:
// 1. Classes nativas do PHP
use DateTimeImmutable;
use InvalidArgumentException;

// 2. Pacotes de terceiros
use Psr\Log\LoggerInterface;
use Doctrine\ORM\EntityManagerInterface;

// 3. Classes da aplicação (ordem alfabética)
use App\Domain\Entity\User;
use App\Domain\Repository\UserRepositoryInterface;
use App\Domain\ValueObject\Email;

final class UserService
{
    // Implementação da classe
}
```

### Classes final por padrão

```php
<?php
// ✅ Use final por padrão: composição em vez de herança
final class UserService
{
    // Não pode ser estendida
}

// ✅ Use abstract quando a extensão é intencional
abstract class AbstractRepository
{
    // Feita para ser estendida
}

// ✅ Use interfaces para contratos
interface UserRepositoryInterface
{
    public function find(string $id): ?User;
}
```

## Checklist de padrões de código

- [ ] `declare(strict_types=1)` no topo de cada arquivo
- [ ] Formatação PER-CS 3.0 aplicada
- [ ] Autoloading PSR-4 configurado
- [ ] Todos os métodos declaram o tipo de retorno
- [ ] Todos os parâmetros têm declaração de tipo
- [ ] As propriedades usam readonly quando apropriado
- [ ] Enums em vez de constantes de classe para estados
- [ ] PHPDoc para métodos complexos e genéricos
- [ ] Classes final por padrão
- [ ] Exceções específicas para erros de domínio
- [ ] Argumentos nomeados para clareza em chamadas complexas
