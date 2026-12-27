---
description: "Equipo de Revisión de Seguridad - auditoría de seguridad paralela multidimensión con subagentes"
argument-hint: "[--scope=full|code|deps|infra] [--max-workers=3] [--engine=subagents|teams]"
---

# Equipo de Revisión de Seguridad - Auditoria de Seguridad Paralela Multi-Dimension

Orquestar una auditoria de seguridad completa usando Claude Code Agent Teams (v2.1.32+). Lanza un líder de seguridad (opus) mas 3 revisores haiku especializados, cada uno analizando una dimension de seguridad diferente en paralelo: vulnerabilidades del código fuente, cadena de suministro/dependencias, e infraestructura/configuracion.

## Argumentos

$ARGUMENTS

- `--scope=full`: Alcance de la auditoria (por defecto: `full`). Opciones: `full`, `code`, `deps`, `infra`
- `--max-workers=3`: Máximo de revisores paralelos (por defecto: 3, max: 3)
- `--engine=subagents`: Motor de ejecución (por defecto: `subagents`). Opciones: `subagents` (delegación a subagentes mediante la herramienta `Agent`, sin requisitos previos), `teams` (Agent Teams experimental). Ver «Motor de ejecución»
- `--severity=medium`: Severidad minima a reportar: `low`, `medium`, `high`, `critical`
- `--output-dir=<path>`: Directorio de salida personalizado para resultados de seguridad
- `--dry-run`: Mostrar composición del equipo y plan de escaneo sin ejecutar
- `--sarif`: Emitir resultados en formato SARIF (para integración CI/CD)
- `--max-cost=<dollars>`: Presupuesto máximo en dólares. Si el costo paralelo estimado supera este umbral, la ejecución se bloquea con un mensaje OVER BUDGET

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

**Alcance**: `--scope=full|code|deps|infra` se aplica a ambos motores (`full` = 3 reviewers en paralelo, un alcance único = un solo reviewer).

**Diferencia con `/security-review` nativo**: el comando integrado `/security-review` de Claude Code solo analiza el diff (cambios pendientes de la rama actual). `/bear-team:security` audita todo el repositorio según el alcance elegido (código, dependencias, infraestructura). Usar `/security-review` antes de un commit o una PR, `/bear-team:security` para una auditoría completa.

## Prerequisitos

- Claude Code v2.1.32+ con soporte de Agent Teams — solo con `--engine=teams`
- Variable de entorno `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` configurada — solo con `--engine=teams`
- Docker disponible para ejecutar escaneadores de seguridad
- `Tools/AgentTeams/lib/compatibility-check.sh` disponible
- `Tools/AgentTeams/lib/result-aggregator.sh` disponible
- `Tools/AgentTeams/lib/cost-estimator.sh` disponible

> ℹ️ Estos scripts se instalan automáticamente con bear-craft (`make install-agentteams` o mediante el instalador). Si faltan, el comando continúa en **modo degradado**: estimación de coste manual y `--ralph-mode` no disponible (no bloqueante).

## Protección Fast Mode (Confirmación Bloqueante)

**OBLIGATORIO**: Antes de lanzar el equipo, el líder de seguridad DEBE:

1. Detectar si el Fast Mode esta activo (indicador lightning bolt en la terminal)
2. Si el Fast Mode esta activo:
   - Mostrar el dashboard comparativo estándar vs fast via `cost-estimator.sh --fast-mode`
   - **Mostrar una advertencia bloqueante** con los costos comparados:
     ```
     ⚠️  FAST MODE DETECTADO — Costos Opus 2x mas altos!

     | Modo     | Input ($/M) | Output ($/M) | Costo estimado esta revisión |
     |----------|-------------|--------------|------------------------------|
     | Estándar | $4.00       | $20.00       | ~$X.XX                       |
     | Fast     | $8.00       | $40.00       | ~$Y.YY                       |

     ¿Desea continuar en Fast Mode? (si/no)
     Recomendación: escriba /fast para desactivar antes de continuar.
     ```
   - **Esperar la confirmación explicita** del usuario antes de continuar
   - Si el usuario rechaza, abortar con un mensaje sugiriendo `/fast` para desactivar

## Composición del equipo

| Rol | Modelo | Agente | Responsabilidad |
|-----|--------|--------|-----------------|
| Líder de Seguridad | opus | Personalizado (líder de equipo) | Orquestación, modelado de amenazas, reporte |
| Revisor de Código | haiku | `{tech}-reviewer` | Análisis de vulnerabilidades del código fuente |
| Auditor de Dependencias | haiku | `{tech}-reviewer` | Cadena de suministro, CVE, cumplimiento de licencias |
| Revisor de Infraestructura | haiku | `devops-engineer` o `docker-architect` | Seguridad de contenedores, secretos, configuración |

