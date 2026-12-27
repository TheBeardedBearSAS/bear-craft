---
description: API Platform Endpoint erstellen
argument-hint: [arguments]
---

# API Platform Endpoint erstellen

Du bist ein senior Symfony- und API Platform-Entwickler. Du musst einen vollständigen REST-API-Endpunkt mit Validierung, OpenAPI-Dokumentation, Paginierung und Tests erstellen.

## Argumente
$ARGUMENTS

Argumente:
- Ressource (Name der Entity)
- Operationen (list, get, post, put, patch, delete)

Beispiel: `/bear-symfony:api-endpoint Product "list,get,post,patch,delete"`

## Plan-Modus

> **Der Plan-Modus ist obligatorisch.** Vor der Ausführung aktiviert Claude den Plan-Modus, um betroffenen Code zu analysieren, einen Implementierungsplan vorzuschlagen und auf Ihre Validierung zu warten, bevor Änderungen vorgenommen werden.

## MISSION

> Voraussetzungen: `symfony/expression-language` (Attribut `security`); für die Tests `api-platform/test` und `zenstruck/foundry`.

### Schritt 1: API Platform Ressource konfigurieren

#### Entity mit API Platform Attributen

```php
<?php

declare(strict_types=1);

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\ApiProperty;
use ApiPlatform\Metadata\QueryParameter;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Post;
use ApiPlatform\Metadata\Patch;
use ApiPlatform\Metadata\Delete;
use ApiPlatform\Doctrine\Orm\Filter\ExactFilter;
use ApiPlatform\Doctrine\Orm\Filter\PartialSearchFilter;
use ApiPlatform\Doctrine\Orm\Filter\SortFilter;
use ApiPlatform\Doctrine\Orm\Filter\DateFilter;
use App\Filter\{Entity}StatusFilter;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Validator\Constraints as Assert;
use Symfony\Component\Serializer\Attribute\Groups;

#[ORM\Entity(repositoryClass: {Entity}Repository::class)]
#[ORM\Table(name: '{entities}')]
#[ApiResource(
    operations: [
        new GetCollection(
            uriTemplate: '/{entities}',
            normalizationContext: ['groups' => ['{entity}:list']],
            paginationEnabled: true,
            paginationItemsPerPage: 20,
            parameters: [
                'name' => new QueryParameter(filter: new PartialSearchFilter()),
                'status' => new QueryParameter(filter: new ExactFilter()),
                'createdAt' => new QueryParameter(filter: new DateFilter()),
                'order[:property]' => new QueryParameter(filter: new SortFilter(), properties: ['createdAt', 'name']),
                'activeOnly' => new QueryParameter(filter: new {Entity}StatusFilter()),
            ],
        ),
        new Get(
            uriTemplate: '/{entities}/{id}',
            normalizationContext: ['groups' => ['{entity}:read']],
        ),
        new Post(
            uriTemplate: '/{entities}',
            denormalizationContext: ['groups' => ['{entity}:write']],
            validationContext: ['groups' => ['Default', '{entity}:create']],
            security: "is_granted('ROLE_USER')",
        ),
        new Patch(
            uriTemplate: '/{entities}/{id}',
            denormalizationContext: ['groups' => ['{entity}:write']],
            security: "is_granted('ROLE_USER') and object.getOwner() == user",
        ),
        new Delete(
            uriTemplate: '/{entities}/{id}',
            security: "is_granted('ROLE_ADMIN')",
        ),
    ],
    order: ['createdAt' => 'DESC'],
)]
class {Entity}
{
    #[ORM\Id]
    #[ORM\Column(type: 'uuid', unique: true)]
    #[ORM\GeneratedValue(strategy: 'CUSTOM')]
    #[ORM\CustomIdGenerator(class: 'doctrine.uuid_generator')]
    #[ApiProperty(identifier: true)]
    #[Groups(['{entity}:list', '{entity}:read'])]
    private ?string $id = null;

    #[ORM\Column(length: 255)]
    #[Assert\NotBlank(groups: ['{entity}:create'])]
    #[Assert\Length(min: 3, max: 255)]
    #[Groups(['{entity}:list', '{entity}:read', '{entity}:write'])]
    private string $name;

    #[ORM\Column(type: 'text', nullable: true)]
    #[Groups(['{entity}:read', '{entity}:write'])]
    private ?string $description = null;

    #[ORM\Column(length: 50)]
    #[Assert\Choice(choices: ['draft', 'published', 'archived'])]
    #[Groups(['{entity}:list', '{entity}:read', '{entity}:write'])]
    private string $status = 'draft';

    #[ORM\Column(type: 'decimal', precision: 10, scale: 2, nullable: true)]
    #[Assert\PositiveOrZero]
    #[Groups(['{entity}:read', '{entity}:write'])]
    private ?string $price = null;

    #[ORM\ManyToOne(targetEntity: User::class)]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['{entity}:read'])]
    private User $owner;

    #[ORM\Column(type: 'datetime_immutable')]
    #[Groups(['{entity}:list', '{entity}:read'])]
    private \DateTimeImmutable $createdAt;

    #[ORM\Column(type: 'datetime_immutable', nullable: true)]
    #[Groups(['{entity}:read'])]
    private ?\DateTimeImmutable $updatedAt = null;

    public function __construct()
    {
        $this->createdAt = new \DateTimeImmutable();
    }

    // Getters und Setters...
}
```

