# Rule 08: Multitenant - Isolation and Security

## Fundamental Principle

**EVERY piece of data belongs to ONE and ONLY ONE tenant.**

Strict isolation: A user of tenant A must NEVER see/modify the data of tenant B.

## Multitenant Architecture

### 1. Tenant Identification

```php
// Shared/Domain/ValueObject/TenantId.php

final readonly class TenantId
{
    public function __construct(
        private string $value
    ) {
        if (!Uuid::isValid($value)) {
            throw new InvalidTenantIdException($value);
        }
    }

    public static function fromString(string $value): self
    {
        return new self($value);
    }

    public function getValue(): string
    {
        return $this->value;
    }

    public function equals(TenantId $other): bool
    {
        return $this->value === $other->value;
    }
}
```

### 2. Tenant Context Storage

```php
// Shared/Infrastructure/Multitenant/TenantContext.php

final class TenantContext
{
    private ?TenantId $currentTenant = null;

    public function setCurrentTenant(TenantId $tenantId): void
    {
        $this->currentTenant = $tenantId;
    }

    public function getCurrentTenant(): TenantId
    {
        if ($this->currentTenant === null) {
            throw new NoTenantContextException();
        }

        return $this->currentTenant;
    }

    public function hasTenant(): bool
    {
        return $this->currentTenant !== null;
    }

    public function clear(): void
    {
        $this->currentTenant = null;
    }
}
```

### 3. Tenant Extraction (JWT)

```php
// Shared/Infrastructure/Security/TenantExtractor.php

final readonly class TenantExtractor
{
    public function extractFromToken(AccessToken $token): TenantId
    {
        $payload = $token->getPayload();

        if (!isset($payload['tenant_id'])) {
            throw new MissingTenantClaimException();
        }

        return TenantId::fromString($payload['tenant_id']);
    }
}
```

### 4. HTTP Middleware

```php
// Shared/Infrastructure/Http/Middleware/TenantMiddleware.php

final readonly class TenantMiddleware
{
    public function __construct(
        private TenantContext $tenantContext,
        private TenantExtractor $tenantExtractor
    ) {}

    public function __invoke(Request $request, callable $next): Response
    {
        try {
            // Extract the tenant from the JWT token
            $token = $this->extractToken($request);
            $tenantId = $this->tenantExtractor->extractFromToken($token);

            // Set it in the context
            $this->tenantContext->setCurrentTenant($tenantId);

            $response = $next($request);

            // Clean up after the request
            $this->tenantContext->clear();

            return $response;

        } catch (NoTenantContextException $e) {
            return new JsonResponse(
                ['error' => 'Missing tenant context'],
                403
            );
        }
    }
}
```

## Automatic Filtering - Doctrine

### 1. TenantAware Trait

```php
// Shared/Infrastructure/Doctrine/TenantAwareTrait.php

trait TenantAwareTrait
{
    #[ORM\Column(type: 'uuid')]
    private string $tenantId;

    public function getTenantId(): TenantId
    {
        return TenantId::fromString($this->tenantId);
    }

    public function setTenantId(TenantId $tenantId): void
    {
        $this->tenantId = $tenantId->getValue();
    }
}
```

### 2. Doctrine Filter

```php
// Shared/Infrastructure/Doctrine/Filter/TenantFilter.php

final class TenantFilter extends SQLFilter
{
    public function addFilterConstraint(
        ClassMetadata $targetEntity,
        string $targetTableAlias
    ): string {
        // Apply only to entities using TenantAwareTrait
        if (!$this->hasTenantAware($targetEntity)) {
            return '';
        }

        $tenantId = $this->getParameter('tenantId');

        return sprintf(
            '%s.tenant_id = %s',
            $targetTableAlias,
            $tenantId
        );
    }

    private function hasTenantAware(ClassMetadata $metadata): bool
    {
        return in_array(
            TenantAwareTrait::class,
            class_uses($metadata->getName()),
            true
        );
    }
}
```

### 3. Enabling the Filter

```php
// Shared/Infrastructure/Doctrine/Listener/TenantFilterSubscriber.php

final readonly class TenantFilterSubscriber implements EventSubscriber
{
    public function __construct(
        private TenantContext $tenantContext
    ) {}

    public function getSubscribedEvents(): array
    {
        return [RequestEvent::class];
    }

    public function onKernelRequest(RequestEvent $event): void
    {
        if (!$this->tenantContext->hasTenant()) {
            return;
        }

        $em = $this->entityManager;
        $filter = $em->getFilters()->enable('tenant_filter');

        $filter->setParameter(
            'tenantId',
            $this->tenantContext->getCurrentTenant()->getValue()
        );
    }
}
```

## Repositories - Explicit Filtering

```php
// Commercial/Domain/Client/ClientRepositoryInterface.php

interface ClientRepositoryInterface
{
    // ❌ FORBIDDEN - No tenant filtering
    public function findAll(): array;

    // ✅ MANDATORY - Explicit tenant
    public function findByTenant(TenantId $tenantId, int $page = 1): ClientCollection;

    // ✅ MANDATORY - Tenant + criteria
    public function findByEmail(TenantId $tenantId, Email $email): ?Client;

    // ✅ OK - Unique ID already bound to the tenant
    public function findById(ClientId $id): ?Client;
}
```

