---
description: Equipo de Entrega - ciclo completo del sprint (redacción + implementación) con subagentes
argument-hint: <sprint-name|prd-path> [--phase=all|writing|implementation] [--max-workers=3] [--engine=subagents|teams] [--ralph-mode]
---

# Equipo de Entrega - Ciclo de Vida Completo del Sprint (Redacción + Implementación)

Orquestar el ciclo completo del sprint usando Claude Code Agent Teams (v2.1.32+). La Fase 1 redacta EPICs, User Stories (INVEST+3C+Gherkin) y tareas con revisión cruzada. La Fase 2 las implementa en paralelo usando el mapeo de dominios de archivo de la Fase 1. El mismo Líder de Entrega (opus) orquesta ambas fases, preservando el contexto completo a través de la transición.

## Argumentos

$ARGUMENTS

- `<sprint-name|prd-path>`: Nombre/ID del sprint o ruta al documento PRD
- `--phase=all`: Fase a ejecutar (por defecto: `all`). Opciones: `all`, `writing`, `implementation`
- `--max-workers=3`: Máximo de workers paralelos por fase (por defecto: 3, max: 3)
- `--engine=subagents`: Motor de ejecución (por defecto: `subagents`). Opciones: `subagents` (delegación a subagentes mediante la herramienta `Agent`, sin requisitos previos), `teams` (Agent Teams experimental). Ver «Motor de ejecución»
- `--overnight`: Ejecutar en modo nocturno (limitado, se detiene a las 6am)
- `--supervised`: Pausar antes de cada story para confirmación humana
- `--max-stories=10`: Máximo de stories a procesar (por defecto: 10)
- `--timeout=16`: Tiempo máximo de ejecución en horas (por defecto: 16)
- `--dry-run`: Mostrar composición del equipo, estimación de costos y asignación de stories sin ejecutar
- `--quality-threshold=6`: Puntuación INVEST minima para la Fase 1 (por defecto: 6/6)
- `--max-rewrites=2`: Máximo de ciclos de reescritura por artefacto en la Fase 1 (por defecto: 2)
- `--max-cost=<dollars>`: Presupuesto máximo en dólares. Si el costo paralelo estimado supera este umbral, la ejecución se bloquea con un mensaje OVER BUDGET
- `--ralph-mode`: Habilitar motor de recuperación Ralph (clasificación de errores, auto-reintento, servicio de escalamiento) junto con la paralelización de Agent Teams. Requiere `--engine=teams`: el adaptador Ralph Teams se basa en `TaskCreate` / `SendMessage`. (solo fase de implementación)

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

**Específico de la entrega**: en la Fase 1, la revisión cruzada pasa por el líder, que entrega el artefacto redactado a un subagente revisor y devuelve sus comentarios al redactor. En la Fase 2, lanzar cada worker desarrollador con `isolation: "worktree"`.

## Prerequisitos

- Claude Code v2.1.32+ con soporte de Agent Teams — solo con `--engine=teams`
- Variable de entorno `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` configurada — solo con `--engine=teams`
- PRD o tech spec disponible (para Fase 1) o backlog de sprint BMAD con stories `ready-for-dev` (solo para Fase 2)
- Metadatos del sprint en `.bmad/sprint-status.yaml`
- `Tools/AgentTeams/lib/compatibility-check.sh` disponible
- `Tools/AgentTeams/lib/cost-estimator.sh` disponible
- `Tools/AgentTeams/lib/result-aggregator.sh` disponible
- `Tools/AgentTeams/lib/ralph-teams-adapter.sh` disponible

> ℹ️ Estos scripts se instalan automáticamente con bear-craft (`make install-agentteams` o mediante el instalador). Si faltan, el comando continúa en **modo degradado**: estimación de coste manual y `--ralph-mode` no disponible (no bloqueante).

## Protección Fast Mode (Confirmación Bloqueante)

