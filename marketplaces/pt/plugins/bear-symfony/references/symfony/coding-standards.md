# Padrões de Código

> **Referência de stack:** Symfony 8.2 / PHP 8.5+ | API Platform 5.0 | JsonStreamer (Symfony 8.2, estável) | PHPStan Level 10 | Pest 5.x

## Princípios Gerais

### PER-CS 3.0 + Symfony Coding Standards

O projeto segue estritamente:
1. **PER-CS 3.0**: Padrão PHP oficial
2. **@Symfony**: Convenções Symfony
3. **@Symfony:risky**: Regras estritas Symfony
4. **@PHP8x5Migration**: Modernização PHP 8.5+ (property hooks, pipe operator, `#[\NoDiscard]`)

Configuration : `.php-cs-fixer.dist.php`

### Verification Automatique

```bash
# Verifier conformite
make cs-check

# Corriger automatiquement
make cs-fix
```

## Langues OBLIGATOIRES

### Regle Absolue

| Element | Langue | Justification |
|---------|--------|---------------|
| **Code** (classes, methodes, variables, constantes) | 🇬🇧 **ANGLAIS** | Standard international, interoperabilite |
| **Commits** | 🇬🇧 **ANGLAIS** | Historique Git lisible internationalement |
| **Commentaires code** | 🇬🇧 **ANGLAIS** | Code partageable, maintenable |
| **Documentation** (.md, README, guides) | 🇫🇷 **FRANÇAIS** | Equipe et clients francophones |
| **Messages UI** (labels, erreurs, emails) | 🇫🇷 **FRANÇAIS** | Utilisateurs finaux francophones |
| **Logs applicatifs** | 🇫🇷 **FRANÇAIS** | Debug et support client |

### Examples Conformes

#### ✅ Code EN + Doc FR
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

#### ✅ Message UI FR
```php
<?php

// Controller
$this->addFlash('success', 'Votre reservation a ete confirmee avec succes.');
$this->addFlash('error', 'Le sejour n\'a plus de places disponibles.');

// Validation
#[Assert\NotBlank(message: 'Le nom est obligatoire')]
#[Assert\Email(message: 'L\'adresse email n\'est pas valide')]
private string $email;

// Exception pour utilisateur final
throw new InsufficientSlotsException('Il ne reste que 2 places pour ce sejour.');
```

#### ✅ Log FR
```php
<?php

$this->logger->info('Nouvelle reservation creee', [
    'reservation_id' => $reservation->getId(),
    'sejour' => $reservation->getSejour()->getTitle(),
    'participants' => count($reservation->getParticipants()),
]);

$this->logger->error('Echec envoi email de confirmation', [
    'reservation_id' => $reservationId,
    'error' => $exception->getMessage(),
]);
```

#### ❌ Melange de Langues (INTERDIT)
```php
<?php

// MAUVAIS : Code en francais
class GestionReservation { // ❌ Francais
    public function creerReservation() { // ❌ Francais
        $sejour = $this->trouverSejour($id); // ❌ Francais
    }
}

// MAUVAIS : Message UI en anglais
$this->addFlash('success', 'Your booking has been confirmed'); // ❌ Anglais
```

## Conventions de Nommage

### Classes

```php
<?php

// ✅ CORRECT : PascalCase, nom singulier, suffixe explicite
class ReservationRepository { }
class CreateReservationCommand { }
class ReservationCreatedEvent { }
class MoneyValueObject { }
class InsufficientSlotsException { }

// ❌ INCORRECT
class reservationRepository { } // Pas PascalCase
class Reservations { } // Pluriel
class Reservation_Repository { } // Snake_case
```

### Methodes et Variables

```php
<?php

// ✅ CORRECT : camelCase, verbes pour actions, noms pour getters
public function createReservation(CreateReservationCommand $command): Reservation { }
public function findAvailableTrips(DateRange $dateRange): array { }
public function isConfirmed(): bool { }
public function getParticipants(): Collection { }

private string $primaryContactEmail;
private int $availableSlots;

// ❌ INCORRECT
public function CreateReservation() { } // PascalCase interdit
public function get_participants() { } // Snake_case interdit
private $email; // Pas de type
```

