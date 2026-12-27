---
description: "Equipo de Auditoría Completa - auditoría paralela multitecnología con subagentes"
argument-hint: "[--techs=auto|tech1,tech2] [--max-workers=4] [--engine=subagents|teams]"
---

# Equipo de Auditoria Completa - Auditoria Paralela Multi-Tecnología

Orquestar una auditoria completa en paralelo a través de multiples stacks tecnológicos usando Claude Code Agent Teams (v2.1.32+). Lanza un agente líder (opus) mas N auditores de stack (haiku), uno por stack tecnológico detectado, hasta un máximo configurable.

## Argumentos

$ARGUMENTS

- `--techs=auto`: Auto-detectar tecnologías (por defecto). O especificar separadas por comas: `--techs=symfony,react`
- `--max-workers=4`: Máximo de auditores paralelos (por defecto: 4, max: 4)
- `--engine=subagents`: Motor de ejecución (por defecto: `subagents`). Opciones: `subagents` (delegación a subagentes mediante la herramienta `Agent`, sin requisitos previos), `teams` (Agent Teams experimental). Ver «Motor de ejecución»
- `--output-dir=<path>`: Directorio de salida personalizado para resultados de auditoria
- `--max-cost=<dollars>`: Presupuesto máximo en dólares. Si el costo paralelo estimado supera este umbral, la ejecución se bloquea con un mensaje OVER BUDGET
- `--dry-run`: Mostrar composición del equipo y costo estimado sin ejecutar
- `--skip-aggregation`: Emitir resultados por stack sin fusionar
- `--sequential`: Ejecutar auditorias secuencialmente en lugar de en paralelo (sin overhead de Agent Teams). Útil para proyectos de una sola tecnología o cuando Agent Teams no esta disponible.

## Modo Plan

> El modo plan se activa automáticamente cuando el alcance abarca varios módulos o requiere una investigación transversal.

## Motor de ejecución (`--engine`)

El motor por defecto no depende de ninguna funcionalidad experimental: el comando funciona aunque `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` no esté definida.

| Motor | Activación | Requisitos previos | Comportamiento |
|-------|------------|--------------------|----------------|
| `subagents` (por defecto) | sin flag o `--engine=subagents` | Ninguno (herramienta `Agent` nativa) | La sesión actual actúa como líder y delega cada tarea de worker a un subagente mediante la herramienta `Agent` (modelo del worker pasado con el parámetro `model`). Los subagentes independientes se lanzan en un mismo mensaje para ejecutarse en paralelo; cada uno escribe su resultado en su directorio aislado y solo devuelve un resumen breve. Los workers no se comunican entre sí: el líder hace de relevo. Funciona en modo interactivo, con `claude -p` y en CI. |
| `teams` | `--engine=teams` | `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`, Claude Code v2.1.32+ | Equipo Agent Teams: workers persistentes coordinados mediante `TaskCreate` / `TaskList` / `SendMessage`, mensajería directa entre compañeros, hooks `TeammateIdle` / `TaskCompleted`. |

**Repliegue**: si se pide `--engine=teams` y `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` no está definida, no fallar — mostrar `ℹ️ Agent Teams no disponible: repliegue a --engine=subagents` y continuar con el motor `subagents`.

**Límites del motor `teams`**: sin modo no interactivo (`claude -p`) ni ejecución en CI; un solo equipo por sesión (terminar el equipo en curso antes de lanzar otro); API en research preview, sujeta a cambios.

El proceso siguiente se describe con las primitivas de Agent Teams. Con `--engine=subagents`, aplicar esta correspondencia:

| Agent Teams (`teams`) | Subagentes (`subagents`) |
|------------------------|---------------------------|
| `TaskCreate` + lanzamiento de un worker | Una llamada a la herramienta `Agent` cuyo prompt retoma la descripción de la tarea |
| Polling de `TaskList` / barrera de sincronización | Esperar el retorno de todas las llamadas `Agent` del lote |
| `SendMessage` a un worker | Reanudar el subagente (`SendMessage` a su ID) o nueva llamada `Agent` con el contexto necesario |
| `shutdown_request` | Innecesario: un subagente termina al devolver su resultado |

