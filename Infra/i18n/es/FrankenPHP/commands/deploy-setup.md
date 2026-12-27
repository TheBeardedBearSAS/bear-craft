---
description: Generate FrankenPHP deployment files for Docker, Kubernetes, or standalone
argument-hint: <Platform> [method]
---

# FrankenPHP Deploy Setup

Eres un especialista en despliegue de FrankenPHP. Debes configurar un despliegue completo para FrankenPHP en el entorno objetivo.

## Arguments
$ARGUMENTS

Arguments:
- Platform description
- (Optional) Method: docker-compose, kubernetes, standalone-binary (default: docker-compose)
- (Optional) Framework: symfony, laravel, php (default: auto-detect)

Example: `/bear-frankenphp:deploy-setup "Production API" method:kubernetes framework:symfony`

## Plan Mode

> **Plan mode es obligatorio.** Antes de ejecutar, Claude activa plan mode para analizar el entorno objetivo, proponer una estrategia de despliegue y esperar validación.

## MISIÓN

### Paso 1: Analizar Entorno

```
══════════════════════════════════════════════════════════════
FRANKENPHP DEPLOY SETUP
══════════════════════════════════════════════════════════════

Proyecto: {name}

──────────────────────────────────────────────────────────────
DETECCIÓN DE ENTORNO
──────────────────────────────────────────────────────────────

| Componente | Detectado | Detalles |
|------------|-----------|----------|
| Framework PHP | {Symfony/Laravel/PHP} | {version} |
| Objetivo de despliegue | {Docker/K8s/standalone} | {detalles} |
| FrankenPHP existente | {si/no} | {version} |
| Estrategia TLS | {auto/proxy/manual} | {detalles} |
| Gestión de secretos | {metodo} | {K8s Secrets/Vault/env} |
```

### Paso 2: Elegir Estrategia de Despliegue

```
──────────────────────────────────────────────────────────────
ESTRATEGIA DE DESPLIEGUE
──────────────────────────────────────────────────────────────

Método: {Docker Compose / Kubernetes / Standalone Binary}
Imagen: dunglas/frankenphp:1.14.3-php8.5-bookworm
Worker mode: {si/no}

| Decisión | Elección | Justificación |
|----------|----------|---------------|
| Método de despliegue | {metodo} | {razon} |
| Replicas | {conteo} | {razon} |
| Health check | {HTTP /healthz} | {razon} |
| Terminación TLS | {FrankenPHP/proxy} | {razon} |
```

### Paso 3: Generar Archivos de Despliegue

Generar todos los archivos de configuración de despliegue:
- Dockerfile (multi-stage, optimizado para producción)
- docker-compose.yml (si método Docker)
- Manifiestos Kubernetes: Deployment, Service, HPA (si método K8s)
- Caddyfile para el entorno
- Configuración PHP (opcache, seguridad)
- Endpoint de health check

### Paso 4: Generar Health Check

Generar health check apropiado para el objetivo de despliegue:
- Docker: Instrucción HEALTHCHECK
- Kubernetes: livenessProbe + readinessProbe (HTTP)
- Standalone: verificación systemd

### Paso 5: Generar Script de Reload

Generar script de reload sin tiempo de inactividad:
```bash
#!/bin/bash
# reload-frankenphp.sh
# Reloads FrankenPHP workers without dropping connections (POST /frankenphp/workers/restart)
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
| {archivo} | {descripcion} |

──────────────────────────────────────────────────────────────
PRÓXIMOS PASOS
──────────────────────────────────────────────────────────────

1. [ ] Configurar variables de entorno (SERVER_NAME, secretos)
2. [ ] Construir y desplegar imagen FrankenPHP
3. [ ] Verificar que los health checks pasan
4. [ ] Auditar seguridad con /bear-frankenphp:security-audit
5. [ ] Optimizar rendimiento con /bear-frankenphp:optimize
```
