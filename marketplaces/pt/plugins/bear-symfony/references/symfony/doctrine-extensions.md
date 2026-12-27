# Doctrine Extensions (Gedmo)

> Version: stof/doctrine-extensions-bundle v1.15.3
> Gedmo: doctrine-extensions v3.22.2
> Compatibilidade: Symfony ^7.4 || ^8.0, PHP ^8.4 (gedmo 3.22.2: PHP ^7.4 || ^8.0, symfony/cache e symfony/string ^5.4 || ^6.4 || ^7.3 || ^8.0)

## Instalação

```bash
make composer CMD="require stof/doctrine-extensions-bundle"
```

**Dependências instaladas:**
- `stof/doctrine-extensions-bundle` v1.15.3
- `gedmo/doctrine-extensions` v3.22.2

## Configuração

### config/packages/stof_doctrine_extensions.yaml

```yaml
stof_doctrine_extensions:
    default_locale: '%kernel.default_locale%'
    translation_fallback: true
    orm:
        default:
            timestampable: true    # createdAt, updatedAt automáticos
            sluggable: true        # Slugs para URLs
            blameable: true        # createdBy, updatedBy automáticos
            softdeleteable: true   # Exclusão lógica (deletedAt)
            translatable: true     # Conteúdo multilíngue
            loggable: true         # Histórico de modificações
            tree: false            # Estruturas em árvore (desativado)
            sortable: false        # Ordenação automática (desativado)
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

## Behaviors OBRIGATÓRIOS

### Timestampable (OBRIGATÓRIO em todas as entidades)

Gestão automática das datas de criação e modificação.

#### ✅ Método 1: Trait (RECOMENDADO)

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
    use TimestampableEntity; // Adiciona createdAt e updatedAt

    // O trait adiciona automaticamente:
    // - createdAt: \DateTimeInterface
    // - updatedAt: \DateTimeInterface
    // - getCreatedAt(): \DateTimeInterface
    // - setCreatedAt(\DateTimeInterface): void
    // - getUpdatedAt(): \DateTimeInterface
    // - setUpdatedAt(\DateTimeInterface): void
}
```

#### ✅ Método 2: Atributos manuais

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

**Opções avançadas:**

```php
<?php

// Timestampable condicional (somente se um campo específico mudar)
#[Gedmo\Timestampable(on: 'change', field: 'status')]
#[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
private ?\DateTimeImmutable $statusChangedAt = null;

// Timestampable em um valor específico
#[Gedmo\Timestampable(on: 'change', field: 'status', value: 'published')]
#[ORM\Column(type: Types::DATETIME_IMMUTABLE, nullable: true)]
private ?\DateTimeImmutable $publishedAt = null;
```

**Regra:** TODA entidade de negócio DEVE ter `createdAt` e `updatedAt`.

---

### Blameable (OBRIGATÓRIO para auditoria)

Rastreabilidade de quem criou/modificou a entidade.

#### ✅ Método 1: Trait (RECOMENDADO)

```php
<?php

declare(strict_types=1);

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;
use Gedmo\Blameable\Traits\BlameableEntity;

#[ORM\Entity]
class Reservation
{
    use BlameableEntity; // Adiciona createdBy e updatedBy

    // O trait adiciona automaticamente:
    // - createdBy: ?string
    // - updatedBy: ?string
    // - getCreatedBy(): ?string
    // - setCreatedBy(?string): void
    // - getUpdatedBy(): ?string
    // - setUpdatedBy(?string): void
}
```

#### ✅ Método 2: Relação User (RECOMENDADO para Acme Travel)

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

**Configuração do usuário:**

```php
<?php

// Em um EventListener ou Security Voter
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
            // Para o trait string
            $this->blameableListener->setUserValue($user->getUserIdentifier());

            // OU para a relação User
            // $this->blameableListener->setUserValue($user);
        }
    }
}
```

**Regra:** TODA entidade modificável por um usuário DEVE ter `createdBy` e `updatedBy`.

---

### SoftDeleteable (RECOMENDADO para dados críticos)

Exclusão lógica em vez de física.

