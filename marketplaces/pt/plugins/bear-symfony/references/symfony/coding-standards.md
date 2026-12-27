# Padrões de Código

> **Referência de stack:** Symfony 8.2 / PHP 8.5+ | API Platform 5.0 | JsonStreamer (Symfony 8.2, estável) | PHPStan Level 10 | Pest 5.x

## Princípios Gerais

### PER-CS 3.0 + Symfony Coding Standards

O projeto segue estritamente:
1. **PER-CS 3.0**: Padrão PHP oficial
2. **@Symfony**: Convenções Symfony
3. **@Symfony:risky**: Regras estritas Symfony
4. **@PHP8x5Migration**: Modernização PHP 8.5+ (property hooks, pipe operator, `#[\NoDiscard]`)

Configuração: `.php-cs-fixer.dist.php`

### Verificação Automática

```bash
# Verificar a conformidade
make cs-check

# Corrigir automaticamente
make cs-fix
```

## Idiomas OBRIGATÓRIOS

### Regra Absoluta

| Elemento | Idioma | Justificativa |
|---------|--------|---------------|
| **Código** (classes, métodos, variáveis, constantes) | 🇬🇧 **INGLÊS** | Padrão internacional, interoperabilidade |
| **Commits** | 🇬🇧 **INGLÊS** | Histórico Git legível internacionalmente |
| **Comentários de código** | 🇬🇧 **INGLÊS** | Código compartilhável e fácil de manter |
| **Documentação** (.md, README, guias) | 🇵🇹 **PORTUGUÊS** | Equipe e clientes lusófonos |
| **Mensagens de UI** (rótulos, erros, e-mails) | 🇵🇹 **PORTUGUÊS** | Usuários finais lusófonos |
| **Logs da aplicação** | 🇵🇹 **PORTUGUÊS** | Depuração e suporte ao cliente |

### Exemplos Conformes

#### ✅ Código EN + Doc PT
```php
<?php

declare(strict_types=1);

namespace App\Domain\ValueObject;

/**
 * Represents a monetary amount with currency.
 * Immutable value object following DDD principles.
 */
final readonly class Money
{
    public function __construct(
        private float $amount,
        private Currency $currency
    ) {
        if ($amount < 0) {
            throw new InvalidArgumentException('Amount cannot be negative');
        }
    }

    public function add(Money $other): self
    {
        if (!$this->currency->equals($other->currency)) {
            throw new CurrencyMismatchException('Cannot add different currencies');
        }

        return new self($this->amount + $other->amount, $this->currency);
    }

    public function format(): string
    {
        return number_format($this->amount, 2) . ' ' . $this->currency->code();
    }
}
```

#### ✅ Mensagem de UI PT
```php
<?php

// Controller
$this->addFlash('success', 'Sua reserva foi confirmada com sucesso.');
$this->addFlash('error', 'A viagem não tem mais vagas disponíveis.');

// Validação
#[Assert\NotBlank(message: 'O nome é obrigatório')]
#[Assert\Email(message: 'O endereço de e-mail não é válido')]
private string $email;

// Exceção para o usuário final
throw new InsufficientSlotsException('Restam apenas 2 vagas para esta viagem.');
```

#### ✅ Log PT
```php
<?php

$this->logger->info('Nova reserva criada', [
    'reservation_id' => $reservation->getId(),
    'sejour' => $reservation->getSejour()->getTitle(),
    'participants' => count($reservation->getParticipants()),
]);

$this->logger->error('Falha no envio do e-mail de confirmação', [
    'reservation_id' => $reservationId,
    'error' => $exception->getMessage(),
]);
```

#### ❌ Mistura de Idiomas (PROIBIDO)
```php
<?php

// RUIM: Código em português
class GestaoReserva { // ❌ Português
    public function criarReserva() { // ❌ Português
        $sejour = $this->buscarViagem($id); // ❌ Português
    }
}

// RUIM: Mensagem de UI em inglês
$this->addFlash('success', 'Your booking has been confirmed'); // ❌ Inglês
```

## Convenções de Nomenclatura

### Classes

```php
<?php

// ✅ CORRETO: PascalCase, substantivo no singular, sufixo explícito
class ReservationRepository { }
class CreateReservationCommand { }
class ReservationCreatedEvent { }
class MoneyValueObject { }
class InsufficientSlotsException { }

// ❌ INCORRETO
class reservationRepository { } // Não é PascalCase
class Reservations { } // Plural
class Reservation_Repository { } // Snake_case
```

### Métodos e Variáveis

```php
<?php

// ✅ CORRETO: camelCase, verbos para ações, substantivos para getters
public function createReservation(CreateReservationCommand $command): Reservation { }
public function findAvailableTrips(DateRange $dateRange): array { }
public function isConfirmed(): bool { }
public function getParticipants(): Collection { }

private string $primaryContactEmail;
private int $availableSlots;

// ❌ INCORRETO
public function CreateReservation() { } // PascalCase proibido
public function get_participants() { } // Snake_case proibido
private $email; // Sem tipo
```