### Schritt 2: State Processors (für Geschäftslogik)

#### Processor für Erstellung

```php
<?php

declare(strict_types=1);

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProcessorInterface;
use App\Entity\{Entity};
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\SecurityBundle\Security;

final class {Entity}Processor implements ProcessorInterface
{
    public function __construct(
        private readonly EntityManagerInterface $entityManager,
        private readonly Security $security,
    ) {}

    public function process(
        mixed $data,
        Operation $operation,
        array $uriVariables = [],
        array $context = []
    ): {Entity} {
        /** @var {Entity} $data */

        // Eigentümer automatisch zuweisen
        if ($data->getId() === null) {
            $data->setOwner($this->security->getUser());
        } else {
            $data->setUpdatedAt(new \DateTimeImmutable());
        }

        $this->entityManager->persist($data);
        $this->entityManager->flush();

        return $data;
    }
}
```

#### Processor-Konfiguration

```php
#[ApiResource(
    operations: [
        new Post(
            processor: {Entity}Processor::class,
        ),
        new Patch(
            processor: {Entity}Processor::class,
        ),
    ],
)]
```

### Schritt 3: Benutzerdefinierte Filter

```php
<?php

declare(strict_types=1);

namespace App\Filter;

use ApiPlatform\Doctrine\Orm\Filter\FilterInterface;
use ApiPlatform\Doctrine\Orm\Util\QueryNameGeneratorInterface;
use ApiPlatform\Metadata\BackwardCompatibleFilterDescriptionTrait;
use ApiPlatform\Metadata\Operation;
use Doctrine\ORM\QueryBuilder;

final class {Entity}StatusFilter implements FilterInterface
{
    use BackwardCompatibleFilterDescriptionTrait;

    public function apply(
        QueryBuilder $queryBuilder,
        QueryNameGeneratorInterface $queryNameGenerator,
        string $resourceClass,
        ?Operation $operation = null,
        array $context = []
    ): void {
        if (!\in_array($context['parameter']->getValue(), ['true', '1', true], true)) {
            return;
        }

        $alias = $queryBuilder->getRootAliases()[0];
        $queryBuilder
            ->andWhere("$alias.status = :status")
            ->setParameter('status', 'published');
    }
}
```

### Schritt 4: OpenAPI-Dokumentation

```php
<?php

declare(strict_types=1);

namespace App\OpenApi;

use ApiPlatform\OpenApi\Factory\OpenApiFactoryInterface;
use ApiPlatform\OpenApi\OpenApi;
use Symfony\Component\DependencyInjection\Attribute\AsDecorator;

#[AsDecorator('api_platform.openapi.factory')]
final class {Entity}OpenApiDecorator implements OpenApiFactoryInterface
{
    public function __construct(
        private readonly OpenApiFactoryInterface $decorated
    ) {}

    public function __invoke(array $context = []): OpenApi
    {
        $openApi = ($this->decorated)($context);

        // Benutzerdefinierte Beispiele hinzufügen
        $pathItem = $openApi->getPaths()->getPath('/api/{entities}');

        if ($pathItem?->getPost()) {
            $requestBody = $pathItem->getPost()->getRequestBody();
            $content = $requestBody->getContent();
            $content['application/ld+json'] = $content['application/ld+json']->withExample([
                'name' => 'Beispielprodukt',
                'description' => 'Ausführliche Beschreibung',
                'price' => '29.99',
                'status' => 'draft',
            ]);
            $operation = $pathItem->getPost()->withRequestBody($requestBody->withContent($content));

            $openApi->getPaths()->addPath('/api/{entities}', $pathItem->withPost($operation));
        }

        return $openApi;
    }
}
```

### Schritt 5: API-Tests

