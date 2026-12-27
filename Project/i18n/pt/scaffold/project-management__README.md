# Gestão de projeto

Este diretório contém a gestão do projeto.

## Fluxo de trabalho

1. `/bear-project:backlog add epic` - Criar um EPIC
2. `/bear-project:backlog add story` - Adicionar User Stories
3. `/bear-project:backlog move story US-XXX sprint-N` - Planejar o sprint
4. `/bear-project:backlog add task` ou `/bear-workflow:start` - Criar as tarefas
5. `/bear-workflow:status --board` - Acompanhar o andamento
6. `/bear-project:backlog move task` - Atualizar os status

## Status

| Ícone | Status | Descrição |
|------|--------|-------------|
| 🔴 | To Do | Ainda não iniciado |
| 🟡 | In Progress | Em andamento |
| ⏸️ | Blocked | Bloqueado |
| 🟢 | Done | Concluído |

## Agentes disponíveis

### 🎯 Product Owner (`@po`)
Especialista em gestão de backlog, personas, User Stories e priorização.
- Certificado CSPO (Certified Scrum Product Owner)
- Domina: INVEST, 3C, Gherkin, SMART, MoSCoW, MMF

### 🔧 Tech Lead (`@tech`)
Especialista em arquitetura, decomposição técnica e facilitação Scrum.
- Certificado CSM (Certified Scrum Master)
- Domina: arquitetura hexagonal

## Comandos personalizados

### Geração e gestão do backlog (`/bear-project:`)

| Comando | Descrição |
|---------|-------------|
| `/bear-workflow:plan --only=backlog` | Gera o backlog completo |
| `/bear-workflow:start N` | Decompõe o sprint N em tarefas |
| `/bear-project:migrate --analyze` | Analisar o backlog existente |
| `/bear-project:migrate` | Migrar um backlog existente |
| `/bear-project:migrate --resync` | Sincronizar o índice do backlog |

### Gestão de EPICs (`/bear-project:`)

| Comando | Descrição |
|---------|-------------|
| `/bear-project:backlog add epic "Name"` | Criar um novo EPIC |
| `/bear-project:backlog list epic` | Listar todos os EPICs |
| `/bear-project:backlog edit epic EPIC-XXX` | Editar um EPIC |

### Gestão de User Stories (`/bear-project:`)

| Comando | Descrição |
|---------|-------------|
| `/bear-project:backlog add story EPIC-XXX "Name"` | Criar uma User Story |
| `/bear-project:backlog list story` | Listar as User Stories |
| `/bear-project:backlog edit story US-XXX` | Editar uma User Story |
| `/bear-project:migrate --stories` | Atualizar várias User Stories |

### Gestão de tarefas (`/bear-project:`)

| Comando | Descrição |
|---------|-------------|
| `/bear-project:backlog add task US-XXX "[TYPE] Desc" Xh` | Criar uma tarefa |
| `/bear-project:backlog list task` | Listar as tarefas |
| `/bear-project:backlog move task TASK-XXX status` | Alterar o status |

### Visualização e execução (`/bear-project:`)

| Comando | Descrição |
|---------|-------------|
| `/bear-workflow:status --board` | Mostrar o Kanban do sprint |
| `/bear-workflow:status --queue` | Status em lote dos itens |
| `/bear-workflow:implement N` | Executar um sprint completo |
| `/bear-workflow:implement --epic EPIC-XXX` | Executar um EPIC completo |
| `/bear-workflow:implement --queue` | Executar a fila |
| `/bear-workflow:plan --only=prd` | Gerar o PRD |
| `/bear-workflow:design` | Gerar a especificação técnica |

### Sprint

| Comando | Descrição |
|---------|-------------|
| `/bear-workflow:status` | Métricas detalhadas do sprint |
| `/bear-project:backlog move story US-XXX status` | Alterar o status/sprint de uma US |
| `/bear-project:backlog next story` | Próxima story pronta para desenvolvimento |
| `/bear-project:backlog move story --auto` | Roteamento automático das stories |
| `/bear-workflow:implement US-XXX` | Desenvolver uma story |

