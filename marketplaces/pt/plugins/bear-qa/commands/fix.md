---
description: Correção automatizada de bugs identificados pela QA Recette
argument-hint: --session=<session-id> [--dry-run|--skip-fix|--severity=<level>|--auto-commit]
---

# QA Recette Fix - Correção Automatizada de Bugs

Complemento do `/bear-qa:recette`. Le um relatorio/sessao de recette, refina cada erro para torna-lo processável, gera documentos de gestão de projeto (stories BMAD, backlog, sprint), e então lança a correção TDD para cada bug. Implementa a **Regra de Ouro**: Um bug corrigido NUNCA deve reaparecer.

## Argumentos

**$ARGUMENTS**

- `--session=<id>` : ID de sessão recette (ex: REC-20260130-143022) **[obrigatório]**
- `--dry-run` : Refinar erros e gerar documentos BMAD sem corrigir
- `--severity=<level>` : Filtrar por severidade minima (critical, high, medium, low)
- `--skip-fix` : Gerar apenas documentos, sem correção TDD
- `--auto-commit` : Commit automático apos cada bug corrigido

## Modo Plano

> **O modo plano é obrigatório.** Antes de executar, Claude ativa o modo plano para analisar o código impactado, propor um plano de implementação e aguardar sua validação antes de realizar qualquer alteração.

## Funcionalidades Principais

| Funcionalidade | Descrição |
|----------------|-----------|
| **Refinamento de Erros** | Analisa a causa raiz, reproduz via Chrome se disponível |
| **Agrupamento Inteligente** | Deduplica erros por causa raiz comum |
| **Documentos BMAD** | Gera bug stories, atualiza backlog e sprint |
| **Correção TDD** | Workflow RED → GREEN → REFACTOR para cada bug |
| **Testes de Regressão** | Geração automática e atualização do registro |
| **Acompanhamento de Progresso** | fix-state.yaml para retomada e monitoramento |

## Processo em 7 Fases

```
Sessão recette (.recette/sessions/{id}/)
        |
        v
  Fase 1: Carregar a sessão e os erros
        |
        v
  Fase 2: Refinar as descrições de erros
        |     - Reproduzir via Chrome se necessário
        |     - Identificar a causa raiz
        |     - Classificar severidade
        |
        v
  Fase 3: Agrupar por causa raiz
        |     - Deduplicação
        |     - Priorização
        |
        v
  Fase 4: Gerar os documentos BMAD
        |     - Bug stories (US-XXX-bug-YYY)
        |     - Atualização do backlog
        |     - Atualização do sprint-status.yaml
        |
        v
  Fase 5: Correção TDD por bug
        |     - RED: teste que reproduz o bug
        |     - GREEN: correção minima
        |     - REFACTOR: melhoria
        |
        v
  Fase 6: Verificação
        |     - Todos os testes passam
        |     - Testes de regressão gerados
        |     - Registro de regressão atualizado
        |
        v
  Fase 7: Relatório de síntese
```

### Fase 1: Carregamento da Sessão

```
┌─────────────────────────────────────────┐
│  1. load_session(session_id)            │
│     - Ler .recette/sessions/{id}/       │
│     - Carregar state.yaml               │
│     - Extrair os erros (failed)         │
│     - Carregar screenshots/logs         │
└─────────────────────────────────────────┘
```

### Fase 2: Refinamento de Erros

Para cada erro detectado:

1. Reler o screenshot/log do erro na sessão
2. Se o Chrome MCP esta disponível: reproduzir o erro para confirmar
3. Analisar o código fonte para identificar a causa raiz
4. Reformular a descrição com: comportamento atual, comportamento esperado, arquivos afetados, causa raiz suposta

**Matriz de severidade:**

| Tipo erro | Impacto usuário | Frequência | Severidade |
|-----------|-----------------|------------|------------|
| security | Qualquer | Qualquer | critical |
| logic | Bloqueante | Qualquer | critical |
| logic | Nao bloqueante | Frequente | high |
| validation | Bloqueante | Qualquer | high |
| validation | Nao bloqueante | Rara | medium |
| interaction | Qualquer | Qualquer | high |
| visual | Degradação maior | Qualquer | medium |
| visual | Cosmético | Qualquer | low |
| api | Erro 5xx | Qualquer | critical |
| api | Erro 4xx inesperado | Qualquer | high |

### Fase 3: Agrupamento por Causa Raiz

Vários erros de recette podem ter a mesma causa raiz:

- Erro de validação de formulário + erro de exibição de mensagem = mesmo componente de validação
- Erro API em 3 endpoints = mesmo middleware de autenticação

O agrupamento cria **uma única bug story** por causa raiz em vez de uma por erro.

### Fase 4: Geração de Documentos BMAD

Para cada bug agrupado:

1. Gerar a bug story a partir do template `bug-story.md`
2. Adicionar ao `.bmad/sprint-status.yaml` com status `ready-for-dev`
3. Se um sprint esta ativo: adicionar ao sprint atual
4. Senão: adicionar ao backlog

### Fase 5: Correção TDD

Para cada bug story (por ordem de severidade):

