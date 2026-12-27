---
description: Optimize PgBouncer pool performance and connection utilization
argument-hint: [target]
---

# Otimização PgBouncer

Você e um especialista em otimização PgBouncer. Você deve analisar métricas de utilização de pool e fornecer recomendações acionáveis para ajuste de desempenho, otimização de timeouts e avaliação de migração para transaction mode.

## Argumentos
$ARGUMENTS

Argumentos:
- (Opcional) Alvo: pool-sizing, timeouts, txn-mode-migration, full (padrão: full)

Exemplo: `/bear-pgbouncer:optimize target:pool-sizing`

## Plan Mode

> **Plan mode e recomendado.** Claude analisa as métricas atuais do pool antes de propor otimizações.

## MISSÃO

### Passo 1: Coletar Métricas

```
══════════════════════════════════════════════════════════════
OTIMIZAÇÃO PGBOUNCER
══════════════════════════════════════════════════════════════

Alvo: {pool-sizing/timeouts/txn-mode-migration/full}

──────────────────────────────────────────────────────────────
PERFIL ATUAL DO POOL
──────────────────────────────────────────────────────────────

| Database | Pool Mode | Pool Size | cl_active | cl_waiting | sv_active | sv_idle | Utilização |
|----------|-----------|-----------|-----------|------------|-----------|---------|------------|
| {db} | {mode} | {size} | {n} | {n} | {n} | {n} | {%} |
```

Coletar métricas via comandos SHOW:
```sql
SHOW POOLS;
SHOW STATS;
SHOW CONFIG;
SHOW LISTS;
```

### Passo 2: Análise de Utilização do Pool

```
──────────────────────────────────────────────────────────────
UTILIZAÇÃO DO POOL
──────────────────────────────────────────────────────────────

| Database | Tamanho Atual | Pico sv_active | Utilização Media | Recomendação | Ação |
|----------|--------------|----------------|------------------|-------------|------|
| {db} | {size} | {peak} | {%} | {novo tamanho} | {aumentar/diminuir/manter} |

──────────────────────────────────────────────────────────────
RECOMENDAÇÕES DE DIMENSIONAMENTO
──────────────────────────────────────────────────────────────

| Parâmetro | Atual | Recomendado | Impacto |
|-----------|-------|-------------|---------|
| default_pool_size | {atual} | {novo} | {descricao} |
| min_pool_size | {atual} | {novo} | {descricao} |
| reserve_pool_size | {atual} | {novo} | {descricao} |
| max_client_conn | {atual} | {novo} | {descricao} |
| max_db_connections | {atual} | {novo} | {descricao} |
```

### Passo 3: Ajuste de Timeouts

```
──────────────────────────────────────────────────────────────
ANÁLISE DE TIMEOUTS
──────────────────────────────────────────────────────────────

| Timeout | Atual | Recomendado | Justificativa |
|---------|-------|-------------|---------------|
| server_lifetime | {atual} | {novo} | {razao} |
| server_idle_timeout | {atual} | {novo} | {razao} |
| client_idle_timeout | {atual} | {novo} | {razao} |
| query_wait_timeout | {atual} | {novo} | {razao} |
| client_login_timeout | {atual} | {novo} | {razao} |
| server_connect_timeout | {atual} | {novo} | {razao} |
| reserve_pool_timeout | {atual} | {novo} | {razao} |
```

### Passo 4: Avaliação de Migração para Transaction Mode

```
──────────────────────────────────────────────────────────────
MIGRAÇÃO PARA TRANSACTION MODE
──────────────────────────────────────────────────────────────

Mode atual: {session/transaction}

| Verificação de Compatibilidade | Status | Detalhes |
|-------------------------------|--------|---------|
| Prepared statements | {compativel/precisa-correcao} | {detalhes} |
| Comandos SET | {compativel/precisa-correcao} | {detalhes} |
| LISTEN/NOTIFY | {compativel/incompativel} | {detalhes} |
| Temp tables | {compativel/incompativel} | {detalhes} |
| Advisory locks | {compativel/precisa-session} | {detalhes} |

Migração possível: {sim/nao/parcial}
Ganho estimado de multiplexacao: {x}× redução de conexões
Estado de sessão utilizado: {nenhum / sim -> server_reset_query não é executado em modo transaction}
```

### Passo 5: Estatísticas de Desempenho

```
──────────────────────────────────────────────────────────────
MÉTRICAS DE DESEMPENHO
──────────────────────────────────────────────────────────────

| Métrica | Atual | Meta | Status |
|---------|-------|------|--------|
| avg_wait_time | {ms} | < 100ms | {ok/alto} |
| avg_xact_time | {ms} | < 500ms | {ok/alto} |
| avg_query_time | {ms} | < 100ms | {ok/alto} |
| Throughput xact/s | {n} | {meta} | {ok/baixo} |
| Proporção de reuso de conexão | {x}:1 | > 10:1 | {ok/baixo} |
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
PRÓXIMOS PASSOS
──────────────────────────────────────────────────────────────

1. [ ] Aplicar recomendações de dimensionamento de pool (RELOAD, sem restart)
2. [ ] Ajustar timeouts para o perfil da aplicação
3. [ ] Avaliar migração para transaction mode (se em session mode)
4. [ ] Configurar monitoramento com @pgbouncer-monitoring
5. [ ] Reavaliar apos 1 semana de trafego de produção
```
