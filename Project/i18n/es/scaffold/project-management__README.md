# Gestión de proyecto

Este directorio contiene la gestión del proyecto.

## Flujo de trabajo

1. `/bear-project:backlog add epic` - Crear un EPIC
2. `/bear-project:backlog add story` - Añadir User Stories
3. `/bear-project:backlog move story US-XXX sprint-N` - Planificar el sprint
4. `/bear-project:backlog add task` o `/bear-workflow:start` - Crear las tareas
5. `/bear-workflow:status --board` - Seguir el avance
6. `/bear-project:backlog move task` - Actualizar los estados

## Estados

| Icono | Estado | Descripción |
|------|--------|-------------|
| 🔴 | To Do | Aún no iniciado |
| 🟡 | In Progress | En curso |
| ⏸️ | Blocked | Bloqueado |
| 🟢 | Done | Terminado |

## Agentes disponibles

### 🎯 Product Owner (`@po`)
Experto en gestión del backlog, personas, User Stories y priorización.
- Certificado CSPO (Certified Scrum Product Owner)
- Domina: INVEST, 3C, Gherkin, SMART, MoSCoW, MMF

### 🔧 Tech Lead (`@tech`)
Experto en arquitectura, descomposición técnica y facilitación Scrum.
- Certificado CSM (Certified Scrum Master)
- Domina: arquitectura hexagonal

## Comandos personalizados

### Generación y gestión del backlog (`/bear-project:`)

| Comando | Descripción |
|---------|-------------|
| `/bear-workflow:plan --only=backlog` | Genera el backlog completo |
| `/bear-workflow:start N` | Descompone el sprint N en tareas |
| `/bear-project:migrate --analyze` | Analizar el backlog existente |
| `/bear-project:migrate` | Migrar un backlog existente |
| `/bear-project:migrate --resync` | Sincronizar el índice del backlog |

### Gestión de EPICs (`/bear-project:`)

| Comando | Descripción |
|---------|-------------|
| `/bear-project:backlog add epic "Name"` | Crear un nuevo EPIC |
| `/bear-project:backlog list epic` | Listar todos los EPICs |
| `/bear-project:backlog edit epic EPIC-XXX` | Modificar un EPIC |

### Gestión de User Stories (`/bear-project:`)

| Comando | Descripción |
|---------|-------------|
| `/bear-project:backlog add story EPIC-XXX "Name"` | Crear una User Story |
| `/bear-project:backlog list story` | Listar las User Stories |
| `/bear-project:backlog edit story US-XXX` | Modificar una User Story |
| `/bear-project:migrate --stories` | Actualizar varias User Stories |

### Gestión de tareas (`/bear-project:`)

| Comando | Descripción |
|---------|-------------|
| `/bear-project:backlog add task US-XXX "[TYPE] Desc" Xh` | Crear una tarea |
| `/bear-project:backlog list task` | Listar las tareas |
| `/bear-project:backlog move task TASK-XXX status` | Cambiar el estado |

### Visualización y ejecución (`/bear-project:`)

| Comando | Descripción |
|---------|-------------|
| `/bear-workflow:status --board` | Mostrar el Kanban del sprint |
| `/bear-workflow:status --queue` | Estado por lotes de los elementos |
| `/bear-workflow:implement N` | Ejecutar un sprint completo |
| `/bear-workflow:implement --epic EPIC-XXX` | Ejecutar un EPIC completo |
| `/bear-workflow:implement --queue` | Ejecutar la cola |
| `/bear-workflow:plan --only=prd` | Generar el PRD |
| `/bear-workflow:design` | Generar la especificación técnica |

### Sprint

| Comando | Descripción |
|---------|-------------|
| `/bear-workflow:status` | Métricas detalladas del sprint |
| `/bear-project:backlog move story US-XXX status` | Cambiar el estado o sprint de una US |
| `/bear-project:backlog next story` | Siguiente story lista para desarrollo |
| `/bear-project:backlog move story --auto` | Enrutado automático de las stories |
| `/bear-workflow:implement US-XXX` | Desarrollar una story |