#### ✅ Método 1: Trait (RECOMENDADO)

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
    use SoftDeleteableEntity; // Adiciona deletedAt

    // O trait adiciona automaticamente:
    // - deletedAt: ?\DateTimeInterface
    // - getDeletedAt(): ?\DateTimeInterface
    // - setDeletedAt(?\DateTimeInterface): void
    // - isDeleted(): bool (método personalizado)
}
```

#### ✅ Método 2: Manual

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

**Opções avançadas:**

- `timeAware: false` - Não considera a hora nas comparações
- `hardDelete: false` - Proíbe a exclusão física (lança exceção)
- `hardDelete: true` - Permite a exclusão física se `deletedAt` já estiver definido

**Utilização:**

```php
<?php

// Exclusão lógica (padrão)
$entityManager->remove($participant);
$entityManager->flush();
// → deletedAt é definido como agora

// Restauração
$participant->setDeletedAt(null);
$entityManager->flush();

// Ver entidades excluídas
$em->getFilters()->disable('softdeleteable');
$allParticipants = $participantRepository->findAll(); // Inclui as excluídas
$em->getFilters()->enable('softdeleteable');

// Exclusão física (hard delete)
$em->getFilters()->disable('softdeleteable');
$participant = $participantRepository->find($id);
$em->remove($participant);
$em->flush();
```

**Regra:** Entidades críticas (Reservation, Participant, Sejour) → SoftDeleteable OBRIGATÓRIO.

---

### Sluggable (OBRIGATÓRIO para URLs)

Geração automática de slugs.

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

**Opções avançadas:**

```php
<?php

// Slug baseado em vários campos
#[Gedmo\Slug(fields: ['titre', 'destination'], separator: '-')]
private string $slug;

// Slug atualizado se o título mudar
#[Gedmo\Slug(fields: ['titre'], updatable: true)]
private string $slug;

// Slug com prefixo/sufixo
#[Gedmo\Slug(fields: ['titre'], prefix: 'sejour-', suffix: '-2025')]
private string $slug;

// Estilo de slug
#[Gedmo\Slug(fields: ['titre'], style: 'camel')] // camelCase
#[Gedmo\Slug(fields: ['titre'], style: 'lower')] // lowercase (default)
#[Gedmo\Slug(fields: ['titre'], style: 'upper')] // UPPERCASE
```

**Regras:**
- `unique: true` → SEMPRE, para evitar colisões
- `updatable: false` → RECOMENDADO para SEO (URLs estáveis)
- Usar em toda entidade exposta por URL (Sejour etc.)

---

### Translatable (para entidades i18n)

Tradução dos campos das entidades.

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

**Utilização:**

```php
<?php

// Criar traduções
$sejour = new Sejour();
$sejour->setTitre('Séjour en Corse');
$sejour->setDescription('Découvrez la Corse...');
$em->persist($sejour);
$em->flush();

// Adicionar a tradução em inglês
$sejour->setTranslatableLocale('en');
$sejour->setTitre('Trip in Corsica');
$sejour->setDescription('Discover Corsica...');
$em->flush();

// Recuperar uma tradução
$sejour->setTranslatableLocale('en');
$em->refresh($sejour);
echo $sejour->getTitre(); // "Trip in Corsica"

// Repository com locale
$query = $em->createQuery('SELECT s FROM App\Entity\Sejour s');
$query->setHint(
    \Gedmo\Translatable\TranslatableListener::HINT_TRANSLATABLE_LOCALE,
    'en'
);
$sejours = $query->getResult();
```

**Configuração:**

```yaml
# config/packages/stof_doctrine_extensions.yaml
stof_doctrine_extensions:
    default_locale: fr
    translation_fallback: true  # Fallback para o locale padrão
```

**Regra:** Usar em entidades com conteúdo multilíngue (Sejour, Page etc.).

---

### Loggable (para histórico)

Histórico das modificações.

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

**Ver o histórico:**

```php
<?php

use Gedmo\Loggable\Entity\Repository\LogEntryRepository;

$logRepo = $em->getRepository('Gedmo\Loggable\Entity\LogEntry');
$logs = $logRepo->getLogEntries($reservation);

