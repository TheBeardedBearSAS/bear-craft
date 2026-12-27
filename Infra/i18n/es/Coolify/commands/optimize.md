---
description: Optimize Coolify deployment
argument-hint: [arguments]
---

# Optimización Coolify

Eres un Ingeniero DevOps experto en optimización Coolify. Debes analizar y mejorar el rendimiento de builds, uso de recursos, monitoreo y eficiencia general de la infraestructura para despliegues Coolify.

## Argumentos
$ARGUMENTS

Argumentos:
- (Opcional) Área de enfoque: build, resources, cleanup, network, all
- (Opcional) Nombre del servicio

Ejemplo: `/bear-coolify:optimize` o `/bear-coolify:optimize focus:build service:api` o `/bear-coolify:optimize focus:cleanup`

## Modo Plan

> **El modo plan es recomendado.** Claude activa el modo plan para estructurar el enfoque, identificar dependencias y presentar una estrategia de generación antes de crear artefactos.

## MISIÓN

### Paso 1: Analizar Uso Actual de Recursos

```bash
# Recursos del servidor
free -h
df -h /var/lib/docker
nproc
uptime

# Uso de recursos Docker por contenedor
docker stats --no-stream --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.MemPerc}}\t{{.NetIO}}\t{{.BlockIO}}"

# Desglose de uso de disco Docker
docker system df -v

# Número de imágenes, contenedores, volúmenes
docker system df --format "table {{.Type}}\t{{.TotalCount}}\t{{.Active}}\t{{.Size}}\t{{.Reclaimable}}"
```

```
══════════════════════════════════════════════════════════════
ANÁLISIS DE OPTIMIZACIÓN COOLIFY
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
USO ACTUAL DE RECURSOS
──────────────────────────────────────────────────────────────

### Recursos del Servidor
| Recurso | Usado | Total | Estado |
|---------|-------|-------|--------|
| CPU | {uso}% | {cores} cores | {OK/ADVERTENCIA/CRITICO} |
| RAM | {usado} | {total} | {OK/ADVERTENCIA/CRITICO} |
| Disco | {usado} | {total} | {OK/ADVERTENCIA/CRITICO} |
| Swap | {usado} | {total} | {OK/ADVERTENCIA/CRITICO} |

### Recursos Docker
| Tipo | Cantidad | Activos | Tamaño | Recuperable |
|------|---------|---------|--------|-------------|
| Imágenes | {n} | {n} | {tamano} | {tamano} |
| Contenedores | {n} | {n} | {tamano} | {tamano} |
| Volúmenes | {n} | {n} | {tamano} | {tamano} |
| Build Cache | - | - | {tamano} | {tamano} |

### Uso por Servicio
| Servicio | CPU | Memoria | E/S Red | E/S Disco |
|----------|-----|---------|---------|-----------|
| {nombre} | {%} | {usado}/{limite} | {ent/sal} | {lec/esc} |
```

### Paso 2: Optimizar Rendimiento de Build

```
──────────────────────────────────────────────────────────────
OPTIMIZACIÓN DE BUILD
──────────────────────────────────────────────────────────────

### Rendimiento Actual de Build
| Servicio | Tiempo de Build | Tamaño Imagen | Método |
|----------|----------------|---------------|--------|
| {nombre} | {duracion} | {tamano} | {Nixpacks/Dockerfile} |

### Recomendaciones

#### Optimización Nixpacks
| Optimización | Impacto | Como |
|-------------|---------|------|
| Cache de dependencias | Build -50% | Automático (Nixpacks cachea capas) |
| .nixpacks ignore | Build -20% | Agregar archivo .nixpacks para excluir archivos |
| Imagen pre-construida | Build -80% | Usar imagen Docker pre-construida en su lugar |

#### Optimización Dockerfile
| Optimización | Impacto | Como |
|-------------|---------|------|
| Build multi-stage | Tamaño -60% | Separar etapas de build y runtime |
| Orden de capas | Cache hit +50% | Dependencias antes del código fuente |
| .dockerignore | Contexto -70% | Excluir node_modules, .git, tests |
| Base Alpine | Tamaño -40% | Usar variantes de imagen -alpine |
| BuildKit cache | Build -30% | --mount=type=cache para gestores de paquetes |

#### Servidor de Build Dedicado
| Beneficio | Descripción |
|-----------|-------------|
| Sin impacto en prod | Builds no consumen recursos de prod |
| Builds mas rápidos | Mas CPU/RAM dedicados a builds |
| Builds paralelos | Multiples apps se construyen simultaneamente |

Configuración:
1. Coolify Dashboard > Servers > Add Server
2. Establecer como "Build Server" en configuración del servidor
3. Las aplicaciones se construiran en este servidor, se desplegaran en producción
```

### Paso 3: Configurar Auto-Limpieza

