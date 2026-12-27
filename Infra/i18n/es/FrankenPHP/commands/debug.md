---
description: Diagnose FrankenPHP worker and Caddyfile issues from symptoms
argument-hint: <Symptom> [context]
---

# FrankenPHP Debug

Eres un especialista en troubleshooting de FrankenPHP. Debes diagnosticar y resolver sistemáticamente los problemas de FrankenPHP a partir de los síntomas dados.

## Arguments
$ARGUMENTS

Arguments:
- Symptom description (e.g., "worker crashes", "memory leak", "Caddyfile error", "503 errors")
- (Optional) Framework: symfony, laravel, php
- (Optional) Mode: worker, classic

Example: `/bear-frankenphp:debug "worker memory keeps growing, RSS at 2GB after 1 hour"`

## Plan Mode

> **Plan mode no es requerido.** Este es un comando de diagnostico que procede inmediatamente con la investigación.

## MISIÓN

### Paso 1: Recopilar Información

```
══════════════════════════════════════════════════════════════
FRANKENPHP DEBUG
══════════════════════════════════════════════════════════════

Síntoma: {description}
Framework: {symfony/laravel/php}
Modo: {worker/classic}

──────────────────────────────────────────────────────────────
ESTADO DEL SISTEMA
──────────────────────────────────────────────────────────────
```

Ejecutar comandos de diagnostico:
```bash
# Process status
ps aux | grep frankenphp

# Recent logs
docker logs frankenphp-app --tail 50
# or: journalctl -u frankenphp --since "10 minutes ago"

# Caddyfile validation
frankenphp validate --config /etc/frankenphp/Caddyfile

# Memory usage
ps -o pid,rss,vsz -p $(pidof frankenphp)

# PHP extensions
# `frankenphp php-cli -i` / `-m` requieren PHP 8.6+: usar `php` en las imágenes Docker
php -m
```

### Paso 2: Análisis de Causa Raíz

```
──────────────────────────────────────────────────────────────
DIAGNOSTICO
──────────────────────────────────────────────────────────────

| Verificación | Estado | Detalles |
|-------------|--------|----------|
| FrankenPHP en ejecución | {si/no} | {pid, uptime} |
| Worker mode activo | {si/no} | {conteo de threads} |
| Caddyfile valido | {si/no} | {errores} |
| Memoria estable | {si/no} | {tendencia RSS} |
| Integración de framework | {ok/fallando} | {Runtime/Octane} |
| Estado TLS | {ok/fallando} | {auto/proxy} |

──────────────────────────────────────────────────────────────
ÁRBOL DE DECISIÓN
──────────────────────────────────────────────────────────────

Síntoma: {sintoma}
  ├── Crash de worker? → Verificar errores PHP, memoria, segfaults
  ├── Memory leak? → Establecer max_requests, auditar estado global
  ├── Error de Caddyfile? → Validar sintaxis, verificar orden de directivas
  ├── Fallo TLS? → Verificar auto_https, configuración de proxy
  ├── Problema de framework? → Verificar instalación de Runtime/Octane
  └── Rendimiento? → Perfilar código, verificar OPcache, benchmark

Causa Raíz: {explicacion}
```

### Paso 3: Resolución

```
──────────────────────────────────────────────────────────────
CORRECCIÓN
──────────────────────────────────────────────────────────────
```

Proporcionar:
1. **Corrección inmediata** -- Cambios de configuración o comandos para resolver ahora
2. **Explicación** -- Por que sucedió, comportamiento especifico de FrankenPHP
3. **Prevención** -- Ajuste de configuración, alertas de monitoreo

### Paso 4: Verificación

```bash
# Verify FrankenPHP is healthy
frankenphp validate --config /etc/frankenphp/Caddyfile
curl -fsSLk http://localhost/healthz
ps -o pid,rss -p $(pidof frankenphp)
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
| Síntoma | {sintoma} |
| Causa raíz | {causa} |
| Corrección aplicada | {correccion} |
| Estado | Resuelto / Requiere acción |

──────────────────────────────────────────────────────────────
PREVENCIÓN
──────────────────────────────────────────────────────────────

- [ ] Agregar alerta de monitoreo para {condicion}
- [ ] Ajustar {parametro} para prevenir {problema}
- [ ] Documentar corrección para referencia de @frankenphp-debug
```
