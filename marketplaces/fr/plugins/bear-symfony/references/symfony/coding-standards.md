# Standards de Code

> **Référence stack :** Symfony 8.2 / PHP 8.5+ | API Platform 5.0 | JsonStreamer (Symfony 8.2, stable) | PHPStan Level 10 | Pest 5.x

## Principes généraux

### PER-CS 3.0 + Symfony Coding Standards

Le projet suit strictement :
1. **PER-CS 3.0** : Standard PHP officiel
2. **@Symfony** : Conventions Symfony
3. **@Symfony:risky** : Règles strictes Symfony
4. **@PHP8x5Migration** : Modernisation PHP 8.5+ (property hooks, pipe operator, `#[\NoDiscard]`)

Configuration : `.php-cs-fixer.dist.php`

### Vérification automatique

```bash
# Vérifier la conformité
make cs-check

# Corriger automatiquement
make cs-fix
```

## Langues OBLIGATOIRES

### Règle absolue

| Élément | Langue | Justification |
|---------|--------|---------------|
| **Code** (classes, méthodes, variables, constantes) | 🇬🇧 **ANGLAIS** | Standard international, interopérabilité |
| **Commits** | 🇬🇧 **ANGLAIS** | Historique Git lisible internationalement |
| **Commentaires code** | 🇬🇧 **ANGLAIS** | Code partageable, maintenable |
| **Documentation** (.md, README, guides) | 🇫🇷 **FRANÇAIS** | Équipe et clients francophones |
| **Messages UI** (labels, erreurs, emails) | 🇫🇷 **FRANÇAIS** | Utilisateurs finaux francophones |
| **Logs applicatifs** | 🇫🇷 **FRANÇAIS** | Debug et support client |

### Exemples conformes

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
$this->addFlash('success', 'Votre réservation a été confirmée avec succès.');
$this->addFlash('error', 'Le séjour n\'a plus de places disponibles.');

// Validation
#[Assert\NotBlank(message: 'Le nom est obligatoire')]
#[Assert\Email(message: 'L\'adresse email n\'est pas valide')]
private string $email;

// Exception pour utilisateur final
throw new InsufficientSlotsException('Il ne reste que 2 places pour ce séjour.');
```

#### ✅ Log FR
```php
<?php

$this->logger->info('Nouvelle réservation créée', [
    'reservation_id' => $reservation->getId(),
    'sejour' => $reservation->getSejour()->getTitle(),
    'participants' => count($reservation->getParticipants()),
]);

$this->logger->error('Échec envoi email de confirmation', [
    'reservation_id' => $reservationId,
    'error' => $exception->getMessage(),
]);
```

#### ❌ Mélange de langues (INTERDIT)
```php
<?php

// MAUVAIS : Code en français
class GestionReservation { // ❌ Français
    public function creerReservation() { // ❌ Français
        $sejour = $this->trouverSejour($id); // ❌ Français
    }
}

// MAUVAIS : Message UI en anglais
$this->addFlash('success', 'Your booking has been confirmed'); // ❌ Anglais
```

## Conventions de nommage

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

### Méthodes et variables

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

### Règles

1. **Obligatoire** sur méthodes publiques et propriétés
2. **Types stricts** avec generics PHPStan
3. **Anglais** uniquement
4. **Descriptions utiles** (pas de paraphrase)

### Exemples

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
/** Adds a participant */ // ❌ Répète le nom de méthode
public function addParticipant(Participant $participant): void { }

// MAUVAIS : Français
/** Vérifie si la réservation est pleine */ // ❌ Français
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

### Ordre Alphabétique + Groupes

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

### Règles PER-CS 3.0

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

// ✅ Accolades sur nouvelle ligne pour classes/méthodes
class Reservation
{
    public function __construct()
    {
        // ...
    }
}

// ✅ Accolades sur même ligne pour structures de contrôle
if ($reservation->isConfirmed()) {
    $this->sendEmail($reservation);
}

// ✅ Concaténation avec espaces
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

// ✅ Commenter la logique métier complexe
// RGPD: Data must be encrypted before storage and automatically
// deleted 3 years after trip completion (Article 5 GDPR)
$this->encryptSensitiveData($participant);

// ❌ Paraphraser le code (inutile)
// Set status to confirmed
$reservation->setStatus('confirmed'); // ❌ Évidence
```

## Outils de vérification

### PHP-CS-Fixer (Automatique)

```bash
# Vérifier sans modifier
make cs-check

# Corriger automatiquement
make cs-fix
```

### PHPStan (analyse statique)

```bash
# Vérifier types et standards
make phpstan
```

### Intégration Pre-Commit

Voir `${CLAUDE_PLUGIN_ROOT}/checklists/pre-commit.md` pour la checklist complète.

## Références