### Constantes

```php
<?php

// ✅ CORRETO: SCREAMING_SNAKE_CASE
final class ReservationStatus
{
    public const STATUS_PENDING = 'pending';
    public const STATUS_CONFIRMED = 'confirmed';
    public const STATUS_CANCELLED = 'cancelled';

    public const MAX_PARTICIPANTS_PER_BOOKING = 10;
}

// ❌ INCORRETO
const status_pending = 'pending'; // Não é SCREAMING_SNAKE_CASE
const StatusPending = 'pending'; // Formato errado
```

## Documentação PHPDoc

### Regras

1. **Obrigatório** em métodos e propriedades públicas
2. **Tipos estritos** com generics do PHPStan
3. Somente **inglês**
4. **Descrições úteis** (sem paráfrase)

### Exemplos

#### ✅ PHPDoc Conforme
```php
<?php

declare(strict_types=1);

namespace App\Domain\Entity;

use Doctrine\Common\Collections\Collection;

class Reservation
{
    /**
     * @var Collection<int, Participant>
     */
    private Collection $participants;

    /**
     * Adds a participant to this reservation.
     *
     * @throws InsufficientSlotsException if no slots available
     * @throws InvalidParticipantException if participant data is invalid
     */
    public function addParticipant(Participant $participant): void
    {
        if ($this->isFull()) {
            throw new InsufficientSlotsException();
        }

        $this->participants->add($participant);
    }

    /**
     * Checks if this reservation can still accept participants.
     *
     * @return bool true if slots available, false otherwise
     */
    public function hasAvailableSlots(): bool
    {
        return $this->participants->count() < $this->maxParticipants;
    }
}
```

#### ❌ PHPDoc Incorreto
```php
<?php

// RUIM: Sem generics
/** @var Collection */
private Collection $participants; // ❌ Tipo incompleto

// RUIM: Paráfrase inútil
/** Adds a participant */ // ❌ Repete o nome do método
public function addParticipant(Participant $participant): void { }

// RUIM: Português
/** Verifica se a reserva está cheia */ // ❌ Português
public function isFull(): bool { }
```

## Strict Types

### Obrigatório em TODOS os arquivos PHP

```php
<?php

declare(strict_types=1);

// Restante do código...
```

Configuração do PHP-CS-Fixer:
```php
'declare_strict_types' => true,
```

## Imports

### Ordem Alfabética + Grupos

```php
<?php

declare(strict_types=1);

namespace App\Domain\Entity;

// 1. Classes externas (vendors)
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Validator\Constraints as Assert;

// 2. Classes internas (App\)
use App\Domain\Event\ReservationCreatedEvent;
use App\Domain\Exception\InsufficientSlotsException;
use App\Domain\ValueObject\Money;

// Código da classe...
```

Configuração do PHP-CS-Fixer:
```php
'no_unused_imports' => true,
'ordered_imports' => [
    'imports_order' => ['class', 'function', 'const'],
    'sort_algorithm' => 'alpha',
],
```

## Indentação e Formatação

### Regras PER-CS 3.0

```php
<?php

// ✅ Indentação de 4 espaços (sem tabs)
class Example
{
    public function method(
        string $param1,
        int $param2,
        bool $param3
    ): void {
        if ($condition) {
            // Código...
        }
    }
}

// ✅ Chaves em nova linha para classes/métodos
class Reservation
{
    public function __construct()
    {
        // ...
    }
}

// ✅ Chaves na mesma linha nas estruturas de controle
if ($reservation->isConfirmed()) {
    $this->sendEmail($reservation);
}

// ✅ Concatenação com espaços
$message = 'Olá ' . $participant->getFirstName() . '!';
```

## Comentários

### Quando Comentar?

```php
<?php

// ✅ Comentar o "porquê", não o "quê"
// We use bcrypt instead of argon2 for compatibility with legacy systems
$hashedPassword = password_hash($password, PASSWORD_BCRYPT);

// ✅ Comentar os hacks temporários com TODO
// TODO: Remove this workaround once the upstream fix is released
$query->setHint('knp_paginator.count', $countQuery);

// ✅ Comentar a lógica de negócio complexa
// GDPR: Data must be encrypted before storage and automatically
// deleted 3 years after trip completion (Article 5 GDPR)
$this->encryptSensitiveData($participant);

// ❌ Parafrasear o código (inútil)
// Set status to confirmed
$reservation->setStatus('confirmed'); // ❌ Óbvio
```

## Ferramentas de Verificação

### PHP-CS-Fixer (Automático)

```bash
# Verificar sem modificar
make cs-check

# Corrigir automaticamente
make cs-fix
```

### PHPStan (Análise Estática)

```bash
# Verificar tipos e padrões
make phpstan
```

### Integração Pre-Commit

Consulte `${CLAUDE_PLUGIN_ROOT}/checklists/pre-commit.md` para a checklist completa.