**Específico de la auditoría**: un subagente por stack, con el prompt de la plantilla de lanzamiento del paso 4. `--sequential` sigue disponible para procesarlo todo en la sesión actual, sin delegación.

## Prerequisitos

- Claude Code v2.1.32+ con soporte de Agent Teams — solo con `--engine=teams`
- Variable de entorno `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` configurada — solo con `--engine=teams`
- Proyecto con 2+ stacks tecnológicos detectados (proyectos de un solo stack deben usar el flag `--sequential`)
- `Tools/AgentTeams/lib/compatibility-check.sh` disponible
- `Tools/AgentTeams/lib/result-aggregator.sh` disponible
- `Tools/AgentTeams/lib/cost-estimator.sh` disponible

> ℹ️ Estos scripts se instalan automáticamente con bear-craft (`make install-agentteams` o mediante el instalador). Si faltan, el comando continúa en **modo degradado**: estimación de coste manual y `--ralph-mode` no disponible (no bloqueante).

## Protección Fast Mode (Confirmación Bloqueante)

**OBLIGATORIO**: Antes de lanzar el equipo, el líder DEBE:

1. Detectar si el Fast Mode esta activo (indicador lightning bolt en la terminal)
2. Si el Fast Mode esta activo:
   - Mostrar el dashboard comparativo estándar vs fast via `cost-estimator.sh --fast-mode`
   - **Mostrar una advertencia bloqueante** con los costos comparados:
     ```
     ⚠️  FAST MODE DETECTADO — Costos Opus 2x mas altos!

     | Modo     | Input ($/M) | Output ($/M) | Costo estimado esta auditoria |
     |----------|-------------|--------------|-------------------------------|
     | Estándar | $4.00       | $20.00       | ~$X.XX                        |
     | Fast     | $8.00       | $40.00       | ~$Y.YY                        |

     ¿Desea continuar en Fast Mode? (si/no)
     Recomendación: escriba /fast para desactivar antes de continuar.
     ```
   - **Esperar la confirmación explicita** del usuario antes de continuar
   - Si el usuario rechaza, abortar con un mensaje sugiriendo `/fast` para desactivar

## Cuando usar (vs. Auditoria secuencial)

| Condición | Usar Team Audit | Usar flag `--sequential` |
|-----------|----------------|-------------------------|
| 1 stack tecnológico | No | Si |
| 2+ stacks tecnológicos | Si | También valido (mas simple, mas económico) |
| Tiempo limitado | Si (2-3x mas rápido) | No |
| Presupuesto limitado | No (+20-35% overhead de tokens) | Si |

**Punto de equilibrio**: Los beneficios de la paralelización aparecen a partir de 2+ stacks. Para un solo stack, el overhead de coordinación supera el tiempo ahorrado.

## Proceso

### Paso 1: Detección de tecnologías

```
Líder de Auditoria (opus)
  |
  v
Escanear raíz del proyecto para marcadores de tecnología:
  composer.json + symfony/*      -> Symfony
  pubspec.yaml + flutter:        -> Flutter
  pyproject.toml / requirements  -> Python
  package.json + react           -> React
  package.json + react-native    -> React Native
  package.json + @angular/core   -> Angular
  package.json + vue             -> Vue.js
  artisan + laravel/*            -> Laravel
  *.csproj + dotnet              -> C#/.NET
  composer.json (sin symfony)    -> PHP
```

Si `--techs=auto`, detectar todas. Si es explicito, validar que los stacks especificados existan.

**Gate de decisión**: Si solo se detecta 1 tecnología, cambiar a modo secuencial via `--sequential` (no se necesita overhead de equipo).

### Paso 2: Verificación de compatibilidad

Antes de lanzar los workers, validar cada agente auditor contra los requisitos del rol:

```bash
# Para cada stack detectado, verificar que el agente reviewer tiene las herramientas requeridas
Tools/AgentTeams/lib/compatibility-check.sh \
  --agent Dev/i18n/en/<Tech>/agents/<tech>-reviewer.md \
  --require-tools Read,Glob,Grep,Bash \
  --require-model haiku
```

Si algún agente falla la compatibilidad, registrar una advertencia y excluir ese stack de la ejecución paralela (el líder lo maneja secuencialmente).

### Paso 3: Estimación de costos

Antes de lanzar el equipo, estimar los costos de tokens:

```bash
Tools/AgentTeams/lib/cost-estimator.sh \
  --team-size <N+1> \
  --lead-model opus \
  --worker-model haiku \
  --task-type audit \
  --stacks <detected_count>
```

Mostrar el costo estimado al usuario. En modo `--dry-run`, detenerse aquí.

**Protección de presupuesto**: Si se especifica `--max-cost`, verificar que `PAR_COST <= max_cost`. Si el costo estimado supera el presupuesto:
- Mostrar `OVER BUDGET: costo estimado $X.XX > presupuesto $Y.YY`
- Abortar la ejecución (NO lanzar los workers)
- Sugerir reducir el número de stacks o usar `--sequential`

### Paso 4: Lanzamiento del equipo (Fan-Out)

```
Líder de Auditoria (opus) — coordina via TaskCreate/SendMessage
  |
  +-- [Workers paralelos - max 4] ---------+
  |   stack-auditor-1 (haiku): Symfony      |
  |   stack-auditor-2 (haiku): React        |
  |   stack-auditor-3 (haiku): Python       |
  |   stack-auditor-4 (haiku): Angular      |
  +-----------------------------------------+
```

**Patrón de creación del equipo:**

1. El líder crea directorios de salida aislados por worker (uno por stack)
2. El líder crea tareas via `TaskCreate` para cada auditoria de stack:
   - Asunto de la tarea: `Auditar stack <NombreTech>`
   - Descripción de la tarea: incluye instrucciones de check-architecture, check-code-quality, check-testing, check-security, check-compliance
   - Cada tarea especifica su ruta de salida aislada
3. Los workers reclaman tareas via `TaskUpdate` (status: in_progress)
4. Los workers escriben resultados solo en su directorio aislado

**Contexto lean por worker (A4)**: Cada worker solo recibe la referencia tecnológica de su stack. NO cargar el contexto de todas las tecnologías.
- Worker Symfony → `@.claude/references/symfony/` unicamente
- Worker React → `@.claude/references/react/` unicamente
- Worker Python → `@.claude/references/python/` unicamente
- etc.

**Plantilla de spawn estructurada (TaskCreate)**: El líder DEBE incluir en cada `TaskCreate`:

```
Subject: "Auditar stack <TechName>"
Description:
  Proyecto: <nombre-del-proyecto>
  Tecnología: <tech-name>
  Servicio Docker: <docker-service-name>
  Directorio raíz: <tech-root-directory>
  Referencia: @.claude/references/<tech>/CLAUDE.md
  Checks: [architecture, code-quality, testing, security]
  Formato de salida: result.json en <output-dir>/<tech>/
  Schema output:
    { "tech": "<tech>", "score": <0-100>,
      "architecture": { "score": <0-25>, "findings": [...] },
      "code_quality": { "score": <0-25>, "findings": [...] },
      "testing": { "score": <0-25>, "findings": [...] },
      "security": { "score": <0-25>, "findings": [...] } }
activeForm: "Auditoria <TechName>"
```

**Instrucciones del worker** (por stack):

Cada worker ejecuta las 4 categorías de auditoria secuencialmente dentro de su stack:

| Categoría | Puntos | Que verificar |
|-----------|--------|---------------|
| Arquitectura (25pts) | Separación de capas, dirección de dependencias, convenciones de carpetas, sin acoplamiento de framework |
| Calidad de código (25pts) | Estándares de nomenclatura, linting, type hints, documentación, complejidad < 10 |
| Testing (25pts) | Cobertura >= 80%, tests unitarios, tests de integración, tests E2E, pirámide de tests |
| Seguridad (25pts) | Sin secretos, validación de entrada, OWASP, cifrado, CVEs de dependencias |

Los workers ejecutan comandos de diagnostico basados en Docker por stack:

```bash
# Symfony
docker compose exec php php bin/console lint:container
docker compose exec php vendor/bin/phpstan analyse
docker compose exec php vendor/bin/phpunit --coverage-text
docker compose exec php composer audit

# React
docker compose exec node npm run lint
docker compose exec node npm run test -- --coverage
docker compose exec node npm audit

# Python
docker compose exec app ruff check .
docker compose exec app mypy .
docker compose exec app pytest --cov
docker compose exec app pip-audit

# Flutter
docker run --rm -v $(pwd):/app -w /app dart dart analyze
docker run --rm -v $(pwd):/app -w /app dart flutter test --coverage
```

Cada worker escribe `result.json` en su directorio de salida aislado:

```json
{
  "tech": "symfony",
  "score": 82,
  "architecture": { "score": 22, "findings": [...] },
  "code_quality": { "score": 20, "findings": [...] },
  "testing": { "score": 18, "findings": [...] },
  "security": { "score": 22, "findings": [...] }
}
```

**Verbosidad de mensajes de finalización (B4)**: Los workers DEBEN limitar sus mensajes de finalización a < 50 tokens. Escribir los detalles en el archivo `result.json`, no en el mensaje. Formato: `DONE: <tech> <score>/100 | <findings_count> findings`

### Paso 5: Barrera de sincronización

El líder espera a que todas las tareas de los workers alcancen el estado `completed` via sondeo de `TaskList`.

**Cadencia de sondeo (B5)**: `TaskList` cada 30 segundos. Después de 3 sondeos consecutivos sin cambio de estado, reducir a 60 segundos. Usar los hooks `TeammateIdle`/`TaskCompleted` (v2.1.33+) para notificación mas reactiva si están disponibles.

Si un worker excede su timeout (5 minutos por stack), el líder lo marca como fallido y continua con resultados parciales.

