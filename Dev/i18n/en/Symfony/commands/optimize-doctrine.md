---
description: Doctrine Query Optimization
argument-hint: [arguments]
---

# Doctrine Query Optimization

You are a Doctrine expert and DBA. You must analyze the project's Doctrine queries, identify performance problems (N+1, missing indexes, slow queries) and propose optimizations.

## Arguments
$ARGUMENTS

Arguments:
- (Optional) Path to a specific entity or repository

Example: `/bear-symfony:optimize-doctrine` or `/bear-symfony:optimize-doctrine src/Entity/Order.php`

## Plan Mode

> Plan mode is activated automatically when the scope spans multiple modules or requires cross-cutting investigation.

## MISSION

### Step 1 : Enable Profiling

```yaml
# config/packages/dev/doctrine.yaml
doctrine:
    dbal:
        profiling_collect_backtrace: true

when@dev:
    doctrine:
        dbal:
            logging: true
```

### Step 2 : Identify the Problems

#### Detect N+1 Queries

```php
// PROBLEM: N+1
$orders = $orderRepository->findAll();
foreach ($orders as $order) {
    echo $order->getCustomer()->getName(); // 1 query per order!
}

// SOLUTION: Eager Loading
$orders = $orderRepository->createQueryBuilder('o')
    ->leftJoin('o.customer', 'c')
    ->addSelect('c')
    ->getQuery()
    ->getResult();
```

#### Analyze with the Debug Toolbar

```bash
# Check the number of queries
docker compose exec php php bin/console doctrine:query:sql "SELECT 1"

# Profiler
docker compose exec php php bin/console debug:container doctrine.dbal.default_connection
```

### Step 3 : Common Optimizations

#### 3.1 Lazy Loading → Eager Loading

```php
// Repository
class OrderRepository extends ServiceEntityRepository
{
    public function findWithRelations(): array
    {
        return $this->createQueryBuilder('o')
            ->leftJoin('o.customer', 'c')->addSelect('c')
            ->leftJoin('o.items', 'i')->addSelect('i')
            ->leftJoin('i.product', 'p')->addSelect('p')
            ->orderBy('o.createdAt', 'DESC')
            ->getQuery()
            ->getResult();
    }
}
```

#### 3.2 Partial Selects (reduce data)

```php
// Fetch only the required fields
$results = $this->createQueryBuilder('u')
    ->select('partial u.{id, email, name}')
    ->getQuery()
    ->getResult();

// Or use a DTO
$results = $this->createQueryBuilder('u')
    ->select('NEW App\DTO\UserListDTO(u.id, u.email, u.name)')
    ->getQuery()
    ->getResult();
```

#### 3.3 Efficient Pagination

```php
use Doctrine\ORM\Tools\Pagination\Paginator;

public function findPaginated(int $page, int $limit = 20): Paginator
{
    $query = $this->createQueryBuilder('o')
        ->leftJoin('o.customer', 'c')->addSelect('c')
        ->orderBy('o.createdAt', 'DESC')
        ->setFirstResult(($page - 1) * $limit)
        ->setMaxResults($limit)
        ->getQuery();

    return new Paginator($query, fetchJoinCollection: true);
}
```

#### 3.4 Cursor Pagination (better performance)

```php
public function findAfterCursor(?string $cursor, int $limit = 20): array
{
    $qb = $this->createQueryBuilder('o')
        ->orderBy('o.id', 'ASC')
        ->setMaxResults($limit + 1);

    if ($cursor) {
        $qb->where('o.id > :cursor')
           ->setParameter('cursor', $cursor);
    }

    $results = $qb->getQuery()->getResult();

    $hasMore = count($results) > $limit;
    if ($hasMore) {
        array_pop($results);
    }

    return [
        'items' => $results,
        'nextCursor' => $hasMore ? end($results)->getId() : null,
    ];
}
```

#### 3.5 Batch Processing

```php
public function processLargeDataset(): void
{
    $batchSize = 100;
    $i = 0;

    $query = $this->createQueryBuilder('o')
        ->getQuery()
        ->iterate(); // Uses a cursor

    foreach ($query as $row) {
        $order = $row[0];
        $this->process($order);

        if (++$i % $batchSize === 0) {
            $this->getEntityManager()->flush();
            $this->getEntityManager()->clear(); // Frees memory
        }
    }

    $this->getEntityManager()->flush();
}
```