**OBLIGATORIO**: Antes de lanzar el equipo, el Líder de Entrega DEBE:

1. Detectar si el Fast Mode esta activo (indicador lightning bolt en la terminal)
2. Si el Fast Mode esta activo:
   - Mostrar el dashboard comparativo estándar vs fast via `cost-estimator.sh --fast-mode`
   - **Mostrar una advertencia bloqueante** con los costos comparados:
     ```
     ⚠️  FAST MODE DETECTADO — Costos Opus 2x mas altos!

     | Modo     | Input ($/M) | Output ($/M) | Costo estimado esta entrega |
     |----------|-------------|--------------|------------------------------|
     | Estándar | $4.00       | $20.00       | ~$X.XX                       |
     | Fast     | $8.00       | $40.00       | ~$Y.YY                       |

     ¿Desea continuar en Fast Mode? (si/no)
     Recomendación: escriba /fast para desactivar antes de continuar.
     ```
   - **Esperar la confirmación explicita** del usuario antes de continuar
   - Si el usuario rechaza, abortar con un mensaje sugiriendo `/fast` para desactivar

## Cuando usar (vs. Secuencial u otros equipos)

| Condición | Usar Team Delivery | Alternativa |
|-----------|--------------------|-------------|
| Ciclo completo (planificar + programar), 3+ stories | **Si (~2.2x aceleración)** | Demasiado lento secuencialmente |
| < 3 stories | No | `@product-owner` + `/bear-workflow:implement` |
| Una sola story | No | `/bear-common:ralph-run` |
| 5+ stories independientes | **Si (mejor ROI)** | Posible pero lento secuencialmente |
| Solo implementación (stories existentes) | Usar `--phase=implementation` | `/bear-workflow:implement` |
| Solo redacción (sin programación) | Usar `--phase=writing` | `@product-owner` manualmente |
| Presupuesto muy limitado | No (+30-40% overhead de tokens) | Flujo secuencial |
| Necesita mapeo de dominios de archivo | **Si (integrado)** | Coordinación manual |

**Punto de equilibrio**: Rentable a partir de 3+ stories a redactar E implementar.

## Proceso

### Fase 1: Redacción (Calidad + Fiabilidad)

#### Composición del equipo Fase 1

```
Líder de Entrega (opus) — orquestación, validación, contexto compartido
  |
  +-- Redactor (sonnet)    : Crea EPICs, US (INVEST+3C+Gherkin), tareas
  +-- Revisor (haiku)      : Valida calidad (INVEST 6/6, cobertura AC, testabilidad, slicing)
  +-- Arquitecto (sonnet)  : Valida viabilidad técnica + mapeo de dominios de archivo
```

#### Paso 1.1: Validación de entrada

El Líder de Entrega valida la entrada:

1. Leer PRD o tech spec desde la ruta proporcionada
2. Validar el Gate PRD (>=80%) — si la puntuación esta por debajo del umbral, abortar con mensaje claro
3. Extraer funcionalidades, requisitos y alcance de criterios de aceptación
4. Estimar los costos via `cost-estimator.sh --task-type delivery --techs <worker_count>`
5. **Protección de presupuesto**: Si se especifica `--max-cost`, verificar que el costo estimado <= max_cost. Si hay exceso: mostrar `OVER BUDGET`, abortar
6. Crear equipo via `TeamCreate`

#### Paso 1.2: Lanzamiento del equipo (Fase 1)

El Líder lanza 3 workers de Fase 1 via la herramienta `Task`:

1. **Redactor** (sonnet): Instruido para crear EPICs y User Stories siguiendo el formato INVEST+3C+Gherkin
2. **Revisor** (haiku): Instruido para validar la calidad contra la tabla de verificaciones a continuación — haiku es suficiente para esta tarea de clasificación (12x mas económico que sonnet en output)
3. **Arquitecto** (sonnet): Instruido para validar la viabilidad técnica y producir mapas de dominios de archivo

