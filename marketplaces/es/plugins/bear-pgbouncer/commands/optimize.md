---
description: Optimize PgBouncer pool performance and connection utilization
argument-hint: [target]
---

# PgBouncer Optimize

Eres un especialista en optimización de PgBouncer. Debes analizar las métricas de utilización del pool y proporcionar recomendaciones accionables para ajuste de rendimiento, optimización de timeouts y evaluación de migración a transaction mode.

## Arguments
$ARGUMENTS

Arguments:
- (Optional) Target: pool-sizing, timeouts, txn-mode-migration, full (default: full)

Example: `/bear-pgbouncer:optimize target:pool-sizing`

## Plan Mode

> **Se recomienda plan mode.** Claude analiza las métricas actuales del pool antes de proponer optimizaciones.

## MISIÓN

### Paso 1: Recolectar Métricas

```
══════════════════════════════════════════════════════════════
OPTIMIZACIÓN PGBOUNCER
══════════════════════════════════════════════════════════════

Objetivo: {pool-sizing/timeouts/txn-mode-migration/full}

──────────────────────────────────────────────────────────────
PERFIL ACTUAL DEL POOL
──────────────────────────────────────────────────────────────

| Base de datos | Pool Mode | Pool Size | cl_active | cl_waiting | sv_active | sv_idle | Utilización |
|---------------|-----------|-----------|-----------|------------|-----------|---------|-------------|
| {db} | {mode} | {size} | {n} | {n} | {n} | {n} | {%} |
```

Recolectar métricas via comandos SHOW:
```sql
SHOW POOLS;
SHOW STATS;
SHOW CONFIG;
SHOW LISTS;
```

### Paso 2: Análisis de Utilización de Pool

```
──────────────────────────────────────────────────────────────
UTILIZACIÓN DE POOL
──────────────────────────────────────────────────────────────

| Base de datos | Tamaño Actual | Pico sv_active | Utilización Promedio | Recomendación | Acción |
|---------------|--------------|----------------|----------------------|---------------|--------|
| {db} | {size} | {peak} | {%} | {nuevo tamaño} | {aumentar/disminuir/mantener} |

──────────────────────────────────────────────────────────────
RECOMENDACIONES DE DIMENSIONAMIENTO
──────────────────────────────────────────────────────────────

| Parámetro | Actual | Recomendado | Impacto |
|-----------|--------|-------------|---------|
| default_pool_size | {actual} | {nuevo} | {descripcion} |
| min_pool_size | {actual} | {nuevo} | {descripcion} |
| reserve_pool_size | {actual} | {nuevo} | {descripcion} |
| max_client_conn | {actual} | {nuevo} | {descripcion} |
| max_db_connections | {actual} | {nuevo} | {descripcion} |
```

### Paso 3: Ajuste de Timeouts

```
──────────────────────────────────────────────────────────────
ANÁLISIS DE TIMEOUTS
──────────────────────────────────────────────────────────────

| Timeout | Actual | Recomendado | Justificación |
|---------|--------|-------------|---------------|
| server_lifetime | {actual} | {nuevo} | {razon} |
| server_idle_timeout | {actual} | {nuevo} | {razon} |
| client_idle_timeout | {actual} | {nuevo} | {razon} |
| query_wait_timeout | {actual} | {nuevo} | {razon} |
| client_login_timeout | {actual} | {nuevo} | {razon} |
| server_connect_timeout | {actual} | {nuevo} | {razon} |
| reserve_pool_timeout | {actual} | {nuevo} | {razon} |
```

### Paso 4: Evaluación de Migración a Transaction Mode

```
──────────────────────────────────────────────────────────────
MIGRACIÓN A TRANSACTION MODE
──────────────────────────────────────────────────────────────

Modo actual: {session/transaction}

| Verificación de Compatibilidad | Estado | Detalles |
|-------------------------------|--------|----------|
| Prepared statements | {compatible/necesita-correccion} | {detalles} |
| Comandos SET | {compatible/necesita-correccion} | {detalles} |
| LISTEN/NOTIFY | {compatible/incompatible} | {detalles} |
| Temp tables | {compatible/incompatible} | {detalles} |
| Advisory locks | {compatible/necesita-session} | {detalles} |

Migración posible: {si/no/parcial}
Ganancia estimada de multiplexion: {x}x reducción de conexiones
Estado de sesión utilizado: {ninguno / sí -> server_reset_query no se ejecuta en modo transaction}
```

### Paso 5: Estadísticas de Rendimiento

```
──────────────────────────────────────────────────────────────
MÉTRICAS DE RENDIMIENTO
──────────────────────────────────────────────────────────────

| Métrica | Actual | Objetivo | Estado |
|---------|--------|----------|--------|
| avg_wait_time | {ms} | < 100ms | {ok/alto} |
| avg_xact_time | {ms} | < 500ms | {ok/alto} |
| avg_query_time | {ms} | < 100ms | {ok/alto} |
| xact/s throughput | {n} | {objetivo} | {ok/bajo} |
| Ratio de reutilización de conexiones | {x}:1 | > 10:1 | {ok/bajo} |
```

### Paso 6: Informe Final

```
══════════════════════════════════════════════════════════════
INFORME DE OPTIMIZACIÓN
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
RESUMEN
──────────────────────────────────────────────────────────────

| Optimización | Impacto | Esfuerzo | Prioridad |
|-------------|---------|----------|-----------|
| {optimizacion 1} | {alto/medio/bajo} | {alto/medio/bajo} | 1 |
| {optimizacion 2} | {alto/medio/bajo} | {alto/medio/bajo} | 2 |

──────────────────────────────────────────────────────────────
PRÓXIMOS PASOS
──────────────────────────────────────────────────────────────

1. [ ] Aplicar recomendaciones de dimensionamiento de pool (RELOAD, sin reinicio)
2. [ ] Ajustar timeouts para el perfil de la aplicación
3. [ ] Evaluar migración a transaction mode (si esta en session mode)
4. [ ] Configurar monitoreo con @pgbouncer-monitoring
5. [ ] Re-evaluar después de 1 semana de trafico en producción
```