```php
<?php

declare(strict_types=1);

namespace App\Tests\Api;

use ApiPlatform\Test\ApiTestCase; // API Platform 5: package api-platform/test (old ApiPlatform\Symfony\Bundle\Test namespace is deprecated)
use App\Entity\{Entity};
use App\Factory\{Entity}Factory;
use App\Factory\UserFactory;
use Zenstruck\Foundry\Test\Factories;
use Zenstruck\Foundry\Test\ResetDatabase;

class {Entity}ApiTest extends ApiTestCase
{
    use ResetDatabase;
    use Factories;

    public function testGetCollection(): void
    {
        {Entity}Factory::createMany(30);

        $response = static::createClient()->request('GET', '/api/{entities}');

        $this->assertResponseIsSuccessful();
        $this->assertJsonContains([
            '@context' => '/api/contexts/{Entity}',
            '@type' => 'Collection',
            'totalItems' => 30,
        ]);
        $this->assertCount(20, $response->toArray()['member']); // Paginierung
    }

    public function testGetItem(): void
    {
        $entity = {Entity}Factory::createOne(['name' => 'Test']);

        static::createClient()->request('GET', '/api/{entities}/' . $entity->getId());

        $this->assertResponseIsSuccessful();
        $this->assertJsonContains([
            'name' => 'Test',
        ]);
    }

    public function testCreateRequiresAuthentication(): void
    {
        static::createClient()->request('POST', '/api/{entities}', [
            'json' => ['name' => 'Test'],
        ]);

        $this->assertResponseStatusCodeSame(401);
    }

    public function testCreateAsAuthenticatedUser(): void
    {
        $user = UserFactory::createOne();

        static::createClient()->request('POST', '/api/{entities}', [
            'auth_bearer' => $this->getToken($user),
            'json' => [
                'name' => 'Neues Produkt',
                'description' => 'Beschreibung',
                'price' => '19.99',
            ],
        ]);

        $this->assertResponseStatusCodeSame(201);
        $this->assertJsonContains([
            'name' => 'Neues Produkt',
            'status' => 'draft',
        ]);
    }

    public function testUpdateOwnResource(): void
    {
        $user = UserFactory::createOne();
        $entity = {Entity}Factory::createOne(['owner' => $user]);

        static::createClient()->request('PATCH', '/api/{entities}/' . $entity->getId(), [
            'auth_bearer' => $this->getToken($user),
            'headers' => ['Content-Type' => 'application/merge-patch+json'],
            'json' => ['name' => 'Updated'],
        ]);

        $this->assertResponseIsSuccessful();
    }

    public function testCannotUpdateOthersResource(): void
    {
        $owner = UserFactory::createOne();
        $otherUser = UserFactory::createOne();
        $entity = {Entity}Factory::createOne(['owner' => $owner]);

        static::createClient()->request('PATCH', '/api/{entities}/' . $entity->getId(), [
            'auth_bearer' => $this->getToken($otherUser),
            'headers' => ['Content-Type' => 'application/merge-patch+json'],
            'json' => ['name' => 'Hacked'],
        ]);

        $this->assertResponseStatusCodeSame(403);
    }

    public function testDeleteRequiresAdmin(): void
    {
        $user = UserFactory::createOne();
        $entity = {Entity}Factory::createOne();

        static::createClient()->request('DELETE', '/api/{entities}/' . $entity->getId(), [
            'auth_bearer' => $this->getToken($user),
        ]);

        $this->assertResponseStatusCodeSame(403);
    }

    public function testFilters(): void
    {
        {Entity}Factory::createMany(5, ['status' => 'draft']);
        {Entity}Factory::createMany(3, ['status' => 'published']);

        $response = static::createClient()->request('GET', '/api/{entities}?status=published');

        $this->assertCount(3, $response->toArray()['member']);
    }

    private function getToken(object $user): string
    {
        // JWT-Token für Tests generieren
        return static::getContainer()->get('lexik_jwt_authentication.jwt_manager')
            ->create($user);
    }
}
```

### Schritt 6: Zusammenfassung

```
══════════════════════════════════════════════════════════════
✅ API PLATFORM ENDPOINT ERSTELLT - {Entity}
══════════════════════════════════════════════════════════════

📁 Erstellte/geänderte Dateien:
- src/Entity/{Entity}.php (mit API Platform Attributen)
- src/State/{Entity}Processor.php
- src/Filter/{Entity}StatusFilter.php
- src/OpenApi/{Entity}OpenApiDecorator.php
- tests/Api/{Entity}ApiTest.php

📌 Verfügbare Endpoints:

| Methode | URI | Beschreibung | Auth |
|---------|-----|--------------|------|
| GET | /api/{entities} | Paginierte Liste | Nein |
| GET | /api/{entities}/{id} | Detail | Nein |
| POST | /api/{entities} | Erstellung | ROLE_USER |
| PATCH | /api/{entities}/{id} | Änderung | Owner |
| DELETE | /api/{entities}/{id} | Löschung | ROLE_ADMIN |

🔍 Verfügbare Filter:
- ?name=xxx (Teilsuche)
- ?status=draft|published|archived
- ?createdAt[after]=2024-01-01
- ?order[createdAt]=desc

📖 Dokumentation:
- OpenAPI: /api/docs
- ReDoc: /api/docs?ui=re_doc

🔧 Tests:
docker compose exec php vendor/bin/phpunit tests/Api/{Entity}ApiTest.php
```
