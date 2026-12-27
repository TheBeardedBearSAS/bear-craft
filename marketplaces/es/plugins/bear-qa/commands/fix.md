---
description: Corrección automatizada de bugs identificados por QA Recette
argument-hint: --session=<session-id> [--dry-run|--skip-fix|--severity=<level>|--auto-commit]
---

# QA Recette Fix - Corrección Automatizada de Bugs

Complemento de `/bear-qa:recette`. Lee un informe/sesion de recette, refina cada error para hacerlo procesable, genera documentos de gestión de proyecto (stories BMAD, backlog, sprint), luego lanza la corrección TDD para cada bug. Implementa la **Regla de Oro**: Un bug corregido NUNCA debe reaparecer.

## Argumentos

**$ARGUMENTS**

- `--session=<id>` : ID de sesión recette (ej: REC-20260130-143022) **[requerido]**
- `--dry-run` : Refinar errores y generar documentos BMAD sin corregir
- `--severity=<level>` : Filtrar por severidad minima (critical, high, medium, low)
- `--skip-fix` : Generar solo documentos, sin corrección TDD
- `--auto-commit` : Commit automático después de cada bug corregido

## Modo Plan

> **El modo plan es obligatorio.** Antes de ejecutar, Claude activa el modo plan para analizar el código impactado, proponer un plan de implementación y esperar tu validación antes de realizar cualquier cambio.

## Características Principales

| Característica | Descripción |
|----------------|-------------|
| **Refinamiento de Errores** | Analiza la causa raíz, reproduce via Chrome si disponible |
| **Agrupamiento Inteligente** | Deduplica errores por causa raíz común |
| **Documentos BMAD** | Genera bug stories, actualiza backlog y sprint |
| **Corrección TDD** | Workflow RED → GREEN → REFACTOR para cada bug |
| **Tests de Regresión** | Generación automática y actualización del registro |
| **Seguimiento de Progreso** | fix-state.yaml para reanudación y monitoreo |

## Proceso en 7 Fases

```
Sesión recette (.recette/sessions/{id}/)
        |
        v
  Fase 1: Cargar la sesión y los errores
        |
        v
  Fase 2: Refinar las descripciones de errores
        |     - Reproducir via Chrome si necesario
        |     - Identificar la causa raíz
        |     - Clasificar severidad
        |
        v
  Fase 3: Agrupar por causa raíz
        |     - Deduplicacion
        |     - Priorización
        |
        v
  Fase 4: Generar los documentos BMAD
        |     - Bug stories (US-XXX-bug-YYY)
        |     - Actualización del backlog
        |     - Actualización de sprint-status.yaml
        |
        v
  Fase 5: Corrección TDD por bug
        |     - RED: test que reproduce el bug
        |     - GREEN: corrección minima
        |     - REFACTOR: mejora
        |
        v
  Fase 6: Verificación
        |     - Todos los tests pasan
        |     - Tests de regresión generados
        |     - Registro de regresión actualizado
        |
        v
  Fase 7: Informe de síntesis
```

### Fase 1: Carga de la Sesión

```
┌─────────────────────────────────────────┐
│  1. load_session(session_id)            │
│     - Leer .recette/sessions/{id}/      │
│     - Cargar state.yaml                 │
│     - Extraer los errores (failed)      │
│     - Cargar screenshots/logs asociados │
└─────────────────────────────────────────┘
```

### Fase 2: Refinamiento de Errores

Para cada error detectado:

1. Releer el screenshot/log del error en la sesión
2. Si el Chrome MCP esta disponible: reproducir el error para confirmar
3. Analizar el código fuente para identificar la causa raíz
4. Reformular la descripción con: comportamiento actual, comportamiento esperado, archivos afectados, causa raíz supuesta

**Matriz de severidad:**

| Tipo error | Impacto usuario | Frecuencia | Severidad |
|------------|-----------------|------------|-----------|
| security | Cualquiera | Cualquiera | critical |
| logic | Bloqueante | Cualquiera | critical |
| logic | No bloqueante | Frecuente | high |
| validation | Bloqueante | Cualquiera | high |
| validation | No bloqueante | Rara | medium |
| interaction | Cualquiera | Cualquiera | high |
| visual | Degradación mayor | Cualquiera | medium |
| visual | Cosmético | Cualquiera | low |
| api | Error 5xx | Cualquiera | critical |
| api | Error 4xx inesperado | Cualquiera | high |

### Fase 3: Agrupamiento por Causa Raíz

Varios errores de recette pueden tener la misma causa raíz:

- Error de validación de formulario + error de visualización de mensaje = mismo componente de validación
- Error API en 3 endpoints = mismo middleware de autenticación

El agrupamiento crea **una sola bug story** por causa raíz en lugar de una por error.

### Fase 4: Generación de Documentos BMAD

Para cada bug agrupado:

1. Generar la bug story desde el template `bug-story.md`
2. Agregar al `.bmad/sprint-status.yaml` con status `ready-for-dev`
3. Si hay un sprint activo: agregar al sprint actual
4. Si no: agregar al backlog

### Fase 5: Corrección TDD

Para cada bug story (por orden de severidad):