#### 3.6 Strategic Indexes

```php
#[ORM\Entity]
#[ORM\Table(name: 'orders')]
#[ORM\Index(columns: ['status'], name: 'idx_order_status')]
#[ORM\Index(columns: ['customer_id', 'created_at'], name: 'idx_order_customer_date')]
#[ORM\Index(columns: ['created_at'], name: 'idx_order_created')]
class Order
{
    // ...
}
```

#### 3.7 Result Caching

```php
// Second Level Cache (config)
doctrine:
    orm:
        second_level_cache:
            enabled: true
            region_cache_driver:
                type: pool
                pool: cache.doctrine.orm.second_level

framework:
    cache:
        pools:
            cache.doctrine.orm.second_level:
                adapter: cache.app

// Entity with cache
#[ORM\Cache(usage: 'READ_ONLY')]
class Country
{
    // Rarely modified data
}

// Query cache
$results = $this->createQueryBuilder('c')
    ->getQuery()
    ->enableResultCache(3600, 'countries_list')
    ->getResult();
```

### Step 4 : Index Analysis

```sql
-- PostgreSQL: Unused indexes
SELECT schemaname, tablename, indexrelname, idx_scan, idx_tup_read
FROM pg_stat_user_indexes
WHERE idx_scan = 0
ORDER BY pg_relation_size(indexrelid) DESC;

-- PostgreSQL: Tables without indexes (excluding PK)
SELECT tablename
FROM pg_tables
WHERE schemaname = 'public'
AND tablename NOT IN (
    SELECT DISTINCT tablename
    FROM pg_indexes
    WHERE schemaname = 'public'
);

-- MySQL: Slow queries
SELECT * FROM mysql.slow_log ORDER BY start_time DESC LIMIT 10;
```

### Step 5 : Generate the Report

```
══════════════════════════════════════════════════════════════
📊 DOCTRINE OPTIMIZATION REPORT
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
🔍 ISSUES DETECTED
──────────────────────────────────────────────────────────────

### N+1 Queries (Critical)

| File | Line | Relation | Impact |
|---------|-------|----------|--------|
| OrderController.php | 45 | order→customer | 100+ req/page |
| ProductService.php | 78 | product→category | 50+ req/page |

### Missing Indexes (Important)

| Table | Columns | Affected queries |
|-------|----------|-------------------|
| orders | status | findByStatus() |
| products | category_id, active | findActiveByCategory() |

### Slow Queries (> 100ms)

| Query | Average time | Calls/day |
|---------|-------------|-------------|
| SELECT * FROM orders... | 250ms | 1500 |
| SELECT * FROM products... | 180ms | 3000 |

──────────────────────────────────────────────────────────────
🔧 PROPOSED SOLUTIONS
──────────────────────────────────────────────────────────────

### 1. Fix N+1 - OrderController.php

```php
// BEFORE
$orders = $this->orderRepository->findAll();

// AFTER
$orders = $this->orderRepository->findWithCustomer();
```

### 2. Add Index

```php
#[ORM\Index(columns: ['status'], name: 'idx_order_status')]
```

### 3. Enable the Query Cache

```php
->enableResultCache(3600, 'orders_list')
```

──────────────────────────────────────────────────────────────
📈 ESTIMATED IMPACT
──────────────────────────────────────────────────────────────

| Optimization | Before | After | Gain |
|--------------|-------|-------|------|
| Orders page | 102 req | 3 req | -97% |
| Average time | 450ms | 80ms | -82% |
| DB load | 100% | 30% | -70% |

──────────────────────────────────────────────────────────────
🎯 NEXT STEPS
──────────────────────────────────────────────────────────────

1. [ ] Apply the eager loadings
2. [ ] Create the migrations for the indexes
3. [ ] Configure the Second Level Cache
4. [ ] Monitor with Blackfire/Profiler
```

## Useful Commands

```bash
# Validate the schema
docker compose exec php php bin/console doctrine:schema:validate

# View the generated queries
docker compose exec php php bin/console doctrine:query:dql "SELECT o FROM App\Entity\Order o" --dump-sql

# Create a migration for the index
docker compose exec php php bin/console make:migration

# Entity stats
docker compose exec php php bin/console doctrine:mapping:info
```
