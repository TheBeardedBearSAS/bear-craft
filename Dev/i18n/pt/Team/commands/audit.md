---
description: "Equipe de Auditoria Completa - auditoria multi-tecnologia paralela com subagentes"
argument-hint: "[--techs=auto|tech1,tech2] [--max-workers=4] [--engine=subagents|teams]"
---

# Equipe de Auditoria Completa - Auditoria Multi-Tecnologia Paralela

Orquestra uma auditoria completa paralela em múltiplos stacks tecnológicos usando Claude Code Agent Teams (v2.1.32+). Inicia um agente líder (opus) mais N auditores workers (haiku), um por stack tecnológico detectado, ate um máximo configurável.

## Argumentos

$ARGUMENTS

- `--techs=auto`: Auto-detectar tecnologias (padrão). Ou especificar separado por virgula: `--techs=symfony,react`
- `--max-workers=4`: Máximo de workers auditores paralelos (padrão: 4, max: 4)
- `--engine=subagents`: Motor de execução (padrão: `subagents`). Opções: `subagents` (delegação a subagentes pela ferramenta `Agent`, sem pré-requisito), `teams` (Agent Teams experimental). Ver "Motor de execução"
- `--output-dir=<path>`: Diretório de saída personalizado para resultados da auditoria
- `--max-cost=<dollars>`: Orçamento máximo em dólares. Se o custo paralelo estimado ultrapassar este limiar, a execução e bloqueada com uma mensagem OVER BUDGET
- `--dry-run`: Mostrar composição da equipe e custo estimado sem executar
- `--skip-aggregation`: Gerar resultados por stack sem consolidar
- `--sequential`: Executar auditorias sequencialmente em vez de em paralelo (sem overhead de Agent Teams). Útil para projetos de tecnologia única ou quando Agent Teams nao esta disponível.

## Modo Plano

> O modo plano é ativado automaticamente quando o escopo abrange vários módulos ou requer investigação transversal.

## Motor de execução (`--engine`)

O motor padrão não depende de nenhuma funcionalidade experimental: o comando funciona mesmo que `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` não esteja definida.

| Motor | Ativação | Pré-requisitos | Comportamento |
|-------|----------|----------------|---------------|
| `subagents` (padrão) | sem flag ou `--engine=subagents` | Nenhum (ferramenta `Agent` nativa) | A sessão atual assume o papel de líder e delega cada tarefa de worker a um subagente pela ferramenta `Agent` (modelo do worker passado pelo parâmetro `model`). Os subagentes independentes são lançados numa mesma mensagem para executar em paralelo; cada um escreve seu resultado no seu diretório isolado e devolve apenas um resumo curto. Os workers não se comunicam entre si: o líder faz a ponte. Funciona em modo interativo, com `claude -p` e em CI. |
| `teams` | `--engine=teams` | `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`, Claude Code v2.1.32+ | Equipe Agent Teams: workers persistentes coordenados por `TaskCreate` / `TaskList` / `SendMessage`, mensagens diretas entre colegas, hooks `TeammateIdle` / `TaskCompleted`. |

**Fallback**: se `--engine=teams` for pedido sem que `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` esteja definida, não falhar — exibir `ℹ️ Agent Teams indisponível: fallback para --engine=subagents` e continuar com o motor `subagents`.

**Limites do motor `teams`**: sem modo não interativo (`claude -p`) nem execução em CI; uma única equipe por sessão (encerrar a equipe atual antes de lançar outra); API em research preview, sujeita a mudanças.

O processo abaixo é descrito com as primitivas do Agent Teams. Com `--engine=subagents`, aplicar esta correspondência:

| Agent Teams (`teams`) | Subagentes (`subagents`) |
|------------------------|---------------------------|
| `TaskCreate` + lançamento de um worker | Uma chamada à ferramenta `Agent` cujo prompt retoma a descrição da tarefa |
| Polling de `TaskList` / barreira de sincronização | Aguardar o retorno de todas as chamadas `Agent` do lote |
| `SendMessage` para um worker | Retomar o subagente (`SendMessage` para seu ID) ou nova chamada `Agent` com o contexto necessário |
| `shutdown_request` | Desnecessário: um subagente termina ao devolver seu resultado |

**Específico da auditoria**: um subagente por stack, com o prompt do template de lançamento da etapa 4. `--sequential` continua disponível para processar tudo na sessão atual, sem delegação.

## Pre-requisitos

- Claude Code v2.1.32+ com suporte a Agent Teams — apenas com `--engine=teams`
- Variável de ambiente `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` definida — apenas com `--engine=teams`
- Projeto com 2+ stacks tecnológicos detectados (projetos de stack único devem usar o flag `--sequential`)
- `Tools/AgentTeams/lib/compatibility-check.sh` disponível
- `Tools/AgentTeams/lib/result-aggregator.sh` disponível
- `Tools/AgentTeams/lib/cost-estimator.sh` disponível

