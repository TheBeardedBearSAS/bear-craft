# Doctrine Extensions (Gedmo)

> Version: stof/doctrine-extensions-bundle v1.15.3
> Gedmo: doctrine-extensions v3.22.2
> Compatibility: Symfony ^7.4 || ^8.0, PHP ^8.4 (gedmo 3.22.2: PHP ^7.4 || ^8.0, symfony/cache and symfony/string ^5.4 || ^6.4 || ^7.3 || ^8.0)

## Installation

```bash
make composer CMD="require stof/doctrine-extensions-bundle"
```

**Installed dependencies:**
- `stof/doctrine-extensions-bundle` v1.15.3
- `gedmo/doctrine-extensions` v3.22.2

## Configuration

### config/packages/stof_doctrine_extensions.yaml

```yaml
stof_doctrine_extensions:
    default_locale: '%kernel.default_locale%'
    translation_fallback: true
    orm:
        default:
            timestampable: true    # automatic createdAt, updatedAt
            sluggable: true        # Slugs for URLs
            blameable: true        # automatic createdBy, updatedBy
            softdeleteable: true   # Soft deletion (deletedAt)
            translatable: true     # Multilingual content
            loggable: true         # Change history
            tree: false            # Tree structures (disabled)
            sortable: false        # Automatic sorting (disabled)
```

### config/packages/doctrine.yaml

```yaml
doctrine:
    orm:
        filters:
            softdeleteable:
                class: Gedmo\SoftDeleteable\Filter\SoftDeleteableFilter
                enabled: true
```

## MANDATORY Behaviors

### Timestampable (MANDATORY on all entities)

Automatic management of creation and modification dates.

#### ✅ Method 1: Trait (RECOMMENDED)

```php
<?php

declare(strict_types=1);

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;
use Gedmo\Timestampable\Traits\TimestampableEntity;

#[ORM\Entity]
#[ORM\HasLifecycleCallbacks]
class Sejour
{
    use TimestampableEntity; // Adds createdAt and updatedAt

    // The trait automatically adds:
    // - createdAt: \DateTimeInterface
    // - updatedAt: \DateTimeInterface
    // - getCreatedAt(): \DateTimeInterface
    // - setCreatedAt(\DateTimeInterface): void
    // - getUpdatedAt(): \DateTimeInterface
    // - setUpdatedAt(\DateTimeInterface): void
}
```

#### ✅ Method 2: Manual Attributes

```php
<?php

declare(strict_types=1);

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Gedmo\Mapping\Annotation as Gedmo;

#[ORM\Entity]
class Sejour
{
    #[Gedmo\Timestampable(on: 'create')]
    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $createdAt;

    #[Gedmo\Timestampable(on: 'update')]
    #[ORM\Column(type: Types::DATETIME_IMMUTABLE)]
    private \DateTimeImmutable $updatedAt;

    public function getCreatedAt(): \DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function getUpdatedAt(): \DateTimeImmutable
    {
        return $this->updatedAt;
    }
}
```

**Advanced options:**

```php
<?php

// Conditional Timestampable (only when a specific field changes)
#[Gedmo\Timestampable(on: 'change', field: 'status')]
#[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
private ?\DateTimeImmutable $statusChangedAt = null;

// Timestampable on a specific value
#[Gedmo\Timestampable(on: 'change', field: 'status', value: 'published')]
#[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
private ?\DateTimeImmutable $publishedAt = null;
```

**Rule:** EVERY business entity MUST have `createdAt` and `updatedAt`.

---

### Blameable (MANDATORY for auditing)

Traceability of who created/modified the entity.

#### ✅ Method 1: Trait (RECOMMENDED)

```php
<?php

declare(strict_types=1);

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;
use Gedmo\Blameable\Traits\BlameableEntity;

#[ORM\Entity]
class Reservation
{
    use BlameableEntity; // Adds createdBy and updatedBy

    // The trait automatically adds:
    // - createdBy: ?string
    // - updatedBy: ?string
    // - getCreatedBy(): ?string
    // - setCreatedBy(?string): void
    // - getUpdatedBy(): ?string
    // - setUpdatedBy(?string): void
}
```

#### ✅ Method 2: User Relation (RECOMMENDED for Acme Travel)