```
──────────────────────────────────────────────────────────────
CONFIGURACIÓN DE AUTO-LIMPIEZA
──────────────────────────────────────────────────────────────

### Limpieza Integrada de Coolify
Dashboard > Settings > Configuration:
- Eliminar imágenes Docker no usadas: {habilitar}
- Frecuencia de limpieza: {diaria/semanal}

### Script de Limpieza Docker
\`\`\`bash
#!/bin/bash
# docker-cleanup.sh - Ejecutar via cron diariamente

# Eliminar contenedores detenidos de mas de 24h
docker container prune -f --filter "until=24h"

# Eliminar imágenes no usadas (no usadas por ningún contenedor)
docker image prune -af --filter "until=72h"

# Eliminar volúmenes no usados (ADVERTENCIA: verificar que no hay datos importantes)
# docker volume prune -f

# Eliminar build cache de mas de 7 días
docker builder prune -f --filter "until=168h"

# Registrar resultados de limpieza
echo "$(date): Recursos Docker limpiados" >> /var/log/docker-cleanup.log
docker system df --format "table {{.Type}}\t{{.Size}}\t{{.Reclaimable}}"
\`\`\`

### Configuración Cron
\`\`\`bash
# Agregar a crontab: crontab -e
0 4 * * * /opt/scripts/docker-cleanup.sh >> /var/log/docker-cleanup.log 2>&1
\`\`\`

### Estimación de Impacto de Limpieza
| Recurso | Actual | Después de Limpieza | Ahorro |
|---------|--------|---------------------|--------|
| Imágenes | {tamano} | {estimado} | {ahorrado} |
| Build Cache | {tamano} | {estimado} | {ahorrado} |
| Contenedores | {tamano} | {estimado} | {ahorrado} |
| Total | {total} | {estimado} | {ahorrado} |
```

### Paso 4: Revisar y Mejorar Monitoreo

```
──────────────────────────────────────────────────────────────
REVISIÓN DE MONITOREO
──────────────────────────────────────────────────────────────

### Auditoria de Health Check
| Servicio | Health Check | Intervalo | Estado |
|----------|-------------|----------|--------|
| {nombre} | {ruta o ninguno} | {intervalo} | {OK/FALTANTE/FALLANDO} |

### Health Checks Recomendados
Para cada servicio sin health check:
\`\`\`
Servicio: {nombre}
Path: /health (o /api/health, /healthz)
Interval: 30s
Timeout: 10s
Retries: 3
Start Period: 60s
\`\`\`

### Limites de Recursos
| Servicio | Limite Actual | Recomendado | Razón |
|----------|--------------|-------------|-------|
| {nombre} | {ninguno/actual} | {recomendado} | {basado en uso} |

### Brechas de Alertas
| Alerta | Estado | Recomendado |
|--------|--------|-------------|
| Crash de contenedor | {configurado/faltante} | Notificación Coolify |
| Disco > 85% | {configurado/faltante} | Cron + webhook |
| RAM > 90% | {configurado/faltante} | Cron + webhook |
| Fallo de backup | {configurado/faltante} | Notificación Coolify |
| Expiración SSL | {configurado/faltante} | Uptime Kuma |
```

### Paso 5: Optimizar Red

```
──────────────────────────────────────────────────────────────
OPTIMIZACIÓN DE RED
──────────────────────────────────────────────────────────────

### Configuración Traefik
| Ajuste | Actual | Recomendado |
|--------|--------|-------------|
| Compresión | {on/off} | Habilitar gzip/brotli |
| Rate limiting | {on/off} | Habilitar para APIs publicas |
| Limites de conexión | {valor} | Ajustar según trafico |
| Access logs | {on/off} | Habilitar para depuración |

### Configuración de Compresión
\`\`\`yaml
# Middleware Traefik para compresión
http:
  middlewares:
    compress:
      compress:
        excludedContentTypes:
          - "text/event-stream"
\`\`\`

### Headers de Seguridad
\`\`\`yaml
# Middleware Traefik para headers de seguridad
http:
  middlewares:
    security-headers:
      headers:
        stsSeconds: 31536000
        stsIncludeSubdomains: true
        contentTypeNosniff: true
        frameDeny: true
        browserXssFilter: true
        referrerPolicy: "strict-origin-when-cross-origin"
\`\`\`

### Optimización DNS
| Ajuste | Actual | Recomendado |
|--------|--------|-------------|
| TTL | {valor} | 300s (prod), 60s (durante migración) |
| CDN | {ninguno/Cloudflare} | Cloudflare (plan gratuito) para activos estáticos |
| Proxy | {directo/proxied} | Proxy Cloudflare para protección DDoS |
```

### Paso 6: Reporte Final

```
══════════════════════════════════════════════════════════════
REPORTE DE OPTIMIZACIÓN
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
MEJORAS APLICADAS
──────────────────────────────────────────────────────────────

| Categoría | Antes | Después | Mejora |
|-----------|-------|---------|--------|
| Tiempo de build | {antes} | {despues} | {reduccion %} |
| Tamaño de imagen | {antes} | {despues} | {reduccion %} |
| Uso de disco | {antes} | {despues} | {liberado} |
| Uso de memoria | {antes} | {despues} | {liberado} |

──────────────────────────────────────────────────────────────
RESUMEN DE RECOMENDACIONES
──────────────────────────────────────────────────────────────

### Inmediato (hacer ahora)
- [ ] {recomendacion con alto impacto, bajo esfuerzo}

### Corto plazo (esta semana)
- [ ] {recomendacion con impacto medio}

### Largo plazo (este mes)
- [ ] {recomendacion que requiere planificación}

──────────────────────────────────────────────────────────────
COMANDOS DE MONITOREO
──────────────────────────────────────────────────────────────

# Verificación rápida de salud
docker ps --format "{{.Names}}: {{.Status}}" | sort

# Resumen de recursos
docker stats --no-stream

# Uso de disco
docker system df

# Limpieza (segura)
docker system prune -f
docker image prune -f --filter "until=72h"
```
