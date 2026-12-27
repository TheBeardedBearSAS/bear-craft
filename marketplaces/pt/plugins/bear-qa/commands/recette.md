---
description: Testes de aceitação automatizados com Claude in Chrome
argument-hint: --scope=<story|epic|sprint|task> --id=<target-id> [--resume|--record-gif|--dry-run]
---

# QA Recette - Testes de Aceitação Automatizados

Executa testes de aceitação automatizados (recette) em aplicações web usando Claude in Chrome para automação de navegador. Este sistema implementa a **Regra de Ouro**: Um bug corrigido NUNCA deve reaparecer.

## Argumentos

**$ARGUMENTS**

- `--scope=<type>`: Escopo do teste (story, epic, sprint, task)
- `--id=<target-id>`: Identificador alvo (ex: US-001, EPIC-01, Sprint-3)
- `--resume=<session-id>`: Retomar de uma sessão anterior
- `--record-gif`: Gravar GIF da execução
- `--dry-run`: Gerar plano sem executar testes
- `--base-url=<url>`: Sobrescrever URL base

## Modo Plano

> **O modo plano é obrigatório.** Antes de executar, Claude ativa o modo plano para analisar o código impactado, propor um plano de implementação e aguardar sua validação antes de realizar qualquer alteração.

## Funcionalidades Principais

| Funcionalidade | Descrição |
|----------------|-----------|
| **Planos Abrangentes** | Gera planos de teste exaustivos a partir de critérios de aceitação |
| **Automação de Navegador** | Usa Claude in Chrome para testes reais de navegador |
| **Recuperação de Sessão** | Retomada baseada em checkpoints para sessões interrompidas |
| **Regra de Ouro** | Geração automática de testes de regressão para todos os erros |
| **Documentação Viva** | Mantém documentação de testes com rastreabilidade |
| **Detecção de Regressões** | Compara execuções para detectar regressões |

## Pre-requisitos

1. **Extensão Claude in Chrome**: Versão 1.0.36 ou superior
2. **Navegador Chrome**: Aberto com a extensão ativa
3. **Claude Code**: Iniciado com a flag `--chrome` ou comando `/chrome`

```bash
# Iniciar Claude Code com suporte Chrome
claude --chrome

# Ou ativar Chrome em uma sessão existente
/chrome
```

## Processo

### 1. Verificação

O comando primeiro verifica se o MCP Chrome esta disponível:

```
┌─────────────────────────────────────────┐
│  1. check_chrome_mcp()                  │
│     - MCP claude-in-chrome presente?    │
│     - Extensão conectada?               │
│     - Permissões do site OK?            │
└─────────────────────────────────────────┘
```

### 2. Geração do Plano de Testes

Gera um plano de testes abrangente cobrindo:

| Categoria | Descrição |
|-----------|-----------|
| `acceptance_criteria_validation` | Testes para cada AC |
| `edge_cases` | Condições limite |
| `error_scenarios` | Tratamento de erros |
| `ui_ux_verification` | Consistência UI/UX |
| `performance_checks` | Tempos de carregamento |
| `security_basics` | XSS, CSRF, injeção |

### 3. Execução de Testes

Cada teste e executado via Chrome:

```
Test TC-001
├── Passo 1: navigate → /login
├── Passo 2: type → #email = "user@test.com"
├── Passo 3: click → button[type='submit']
└── Asserções
    ├── url_matches → ^.*/dashboard$
    └── element_visible → .welcome-message
```

### 4. Erro → Teste → Regressão

Quando um erro e detectado:

```
1. Erro detectado durante recette
         │
         ▼
2. Classificação (visual, interaction, validation, logic, security, API)
         │
         ▼
3. Gerar testes conforme tipo:
   - Logic/Validation → Teste unitário
   - API/Service → Teste funcional
   - Fluxo de usuário → Feature Behat
         │
         ▼
4. Adicionar ao registro de regressão com tag @regression
         │
         ▼
5. Corrigir o bug (workflow TDD)
         │
         ▼
6. Verificar: todos os testes de regressão passam
```

## Exemplos Rápidos

