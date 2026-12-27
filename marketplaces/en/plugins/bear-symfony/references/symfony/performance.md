# Performance & Optimization

## Overview

Performance optimization is **MANDATORY** to guarantee a smooth user experience.

**Goals:**
- ✅ Response time < 200ms (pages)
- ✅ Response time < 100ms (API)
- ✅ Redis cache for frequent queries
- ✅ Symfony Messenger for asynchronous tasks
- ✅ Systematic pagination
- ✅ Doctrine lazy loading
- ✅ N+1 query prevention

> **References:**
> - `01-symfony-best-practices.md` - Symfony cache
> - `06-docker-hadolint.md` - Optimized Docker
> - `07-testing-tdd-bdd.md` - Performance tests

---

## Table of Contents

1. [Redis Cache](#redis-cache)
2. [Symfony Messenger - Async](#symfony-messenger---async)
3. [Pagination](#pagination)
4. [Doctrine Optimizations](#doctrine-optimizations)
5. [N+1 Query Prevention](#n1-query-prevention)
6. [Lazy Loading](#lazy-loading)
7. [HTTP Cache](#http-cache)
8. [Metrics and Monitoring](#metrics-and-monitoring)

---

## Redis Cache

### Redis Configuration

```yaml
# config/packages/cache.yaml

framework:
    cache:
        app: cache.adapter.redis
        default_redis_provider: '%env(REDIS_URL)%'

        pools:
            # ✅ Trip cache (rarely modified data)
            cache.sejours:
                adapter: cache.adapter.redis
                default_lifetime: 3600 # 1 hour
                tags: true

            # ✅ Statistics cache (recalculated regularly)
            cache.statistics:
                adapter: cache.adapter.redis
                default_lifetime: 300 # 5 minutes
                tags: true

            # ✅ External API cache (avoid rate limiting)
            cache.external_api:
                adapter: cache.adapter.redis
                default_lifetime: 7200 # 2 hours
```

```bash
# .env
REDIS_URL=redis://redis:6379/0
```

### Cache Usage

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
        // ✅ Cache by ID
        return $this->sejoursCache->get(
            'sejour_' . $id->getValue(),
            function (ItemInterface $item) use ($id): Sejour {
                // ✅ TTL: 1 hour
                $item->expiresAfter(3600);

                // ✅ Tags for targeted invalidation
                $item->tag(['sejours', 'sejour_' . $id->getValue()]);

                // ✅ Computed only on cache miss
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
                $item->expiresAfter(300); // 5 minutes (changing data)
                $item->tag(['sejours', 'sejours_available']);

                return $this->decorated->findAvailable($dateDebut);
            }
        );
    }

    public function save(Sejour $sejour): void
    {
        $this->decorated->save($sejour);

        // ✅ Invalidate the cache after modification
        $this->sejoursCache->invalidateTags([
            'sejours',
            'sejour_' . $sejour->getId()->getValue(),
        ]);
    }
}
```

### Cache Warming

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
        // ✅ Preload active trips into the cache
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

### Messenger Configuration

```yaml
# config/packages/messenger.yaml

framework:
    messenger:
        failure_transport: failed

        transports:
            # ✅ Async transport for emails
            async_emails:
                dsn: '%env(MESSENGER_TRANSPORT_DSN)%'
                options:
                    queue_name: emails
                retry_strategy:
                    max_retries: 3
                    delay: 1000 # 1 second
                    multiplier: 2 # Exponential backoff
                    max_delay: 10000 # Max 10 seconds

            # ✅ Async transport for statistics
            async_statistics:
                dsn: '%env(MESSENGER_TRANSPORT_DSN)%'
                options:
                    queue_name: statistics
                retry_strategy:
                    max_retries: 5

            # ✅ Failed messages (for manual retry)
            failed: 'doctrine://default?queue_name=failed'

        routing:
            # ✅ Asynchronous emails
            'App\Infrastructure\Notification\Message\SendReservationConfirmationEmail': async_emails

            # ✅ Asynchronous statistics
            'App\Application\Statistics\Message\UpdateMonthlyStatistics': async_statistics

            # ✅ Domain events synchronous by default
            'App\Domain\*\Event\*': sync
```

```bash
# .env
MESSENGER_TRANSPORT_DSN=redis://redis:6379/messages
```

### Asynchronous Message for Emails

```php
<?php

namespace App\Infrastructure\Notification\Message;

use App\Domain\Reservation\ValueObject\ReservationId;

// ✅ Simple message (DTO)
final readonly class SendReservationConfirmationEmail
{
    public function __construct(
        public ReservationId $reservationId,
    ) {}
}
```

### Asynchronous Handler

```php
<?php

namespace App\Infrastructure\Notification\MessageHandler;

use Symfony\Component\Messenger\Attribute\AsMessageHandler;

// ✅ Handler processed asynchronously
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

        // ✅ Send the email (processed in the background)
        $email = (new Email())
            ->to((string) $reservation->getClientEmail())
            ->subject('Booking confirmation')
            ->htmlTemplate('emails/confirmation_client.html.twig')
            ->context(['reservation' => $reservation]);

        $this->mailer->send($email);
    }
}
```

### Dispatching the Message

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
        // 1. Create the booking
        $reservation = Reservation::create(/* ... */);
        $this->repository->save($reservation);

        // 2. ✅ Dispatch the asynchronous message (non-blocking)
        $this->messageBus->dispatch(
            new SendReservationConfirmationEmail($reservation->getId())
        );

        // 3. Immediate return (email sent in the background)
        return $reservation->getId();
    }
}
```

### Messenger Worker

```bash
# Consume messages (in the background)
make console CMD="messenger:consume async_emails async_statistics -vv"

# ✅ Production: Supervisord
# /etc/supervisor/conf.d/messenger-worker.conf
[program:messenger-consume]
command=php /app/bin/console messenger:consume async_emails async_statistics --time-limit=3600
numprocs=2
autostart=true
autorestart=true
```

---

## Pagination

### Doctrine Pagination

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

        // ✅ Doctrine Paginator (handles the COUNT automatically)
        return new Paginator($query, fetchJoinCollection: true);
    }
}
```

### Controller with Pagination

```php
<?php

namespace App\Presentation\Controller\Admin;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;

final class ReservationController extends AbstractController
{
    #[Route('/admin/reservations', name: 'admin_reservations')]
    public function list(Request $request, ReservationRepositoryInterface $repository): Response
    {
        // ✅ Page from the query string (?page=2)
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

### Pagination Template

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
            <li><a href="{{ path('admin_reservations', {page: page - 1}) }}">Previous</a></li>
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

### Fetch JOIN to Avoid N+1

```php
<?php

// ❌ SLOW: N+1 queries
$reservations = $this->createQueryBuilder('r')
    ->getQuery()
    ->getResult();

foreach ($reservations as $reservation) {
    // ✅ Each access = 1 extra query!
    echo $reservation->getSejour()->getTitre(); // +1 query
    foreach ($reservation->getParticipants() as $participant) { // +1 query per booking
        echo $participant->getNom();
    }
}
// Total: 1 + N + (N * M) queries

// ✅ FAST: Fetch JOIN (a single query)
$reservations = $this->createQueryBuilder('r')
    ->leftJoin('r.sejour', 's')
    ->addSelect('s') // ✅ Loads sejour at the same time
    ->leftJoin('r.participants', 'p')
    ->addSelect('p') // ✅ Loads participants at the same time
    ->getQuery()
    ->getResult();

foreach ($reservations as $reservation) {
    // ✅ No extra query (already in memory)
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

// ❌ SLOW: Loads the whole entity
$reservations = $this->createQueryBuilder('r')
    ->getQuery()
    ->getResult(); // Hydrates every field

// ✅ FAST: Loads only the required fields
$results = $this->createQueryBuilder('r')
    ->select('r.id', 'r.montantTotal', 's.titre')
    ->leftJoin('r.sejour', 's')
    ->getQuery()
    ->getArrayResult(); // ✅ Array, no Doctrine object

// Or with a DTO
$results = $this->createQueryBuilder('r')
    ->select('NEW App\Application\Reservation\DTO\ReservationListDTO(r.id, r.montantTotal, s.titre)')
    ->leftJoin('r.sejour', 's')
    ->getQuery()
    ->getResult();
```

### Batch Processing

```php
<?php

// ❌ SLOW: Everything in memory
$reservations = $this->repository->findAll(); // ⚠️ 10,000 bookings!

foreach ($reservations as $reservation) {
    $reservation->updateStatistics();
    $this->entityManager->persist($reservation);
}

$this->entityManager->flush(); // ⚠️ Out of memory!

// ✅ FAST: Batch processing
$batchSize = 100;
$i = 0;

$query = $this->entityManager->createQuery('SELECT r FROM App\Entity\Reservation r');

foreach ($query->toIterable() as $reservation) {
    $reservation->updateStatistics();
    $this->entityManager->persist($reservation);

    if (($i % $batchSize) === 0) {
        // ✅ Flush + clear every 100 items
        $this->entityManager->flush();
        $this->entityManager->clear(); // ✅ Frees the memory
    }

    ++$i;
}

// Final flush
$this->entityManager->flush();
$this->entityManager->clear();
```

---

## N+1 Query Prevention

### Doctrine Extension for Logging

```yaml
# config/packages/dev/doctrine.yaml

doctrine:
    dbal:
        logging: true # ✅ Enables SQL logging in dev
        profiling: true

# ✅ Use the Symfony Profiler toolbar to inspect queries
```

### Detecting N+1 with Tests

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
        // Given: 10 bookings with participants
        $this->loadFixtures(10);

        // ✅ Start counting queries
        $this->enableQueryLogger();

        // When: List the bookings
        $repository = static::getContainer()->get(ReservationRepositoryInterface::class);
        $reservations = $repository->findAll();

        foreach ($reservations as $reservation) {
            // Access the relations
            $reservation->getSejour()->getTitre();
            foreach ($reservation->getParticipants() as $participant) {
                $participant->getNom();
            }
        }

        // Then: ✅ Maximum 3 queries (reservation + sejour + participants)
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

### Doctrine Lazy Loading Configuration

With DoctrineBundle 3, lazy loading relies on PHP 8.4 native lazy objects: nothing to configure (`auto_generate_proxy_classes` and `proxy_dir` were removed).

### Using Lazy Loading

```php
<?php

namespace App\Domain\Reservation\Entity;

use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
class Reservation
{
    // ✅ Lazy loading by default (fetch="LAZY")
    #[ORM\ManyToOne(targetEntity: Sejour::class, fetch: 'LAZY')]
    private Sejour $sejour;

    // ✅ Eager loading if always required
    #[ORM\ManyToOne(targetEntity: Client::class, fetch: 'EAGER')]
    private Client $client;

    // ✅ Extra lazy for collections (COUNT without loading everything)
    #[ORM\OneToMany(targetEntity: Participant::class, mappedBy: 'reservation', fetch: 'EXTRA_LAZY')]
    private Collection $participants;

    public function getParticipantCount(): int
    {
        // ✅ SELECT COUNT without loading all participants
        return $this->participants->count();
    }
}
```

---

## HTTP Cache

### HTTP Cache Configuration

```yaml
# config/packages/framework.yaml

framework:
    http_cache:
        enabled: true

    # ✅ ESI (Edge Side Includes) for cached fragments
    esi: { enabled: true }
    fragments: { path: /_fragment }
```

### Controller with HTTP Cache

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

        // ✅ Public HTTP cache (CDN)
        $response->setPublic();

        // ✅ Max age: 1 hour
        $response->setMaxAge(3600);

        // ✅ ETag for cache validation
        $response->setEtag(md5($sejour->getUpdatedAt()->getTimestamp()));

        // ✅ Last-Modified
        $response->setLastModified($sejour->getUpdatedAt());

        // ✅ Validation: returns 304 Not Modified if the cache is valid
        if ($response->isNotModified($this->container->get('request_stack')->getCurrentRequest())) {
            return $response;
        }

        return $response;
    }
}
```

### ESI for Fragments

```twig
{# templates/sejour/show.html.twig #}

<div class="sejour">
    <h1>{{ sejour.titre }}</h1>

    {# ✅ Fragment cached independently (5 minutes) #}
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

    // ✅ Fragment cache: 5 minutes
    $response->setPublic();
    $response->setMaxAge(300);

    return $response;
}
```

---

## Metrics and Monitoring

### Blackfire.io (profiling)

```yaml
# config/packages/blackfire.yaml

blackfire:
    server_id: '%env(BLACKFIRE_SERVER_ID)%'
    server_token: '%env(BLACKFIRE_SERVER_TOKEN)%'
```

```bash
# Profiling a request
blackfire curl http://localhost:8080/reservations

# Profiling a command
blackfire run php bin/console app:update-statistics
```

### Symfony Profiler

```bash
# ✅ Automatically active in dev
# Access: http://localhost:8080/_profiler

# Check:
# - Database queries (detects N+1)
# - Cache hits/misses
# - Execution time
# - Memory used
```

### Production Monitoring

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

        // ✅ Performance logging
        $this->performanceLogger->info('Request completed', [
            'route' => $request->attributes->get('_route'),
            'method' => $request->getMethod(),
            'status_code' => $response->getStatusCode(),
            'duration_ms' => round($duration * 1000, 2),
            'memory_mb' => round(memory_get_peak_usage(true) / 1024 / 1024, 2),
        ]);

        // ✅ Alert if too slow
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

## Performance Checklist

### Before Every Commit

- [ ] **N+1 Queries:** No queries inside loops
- [ ] **Fetch JOIN:** Required relations loaded in 1 query
- [ ] **Pagination:** Paginated lists (max 50 items/page)
- [ ] **Lazy Loading:** Extra lazy on collections
- [ ] **Cache:** Rarely modified data cached in Redis
- [ ] **Async:** Emails and heavy tasks through Messenger

### Target Metrics

| Metric | Target | Limit |
|----------|-------|--------|
| Page load | < 200ms | < 500ms |
| API response | < 100ms | < 200ms |
| Database queries per page | < 10 | < 20 |
| Cache hit ratio | > 80% | > 60% |
| Memory usage | < 50MB | < 128MB |

### Validation Tools

```bash
# Blackfire profiling
blackfire curl http://localhost:8080/reservations

# N+1 query test
make test-integration

# Cache hit ratio
docker-compose exec redis redis-cli info stats | grep keyspace

# Slow query log
docker-compose exec postgres psql -U acme -c "SELECT * FROM pg_stat_statements ORDER BY total_exec_time DESC LIMIT 10"
```

---

## Resources

- **Symfony Performance:** https://symfony.com/doc/current/performance.html
- **Doctrine Performance:** https://www.doctrine-project.org/projects/doctrine-orm/en/latest/reference/improving-performance.html
- **Redis:** https://redis.io/documentation
- **Blackfire.io:** https://blackfire.io/docs/introduction

---

**Last updated:** 2025-01-26
**Version:** 1.0.0
**Author:** The Bearded Bear