```php
<?php

declare(strict_types=1);

namespace App\Entity;

use App\Entity\User;
use Doctrine\ORM\Mapping as ORM;
use Gedmo\Mapping\Annotation as Gedmo;

#[ORM\Entity]
class Reservation
{
    #[Gedmo\Blameable(on: 'create')]
    #[ORM\ManyToOne(targetEntity: User::class)]
    #[ORM\JoinColumn(nullable: true)]
    private ?User $createdBy = null;

    #[Gedmo\Blameable(on: 'update')]
    #[ORM\ManyToOne(targetEntity: User::class)]
    #[ORM\JoinColumn(nullable: true)]
    private ?User $updatedBy = null;

    public function getCreatedBy(): ?User
    {
        return $this->createdBy;
    }

    public function getUpdatedBy(): ?User
    {
        return $this->updatedBy;
    }
}
```

**User configuration:**

```php
<?php

// In an EventListener or a Security Voter
use Symfony\Bundle\SecurityBundle\Security;
use Gedmo\Blameable\BlameableListener;

class BlameableUserListener
{
    public function __construct(
        private BlameableListener $blameableListener,
        private Security $security
    ) {
    }

    public function onKernelRequest(): void
    {
        $user = $this->security->getUser();
        if ($user) {
            // For the string trait
            $this->blameableListener->setUserValue($user->getUserIdentifier());

            // OR for a User relation
            // $this->blameableListener->setUserValue($user);
        }
    }
}
```

**Rule:** EVERY entity that a user can modify MUST have `createdBy` and `updatedBy`.

---

### SoftDeleteable (RECOMMENDED for critical data)

Soft deletion instead of physical deletion.

#### ✅ Method 1: Trait (RECOMMENDED)

```php
<?php

declare(strict_types=1);

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;
use Gedmo\Mapping\Annotation as Gedmo;
use Gedmo\SoftDeleteable\Traits\SoftDeleteableEntity;

#[ORM\Entity]
#[Gedmo\SoftDeleteable(fieldName: 'deletedAt', timeAware: false, hardDelete: false)]
class Participant
{
    use SoftDeleteableEntity; // Adds deletedAt

    // The trait automatically adds:
    // - deletedAt: ?\DateTimeInterface
    // - getDeletedAt(): ?\DateTimeInterface
    // - setDeletedAt(?\DateTimeInterface): void
    // - isDeleted(): bool (custom method)
}
```

#### ✅ Method 2: Manual

```php
<?php

declare(strict_types=1);

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Gedmo\Mapping\Annotation as Gedmo;

#[ORM\Entity]
#[Gedmo\SoftDeleteable(fieldName: 'deletedAt', timeAware: false, hardDelete: false)]
class Participant
{
    #[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
    private ?\DateTimeImmutable $deletedAt = null;

    public function getDeletedAt(): ?\DateTimeImmutable
    {
        return $this->deletedAt;
    }

    public function setDeletedAt(?\DateTimeImmutable $deletedAt): void
    {
        $this->deletedAt = $deletedAt;
    }

    public function isDeleted(): bool
    {
        return $this->deletedAt !== null;
    }
}
```

**Advanced options:**

- `timeAware: false` - Ignores the time in comparisons
- `hardDelete: false` - Forbids physical deletion (throws an exception)
- `hardDelete: true` - Allows physical deletion if `deletedAt` is already set

**Usage:**

```php
<?php

// Soft deletion (standard)
$entityManager->remove($participant);
$entityManager->flush();
// → deletedAt is set to now

// Restore
$participant->setDeletedAt(null);
$entityManager->flush();

// See deleted entities
$em->getFilters()->disable('softdeleteable');
$allParticipants = $participantRepository->findAll(); // Includes deleted ones
$em->getFilters()->enable('softdeleteable');

// Physical deletion (hard delete)
$em->getFilters()->disable('softdeleteable');
$participant = $participantRepository->find($id);
$em->remove($participant);
$em->flush();
```

**Rule:** Critical entities (Reservation, Participant, Sejour) → SoftDeleteable MANDATORY.

---

### Sluggable (MANDATORY for URLs)

Automatic slug generation.

```php
<?php

declare(strict_types=1);

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Gedmo\Mapping\Annotation as Gedmo;

#[ORM\Entity]
class Sejour
{
    #[ORM\Column(length: 255)]
    private string $titre;

    #[Gedmo\Slug(fields: ['titre'], unique: true, updatable: false)]
    #[ORM\Column(length: 255, unique: true)]
    private string $slug;

    public function getTitre(): string
    {
        return $this->titre;
    }

    public function setTitre(string $titre): void
    {
        $this->titre = $titre;
    }

    public function getSlug(): string
    {
        return $this->slug;
    }
}
```