**Contexto lean por worker Fase 1**: Cada worker solo recibe el PRD/spec tech y la referencia tecnológica del proyecto. NO cargar las referencias de todas las tecnologías.

**Plantilla de spawn estructurada Fase 1 (TaskCreate)**: El Líder DEBE incluir en cada tarea:
```
Subject: "Redactar <artifact-type>: <titulo>"
Description:
  Proyecto: <nombre-del-proyecto>
  Tecnología: <tech-del-proyecto>
  PRD/Spec: <contenido o referencia>
  Artefacto esperado: <EPIC|US|Tarea>
  Formato: INVEST+3C+Gherkin para US
  Criterios de éxito: INVEST 6/6, ACs nominales >= 1, alternativos >= 2, error >= 2
  Referencia: @.claude/references/<tech>/CLAUDE.md
activeForm: "Redacción <artifact-type>"
```

#### Paso 1.3: Pipeline de artefactos

El pipeline es secuencial por artefacto, pero esta **en pipeline** a través de artefactos (multiples artefactos en vuelo en diferentes etapas simultáneamente):

```
Redactor crea → Revisor valida calidad → Arquitecto valida tech + dominios → Líder acepta/devuelve
     ^                                                                                    |
     └──────────────── Ciclo de reescritura (max 2x, feedback consolidado) ───────────────┘
```

El Líder coordina via `SendMessage`:
1. Asigna un artefacto al Redactor via tarea
2. Cuando el Redactor completa, envía el artefacto al Revisor para validación de calidad
3. Cuando el Revisor aprueba, envía al Arquitecto para validación técnica + mapeo de dominios
4. Cuando el Arquitecto aprueba, el Líder marca el artefacto como aceptado
5. Si el Revisor O el Arquitecto rechazan, el Líder consolida el feedback y lo devuelve al Redactor (max `--max-rewrites` ciclos)
6. Si el artefacto sigue fallando después del máximo de reescrituras, el Líder lo marca como `needs_human_review` y continua

#### Verificaciones de calidad del Revisor

| Verificación | Umbral | Fuente |
|--------------|--------|--------|
| Puntuación INVEST | 6/6 | `backlog-gate.yaml` |
| AC nominales | >= 1 | Patrones de `@product-owner` |
| AC alternativos | >= 2 | Patrones de `@product-owner` |
| AC de error | >= 2 | Patrones de `@product-owner` |
| Formato Gherkin | 100% | Validación de gate |
| Slicing vertical | Si | Patrones de `@tech-lead` |
| Story points | 1-8 | Criterio INVEST "Small" |
| Beneficio explicito | Si | Criterio INVEST "Valuable" |

#### Salida del mapa de dominios de archivo del Arquitecto

El Arquitecto produce un mapa de dominios de archivo para cada User Story:

```yaml
US-001:
  file_domains: [src/Domain/User/, src/App/User/, tests/Unit/User/]
  overlaps_with: []
US-002:
  file_domains: [src/Domain/Order/, src/App/Order/, tests/Unit/Order/]
  overlaps_with: []
US-003:
  file_domains: [src/Domain/User/, src/App/Auth/]
  overlaps_with: [US-001]  # → secuenciado después de US-001 en Fase 2
```

Este mapa determina las oleadas de paralelización en la Fase 2.

#### Paso 1.4: Gate Sprint Ready

Cuando todos los artefactos están procesados, el Líder valida el Gate Sprint Ready (100%):

1. Todas las stories tienen INVEST 6/6 (o están marcadas como `needs_human_review`)
2. El mapa de dominios de archivo esta completo
3. Las oleadas de paralelización están calculadas
4. El backlog del sprint esta escrito en `.bmad/sprint-status.yaml`

#### Salida de la Fase 1