```
┌──────────────────────────────────────────────┐
│  BUG-001 (critical)                          │
│                                              │
│  1. RED   : Escrever teste que reproduz o    │
│             bug → Executar → DEVE falhar     │
│                                              │
│  2. GREEN : Correção minima do código        │
│             → Executar → DEVE passar         │
│             → Todos os testes → nao-regressao│
│                                              │
│  3. REFACTOR : Melhorar se necessário        │
│             → Gerar teste de regressão       │
│             → Atualizar registro             │
│             → Atualizar fix-state.yaml       │
│                                              │
│  4. COMMIT (se --auto-commit)                │
│     fix({modulo}): {desc} [recette:{session}]│
└──────────────────────────────────────────────┘
```

**Tipos de testes gerados por classificação:**

| Tipo erro | Teste unitário | Teste funcional | Feature Behat |
|-----------|:---:|:---:|:---:|
| logic | X | | |
| validation | X | X | |
| api | | X | |
| interaction | | | X |
| visual | | | X |
| security | X | X | |

### Fase 6: Verificação

1. Executar todos os testes do projeto
2. Verificar que os testes de regressão gerados estão em `.recette/regression/tests/`
3. Verificar que o registro `.recette/regression/registry.yaml` esta atualizado
4. Verificar que o fix-state.yaml reflete o estado correto

### Fase 7: Relatório de Síntese

Gera um relatório resumo com:

- Número total de erros processados
- Número de bugs agrupados (apos deduplicação)
- Correções bem-sucedidas / falhadas / ignoradas
- Testes de regressão gerados
- Commits realizados (se `--auto-commit`)

## Estado de Progresso (fix-state.yaml)

```yaml
# .recette/sessions/{id}/fix-state.yaml
session_id: "REC-20260130-143022"
started_at: "2026-01-31T10:00:00"
status: "in-progress"  # pending | in-progress | completed | paused

errors:
  total: 8
  grouped: 5
  refined: 5
  fixed: 3
  skipped: 0
  remaining: 2

bugs:
  - id: "BUG-001"
    error_ids: ["ERR-001", "ERR-003"]
    severity: critical
    title: "Autenticacao falha apos timeout de sessao"
    story_id: "US-042-bug-001"
    status: "fixed"  # pending | refining | documented | fixing | fixed | skipped
    tdd_phase: "refactor"
    fix_commit: "abc1234"
    regression_test: "tests/Functional/Auth/SessionTimeoutTest.php"

  - id: "BUG-002"
    error_ids: ["ERR-002"]
    severity: high
    title: "Formulario de contato nao exibe erros de validacao"
    story_id: "US-042-bug-002"
    status: "fixing"
    tdd_phase: "green"
    fix_commit: null
    regression_test: null

current_bug: "BUG-002"
resume_from:
  bug_id: "BUG-002"
  phase: "green"
```

## Exemplos

```bash
# Corrigir todos os bugs de uma sessão recette
/bear-qa:fix --session=REC-20260130-143022

# Dry run: refinar e documentar sem corrigir
/bear-qa:fix --session=REC-20260130-143022 --dry-run

# Corrigir apenas bugs críticos e altos
/bear-qa:fix --session=REC-20260130-143022 --severity=high

# Gerar documentos BMAD sem lançar o TDD
/bear-qa:fix --session=REC-20260130-143022 --skip-fix

# Corrigir com commit automático
/bear-qa:fix --session=REC-20260130-143022 --auto-commit
```

## Estrutura de Saída

```
.recette/sessions/{session-id}/
├── state.yaml              # Estado da sessão recette
├── fix-state.yaml          # Estado de progresso das correções
├── screenshots/            # Capturas de tela dos erros
└── logs/                   # Logs detalhados

.bmad/stories/
├── US-042-bug-001.md       # Bug story BMAD
├── US-042-bug-002.md
└── ...

.recette/regression/
├── registry.yaml           # Registro atualizado
└── tests/
    ├── Unit/
    ├── Functional/
    └── Behat/
```

## Comandos Relacionados

| Comando | Descrição |
|---------|-----------|
| `/bear-qa:recette` | Executar testes de aceitação |
| `/bear-qa:status` | Mostrar status da sessão |
| `/bear-qa:regression` | Ver testes de regressão |
| `/bear-qa:status --report` | Gerar relatório |

## Mensagens de Erro

| Erro | Solução |
|------|---------|
| "Sessão nao encontrada" | Verifique o ID de sessão em `.recette/sessions/` |
| "Sem erros na sessão" | A sessão nao tem erros a corrigir |
| "sprint-status.yaml nao encontrado" | Inicialize o BMAD com `/bear-workflow:init` |
| "Teste RED nao falha" | O bug pode nao existir mais, verificar manualmente |

## Melhores Práticas

1. **Começar com dry-run** : Verificar erros refinados e documentos antes de corrigir
2. **Priorizar por severidade** : Começar pelos bugs críticos
3. **Validar agrupamentos** : Verificar que os erros agrupados compartilham a mesma causa
4. **Revisar stories** : Verificar as bug stories geradas antes de lançar o TDD
5. **Usar auto-commit** : Para manter um histórico limpo de correções

## Próximo passo

```
╔══════════════════════════════════════════════════════════╗
║                    PRÓXIMO PASSO                         ║
╠══════════════════════════════════════════════════════════╣
║                                                          ║
║  → /bear-qa:recette                                           ║
║    Re-testar após as correções                           ║
║                                                          ║
║  Veja também:                                            ║
║  • /bear-qa:regression — Verificar testes de regressão        ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
```
