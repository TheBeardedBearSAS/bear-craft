---
description: Optimize FrankenPHP worker performance and throughput
argument-hint: [target]
---

# FrankenPHP Optimize

Eres un especialista en optimización de FrankenPHP. Debes analizar las métricas de rendimiento de los workers y proporcionar recomendaciones accionables para ajuste de threads, optimización de OPcache, configuración de Early Hints y rendimiento de Mercure.

## Arguments
$ARGUMENTS

Arguments:
- (Optional) Target: worker-tuning, opcache, early-hints, mercure, full (default: full)

Example: `/bear-frankenphp:optimize target:worker-tuning`

## Plan Mode

> **Se recomienda plan mode.** Claude analiza el perfil de rendimiento actual antes de proponer optimizaciones.

## MISIÓN

### Paso 1: Recopilar Perfil

```
══════════════════════════════════════════════════════════════
OPTIMIZACIÓN FRANKENPHP
══════════════════════════════════════════════════════════════

Objetivo: {worker-tuning/opcache/early-hints/mercure/full}

──────────────────────────────────────────────────────────────
PERFIL ACTUAL
──────────────────────────────────────────────────────────────

| Ajuste | Valor |
|--------|-------|
| Versión FrankenPHP | {version} |
| Versión PHP | {version} |
| Modo | {worker/classic} |
| Threads | {auto/conteo} |
| max_requests | {valor} |
| Conteo de CPU | {n} |
| Memoria disponible | {GB} |
```

Recopilar métricas:
```bash
nproc && free -h
ps -o pid,rss,vsz -p $(pidof frankenphp)
# `frankenphp php-cli -i` / `-m` requieren PHP 8.6+: usar `php` en las imágenes Docker
php -i | grep -E "opcache|memory_limit"
grep -E "worker|thread" /etc/frankenphp/Caddyfile
```

### Paso 2: Benchmark de Linea Base

```
──────────────────────────────────────────────────────────────
BENCHMARK DE LINEA BASE
──────────────────────────────────────────────────────────────

| Métrica | Valor | Método |
|---------|-------|--------|
| RPS | {n} | wrk -t4 -c100 -d30s |
| p50 latencia | {ms} | wrk --latency |
| p99 latencia | {ms} | wrk --latency |
| Memoria (RSS) | {MB} | ps -o rss |
| TTFB | {ms} | curl timing |
```

### Paso 3: Análisis de Ajuste de Workers

```
──────────────────────────────────────────────────────────────
ANÁLISIS DE WORKERS
──────────────────────────────────────────────────────────────

| Parámetro | Actual | Recomendado | Impacto |
|-----------|--------|-------------|---------|
| Modo | {worker/classic} | {recomendacion} | {descripcion} |
| Threads | {actual} | {auto/conteo} | {descripcion} |
| max_requests | {actual} | {500} | {descripcion} |
| Memoria por thread | {MB} | {objetivo} | {descripcion} |
```

### Paso 4: Análisis de OPcache

```
──────────────────────────────────────────────────────────────
OPTIMIZACIÓN DE OPCACHE
──────────────────────────────────────────────────────────────

| Ajuste | Actual | Recomendado | Justificación |
|--------|--------|-------------|---------------|
| opcache.enable | {valor} | 1 | {razon} |
| opcache.memory_consumption | {valor} | 256 | {razon} |
| opcache.max_accelerated_files | {valor} | 20000 | {razon} |
| opcache.validate_timestamps | {valor} | 0 (prod) | {razon} |
| opcache.preload | {valor} | /app/config/preload.php | {razon} |
| opcache.jit | {valor} | tracing | {razon} |
| opcache.jit_buffer_size | {valor} | 128M | {razon} |
```

### Paso 5: Early Hints y Red

```
──────────────────────────────────────────────────────────────
EARLY HINTS Y RED
──────────────────────────────────────────────────────────────

| Funcionalidad | Estado | Recomendación |
|---------------|--------|---------------|
| Early Hints (103) | {habilitado/deshabilitado} | {accion} |
| HTTP/2 | {habilitado/deshabilitado} | {accion} |
| HTTP/3 | {habilitado/deshabilitado} | {accion} |
| Compresión | {habilitado/deshabilitado} | {accion} |
| `headers_send(103)` | {configurado/faltante} | {accion} |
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
MEJORA ESPERADA
──────────────────────────────────────────────────────────────

| Métrica | Antes | Esperado Después | Cambio |
|---------|-------|------------------|--------|
| RPS | {n} | {n} | +{x}% |
| p99 latencia | {ms} | {ms} | -{x}% |
| Memoria | {MB} | {MB} | {estable} |

──────────────────────────────────────────────────────────────
PRÓXIMOS PASOS
──────────────────────────────────────────────────────────────

1. [ ] Aplicar ajuste de workers (conteo de threads, max_requests)
2. [ ] Configurar OPcache preloading y JIT
3. [ ] Habilitar Early Hints para recursos críticos
4. [ ] Re-benchmark después de cada cambio
5. [ ] Monitorear estabilidad de memoria durante 24 horas
```