### Quality Gates (`/bear-gate:`)

| Comando | Descripción |
|---------|-------------|
| `/bear-gate:check backlog` | Valida la conformidad del backlog (puntuación /100) |
| `/bear-gate:check prd` | Validar el PRD |
| `/bear-gate:check spec` | Validar la especificación técnica |
| `/bear-gate:check story US-XXX` | Validar una User Story (DoD) |
| `/bear-gate:check sprint N` | Validar un sprint |
| `/bear-gate:check all` | Informe de calidad completo |

## Estructura del proyecto

```
project-management/
├── README.md                     # Visión general
├── personas.md                   # Definición de las personas (mín. 3)
├── definition-of-done.md         # DoD del proyecto
├── dependencies-matrix.md        # Matriz de dependencias (Mermaid)
├── backlog/
│   ├── epics/
│   │   └── EPIC-XXX-name.md      # Con MMF
│   └── user-stories/
│       └── US-XXX-name.md        # INVEST + 3C + Gherkin SMART
└── sprints/
    └── sprint-{N}-{slug}/
        ├── sprint-goal.md        # Sprint Goal + ceremonias + retro
        ├── sprint-dependencies.md
        ├── board.md              # Kanban
        └── tasks/
            ├── README.md
            └── TASK-XXX.md       # Un archivo por tarea
```

## Estándares SCRUM aplicados

### Fundamentos
- **3 pilares**: transparencia, inspección, adaptación
- **Manifiesto Ágil**: 4 valores, 12 principios
- **Sprint**: 2 semanas fijas
- **Velocidad**: 20-40 puntos/sprint

### User Stories
- Formato: «Como [P-XXX]... quiero... para...»
- Validación **INVEST**: independiente, negociable, valiosa, estimable, tamaño ≤8 pts, testeable
- Las **3 C**: tarjeta, conversación, confirmación
- **Vertical Slicing**: UI + API + BD

### Criterios de aceptación
- Formato **Gherkin**: GIVEN [contexto] / WHEN [actor] [acción] / THEN [resultado]
- Validación **SMART**: específico, medible, alcanzable, realista, con plazo
- Mínimo: 1 nominal + 2 alternativos + 2 de error

### Epics
- **MMF** (Minimum Marketable Feature) obligatorio
- Dependencias con un grafo **Mermaid**

### Sprints
- Sprint 1 = **Walking Skeleton** (funcionalidad completa mínima)
- **Sprint Goal** en una frase
- **Ceremonias**: Planning (partes 1 y 2), Daily, Review, Retro, refinamiento
- **Directiva Fundamental** de la retrospectiva incluida

### Tareas
- Estimación en **horas** (0,5 h - 8 h máx.)
- Tipos: [DB], [BE], [FE-WEB], [FE-MOB], [TEST], [DOC], [REV], [OPS]
- Dependencias con un grafo **Mermaid**
- Estados: 🔲 Por hacer | 🔄 En curso | 👀 Revisión | ✅ Hecho | 🚫 Bloqueado

## Flujo de trabajo recomendado

```bash
# 1. Inicializar el backlog
/bear-workflow:plan --only=backlog

# 2. Validar la conformidad
/bear-gate:check backlog

# 3. Planificar el sprint 1
/bear-workflow:start 001

# 4. Obtener la siguiente story
/bear-project:backlog next story

# 5. Desarrollar una story
/bear-workflow:implement US-XXX

# 6. Seguir el sprint
/bear-workflow:status

# 7. Preparar el siguiente sprint
/bear-workflow:start 002
```

## Convenciones de nomenclatura

| Elemento | Formato | Ejemplo |
|---------|--------|---------|
| Epic | EPIC-XXX-nombre | EPIC-001-autenticación |
| User Story | US-XXX-nombre | US-001-registro |
| Persona | P-XXX | P-001 |
| Sprint | sprint-{N}-{slug} | sprint-1-walking_skeleton |
| Tarea | TASK-XXX | TASK-005 |