### Doctrine Implementation

```php
final class DoctrineClientRepository implements ClientRepositoryInterface
{
    public function findByTenant(TenantId $tenantId, int $page = 1): ClientCollection
    {
        $qb = $this->createQueryBuilder('c')
            ->where('c.tenantId = :tenantId')
            ->setParameter('tenantId', $tenantId->getValue())
            ->setFirstResult(($page - 1) * self::PAGE_SIZE)
            ->setMaxResults(self::PAGE_SIZE);

        return new ClientCollection($qb->getQuery()->getResult());
    }

    public function save(Client $client): void
    {
        // Check that the tenant is set
        if ($client->getTenantId() === null) {
            throw new MissingTenantException();
        }

        $this->entityManager->persist($client);
        $this->entityManager->flush();
    }
}
```

## Security - Symfony Voters

```php
// Shared/Infrastructure/Security/Voter/TenantAwareVoter.php

final class TenantAwareVoter extends Voter
{
    public function __construct(
        private TenantContext $tenantContext
    ) {}

    protected function supports(string $attribute, mixed $subject): bool
    {
        return $subject instanceof TenantAwareInterface
            && in_array($attribute, ['VIEW', 'EDIT', 'DELETE'], true);
    }

    protected function voteOnAttribute(
        string $attribute,
        mixed $subject,
        TokenInterface $token
    ): bool {
        $currentTenant = $this->tenantContext->getCurrentTenant();
        $resourceTenant = $subject->getTenantId();

        // Check that the tenant matches
        return $currentTenant->equals($resourceTenant);
    }
}
```

## Multitenant Tests

### 1. Isolation Test

```php
final class ClientMultitenantTest extends KernelTestCase
{
    public function testClientIsolationBetweenTenants(): void
    {
        $tenantA = TenantId::fromString(Uuid::v4());
        $tenantB = TenantId::fromString(Uuid::v4());

        // Create a client for tenant A
        $clientA = ClientFactory::createOne([
            'tenantId' => $tenantA->getValue(),
            'name' => 'Client A',
        ]);

        // Create a client for tenant B
        $clientB = ClientFactory::createOne([
            'tenantId' => $tenantB->getValue(),
            'name' => 'Client B',
        ]);

        // Request with tenant A context
        $this->tenantContext->setCurrentTenant($tenantA);
        $clients = $this->clientRepository->findByTenant($tenantA);

        // Must contain only client A
        $this->assertCount(1, $clients);
        $this->assertEquals('Client A', $clients[0]->getName());
    }
}
```

### 2. Data Leak Test

```php
public function testCannotAccessOtherTenantData(): void
{
    $tenantA = TenantId::fromString(Uuid::v4());
    $tenantB = TenantId::fromString(Uuid::v4());

    $clientA = ClientFactory::createOne(['tenantId' => $tenantA->getValue()]);

    // Try to access client A with tenant B
    $this->tenantContext->setCurrentTenant($tenantB);

    $this->expectException(AccessDeniedException::class);
    $this->clientRepository->findById($clientA->getId());
}
```

### 3. API Test with a Tenant

```php
public function testApiEnforcesTenan tIsolation(): void
{
    $tenantA = TenantId::fromString(Uuid::v4());
    $tenantB = TenantId::fromString(Uuid::v4());

    $clientA = ClientFactory::createOne(['tenantId' => $tenantA->getValue()]);
    $clientB = ClientFactory::createOne(['tenantId' => $tenantB->getValue()]);

    // Token for tenant A
    $tokenA = $this->getJwtTokenForTenant($tenantA);

    $client = static::createClient();
    $client->request('GET', '/api/commercial/clients', [
        'headers' => ['Authorization' => "Bearer $tokenA"],
    ]);

    $data = json_decode($client->getResponse()->getContent(), true);

    // Must contain only client A
    $this->assertCount(1, $data['member']);
    $this->assertEquals($clientA->getId(), $data['member'][0]['id']);
}
```

## Error Handling

```php
// Shared/Domain/Exception/NoTenantContextException.php

final class NoTenantContextException extends DomainException
{
    public function __construct()
    {
        parent::__construct(
            'No tenant context available. Ensure TenantMiddleware is active.'
        );
    }
}

// Shared/Domain/Exception/TenantMismatchException.php

final class TenantMismatchException extends DomainException
{
    public function __construct(TenantId $expected, TenantId $actual)
    {
        parent::__construct(sprintf(
            'Tenant mismatch: expected %s, got %s',
            $expected->getValue(),
            $actual->getValue()
        ));
    }
}
```

## Multitenant Checklist

- [ ] All entities have `TenantAwareTrait`
- [ ] Doctrine Filter enabled
- [ ] HTTP middleware extracts the tenant from the JWT
- [ ] All repositories filter by tenant
- [ ] Voters check the tenant
- [ ] Isolation tests pass
- [ ] No query without a tenant (except User/Tenant entities)
- [ ] Tenant set before any persistence
- [ ] Logs include the tenant ID
- [ ] Per-tenant metrics available