**Advanced options:**

```php
<?php

// Slug based on several fields
#[Gedmo\Slug(fields: ['titre', 'destination'], separator: '-')]
private string $slug;

// Slug updated when the title changes
#[Gedmo\Slug(fields: ['titre'], updatable: true)]
private string $slug;

// Slug with a prefix/suffix
#[Gedmo\Slug(fields: ['titre'], prefix: 'sejour-', suffix: '-2025')]
private string $slug;

// Slug style
#[Gedmo\Slug(fields: ['titre'], style: 'camel')] // camelCase
#[Gedmo\Slug(fields: ['titre'], style: 'lower')] // lowercase (default)
#[Gedmo\Slug(fields: ['titre'], style: 'upper')] // UPPERCASE
```

**Rules:**
- `unique: true` → ALWAYS, to avoid collisions
- `updatable: false` → RECOMMENDED for SEO (stable URLs)
- Use for every entity exposed through a URL (Sejour, etc.)

---

### Translatable (for i18n entities)

Translation of entity fields.

```php
<?php

declare(strict_types=1);

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Gedmo\Mapping\Annotation as Gedmo;
use Gedmo\Translatable\Translatable;

#[ORM\Entity]
class Sejour implements Translatable
{
    #[Gedmo\Translatable]
    #[ORM\Column(length: 255)]
    private string $titre;

    #[Gedmo\Translatable]
    #[ORM\Column(type: Types::TEXT)]
    private string $description;

    #[Gedmo\Locale]
    private ?string $locale = null;

    public function getTitre(): string
    {
        return $this->titre;
    }

    public function setTitre(string $titre): void
    {
        $this->titre = $titre;
    }

    public function setTranslatableLocale(string $locale): void
    {
        $this->locale = $locale;
    }

    public function getLocale(): ?string
    {
        return $this->locale;
    }
}
```

**Usage:**

```php
<?php

// Create translations
$sejour = new Sejour();
$sejour->setTitre('Séjour en Corse');
$sejour->setDescription('Découvrez la Corse...');
$em->persist($sejour);
$em->flush();

// Add the English translation
$sejour->setTranslatableLocale('en');
$sejour->setTitre('Trip in Corsica');
$sejour->setDescription('Discover Corsica...');
$em->flush();

// Retrieve a translation
$sejour->setTranslatableLocale('en');
$em->refresh($sejour);
echo $sejour->getTitre(); // "Trip in Corsica"

// Repository with a locale
$query = $em->createQuery('SELECT s FROM App\Entity\Sejour s');
$query->setHint(
    \Gedmo\Translatable\TranslatableListener::HINT_TRANSLATABLE_LOCALE,
    'en'
);
$sejours = $query->getResult();
```

**Configuration:**

```yaml
# config/packages/stof_doctrine_extensions.yaml
stof_doctrine_extensions:
    default_locale: fr
    translation_fallback: true  # Fallback to the default locale
```

**Rule:** Use for entities with multilingual content (Sejour, Page, etc.).

---

### Loggable (for history)

Change history.

```php
<?php

declare(strict_types=1);

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Gedmo\Loggable\Loggable;
use Gedmo\Mapping\Annotation as Gedmo;

#[ORM\Entity]
#[Gedmo\Loggable]
class Reservation implements Loggable
{
    #[Gedmo\Versioned]
    #[ORM\Column(length: 50)]
    private string $statut;

    #[Gedmo\Versioned]
    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 2)]
    private string $montantTotal;

    public function getStatut(): string
    {
        return $this->statut;
    }

    public function setStatut(string $statut): void
    {
        $this->statut = $statut;
    }
}
```

**View the history:**

```php
<?php

use Gedmo\Loggable\Entity\Repository\LogEntryRepository;

$logRepo = $em->getRepository('Gedmo\Loggable\Entity\LogEntry');
$logs = $logRepo->getLogEntries($reservation);

foreach ($logs as $log) {
    echo sprintf(
        "Version %d: %s at %s (by %s)\n",
        $log->getVersion(),
        $log->getAction(),
        $log->getLoggedAt()->format('Y-m-d H:i:s'),
        $log->getUsername()
    );

    print_r($log->getData()); // Modified data
}

// Revert to a previous version
$logRepo->revert($reservation, 3); // Version 3
$em->flush();
```

**Rule:** Use for entities that require an audit trail (Reservation, etc.).

