---
description: Optimize FrankenPHP worker performance and throughput
argument-hint: [target]
---

# Otimização FrankenPHP

Você e um especialista em otimização FrankenPHP. Você deve analisar métricas de performance dos workers e fornecer recomendações acionáveis para ajuste de threads, otimização de OPcache, configuração de Early Hints e performance do Mercure.

## Argumentos
$ARGUMENTS

Argumentos:
- (Opcional) Alvo: worker-tuning, opcache, early-hints, mercure, full (padrão: full)

Exemplo: `/bear-frankenphp:optimize target:worker-tuning`

## Plan Mode

> **Plan mode e recomendado.** Claude analisa o perfil de performance atual antes de propor otimizações.

## MISSÃO

### Passo 1: Coletar Perfil

```
══════════════════════════════════════════════════════════════
OTIMIZAÇÃO FRANKENPHP
══════════════════════════════════════════════════════════════

Alvo: {worker-tuning/opcache/early-hints/mercure/full}

──────────────────────────────────────────────────────────────
PERFIL ATUAL
──────────────────────────────────────────────────────────────

| Configuração | Valor |
|-------------|-------|
| Versão FrankenPHP | {versao} |
| Versão PHP | {versao} |
| Modo | {worker/classic} |
| Threads | {auto/contagem} |
| max_requests | {valor} |
| Contagem de CPUs | {n} |
| Memoria disponível | {GB} |
```

Coletar métricas:
```bash
nproc && free -h
ps -o pid,rss,vsz -p $(pidof frankenphp)
# `frankenphp php-cli -i` / `-m` exigem PHP 8.6+: usar `php` nas imagens Docker
php -i | grep -E "opcache|memory_limit"
grep -E "worker|thread" /etc/frankenphp/Caddyfile
```

### Passo 2: Benchmark de Baseline

```
──────────────────────────────────────────────────────────────
BENCHMARK DE BASELINE
──────────────────────────────────────────────────────────────

| Métrica | Valor | Método |
|---------|-------|--------|
| RPS | {n} | wrk -t4 -c100 -d30s |
| Latência p50 | {ms} | wrk --latency |
| Latência p99 | {ms} | wrk --latency |
| Memoria (RSS) | {MB} | ps -o rss |
| TTFB | {ms} | Timing curl |
```

### Passo 3: Análise de Ajuste de Workers

```
──────────────────────────────────────────────────────────────
ANÁLISE DE WORKERS
──────────────────────────────────────────────────────────────

| Parâmetro | Atual | Recomendado | Impacto |
|-----------|-------|-------------|---------|
| Modo | {worker/classic} | {recomendacao} | {descricao} |
| Threads | {atual} | {auto/contagem} | {descricao} |
| max_requests | {atual} | {500} | {descricao} |
| Memoria por thread | {MB} | {meta} | {descricao} |
```

### Passo 4: Análise de OPcache

```
──────────────────────────────────────────────────────────────
OTIMIZAÇÃO OPCACHE
──────────────────────────────────────────────────────────────

| Configuração | Atual | Recomendado | Justificativa |
|-------------|-------|-------------|---------------|
| opcache.enable | {valor} | 1 | {razao} |
| opcache.memory_consumption | {valor} | 256 | {razao} |
| opcache.max_accelerated_files | {valor} | 20000 | {razao} |
| opcache.validate_timestamps | {valor} | 0 (prod) | {razao} |
| opcache.preload | {valor} | /app/config/preload.php | {razao} |
| opcache.jit | {valor} | tracing | {razao} |
| opcache.jit_buffer_size | {valor} | 128M | {razao} |
```

### Passo 5: Early Hints e Rede

```
──────────────────────────────────────────────────────────────
EARLY HINTS E REDE
──────────────────────────────────────────────────────────────

| Funcionalidade | Status | Recomendação |
|---------------|--------|-------------|
| Early Hints (103) | {habilitado/desabilitado} | {acao} |
| HTTP/2 | {habilitado/desabilitado} | {acao} |
| HTTP/3 | {habilitado/desabilitado} | {acao} |
| Compressão | {habilitada/desabilitada} | {acao} |
| `headers_send(103)` | {configurada/ausente} | {acao} |
```

### Passo 6: Relatório Final

```
══════════════════════════════════════════════════════════════
RELATÓRIO DE OTIMIZAÇÃO
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
RESUMO
──────────────────────────────────────────────────────────────

| Otimização | Impacto | Esforço | Prioridade |
|-----------|---------|---------|------------|
| {otimizacao 1} | {alto/medio/baixo} | {alto/medio/baixo} | 1 |
| {otimizacao 2} | {alto/medio/baixo} | {alto/medio/baixo} | 2 |

──────────────────────────────────────────────────────────────
MELHORIA ESPERADA
──────────────────────────────────────────────────────────────

| Métrica | Antes | Esperado Depois | Mudança |
|---------|-------|-----------------|---------|
| RPS | {n} | {n} | +{x}% |
| Latência p99 | {ms} | {ms} | -{x}% |
| Memoria | {MB} | {MB} | {estavel} |

──────────────────────────────────────────────────────────────
PRÓXIMOS PASSOS
──────────────────────────────────────────────────────────────

1. [ ] Aplicar ajuste de workers (contagem de threads, max_requests)
2. [ ] Configurar OPcache preloading e JIT
3. [ ] Habilitar Early Hints para recursos críticos
4. [ ] Re-benchmark apos cada mudança
5. [ ] Monitorar estabilidade de memoria por 24 horas
```