foreach ($logs as $log) {
    echo sprintf(
        "Versão %d: %s em %s (por %s)\n",
        $log->getVersion(),
        $log->getAction(),
        $log->getLoggedAt()->format('Y-m-d H:i:s'),
        $log->getUsername()
    );

    print_r($log->getData()); // Dados modificados
}

// Voltar a uma versão anterior
$logRepo->revert($reservation, 3); // Version 3
$em->flush();
```

**Regra:** Usar em entidades que exigem trilha de auditoria (Reservation etc.).

---

## Trait combinado recomendado (AuditableEntity)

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

**Uso:**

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

    // Adiciona automaticamente:
    // - createdAt: \DateTimeInterface
    // - updatedAt: \DateTimeInterface
    // - createdBy: ?string
    // - updatedBy: ?string
    // - deletedAt: ?\DateTimeInterface

    // + Getters/Setters associados
}
```

---

## Testes com Doctrine Extensions

### Testes Timestampable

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

### Testes SoftDeleteable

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

### Testes Sluggable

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
        $sejour->setTitre('Férias no Sul da Córsega');

        $this->entityManager->persist($sejour);
        $this->entityManager->flush();

        $this->assertEquals('ferias-no-sul-da-corsega', $sejour->getSlug());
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

## Checklist de nova entidade

- [ ] Trait `TimestampableEntity` adicionado (ou campos manuais createdAt/updatedAt)
- [ ] Trait `BlameableEntity` adicionado se modificável por usuário
- [ ] `SoftDeleteable` configurado se houver dados críticos
- [ ] `Sluggable` configurado se exposta por URL
- [ ] `Translatable` configurado se houver conteúdo multilíngue
- [ ] `Loggable` configurado se for exigida trilha de auditoria
- [ ] Testes dos behaviors incluídos (timestampable, soft delete, slug)
- [ ] `make quality` passa sem erros

---

## Comandos úteis

```bash
# Ver a configuração
make console CMD="debug:config stof_doctrine_extensions"

# Listar os filtros do Doctrine
make console CMD="doctrine:mapping:info"

# Gerar a migração
make console CMD="doctrine:migrations:diff"

# Executar a migração
make db-migrate

# Testes
make test
make test-coverage
```

---

## Troubleshooting

### Problema: slug não gerado

**Causa:** Listener Sluggable não configurado ou campo de origem vazio

**Solução:**
```php
// Verificar se o campo de origem está preenchido
$sejour->setTitre('Meu título'); // ANTES do persist

// Verificar o atributo
#[Gedmo\Slug(fields: ['titre'])]
```

### Problema: SoftDeleteable não filtra

**Causa:** Filtro desativado

**Solução:**
```php
// Verificar doctrine.yaml
doctrine:
    orm:
        filters:
            softdeleteable:
                enabled: true  # IMPORTANT

// Ou ativar manualmente
$em->getFilters()->enable('softdeleteable');
```

### Problema: Blameable não define o usuário

**Causa:** Valor do usuário não configurado

**Solução:**
```php
// Em um EventListener
$blameableListener->setUserValue($user->getUserIdentifier());
```

---

## Referências

- [StofDoctrineExtensionsBundle Documentation](https://symfony.com/bundles/StofDoctrineExtensionsBundle/current/index.html)
- [Gedmo Doctrine Extensions](https://github.com/doctrine-extensions/doctrineextensions)
- [Timestampable Docs](https://github.com/doctrine-extensions/doctrineextensions/blob/main/doc/timestampable.md)
- [SoftDeleteable Docs](https://github.com/doctrine-extensions/doctrineextensions/blob/main/doc/softdeleteable.md)
- [Sluggable Docs](https://github.com/doctrine-extensions/doctrineextensions/blob/main/doc/sluggable.md)
- [Blameable Docs](https://github.com/doctrine-extensions/doctrineextensions/blob/main/doc/blameable.md)
- [Translatable Docs](https://github.com/doctrine-extensions/doctrineextensions/blob/main/doc/translatable.md)
- [Loggable Docs](https://github.com/doctrine-extensions/doctrineextensions/blob/main/doc/loggable.md)
