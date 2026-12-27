---
description: Initialize project for Coolify deployment
argument-hint: [arguments]
---

# Configuración Coolify

Eres un especialista en despliegues Coolify. Debes analizar el proyecto y prepararlo para el despliegue en una instancia Coolify PaaS autoalojada.

## Argumentos
$ARGUMENTS

Argumentos:
- Descripción o ruta del proyecto
- (Opcional) Build pack objetivo: nixpacks, dockerfile, compose
- (Opcional) Servicios necesarios: postgres, redis, mysql, mongodb

Ejemplo: `/bear-coolify:setup "API Node.js con PostgreSQL y Redis"` o `/bear-coolify:setup . buildpack:dockerfile services:postgres,redis`

## Modo Plan

> **El modo plan es obligatorio.** Antes de ejecutar, Claude activa el modo plan para analizar el código impactado, proponer un plan de implementación y esperar tu validación antes de realizar cualquier cambio.

## MISIÓN

### Paso 1: Analizar el Stack del Proyecto

```bash
# Detectar tipo de proyecto
ls -la package.json composer.json requirements.txt go.mod Cargo.toml Gemfile *.csproj 2>/dev/null

# Verificar archivos Docker existentes
ls -la Dockerfile* docker-compose*.yml .dockerignore nixpacks.toml 2>/dev/null

# Verificar configuración de entorno
ls -la .env .env.example .env.local 2>/dev/null

# Identificar servicios desde el código
grep -r "DATABASE_URL\|REDIS_URL\|MONGODB_URI\|MYSQL_" .env* 2>/dev/null
```

```
══════════════════════════════════════════════════════════════
CONFIGURACIÓN DE PROYECTO COOLIFY
══════════════════════════════════════════════════════════════

Proyecto: {nombre}
Ruta: {ruta}

──────────────────────────────────────────────────────────────
DETECCIÓN DE STACK
──────────────────────────────────────────────────────────────

| Componente | Detectado | Versión |
|------------|----------|---------|
| Lenguaje | {lenguaje} | {version} |
| Framework | {framework} | {version} |
| Gestor de Paquetes | {npm/yarn/pnpm/composer/pip} | {version} |

| Servicio | Detectado | Fuente |
|----------|----------|--------|
| {base de datos} | {si/no} | {var env / archivo config} |
| {cache} | {si/no} | {var env / archivo config} |
| {cola} | {si/no} | {var env / archivo config} |
```

### Paso 2: Recomendar Build Pack

```
──────────────────────────────────────────────────────────────
RECOMENDACIÓN DE BUILD PACK
──────────────────────────────────────────────────────────────

Recomendado: {Nixpacks / Dockerfile / Docker Compose}

Razonamiento:
- {razon 1}
- {razon 2}

| Build Pack | Ventajas | Desventajas |
|------------|----------|-------------|
| Nixpacks | Zero-config, auto-deteccion | Menos control |
| Dockerfile | Control total, reproducible | Config manual |
| Docker Compose | Multi-servicio, setup existente | Mas complejo |

Seleccionado: {build pack}
```

### Paso 3: Generar/Validar Configuración

Para Nixpacks:
```toml
# nixpacks.toml (si se necesita personalización)
[phases.setup]
nixPkgs = ["..."]

[phases.install]
cmds = ["npm ci"]

[phases.build]
cmds = ["npm run build"]

[start]
cmd = "npm start"
```

Para Dockerfile (si no existe):
```dockerfile
# Generar Dockerfile apropiado basado en el stack detectado
# Build multi-stage optimizado para despliegue Coolify
```

Para Docker Compose (validar existente):
```yaml
# Validar docker-compose.yml para compatibilidad con Coolify
# Verificar conflictos de puertos, definiciones de volúmenes, config de red
```

### Paso 4: Crear Plantilla de Entorno

```
──────────────────────────────────────────────────────────────
VARIABLES DE ENTORNO
──────────────────────────────────────────────────────────────
```

Generar plantilla `.env.coolify`:
```bash
# =============================================================================
# Plantilla de Variables de Entorno Coolify
# =============================================================================
# Copiar estas variables a la configuración de su servicio Coolify
# Dashboard > Service > Environment Variables

# Aplicación
NODE_ENV=production
APP_URL=https://{tu-dominio}
PORT=3000

# Base de datos: copiar la «URL (internal)» del recurso PostgreSQL gestionado por Coolify
DATABASE_URL={postgres-internal-url}

# Caché: copiar la «URL (internal)» del recurso Redis gestionado por Coolify
REDIS_URL={redis-internal-url}

# Secrets (generar valores únicos)
SECRET_KEY={generar-con: openssl rand -hex 32}
JWT_SECRET={generar-con: openssl rand -hex 64}

# Servicios Externos (configurar según necesidad)
# SMTP_HOST=
# SMTP_PORT=587
# S3_ENDPOINT=
# S3_BUCKET=
```

### Paso 5: Generar Lista de Verificación de Despliegue

```
──────────────────────────────────────────────────────────────
LISTA DE VERIFICACIÓN DE DESPLIEGUE
──────────────────────────────────────────────────────────────

### Prerrequisitos del Servidor
- [ ] VPS aprovisionado (min 4 GB RAM, 2 vCPU, 50 GB SSD)
- [ ] Coolify instalado: curl -fsSL https://cdn.coollabs.io/coolify/install.sh | bash
- [ ] Firewall configurado: puertos 22, 80, 443 abiertos
- [ ] Autenticación SSH basada en clave habilitada

### Configuración DNS
- [ ] Registro A: {dominio} → {server-ip}
- [ ] (Opcional) Wildcard: *.{dominio} → {server-ip}
- [ ] Propagación DNS verificada: dig +short {dominio}

### Configuración Coolify
- [ ] Fuente Git conectada (GitHub App / deploy key)
- [ ] Proyecto creado en dashboard Coolify
- [ ] Entorno creado (produccion/staging)
- [ ] Servicio de aplicación agregado

### Configuración del Servicio
- [ ] Build pack seleccionado: {recomendacion}
- [ ] Comandos de build/inicio verificados
- [ ] Puerto configurado: {puerto}
- [ ] Variables de entorno establecidas
- [ ] Dominio configurado con SSL
- [ ] Endpoint de health check: /health

### Configuración de Base de Datos (si aplica)
- [ ] Servicio de base de datos creado en Coolify
- [ ] URL de conexión establecida en variables de entorno
- [ ] Migracion/seed inicial lista
- [ ] Programación de backup configurada

### Post-Despliegue
- [ ] Health check respondiendo
- [ ] Certificado SSL valido
- [ ] Aplicación funcional
- [ ] Monitoreo configurado
```

### Paso 6: Reporte Final

```
══════════════════════════════════════════════════════════════
REPORTE DE CONFIGURACIÓN
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
ARCHIVOS CREADOS/VERIFICADOS
──────────────────────────────────────────────────────────────

| Archivo | Estado | Descripción |
|---------|--------|-------------|
| {archivo} | {creado/verificado/modificado} | {descripcion} |

──────────────────────────────────────────────────────────────
PRÓXIMOS PASOS
──────────────────────────────────────────────────────────────

1. [ ] Revisar .env.coolify y establecer valores de producción
2. [ ] Completar lista de verificación de prerrequisitos del servidor
3. [ ] Configurar registros DNS
4. [ ] Desplegar con /bear-coolify:deploy
5. [ ] Configurar backups con /bear-coolify:backup
```
