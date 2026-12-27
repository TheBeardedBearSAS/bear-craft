# Auditoría completa de conformidad Flutter

## Argumentos

$ARGUMENTS (opcional: ruta del proyecto a analizar)

## Modo plan

> El modo plan se activa automáticamente cuando el alcance abarca varios módulos o requiere una investigación transversal.

## MISIÓN

Realizar una auditoría completa de conformidad del proyecto Flutter orquestando las 4 comprobaciones principales: arquitectura, calidad del código, tests y seguridad. Producir un informe consolidado con una puntuación global sobre 100.

### Paso 1: preparación de la auditoría

Preparar el entorno de auditoría:
- [ ] Identificar la ruta del proyecto a auditar
- [ ] Verificar la presencia de los archivos de configuración (pubspec.yaml, analysis_options.yaml)
- [ ] Listar los directorios principales (lib/, test/, android/, ios/, etc.)
- [ ] Identificar la estructura del proyecto y la versión de Flutter

**Nota**: si se proporciona $ARGUMENTS, usarlo como ruta del proyecto; si no, el directorio actual.

### Paso 2: auditoría de arquitectura (25 puntos)

Ejecutar la comprobación completa de la arquitectura:

**Comando**: usar el comando `/bear-flutter:check architecture` o seguir manualmente los pasos de `${CLAUDE_PLUGIN_ROOT}/references/flutter/checks/architecture.md`

**Criterios evaluados**:
- Organización en capas Clean Architecture (6 pts)
- Separación Domain/Data/Presentation (6 pts)
- Inyección de dependencias (get_it, injectable, riverpod) (4 pts)
- Estructura modular por funcionalidad (4 pts)
- Principios SOLID en la arquitectura (3 pts)
- Utilidades Core/Shared (2 pts)

**Referencia**: `${CLAUDE_PLUGIN_ROOT}/references/flutter/checks/architecture.md`

### Paso 3: auditoría de calidad del código (25 puntos)

Ejecutar la comprobación de calidad del código:

**Comando**: usar el comando `/bear-flutter:check code-quality` o seguir manualmente los pasos de `${CLAUDE_PLUGIN_ROOT}/references/flutter/checks/code-quality.md`

**Criterios evaluados**:
- Convenciones Effective Dart (5 pts)
- Flutter analyze (cero warnings) (5 pts)
- Rigor del linting y de analysis_options (4 pts)
- Principios KISS/DRY/YAGNI (4 pts)
- Documentación con comentarios /// (4 pts)
- Gestión de errores (3 pts)

**Referencia**: `${CLAUDE_PLUGIN_ROOT}/references/flutter/checks/code-quality.md`

### Paso 4: auditoría de tests (25 puntos)

Ejecutar la comprobación de los tests:

**Comando**: usar el comando `/bear-flutter:check testing` o seguir manualmente los pasos de `${CLAUDE_PLUGIN_ROOT}/references/flutter/checks/testing.md`

**Criterios evaluados**:
- Cobertura de código (7 pts)
- Tests unitarios de domain y data (6 pts)
- Tests de widgets para la UI (4 pts)
- Tests de integración (3 pts)
- Calidad de los tests y patrón AAA (3 pts)
- Mocks (mockito/mocktail) y fixtures (2 pts)

**Referencia**: `${CLAUDE_PLUGIN_ROOT}/references/flutter/checks/testing.md`

### Paso 5: auditoría de seguridad (25 puntos)

Ejecutar la comprobación de seguridad:

**Comando**: usar el comando `/bear-flutter:check security` o seguir manualmente los pasos de `${CLAUDE_PLUGIN_ROOT}/references/flutter/checks/security.md`

**Criterios evaluados**:
- Secretos y credenciales en el código (6 pts)
- Seguridad de red (HTTPS, SSL/TLS) (5 pts)
- Almacenamiento de datos sensibles (flutter_secure_storage) (4 pts)
- Vulnerabilidades de las dependencias (4 pts)
- Permisos de plataforma (Android/iOS) (3 pts)
- Validación de entradas (2 pts)
- Ofuscación en release (1 pt)

**Referencia**: `${CLAUDE_PLUGIN_ROOT}/references/flutter/checks/security.md`

### Paso 6: consolidación y puntuación global

Calcular la puntuación global y producir el informe consolidado:
- [ ] Sumar las 4 puntuaciones (máximo 100 puntos)
- [ ] Identificar las categorías críticas (<50 %)
- [ ] Listar todos los problemas críticos transversales
- [ ] Priorizar las acciones por impacto y esfuerzo
- [ ] Producir el informe consolidado final

**Escala de calificación**:
- 90-100: Excelente - proyecto de referencia
- 75-89: Muy bueno - algunas mejoras menores
- 60-74: Aceptable - requiere mejoras
- 40-59: Insuficiente - requiere una refactorización importante
- 0-39: Crítico - requiere una revisión completa

### Paso 7: recomendaciones y plan de acción