```
================================================================
EQUIPO DE ENTREGA - Fase 1: Resumen de redacción
================================================================

Sprint: <sprint-name>
Fecha: YYYY-MM-DD
Equipo: 1 líder + 3 redactores

----------------------------------------------------------------
ARTEFACTOS CREADOS
----------------------------------------------------------------

| Artefacto | Tipo | INVEST | Reescrituras | Estado |
|-----------|------|--------|--------------|--------|
| EPIC-001 | Epic | - | 0 | ACEPTADO |
| US-001 | Story | 6/6 | 0 | ACEPTADO |
| US-002 | Story | 6/6 | 1 | ACEPTADO |
| US-003 | Story | 6/6 | 0 | ACEPTADO |
| US-004 | Story | 4/6 | 2 | REVISION_HUMANA |

----------------------------------------------------------------
MAPA DE DOMINIOS DE ARCHIVO
----------------------------------------------------------------

| Story | Dominios | Solapamientos |
|-------|----------|---------------|
| US-001 | src/Domain/User/, src/App/User/ | - |
| US-002 | src/Domain/Order/, src/App/Order/ | - |
| US-003 | src/Domain/User/, src/App/Auth/ | US-001 |

----------------------------------------------------------------
OLEADAS DE PARALELIZACIÓN
----------------------------------------------------------------

Oleada 1: [US-001, US-002] — independientes (0 solapamiento)
Oleada 2: [US-003]         — depende de archivos de US-001

----------------------------------------------------------------
MÉTRICAS DE CALIDAD
----------------------------------------------------------------

| Métrica | Valor |
|---------|-------|
| Puntuación INVEST promedio | 5.5/6 |
| Cobertura AC (nom/alt/err) | 100% / 95% / 90% |
| Stories aceptadas | 3/4 |
| Stories necesitando revisión | 1/4 |
| Total reescrituras | 3 |
| Solapamientos de dominio de archivo | 1 |
```

### Transición de Fase

Si `--phase=all`, el Líder realiza una transición de equipo segura:

#### Paso T.1: Escritura del contrato de handoff

El Líder escribe un archivo `phase-handoff.yaml` en el directorio de sesión antes de cerrar la Fase 1:

```yaml
# .bmad/phase-handoff.yaml — contrato inter-fases
handoff_version: "1.0"
timestamp: "2026-02-13T10:30:00Z"
sprint: "<sprint-name>"
phase1_status: "completed"

stories_accepted:
  - id: US-001
    invest_score: 6
    file_domains: [src/Domain/User/, src/App/User/, tests/Unit/User/]
  - id: US-002
    invest_score: 6
    file_domains: [src/Domain/Order/, src/App/Order/, tests/Unit/Order/]

stories_needs_review:
  - id: US-004
    reason: "INVEST 4/6 tras 2 reescrituras"

parallelization_waves:
  - wave: 1
    stories: [US-001, US-002]
    reason: "0 solapamiento de dominios de archivo"
  - wave: 2
    stories: [US-003]
    reason: "depende de archivos de US-001"

phase1_metrics:
  artifacts_created: 4
  rewrites_total: 3
  avg_invest_score: 5.5
  duration_minutes: 20
```

#### Paso T.2: Apagado de Fase 1 y lanzamiento de Fase 2

1. Enviar `shutdown_request` al Redactor, Revisor, Arquitecto
2. Esperar a que todos los workers se detengan (~30s)
3. El Líder conserva el contexto completo de la Fase 1 via `phase-handoff.yaml`
4. Proceder al lanzamiento de la Fase 2

#### Recuperación tras crash

Si el Líder se reinicia entre las dos fases:
1. Verificar la existencia de `.bmad/phase-handoff.yaml`
2. Si esta presente con `phase1_status: completed`, reanudar directamente en Fase 2
3. Usar las `parallelization_waves` y `file_domains` del handoff para la asignación
4. Si esta ausente o `phase1_status != completed`, relanzar la Fase 1

### Fase 2: Implementación (Velocidad + Delegación)

