---
description: Pruebas de aceptación automatizadas con Claude in Chrome
argument-hint: --scope=<story|epic|sprint|task> --id=<target-id> [--resume|--record-gif|--dry-run]
---

# QA Recette - Pruebas de Aceptación Automatizadas

Ejecuta pruebas de aceptación automatizadas (recette) en aplicaciones web utilizando Claude in Chrome para la automatización del navegador. Este sistema implementa la **Regla de Oro**: Un bug corregido NUNCA debe reaparecer.

## Argumentos

**$ARGUMENTS**

- `--scope=<type>`: Alcance de las pruebas (story, epic, sprint, task)
- `--id=<target-id>`: Identificador objetivo (ej: US-001, EPIC-01, Sprint-3)
- `--resume=<session-id>`: Reanudar desde una sesión anterior
- `--record-gif`: Grabar GIF de la ejecución
- `--dry-run`: Generar plan sin ejecutar pruebas
- `--base-url=<url>`: Sobrescribir URL base

## Características Principales

| Característica | Descripción |
|----------------|-------------|
| **Planes Exhaustivos** | Genera planes de prueba exhaustivos desde criterios de aceptación |
| **Automatización de Navegador** | Usa Claude in Chrome para pruebas reales de navegador |
| **Recuperación de Sesión** | Reanudación basada en checkpoints para sesiones interrumpidas |
| **Regla de Oro** | Generación automática de pruebas de regresión para todos los errores |
| **Documentación Viva** | Mantiene documentación de pruebas con trazabilidad |
| **Detección de Regresiones** | Compara ejecuciones para detectar regresiones |

## Requisitos Previos

1. **Extensión Claude in Chrome**: Versión 1.0.36 o superior
2. **Navegador Chrome**: Abierto con la extensión activa
3. **Claude Code**: Iniciado con el flag `--chrome` o comando `/chrome`

```bash
# Iniciar Claude Code con soporte Chrome
claude --chrome

# O activar Chrome en una sesión existente
/chrome
```

## Modo Plan

> **El modo plan es obligatorio.** Antes de ejecutar, Claude activa el modo plan para analizar el código impactado, proponer un plan de implementación y esperar tu validación antes de realizar cualquier cambio.

## Proceso

### 1. Verificación

El comando primero verifica que el MCP Chrome esta disponible:

```
┌─────────────────────────────────────────┐
│  1. check_chrome_mcp()                  │
│     - MCP claude-in-chrome presente?    │
│     - Extensión conectada?              │
│     - Permisos del sitio OK?            │
└─────────────────────────────────────────┘
```

### 2. Generación del Plan de Pruebas

Genera un plan de pruebas completo que cubre:

| Categoría | Descripción |
|-----------|-------------|
| `acceptance_criteria_validation` | Pruebas para cada AC |
| `edge_cases` | Condiciones limite |
| `error_scenarios` | Manejo de errores |
| `ui_ux_verification` | Consistencia UI/UX |
| `performance_checks` | Tiempos de carga |
| `security_basics` | XSS, CSRF, inyección |

### 3. Ejecución de Pruebas

Cada prueba se ejecuta via Chrome:

```
Test TC-001
├── Paso 1: navigate → /login
├── Paso 2: type → #email = "user@test.com"
├── Paso 3: click → button[type='submit']
└── Aserciones
    ├── url_matches → ^.*/dashboard$
    └── element_visible → .welcome-message
```

### 4. Error → Prueba → Regresión

Cuando se detecta un error:

```
1. Error detectado durante recette
         │
         ▼
2. Clasificación (visual, interaction, validation, logic, security, API)
         │
         ▼
3. Generar pruebas según tipo:
   - Logic/Validation → Prueba unitaria
   - API/Service → Prueba funcional
   - Flujo de usuario → Feature Behat
         │
         ▼
4. Agregar al registro de regresión con tag @regression
         │
         ▼
5. Corregir el bug (workflow TDD)
         │
         ▼
6. Verificar: todas las pruebas de regresión pasan
```

## Ejemplos Rápidos