---

## Recommended Combined Trait (AuditableEntity)

```php
<?php

declare(strict_types=1);

namespace App\Domain\Shared\Traits;

use Gedmo\Blameable\Traits\BlameableEntity;
use Gedmo\SoftDeleteable\Traits\SoftDeleteableEntity;
use Gedmo\Timestampable\Traits\TimestampableEntity;

/**
 * Trait combining all audit-related behaviors.
 *
 * Provides:
 * - createdAt, updatedAt (Timestampable)
 * - createdBy, updatedBy (Blameable)
 * - deletedAt (SoftDeleteable)
 *
 * Usage:
 * #[ORM\Entity]
 * #[Gedmo\SoftDeleteable(fieldName: 'deletedAt')]
 * class MyEntity
 * {
 *     use AuditableEntity;
 * }
 */
trait AuditableEntity
{
    use TimestampableEntity;
    use BlameableEntity;
    use SoftDeleteableEntity;
}
```

**Usage:**

```php
<?php

declare(strict_types=1);

namespace App\Entity;

use App\Domain\Shared\Traits\AuditableEntity;
use Doctrine\ORM\Mapping as ORM;
use Gedmo\Mapping\Annotation as Gedmo;

#[ORM\Entity]
#[Gedmo\SoftDeleteable(fieldName: 'deletedAt')]
class Reservation
{
    use AuditableEntity;

    // Automatically adds:
    // - createdAt: \DateTimeInterface
    // - updatedAt: \DateTimeInterface
    // - createdBy: ?string
    // - updatedBy: ?string
    // - deletedAt: ?\DateTimeInterface

    // + Related getters/setters
}
```

---

## Testing with Doctrine Extensions

### Timestampable Tests

```php
<?php

declare(strict_types=1);

namespace App\Tests\Entity;

use App\Entity\Sejour;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

final class SejourTest extends KernelTestCase
{
    private $entityManager;

    protected function setUp(): void
    {
        self::bootKernel();
        $this->entityManager = self::getContainer()->get('doctrine')->getManager();
    }

    public function test_should_set_created_at_on_persist(): void
    {
        $sejour = new Sejour();
        $sejour->setTitre('Test Sejour');

        $this->entityManager->persist($sejour);
        $this->entityManager->flush();

        $this->assertNotNull($sejour->getCreatedAt());
        $this->assertInstanceOf(\DateTimeImmutable::class, $sejour->getCreatedAt());
    }

    public function test_should_update_updated_at_on_modification(): void
    {
        $sejour = new Sejour();
        $sejour->setTitre('Test');
        $this->entityManager->persist($sejour);
        $this->entityManager->flush();

        $originalUpdatedAt = $sejour->getUpdatedAt();

        sleep(1); // Ensure time difference
        $sejour->setTitre('Modified');
        $this->entityManager->flush();

        $this->assertGreaterThan($originalUpdatedAt, $sejour->getUpdatedAt());
    }
}
```

### SoftDeleteable Tests

```php
<?php

declare(strict_types=1);

namespace App\Tests\Entity;

use App\Entity\Participant;
use App\Repository\ParticipantRepository;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

final class ParticipantSoftDeleteTest extends KernelTestCase
{
    private $entityManager;
    private ParticipantRepository $repository;

    protected function setUp(): void
    {
        self::bootKernel();
        $this->entityManager = self::getContainer()->get('doctrine')->getManager();
        $this->repository = $this->entityManager->getRepository(Participant::class);
    }

    public function test_soft_delete_should_set_deleted_at(): void
    {
        $participant = new Participant();
        $participant->setNom('Test');
        $participant->setPrenom('User');

        $this->entityManager->persist($participant);
        $this->entityManager->flush();
        $id = $participant->getId();

        // Soft delete
        $this->entityManager->remove($participant);
        $this->entityManager->flush();
        $this->entityManager->clear();

        // Should not find (filter enabled)
        $found = $this->repository->find($id);
        $this->assertNull($found);

        // Disable filter to see soft-deleted
        $this->entityManager->getFilters()->disable('softdeleteable');
        $found = $this->repository->find($id);

        $this->assertNotNull($found);
        $this->assertNotNull($found->getDeletedAt());
        $this->assertTrue($found->isDeleted());
    }

    public function test_can_restore_soft_deleted_entity(): void
    {
        $participant = new Participant();
        $this->entityManager->persist($participant);
        $this->entityManager->flush();

        // Soft delete
        $this->entityManager->remove($participant);
        $this->entityManager->flush();

        // Restore
        $this->entityManager->getFilters()->disable('softdeleteable');
        $participant->setDeletedAt(null);
        $this->entityManager->flush();
        $this->entityManager->getFilters()->enable('softdeleteable');

        // Should be found again
        $found = $this->repository->find($participant->getId());
        $this->assertNotNull($found);
        $this->assertFalse($found->isDeleted());
    }
}
```