```
┌──────────────────────────────────────────────┐
│  BUG-001 (critical)                          │
│                                              │
│  1. RED   : Escribir test que reproduce el   │
│             bug → Ejecutar → DEBE fallar     │
│                                              │
│  2. GREEN : Corrección minima del código     │
│             → Ejecutar → DEBE pasar          │
│             → Todos los tests → no-regresion │
│                                              │
│  3. REFACTOR : Mejorar si necesario          │
│             → Generar test de regresión      │
│             → Actualizar registro            │
│             → Actualizar fix-state.yaml      │
│                                              │
│  4. COMMIT (si --auto-commit)                │
│     fix({modulo}): {desc} [recette:{session}]│
└──────────────────────────────────────────────┘
```

**Tipos de tests generados según clasificación:**

| Tipo error | Test unitario | Test funcional | Feature Behat |
|------------|:---:|:---:|:---:|
| logic | X | | |
| validation | X | X | |
| api | | X | |
| interaction | | | X |
| visual | | | X |
| security | X | X | |

### Fase 6: Verificación

1. Ejecutar todos los tests del proyecto
2. Verificar que los tests de regresión generados están en `.recette/regression/tests/`
3. Verificar que el registro `.recette/regression/registry.yaml` esta actualizado
4. Verificar que el fix-state.yaml refleja el estado correcto

### Fase 7: Informe de Síntesis

Genera un informe resumen con:

- Número total de errores procesados
- Número de bugs agrupados (después de deduplicacion)
- Correcciones exitosas / fallidas / ignoradas
- Tests de regresión generados
- Commits realizados (si `--auto-commit`)

## Estado de Progreso (fix-state.yaml)

```yaml
# .recette/sessions/{id}/fix-state.yaml
session_id: "REC-20260130-143022"
started_at: "2026-01-31T10:00:00"
status: "in-progress"  # pending | in-progress | completed | paused

errors:
  total: 8
  grouped: 5
  refined: 5
  fixed: 3
  skipped: 0
  remaining: 2

bugs:
  - id: "BUG-001"
    error_ids: ["ERR-001", "ERR-003"]
    severity: critical
    title: "Autenticacion falla despues de timeout de sesion"
    story_id: "US-042-bug-001"
    status: "fixed"  # pending | refining | documented | fixing | fixed | skipped
    tdd_phase: "refactor"
    fix_commit: "abc1234"
    regression_test: "tests/Functional/Auth/SessionTimeoutTest.php"

  - id: "BUG-002"
    error_ids: ["ERR-002"]
    severity: high
    title: "Formulario de contacto no muestra errores de validacion"
    story_id: "US-042-bug-002"
    status: "fixing"
    tdd_phase: "green"
    fix_commit: null
    regression_test: null

current_bug: "BUG-002"
resume_from:
  bug_id: "BUG-002"
  phase: "green"
```

## Ejemplos

```bash
# Corregir todos los bugs de una sesión recette
/bear-qa:fix --session=REC-20260130-143022

# Dry run: refinar y documentar sin corregir
/bear-qa:fix --session=REC-20260130-143022 --dry-run

# Corregir solo bugs críticos y altos
/bear-qa:fix --session=REC-20260130-143022 --severity=high

# Generar documentos BMAD sin lanzar el TDD
/bear-qa:fix --session=REC-20260130-143022 --skip-fix

# Corregir con commit automático
/bear-qa:fix --session=REC-20260130-143022 --auto-commit
```

## Estructura de Salida

```
.recette/sessions/{session-id}/
├── state.yaml              # Estado de la sesión recette
├── fix-state.yaml          # Estado de progreso de correcciones
├── screenshots/            # Capturas de pantalla de errores
└── logs/                   # Logs detallados

.bmad/stories/
├── US-042-bug-001.md       # Bug story BMAD
├── US-042-bug-002.md
└── ...

.recette/regression/
├── registry.yaml           # Registro actualizado
└── tests/
    ├── Unit/
    ├── Functional/
    └── Behat/
```

## Comandos Relacionados

| Comando | Descripción |
|---------|-------------|
| `/bear-qa:recette` | Ejecutar pruebas de aceptación |
| `/bear-qa:status` | Mostrar estado de sesión |
| `/bear-qa:regression` | Ver tests de regresión |
| `/bear-qa:status --report` | Generar informe |

## Mensajes de Error

| Error | Solución |
|-------|----------|
| "Sesión no encontrada" | Verifique el ID de sesión en `.recette/sessions/` |
| "Sin errores en la sesión" | La sesión no tiene errores a corregir |
| "sprint-status.yaml no encontrado" | Inicialice BMAD con `/bear-workflow:init` |
| "Test RED no falla" | El bug puede que ya no exista, verificar manualmente |

## Mejores Prácticas

1. **Comenzar con dry-run** : Verificar errores refinados y documentos antes de corregir
2. **Priorizar por severidad** : Comenzar por los bugs críticos
3. **Validar agrupamientos** : Verificar que los errores agrupados comparten la misma causa
4. **Revisar stories** : Verificar las bug stories generadas antes de lanzar el TDD
5. **Usar auto-commit** : Para mantener un historial limpio de correcciones

## Siguiente paso

```
╔══════════════════════════════════════════════════════════╗
║                    SIGUIENTE PASO                        ║
╠══════════════════════════════════════════════════════════╣
║                                                          ║
║  → /bear-qa:recette                                           ║
║    Re-testear después de las correcciones                ║
║                                                          ║
║  Ver también:                                            ║
║  • /bear-qa:regression — Verificar tests de regresión         ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
```
