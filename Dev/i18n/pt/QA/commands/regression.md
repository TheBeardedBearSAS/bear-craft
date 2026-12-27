---
description: "Ver e gerenciar o registro de testes de regressão QA Recette"
argument-hint: "[--list|--stats|--check] [--status=<active|verified|obsolete>] [--source=<story-id>]"
---

# QA Recette Regression - Registro de Testes de Regressão

Ver e gerenciar o registro de testes de regressão. Navegar pelos testes registrados, verificar pontuações de estabilidade e detectar violações da Regra de Ouro. Implementa a **Regra de Ouro**: Um bug corrigido NUNCA deve reaparecer.

## Argumentos

**$ARGUMENTS**

- `--list` : Listar todos os testes de regressão do registro
- `--stats` : Mostrar pontuação de estabilidade e análise de tendencia
- `--check` : Executar testes de regressão e detectar violações
- `--status=<status>` : Filtrar por status (active, verified, obsolete)
- `--source=<id>` : Filtrar por story/sprint de origem (ex: US-001)
- `--trend` : Mostrar dados de tendencia histórica
- `--format=<type>` : Formato de saída (table, yaml, json) — padrão: table

## Funcionalidades Principais

| Funcionalidade | Descrição |
|----------------|-----------|
| **Navegação do Registro** | Listar todos os testes de regressão com metadados |
| **Pontuação de Estabilidade** | Pontuação de 0-100 baseada na taxa de aprovação dos testes |
| **Análise de Tendencia** | Tendencia histórica da estabilidade de regressão |
| **Verificação Regra de Ouro** | Alerta sobre falhas de testes de regressão |
| **Filtragem por Origem** | Filtrar testes por story ou sprint de origem |
| **Gestão de Status** | Acompanhar testes ativos, verificados e obsoletos |

## Processo

### 1. Carregamento do Registro

```
┌─────────────────────────────────────────┐
│  1. load_registry()                     │
│     - Ler .recette/regression/          │
│       registry.yaml                     │
│     - Carregar metadados dos testes     │
│     - Aplicar filtros                   │
└─────────────────────────────────────────┘
```

### 2. Lista do Registro (--list)

```
┌──────────┬─────────────────────────────────┬──────────┬──────────────────────────────┬──────────┐
│ ID       │ Erro                            │ Origem   │ Caminho do Teste             │ Status   │
├──────────┼─────────────────────────────────┼──────────┼──────────────────────────────┼──────────┤
│ REG-001  │ Validação login nao exibida     │ US-001   │ tests/Unit/Auth/LoginTest.php │ verified │
│ REG-002  │ Timeout API em /api/users       │ US-001   │ tests/Func/Api/UsersTest.php  │ active   │
│ REG-003  │ Erro calculo total carrinho     │ US-015   │ tests/Unit/Cart/TotalTest.php │ active   │
└──────────┴─────────────────────────────────┴──────────┴──────────────────────────────┴──────────┘
```

### 3. Pontuação de Estabilidade (--stats)

```
Pontuação de Estabilidade de Regressão: 94/100

  Detalhamento:
    Testes ativos:      12
    Testes verificados:  8
    Testes obsoletos:    2
    Total:              22

  Ultimas 5 execuções:
    ████████████████████  100% (2026-02-01)
    ████████████████░░░░   88% (2026-01-31)
    ████████████████████  100% (2026-01-30)
    ████████████████████  100% (2026-01-29)
    ██████████████░░░░░░   75% (2026-01-28)

  Tendencia: ↑ Melhorando (+6 pts em 5 execuções)
```

### 4. Verificação Regra de Ouro (--check)

```
Verificação Regra de Ouro: 1 VIOLAÇÃO DETECTADA

  ⚠ REG-002: Timeout API em /api/users
    Origem:  US-001
    Teste:   tests/Functional/Api/UsersTest.php
    Status:  FALHANDO (passava em 2026-01-30)
    Ação:    Bug reapareceu — correção imediata necessária

  ✓ REG-001: Validação login — APROVADO
  ✓ REG-003: Total carrinho — APROVADO
  ...

  Resumo: 11/12 testes ativos aprovados (91.7%)
```

## Fontes de Dados

| Fonte | Caminho | Descrição |
|-------|---------|-----------|
| Registro | `.recette/regression/registry.yaml` | Todos os testes de regressão registrados |
| Testes | `.recette/regression/tests/` | Arquivos de testes gerados |
| Histórico | `.recette/metrics/history.jsonl` | Dados históricos de execução |

## Exemplos

```bash
# Listar todos os testes de regressão
/bear-qa:regression --list

# Mostrar pontuação de estabilidade
/bear-qa:regression --stats

# Executar verificação de regressão (detectar violações)
/bear-qa:regression --check

# Filtrar por story de origem
/bear-qa:regression --list --source=US-001

# Filtrar por status
/bear-qa:regression --list --status=active

# Mostrar tendencia historica
/bear-qa:regression --stats --trend

# Saída em JSON
/bear-qa:regression --list --format=json
```

## Estrutura de Saída

```
.recette/regression/
├── registry.yaml          # Registro de testes de regressão
└── tests/
    ├── Unit/              # Testes de regressão unitários
    ├── Functional/        # Testes de regressão funcionais
    └── Behat/             # Features de regressão Behat

.recette/metrics/
└── history.jsonl          # Dados históricos para análise de tendencia
```

## Comandos Relacionados

| Comando | Descrição |
|---------|-----------|
| `/bear-qa:recette` | Executar testes de aceitação |
| `/bear-qa:fix` | Corrigir bugs de uma sessão |
| `/bear-qa:status` | Mostrar status da sessão |
| `/bear-qa:status --report` | Gerar relatório |

## Mensagens de Erro

| Erro | Solução |
|------|---------|
| "Registro nao encontrado" | Execute `/bear-qa:recette` primeiro para gerar um registro |
| "Sem testes de regressão" | Nenhum erro detectado em execuções anteriores |
| "Violação da Regra de Ouro" | Um bug reapareceu — execute `/bear-qa:fix` |
| "Arquivo histórico ausente" | Execute ao menos 2 sessões recette para tendencias |

## Melhores Práticas

1. **Verifique regularmente** : Execute `--check` antes de cada deploy
2. **Monitore tendencias** : Use `--stats --trend` para acompanhar a estabilidade
3. **Corrija violações imediatamente** : Violações indicam bugs reintroduzidos
4. **Limpe testes obsoletos** : Marque como obsoletos testes de funcionalidades removidas
5. **Filtre por origem** : Examine testes de regressão por story para análise direcionada

## Próximo passo

```
╔══════════════════════════════════════════════════════════╗
║                    PRÓXIMO PASSO                         ║
╠══════════════════════════════════════════════════════════╣
║                                                          ║
║  → /bear-qa:recette                                           ║
║    Lançar uma nova sessão de recette                     ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
```