### Sluggable Tests

```php
<?php

declare(strict_types=1);

namespace App\Tests\Entity;

use App\Entity\Sejour;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

final class SejourSlugTest extends KernelTestCase
{
    private $entityManager;

    protected function setUp(): void
    {
        self::bootKernel();
        $this->entityManager = self::getContainer()->get('doctrine')->getManager();
    }

    public function test_should_generate_slug_from_titre(): void
    {
        $sejour = new Sejour();
        $sejour->setTitre('Holiday in South Corsica');

        $this->entityManager->persist($sejour);
        $this->entityManager->flush();

        $this->assertEquals('holiday-in-south-corsica', $sejour->getSlug());
    }

    public function test_should_make_slug_unique_on_conflict(): void
    {
        $sejour1 = new Sejour();
        $sejour1->setTitre('Test Sejour');
        $this->entityManager->persist($sejour1);
        $this->entityManager->flush();

        $sejour2 = new Sejour();
        $sejour2->setTitre('Test Sejour'); // Same title
        $this->entityManager->persist($sejour2);
        $this->entityManager->flush();

        $this->assertEquals('test-sejour', $sejour1->getSlug());
        $this->assertEquals('test-sejour-1', $sejour2->getSlug()); // Auto-incremented
    }
}
```

---

## New Entity Checklist

- [ ] `TimestampableEntity` trait added (or manual createdAt/updatedAt fields)
- [ ] `BlameableEntity` trait added if modifiable by a user
- [ ] `SoftDeleteable` configured for critical data
- [ ] `Sluggable` configured if exposed through a URL
- [ ] `Translatable` configured for multilingual content
- [ ] `Loggable` configured if an audit trail is required
- [ ] Behavior tests included (timestampable, soft delete, slug)
- [ ] `make quality` passes without errors

---

## Useful Commands

```bash
# View the configuration
make console CMD="debug:config stof_doctrine_extensions"

# List the Doctrine filters
make console CMD="doctrine:mapping:info"

# Generate the migration
make console CMD="doctrine:migrations:diff"

# Run the migration
make db-migrate

# Tests
make test
make test-coverage
```

---

## Troubleshooting

### Problem: Slug not generated

**Cause:** Sluggable listener not configured or source field empty

**Solution:**
```php
// Check that the source field is filled in
$sejour->setTitre('My title'); // BEFORE persist

// Check the attribute
#[Gedmo\Slug(fields: ['titre'])]
```

### Problem: SoftDeleteable does not filter

**Cause:** Filter disabled

**Solution:**
```php
// Check doctrine.yaml
doctrine:
    orm:
        filters:
            softdeleteable:
                enabled: true  # IMPORTANT

// Or enable it manually
$em->getFilters()->enable('softdeleteable');
```

### Problem: Blameable does not set the user

**Cause:** User value not configured

**Solution:**
```php
// In an EventListener
$blameableListener->setUserValue($user->getUserIdentifier());
```

---

## References

- [StofDoctrineExtensionsBundle Documentation](https://symfony.com/bundles/StofDoctrineExtensionsBundle/current/index.html)
- [Gedmo Doctrine Extensions](https://github.com/doctrine-extensions/doctrineextensions)
- [Timestampable Docs](https://github.com/doctrine-extensions/doctrineextensions/blob/main/doc/timestampable.md)
- [SoftDeleteable Docs](https://github.com/doctrine-extensions/doctrineextensions/blob/main/doc/softdeleteable.md)
- [Sluggable Docs](https://github.com/doctrine-extensions/doctrineextensions/blob/main/doc/sluggable.md)
- [Blameable Docs](https://github.com/doctrine-extensions/doctrineextensions/blob/main/doc/blameable.md)
- [Translatable Docs](https://github.com/doctrine-extensions/doctrineextensions/blob/main/doc/translatable.md)
- [Loggable Docs](https://github.com/doctrine-extensions/doctrineextensions/blob/main/doc/loggable.md)
