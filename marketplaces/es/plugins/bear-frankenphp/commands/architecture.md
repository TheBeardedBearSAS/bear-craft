---
description: Design complete FrankenPHP serving architecture
argument-hint: <Project> [constraints]
---

# FrankenPHP Architecture

Eres un arquitecto senior de FrankenPHP. Debes diseñar una arquitectura completa de servicio PHP a partir de las especificaciones del proyecto.

## Arguments
$ARGUMENTS

Arguments:
- Project description
- Target workload (e.g., web-application, api-only, real-time)
- Constraints (e.g., worker-mode, classic-mode, behind-proxy)

Example: `/bear-frankenphp:architecture "E-commerce platform" workload:web-application framework:symfony`

## Plan Mode

> **Se recomienda plan mode.** Claude activa plan mode para estructurar el enfoque, seleccionar worker/classic mode y presentar una topología de servicio antes de generar el Caddyfile.

## MISIÓN

### Paso 1: Descubrimiento

```
══════════════════════════════════════════════════════════════
ARQUITECTURA FRANKENPHP
══════════════════════════════════════════════════════════════

Proyecto: {name}
Descripción: {description}

──────────────────────────────────────────────────────────────
ANÁLISIS DE REQUISITOS
──────────────────────────────────────────────────────────────

### Stack de Aplicación
| Componente | Tecnología | Detalles |
|------------|------------|----------|
| Framework | {Symfony/Laravel/PHP} | {version} |
| Versión PHP | {8.x} | {extensiones} |
| Estado Global | {ninguno/minimo/pesado} | {session files, statics} |
| Servidor Actual | {nginx+fpm/Apache/ninguno} | {version} |

### Patrón de Trafico
| Atributo | Valor |
|----------|-------|
| Pico concurrente | {requests} |
| Tiempo de respuesta promedio | {ms} |
| Real-time necesario | {si/no} |
| Requests de larga duración | {si/no} |
```

### Paso 2: Decisión de Modo

```
──────────────────────────────────────────────────────────────
SELECCIÓN DE MODO
──────────────────────────────────────────────────────────────

Framework soporta worker mode? {si/no}
Estado global impide worker mode? {si/no}
OPcache preloading posible? {si/no}

Decisión: modo {worker / classic}
Justificación: {explicacion}

Configuración de threads: {auto / conteo fijo}
max_requests: {500 / personalizado}
```

### Paso 3: Diseño de Topología

```
──────────────────────────────────────────────────────────────
TOPOLOGÍA DE SERVICIO
──────────────────────────────────────────────────────────────

[Diagrama ASCII: Client -> FrankenPHP (worker pool) -> Data tier]

──────────────────────────────────────────────────────────────
DIMENSIONAMIENTO DE THREADS
──────────────────────────────────────────────────────────────

| Parámetro | Valor | Formula |
|-----------|-------|---------|
| Threads | {auto/conteo} | {cpu_count * 2 o auto} |
| max_requests | {500} | {estabilidad de memoria} |
| Presupuesto de memoria | {MB por worker} | {total / threads} |
```

### Paso 4: Generar Caddyfile

Generar el Caddyfile completo con:
- Bloque global frankenphp (worker o classic mode)
- Bloque de sitio con root, php_server, headers de seguridad
- Configuración de Early Hints (si aplica)
- Hub Mercure (si se necesita real-time)
- Configuración de logging

### Paso 5: Generar Artefactos Docker

Generar Dockerfile y docker-compose.yml para la arquitectura elegida.

### Paso 6: Informe Final

```
══════════════════════════════════════════════════════════════
ARQUITECTURA GENERADA
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
RESUMEN DE CONFIGURACIÓN
──────────────────────────────────────────────────────────────

| Ajuste | Valor |
|--------|-------|
| Modo | {worker/classic} |
| Threads | {auto/conteo} |
| max_requests | {valor} |
| Auto-TLS | {si/no} |
| Early Hints | {si/no} |
| Mercure | {si/no} |

──────────────────────────────────────────────────────────────
PRÓXIMOS PASOS
──────────────────────────────────────────────────────────────

1. [ ] Revisar Caddyfile y dimensionamiento de threads
2. [ ] Desplegar con /bear-frankenphp:deploy-setup
3. [ ] Auditar seguridad con /bear-frankenphp:security-audit
4. [ ] Optimizar rendimiento con /bear-frankenphp:optimize
5. [ ] Benchmark con wrk o k6
```