> ℹ️ Esses scripts são instalados automaticamente pelo bear-craft (`make install-agentteams` ou via instalador). Se ausentes, o comando continua em **modo degradado**: estimativa de custo manual e `--ralph-mode` indisponível (não bloqueante).

## Proteção Fast Mode (Confirmação Bloqueante)

**OBRIGATÓRIO**: Antes de lançar a equipe, o líder DEVE:

1. Detectar se o Fast Mode esta ativo (indicador lightning bolt no terminal)
2. Se Fast Mode ativo:
   - Exibir o dashboard comparativo padrão vs fast via `cost-estimator.sh --fast-mode`
   - **Exibir um aviso bloqueante** com os custos comparados:
     ```
     ⚠️  FAST MODE DETECTADO — Custos Opus 2x mais altos!

     | Modo     | Input ($/M) | Output ($/M) | Custo estimado desta auditoria |
     |----------|-------------|--------------|-------------------------------|
     | Padrão   | $4.00       | $20.00       | ~$X.XX                        |
     | Fast     | $8.00       | $40.00       | ~$Y.YY                        |

     Deseja continuar em Fast Mode? (sim/nao)
     Recomendação: digite /fast para desativar antes de continuar.
     ```
   - **Aguardar confirmação explicita** do usuário antes de prosseguir
   - Se o usuário recusar, abandonar com uma mensagem sugerindo `/fast` para desativar

## Quando Usar (vs. Auditoria Sequencial)

| Condição | Usar Team Audit | Usar flag `--sequential` |
|----------|----------------|-------------------------|
| 1 stack tecnológico | Nao | Sim |
| 2+ stacks tecnológicos | Sim | Também valido (mais simples, mais barato) |
| Urgência de tempo | Sim (speedup 2-3x) | Nao |
| Orçamento limitado | Nao (+20-35% overhead de tokens) | Sim |

**Ponto de equilíbrio**: Benefícios de paralelização surgem a partir de 2+ stacks. Para um único stack, o overhead de coordenação supera o tempo economizado.

## Processo

### Etapa 1: Detecção de Tecnologias

```
Audit Leader (opus)
  |
  v
Escanear raiz do projeto buscando marcadores de tecnologia:
  composer.json + symfony/*      -> Symfony
  pubspec.yaml + flutter:        -> Flutter
  pyproject.toml / requirements  -> Python
  package.json + react           -> React
  package.json + react-native    -> React Native
  package.json + @angular/core   -> Angular
  package.json + vue             -> Vue.js
  artisan + laravel/*            -> Laravel
  *.csproj + dotnet              -> C#/.NET
  composer.json (sem symfony)    -> PHP
```

Se `--techs=auto`, detectar todos. Se explicito, validar que os stacks especificados existem.

**Gate de decisão**: Se apenas 1 tecnologia detectada, mudar para modo sequencial via `--sequential` (sem necessidade de overhead de equipe).

### Etapa 2: Verificação de Compatibilidade

Antes de iniciar os workers, validar cada agente auditor contra os requisitos do papel:

```bash
# Para cada stack detectado, verificar se o agente reviewer tem as ferramentas necessárias
Tools/AgentTeams/lib/compatibility-check.sh \
  --agent Dev/i18n/en/<Tech>/agents/<tech>-reviewer.md \
  --require-tools Read,Glob,Grep,Bash \
  --require-model haiku
```

Se algum agente falhar na compatibilidade, registrar um aviso e excluir aquele stack da execução paralela (fallback para o líder tratar sequencialmente).

### Etapa 3: Estimativa de Custo

Antes de iniciar a equipe, estimar custos de tokens:

```bash
Tools/AgentTeams/lib/cost-estimator.sh \
  --team-size <N+1> \
  --lead-model opus \
  --worker-model haiku \
  --task-type audit \
  --stacks <detected_count>
```

Exibir custo estimado para o usuário. No modo `--dry-run`, parar aqui.

**Proteção de orçamento**: Se `--max-cost` for especificado, verificar que `PAR_COST <= max_cost`. Se o custo estimado exceder o orçamento:
- Exibir `OVER BUDGET: custo estimado $X.XX > orcamento $Y.YY`
- Abandonar a execução (NAO lançar os workers)
- Sugerir reduzir o número de stacks ou usar `--sequential`

### Etapa 4: Criação da Equipe (Fan-Out)