## Referências

- **PER-CS 3.0** : https://www.php-fig.org/per/coding-style/
- **Symfony Coding Standards** : https://symfony.com/doc/current/contributing/code/standards.html
- **PHP-CS-Fixer** : https://github.com/PHP-CS-Fixer/PHP-CS-Fixer
- **PHPStan** : https://phpstan.org/

## Deprecações e quebras do Symfony 8.1

| Componente | Mudança no 8.1 | Ação |
|------------|----------------|------|
| DependencyInjection | Aliases de autowiring nomeados sem `#[Target]` estão obsoletos | Adicionar `#[Target]` ao parâmetro do construtor |
| Messenger | Os serializers retornam `Envelope<MessageDecodingFailedException>` em vez de lançar exceção; os receivers não apagam mais a mensagem em caso de falha de decodificação | Adaptar os serializers personalizados; `$fetchSize` adicionado a `ReceiverInterface::get()` / `QueueReceiverInterface::getFromQueues()`; `forceRetry()` adicionado a `RecoverableExceptionInterface` |
| Messenger | `StopWorkerOnTimeLimitListener` obsoleto | Usar a opção de worker `time_limit` |
| HttpKernel | `Bundle::registerCommands()` obsoleto | Usar `#[AsCommand]` ou a tag `console.command` |
| SecurityBundle | `security.erase_credentials` obsoleto (`eraseCredentials()` removido no 8.0) | Remover a opção |
| Validator | `ConstraintValidatorInterface::initialize()`/`validate()` obsoletos | Implementar `validateInContext()` (nada a fazer se estender `ConstraintValidator`) |
| HttpFoundation | Atribuir diretamente as propriedades públicas de `Request`/`Response` está obsoleto | Usar setters ou argumentos do construtor |
| HttpFoundation | `ParameterBag::getInt()`/`getBoolean()` lançam `UnexpectedValueException` quando o valor não é conversível (antes retornavam `0`/`false`) | Validar a entrada ou capturar a exceção |

Fonte: https://github.com/symfony/symfony/blob/8.1/UPGRADE-8.1.md

## Deprecações e quebras do Symfony 8.2

| Componente | Mudança no 8.2 | Ação |
|------------|----------------|------|
| Messenger | `AsMessageHandler::$priority` passa a `?int` (padrão `null`, quebra de BC) | Ler `$attribute->priority ?? 0` |
| Messenger | `RedispatchMessageHandler` obsoleto (`RedispatchMessage` continua utilizável em schedules) | `$bus->dispatch($message, [new TransportNamesStamp('async')])` |
| DependencyInjection | `#[AutowireCallable]` / `#[AutowireMethodOf]` agora instanciam o alvo na primeira chamada (quebra de BC) | Passar `lazy: false` para manter a instanciação na injeção |
| Routing | `RouteLoaderInterface` obsoleta; o atributo não é herdado pelas subclasses | Usar `#[AsRouteLoader]` (também nas subclasses) |
| Scheduler | `Schedule::with()` obsoleto (retorna um schedule vazio, lock e estado perdidos) | `clone $schedule` e depois `->add($message)`, ou `(new Schedule())->add($message)` |
| SecurityBundle | Opção `remember_me` dos authenticators `form_login`, `json_login`, `login_link`, `access_token` obsoleta (sem efeito) | Remover a opção |
| ErrorHandler | `SerializerErrorRenderer` serve documentos RFC 9457 como `application/problem+json` | Adaptar clientes/testes que esperam `application/json` |
| HttpClient | Redirecionamentos de https para http não são mais seguidos (a resposta 3xx é retornada) | Solicitar manualmente a info `redirect_url` se necessário |
| JsonStreamer | Aliases de autowiring `JsonStreamWriter` / `JsonStreamReader` obsoletos | Tipar com `StreamWriterInterface` / `StreamReaderInterface` |
| DependencyInjection / EventDispatcher | `AsDecorator::$priority` e `AsEventListener::$priority` passam a ser `?int` (padrão `null`, quebra BC) | Ler `$attribute->priority ?? 0` |
| DependencyInjection | `ServicesResetter::reset()` ganha o argumento `bool $shutdown = false` (quebra BC); estender `ServicesResetter` está obsoleto | Implementar `ServicesResetterInterface` |
| SecurityBundle | Regra `access_control` com vários `roles`, ou com `allow_if` e `roles`: obsoleta | Usar `allow_if` ou a hierarquia de papéis |
| Scheduler | Não definir `scheduler.use_messenger_routing` está obsoleto (padrão `true` na 9.0) | Definir a opção explicitamente |
| DoctrineBridge | `DoctrineCloseConnectionMiddleware` e `DoctrineOpenTransactionLoggerMiddleware` obsoletos | Usar as variantes `DoctrineDbal*` (ordem de argumentos diferente) |

Fonte: https://github.com/symfony/symfony/blob/8.2/UPGRADE-8.2.md