**Tamaño del equipo**: 4 agentes (1 líder + 3 workers). Composición fija para revisión de seguridad.

## Proceso

### Paso 1: Reconocimiento del proyecto

El líder de seguridad realiza el reconocimiento inicial:

1. Detectar stacks tecnológicos (misma detección que team-audit)
2. Identificar puntos de entrada: endpoints API, formularios, carga de archivos
3. Mapear la superficie de ataque: rutas publicas, limites de autenticación, flujos de datos
4. Crear esquema de modelo de amenazas (categorías STRIDE)

### Paso 2: Verificación de compatibilidad

```bash
# Verificar que el agente revisor de código tiene las herramientas requeridas
Tools/AgentTeams/lib/compatibility-check.sh \
  --agent Dev/i18n/en/<Tech>/agents/<tech>-reviewer.md \
  --require-tools Read,Glob,Grep,Bash

# Verificar revisor de infraestructura
Tools/AgentTeams/lib/compatibility-check.sh \
  --agent Dev/i18n/en/Common/agents/devops-engineer.md \
  --require-tools Read,Glob,Grep,Bash
```

### Paso 3: Lanzamiento del equipo (Fan-Out)

**Estimación de costos**: El líder de seguridad estima los costos via `cost-estimator.sh --task-type security --techs <worker_count>`.

**Protección de presupuesto**: Si se especifica `--max-cost`, verificar que el costo estimado <= max_cost. Si hay exceso: mostrar `OVER BUDGET`, abortar.

**Contexto lean por worker**: Cada revisor solo recibe el contexto necesario para su dimension:
- Revisor de Código → `@.claude/references/<tech>/CLAUDE.md` + lista de archivos fuente
- Auditor de Dependencias → lista de archivos lockfile (composer.lock, package-lock.json, etc.)
- Revisor de Infra → Dockerfiles, docker-compose.yml, configs CI/CD

```
Líder de Seguridad (opus) — orquesta via TaskCreate/SendMessage
  |
  +-- [Revisores paralelos] --------------------+
  |   Revisor de Código (haiku): Análisis fuente |
  |   Auditor de Deps (haiku): Cadena suministro |
  |   Revisor de Infra (haiku): Configuración    |
  +----------------------------------------------+
  |
  v (barrera de sincronización)
  |
  Líder de Seguridad: Correlacionar, priorizar, reportar
```

El líder crea 3 tareas via `TaskCreate`:

**Plantilla de spawn estructurada (TaskCreate)**: El líder DEBE incluir en cada tarea:
```
Subject: "Revisión de seguridad <dimension>"
Description:
  Proyecto: <nombre-del-proyecto>
  Dimension: <code|deps|infra>
  Scope: <archivos/directorios a analizar>
  Herramientas: <comandos docker a usar>
  Formato de salida: findings en formato { severidad, categoría, archivo, descripción }
activeForm: "Revisión de seguridad <dimension>"
```

#### Tarea A: Revisión de seguridad del código fuente

**Alcance**: Análisis de vulnerabilidades del código fuente de la aplicación

| Verificación | Que buscar | Categoría OWASP |
|--------------|-----------|-----------------|
| Autorización | Controles de acceso ausentes, IDOR, escalamiento de privilegios | A01:2025 |
| Criptografía | Algoritmos débiles, claves hardcodeadas, aleatorio inseguro | A04:2025 |
| Inyección | Patrones de inyección SQL, NoSQL, comandos OS, LDAP | A05:2025 |
| XSS | Salida sin escapar, innerHTML, dangerouslySetInnerHTML | A05:2025 |
| Validación de entrada | Sanitización ausente, coerción de tipos, carga de archivos | A05:2025 |
| Autenticación | Políticas de contraseña débiles, MFA ausente, fijación de sesión | A07:2025 |
| Logging | Datos sensibles en logs, pista de auditoria ausente | A09:2025 |
| Manejo de errores | Stack traces en respuestas, errores verbosos | A10:2025 |

**Comandos Docker por stack**:

```bash
# PHP/Symfony
docker compose exec php vendor/bin/phpstan analyse --level=max

# React/Node
docker compose exec node npm run lint -- --rule 'no-eval: error'
# --plugin solo no activa ninguna regla (salida 0): indicar las reglas
docker compose exec node npx eslint --plugin security \
  --rule 'security/detect-eval-with-expression: error' \
  --rule 'security/detect-child-process: error' \
  --rule 'security/detect-non-literal-fs-filename: error' \
  --rule 'security/detect-unsafe-regex: error' .

# Python
docker compose exec app bandit -r src/
docker compose exec app ruff check --select S .

# General (todos los stacks)
# Patrones grep para vulnerabilidades comunes
# Buscar: eval(, exec(, system(, shell_exec(, innerHTML, dangerouslySetInnerHTML
# Buscar: contraseñas hardcodeadas, claves API, tokens en el código fuente
```

