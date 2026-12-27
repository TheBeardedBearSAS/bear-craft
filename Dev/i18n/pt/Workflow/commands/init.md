---
name: workflow-init
description: Analisar o contexto do projeto e recomendar o track de desenvolvimento ideal
arguments:
  - name: scope
    description: Dica de escopo opcional (bug, feature, platform, migration)
    required: false
  - name: track
    description: Forcar um track especifico (--quick, --standard, --enterprise)
    required: false
---

# /bear-workflow:init

## Missão

Analisar o contexto atual do projeto e recomendar o track de desenvolvimento ideal. Inicializar o acompanhamento do workflow e guiar o usuário pelas fases adequadas.

## Workflow

### Etapa 1: Descoberta de Contexto

```
+==============================================================+
|             INICIALIZAÇÃO DO WORKFLOW                            |
+================================================================+
| Analisando contexto do projeto...                               |
+================================================================+
```

**Analisar:**

1. **Estrutura do Projeto**
   - Verificar existência do diretório `.claude/`
   - Detectar stack tecnológico a partir dos arquivos
   - Identificar framework (Symfony, Flutter, React, etc.)

2. **Documentação Existente**
   - `project-management/prd.md` - PRD existe?
   - `project-management/tech-spec.md` - Tech Spec existe?
   - `project-management/backlog/` - Backlog existe?
   - `README.md` - Descrição do projeto

3. **Tamanho do Codebase**
   - Contar arquivos fonte
   - Estimar complexidade
   - Identificar componentes/modulos

4. **Contexto Git**
   - Branch atual
   - Commits recentes
   - Mudanças em aberto

### Etapa 2: Avaliação de Complexidade

**Matriz de Pontuação:**

| Fator | Quick (1) | Standard (2) | Enterprise (3) |
|-------|-----------|--------------|----------------|
| Arquivos a modificar | 1-5 | 5-50 | 50+ |
| Novas entidades/tabelas | 0 | 1-3 | 4+ |
| Integrações externas | 0 | 1 | 2+ |
| User stories estimadas | 1-3 | 3-15 | 15+ |
| Equipes envolvidas | 1 | 1 | 2+ |
| Implicações de segurança | Baixa | Media | Alta |

**Calcular Pontuação:**
- Pontuação 6-8: Quick Flow
- Pontuação 9-14: Standard
- Pontuação 15+: Enterprise

### Etapa 3: Recomendação de Track

```
+==============================================================+
|               ANÁLISE DO PROJETO CONCLUÍDA                      |
+================================================================+
| Projeto: my-awesome-app                                         |
| Stack: Symfony 7.x + React 18                                   |
| Status: Projeto existente com backlog                           |
+================================================================+
|                                                                 |
| AVALIAÇÃO DE COMPLEXIDADE:                                      |
| +-- Arquivos impactados:    ~25        [Standard]               |
| +-- Novas entidades:        2          [Standard]               |
| +-- Integrações:            1 (Stripe) [Standard]               |
| +-- Stories estimadas:      8          [Standard]               |
| +-- Equipes:                1          [Quick]                  |
| +-- Segurança:              Alta       [Enterprise]             |
|                                                                 |
| =============================================================  |
| TRACK RECOMENDADO: STANDARD                                     |
| =============================================================  |
|                                                                 |
| Justificativa:                                                  |
| - Escopo da feature requer planejamento (8 stories)             |
| - Integração externa precisa de design técnico                  |
| - Implicações de segurança requerem arquitetura cuidadosa       |
| - Equipe única pode lidar sem processo enterprise completo      |
|                                                                 |
+================================================================+
```

### Etapa 4: Planejamento de Fases

Com base no track, mostrar o workflow:

**Quick Flow:**
```
+==============================================================+
|              WORKFLOW QUICK FLOW                                |
+================================================================+
|                                                                 |
|  +------------------+                                           |
|  |  IMPLEMENTAÇÃO   | <- Comece aqui                            |
|  +------------------+                                           |
|                                                                 |
| Sem documentação necessária. Direto para a codificação.         |
|                                                                 |
| Comandos:                                                       |
| - /bear-qa:tdd    - Corrigir com TDD                    |
| - /bear-project:backlog add task      - Registrar o trabalho                |
|                                                                 |
+================================================================+
```

**Standard:**
```
+==============================================================+
|              WORKFLOW STANDARD                                  |
+================================================================+
|                                                                 |
|  +------------+    +----------+    +--------------+             |
|  | PLANEJAM.  | -> |  DESIGN  | -> |IMPLEMENTAÇÃO |             |
|  +------------+    +----------+    +--------------+             |
|       ^                                                         |
|   Comece aqui                                                   |
|                                                                 |
| Fase 1 - Planejamento:                                          |
| - /bear-workflow:plan --only=prd    - Criar/atualizar PRD                |
| - /bear-workflow:plan --only=backlog - Criar user stories                |
|                                                                 |
| Fase 2 - Design:                                                |
| - /bear-workflow:design - Design técnico                  |
|                                                                 |
| Fase 3 - Implementação:                                         |
| - /bear-workflow:start N       - Preparação do sprint                |
| - /bear-workflow:implement     - Desenvolvimento TDD/BDD             |
| - /bear-workflow:auto-sprint N - Sprint de ponta a ponta             |
|                                                                 |
+================================================================+
```