```bash
# Probar una story especifica
/bear-qa:recette --scope=story --id=US-001

# Probar todas las stories de un sprint
/bear-qa:recette --scope=sprint --id=Sprint-3

# Dry run para ver el plan de pruebas
/bear-qa:recette --scope=story --id=US-001 --dry-run

# Reanudar una sesión interrumpida
/bear-qa:recette --scope=story --id=US-001 --resume=REC-20260130-143022

# Grabar ejecución en GIF
/bear-qa:recette --scope=story --id=US-001 --record-gif
```

## Recuperación de Sesión

Las sesiones se guardan después de cada prueba:

```yaml
# .recette/sessions/{session-id}/state.yaml
session:
  id: "REC-20260130-143022"
  status: "paused"

progress:
  current_test_index: 5
  tests:
    total: 15
    passed: 4
    failed: 1
    pending: 10

recovery:
  resumable: true
  resume_from:
    test_id: "TC-005"
    step_index: 0
```

Para reanudar:

```bash
/bear-qa:recette --scope=story --id=US-001 --resume=REC-20260130-143022
```

## Registro de Regresión

Todos los errores detectados se registran:

```yaml
# .recette/regression/registry.yaml
entries:
  - id: "REG-001"
    error_id: "ERR-001"
    source:
      scope: "story"
      target_id: "US-001"
    generated_tests:
      - type: "unit"
        path: "tests/Unit/Auth/LoginErrorTest.php"
      - type: "behat"
        path: "features/auth/login_error.feature"
    fix:
      status: "verified"
```

## Estructura de Salida

```
.recette/
├── plans/              # Planes de prueba (YAML)
│   └── story-US-001-plan.yaml
├── sessions/           # Estados de sesión
│   └── REC-20260130-143022/
│       ├── state.yaml
│       ├── screenshots/
│       ├── checkpoints/
│       └── logs/
├── regression/         # Suite de regresión
│   ├── registry.yaml
│   └── tests/
│       ├── Unit/
│       ├── Functional/
│       └── Behat/
├── metrics/            # Datos historicos
│   └── history.jsonl
└── reports/            # Reportes generados
    └── REC-20260130-143022-report.md
```

## Comandos Relacionados

| Comando | Descripción |
|---------|-------------|
| `/bear-qa:fix` | Corregir bugs de una sesión |
| `/bear-qa:status` | Mostrar estado de sesión |
| `/bear-qa:regression` | Ver pruebas de regresión |
| `/bear-qa:status --report` | Generar reporte |
| `/bear-gate:check story` | Validar AC de una story |

## Capacidades de Chrome

| Categoría | Acciones |
|-----------|----------|
| **Navegación** | navigate, back, forward, refresh |
| **Interacción** | click, type, fill_form, scroll, hover |
| **Lectura** | Estado DOM, texto de elemento, atributos |
| **Depuración** | Logs de consola, peticiones de red, errores |
| **Captura** | Screenshot, grabación GIF |

## Mensajes de Error

| Error | Solución |
|-------|----------|
| "MCP no detectado" | Ejecutar `claude --chrome` o `/chrome` |
| "Extensión no conectada" | Abrir Chrome, verificar extensión |
| "Permiso requerido" | Autorizar extensión en el dominio |
| "Versión obsoleta" | Actualizar extensión Chrome a v1.0.36+ |

## Mejores Prácticas

1. **Comenzar con dry-run**: Verificar el plan de pruebas antes de ejecutar
2. **Usar scopes específicos**: Probar stories individualmente para mejor seguimiento
3. **Revisar regresiones**: Consultar `.recette/regression/` después de cada ejecución
4. **Activar grabación GIF**: Para depurar fallos complejos
5. **Mantener URL base**: Configurar en el plan para pruebas consistentes

## Siguiente paso

```
╔══════════════════════════════════════════════════════════╗
║                    SIGUIENTE PASO                        ║
╠══════════════════════════════════════════════════════════╣
║                                                          ║
║  Si se encontraron bugs:                                 ║
║  → /bear-qa:fix                                               ║
║    Corrección automatizada de bugs                       ║
║  → /bear-qa:tdd                                               ║
║    Corrección con enfoque TDD                            ║
║                                                          ║
║  Si todos los tests pasan:                               ║
║  → /bear-qa:status --report                                            ║
║    Generar el informe de recette                         ║
║  → /bear-project:backlog move story done                               ║
║    Marcar la story como terminada                        ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
```