- **PER-CS 3.0** : https://www.php-fig.org/per/coding-style/
- **Symfony Coding Standards** : https://symfony.com/doc/current/contributing/code/standards.html
- **PHP-CS-Fixer** : https://github.com/PHP-CS-Fixer/PHP-CS-Fixer
- **PHPStan** : https://phpstan.org/

## Dépréciations et ruptures Symfony 8.1

| Composant | Changement 8.1 | Action |
|-----------|----------------|--------|
| DependencyInjection | Alias d'autowiring nommés sans `#[Target]` dépréciés | Ajouter `#[Target]` au paramètre du constructeur |
| Messenger | Les serializers retournent `Envelope<MessageDecodingFailedException>` au lieu de lever une exception ; les receivers ne suppriment plus le message en cas d'échec de décodage | Adapter les serializers personnalisés ; `$fetchSize` ajouté à `ReceiverInterface::get()` / `QueueReceiverInterface::getFromQueues()` ; `forceRetry()` ajouté à `RecoverableExceptionInterface` |
| Messenger | `StopWorkerOnTimeLimitListener` déprécié | Utiliser l'option de worker `time_limit` |
| HttpKernel | `Bundle::registerCommands()` déprécié | Utiliser `#[AsCommand]` ou le tag `console.command` |
| SecurityBundle | `security.erase_credentials` déprécié (`eraseCredentials()` supprimé en 8.0) | Retirer l'option |
| Validator | `ConstraintValidatorInterface::initialize()`/`validate()` dépréciés | Implémenter `validateInContext()` (rien à faire si on étend `ConstraintValidator`) |
| HttpFoundation | Écriture directe des propriétés publiques de `Request`/`Response` dépréciée | Utiliser setters ou arguments du constructeur |
| HttpFoundation | `ParameterBag::getInt()`/`getBoolean()` lèvent `UnexpectedValueException` si la valeur n'est pas convertible (retournaient `0`/`false`) | Valider l'entrée ou capturer l'exception |

Source : https://github.com/symfony/symfony/blob/8.1/UPGRADE-8.1.md

## Dépréciations et ruptures Symfony 8.2

| Composant | Changement 8.2 | Action |
|-----------|----------------|--------|
| Messenger | `AsMessageHandler::$priority` devient `?int` (défaut `null`, rupture BC) | Lire `$attribute->priority ?? 0` |
| Messenger | `RedispatchMessageHandler` déprécié (`RedispatchMessage` reste utilisable dans les schedules) | `$bus->dispatch($message, [new TransportNamesStamp('async')])` |
| DependencyInjection | `#[AutowireCallable]` / `#[AutowireMethodOf]` instancient désormais la cible au premier appel (rupture BC) | Passer `lazy: false` pour conserver l'instanciation à l'injection |
| Routing | `RouteLoaderInterface` dépréciée ; l'attribut n'est pas hérité par les sous-classes | Utiliser `#[AsRouteLoader]` (aussi sur les sous-classes) |
| Scheduler | `Schedule::with()` déprécié (retourne un schedule vide, verrou/état perdus) | `clone $schedule` puis `->add($message)`, ou `(new Schedule())->add($message)` |
| SecurityBundle | Option `remember_me` des authenticators `form_login`, `json_login`, `login_link`, `access_token` dépréciée (sans effet) | Retirer l'option |
| ErrorHandler | `SerializerErrorRenderer` sert les documents RFC 9457 en `application/problem+json` | Adapter les clients/tests qui attendent `application/json` |
| HttpClient | Les redirections https vers http ne sont plus suivies (la réponse 3xx est retournée) | Requêter soi-même l'info `redirect_url` si nécessaire |
| JsonStreamer | Alias d'autowiring `JsonStreamWriter` / `JsonStreamReader` dépréciés | Typer avec `StreamWriterInterface` / `StreamReaderInterface` |
| DependencyInjection / EventDispatcher | `AsDecorator::$priority` et `AsEventListener::$priority` deviennent `?int` (défaut `null`, rupture BC) | Lire `$attribute->priority ?? 0` |
| DependencyInjection | `ServicesResetter::reset()` gagne l'argument `bool $shutdown = false` (rupture BC) ; étendre `ServicesResetter` est déprécié | Implémenter `ServicesResetterInterface` |
| SecurityBundle | Règle `access_control` avec plusieurs `roles`, ou avec `allow_if` et `roles` : dépréciée | Utiliser `allow_if` ou la hiérarchie de rôles |
| Scheduler | Ne pas définir `scheduler.use_messenger_routing` est déprécié (défaut `true` en 9.0) | Définir l'option explicitement |
| DoctrineBridge | `DoctrineCloseConnectionMiddleware` et `DoctrineOpenTransactionLoggerMiddleware` dépréciés | Utiliser les variantes `DoctrineDbal*` (ordre des arguments différent) |

Source : https://github.com/symfony/symfony/blob/8.2/UPGRADE-8.2.md