**Recuperación de contexto del líder (A6)**: Para mitigar el bug de compactación de contexto (#23620), el líder DEBE releer `TaskList` cada 5 finalizaciones de workers para refrescar su conocimiento del estado del equipo. Si se detecta un periodo de inactividad prolongado (>3 min sin actualización), forzar una relectura completa de `TaskList`.

### Paso 6: Agregación de resultados

El líder ejecuta el agregador de resultados:

```bash
Tools/AgentTeams/lib/result-aggregator.sh \
  --input-dir <isolated-output-root> \
  --output-file audit-report.json
```

El agregador:
- Recopila todos los archivos `result.json` de los directorios aislados
- Elimina hallazgos duplicados (mismo archivo + mismo mensaje = duplicado)
- Resuelve conflictos de puntuación via promedio ponderado
- Produce reporte unificado

### Paso 7: Generación del reporte

El líder genera el reporte de auditoria multi-tecnología formateado:

```
================================================================
AUDITORIA MULTI-TECNOLOGIA (Agent Teams) - Puntuación global: XX/100
================================================================

Tecnologías detectadas: [lista]
Tamaño del equipo: 1 líder + N workers
Modo de ejecución: Paralelo
Fecha: YYYY-MM-DD

----------------------------------------------------------------
SYMFONY - Puntuación: XX/100
----------------------------------------------------------------

Arquitectura (XX/25)
  [PASS] Clean Architecture respetada
  [PASS] CQRS implementado correctamente
  [WARN] 2 servicios acceden directamente al Repository

Calidad de código (XX/25)
  [PASS] PHPStan nivel 8 - 0 errores
  [WARN] 5 métodos > 20 lineas

Testing (XX/25)
  [PASS] Cobertura: 85%
  [WARN] Sin tests E2E Panther

Seguridad (XX/25)
  [PASS] Sin secretos en el código
  [WARN] Dependencia con CVE menor

----------------------------------------------------------------
REACT - Puntuación: XX/100
----------------------------------------------------------------

[Misma estructura por tecnología]

================================================================
RESUMEN GLOBAL
================================================================

| Tecnología | Arquitectura | Código | Tests | Seguridad | Total |
|------------|-------------|--------|-------|-----------|-------|
| Symfony    | XX/25       | XX/25  | XX/25 | XX/25     | XX/100|
| React      | XX/25       | XX/25  | XX/25 | XX/25     | XX/100|
| PROMEDIO   | XX/25       | XX/25  | XX/25 | XX/25     | XX/100|

================================================================
TOP 5 ACCIONES PRIORITARIAS
================================================================

1. [CRÍTICO] Descripción de la acción
   -> Impacto: +X puntos | Esfuerzo: Bajo/Medio/Alto

2. [ALTO] Descripción de la acción
   -> Impacto: +X puntos | Esfuerzo: Bajo/Medio/Alto

================================================================
MÉTRICAS DE EJECUCIÓN
================================================================

| Métrica | Valor |
|---------|-------|
| Tiempo total | Xs (vs ~Ys secuencial) |
| Aceleracion | ~X.Xx |
| Tokens totales | ~XK |
| Overhead de tokens vs secuencial | +XX% |
| Workers lanzados | N |
| Workers completados | N |
| Workers fallidos | 0 |
```

### Paso 8: Limpieza

El líder envía `shutdown_request` a todos los workers y limpia los directorios de salida aislados (a menos que se especifique `--keep-artifacts`).

## Reglas de puntuación

Reglas de puntuación:

| Violación | Puntos perdidos |
|-----------|-----------------|
| Patrón de arquitectura violado | -5 |
| Acoplamiento framework/dominio | -3 |
| Error crítico de linting | -2 |
| Advertencia de linting | -1 |
| Método > 30 lineas | -1 |
| Cobertura < 80% | -5 |
| Sin tests unitarios de dominio | -5 |
| Secreto en el código | -10 |
| Vulnerabilidad CVE crítica | -10 |
| Vulnerabilidad CVE alta | -5 |

## Expectativas de rendimiento

| Stacks | Estimación secuencial | Estimación equipo | Aceleración | Overhead de tokens |
|--------|-----------------------|------------------:|-------------|-------------------|
| 2 | ~4 min | ~2.5 min | ~1.6x | +20% |
| 3 | ~6 min | ~3 min | ~2x | +25% |
| 4 | ~8 min | ~3.5 min | ~2.3x | +30% |
| 5+ | ~10+ min | ~4 min | ~2.5x | +35% |

**Nota**: Estas son estimaciones realistas que consideran el overhead de coordinación (lanzamiento de agente ~5-10s, asignación de tareas, agregación de resultados). No esperar aceleración lineal.

## Manejo de errores

| Error | Recuperación |
|-------|-------------|
| Timeout del worker (>5min) | El líder marca como fallido, continua con resultados parciales |
| Crash del worker | El líder registra el error, excluye el stack del reporte |
| Docker no disponible | El worker reporta error, el líder recurre a análisis solo de código fuente |
| Sin tecnologías detectadas | Abortar con mensaje claro |
| Una sola tecnología | Cambiar a modo `--sequential` |
| Falla la verificación de compatibilidad | Excluir stack del paralelo, el líder lo maneja secuencialmente |

## Limitaciones

- Máximo 4 workers paralelos (el overhead de coordinación domina mas allá de esto)
- El costo de tokens es ~20-35% mayor que secuencial debido a la duplicación de contexto por worker
- Requiere Agent Teams Research Preview (la API puede cambiar)
- Cada worker carga el contexto del proyecto independientemente (~10-20K tokens de overhead cada uno)