Producir las recomendaciones finales:
- [ ] Identificar las 3 acciones prioritarias de todas las categorías
- [ ] Estimar el esfuerzo (Bajo/Medio/Alto) de cada acción
- [ ] Estimar el impacto (Bajo/Medio/Alto) de cada acción
- [ ] Proponer un orden de implementación
- [ ] Sugerir victorias rápidas (alta relación impacto/esfuerzo)

## FORMATO DE SALIDA

```
AUDITORÍA DE CONFORMIDAD FLUTTER - INFORME COMPLETO
=============================================

PUNTUACIÓN GLOBAL: XX/100

NIVEL DE CONFORMIDAD: [Excelente/Muy bueno/Aceptable/Insuficiente/Crítico]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

PUNTUACIONES POR CATEGORÍA:

ARQUITECTURA       : XX/25  [██████████░░░░░░░░░░] XX%
CALIDAD DEL CÓDIGO : XX/25  [██████████░░░░░░░░░░] XX%
TESTS              : XX/25  [██████████░░░░░░░░░░] XX%
SEGURIDAD          : XX/25  [██████████░░░░░░░░░░] XX%

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

PUNTOS FUERTES GLOBALES:
1. [Punto fuerte identificado en varias categorías]
2. [Otro punto fuerte importante]
3. [Tercer punto fuerte]

MEJORAS GLOBALES:
1. [Mejora transversal menor]
2. [Otra mejora recomendada]
3. [Tercera mejora]

PROBLEMAS CRÍTICOS:
1. [Problema crítico n.º 1 - categoría afectada]
2. [Problema crítico n.º 2 - categoría afectada]
3. [Problema crítico n.º 3 - categoría afectada]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

DETALLES POR CATEGORÍA:

┌─────────────────────────────────────────────┐
│ ARQUITECTURA (XX/25)                        │
└─────────────────────────────────────────────┘

Subpuntuaciones:
  • Capas Clean Architecture     : XX/6
  • Separación de capas          : XX/6
  • Inyección de dependencias    : XX/4
  • Módulos por funcionalidad    : XX/4
  • Principios SOLID             : XX/3
  • Utilidades Core/Shared       : XX/2

Puntos fuertes:
- [Puntos fuertes de arquitectura]

Problemas:
- [Problemas de arquitectura]

[Secciones similares para calidad del código, tests y seguridad...]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

TOP 3 DE ACCIONES PRIORITARIAS (TODAS LAS CATEGORÍAS):

1. CRÍTICA - [Acción n.º 1]
   Categoría : [Arquitectura/Calidad/Tests/Seguridad]
   Impacto   : [Alto/Medio/Bajo]
   Esfuerzo  : [Alto/Medio/Bajo]
   Prioridad : INMEDIATA

   Descripción detallada:
   [Explicación del problema y solución propuesta]

   Archivos afectados:
   - [archivo:línea]

   Ejemplo de corrección:
   [Código o comando de corrección]

2. IMPORTANTE - [Acción n.º 2]
   [Mismo formato...]

3. RECOMENDADA - [Acción n.º 3]
   [Mismo formato...]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

VICTORIAS RÁPIDAS (impacto alto / esfuerzo bajo):

- [Victoria rápida n.º 1] - Categoría: [X] - Impacto: [X] - Esfuerzo: [X]
- [Victoria rápida n.º 2] - Categoría: [X] - Impacto: [X] - Esfuerzo: [X]
- [Victoria rápida n.º 3] - Categoría: [X] - Impacto: [X] - Esfuerzo: [X]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

PLAN DE ACCIÓN RECOMENDADO:

SEMANA 1 (inmediato):
- [ ] [Acción crítica n.º 1]
- [ ] [Victoria rápida prioritaria]

SEMANAS 2-4 (corto plazo):
- [ ] [Acción importante n.º 2]
- [ ] [Otras victorias rápidas]

MESES 2-3 (medio plazo):
- [ ] [Acción recomendada n.º 3]
- [ ] [Mejoras progresivas]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

RESUMEN EJECUTIVO:

[Párrafo resumen sobre el estado global del proyecto, sus principales
fortalezas y debilidades, y la trayectoria recomendada para mejorar la
conformidad. Indicar si el proyecto está listo para producción,
requiere correcciones o necesita refactorización.]

Recomendación general: [Listo para producción / Correcciones menores /
Refactorización importante / Revisión completa necesaria]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## NOTAS IMPORTANTES

- Este comando orquesta las 4 auditorías especializadas
- Usar Docker para todas las herramientas de análisis
- Aportar ejemplos concretos con archivo:línea para cada problema
- Priorizar las acciones según la matriz impacto/esfuerzo
- Los problemas de seguridad son SIEMPRE la máxima prioridad
- Proponer correcciones automatizables (scripts, hooks pre-commit)
- El informe debe ser accionable, no solo descriptivo
- Adaptar las recomendaciones al contexto de negocio del proyecto