```
Audit Leader (opus) — coordena via TaskCreate/SendMessage
  |
  +-- [Workers Paralelos - max 4] ---------+
  |   stack-auditor-1 (haiku): Symfony      |
  |   stack-auditor-2 (haiku): React        |
  |   stack-auditor-3 (haiku): Python       |
  |   stack-auditor-4 (haiku): Angular      |
  +----------------------------------------+
```

**Padrão de criação da equipe:**

1. O líder cria diretórios de saída isolados por worker (um por stack)
2. O líder cria tarefas via `TaskCreate` para cada auditoria de stack:
   - Assunto da tarefa: `Auditar o stack <TechName>`
   - Descrição da tarefa: inclui instruções de check-architecture, check-code-quality, check-testing, check-security, check-compliance
   - Cada tarefa especifica seu caminho de saída isolado
3. Workers reivindicam tarefas via `TaskUpdate` (status: in_progress)
4. Workers escrevem resultados apenas em seu diretório isolado

**Contexto lean por worker (A4)**: Cada worker recebe apenas a referencia tecnológica de seu stack. NAO carregar o contexto de todas as tecnologias.
- Worker Symfony → `@.claude/references/symfony/` unicamente
- Worker React → `@.claude/references/react/` unicamente
- Worker Python → `@.claude/references/python/` unicamente
- etc.

**Template de spawn estruturado (TaskCreate)**: O líder DEVE incluir em cada `TaskCreate`:

```
Subject: "Auditar o stack <TechName>"
Description:
  Projeto: <nome-do-projeto>
  Tecnologia: <tech-name>
  Serviço Docker: <docker-service-name>
  Diretório raiz: <tech-root-directory>
  Referencia: @.claude/references/<tech>/CLAUDE.md
  Checks: [architecture, code-quality, testing, security]
  Formato de saída: result.json em <output-dir>/<tech>/
  Schema output:
    { "tech": "<tech>", "score": <0-100>,
      "architecture": { "score": <0-25>, "findings": [...] },
      "code_quality": { "score": <0-25>, "findings": [...] },
      "testing": { "score": <0-25>, "findings": [...] },
      "security": { "score": <0-25>, "findings": [...] } }
activeForm: "Auditoria <TechName>"
```

**Instruções dos workers** (por stack):

Cada worker executa as 4 categorias de auditoria sequencialmente dentro do seu stack:

| Categoria | Pontos | O que Verificar |
|-----------|--------|-----------------|
| Arquitetura (25pts) | Separação de camadas, direção de dependências, convenções de pastas, sem acoplamento de framework |
| Qualidade de Código (25pts) | Padrões de nomenclatura, linting, type hints, documentação, complexidade < 10 |
| Testes (25pts) | Cobertura >= 80%, testes unitários, testes de integração, testes E2E, piramide de testes |
| Segurança (25pts) | Sem segredos, validação de entrada, OWASP, criptografia, CVEs de dependências |

Workers executam comandos de diagnostico baseados em Docker por stack:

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

Cada worker escreve `result.json` em seu diretório de saída isolado:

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

**Verbosidade de mensagens de conclusão (B4)**: Os workers DEVEM limitar suas mensagens de conclusão a < 50 tokens. Escrever os detalhes no arquivo `result.json`, nao na mensagem. Formato: `DONE: <tech> <score>/100 | <findings_count> findings`

### Etapa 5: Barreira de Sincronização

O líder aguarda todas as tarefas dos workers atingirem o status `completed` via polling de `TaskList`.

**Cadencia de polling (B5)**: `TaskList` a cada 30 segundos. Apos 3 polls consecutivos sem mudança de status, reduzir para 60 segundos. Usar os hooks `TeammateIdle`/`TaskCompleted` (v2.1.33+) para notificação mais reativa se disponíveis.

Se um worker exceder seu timeout (5 minutos por stack), o líder o marca como falho e prossegue com resultados parciais.