#### Composición del equipo Fase 2

```
Líder de Entrega (opus) — mismo líder, contexto de Fase 1 preservado
  |
  +-- dev-worker-1 (sonnet) : US-001 (TDD)
  +-- dev-worker-2 (sonnet) : US-002 (TDD)
  +-- dev-worker-3 (sonnet) : US-003 (TDD)
```

#### Ventajas vs team-sprint solo

1. **Mapa de dominios de archivo ya calculado** — la asignación es fiable, sin análisis heurístico en tiempo de ejecución
2. **Stories de mayor calidad** — ACs completos, menos retrabajo durante la implementación
3. **Líder con contexto completo** — mejores decisiones de asignación
4. **Oleadas pre-calculadas**:
   ```
   Oleada 1: [US-001, US-002] — independientes (0 solapamiento)
   Oleada 2: [US-003]         — depende de archivos de US-001
   ```

#### Paso 2.1: Lanzamiento de workers

El Líder lanza dev workers (hasta `--max-workers`) y asigna stories por oleada:

1. Las stories de la Oleada 1 se asignan en paralelo (una story por worker)
2. Cuando la Oleada 1 se completa, se asignan las stories de la Oleada 2
3. Los workers liberados de stories completadas toman la siguiente story disponible

El Líder crea un `TaskCreate` por story:

**Contexto reducido por worker de la fase 2**: cada worker recibe solo su story asignada y la referencia de la tecnología del proyecto. NO cargar otras stories ni el PRD completo.

**Plantilla estructurada de lanzamiento, fase 2 (TaskCreate)**:
```
Subject: "Implementar US-XXX: <título de la story>"
Description:
  Project: <project-name>
  Technology: <project-tech>
  Story: <contenido completo de la story>
  Acceptance criteria: <criterios de aceptación completos en Gherkin>
  File domain: <directorios de phase-handoff.yaml>
  Out-of-bounds: <directorios de las OTRAS stories en curso>
  TDD commands: <comandos docker propios de la tecnología>
  Success criteria: Todos los tests de los criterios pasan, lint limpio, cobertura sin reducir
  Reference: @.claude/references/<tech>/CLAUDE.md
activeForm: "Implementando US-XXX"
```

#### Paso 2.2: Ejecución del worker (por story)

Cada dev worker sigue el ciclo TDD para su story asignada:

```
1. Leer story y criterios de aceptación
2. RED: Escribir tests que fallen desde los criterios de aceptación
3. GREEN: Implementar código mínimo para pasar los tests
4. REFACTOR: Limpiar manteniendo los tests en verde
5. Ejecutar suite de tests completa (basada en Docker)
6. Escribir resumen de resultados
7. Marcar tarea como completada
```

**Comandos TDD del worker** (específicos por tecnología):

```bash
# Symfony
docker compose exec php vendor/bin/phpunit
docker compose exec php vendor/bin/phpstan analyse
docker compose exec php php bin/console lint:container

# React
docker compose exec node npm run test
docker compose exec node npm run lint
docker compose exec node npm run build

# Python
docker compose exec app pytest --cov
docker compose exec app ruff check .
docker compose exec app mypy .

# Flutter
docker run --rm -v $(pwd):/app -w /app dart flutter test
docker run --rm -v $(pwd):/app -w /app dart dart analyze
```

#### Paso 2.3: Transición de story

A medida que cada worker completa, el Líder:

1. Valida la Definition of Done (DoD) para la story
2. Transiciona el estado de la story: `in-progress` -> `review`
3. Asigna la siguiente story (respetando el orden de oleadas) al worker liberado
4. Repite hasta que no queden stories o se alcancen los limites

**Checklist de validación DoD**:
- [ ] Todos los tests de criterios de aceptación pasan
- [ ] Sin nuevos errores de linting introducidos
- [ ] Cobertura de código no disminuida
- [ ] Sin secretos en el código commiteado
- [ ] Implementación de la story coincide con el tech spec