### Quality Gates (`/bear-gate:`)

| Comando | Descrição |
|---------|-------------|
| `/bear-gate:check backlog` | Valida a conformidade do backlog (nota /100) |
| `/bear-gate:check prd` | Validar o PRD |
| `/bear-gate:check spec` | Validar a especificação técnica |
| `/bear-gate:check story US-XXX` | Validar uma User Story (DoD) |
| `/bear-gate:check sprint N` | Validar um sprint |
| `/bear-gate:check all` | Relatório de qualidade completo |

## Estrutura do projeto

```
project-management/
├── README.md                     # Visão geral
├── personas.md                   # Definição das personas (mín. 3)
├── definition-of-done.md         # DoD do projeto
├── dependencies-matrix.md        # Matriz de dependências (Mermaid)
├── backlog/
│   ├── epics/
│   │   └── EPIC-XXX-name.md      # Com MMF
│   └── user-stories/
│       └── US-XXX-name.md        # INVEST + 3C + Gherkin SMART
└── sprints/
    └── sprint-{N}-{slug}/
        ├── sprint-goal.md        # Sprint Goal + cerimônias + retro
        ├── sprint-dependencies.md
        ├── board.md              # Kanban
        └── tasks/
            ├── README.md
            └── TASK-XXX.md       # Um arquivo por tarefa
```

## Padrões SCRUM aplicados

### Fundamentos
- **3 pilares**: transparência, inspeção, adaptação
- **Manifesto Ágil**: 4 valores, 12 princípios
- **Sprint**: 2 semanas fixas
- **Velocidade**: 20-40 pontos/sprint

### User Stories
- Formato: “Como [P-XXX]... quero... para que...”
- Validação **INVEST**: independente, negociável, valiosa, estimável, tamanho ≤8 pts, testável
- Os **3 C**: cartão, conversa, confirmação
- **Vertical Slicing**: UI + API + banco de dados

### Critérios de aceitação
- Formato **Gherkin**: GIVEN [contexto] / WHEN [ator] [ação] / THEN [resultado]
- Validação **SMART**: específico, mensurável, atingível, realista, com prazo
- Mínimo: 1 nominal + 2 alternativos + 2 de erro

### Epics
- **MMF** (Minimum Marketable Feature) obrigatório
- Dependências com um grafo **Mermaid**

### Sprints
- Sprint 1 = **Walking Skeleton** (funcionalidade completa mínima)
- **Sprint Goal** em uma frase
- **Cerimônias**: Planning (partes 1 e 2), Daily, Review, Retro, refinamento
- **Diretiva Primordial** da retrospectiva incluída

### Tarefas
- Estimativa em **horas** (0,5 h - 8 h no máx.)
- Tipos: [DB], [BE], [FE-WEB], [FE-MOB], [TEST], [DOC], [REV], [OPS]
- Dependências com um grafo **Mermaid**
- Status: 🔲 A fazer | 🔄 Em andamento | 👀 Revisão | ✅ Concluído | 🚫 Bloqueado

## Fluxo de trabalho recomendado

```bash
# 1. Inicializar o backlog
/bear-workflow:plan --only=backlog

# 2. Validar a conformidade
/bear-gate:check backlog

# 3. Planejar o sprint 1
/bear-workflow:start 001

# 4. Obter a próxima story
/bear-project:backlog next story

# 5. Desenvolver uma story
/bear-workflow:implement US-XXX

# 6. Acompanhar o sprint
/bear-workflow:status

# 7. Preparar o próximo sprint
/bear-workflow:start 002
```

## Convenções de nomenclatura

| Elemento | Formato | Exemplo |
|---------|--------|---------|
| Epic | EPIC-XXX-nome | EPIC-001-autenticação |
| User Story | US-XXX-nome | US-001-cadastro |
| Persona | P-XXX | P-001 |
| Sprint | sprint-{N}-{slug} | sprint-1-walking_skeleton |
| Tarefa | TASK-XXX | TASK-005 |