### Constantes

```php
<?php

// ✅ CORRECT : SCREAMING_SNAKE_CASE
final class ReservationStatus
{
    public const STATUS_PENDING = 'pending';
    public const STATUS_CONFIRMED = 'confirmed';
    public const STATUS_CANCELLED = 'cancelled';

    public const MAX_PARTICIPANTS_PER_BOOKING = 10;
}

// ❌ INCORRECT
const status_pending = 'pending'; // Pas SCREAMING_SNAKE_CASE
const StatusPending = 'pending'; // Pas le bon format
```

## Documentation PHPDoc

### Regles

1. **Obligatoire** sur methodes publiques et proprietes
2. **Types stricts** avec generics PHPStan
3. **Anglais** uniquement
4. **Descriptions utiles** (pas de paraphrase)

### Examples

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

#### ❌ PHPDoc Incorrect
```php
<?php

// MAUVAIS : Pas de generics
/** @var Collection */
private Collection $participants; // ❌ Type incomplet

// MAUVAIS : Paraphrase inutile
/** Adds a participant */ // ❌ Repete le nom de methode
public function addParticipant(Participant $participant): void { }

// MAUVAIS : Francais
/** Verifie si la reservation est pleine */ // ❌ Francais
public function isFull(): bool { }
```

## Strict Types

### Obligatoire sur TOUS les fichiers PHP

```php
<?php

declare(strict_types=1);

// Reste du code...
```

Configuration PHP-CS-Fixer :
```php
'declare_strict_types' => true,
```

## Imports

### Ordre Alphabetique + Groupes

```php
<?php

declare(strict_types=1);

namespace App\Domain\Entity;

// 1. Classes externes (vendors)
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Validator\Constraints as Assert;

// 2. Classes internes (App\)
use App\Domain\Event\ReservationCreatedEvent;
use App\Domain\Exception\InsufficientSlotsException;
use App\Domain\ValueObject\Money;

// Code de la classe...
```

Configuration PHP-CS-Fixer :
```php
'no_unused_imports' => true,
'ordered_imports' => [
    'imports_order' => ['class', 'function', 'const'],
    'sort_algorithm' => 'alpha',
],
```

## Indentation et Formatage

### Regles PER-CS 3.0

```php
<?php

// ✅ Indentation 4 espaces (pas de tabs)
class Example
{
    public function method(
        string $param1,
        int $param2,
        bool $param3
    ): void {
        if ($condition) {
            // Code...
        }
    }
}

// ✅ Accolades sur nouvelle ligne pour classes/methodes
class Reservation
{
    public function __construct()
    {
        // ...
    }
}

// ✅ Accolades sur meme ligne pour structures de controle
if ($reservation->isConfirmed()) {
    $this->sendEmail($reservation);
}

// ✅ Concatenation avec espaces
$message = 'Bonjour ' . $participant->getFirstName() . ' !';
```

## Commentaires

### Quand Commenter ?

```php
<?php

// ✅ Commenter le "pourquoi", pas le "quoi"
// We use bcrypt instead of argon2 for compatibility with legacy systems
$hashedPassword = password_hash($password, PASSWORD_BCRYPT);

// ✅ Commenter les hacks temporaires avec TODO
// TODO: Remove this workaround once the upstream fix is released
$query->setHint('knp_paginator.count', $countQuery);

// ✅ Commenter la logique metier complexe
// RGPD: Data must be encrypted before storage and automatically
// deleted 3 years after trip completion (Article 5 GDPR)
$this->encryptSensitiveData($participant);

// ❌ Paraphraser le code (inutile)
// Set status to confirmed
$reservation->setStatus('confirmed'); // ❌ Evidence
```

## Outils de Verification

### PHP-CS-Fixer (Automatique)

```bash
# Verifier sans modifier
make cs-check

# Corriger automatiquement
make cs-fix
```

### PHPStan (Analysis Statique)

```bash
# Verifier types et standards
make phpstan
```

### Integration Pre-Commit

Voir `${CLAUDE_PLUGIN_ROOT}/checklists/pre-commit.md` pour checklist complete.

## References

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
