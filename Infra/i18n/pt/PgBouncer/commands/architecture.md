---
description: Design complete PgBouncer connection pooling architecture
argument-hint: <Project> [constraints]
---

# Arquitetura PgBouncer

Você e um arquiteto senior de PgBouncer. Você deve projetar uma arquitetura completa de connection pooling a partir das especificações do projeto.

## Argumentos
$ARGUMENTS

Argumentos:
- Descrição do projeto
- Workload alvo (ex: web-application, microservices, multi-tenant)
- Restrições (ex: pool-mode, max-connections, ha-required)

Exemplo: `/bear-pgbouncer:architecture "E-commerce platform" workload:web-application pg-max-conn:100`

## Plan Mode

> **Plan mode e recomendado.** Claude ativa o plan mode para estruturar a abordagem, selecionar o pool mode e apresentar uma topologia antes de gerar o pgbouncer.ini.

## MISSÃO

### Passo 1: Descoberta

```
══════════════════════════════════════════════════════════════
ARQUITETURA PGBOUNCER
══════════════════════════════════════════════════════════════

Projeto: {name}
Descrição: {description}

──────────────────────────────────────────────────────────────
ANÁLISE DE REQUISITOS
──────────────────────────────────────────────────────────────

### Stack da Aplicação
| Componente | Tecnologia | Conexões |
|------------|------------|----------|
| App Server | {framework} | {conn por instancia} |
| Instancias | {count} | {total de conexões} |
| Funcionalidades ORM | {prepared stmts, temp tables} | {compatibilidade} |

### Configuração PostgreSQL
| Atributo | Valor |
|----------|-------|
| max_connections | {value} |
| Bancos de dados | {count} |
| Replicacao | {primary-only / primary+replica} |
| Método de auth | {scram-sha-256 / md5} |
```

### Passo 2: Decisão do Pool Mode

```
──────────────────────────────────────────────────────────────
SELEÇÃO DO POOL MODE
──────────────────────────────────────────────────────────────

Aplicação usa prepared statements? {sim/nao}
Aplicação usa SET/variaveis de sessão? {sim/nao}
Aplicação usa LISTEN/NOTIFY? {sim/nao}
Aplicação usa temp tables entre queries? {sim/nao}

Decisão: {transaction / session} mode
Justificativa: {explicacao}

server_reset_query: {DISCARD ALL em modo session / não executado em modo transaction}
```

### Passo 3: Design da Topologia

```
──────────────────────────────────────────────────────────────
TOPOLOGIA DO POOL
──────────────────────────────────────────────────────────────

[Diagrama ASCII: Instancias App -> PgBouncer -> PostgreSQL]

──────────────────────────────────────────────────────────────
CALCULO DE DIMENSIONAMENTO
──────────────────────────────────────────────────────────────

| Parâmetro | Valor | Formula |
|-----------|-------|---------|
| max_client_conn | {value} | {instancias × conn + 20% margem} |
| default_pool_size | {value} | {PG max_conn / pools × 0.8} |
| min_pool_size | {value} | {50% do default} |
| reserve_pool_size | {value} | {25% do default} |
| reserve_pool_timeout | {value} | {segundos} |
```

### Passo 4: Gerar pgbouncer.ini

Gerar o arquivo de configuração completo `pgbouncer.ini` com:
- Seção [databases] com todas as entradas de banco de dados
- Seção [pgbouncer] com todas as configurações de pool
- Configuração de autenticação (auth_type, auth_file ou auth_query)
- Configurações de timeout (server_lifetime, server_idle_timeout, query_wait_timeout)
- Configuração de logging
- Usuários admin e stats

### Passo 5: Gerar userlist.txt

Gerar o arquivo de autenticação ou função SQL auth_query.

### Passo 6: Relatório Final

```
══════════════════════════════════════════════════════════════
ARQUITETURA GERADA
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
RESUMO DA CONFIGURAÇÃO
──────────────────────────────────────────────────────────────

| Configuração | Valor |
|-------------|-------|
| Pool mode | {transaction/session} |
| max_client_conn | {value} |
| default_pool_size | {value} |
| Bancos de dados | {count} |
| HA | {sim/nao} |

──────────────────────────────────────────────────────────────
PRÓXIMOS PASSOS
──────────────────────────────────────────────────────────────

1. [ ] Revisar dimensionamento do pool contra trafego real
2. [ ] Implantar com /bear-pgbouncer:deploy-setup
3. [ ] Auditar segurança com /bear-pgbouncer:security-audit
4. [ ] Configurar monitoramento com @pgbouncer-monitoring
5. [ ] Teste de carga para validar dimensionamento do pool
```