#### Tarea B: Auditoria de dependencias / cadena de suministro

**Alcance**: Análisis de vulnerabilidades y licencias de dependencias de terceros (OWASP A03:2025 - Software Supply Chain Failures)

| Verificación | Que analizar |
|--------------|-------------|
| CVEs conocidos | Todas las dependencias directas y transitivas |
| Severidad | CVEs críticos y altos que requieren acción inmediata |
| Cumplimiento de licencias | Licencias copyleft en proyectos propietarios |
| Paquetes desactualizados | Paquetes con parches de seguridad disponibles |
| Typosquatting | Nombres de paquetes sospechosos similares a paquetes populares |
| Deps no utilizadas | Dependencias declaradas pero nunca importadas |

**Comandos Docker por stack**:

```bash
# PHP
docker compose exec php composer audit --format=json
docker compose exec php composer outdated --direct

# Node/React/Angular/Vue
docker compose exec node npm audit --json
docker compose exec node npm outdated

# Python
docker compose exec app pip-audit --format=json
docker compose exec app pip list --outdated

# Flutter/Dart
docker run --rm -v $(pwd):/app -w /app dart dart pub outdated --json

# C#/.NET
docker compose exec app dotnet list package --vulnerable
docker compose exec app dotnet list package --outdated
```

#### Tarea C: Revisión de seguridad de infraestructura / configuración

**Alcance**: Docker, configuración de despliegue, gestión de secretos (OWASP A02:2025 - Security Misconfiguration)

| Verificación | Que analizar |
|--------------|-------------|
| Seguridad de Dockerfile | Fijación de imagen base, usuario no-root, builds multi-etapa |
| Exposición de secretos | Archivos .env, credenciales hardcodeadas, secretos sin cifrar |
| Docker Compose | Contenedores privilegiados, puertos expuestos, montajes de volúmenes |
| Política de red | Exposición innecesaria de puertos, aislamiento de red ausente |
| TLS/SSL | Validación de certificados, versiones de protocolo, suites de cifrado |
| Seguridad CI/CD | Inyección de secretos, permisos de pipeline, integridad de artefactos |
| Permisos de archivos | Configs legibles por todos, exposición de .git, archivos de backup |

**Comandos de escaneo**:

```bash
# Seguridad Docker
docker compose config --quiet  # Validar sintaxis de compose
# Revisar Dockerfiles para: USER root, tags latest, ADD vs COPY

# Escaneo de secretos
# Buscar: archivos .env no en .gitignore
# Buscar: AWS_SECRET, PRIVATE_KEY, password=, token= en el codigo fuente
# Buscar: secretos codificados en base64, claves SSH en el repo

# Revisión de configuración
# Verificar: políticas CORS, cabeceras CSP, HSTS
# Verificar: modo debug deshabilitado en configs de producción
# Verificar: rate limiting configurado
```

### Paso 4: Barrera de sincronización

El líder de seguridad espera a que las 3 tareas de los revisores se completen.

**Cadencia de sondeo (B5)**: `TaskList` cada 30 segundos. Después de 3 sondeos consecutivos sin cambios, reducir a 60 segundos. Usar los hooks `TeammateIdle`/`TaskCompleted` (v2.1.33+) si están disponibles.

**Verbosidad de mensajes (B4)**: Los revisores DEBEN limitar sus mensajes de finalización a < 50 tokens. Formato: `DONE: <dimension> <findings_count> findings (<critical>C/<high>H/<medium>M)`. Escribir los detalles en el archivo de resultados.

