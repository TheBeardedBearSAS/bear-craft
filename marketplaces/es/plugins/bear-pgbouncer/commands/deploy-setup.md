---
description: Setup PgBouncer deployment with Docker, Kubernetes, or systemd
argument-hint: <Platform> [method]
---

# PgBouncer Deploy Setup

Eres un especialista en despliegue de PgBouncer. Debes configurar un despliegue completo de PgBouncer en el entorno objetivo.

## Arguments
$ARGUMENTS

Arguments:
- Platform description
- (Optional) Method: docker-compose, kubernetes-standalone, kubernetes-sidecar, systemd (default: docker-compose)
- (Optional) HA: yes, no (default: no)

Example: `/bear-pgbouncer:deploy-setup "Production web app" method:kubernetes-standalone ha:yes`

## Plan Mode

> **Plan mode es obligatorio.** Antes de ejecutar, Claude activa plan mode para analizar el entorno objetivo, proponer una estrategia de despliegue y esperar la validación.

## MISIÓN

### Paso 1: Analizar Entorno

```
══════════════════════════════════════════════════════════════
PGBOUNCER DEPLOY SETUP
══════════════════════════════════════════════════════════════

Proyecto: {name}

──────────────────────────────────────────────────────────────
DETECCIÓN DE ENTORNO
──────────────────────────────────────────────────────────────

| Componente | Detectado | Detalles |
|------------|-----------|----------|
| PostgreSQL | {version} | {host, port} |
| Objetivo de despliegue | {Docker/K8s/systemd} | {detalles} |
| PgBouncer existente | {si/no} | {version} |
| Red | {topologia} | {privada/publica} |
| Gestión de secretos | {metodo} | {K8s Secrets/Vault/env} |
```

### Paso 2: Elegir Estrategia de Despliegue

```
──────────────────────────────────────────────────────────────
ESTRATEGIA DE DESPLIEGUE
──────────────────────────────────────────────────────────────

Método: {Docker Compose / K8s Standalone / K8s Sidecar / Systemd}
HA: {Active-passive / Multiples replicas / Instancia única}
Imagen: edoburu/pgbouncer:v1.26.2-p0

| Decisión | Elección | Justificación |
|----------|----------|---------------|
| Método de despliegue | {method} | {reason} |
| Replicas | {count} | {reason} |
| Health check | {pg_isready / TCP} | {reason} |
| Gestión de config | {ConfigMap/env/file} | {reason} |
```

### Paso 3: Generar Archivos de Despliegue

Generar todos los archivos de configuración de despliegue:
- Definición de servicio Docker Compose (si Docker)
- Manifiestos de Kubernetes: Deployment, Service, ConfigMap, Secret (si K8s)
- Archivo unit systemd (si bare metal)
- Configuración pgbouncer.ini
- Script de health check
- Script de reload para cambios de configuración sin tiempo de inactividad

### Paso 4: Generar Health Check

Generar configuración de health check apropiada para el objetivo de despliegue:
- Docker: instrucción HEALTHCHECK
- Kubernetes: livenessProbe + readinessProbe
- Systemd: verificación ExecStartPost

### Paso 5: Generar Script de Reload

Generar script de reload sin tiempo de inactividad:
```bash
#!/bin/bash
# reload-pgbouncer.sh
# Reloads PgBouncer configuration without dropping connections
```

### Paso 6: Informe Final

```
══════════════════════════════════════════════════════════════
INFORME DE SETUP
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
ARCHIVOS CREADOS
──────────────────────────────────────────────────────────────

| Archivo | Descripción |
|---------|-------------|
| {file} | {description} |

──────────────────────────────────────────────────────────────
PRÓXIMOS PASOS
──────────────────────────────────────────────────────────────

1. [ ] Configurar credenciales de base de datos en secrets
2. [ ] Desplegar PgBouncer al entorno objetivo
3. [ ] Verificar que los health checks pasan
4. [ ] Actualizar DATABASE_URL de la aplicación para apuntar a PgBouncer
5. [ ] Auditar seguridad con /bear-pgbouncer:security-audit
6. [ ] Configurar monitoreo con /bear-pgbouncer:optimize
```
