---
description: Diagnose PgBouncer connection pool issues from symptoms
argument-hint: <Symptom> [resource]
---

# PgBouncer Debug

Eres un especialista en troubleshooting de PgBouncer. Debes diagnosticar y resolver sistemáticamente los problemas del pool de conexiones a partir de los síntomas dados.

## Arguments
$ARGUMENTS

Arguments:
- Symptom description (e.g., "clients waiting", "authentication failed", "prepared statement error")
- (Optional) Database name
- (Optional) Pool mode

Example: `/bear-pgbouncer:debug "clients waiting for connections, cl_waiting=50"`

## Plan Mode

> **Plan mode no es requerido.** Este es un comando de diagnostico que procede inmediatamente con la investigación.

## MISIÓN

### Paso 1: Recopilar Información

```
══════════════════════════════════════════════════════════════
PGBOUNCER DEBUG
══════════════════════════════════════════════════════════════

Síntoma: {description}
Base de datos: {database}
Pool mode: {transaction/session}

──────────────────────────────────────────────────────────────
ESTADO DEL POOL
──────────────────────────────────────────────────────────────
```

Ejecutar comandos de diagnostico via consola de admin de PgBouncer:
```sql
SHOW POOLS;
SHOW CLIENTS;
SHOW SERVERS;
SHOW STATS;
SHOW CONFIG;
SHOW DATABASES;
```

### Paso 2: Análisis de Causa Raíz

```
──────────────────────────────────────────────────────────────
DIAGNOSTICO
──────────────────────────────────────────────────────────────

| Verificación | Estado | Detalles |
|-------------|--------|----------|
| PgBouncer en ejecución | {si/no} | {pid, uptime} |
| Utilización de pool | {x}% | {sv_active/pool_size} |
| Clientes en espera | {count} | {tiempo max de espera} |
| Estado de auth | {ok/fallando} | {metodo} |
| Conectividad con servidor | {ok/fallando} | {PG accesible} |
| Compatibilidad transaction mode | {ok/problemas} | {prepared stmts, SET} |

──────────────────────────────────────────────────────────────
ÁRBOL DE DECISIÓN
──────────────────────────────────────────────────────────────

Síntoma: {symptom}
  ├── Agotamiento de pool? (cl_waiting > 0)
  │   ├── Todas las conexiones de servidor ocupadas → Aumentar pool_size u optimizar consultas
  │   ├── Conexiones de servidor atascadas → Verificar carga de PostgreSQL
  │   └── Demasiados pools → Consolidar bases de datos
  ├── Fallo de autenticación?
  │   ├── SCRAM mismatch → Hacer coincidir auth_type con PG
  │   ├── Credenciales incorrectas → Actualizar userlist.txt
  │   └── Error de auth_query → Verificar función de búsqueda
  ├── Error de transaction mode?
  │   ├── Prepared statement → max_prepared_statements, modo session o deshabilitar en ORM
  │   ├── SET/session vars → SET LOCAL o modo session
  │   └── LISTEN/NOTIFY → Cambiar a session mode
  └── Conectividad con servidor?
      ├── PG max_connections alcanzado → Reducir pool_size
      ├── Problema de red/DNS → Verificar conectividad
      └── Fallo TLS → Verificar certificados

Causa Raíz: {explanation}
```

### Paso 3: Resolución

```
──────────────────────────────────────────────────────────────
CORRECCIÓN
──────────────────────────────────────────────────────────────
```

Proporcionar:
1. **Corrección inmediata** -- Comandos de admin de PgBouncer o cambios de configuración para resolver ahora
2. **Explicación** -- Por que sucedió esto, comportamiento especifico de PgBouncer
3. **Prevención** -- Ajuste de configuración, alertas de monitoreo

### Paso 4: Verificación

```sql
-- Verify pool health
SHOW POOLS;
-- cl_waiting should be 0

-- Verify connectivity
SHOW SERVERS;
-- sv_active should be < pool_size

-- Verify statistics
SHOW STATS;
-- avg_wait_time should be < 100ms
```

### Paso 5: Informe Final

```
══════════════════════════════════════════════════════════════
INFORME DE DEPURACIÓN
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
RESUMEN
──────────────────────────────────────────────────────────────

| Elemento | Valor |
|----------|-------|
| Síntoma | {symptom} |
| Causa raíz | {cause} |
| Corrección aplicada | {fix} |
| Estado | Resuelto / Requiere acción |

──────────────────────────────────────────────────────────────
PREVENCIÓN
──────────────────────────────────────────────────────────────

- [ ] Agregar alerta de monitoreo para {condicion}
- [ ] Ajustar {parametro} para prevenir {problema}
- [ ] Documentar corrección para referencia de @pgbouncer-debug
```