#### Paso 2.4: Recuperación de errores

El Líder clasifica los errores según el motor de recuperación Ralph:

| Nivel | Tipo | Acción | Ejemplos |
|-------|------|--------|----------|
| 0 | Transitorio | Auto-reintento con backoff | Timeout, rate limit, red |
| 1 | Recuperable | Worker auto-corrige + reintento | Errores de lint, fallos de tests, deps |
| 2 | Degradado | Continuar con advertencia | Docs, gates opcionales, caída de cobertura |
| 3 | Bloqueado | Escalar a humano | Seguridad, arquitectura, auth |

**Detección de worker atascado**: Si un worker no ha actualizado su tarea en 10 minutos, el Líder envía un mensaje de verificación de estado. Si no hay respuesta en 2 minutos, el Líder marca la story como bloqueada y la reasigna a otro worker o la pone en cola para revisión humana.

**Conflicto de dominio de archivo detectado en ejecución**: Si un worker reporta un conflicto de archivo con el alcance de otro worker, el Líder detiene al worker en conflicto, espera a que el primero complete, y luego reasigna secuencialmente.

### Integración de gates BMAD

| Gate | Umbral | Cuando | Validado por |
|------|--------|--------|-------------|
| Gate PRD | >=80% | Antes de la Fase 1 | El Líder valida la entrada |
| Gate Backlog | INVEST 6/6 | Fase 1 — por artefacto | Revisor |
| Gate Sprint Ready | 100% | Fin de la Fase 1 | Líder |
| Gate DoD de Story | 100% | Fase 2 — por story | Líder después del worker |

### Paso final: Finalización del sprint

Cuando todas las stories han sido procesadas:

1. El Líder genera el reporte de entrega completo
2. Actualiza `.bmad/sprint-status.yaml` via patrón de escritor único
3. Envía `shutdown_request` a todos los dev workers
4. Reporta métricas finales

## Salida

### Reporte de entrega completo

```
================================================================
EQUIPO DE ENTREGA - Reporte completo
================================================================

Sprint: <sprint-name>
Fecha: YYYY-MM-DD
Modo: Ciclo de vida completo (Redacción + Implementación)
Equipo: 1 líder + 3 redactores (Fase 1) + N dev workers (Fase 2)

================================================================
FASE 1: RESUMEN DE REDACCIÓN
================================================================

| Artefacto | Tipo | INVEST | Reescrituras | Estado |
|-----------|------|--------|--------------|--------|
| US-001 | Story | 6/6 | 0 | ACEPTADO |
| US-002 | Story | 6/6 | 1 | ACEPTADO |
| US-003 | Story | 6/6 | 0 | ACEPTADO |

Oleadas de paralelización:
  Oleada 1: [US-001, US-002]
  Oleada 2: [US-003]

================================================================
FASE 2: RESUMEN DE IMPLEMENTACIÓN
================================================================

| Story | Titulo | Worker | Oleada | Tiempo | DoD |
|-------|--------|--------|--------|--------|-----|
| US-001 | Funcionalidad de login | dev-1 | 1 | 12m | PASS |
| US-002 | Perfil de usuario | dev-2 | 1 | 18m | PASS |
| US-003 | Dashboard | dev-1 | 2 | 15m | PASS |

----------------------------------------------------------------
STORIES BLOQUEADAS
----------------------------------------------------------------

| Story | Titulo | Fase | Razón | Escalamiento |
|-------|--------|------|-------|-------------|
| US-004 | Pago | Redacción | INVEST 4/6 tras 2 reescrituras | revision_humana |

================================================================
MÉTRICAS DE EJECUCIÓN
================================================================

| Métrica | Valor |
|---------|-------|
| Stories redactadas | X |
| Stories implementadas | Y / Z |
| Stories bloqueadas | W |
| Tiempo Fase 1 | Xm |
| Tiempo Fase 2 | Ym |
| Tiempo total | Zm (vs ~Wm secuencial) |
| Aceleracion | ~X.Xx |
| Tokens totales | ~XK |
| Puntuación INVEST promedio | X.X/6 |
| Workers lanzados | N (Fase 1) + M (Fase 2) |
```

