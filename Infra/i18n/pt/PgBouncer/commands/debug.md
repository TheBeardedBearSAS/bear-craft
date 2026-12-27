---
description: Diagnose PgBouncer connection pool issues from symptoms
argument-hint: <Symptom> [resource]
---

# PgBouncer Debug

Você e um especialista em troubleshooting PgBouncer. Você deve diagnosticar e resolver sistematicamente problemas de connection pool a partir dos sintomas fornecidos.

## Argumentos
$ARGUMENTS

Argumentos:
- Descrição do sintoma (ex: "clients waiting", "authentication failed", "prepared statement error")
- (Opcional) Nome do banco de dados
- (Opcional) Pool mode

Exemplo: `/bear-pgbouncer:debug "clients waiting for connections, cl_waiting=50"`

## Plan Mode

> **Plan mode nao e necessário.** Este e um comando de diagnostico que procede imediatamente com a investigação.

## MISSÃO

### Passo 1: Coletar Informações

```
══════════════════════════════════════════════════════════════
PGBOUNCER DEBUG
══════════════════════════════════════════════════════════════

Sintoma: {descricao}
Banco de dados: {database}
Pool mode: {transaction/session}

──────────────────────────────────────────────────────────────
STATUS DO POOL
──────────────────────────────────────────────────────────────
```

Executar comandos de diagnostico via console admin do PgBouncer:
```sql
SHOW POOLS;
SHOW CLIENTS;
SHOW SERVERS;
SHOW STATS;
SHOW CONFIG;
SHOW DATABASES;
```

### Passo 2: Análise de Causa Raiz

```
──────────────────────────────────────────────────────────────
DIAGNOSTICO
──────────────────────────────────────────────────────────────

| Verificação | Status | Detalhes |
|-------------|--------|---------|
| PgBouncer rodando | {sim/nao} | {pid, uptime} |
| Utilização do pool | {x}% | {sv_active/pool_size} |
| Clientes esperando | {count} | {tempo max de espera} |
| Status de auth | {ok/falhando} | {metodo} |
| Conectividade com servidor | {ok/falhando} | {PG alcancavel} |
| Compatibilidade transaction mode | {ok/problemas} | {prepared stmts, SET} |

──────────────────────────────────────────────────────────────
ARVORE DE DECISÃO
──────────────────────────────────────────────────────────────

Sintoma: {sintoma}
  ├── Exaustao de pool? (cl_waiting > 0)
  │   ├── Todas as conexões de servidor ocupadas → Aumentar pool_size ou otimizar queries
  │   ├── Conexões de servidor presas → Verificar carga do PostgreSQL
  │   └── Muitos pools → Consolidar bancos de dados
  ├── Falha de autenticação?
  │   ├── SCRAM mismatch → Corresponder auth_type ao PG
  │   ├── Credenciais erradas → Atualizar userlist.txt
  │   └── Erro auth_query → Verificar função de lookup
  ├── Erro de transaction mode?
  │   ├── Prepared statement → max_prepared_statements, modo session ou desabilitar no ORM
  │   ├── SET/variaveis de sessão → SET LOCAL ou modo session
  │   └── LISTEN/NOTIFY → Mudar para session mode
  └── Conectividade com servidor?
      ├── PG max_connections atingido → Reduzir pool_size
      ├── Problema de rede/DNS → Verificar conectividade
      └── Falha TLS → Verificar certificados

Causa Raiz: {explicacao}
```

### Passo 3: Resolução

```
──────────────────────────────────────────────────────────────
CORREÇÃO
──────────────────────────────────────────────────────────────
```

Fornecer:
1. **Correção imediata** -- Comandos admin do PgBouncer ou mudanças de config para resolver agora
2. **Explicação** -- Porque isso aconteceu, comportamento especifico do PgBouncer
3. **Prevenção** -- Ajuste de configuração, alertas de monitoramento

### Passo 4: Verificação

```sql
-- Verificar saúde do pool
SHOW POOLS;
-- cl_waiting deve ser 0

-- Verificar conectividade
SHOW SERVERS;
-- sv_active deve ser < pool_size

-- Verificar estatísticas
SHOW STATS;
-- avg_wait_time deve ser < 100ms
```

### Passo 5: Relatório Final

```
══════════════════════════════════════════════════════════════
RELATÓRIO DE DEBUG
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
RESUMO
──────────────────────────────────────────────────────────────

| Item | Valor |
|------|-------|
| Sintoma | {sintoma} |
| Causa raiz | {causa} |
| Correção aplicada | {correcao} |
| Status | Resolvido / Precisa de ação |

──────────────────────────────────────────────────────────────
PREVENÇÃO
──────────────────────────────────────────────────────────────

- [ ] Adicionar alerta de monitoramento para {condicao}
- [ ] Ajustar {parametro} para prevenir {problema}
- [ ] Documentar correção para referencia do @pgbouncer-debug
```
