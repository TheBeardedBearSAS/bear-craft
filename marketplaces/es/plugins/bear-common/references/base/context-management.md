# Gestión del Contexto

## Visión general

La ventana de contexto es **EL recurso crítico** en Claude Code. Cada token cuenta. Una gestión eficaz del contexto es la diferencia entre un asistente productivo y uno que pierde el hilo.

> **Fuente:** Recomendación #1 de Anthropic — "The context window is the single most important resource to manage."

**Principios:**
- El contexto es un recurso finito y valioso
- CLAUDE.md y las reglas compiten por la atención del modelo
- Usar sub-agentes para las investigaciones
- Limpiar el contexto entre tareas

---

## Tabla de contenidos

1. [Reglas de tamaño CLAUDE.md](#reglas-de-tamaño-claudemd)
2. [Limpieza del contexto](#limpieza-del-contexto)
3. [Sub-agentes para investigaciones](#sub-agentes-para-investigaciones)
4. [Context compaction](#context-compaction)
5. [Bucles de verificación](#bucles-de-verificación)
6. [Plan Mode](#plan-mode)
7. [Seguimiento de tokens](#seguimiento-de-tokens)
8. [Checklist](#checklist)
9. [Compaction hints en CLAUDE.md](#compaction-hints-en-claudemd)
10. [CLAUDE.local.md para preferencias personales](#claudelocalmd-para-preferencias-personales)
11. [Anti-patrones de contexto](#anti-patrones-de-contexto)
12. [Buenas prácticas de redacción CLAUDE.md](#buenas-prácticas-de-redacción-claudemd)
13. [Optimización de rendimiento](#optimización-de-rendimiento)
14. [Patrones de comunicación](#patrones-de-comunicación)
15. [Nuevos comandos de contexto](#nuevos-comandos-de-contexto)
16. [Agent frontmatter](#agent-frontmatter)
17. [Managed settings](#managed-settings)
18. [Monitor y eventos en segundo plano](#monitor-y-eventos-en-segundo-plano)

---

## Reglas de tamaño CLAUDE.md

### Limite recomendado

> **CLAUDE.md principal: menos de 200 líneas (objetivo de Anthropic).**
> Cada instrucción adicional diluye la atención sobre las instrucciones existentes.

### Estrategia de modularidad

```
.claude/
  CLAUDE.md              <- Resumen (menos de 200 líneas)
  rules/                 <- Reglas detalladas (cargadas al iniciar; bajo demanda con frontmatter `paths:`)
    01-workflow-analysis.md
    04-solid-principles.md
    05-kiss-dry-yagni.md
    ...
  references/            <- Documentación técnica
  skills/                <- Competencias bajo demanda
```

> **Nota:** los archivos `.claude/rules/*.md` sin frontmatter `paths:` se cargan al iniciar con la misma prioridad que `.claude/CLAUDE.md`. Solo las reglas con globs `paths:` se cargan bajo demanda, cuando Claude trabaja con archivos coincidentes.

### Buenas prácticas

| Práctica | Descripción |
|----------|-------------|
| **CLAUDE.md corto** | Visión general, enlaces a reglas |
| **Reglas modulares** | Un archivo por tema en `.claude/rules/` |
| **Referencias separadas** | Docs técnicos en `.claude/references/` |
| **Skills bajo demanda** | Competencias cargadas solo cuando necesarias |

### Que va en CLAUDE.md vs Rules

| Contenido | Ubicación |
|-----------|-----------|
| Tecnologías soportadas | CLAUDE.md |
| Comandos disponibles | CLAUDE.md |
| Agentes disponibles | CLAUDE.md |
| Compatibilidad Claude Code | CLAUDE.md |
| Principios SOLID detallados | `${CLAUDE_PLUGIN_ROOT}/rules/04-solid-principles.md` |
| Reglas de seguridad | `${CLAUDE_PLUGIN_ROOT}/rules/11-security.md` |
| Workflow de análisis | `${CLAUDE_PLUGIN_ROOT}/rules/01-workflow-analysis.md` |

---

## Limpieza del contexto

### Cuando usar `/clear`

```
Usar /clear:
- Entre dos tareas NO relacionadas
- Después de una larga investigación
- Cuando el contexto supera el 50% de la ventana
- Antes de comenzar una nueva feature

NO usar /clear:
- En medio de una tarea en curso
- Si el contexto anterior es necesario
- Justo después de cargar archivos relevantes
```

### Signos de contaminación del contexto

- Claude repite información ya proporcionada
- Las respuestas se vuelven menos precisas
- Claude confunde elementos de tareas diferentes
- Los errores aumentan a pesar de instrucciones claras

### Patrón: Investigación luego implementación

```
Sesión 1: Investigación
  -> Leer código, entender la arquitectura
  -> Documentar hallazgos
  -> /clear

Sesión 2: Implementación
  -> Cargar solo los archivos necesarios
  -> Implementar con un contexto limpio
```

---

## Sub-agentes para investigaciones

### Principio

> **Delegar las búsquedas a sub-agentes para mantener el contexto principal limpio.**

Los sub-agentes (herramienta Task) tienen su propia ventana de contexto. Usar un sub-agente para explorar el codebase evita contaminar el contexto principal.

### Cuando usar un sub-agente

| Situación | Acción |
|-----------|--------|
| Buscar archivo/patron especifico | Glob/Grep directamente |
| Explorar arquitectura desconocida | Sub-agente Explore |
| Investigación multi-archivo (> 3) | Sub-agente Explore |
| Planificar una implementación | Sub-agente Plan |
| Tarea independiente en paralelo | Sub-agente general-purpose |

### Ejemplo

```
# En lugar de leer 20 archivos en el contexto principal:

Task(Explore): "Como funciona la autenticación en este proyecto?
  Lista los archivos, patrones y dependencias."

# El sub-agente explora y devuelve un resumen
# El contexto principal permanece limpio
```

### Agent frontmatter (v2.1.78+)

Los agentes personalizados soportan campos frontmatter para controlar su comportamiento:

```yaml
---
effort: low          # Nivel de esfuerzo (low/medium/high)
maxTurns: 10         # Número máximo de turnos
disallowedTools:     # Herramientas no permitidas
  - Edit
  - Write
---
```

Estos campos permiten optimizar los costos y el alcance de los sub-agentes.

---

## Context compaction

### Funcionamiento

Claude Code compacta automáticamente el contexto cuando se acerca a los limites de la ventana. Los mensajes antiguos se resumen para liberar espacio.

> **Historial append-only (Opus y Sonnet 5.5 y 5.6, Haiku 5.5, Fable/Mythos 5.1 y 5.2):** modificar un mensaje anterior, reconstruir `system` o `tools`, o resumir turnos antiguos en su lugar invalida los bloques de thinking siguientes; Opus 5.6, Sonnet 5.6, Mythos 5.1 y Fable/Mythos 5.2 responden entonces siempre con un error 400. Añadir al final del historial en lugar de reescribirlo. Fuente: [prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices).

### Compactación proactiva

A partir del 70% de contexto usado, ejecutar `/compact` proactivamente para evitar una compactación automática no controlada.

El comando `/memory` (v2.1.59+) permite guardar aprendizajes persistentes de sesión que sobreviven a las compactaciones y nuevas sesiones.

### Hook PreCompact

Usar el hook `PreCompact` para guardar el contexto crítico antes de una compactación:

```json
{
  "hooks": {
    "PreCompact": [
      {
        "matcher": "auto",
        "hooks": [{
          "type": "command",
          "command": "cat .claude/context-essentials.md"
        }]
      }
    ]
  }
}
```

### Hook PostCompact

El hook `PostCompact` (v2.1.76+) se ejecuta después de la compactación, pero su salida nunca llega al modelo. Reservarlo para efectos secundarios como un registro; para reinyectar contexto, ver la sección siguiente:

```json
{
  "hooks": {
    "PostCompact": [
      {
        "matcher": "auto",
        "hooks": [{
          "type": "command",
          "command": "date >> .claude/compactions.log"
        }]
      }
    ]
  }
}
```

A partir de v2.1.105, el hook `PreCompact` puede **bloquear** la compactación mediante el código de salida 2, permitiendo controlar cuando ocurre la compactación.

### Hooks de re-inyeccion

Usar el hook `SessionStart` con el matcher `compact` para re-inyectar el contexto crítico después de una compactación:

```json
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "compact",
        "hooks": [{
          "type": "command",
          "command": "cat .claude/context-essentials.md"
        }]
      }
    ]
  }
}
```

### Preparar el contexto esencial

Crear un archivo `.claude/context-essentials.md` con:
- Decisiones arquitecturales clave
- Convenciones del proyecto
- Tareas en curso
- Restricciones críticas

---

## Bucles de verificación

### Principio

> **Siempre proporcionar medios de verificación: tests, screenshots, outputs esperados.**
> Fuente: "2-3x improvement in final result quality" (Anthropic)

### Patrón: Especificación-Implementación-Verificación

```
1. ESPECIFICACIÓN
   -> Definir el comportamiento esperado
   -> Proporcionar ejemplos de input/output
   -> Escribir tests primero (TDD)

2. IMPLEMENTACIÓN
   -> Codificar la solución

3. VERIFICACIÓN
   -> Ejecutar tests
   -> Comparar con outputs esperados
   -> Corregir si es necesario
   -> Repetir hasta satisfacción
```

### Ejemplos de bucles eficaces

```
Bucle TDD:
  test (RED) -> código (GREEN) -> refactor -> test (GREEN)

Bucle UI:
  screenshot antes -> modificación -> screenshot después -> comparar

Bucle API:
  spec OpenAPI -> implementación -> test curl -> comparar respuesta

Bucle CI:
  modificar código -> ejecutar tests -> corregir fallos -> re-ejecutar
```

### Anti-patrones

```
NO HACER:
- Implementar sin tests
- Suponer que funciona sin verificar
- Ignorar errores de tests
- Pasar a la siguiente tarea sin verificación
```

---

## Plan Mode

### Cuando invertir en planificación

| Situación | Acción |
|-----------|--------|
| Bug simple, 1 archivo | Corregir directamente |
| Feature simple, < 3 archivos | Implementar directamente |
| Feature compleja, > 3 archivos | Plan Mode |
| Refactoring arquitectural | Plan Mode |
| Elección tecnológica | Plan Mode |
| Impacto incierto | Plan Mode |

### Ventajas del Plan Mode

- Explorar el codebase antes de actuar
- Identificar archivos impactados
- Proponer un enfoque antes de implementar
- Evitar retrabajo

---

## Seguimiento de tokens

### Linea de estado

La linea de estado de Claude Code muestra el porcentaje de contexto utilizado. Monitorear este indicador para anticipar compactaciones. Desde Claude Code 2.1.336 se calcula sobre la ventana de auto-compactación (como `/context`): 100 % es el punto en que se activa la compactación, no la ventana completa del modelo.

### Umbrales de acción

| Contexto usado | Acción |
|----------------|--------|
| < 30% | Normal, continuar |
| 30-60% | Monitorear, evitar lecturas innecesarias |
| 60-80% | Delegar a sub-agentes, considerar /clear |
| > 80% | Compactación inminente, guardar contexto crítico |

### Comando /context (v2.1.74+)

El comando `/context` proporciona sugerencias accionables para optimizar el uso del contexto. Usar regularmente para identificar fuentes de desperdicio.

### Comando /effort (v2.1.72+)

Ajustar el nivel de esfuerzo del modelo según la complejidad de la tarea:

| Comando | Efecto | Uso |
|---------|--------|-----|
| `/effort low` | Razonamiento mínimo, respuestas rápidas | Tareas simples, lookups, clasificación |
| `/effort medium` | Profundidad estándar | Implementación estándar |
| `/effort high` | Razonamiento profundo | Razonamiento complejo, arquitectura |
| `/effort xhigh` | Razonamiento muy profundo (el nivel más profundo es `max`) | Decisiones críticas, migraciones complejas, ADR |
| `/effort ultracode` | Toggle separado (v2.1.284+), Dynamic Workflows | Máximo rendimiento de código — pipelines automatizados, generación masiva |

> **El esfuerzo no cambia de modelo:** ajusta la profundidad de razonamiento del modelo actual; el modelo se elige con `/model`. Combinaciones recomendadas: `low` con Haiku 5.5, `medium` con Sonnet 5.6, `high`/`xhigh` con Opus 5.6.

> **Esfuerzo por defecto en Claude Code:** medium en Fable 5.2, Opus 5.6, Sonnet 5.6 y Haiku 5.5, y en la versión 5.5 de Opus y Sonnet; los modelos más antiguos tienen otros valores (ver la documentación «model config»). La API tiene sus propios valores por defecto.
> **Fable 5.2** (`claude-fable-5-2`, $8/$40 por Mtok) es el modelo Fable actual, adecuado para agentes creativos/narrativos; Fable 5.1 y Fable 5 siguen disponibles (legacy). En Fable 5.2 (como en Mythos 5.2) el razonamiento está siempre activo (solo modo adaptive) y, a partir de `high`, precede a casi cada respuesta: para reducirlo, baja el esfuerzo — una instrucción «responde directamente» no basta a partir de `medium`. **Mythos** tiene disponibilidad limitada (solo Cyber Verification Program). La lectura de caché cuesta el 5 % del precio de entrada en Opus/Sonnet 5.5 y el 2,5 % en Fable/Mythos 5.1 y 5.2; 10 % en los demás modelos, incluidos Fable 5 y Mythos 5 ([pricing](https://platform.claude.com/docs/en/about-claude/pricing)).

> **Thinking por defecto y migración de la API:** en Opus 5.6, Sonnet 5.6, Sonnet 5.5 y Haiku 5.5 (como en los modelos legacy Opus 5 y Sonnet 5), el thinking está activo cuando se omite `thinking`: seleccionar los bloques por `type` y no por posición, y dejar margen en `max_tokens`. Solo se desactiva (`disabled`) en Haiku 5.5 y Opus 5, con esfuerzo `high` o inferior; en Opus y Sonnet 5.5 y 5.6, `disabled` devuelve un error 400, y solo Sonnet 5.5 acepta `between_tools`, el ajuste mínimo. `budget_tokens` devuelve un error 400 desde Claude 4.7 (usar `effort` en su lugar) y el prellenado del último turno del asistente ya no se admite desde Claude 4.6. Fuente: [prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices).

### Alerta de inactividad (v2.1.84+)

Después de 75+ minutos de inactividad, Claude sugiere automáticamente `/clear` para evitar un contexto obsoleto.

### Estrategia multi-sesión

Para tareas complejas, dividir el trabajo en sesiones cortas y enfocadas. Cada sesión usa un contexto fresco, reduciendo el consumo de tokens en aproximadamente un 55%:

```
Sesión 1: Investigación (leer, analizar, documentar)
  -> /memory para guardar conclusiones
  -> /clear

Sesión 2: Implementación (codificar, testear)
  -> El /memory anterior se carga automáticamente
  -> Contexto fresco, sin contaminación
```

### Tareas planificadas /loop (v2.1.71+)

El comando `/loop` permite planificar tareas recurrentes:

```bash
/loop 5m /bear-gate:check commit    # Verificar cada 5 minutos
/loop "Monitorear tests CI"           # Auto-cadencia por el modelo
```

Alias: `/proactive` (v2.1.105+).

---

## Worktrees paralelos

### Principio

> **"Single biggest productivity unlock"** — Boris Cherny (Anthropic)

Usar `git worktree` para trabajar en multiples ramas simultaneamente con sesiones Claude independientes.

### Setup

Desde v2.1.53+, Claude Code soporta el flag nativo `--worktree` (`-w`) para crear y trabajar en worktrees aislados:

```bash
# Flag nativo (v2.1.53+) — crea un worktree aislado automáticamente
claude --worktree "Implementar autenticacion JWT"
claude -w "Revisar el codigo de autenticacion"

# Método manual (todas las versiones)
git worktree add ../feature-auth feature/auth
cd ../feature-auth && claude

git worktree add ../review-auth feature/auth
cd ../review-auth && claude
```

### Patrón Writer/Reviewer

```
Terminal 1 (Writer):
  cd ../feature-auth
  claude "Implementar autenticación JWT"

Terminal 2 (Reviewer):
  cd ../review-auth
  claude "Revisar el código de autenticación"
  # Contexto fresco, sin sesgo de autor
```

### Limpieza

```bash
git worktree remove ../feature-auth
git worktree remove ../review-auth
```

### Recomendaciones

- 3-5 worktrees máximo
- Un worktree = una tarea
- Eliminar worktrees completados
- No compartir sesiones entre worktrees

---

## Checklist

### Antes de cada sesión

- [ ] CLAUDE.md < 200 lineas
- [ ] Reglas modulares en `.claude/rules/`
- [ ] Contexto limpio (sin residuos de tareas anteriores)

### Durante la sesión

- [ ] Monitorear % de contexto
- [ ] Delegar investigaciones a sub-agentes
- [ ] `/clear` entre tareas no relacionadas
- [ ] Proporcionar tests/outputs esperados

### Para tareas complejas

- [ ] Usar Plan Mode
- [ ] Descomponer en sub-tareas
- [ ] Worktrees para paralelismo
- [ ] Bucles de verificación

---

## Compaction hints en CLAUDE.md

### Principio

> **Indicar a Claude que debe preservar durante una compactación.**

Agregar instrucciones de compactación en CLAUDE.md para guiar el resumen durante la compactación automática:

```markdown
# En CLAUDE.md:
Durante la compactación, siempre preservar:
- La lista de archivos modificados
- Los comandos de test
- Las decisiones de arquitectura
```

### Variables de entorno útiles

| Variable | Descripción |
|----------|-------------|
| `CLAUDE_CODE_SUBAGENT_MODEL` | Modelo **por defecto** para sub-agentes sin tipo (ej: `sonnet`). **Desde Claude Code 2.1.251**, el frontmatter `model:` de un agente tiene precedencia: los 11 reviewers con `model: haiku` permanecen en Haiku. **Antes de 2.1.251 era al revés** — esta variable sobrescribía el frontmatter. |
| `CLAUDE_CODE_FORK_SUBAGENT` | `1` para aislar el contexto de los sub-agentes (forked subagents, v2.1.117+); activo por defecto en `-p`, el SDK, desktop y VS Code desde 2.1.302, `0` para desactivarlo |
| `CLAUDE_CODE_SUBAGENT_EFFORT` | Nivel de esfuerzo con el que se ejecutan los sub-agentes (v2.1.316+) |
| `CLAUDE_CODE_DISABLE_NESTED_SESSION_ID` | `1` en un runner self-hosted: `claude -p` ejecutado dentro de una sesión reutiliza el ID y la transcripción de esa sesión (comportamiento anterior a v2.1.317) |
| `CLAUDE_CODE_DISABLE_FEATURE_FLAGS` | `1` detiene la obtención de feature flags sin desactivar la telemetría; cada flag usa su valor por defecto (v2.1.319+) |
| `CLAUDE_CODE_DISABLE_MCP_TASK_BACKGROUND` | `1` hace que Claude Code espere una tarea MCP dentro de su llamada de herramienta en lugar de pasarla a segundo plano (v2.1.319+) |
| `permissions.denyInsteadOfPrompting` (setting) | `true`: una llamada que esperaría un prompt de permiso se rechaza y el turno continúa — terminal, sub-agentes, teammates; solo se respeta desde `~/.claude/settings.json` o `--settings`, no desde un archivo de proyecto (v2.1.319+) |
| `ENABLE_PROMPT_CACHING_1H` / `FORCE_PROMPT_CACHING_5M` | Ampliar/forzar el prompt caching (−40 % en sesiones repetitivas) |
| `CLAUDE_CODE_DISABLE_AUTO_MEMORY` | Poner a `1` para desactivar la memoria automática |

> **Precedencia de modelos — válida desde Claude Code 2.1.251:** `model:` pasado en la invocación > `model:` del frontmatter del agente (donde `inherit` toma el modelo de la conversación) > `CLAUDE_CODE_SUBAGENT_MODEL` > modelo de sesión.
>
> **⚠️ Antes de 2.1.251 el orden era el inverso:** `CLAUDE_CODE_SUBAGENT_MODEL` iba primero y sobrescribía tanto el parámetro de invocación como el frontmatter, incluido `model: inherit`. En esas versiones, `SUBAGENT_MODEL=sonnet` sí ejecutaba en Sonnet los reviewers `model: haiku` — lo contrario de la intención. Comprueba `claude --version` antes de fiarte de esta tabla. Fuente: [documentación de sub-agents](https://code.claude.com/docs/en/sub-agents).

---

## CLAUDE.local.md para preferencias personales

### Principio

Crear un archivo `CLAUDE.local.md` en la raíz del proyecto (gitignore) para preferencias personales que no deben compartirse con el equipo.

```
proyecto/
  .claude/CLAUDE.md      <- Compartido (git)
  CLAUDE.local.md        <- Personal (gitignore)
```

### Contenido típico

- Preferencias de estilo personal
- Rutas locales especificas
- Herramientas personales preferidas

### Configuración

Agregar en `.gitignore`:
```
CLAUDE.local.md
```

---

## Anti-patrones de contexto

| Anti-patron | Descripción | Solución |
|-------------|-------------|----------|
| **Kitchen-sink session** | Hacer todo en una sola sesión | `/clear` entre tareas, sub-agentes |
| **CLAUDE.md sobrecargado** | > 200 lineas diluye la atención | Modularizar en `.claude/rules/` |
| **Sobre-correccion** | Correcciones sucesivas contaminan el contexto | Después de 2 fallos, `/clear` y reformular |
| **Trust-then-verify gap** | Implementar sin verificar | Bucles TDD, tests antes del código |
| **Exploración infinita** | Leer demasiados archivos sin objetivo | Definir el alcance antes de explorar |

---

## Buenas prácticas de redacción CLAUDE.md

### Preferir punteros sobre copias

No copiar código en CLAUDE.md — se vuelve obsoleto. Atención: los imports `@ruta` se cargan al iniciar junto con el archivo que los importa: evitan la duplicación pero **no reducen** el coste de contexto. Para carga bajo demanda, citar la ruta sin `@`, o usar una regla con frontmatter `paths:` / un skill:

```markdown
# En CLAUDE.md:
Ver @.claude/references/symfony/CLAUDE.md para las convenciones Symfony.   # siempre necesario: import @
Documentación API puntual: docs/API.md                                      # bajo demanda: ruta simple, sin @
```

### Énfasis para reglas críticas

Usar `IMPORTANT`, `DEBE`, `NUNCA` con moderación, reservados para las pocas restricciones realmente no negociables — si todo está enfatizado, nada destaca (recomendación de Anthropic):

```markdown
IMPORTANT: Nunca modificar las migraciones existentes.
DEBE ejecutar los tests antes de cada commit.
NUNCA secrets en el código fuente.
```

### Jerarquía de archivos CLAUDE.md

| Archivo | Alcance | Uso |
|---------|---------|-----|
| `~/.claude/CLAUDE.md` | Global (todos los proyectos) | Preferencias personales universales |
| `.claude/CLAUDE.md` o `./CLAUDE.md` | Proyecto (git) | Convenciones del equipo |
| `CLAUDE.local.md` | Proyecto (gitignore) | Preferencias personales del proyecto |

### Mantenimiento regular

- Revisar CLAUDE.md cada trimestre
- Para cada linea, preguntarse: "Si elimino esta linea, Claude cometerá errores?"
- Si no, eliminar la linea
- Tratar CLAUDE.md como código de producción

---

## Optimización de rendimiento

### CLI nativos en lugar de MCPs

Preferir herramientas CLI nativas (Glob, Grep, Read, Edit) sobre equivalentes MCP. Los servidores MCP agregan definiciones de herramientas persistentes en cada turno, consumiendo contexto permanentemente.

| Enfoque | Costo de contexto |
|---------|-------------------|
| Herramienta nativa (Glob, Grep) | 0 tokens adicionales |
| Servidor MCP | ~500-2000 tokens/herramienta/turno |
| CLI externo (gh, aws) | Puntual, via Bash |

### MCP Tool Search (v2.1.80+)

`ToolSearch` permite la carga diferida (lazy loading) de herramientas MCP, reduciendo el consumo de contexto en un **95%**:

| Enfoque | Costo de contexto |
|---------|-------------------|
| MCP clásico (todas las herramientas cargadas) | ~500-2000 tokens/herramienta/turno |
| MCP con Tool Search (lazy loading) | ~50 tokens en total |

Usar `ToolSearch` con `query: "select:tool_name"` para cargar una herramienta bajo demanda.

### Flag --bare (v2.1.81+)

Para llamadas con scripts usando `-p`, usar `--bare` para omitir hooks, LSP y sincronización de plugins:

```bash
claude --bare -p "Analizar este archivo" < input.txt
```

Reducción significativa del tiempo de arranque para automatización.

### Monitor tool (v2.1.98+)

La herramienta `Monitor` permite hacer streaming de eventos de un proceso en segundo plano. Cada linea stdout es una notificación. Usar en lugar de `sleep` + poll para esperar la finalización de un proceso.

### Cambio de modelo en sesión

Usar `/model` para cambiar de modelo según la complejidad de la tarea:

| Comando | Modelo | Uso |
|---------|--------|-----|
| `/model haiku` | Haiku 5.5 | Tareas simples, clasificación |
| `/model sonnet` | Sonnet 5.6 | Tareas estándar, implementación |
| `/model opus` | Opus 5.6 | Razonamiento complejo, arquitectura |
| `/model opusplan` | Opus 5.6 (plan) / Sonnet 5.6 (ejecución) | **Tiering dinámico**: Opus para Plan Mode, Sonnet para la ejecución — optimiza la relación coste/calidad en tareas largas |

### Filtrado de salida via hooks PostToolUse

Usar hooks PostToolUse para filtrar salidas verbosas antes de que Claude las procese:

```json
{
  "hooks": {
    "PostToolUse": [{
      "matcher": "Bash",
      "hooks": [{
        "type": "command",
        "command": "jq -r '.tool_response.stdout // empty' | grep -A 5 -E '(FAIL|ERROR|WARN)' || echo 'All clear'"
      }]
    }]
  }
}
```

> El payload del hook llega como JSON por stdin (`$TOOL_OUTPUT` / `$TOOL_INPUT` no son variables de entorno); leerlo con `jq`.

Reducción potencial: 90%+ para logs verbosos.

### Plugins Code Intelligence

Para lenguajes tipados, una sola llamada `go-to-definition` reemplaza multiples grep + lecturas de archivos:

- PHP: `php-lsp` (Intelephense)
- TypeScript: `typescript-lsp` (vtsls)
- Python: `pyright-lsp`
- Dart: `dart-analyzer`
- C#: `csharp-lsp`

---

## Patrones de comunicación

### Patrón Entrevista

Para features complejas, pedir a Claude que lo entreviste antes de codificar:

```
"Quiero implementar [descripción]. Entrevistame en detalle.
Haz preguntas sobre la implementación técnica, casos limite,
restricciones y compromisos. Continua hasta tener una visión
completa, luego escribe la especificación en SPEC.md."
```

Resultado: especificación completa antes de la implementación, contexto limpio.

### Estructura CIF (Context, Intent, Format)

Estructurar los prompts para maximizar la precisión:

| Elemento | Descripción | Ejemplo |
|----------|-------------|---------|
| **Context** | Situación actual | "En el modulo auth, el token JWT expira después de 15min" |
| **Intent** | Objetivo preciso | "Agregar refresh token con rotación" |
| **Format** | Formato de salida esperado | "Generar el servicio + tests unitarios" |

### Patrón Writer/Reviewer

Usar dos sesiones para mejor calidad (ver también [Worktrees paralelos](#worktrees-paralelos)):

- **Sesión A (Writer):** Implementa la feature
- **Sesión B (Reviewer):** Revisa con contexto fresco (sin sesgo de autor)
- **Sesión A:** Integra el feedback

---

## Managed settings (v2.1.83+)

### Directorio managed-settings.d/

El directorio `managed-settings.d/` permite una configuración modular por fusion alfabetica:

```
.claude/
  managed-settings.d/
    00-base.json          <- Configuración base
    10-security.json      <- Reglas de seguridad
    20-team.json          <- Preferencias del equipo
```

Los archivos se fusionan en orden alfabético, permitiendo a los equipos superponer configuraciones sin conflictos.

---

## Nuevos comandos (v2.1.105+)

| Comando | Descripción | Uso |
|---------|-------------|-----|
| `/btw` | Preguntas rápidas sin cambio de contexto | Lookups, sintaxis, aclaraciones |
| `/hooks` | Gestión interactiva de hooks | Activar/desactivar, probar, depurar |
| `/reload-plugins` | Recarga manual de plugins | Después de actualizar plugins |
| `/reload-skills` (v2.1.157+) | Re-escaneo de skills sin reinicio (distinto de `/reload-plugins`) | Después de agregar/modificar un skill |
| `/proactive` | Alias para `/loop` | Monitoreo proactivo recurrente |

> **⚠️ Trigger Dynamic Workflows renombrado (v2.1.160):** La palabra clave disparadora cambió de `workflow` a **`ultracode`**. Pedir un workflow "con sus propias palabras" sigue funcionando. El nivel `/effort ultracode` (arriba) sigue siendo válido.

> **Hook `MessageDisplay` (v2.1.157+):** Nuevo evento para transformar/ocultar el texto del asistente en pantalla — útil para filtrado estilo RTK en la salida. `SessionStart` puede retornar `reloadSkills: true` para hacer disponibles los skills que instala en la misma sesión.

---

## Variables de entorno adicionales (v2.1.105+)

| Variable | Descripción |
|----------|-------------|
| `CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD=1` | Cargar CLAUDE.md desde `--add-dir` |
| `MAX_THINKING_TOKENS=8000` | Presupuesto fijo de reflexión; el valor se ignora en los modelos de razonamiento adaptativo |
| `SLASH_COMMAND_TOOL_CHAR_BUDGET` | Presupuesto de caracteres para slash commands |
| `CLAUDE_CODE_USE_POWERSHELL_TOOL=1` | PowerShell en lugar de Bash (Windows, v2.1.84+) |
| `OTEL_LOG_USER_PROMPTS` | Log de prompts en trazas (beta) |
| `OTEL_LOG_TOOL_DETAILS` | Log de detalles de herramientas (beta) |
| `OTEL_LOG_TOOL_CONTENT` | Log de contenido de herramientas (beta, verboso) |

### `fallbackModel` — retroceso automático (settings.json, v2.1.166+)

Configuración de **fiabilidad + coste**: hasta 3 modelos de respaldo probados en orden cuando el principal está sobrecargado/no disponible (flag equivalente `--fallback-model`, aplica también a sesiones interactivas).

```json
{ "fallbackModel": ["sonnet", "haiku"] }
```

Para los 5 agentes `opus` (security-auditor, database-architect, migration-specialist, ralph-conductor, tdd-coach), este retroceso `opus → sonnet → haiku` evita interrupciones en picos de carga de Opus sin degradar el trabajo actual. Ejemplo listo en `.claude/settings.local.json.example`.

---

## Skills avanzados (v2.1.105+)

| Frontmatter | Descripción |
|-------------|-------------|
| `context: fork` | Ejecución en contexto aislado (sin contaminación) |
| `disable-model-invocation: true` | Impide la invocación automática por Claude |
| `claudeMdExcludes` (setting) | Excluir CLAUDE.md específicos en monorepos |

**Auto-compactación y skills:** Después de la compactación, los skills se recargan (5K tokens/skill, 25K total max).

---

## Optimización de tokens — Configuración rápida

> **Comando:** `/bear-common:setup-rtk` para configurar automáticamente todas las optimizaciones.

**RTK (Rust Token Killer):** Proxy CLI que reduce el consumo de tokens en un 60-90 % en comandos de desarrollo. Instalación: `rtk init -g`.

**Modelo sub-agentes:** `export CLAUDE_CODE_SUBAGENT_MODEL="sonnet"` — reducción de coste del 40-60 %.

**Hooks de optimización:**

| Hook | Archivo | Impacto |
|------|---------|---------|
| **PostToolUse** (Bash) | `~/.claude/hooks/post-tool-filter.sh` | Guía a Claude a resumir outputs >10KB |
| **PreCompact** | `~/.claude/hooks/pre-compact.sh` | Preserva el contexto crítico antes de la compactación |
| **SessionStart** (compact) | Template `context-reinject.json` | Reinyecta `context-essentials.md` tras la compactación |

Templates disponibles en `.claude/templates/hooks/`: `output-filter.json`, `pre-compact.json`, `context-reinject.json`.

| Optimización | Ahorro |
|---|---|
| RTK + ultra-compact | 60-90 % en outputs CLI |
| SUBAGENT_MODEL=sonnet | 40-60 % coste sub-agentes |
| Hook PostToolUse | Reduce contaminación del contexto |
| Hook PreCompact | Evita pérdida de contexto |
| **Total combinado** | **55-65 % de reducción global** |

> Ejemplos detallados y templates: ver `${CLAUDE_PLUGIN_ROOT}/references/base/context-management.md`

---

## Herramientas de terceros del ecosistema (tokens y contexto)

Además de RTK y los hooks nativos, el ecosistema de Claude Code ofrece herramientas que cubren ángulos no tratados de forma nativa. Ninguna se incluye en Bear Craft: se documentan y se recomiendan.

| Herramienta | Licencia | Ángulo | Rec |
|-------------|----------|--------|-----|
| **caveman** | Apache-2.0 | Compresión de respuestas (output) ~65 % | ✅ Integrar |
| **code-review-graph** | MIT | Grafo AST, lectura del blast radius (~63× mediana, 6,65× vs grep) | ✅ Integrar |
| **token-savior** | MIT | Índice simbólico + compactación de Bash (−80 % no verificable, −45 % de coste remedido) | 🔶 Referenciar (ganancia no reproducible) |
| **claude-token-efficient** | MIT | Reglas CLAUDE.md anti-verbosidad (~63 % output) | ✅ Integrar |
| **context-mode** | ELv2 | Sandbox de outputs, continuidad tras compactación | 🔶 Referenciar (licencia) |
| **claude-context** | MIT | Búsqueda semántica (requiere base vectorial) | 🔶 Referenciar (infra) |

> Catálogo completo, licencias y recetas de activación: `@docs/ECOSYSTEM.md`. Auditar y fijar la versión de cualquier herramienta de terceros antes de instalarla (regla 11).

---

## Recursos

- **Anthropic Best Practices:** [code.claude.com](https://code.claude.com/docs/en/overview)
- **Boris Cherny Workflow:** Worktrees paralelos + bucles de verificación
- **Claude Code Context Management:** Context compaction, `/clear`, sub-agentes
- **`/init`:** Genera automáticamente un CLAUDE.md a partir del análisis del proyecto
- **CLAUDE.md Authoring:** [Builder.io Guide](https://www.builder.io/blog/claude-md-guide), [HumanLayer Blog](https://www.humanlayer.dev/blog/writing-a-good-claude-md)
- **Cost Optimization:** [Anthropic Costs Docs](https://code.claude.com/docs/en/costs)

---

**Ultima actualización:** 2026-04
**Versión:** 1.2.0
**Autor:** The Bearded Bear