## Análisis de costos

Para 1 EPIC, 5 US, ~25 tareas:

| Métrica | Secuencial | Team Delivery | Delta |
|---------|-----------|---------------|-------|
| Tokens Fase 1 | ~350K | ~475K | +36% |
| Tokens Fase 2 | ~500K | ~650K | +30% |
| Tiempo Fase 1 | ~45 min | ~20 min | -56% |
| Tiempo Fase 2 | ~75 min | ~35 min | -53% |
| **Tiempo total** | **~120 min** | **~55 min** | **~2.2x** |
| Costo total* | ~$28 | ~$17 | **-38%** |

*Ahorro de costos porque Sonnet 5.6 ($2/$10/M) gestiona la mayoría del trabajo vs Opus 5.6 ($4/$20/M) en modo secuencial.

## Expectativas de rendimiento

| Workers | Stories | Estimación secuencial | Estimación equipo | Aceleración | Overhead de tokens |
|---------|---------|----------------------|-------------------|-------------|-------------------|
| 3 (redacción) + 2 (impl) | 4 | ~80 min | ~40 min | ~2.0x | +30% |
| 3 (redacción) + 2 (impl) | 6 | ~120 min | ~55 min | ~2.2x | +32% |
| 3 (redacción) + 3 (impl) | 6 | ~120 min | ~50 min | ~2.4x | +35% |
| 3 (redacción) + 3 (impl) | 9 | ~180 min | ~75 min | ~2.4x | +37% |

**Nota**: La aceleración depende de la independencia de las stories y una complejidad comparable. La transición de fase agrega ~30s de overhead.

## Integración con el motor de recuperación Ralph

Cuando se activa `--ralph-mode`, el adaptador Ralph Teams (`Tools/AgentTeams/lib/ralph-teams-adapter.sh`) gestiona:

1. Clasificación de errores y auto-reintento para fallos transitorios
2. Puente de checkpoint/recuperacion con Agent Teams
3. Asegurar que las actualizaciones de sprint-status.yaml sigan el patrón de escritor único
4. Mapear los niveles de error de Ralph a acciones de recuperación de Agent Teams

## Manejo de errores

| Error | Recuperación |
|-------|-------------|
| Artefacto invalido tras max reescrituras | Marcar `needs_human_review`, continuar con siguiente artefacto |
| Timeout del Arquitecto (>5min/US) | Continuar con mapa de dominios parcial, stories marcadas `sequential-only` |
| Crash de worker Fase 1 | El Líder reasigna al worker restante |
| Crash de worker Fase 2 | La story vuelve a `ready-for-dev`, otro worker la toma |
| Conflicto de dominio de archivo detectado en impl | El Líder detiene worker en conflicto, secuencia las stories |
| Conflicto en sprint-status.yaml | Patrón de escritor único (solo el Líder) |
| Falla el Gate PRD (<80%) | Abortar con mensaje claro, sugerir mejora del PRD |
| Todos los workers atascados | El Líder escala a humano |

## Limitaciones

- Máximo 5 agentes en total (1 líder + 3 por fase, transición entre fases ~30s)
- La calidad depende de la calidad del PRD/tech spec de entrada
- El mapeo de dominios de archivo es heurístico (las utilidades compartidas pueden no detectarse)
- +30-40% overhead de tokens vs secuencial
- Requiere Agent Teams Research Preview (la API puede cambiar)
- No es adecuado para EPICs/US que requieran decisiones humanas interactivas durante el proceso
- La transición de fase requiere apagado + relanzamiento (~30s de latencia)
