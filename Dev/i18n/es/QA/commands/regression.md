---
description: "Ver y gestionar el registro de tests de regresión QA Recette"
argument-hint: "[--list|--stats|--check] [--status=<active|verified|obsolete>] [--source=<story-id>]"
---

# QA Recette Regression - Registro de Tests de Regresión

Ver y gestionar el registro de tests de regresión. Navegar por los tests registrados, verificar puntuaciones de estabilidad y detectar violaciones de la Regla de Oro. Implementa la **Regla de Oro**: Un bug corregido NUNCA debe reaparecer.

## Argumentos

**$ARGUMENTS**

- `--list` : Listar todos los tests de regresión del registro
- `--stats` : Mostrar puntuación de estabilidad y análisis de tendencia
- `--check` : Ejecutar tests de regresión y detectar violaciones
- `--status=<status>` : Filtrar por estado (active, verified, obsolete)
- `--source=<id>` : Filtrar por story/sprint de origen (ej: US-001)
- `--trend` : Mostrar datos de tendencia histórica
- `--format=<type>` : Formato de salida (table, yaml, json) — defecto: table

## Características Principales

| Característica | Descripción |
|----------------|-------------|
| **Navegación del Registro** | Listar todos los tests de regresión con metadatos |
| **Puntuación de Estabilidad** | Puntuación de 0-100 basada en tasa de éxito de tests |
| **Análisis de Tendencia** | Tendencia histórica de estabilidad de regresión |
| **Verificación Regla de Oro** | Alerta sobre fallos de tests de regresión |
| **Filtrado por Origen** | Filtrar tests por story o sprint de origen |
| **Gestión de Estados** | Seguir tests activos, verificados y obsoletos |

## Proceso

### 1. Carga del Registro

```
┌─────────────────────────────────────────┐
│  1. load_registry()                     │
│     - Leer .recette/regression/         │
│       registry.yaml                     │
│     - Cargar metadatos de tests         │
│     - Aplicar filtros                   │
└─────────────────────────────────────────┘
```

### 2. Lista del Registro (--list)

```
┌──────────┬─────────────────────────────────┬──────────┬──────────────────────────────┬──────────┐
│ ID       │ Error                           │ Origen   │ Ruta del Test                │ Estado   │
├──────────┼─────────────────────────────────┼──────────┼──────────────────────────────┼──────────┤
│ REG-001  │ Validación login no mostrada    │ US-001   │ tests/Unit/Auth/LoginTest.php │ verified │
│ REG-002  │ Timeout API en /api/users       │ US-001   │ tests/Func/Api/UsersTest.php  │ active   │
│ REG-003  │ Error calculo total carrito     │ US-015   │ tests/Unit/Cart/TotalTest.php │ active   │
└──────────┴─────────────────────────────────┴──────────┴──────────────────────────────┴──────────┘
```

### 3. Puntuación de Estabilidad (--stats)

```
Puntuación de Estabilidad de Regresión: 94/100

  Desglose:
    Tests activos:     12
    Tests verificados:  8
    Tests obsoletos:    2
    Total:             22

  Ultimas 5 ejecuciones:
    ████████████████████  100% (2026-02-01)
    ████████████████░░░░   88% (2026-01-31)
    ████████████████████  100% (2026-01-30)
    ████████████████████  100% (2026-01-29)
    ██████████████░░░░░░   75% (2026-01-28)

  Tendencia: ↑ Mejorando (+6 pts en 5 ejecuciones)
```

### 4. Verificación Regla de Oro (--check)

```
Verificación Regla de Oro: 1 VIOLACIÓN DETECTADA

  ⚠ REG-002: Timeout API en /api/users
    Origen:  US-001
    Test:    tests/Functional/Api/UsersTest.php
    Estado:  FALLANDO (pasaba el 2026-01-30)
    Acción:  Bug reaparecido — corrección inmediata requerida

  ✓ REG-001: Validación login — EXITOSO
  ✓ REG-003: Total carrito — EXITOSO
  ...

  Resumen: 11/12 tests activos exitosos (91.7%)
```

## Fuentes de Datos

| Fuente | Ruta | Descripción |
|--------|------|-------------|
| Registro | `.recette/regression/registry.yaml` | Todos los tests de regresión registrados |
| Tests | `.recette/regression/tests/` | Archivos de tests generados |
| Histórico | `.recette/metrics/history.jsonl` | Datos históricos de ejecución |

## Ejemplos

```bash
# Listar todos los tests de regresión
/bear-qa:regression --list

# Mostrar puntuación de estabilidad
/bear-qa:regression --stats

# Ejecutar verificación de regresión (detectar violaciones)
/bear-qa:regression --check

# Filtrar por story de origen
/bear-qa:regression --list --source=US-001

# Filtrar por estado
/bear-qa:regression --list --status=active

# Mostrar tendencia historica
/bear-qa:regression --stats --trend

# Salida en JSON
/bear-qa:regression --list --format=json
```

## Estructura de Salida

```
.recette/regression/
├── registry.yaml          # Registro de tests de regresión
└── tests/
    ├── Unit/              # Tests de regresión unitarios
    ├── Functional/        # Tests de regresión funcionales
    └── Behat/             # Features de regresión Behat

.recette/metrics/
└── history.jsonl          # Datos historicos para análisis de tendencia
```

## Comandos Relacionados

| Comando | Descripción |
|---------|-------------|
| `/bear-qa:recette` | Ejecutar pruebas de aceptación |
| `/bear-qa:fix` | Corregir bugs de una sesión |
| `/bear-qa:status` | Mostrar estado de sesión |
| `/bear-qa:status --report` | Generar informe |

## Mensajes de Error

| Error | Solución |
|-------|----------|
| "Registro no encontrado" | Ejecute `/bear-qa:recette` primero para generar un registro |
| "Sin tests de regresión" | No se detectaron errores en ejecuciones anteriores |
| "Violación de la Regla de Oro" | Un bug reapareció — ejecute `/bear-qa:fix` |
| "Archivo histórico faltante" | Ejecute al menos 2 sesiones recette para tendencias |

## Mejores Prácticas

1. **Verifique regularmente** : Ejecute `--check` antes de cada despliegue
2. **Monitoree tendencias** : Use `--stats --trend` para seguir la estabilidad
3. **Corrija violaciones inmediatamente** : Las violaciones indican bugs reintroducidos
4. **Limpie tests obsoletos** : Marque como obsoletos los tests de funcionalidades eliminadas
5. **Filtre por origen** : Examine los tests de regresión por story para análisis dirigido

## Siguiente paso

```
╔══════════════════════════════════════════════════════════╗
║                    SIGUIENTE PASO                        ║
╠══════════════════════════════════════════════════════════╣
║                                                          ║
║  → /bear-qa:recette                                           ║
║    Lanzar una nueva sesión de recette                    ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
```