**Recuperación de contexto del líder (A6)**: Para mitigar el bug de compactación de contexto (#23620), el líder DEBE releer `TaskList` después de cada finalización de revisor para refrescar su conocimiento del estado del equipo.

Timeout: 8 minutos por revisor. Si un revisor excede el timeout, el líder continua con los resultados disponibles y registra la brecha.

### Paso 5: Correlación y priorización

El líder de seguridad correlaciona los hallazgos a través de las 3 dimensiones:

1. **Referencia cruzada**: Una dependencia vulnerable (Tarea B) utilizada en una ruta de código propensa a inyección (Tarea A) se eleva a Crítico
2. **Análisis de cadena de ataque**: Combinar hallazgos para identificar rutas de ataque multi-paso
3. **Deduplicar**: El mismo problema encontrado por multiples revisores se fusiona
4. **Priorizar**: Puntuar cada hallazgo por severidad x explotabilidad x impacto

**Matriz de severidad**:

| Severidad | Rango CVSS | Respuesta |
|-----------|-----------|-----------|
| Crítico | 9.0 - 10.0 | Corrección inmediata requerida |
| Alto | 7.0 - 8.9 | Corregir dentro del sprint actual |
| Medio | 4.0 - 6.9 | Planificar para el próximo sprint |
| Bajo | 0.1 - 3.9 | Backlog / aceptar riesgo |

### Paso 6: Generación del reporte

```
================================================================
EQUIPO DE REVISIÓN DE SEGURIDAD - Reporte
================================================================

Proyecto: <nombre-proyecto>
Fecha: YYYY-MM-DD
Alcance: <full|code|deps|infra>
Equipo: 1 líder + 3 revisores

================================================================
RESUMEN EJECUTIVO
================================================================

| Severidad | Cantidad |
|-----------|----------|
| Crítico | X |
| Alto | X |
| Medio | X |
| Bajo | X |
| Total | X |

Nivel de riesgo global: <Critico|Alto|Medio|Bajo>

================================================================
HALLAZGOS POR DIMENSION
================================================================

-- CÓDIGO FUENTE (Revisor de Código) --

| # | Severidad | Categoría | Archivo | Descripción |
|---|-----------|-----------|---------|-------------|
| 1 | ALTO | A05:Inyección | src/... | Inyección SQL en... |
| 2 | MEDIO | A07:Auth | src/... | Contraseña débil... |

-- DEPENDENCIAS (Auditor de Dependencias) --

| # | Severidad | Paquete | Versión | CVE | Corrección disponible |
|---|-----------|---------|---------|-----|----------------------|
| 1 | CRÍTICO | lib-x | 1.2.3 | CVE-2026-XXXX | 1.2.4 |
| 2 | ALTO | lib-y | 4.5.6 | CVE-2026-YYYY | 5.0.0 |

-- INFRAESTRUCTURA (Revisor de Infra) --

| # | Severidad | Componente | Descripción |
|---|-----------|------------|-------------|
| 1 | ALTO | Dockerfile | Ejecutando como root |
| 2 | MEDIO | .env | No en .gitignore |

================================================================
CADENAS DE ATAQUE (Hallazgos correlacionados)
================================================================

Cadena 1: Inyección SQL via dependencia vulnerable
  Paso 1: Librería ORM desactualizada (CVE-2026-XXXX)
  Paso 2: Entrada de usuario llega al query builder sin sanitización
  Impacto: Compromiso de base de datos
  Severidad: CRÍTICO

================================================================
PLAN DE REMEDIACIÓN
================================================================

| Prioridad | Acción | Esfuerzo | Impacto |
|-----------|--------|----------|---------|
| 1 | Actualizar lib-x a 1.2.4 | Bajo | Corrige CVE-2026-XXXX |
| 2 | Agregar sanitización de entrada en src/... | Medio | Bloquea inyección |
| 3 | Cambiar a usuario Docker no-root | Bajo | Reduce radio de explosion |

================================================================
MÉTRICAS DE EJECUCIÓN
================================================================

| Métrica | Valor |
|---------|-------|
| Tiempo total | Xs (vs ~Ys secuencial) |
| Aceleracion | ~X.Xx |
| Tokens totales | ~XK |
| Hallazgos descubiertos | X |
| Revisores completados | 3/3 |
```

### Paso 7: Limpieza

El líder de seguridad envía `shutdown_request` a todos los revisores y limpia los directorios de salida aislados.

## Expectativas de rendimiento

| Alcance | Estimación secuencial | Estimación equipo | Aceleración | Overhead de tokens |
|---------|-----------------------|-------------------|-------------|-------------------|
| Solo código | ~5 min | ~5 min | 1x (sin paralelismo) | 0% |
| Solo deps | ~3 min | ~3 min | 1x (sin paralelismo) | 0% |
| Completo | ~12 min | ~6 min | ~2x | +30% |

**Nota**: El alcance completo se beneficia del paralelismo de 3 vias. Los alcances individuales (`--scope=code`) se ejecutan como tareas de un solo worker sin overhead de equipo.

## Manejo de errores

| Error | Recuperación |
|-------|-------------|
| Timeout del revisor (>8min) | El líder continua con resultados parciales, registra la brecha |
| Crash del revisor | El líder registra el error, reporta la dimension como "no evaluada" |
| Docker no disponible | El revisor recurre a análisis de patrones solo en código fuente |
| Sin vulnerabilidades encontradas | El reporte indica estado limpio (no es un error) |
| Herramienta de escaneo no instalada | El revisor omite el escaneador, usa análisis basado en grep |

## Limitaciones

- Equipo fijo de 4 agentes (1 líder + 3 revisores)
- No puede reemplazar herramientas especializadas de seguridad (SAST/DAST/SCA) -- las complementa
- Los hallazgos dependen del conocimiento de seguridad del modelo (sin detección de zero-day)
- El costo de tokens es ~30% mayor que secuencial debido a la duplicación de contexto
- Requiere Agent Teams Research Preview (la API puede cambiar)
- La calidad de la correlación de cadenas de ataque depende de la capacidad de razonamiento del agente líder
