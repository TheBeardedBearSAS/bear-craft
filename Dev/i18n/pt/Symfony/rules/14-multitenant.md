# Regra 08: Multitenant - Isolamento e Segurança

## Princípio fundamental

**CADA dado pertence a UM e SOMENTE UM tenant.**

Isolamento estrito: um usuário do tenant A NUNCA deve ver/modificar os dados do tenant B.

## Arquitetura multitenant

### 1. Identificação do tenant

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

### 2. Armazenamento do contexto do tenant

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

### 3. Extração do tenant (JWT)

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

### 4. Middleware HTTP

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
            // Extrair o tenant do token JWT
            $token = $this->extractToken($request);
            $tenantId = $this->tenantExtractor->extractFromToken($token);

            // Definir no contexto
            $this->tenantContext->setCurrentTenant($tenantId);

            $response = $next($request);

            // Limpar após a requisição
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

## Filtragem automática - Doctrine

### 1. Trait TenantAware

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
        // Aplicar somente às entidades com TenantAwareTrait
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

### 3. Ativação do filtro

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

## Repositories - Filtragem explícita

```php
// Commercial/Domain/Client/ClientRepositoryInterface.php

interface ClientRepositoryInterface
{
    // ❌ PROIBIDO - Sem filtragem por tenant
    public function findAll(): array;

    // ✅ OBRIGATÓRIO - Tenant explícito
    public function findByTenant(TenantId $tenantId, int $page = 1): ClientCollection;

    // ✅ OBRIGATÓRIO - Tenant + critérios
    public function findByEmail(TenantId $tenantId, Email $email): ?Client;

    // ✅ OK - ID único já vinculado ao tenant
    public function findById(ClientId $id): ?Client;
}
```

### Implementação Doctrine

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
        // Verificar se o tenant está definido
        if ($client->getTenantId() === null) {
            throw new MissingTenantException();
        }

        $this->entityManager->persist($client);
        $this->entityManager->flush();
    }
}
```

## Security - Voters do Symfony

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

        // Verificar se o tenant corresponde
        return $currentTenant->equals($resourceTenant);
    }
}
```

## Testes multitenant

### 1. Teste de isolamento

```php
final class ClientMultitenantTest extends KernelTestCase
{
    public function testClientIsolationBetweenTenants(): void
    {
        $tenantA = TenantId::fromString(Uuid::v4());
        $tenantB = TenantId::fromString(Uuid::v4());

        // Criar cliente para o tenant A
        $clientA = ClientFactory::createOne([
            'tenantId' => $tenantA->getValue(),
            'name' => 'Client A',
        ]);

        // Criar cliente para o tenant B
        $clientB = ClientFactory::createOne([
            'tenantId' => $tenantB->getValue(),
            'name' => 'Client B',
        ]);

        // Requisição com o contexto do tenant A
        $this->tenantContext->setCurrentTenant($tenantA);
        $clients = $this->clientRepository->findByTenant($tenantA);

        // Deve conter somente o cliente A
        $this->assertCount(1, $clients);
        $this->assertEquals('Client A', $clients[0]->getName());
    }
}
```

### 2. Teste de vazamento de dados

```php
public function testCannotAccessOtherTenantData(): void
{
    $tenantA = TenantId::fromString(Uuid::v4());
    $tenantB = TenantId::fromString(Uuid::v4());

    $clientA = ClientFactory::createOne(['tenantId' => $tenantA->getValue()]);

    // Tentar acessar o cliente A com o tenant B
    $this->tenantContext->setCurrentTenant($tenantB);

    $this->expectException(AccessDeniedException::class);
    $this->clientRepository->findById($clientA->getId());
}
```

### 3. Teste de API com tenant

```php
public function testApiEnforcesTenan tIsolation(): void
{
    $tenantA = TenantId::fromString(Uuid::v4());
    $tenantB = TenantId::fromString(Uuid::v4());

    $clientA = ClientFactory::createOne(['tenantId' => $tenantA->getValue()]);
    $clientB = ClientFactory::createOne(['tenantId' => $tenantB->getValue()]);

    // Token para o tenant A
    $tokenA = $this->getJwtTokenForTenant($tenantA);

    $client = static::createClient();
    $client->request('GET', '/api/commercial/clients', [
        'headers' => ['Authorization' => "Bearer $tokenA"],
    ]);

    $data = json_decode($client->getResponse()->getContent(), true);

    // Deve conter somente o cliente A
    $this->assertCount(1, $data['member']);
    $this->assertEquals($clientA->getId(), $data['member'][0]['id']);
}
```

## Tratamento de erros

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

## Checklist multitenant

- [ ] Todas as entidades têm `TenantAwareTrait`
- [ ] Doctrine Filter ativado
- [ ] O middleware HTTP extrai o tenant do JWT
- [ ] Todos os repositories filtram por tenant
- [ ] Os Voters verificam o tenant
- [ ] Os testes de isolamento passam
- [ ] Nenhuma query sem tenant (exceto entidades User/Tenant)
- [ ] Tenant definido antes de qualquer persistência
- [ ] Os logs incluem o tenant ID
- [ ] Métricas por tenant disponíveis