```bash
# Testar uma story especifica
/bear-qa:recette --scope=story --id=US-001

# Testar todas as stories de um sprint
/bear-qa:recette --scope=sprint --id=Sprint-3

# Dry run para ver o plano de testes
/bear-qa:recette --scope=story --id=US-001 --dry-run

# Retomar uma sessão interrompida
/bear-qa:recette --scope=story --id=US-001 --resume=REC-20260130-143022

# Gravar execução em GIF
/bear-qa:recette --scope=story --id=US-001 --record-gif
```

## Recuperação de Sessão

As sessões sao salvas apos cada teste:

```yaml
# .recette/sessions/{session-id}/state.yaml
session:
  id: "REC-20260130-143022"
  status: "paused"

progress:
  current_test_index: 5
  tests:
    total: 15
    passed: 4
    failed: 1
    pending: 10

recovery:
  resumable: true
  resume_from:
    test_id: "TC-005"
    step_index: 0
```

Para retomar:

```bash
/bear-qa:recette --scope=story --id=US-001 --resume=REC-20260130-143022
```

## Registro de Regressão

Todos os erros detectados sao rastreados:

```yaml
# .recette/regression/registry.yaml
entries:
  - id: "REG-001"
    error_id: "ERR-001"
    source:
      scope: "story"
      target_id: "US-001"
    generated_tests:
      - type: "unit"
        path: "tests/Unit/Auth/LoginErrorTest.php"
      - type: "behat"
        path: "features/auth/login_error.feature"
    fix:
      status: "verified"
```

## Estrutura de Saída

```
.recette/
├── plans/              # Planos de teste (YAML)
│   └── story-US-001-plan.yaml
├── sessions/           # Estados de sessão
│   └── REC-20260130-143022/
│       ├── state.yaml
│       ├── screenshots/
│       ├── checkpoints/
│       └── logs/
├── regression/         # Suite de regressão
│   ├── registry.yaml
│   └── tests/
│       ├── Unit/
│       ├── Functional/
│       └── Behat/
├── metrics/            # Dados históricos
│   └── history.jsonl
└── reports/            # Relatórios gerados
    └── REC-20260130-143022-report.md
```

## Comandos Relacionados

| Comando | Descrição |
|---------|-----------|
| `/bear-qa:fix` | Corrigir bugs de uma sessão |
| `/bear-qa:status` | Mostrar status da sessão |
| `/bear-qa:regression` | Ver testes de regressão |
| `/bear-qa:status --report` | Gerar relatório |
| `/bear-gate:check story` | Validar AC de uma story |

## Capacidades do Chrome

| Categoria | Acoes |
|-----------|-------|
| **Navegação** | navigate, back, forward, refresh |
| **Interação** | click, type, fill_form, scroll, hover |
| **Leitura** | Estado DOM, texto de elemento, atributos |
| **Depuração** | Logs de console, requisições de rede, erros |
| **Captura** | Screenshot, gravação GIF |

## Mensagens de Erro

| Erro | Solução |
|------|---------|
| "MCP nao detectado" | Executar `claude --chrome` ou `/chrome` |
| "Extensão nao conectada" | Abrir Chrome, verificar extensão |
| "Permissão necessária" | Autorizar extensão no domínio |
| "Versão desatualizada" | Atualizar extensão Chrome para v1.0.36+ |

## Melhores Práticas

1. **Começar com dry-run**: Verificar o plano de testes antes de executar
2. **Usar escopos específicos**: Testar stories individualmente para melhor rastreamento
3. **Revisar regressões**: Consultar `.recette/regression/` apos cada execução
4. **Ativar gravação GIF**: Para depurar falhas complexas
5. **Manter URL base**: Configurar no plano para testes consistentes

## Próximo passo

```
╔══════════════════════════════════════════════════════════╗
║                    PRÓXIMO PASSO                         ║
╠══════════════════════════════════════════════════════════╣
║                                                          ║
║  Se bugs foram encontrados:                              ║
║  → /bear-qa:fix                                               ║
║    Correção automatizada de bugs                         ║
║  → /bear-qa:tdd                                               ║
║    Correção com abordagem TDD                            ║
║                                                          ║
║  Se todos os testes passam:                              ║
║  → /bear-qa:status --report                                            ║
║    Gerar o relatório de recette                          ║
║  → /bear-project:backlog move story done                               ║
║    Marcar a story como concluída                         ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
```
