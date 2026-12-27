# Verificación completa de conformidad React

## Argumentos

$ARGUMENTS (opcional: ruta del proyecto a analizar)

## Modo Plan

> El modo plan se activa automáticamente cuando el alcance abarca varios módulos o requiere una investigación transversal.

## MISIÓN

Realizar una auditoría de conformidad completa del proyecto React orquestando las 4 verificaciones principales: arquitectura, calidad del código, tests y seguridad. Generar un informe consolidado con una puntuación global sobre 100 puntos.

### Paso 1: Preparación de la auditoría

Preparar el entorno de auditoría:
- [ ] Identificar la ruta del proyecto a auditar
- [ ] Verificar la presencia de los archivos de configuración (package.json, tsconfig.json)
- [ ] Listar los directorios principales (src/, tests/, public/, etc.)
- [ ] Identificar la estructura del proyecto y la versión de React

**Nota**: si se proporciona $ARGUMENTS, usarlo como ruta del proyecto; si no, usar el directorio actual.

### Paso 2: Auditoría de arquitectura (25 puntos)

Ejecutar la verificación completa de arquitectura:

**Comando**: usar el comando `/bear-react:check architecture` o seguir manualmente los pasos de `${CLAUDE_PLUGIN_ROOT}/references/react/checks/architecture.md`

**Criterios evaluados**:
- Estructura basada en funcionalidades (6 pts)
- Organización y colocación de componentes (6 pts)
- Patrones de gestión de estado (4 pts)
- Enrutado y navegación (4 pts)
- Separación de módulos compartidos/comunes (3 pts)
- Reglas de dependencias y barrel exports (2 pts)

**Referencia**: `${CLAUDE_PLUGIN_ROOT}/references/react/checks/architecture.md`

### Paso 3: Auditoría de calidad del código (25 puntos)

Ejecutar la verificación de calidad del código:

**Comando**: usar el comando `/bear-react:check code-quality` o seguir manualmente los pasos de `${CLAUDE_PLUGIN_ROOT}/references/react/checks/code-quality.md`

**Criterios evaluados**:
- Modo estricto de TypeScript y seguridad de tipos (5 pts)
- Cumplimiento de ESLint y Prettier (5 pts)
- Patrones React y reglas de hooks (4 pts)
- Principios KISS/DRY/YAGNI (4 pts)
- Convenciones de nomenclatura (4 pts)
- Gestión de errores y error boundaries (3 pts)

**Referencia**: `${CLAUDE_PLUGIN_ROOT}/references/react/checks/code-quality.md`

### Paso 4: Auditoría de tests (25 puntos)

Ejecutar la verificación de tests:

**Comando**: usar el comando `/bear-react:check testing` o seguir manualmente los pasos de `${CLAUDE_PLUGIN_ROOT}/references/react/checks/testing.md`

**Criterios evaluados**:
- Cobertura de código (7 pts)
- Tests unitarios de hooks y utilidades (6 pts)
- Tests de componentes con Testing Library (4 pts)
- Tests de integración (3 pts)
- Calidad de los tests y patrón AAA (3 pts)
- Organización de mocks y fixtures (2 pts)

**Referencia**: `${CLAUDE_PLUGIN_ROOT}/references/react/checks/testing.md`

### Paso 5: Auditoría de seguridad (25 puntos)

Ejecutar la verificación de seguridad:

**Comando**: usar el comando `/bear-react:check security` o seguir manualmente los pasos de `${CLAUDE_PLUGIN_ROOT}/references/react/checks/security.md`

**Criterios evaluados**:
- Prevención de XSS (dangerouslySetInnerHTML) (6 pts)
- Gestión de secretos y credenciales (5 pts)
- Validación y saneamiento de entradas (4 pts)
- Vulnerabilidades de dependencias (4 pts)
- Autenticación y autorización (3 pts)
- Comunicación segura con la API (2 pts)
- Protección CSRF (1 pt)

