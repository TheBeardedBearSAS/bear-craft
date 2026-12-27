# Performance e Otimização

## Visão Geral

A otimização de desempenho é **OBRIGATÓRIA** para garantir uma experiência de usuário fluida.

**Objetivos:**
- ✅ Tempo de resposta < 200ms (páginas)
- ✅ Tempo de resposta < 100ms (API)
- ✅ Cache Redis para consultas frequentes
- ✅ Symfony Messenger para tarefas assíncronas
- ✅ Paginação sistemática
- ✅ Lazy loading do Doctrine
- ✅ Prevenção de consultas N+1

> **Referências:**
> - `01-symfony-best-practices.md` - Cache do Symfony
> - `06-docker-hadolint.md` - Docker otimizado
> - `07-testing-tdd-bdd.md` - Testes de desempenho

---

## Sumário

1. [Cache Redis](#cache-redis)
2. [Symfony Messenger - Async](#symfony-messenger---async)
3. [Pagination](#pagination)
4. [Doctrine Optimizations](#doctrine-optimizations)
5. [N+1 Query Prevention](#n1-query-prevention)
6. [Lazy Loading](#lazy-loading)
7. [HTTP Cache](#http-cache)
8. [Métricas e Monitoramento](#métricas-e-monitoramento)

---

## Cache Redis

### Configuração do Redis

```yaml
# config/packages/cache.yaml

framework:
    cache:
        app: cache.adapter.redis
        default_redis_provider: '%env(REDIS_URL)%'

        pools:
            # ✅ Cache de viagens (dados raramente modificados)
            cache.sejours:
                adapter: cache.adapter.redis
                default_lifetime: 3600 # 1 hora
                tags: true

            # ✅ Cache de estatísticas (recalculadas regularmente)
            cache.statistics:
                adapter: cache.adapter.redis
                default_lifetime: 300 # 5 minutos
                tags: true

            # ✅ Cache de API externa (evitar rate limiting)
            cache.external_api:
                adapter: cache.adapter.redis
                default_lifetime: 7200 # 2 horas
```

```bash
# .env
REDIS_URL=redis://redis:6379/0
```

### Uso do Cache

```php
<?php

namespace App\Domain\Catalog\Repository;

use Symfony\Contracts\Cache\CacheInterface;
use Symfony\Contracts\Cache\ItemInterface;

final readonly class CachedSejourRepository implements SejourRepositoryInterface
{
    public function __construct(
        private SejourRepositoryInterface $decorated,
        private CacheInterface $sejoursCache,
    ) {}

    public function findById(SejourId $id): Sejour
    {
        // ✅ Cache por ID
        return $this->sejoursCache->get(
            'sejour_' . $id->getValue(),
            function (ItemInterface $item) use ($id): Sejour {
                // ✅ TTL: 1 hora
                $item->expiresAfter(3600);

                // ✅ Tags para invalidação direcionada
                $item->tag(['sejours', 'sejour_' . $id->getValue()]);

                // ✅ Calculado somente em caso de cache miss
                return $this->decorated->findById($id);
            }
        );
    }

    public function findAvailable(\DateTimeImmutable $dateDebut): array
    {
        $cacheKey = sprintf(
            'sejours_available_%s',
            $dateDebut->format('Y-m-d')
        );

        return $this->sejoursCache->get(
            $cacheKey,
            function (ItemInterface $item) use ($dateDebut): array {
                $item->expiresAfter(300); // 5 minutos (dados voláteis)
                $item->tag(['sejours', 'sejours_available']);

                return $this->decorated->findAvailable($dateDebut);
            }
        );
    }

    public function save(Sejour $sejour): void
    {
        $this->decorated->save($sejour);

        // ✅ Invalidação do cache após a modificação
        $this->sejoursCache->invalidateTags([
            'sejours',
            'sejour_' . $sejour->getId()->getValue(),
        ]);
    }
}
```

### Aquecimento de cache

```php
<?php

namespace App\Infrastructure\Cache\Warmer;

use Symfony\Component\HttpKernel\CacheWarmer\CacheWarmerInterface;

final readonly class SejourCacheWarmer implements CacheWarmerInterface
{
    public function __construct(
        private SejourRepositoryInterface $sejourRepository,
        private CacheInterface $sejoursCache,
    ) {}

    public function isOptional(): bool
    {
        return true;
    }

    public function warmUp(string $cacheDir, ?string $buildDir = null): array
    {
        // ✅ Pré-carrega as viagens ativas no cache
        $sejours = $this->sejourRepository->findActive();

        foreach ($sejours as $sejour) {
            $this->sejoursCache->get(
                'sejour_' . $sejour->getId()->getValue(),
                fn() => $sejour
            );
        }

        return [];
    }
}
```

---

## Symfony Messenger - Async

### Configuração do Messenger

```yaml
# config/packages/messenger.yaml

framework:
    messenger:
        failure_transport: failed

        transports:
            # ✅ Transporte assíncrono para e-mails
            async_emails:
                dsn: '%env(MESSENGER_TRANSPORT_DSN)%'
                options:
                    queue_name: emails
                retry_strategy:
                    max_retries: 3
                    delay: 1000 # 1 segundo
                    multiplier: 2 # Backoff exponencial
                    max_delay: 10000 # Máximo de 10 segundos

            # ✅ Transporte assíncrono para estatísticas
            async_statistics:
                dsn: '%env(MESSENGER_TRANSPORT_DSN)%'
                options:
                    queue_name: statistics
                retry_strategy:
                    max_retries: 5

            # ✅ Mensagens com falha (para retry manual)
            failed: 'doctrine://default?queue_name=failed'

        routing:
            # ✅ E-mails assíncronos
            'App\Infrastructure\Notification\Message\SendReservationConfirmationEmail': async_emails

            # ✅ Estatísticas assíncronas
            'App\Application\Statistics\Message\UpdateMonthlyStatistics': async_statistics

            # ✅ Domain Events síncronos por padrão
            'App\Domain\*\Event\*': sync
```

```bash
# .env
MESSENGER_TRANSPORT_DSN=redis://redis:6379/messages
```

### Mensagem assíncrona para e-mails

```php
<?php

namespace App\Infrastructure\Notification\Message;

use App\Domain\Reservation\ValueObject\ReservationId;

// ✅ Mensagem simples (DTO)
final readonly class SendReservationConfirmationEmail
{
    public function __construct(
        public ReservationId $reservationId,
    ) {}
}
```

### Handler assíncrono

```php
<?php

namespace App\Infrastructure\Notification\MessageHandler;

use Symfony\Component\Messenger\Attribute\AsMessageHandler;

// ✅ Handler processado de forma assíncrona
#[AsMessageHandler]
final readonly class SendReservationConfirmationEmailHandler
{
    public function __construct(
        private ReservationRepositoryInterface $reservationRepository,
        private MailerInterface $mailer,
    ) {}

    public function __invoke(SendReservationConfirmationEmail $message): void
    {
        $reservation = $this->reservationRepository->findById($message->reservationId);

        // ✅ Envio do e-mail (processado em segundo plano)
        $email = (new Email())
            ->to((string) $reservation->getClientEmail())
            ->subject('Confirmação de reserva')
            ->htmlTemplate('emails/confirmation_client.html.twig')
            ->context(['reservation' => $reservation]);

        $this->mailer->send($email);
    }
}
```

### Dispatch da mensagem

```php
<?php

namespace App\Application\Reservation\UseCase;

use Symfony\Component\Messenger\MessageBusInterface;

final readonly class CreateReservationUseCase
{
    public function __construct(
        private ReservationRepositoryInterface $repository,
        private MessageBusInterface $messageBus,
    ) {}

    public function execute(CreateReservationCommand $command): ReservationId
    {
        // 1. Criar a reserva
        $reservation = Reservation::create(/* ... */);
        $this->repository->save($reservation);

        // 2. ✅ Dispatch da mensagem assíncrona (não bloqueante)
        $this->messageBus->dispatch(
            new SendReservationConfirmationEmail($reservation->getId())
        );

        // 3. Retorno imediato (e-mail enviado em segundo plano)
        return $reservation->getId();
    }
}
```

### Worker do Messenger

```bash
# Consumir as mensagens (em segundo plano)
make console CMD="messenger:consume async_emails async_statistics -vv"

# ✅ Produção: Supervisord
# /etc/supervisor/conf.d/messenger-worker.conf
[program:messenger-consume]
command=php /app/bin/console messenger:consume async_emails async_statistics --time-limit=3600
numprocs=2
autostart=true
autorestart=true
```

---

## Paginação

### Paginação do Doctrine

```php
<?php

namespace App\Domain\Reservation\Repository;

use Doctrine\ORM\Tools\Pagination\Paginator;

interface ReservationRepositoryInterface
{
    /**
     * @return Paginator<Reservation>
     */
    public function findPaginated(int $page = 1, int $limit = 20): Paginator;
}
```

```php
<?php

namespace App\Infrastructure\Persistence\Doctrine\Repository;

use Doctrine\ORM\Tools\Pagination\Paginator;

final class DoctrineReservationRepository implements ReservationRepositoryInterface
{
    public function findPaginated(int $page = 1, int $limit = 20): Paginator
    {
        $query = $this->createQueryBuilder('r')
            ->orderBy('r.createdAt', 'DESC')
            ->setFirstResult(($page - 1) * $limit) // ✅ Offset
            ->setMaxResults($limit) // ✅ Limit
            ->getQuery();

        // ✅ Paginator do Doctrine (gerencia o COUNT automaticamente)
        return new Paginator($query, fetchJoinCollection: true);
    }
}
```

### Controller com paginação

```php
<?php

namespace App\Presentation\Controller\Admin;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;

final class ReservationController extends AbstractController
{
    #[Route('/admin/reservations', name: 'admin_reservations')]
    public function list(Request $request, ReservationRepositoryInterface $repository): Response
    {
        // ✅ Página vinda da query string (?page=2)
        $page = max(1, (int) $request->query->get('page', 1));
        $limit = 20;

        $paginator = $repository->findPaginated($page, $limit);

        return $this->render('admin/reservations/list.html.twig', [
            'reservations' => $paginator,
            'page' => $page,
            'limit' => $limit,
            'total' => count($paginator), // ✅ Total items
            'pages' => (int) ceil(count($paginator) / $limit), // ✅ Total pages
        ]);
    }
}
```

### Template de paginação

```twig
{# templates/admin/reservations/list.html.twig #}

<table>
    <thead>
        <tr>
            <th>ID</th>
            <th>Client</th>
            <th>Montant</th>
            <th>Statut</th>
        </tr>
    </thead>
    <tbody>
        {% for reservation in reservations %}
            <tr>
                <td>{{ reservation.id }}</td>
                <td>{{ reservation.clientEmail }}</td>
                <td>{{ reservation.montantTotal.amountEuros }}€</td>
                <td>{{ reservation.statut.value }}</td>
            </tr>
        {% endfor %}
    </tbody>
</table>

{# ✅ Pagination links #}
<nav>
    <ul class="pagination">
        {% if page > 1 %}
            <li><a href="{{ path('admin_reservations', {page: page - 1}) }}">Anterior</a></li>
        {% endif %}

        {% for p in 1..pages %}
            <li class="{{ p == page ? 'active' : '' }}">
                <a href="{{ path('admin_reservations', {page: p}) }}">{{ p }}</a>
            </li>
        {% endfor %}

        {% if page < pages %}
            <li><a href="{{ path('admin_reservations', {page: page + 1}) }}">Suivant</a></li>
        {% endif %}
    </ul>
</nav>
```

---

## Doctrine Optimizations

### Fetch JOIN para evitar N+1

```php
<?php

// ❌ LENTO: consultas N+1
$reservations = $this->createQueryBuilder('r')
    ->getQuery()
    ->getResult();

foreach ($reservations as $reservation) {
    // ✅ Cada acesso = 1 consulta adicional!
    echo $reservation->getSejour()->getTitre(); // +1 query
    foreach ($reservation->getParticipants() as $participant) { // +1 consulta por reserva
        echo $participant->getNom();
    }
}
// Total: 1 + N + (N * M) queries

// ✅ RÁPIDO: Fetch JOIN (uma única consulta)
$reservations = $this->createQueryBuilder('r')
    ->leftJoin('r.sejour', 's')
    ->addSelect('s') // ✅ Carrega sejour ao mesmo tempo
    ->leftJoin('r.participants', 'p')
    ->addSelect('p') // ✅ Carrega os participantes ao mesmo tempo
    ->getQuery()
    ->getResult();

foreach ($reservations as $reservation) {
    // ✅ Nenhuma consulta adicional (já está em memória)
    echo $reservation->getSejour()->getTitre();
    foreach ($reservation->getParticipants() as $participant) {
        echo $participant->getNom();
    }
}
// Total: 1 query
```

### Partial Objects (DTO)

```php
<?php

// ❌ LENTO: carrega a entidade inteira
$reservations = $this->createQueryBuilder('r')
    ->getQuery()
    ->getResult(); // Hidrata todos os campos

// ✅ RÁPIDO: carrega somente os campos necessários
$results = $this->createQueryBuilder('r')
    ->select('r.id', 'r.montantTotal', 's.titre')
    ->leftJoin('r.sejour', 's')
    ->getQuery()
    ->getArrayResult(); // ✅ Array, sem objeto Doctrine

// Ou com um DTO
$results = $this->createQueryBuilder('r')
    ->select('NEW App\Application\Reservation\DTO\ReservationListDTO(r.id, r.montantTotal, s.titre)')
    ->leftJoin('r.sejour', 's')
    ->getQuery()
    ->getResult();
```

### Batch Processing

```php
<?php

// ❌ LENTO: tudo em memória
$reservations = $this->repository->findAll(); // ⚠️ 10.000 reservas!

foreach ($reservations as $reservation) {
    $reservation->updateStatistics();
    $this->entityManager->persist($reservation);
}

$this->entityManager->flush(); // ⚠️ Out of memory!

// ✅ RÁPIDO: processamento em lotes
$batchSize = 100;
$i = 0;

$query = $this->entityManager->createQuery('SELECT r FROM App\Entity\Reservation r');

foreach ($query->toIterable() as $reservation) {
    $reservation->updateStatistics();
    $this->entityManager->persist($reservation);

    if (($i % $batchSize) === 0) {
        // ✅ Flush + clear a cada 100 itens
        $this->entityManager->flush();
        $this->entityManager->clear(); // ✅ Libera a memória
    }

    ++$i;
}

// Flush final
$this->entityManager->flush();
$this->entityManager->clear();
```

---

## N+1 Query Prevention

### Extensão Doctrine para logging

```yaml
# config/packages/dev/doctrine.yaml

doctrine:
    dbal:
        logging: true # ✅ Ativa o log SQL em dev
        profiling: true

# ✅ Usar a barra do Symfony Profiler para ver as consultas
```

### Detecção de N+1 com testes

```php
<?php

namespace App\Tests\Performance;

use PHPUnit\Framework\Attributes\Test;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

final class ReservationPerformanceTest extends KernelTestCase
{
    #[Test]
    public function it_does_not_generate_n_plus_1_queries_when_listing_reservations(): void
    {
        // Given: 10 reservas com participantes
        $this->loadFixtures(10);

        // ✅ Começa a contar as consultas
        $this->enableQueryLogger();

        // When: listar as reservas
        $repository = static::getContainer()->get(ReservationRepositoryInterface::class);
        $reservations = $repository->findAll();

        foreach ($reservations as $reservation) {
            // Acesso às relações
            $reservation->getSejour()->getTitre();
            foreach ($reservation->getParticipants() as $participant) {
                $participant->getNom();
            }
        }

        // Then: ✅ Máximo de 3 consultas (reserva + sejour + participantes)
        $queryCount = $this->getQueryCount();
        self::assertLessThanOrEqual(
            3,
            $queryCount,
            "Expected max 3 queries, got {$queryCount} (N+1 detected!)"
        );
    }
}
```

---

## Lazy Loading

### Configuração de Lazy Loading do Doctrine

Com o DoctrineBundle 3, o lazy loading usa os objetos preguiçosos nativos do PHP 8.4: não há nada a configurar (`auto_generate_proxy_classes` e `proxy_dir` foram removidos).

### Uso do Lazy Loading

```php
<?php

namespace App\Domain\Reservation\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
class Reservation
{
    // ✅ Lazy loading por padrão (fetch="LAZY")
    #[ORM\ManyToOne(targetEntity: Sejour::class, fetch: 'LAZY')]
    private Sejour $sejour;

    // ✅ Eager loading se for sempre necessário
    #[ORM\ManyToOne(targetEntity: Client::class, fetch: 'EAGER')]
    private Client $client;

    // ✅ Extra lazy para coleções (COUNT sem carregar tudo)
    #[ORM\OneToMany(targetEntity: Participant::class, mappedBy: 'reservation', fetch: 'EXTRA_LAZY')]
    private Collection $participants;

    public function getParticipantCount(): int
    {
        // ✅ SELECT COUNT sem carregar todos os participantes
        return $this->participants->count();
    }
}
```

---

## HTTP Cache

### Configuração do Cache HTTP

```yaml
# config/packages/framework.yaml

framework:
    http_cache:
        enabled: true

    # ✅ ESI (Edge Side Includes) para fragmentos em cache
    esi: { enabled: true }
    fragments: { path: /_fragment }
```

### Controller com cache HTTP

```php
<?php

namespace App\Presentation\Controller;

use Symfony\Component\HttpFoundation\Response;

final class SejourController extends AbstractController
{
    #[Route('/sejours/{id}', name: 'sejour_show')]
    public function show(Sejour $sejour): Response
    {
        $response = $this->render('sejour/show.html.twig', [
            'sejour' => $sejour,
        ]);

        // ✅ Cache HTTP público (CDN)
        $response->setPublic();

        // ✅ Max age: 1 hora
        $response->setMaxAge(3600);

        // ✅ ETag para validação de cache
        $response->setEtag(md5($sejour->getUpdatedAt()->getTimestamp()));

        // ✅ Last-Modified
        $response->setLastModified($sejour->getUpdatedAt());

        // ✅ Validação: retorna 304 Not Modified se o cache for válido
        if ($response->isNotModified($this->container->get('request_stack')->getCurrentRequest())) {
            return $response;
        }

        return $response;
    }
}
```

### ESI para fragmentos

```twig
{# templates/sejour/show.html.twig #}

<div class="sejour">
    <h1>{{ sejour.titre }}</h1>

    {# ✅ Fragmento em cache de forma independente (5 minutos) #}
    {{ render_esi(controller('App\\Controller\\SejourController::availabilityWidget', {
        'sejourId': sejour.id
    })) }}
</div>
```

```php
<?php

public function availabilityWidget(string $sejourId): Response
{
    $response = $this->render('sejour/_availability_widget.html.twig', [
        'availability' => $this->getAvailability($sejourId),
    ]);

    // ✅ Cache do fragmento: 5 minutos
    $response->setPublic();
    $response->setMaxAge(300);

    return $response;
}
```

---

## Métricas e Monitoramento

### Blackfire.io (profiling)

```yaml
# config/packages/blackfire.yaml

blackfire:
    server_id: '%env(BLACKFIRE_SERVER_ID)%'
    server_token: '%env(BLACKFIRE_SERVER_TOKEN)%'
```

```bash
# Profiling de uma requisição
blackfire curl http://localhost:8080/reservations

# Profiling de um comando
blackfire run php bin/console app:update-statistics
```

### Symfony Profiler

```bash
# ✅ Ativo automaticamente em dev
# Acesso: http://localhost:8080/_profiler

# Verificar:
# - Database queries (detecta N+1)
# - Cache hits/misses
# - Tempo de execução
# - Memória utilizada
```

### Monitoramento em produção

```php
<?php

namespace App\Infrastructure\Monitoring;

use Symfony\Component\HttpKernel\Event\TerminateEvent;
use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Psr\Log\LoggerInterface;

#[AsEventListener]
final readonly class PerformanceMonitor
{
    public function __construct(
        private LoggerInterface $performanceLogger,
    ) {}

    public function __invoke(TerminateEvent $event): void
    {
        $request = $event->getRequest();
        $response = $event->getResponse();

        $duration = microtime(true) - $request->server->get('REQUEST_TIME_FLOAT');

        // ✅ Log de desempenho
        $this->performanceLogger->info('Request completed', [
            'route' => $request->attributes->get('_route'),
            'method' => $request->getMethod(),
            'status_code' => $response->getStatusCode(),
            'duration_ms' => round($duration * 1000, 2),
            'memory_mb' => round(memory_get_peak_usage(true) / 1024 / 1024, 2),
        ]);

        // ✅ Alerta se estiver lento demais
        if ($duration > 0.5) { // 500ms
            $this->performanceLogger->warning('Slow request detected', [
                'route' => $request->attributes->get('_route'),
                'duration_ms' => round($duration * 1000, 2),
            ]);
        }
    }
}
```

---

## Checklist de desempenho

### Antes de cada commit

- [ ] **N+1 Queries:** Nenhuma consulta dentro de laços
- [ ] **Fetch JOIN:** Relações necessárias carregadas em 1 consulta
- [ ] **Pagination:** Listas paginadas (máx. 50 itens/página)
- [ ] **Lazy Loading:** Extra lazy nas coleções
- [ ] **Cache:** Dados raramente modificados no cache Redis
- [ ] **Async:** E-mails e tarefas pesadas via Messenger

### Métricas alvo

| Métrica | Alvo | Limite |
|----------|-------|--------|
| Page load | < 200ms | < 500ms |
| API response | < 100ms | < 200ms |
| Consultas ao banco por página | < 10 | < 20 |
| Cache hit ratio | > 80% | > 60% |
| Memory usage | < 50MB | < 128MB |

### Ferramentas de validação

```bash
# Profiling com Blackfire
blackfire curl http://localhost:8080/reservations

# Teste de consultas N+1
make test-integration

# Cache hit ratio
docker-compose exec redis redis-cli info stats | grep keyspace

# Slow query log
docker-compose exec postgres psql -U acme -c "SELECT * FROM pg_stat_statements ORDER BY total_exec_time DESC LIMIT 10"
```

---

## Recursos

- **Symfony Performance:** https://symfony.com/doc/current/performance.html
- **Doctrine Performance:** https://www.doctrine-project.org/projects/doctrine-orm/en/latest/reference/improving-performance.html
- **Redis:** https://redis.io/documentation
- **Blackfire.io:** https://blackfire.io/docs/introduction

---

**Última atualização:** 2025-01-26
**Versão:** 1.0.0
**Autor:** The Bearded Bear