**Recuperação do contexto do líder (A6)**: Para mitigar o bug de compactação de contexto (#23620), o líder DEVE reler `TaskList` a cada 5 conclusões de workers para atualizar sua consciência do estado da equipe. Se um período prolongado de inatividade (>3 min sem atualização) for detectado, forcar uma releitura completa de `TaskList`.

### Etapa 6: Agregação de Resultados

O líder executa o agregador de resultados:

```bash
Tools/AgentTeams/lib/result-aggregator.sh \
  --input-dir <isolated-output-root> \
  --output-file audit-report.json
```

O agregador:
- Coleta todos os arquivos `result.json` dos diretórios isolados
- Desduplicar achados (mesmo arquivo + mesma mensagem = duplicata)
- Resolver conflitos de pontuação via media ponderada
- Produzir relatório unificado

### Etapa 7: Geração do Relatório

O líder gera o relatório de auditoria multi-tecnologia formatado:

```
================================================================
AUDITORIA MULTI-TECNOLOGIA (Agent Teams) - Pontuação Global: XX/100
================================================================

Tecnologias detectadas: [lista]
Tamanho da equipe: 1 líder + N workers
Modo de execução: Paralelo
Data: AAAA-MM-DD

----------------------------------------------------------------
SYMFONY - Pontuação: XX/100
----------------------------------------------------------------

Arquitetura (XX/25)
  [PASS] Clean Architecture respeitada
  [PASS] CQRS implementado corretamente
  [WARN] 2 serviços acessam Repository diretamente

Qualidade de Código (XX/25)
  [PASS] PHPStan nível 8 - 0 erros
  [WARN] 5 métodos > 20 linhas

Testes (XX/25)
  [PASS] Cobertura: 85%
  [WARN] Sem testes E2E Panther

Segurança (XX/25)
  [PASS] Sem segredos no código
  [WARN] Dependência com CVE menor

----------------------------------------------------------------
REACT - Pontuação: XX/100
----------------------------------------------------------------

[Mesma estrutura por tecnologia]

================================================================
RESUMO GLOBAL
================================================================

| Tecnologia | Arquitetura | Código | Testes | Segurança | Total |
|------------|-------------|--------|--------|-----------|-------|
| Symfony    | XX/25       | XX/25  | XX/25  | XX/25     | XX/100|
| React      | XX/25       | XX/25  | XX/25  | XX/25     | XX/100|
| MEDIA      | XX/25       | XX/25  | XX/25  | XX/25     | XX/100|

================================================================
TOP 5 ACOES PRIORITÁRIAS
================================================================

1. [CRÍTICO] Descrição da ação
   -> Impacto: +X pontos | Esforço: Baixo/Medio/Alto

2. [ALTO] Descrição da ação
   -> Impacto: +X pontos | Esforço: Baixo/Medio/Alto

================================================================
MÉTRICAS DE EXECUÇÃO
================================================================

| Métrica | Valor |
|---------|-------|
| Tempo total | Xs (vs ~Ys sequencial) |
| Speedup | ~X.Xx |
| Total de tokens | ~XK |
| Overhead de tokens vs sequencial | +XX% |
| Workers iniciados | N |
| Workers concluídos | N |
| Workers falharam | 0 |
```

### Etapa 8: Limpeza

O líder envia `shutdown_request` para todos os workers e limpa os diretórios de saída isolados (a menos que `--keep-artifacts` seja especificado).

## Regras de Pontuação

Regras de pontuação:

| Violação | Pontos Perdidos |
|----------|-----------------|
| Padrão arquitetural violado | -5 |
| Acoplamento framework/dominio | -3 |
| Erro crítico de linting | -2 |
| Aviso de linting | -1 |
| Método > 30 linhas | -1 |
| Cobertura < 80% | -5 |
| Sem testes unitários de domínio | -5 |
| Segredo no código | -10 |
| Vulnerabilidade CVE crítica | -10 |
| Vulnerabilidade CVE alta | -5 |

## Expectativas de Performance

| Stacks | Estimativa Sequencial | Estimativa Team | Speedup | Overhead de Tokens |
|--------|----------------------|----------------:|---------|-------------------|
| 2 | ~4 min | ~2.5 min | ~1.6x | +20% |
| 3 | ~6 min | ~3 min | ~2x | +25% |
| 4 | ~8 min | ~3.5 min | ~2.3x | +30% |
| 5+ | ~10+ min | ~4 min | ~2.5x | +35% |

**Nota**: Estas sao estimativas realistas considerando o overhead de coordenação (spawn de agente ~5-10s, atribuição de tarefa, agregação de resultados). Nao esperar speedup linear.

## Tratamento de Erros

| Erro | Recuperação |
|------|-------------|
| Timeout do worker (>5min) | Líder marca como falho, prossegue com resultados parciais |
| Crash do worker | Líder registra erro, exclui stack do relatório |
| Docker indisponível | Worker reporta erro, líder faz fallback para análise somente de código |
| Nenhuma tecnologia detectada | Abortar com mensagem clara |
| Apenas uma tecnologia | Fallback para modo `--sequential` |
| Verificação de compatibilidade falha | Excluir stack do paralelo, líder trata sequencialmente |

## Limitações

- Máximo de 4 workers paralelos (overhead de coordenação domina alem disso)
- Custo de tokens e ~20-35% maior que sequencial devido a duplicação de contexto por worker
- Requer Agent Teams Research Preview (API pode mudar)
- Cada worker carrega contexto do projeto independentemente (~10-20K tokens de overhead cada)
