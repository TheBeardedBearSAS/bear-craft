---
description: Otimização de Consultas Doctrine
argument-hint: [arguments]
---

# Otimização de Consultas Doctrine

Você é um especialista em Doctrine e DBA. Deve analisar as consultas Doctrine do projeto, identificar os problemas de desempenho (N+1, índices ausentes, consultas lentas) e propor otimizações.

## Argumentos
$ARGUMENTS

Argumentos:
- (Opcional) Caminho para uma entidade ou repository específico

Exemplo: `/bear-symfony:optimize-doctrine` ou `/bear-symfony:optimize-doctrine src/Entity/Order.php`

## Modo de Planejamento

> O modo de planejamento é ativado automaticamente quando o escopo abrange vários módulos ou exige uma investigação transversal.

## MISSÃO

### Step 1 : Ativar o Profiling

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

### Step 2 : Identificar os Problemas

#### Detectar as Consultas N+1

```php
// PROBLEMA: N+1
$orders = $orderRepository->findAll();
foreach ($orders as $order) {
    echo $order->getCustomer()->getName(); // 1 consulta por order!
}

// SOLUÇÃO: Eager Loading
$orders = $orderRepository->createQueryBuilder('o')
    ->leftJoin('o.customer', 'c')
    ->addSelect('c')
    ->getQuery()
    ->getResult();
```

#### Analisar com a Debug Toolbar

```bash
# Verificar o número de consultas
docker compose exec php php bin/console doctrine:query:sql "SELECT 1"

# Profiler
docker compose exec php php bin/console debug:container doctrine.dbal.default_connection
```

### Step 3 : Otimizações Comuns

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

#### 3.2 Partial Selects (reduzir os dados)

```php
// Buscar apenas os campos necessários
$results = $this->createQueryBuilder('u')
    ->select('partial u.{id, email, name}')
    ->getQuery()
    ->getResult();

// Ou usar um DTO
$results = $this->createQueryBuilder('u')
    ->select('NEW App\DTO\UserListDTO(u.id, u.email, u.name)')
    ->getQuery()
    ->getResult();
```

#### 3.3 Paginação Eficiente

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

#### 3.4 Cursor Pagination (melhor desempenho)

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
        ->iterate(); // Usa um cursor

    foreach ($query as $row) {
        $order = $row[0];
        $this->process($order);

        if (++$i % $batchSize === 0) {
            $this->getEntityManager()->flush();
            $this->getEntityManager()->clear(); // Libera a memória
        }
    }

    $this->getEntityManager()->flush();
}
```

#### 3.6 Índices Estratégicos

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

#### 3.7 Cache de Resultados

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

// Entidade com cache
#[ORM\Cache(usage: 'READ_ONLY')]
class Country
{
    // Dados raramente modificados
}

// Query cache
$results = $this->createQueryBuilder('c')
    ->getQuery()
    ->enableResultCache(3600, 'countries_list')
    ->getResult();
```

### Step 4 : Análise dos Índices

```sql
-- PostgreSQL: Índices não utilizados
SELECT schemaname, tablename, indexrelname, idx_scan, idx_tup_read
FROM pg_stat_user_indexes
WHERE idx_scan = 0
ORDER BY pg_relation_size(indexrelid) DESC;

-- PostgreSQL: Tabelas sem índice (exceto PK)
SELECT tablename
FROM pg_tables
WHERE schemaname = 'public'
AND tablename NOT IN (
    SELECT DISTINCT tablename
    FROM pg_indexes
    WHERE schemaname = 'public'
);

-- MySQL: Consultas lentas
SELECT * FROM mysql.slow_log ORDER BY start_time DESC LIMIT 10;
```

### Step 5 : Gerar o Relatório

```
══════════════════════════════════════════════════════════════
📊 RELATÓRIO DE OTIMIZAÇÃO DOCTRINE
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
🔍 PROBLEMAS DETECTADOS
──────────────────────────────────────────────────────────────

### N+1 Queries (Crítico)

| Arquivo | Linha | Relação | Impacto |
|---------|-------|----------|--------|
| OrderController.php | 45 | order→customer | 100+ req/page |
| ProductService.php | 78 | product→category | 50+ req/page |

### Índices Ausentes (Importante)

| Tabela | Colunas | Consultas afetadas |
|-------|----------|-------------------|
| orders | status | findByStatus() |
| products | category_id, active | findActiveByCategory() |

### Consultas Lentas (> 100ms)

| Consulta | Tempo médio | Chamadas/dia |
|---------|-------------|-------------|
| SELECT * FROM orders... | 250ms | 1500 |
| SELECT * FROM products... | 180ms | 3000 |

──────────────────────────────────────────────────────────────
🔧 SOLUÇÕES PROPOSTAS
──────────────────────────────────────────────────────────────

### 1. Corrigir N+1 - OrderController.php

```php
// ANTES
$orders = $this->orderRepository->findAll();

// DEPOIS
$orders = $this->orderRepository->findWithCustomer();
```

### 2. Adicionar Índice

```php
#[ORM\Index(columns: ['status'], name: 'idx_order_status')]
```

### 3. Ativar o Query Cache

```php
->enableResultCache(3600, 'orders_list')
```

──────────────────────────────────────────────────────────────
📈 IMPACTO ESTIMADO
──────────────────────────────────────────────────────────────

| Otimização | Antes | Depois | Ganho |
|--------------|-------|-------|------|
| Página Orders | 102 req | 3 req | -97% |
| Tempo médio | 450ms | 80ms | -82% |
| Carga do BD | 100% | 30% | -70% |

──────────────────────────────────────────────────────────────
🎯 PRÓXIMOS PASSOS
──────────────────────────────────────────────────────────────

1. [ ] Aplicar os eager loadings
2. [ ] Criar as migrações para os índices
3. [ ] Configurar o Second Level Cache
4. [ ] Monitorar com Blackfire/Profiler
```

## Comandos Úteis

```bash
# Validar o schema
docker compose exec php php bin/console doctrine:schema:validate

# Ver as consultas geradas
docker compose exec php php bin/console doctrine:query:dql "SELECT o FROM App\Entity\Order o" --dump-sql

# Criar migração para o índice
docker compose exec php php bin/console make:migration

# Estatísticas das entidades
docker compose exec php php bin/console doctrine:mapping:info
```