**Referencia**: `${CLAUDE_PLUGIN_ROOT}/references/react/checks/security.md`

### Paso 6: Consolidación y puntuación global

Calcular la puntuación global y generar el informe consolidado:
- [ ] Sumar las 4 puntuaciones (máximo 100 puntos)
- [ ] Identificar las categorías críticas (<50 %)
- [ ] Listar todos los problemas transversales críticos
- [ ] Priorizar las acciones por impacto/esfuerzo
- [ ] Generar el informe consolidado final

**Escala de valoración**:
- 90-100: Excelente - Proyecto de referencia
- 75-89: Muy bueno - Algunas mejoras menores
- 60-74: Aceptable - Requiere mejoras
- 40-59: Insuficiente - Requiere una refactorización importante
- 0-39: Crítico - Es necesaria una revisión completa

### Paso 7: Recomendaciones y plan de acción

Generar las recomendaciones finales:
- [ ] Identificar las 3 acciones prioritarias entre todas las categorías
- [ ] Estimar el esfuerzo (Bajo/Medio/Alto) de cada acción
- [ ] Estimar el impacto (Bajo/Medio/Alto) de cada acción
- [ ] Proponer un orden de implementación
- [ ] Sugerir victorias rápidas (buena relación impacto/esfuerzo)

## FORMATO DE SALIDA

```
AUDITORÍA DE CONFORMIDAD REACT - INFORME COMPLETO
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

FORTALEZAS GLOBALES:
1. [Fortaleza identificada en varias categorías]
2. [Otra fortaleza importante]
3. [Tercera fortaleza]

MEJORAS GLOBALES:
1. [Mejora transversal menor]
2. [Otra mejora recomendada]
3. [Tercera mejora]

PROBLEMAS CRÍTICOS:
1. [Problema crítico n.º 1 - categoría afectada]
2. [Problema crítico n.º 2 - categoría afectada]
3. [Problema crítico n.º 3 - categoría afectada]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

DETALLE POR CATEGORÍA:

┌─────────────────────────────────────────────┐
│ ARQUITECTURA (XX/25)                        │
└─────────────────────────────────────────────┘

Subpuntuaciones:
  • Estructura por funcionalidades : XX/6
  • Organización de componentes    : XX/6
  • Gestión de estado              : XX/4
  • Enrutado y navegación          : XX/4
  • Separación de módulos comunes  : XX/3
  • Reglas de dependencias         : XX/2

Fortalezas:
- [Fortalezas de la arquitectura]

Problemas:
- [Problemas de arquitectura]

[Secciones similares para Calidad del código, Tests y Seguridad...]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

TOP 3 DE ACCIONES PRIORITARIAS (TODAS LAS CATEGORÍAS):

1. CRÍTICO - [Acción n.º 1]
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

3. RECOMENDADO - [Acción n.º 3]
   [Mismo formato...]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

VICTORIAS RÁPIDAS (alto impacto / bajo esfuerzo):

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

[Párrafo de síntesis sobre el estado general del proyecto, sus principales
fortalezas y debilidades y la trayectoria recomendada para mejorar la
conformidad. Indicar si el proyecto está listo para producción,
necesita correcciones o una refactorización.]

Recomendación general: [Listo para producción / Correcciones menores /
Refactorización importante / Revisión completa necesaria]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## NOTAS IMPORTANTES

- Este comando orquesta las 4 auditorías especializadas
- Usar Docker para todas las herramientas de análisis
- Dar ejemplos concretos con archivo:línea para cada problema
- Priorizar las acciones según la matriz impacto/esfuerzo
- Los problemas de seguridad son SIEMPRE prioritarios
- Proponer correcciones automatizables (scripts, hooks pre-commit)
- El informe debe ser accionable, no solo descriptivo
- Adaptar las recomendaciones al contexto de negocio del proyecto