**Enterprise:**
```
+==============================================================+
|              WORKFLOW ENTERPRISE                                |
+================================================================+
|                                                                 |
|  +----------+  +----------+  +--------+  +--------------+      |
|  | ANÁLISE  |->| PLANEJ.  |->| DESIGN |->|IMPLEMENTAÇÃO |      |
|  +----------+  +----------+  +--------+  +--------------+      |
|       ^                                                         |
|   Comece aqui                                                   |
|                                                                 |
| Fase 1 - Análise:                                               |
| - /bear-workflow:plan --research        - Pesquisa e exploração              |
|                                                                 |
| Fase 2 - Planejamento:                                          |
| - /bear-workflow:plan --only=prd    - PRD completo                       |
| - /bear-workflow:plan --only=backlog - Backlog completo                  |
|                                                                 |
| Fase 3 - Design:                                                |
| - /bear-workflow:design - Tech spec completo              |
| - /bear-common:architecture-decision - ADRs                          |
|                                                                 |
| Fase 4 - Implementação:                                         |
| - /bear-workflow:start N       - Preparação do sprint                |
| - /bear-workflow:implement     - Desenvolvimento TDD/BDD             |
| - /bear-workflow:auto-sprint N - Sprint de ponta a ponta             |
|                                                                 |
+================================================================+
```

### Etapa 5: Inicializar Acompanhamento

Criar arquivo de status do workflow:

```yaml
# project-management/workflow-status.yaml
project: my-awesome-app
track: standard
initialized_at: 2026-01-07T10:00:00Z  # horário UTC real da inicialização: `date -u +%Y-%m-%dT%H:%M:%SZ`, nunca T00:00:00Z
current_phase: planning

phases:
  analysis:
    status: skipped
    reason: "Track Standard - analise nao necessaria"
  planning:
    status: pending
    artifacts:
      prd: pending
      personas: pending
      backlog: pending
  design:
    status: pending
    artifacts:
      tech_spec: pending
      architecture: pending
  implementation:
    status: pending

next_action: "Gerar ou atualizar PRD"
next_command: "/bear-workflow:plan --only=prd"
```

Criar o esqueleto de status BMAD (fonte única de verdade para o status das stories, lido por `/bear-gate:*`, `/bear-workflow:auto-sprint` e pelo Kanban). Ignorar se `.bmad/sprint-status.yaml` já existir; `/bear-workflow:start` preenche depois `metadata` e `stories`:

```yaml
# .bmad/sprint-status.yaml
version: "1.0"
metadata:
  sprint_id: "sprint-0"
  name: "Não iniciado"
  start_date: ""
  end_date: ""
  goal: ""
stories: {}
routing:
  auto_transitions:
    enabled: true
    run_on_session_start: false
    run_on_task_complete: true
    rules: []
```

### Etapa 6: Indicar Próxima Ação

```
+==============================================================+
|                    PRONTO PARA COMEÇAR                          |
+================================================================+
| Workflow inicializado: track STANDARD                           |
| Arquivo de status: project-management/workflow-status.yaml      |
| Status do sprint: .bmad/sprint-status.yaml                      |
|                                                                 |
| ------------------------------------------------------------- |
| PRÓXIMO PASSO: Fase de Planejamento                             |
| ------------------------------------------------------------- |
|                                                                 |
| Comece com: /bear-workflow:plan                                      |
|                                                                 |
| Ou va direto para tarefas especificas:                          |
| - /bear-workflow:plan --only=prd     - Criar documento de requisitos     |
| - /bear-workflow:plan --only=backlog - Criar user stories                |
|                                                                 |
| Verifique o progresso a qualquer momento: /bear-workflow:status      |
+================================================================+
```

## Opções de Override

```bash
# Forcar track especifico
/bear-workflow:init --quick          # Forcar Quick Flow
/bear-workflow:init --standard       # Forcar Standard
/bear-workflow:init --enterprise     # Forcar Enterprise

# Fornecer dica de escopo
/bear-workflow:init bug              # Dica: correção de bug
/bear-workflow:init feature          # Dica: nova funcionalidade
/bear-workflow:init platform         # Dica: trabalho de plataforma
```

## Comandos Relacionados

- `/bear-workflow:status` - Verificar progresso atual do workflow
- `/bear-workflow:plan` - Iniciar fase de planejamento
- `/bear-workflow:design` - Iniciar fase de design
- `/bear-workflow:implement` - Iniciar fase de implementação
- `/bear-workflow:auto-sprint` - Executar um sprint inteiro de ponta a ponta (início → merge)
- `/bear-workflow:plan --research` - Iniciar fase de análise (somente Enterprise)

> Não sabe qual caminho seguir? Veja a página de decisão: https://github.com/TheBeardedBearSAS/bear-craft/blob/main/docs/guides/pt/11-which-path.md
