---
description: Equipe de Entrega - ciclo completo do sprint (redação + implementação) com subagentes
argument-hint: <sprint-name|prd-path> [--phase=all|writing|implementation] [--max-workers=3] [--engine=subagents|teams] [--ralph-mode]
---

# Equipe de Entrega - Ciclo de Vida Completo do Sprint (Redação + Implementação)

Orquestra o ciclo completo do sprint usando Claude Code Agent Teams (v2.1.32+). A Fase 1 redige EPICs, User Stories (INVEST+3C+Gherkin) e tarefas com revisão cruzada. A Fase 2 implementa em paralelo usando mapeamento de domínio de arquivo da Fase 1. O mesmo Delivery Lead (opus) orquestra ambas as fases, preservando contexto completo durante a transição.

## Argumentos

$ARGUMENTS

- `<sprint-name|prd-path>`: Nome/ID do sprint ou caminho para o documento PRD
- `--phase=all`: Fase a executar (padrão: `all`). Opções: `all`, `writing`, `implementation`
- `--max-workers=3`: Máximo de workers paralelos por fase (padrão: 3, max: 3)
- `--engine=subagents`: Motor de execução (padrão: `subagents`). Opções: `subagents` (delegação a subagentes pela ferramenta `Agent`, sem pré-requisito), `teams` (Agent Teams experimental). Ver "Motor de execução"
- `--overnight`: Executar em modo noturno (limitado, para as 6h)
- `--supervised`: Pausar antes de cada story para confirmação humana
- `--max-stories=10`: Máximo de stories a processar (padrão: 10)
- `--timeout=16`: Tempo máximo de execução em horas (padrão: 16)
- `--dry-run`: Mostrar composição da equipe, estimativa de custo e atribuições de stories sem executar
- `--quality-threshold=6`: Pontuação INVEST minima para Fase 1 (padrão: 6/6)
- `--max-rewrites=2`: Máximo de loops de reescrita por artefato na Fase 1 (padrão: 2)
- `--max-cost=<dollars>`: Orçamento máximo em dólares. Se o custo paralelo estimado ultrapassar este limiar, a execução e bloqueada com uma mensagem OVER BUDGET
- `--ralph-mode`: Ativar motor de recuperação Ralph (classificação de erros, auto-retry, serviço de escalação) junto com paralelismo Agent Teams. Requer `--engine=teams`: o adaptador Ralph Teams se apoia em `TaskCreate` / `SendMessage`. (apenas fase de implementação)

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

**Específico da entrega**: na Fase 1, a revisão cruzada passa pelo líder, que entrega o artefato redigido a um subagente revisor e devolve os comentários ao redator. Na Fase 2, lançar cada worker desenvolvedor com `isolation: "worktree"`.

## Pre-requisitos

- Claude Code v2.1.32+ com suporte a Agent Teams — apenas com `--engine=teams`
- Variável de ambiente `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` definida — apenas com `--engine=teams`
- PRD ou tech spec disponível (para Fase 1) ou backlog de sprint BMAD com stories `ready-for-dev` (somente Fase 2)
- Metadados do sprint em `.bmad/sprint-status.yaml`
- `Tools/AgentTeams/lib/compatibility-check.sh` disponível
- `Tools/AgentTeams/lib/cost-estimator.sh` disponível
- `Tools/AgentTeams/lib/result-aggregator.sh` disponível
- `Tools/AgentTeams/lib/ralph-teams-adapter.sh` disponível

> ℹ️ Esses scripts são instalados automaticamente pelo bear-craft (`make install-agentteams` ou via instalador). Se ausentes, o comando continua em **modo degradado**: estimativa de custo manual e `--ralph-mode` indisponível (não bloqueante).

## Proteção Fast Mode (Confirmação Bloqueante)

**OBRIGATÓRIO**: Antes de lançar a equipe, o Delivery Lead DEVE:

1. Detectar se o Fast Mode esta ativo (indicador lightning bolt no terminal)
2. Se Fast Mode ativo:
   - Exibir o dashboard comparativo padrão vs fast via `cost-estimator.sh --fast-mode`
   - **Exibir um aviso bloqueante** com os custos comparados:
     ```
     ⚠️  FAST MODE DETECTADO — Custos Opus 2x mais altos!

     | Modo     | Input ($/M) | Output ($/M) | Custo estimado desta entrega |
     |----------|-------------|--------------|------------------------------|
     | Padrão   | $4.00       | $20.00       | ~$X.XX                       |
     | Fast     | $8.00       | $40.00       | ~$Y.YY                       |

     Deseja continuar em Fast Mode? (sim/nao)
     Recomendação: digite /fast para desativar antes de continuar.
     ```
   - **Aguardar confirmação explicita** do usuário antes de prosseguir
   - Se o usuário recusar, abandonar com uma mensagem sugerindo `/fast` para desativar

## Quando Usar (vs. Sequencial ou Outras Equipes)

| Condição | Usar Team Delivery | Alternativa |
|----------|-------------------|-------------|
| Ciclo completo (planejar + codar), 3+ stories | **Sim (~2.2x speedup)** | Muito lento sequencialmente |
| < 3 stories | Nao | `@product-owner` + `/bear-workflow:implement` |
| Story única | Nao | `/bear-common:ralph-run` |
| 5+ stories independentes | **Sim (melhor ROI)** | Possível mas lento sequencialmente |
| Somente implementação (stories existem) | Usar `--phase=implementation` | `/bear-workflow:implement` |
| Somente redação (sem codificação) | Usar `--phase=writing` | `@product-owner` manualmente |
| Orçamento muito limitado | Nao (+30-40% overhead de tokens) | Workflow sequencial |
| Precisa de mapeamento de domínio de arquivo | **Sim (integrado)** | Coordenação manual |

**Ponto de equilíbrio**: Rentável a partir de 3+ stories para redigir E implementar.

## Processo

### Fase 1: Redação (Qualidade + Confiabilidade)

#### Composição da Equipe Fase 1

```
Delivery Lead (opus) — orquestração, validação, contexto compartilhado
  |
  +-- Writer (sonnet)    : Cria EPICs, US (INVEST+3C+Gherkin), tarefas
  +-- Reviewer (haiku)   : Valida qualidade (INVEST 6/6, cobertura AC, testabilidade, fatiamento)
  +-- Architect (sonnet) : Valida viabilidade técnica + mapeamento de domínio de arquivo
```

#### Etapa 1.1: Validação de Entrada

O Delivery Lead valida a entrada:

1. Ler PRD ou tech spec do caminho fornecido
2. Validar PRD Gate (>=80%) — se a pontuação estiver abaixo do limiar, abortar com mensagem clara
3. Extrair features, requisitos e escopo de critérios de aceitação
4. Estimar custos via `cost-estimator.sh --task-type delivery --techs <worker_count>`
5. **Proteção de orçamento**: Se `--max-cost` for especificado, verificar que o custo estimado <= max_cost. Se excedente: exibir `OVER BUDGET`, abandonar
6. Criar equipe via `TeamCreate`

#### Etapa 1.2: Criação da Equipe (Fase 1)

O Lead inicia 3 workers da Fase 1 via ferramenta `Task`:

1. **Writer** (sonnet): Instruído a criar EPICs e User Stories seguindo formato INVEST+3C+Gherkin
2. **Reviewer** (haiku): Instruído a validar qualidade contra a tabela de verificações abaixo — haiku e suficiente para esta tarefa de classificação (12x mais barato que sonnet em output)
3. **Architect** (sonnet): Instruído a validar viabilidade técnica e produzir mapas de domínio de arquivo

**Contexto lean por worker Fase 1**: Cada worker recebe apenas o PRD/tech spec e a referencia tecnológica do projeto. NAO carregar as referencias de todas as tecnologias.

**Template de spawn estruturado Fase 1 (TaskCreate)**: O Lead DEVE incluir em cada tarefa:
```
Subject: "Redigir <artefact-type>: <titulo>"
Description:
  Projeto: <nome-do-projeto>
  Tecnologia: <tech-do-projeto>
  PRD/Spec: <conteudo ou referencia>
  Artefato esperado: <EPIC|US|Tarefa>
  Formato: INVEST+3C+Gherkin para US
  Critérios de sucesso: INVEST 6/6, ACs nominais >= 1, alternativos >= 2, erro >= 2
  Referencia: @.claude/references/<tech>/CLAUDE.md
activeForm: "Redação <artefact-type>"
```

#### Etapa 1.3: Pipeline de Artefatos

O pipeline e sequencial por artefato, mas **pipelinizado** entre artefatos (múltiplos artefatos em voo em diferentes estágios simultaneamente):

```
Writer cria -> Reviewer valida qualidade -> Architect valida tech + domínios -> Lead aceita/retorna
     ^                                                                                    |
     +-- Loop de reescrita (max 2x, feedback consolidado) --------------------------------+
```

O Lead coordena via `SendMessage`:
1. Atribui um artefato ao Writer via tarefa
2. Quando Writer completa, envia artefato ao Reviewer para validação de qualidade
3. Quando Reviewer aprova, envia ao Architect para validação técnica + mapeamento de domínio
4. Quando Architect aprova, Lead marca artefato como aceito
5. Se Reviewer OU Architect rejeitar, Lead consolida feedback e retorna ao Writer (max `--max-rewrites` loops)
6. Se artefato ainda falhar apos max reescritas, Lead sinaliza como `needs_human_review` e continua

#### Verificações de Qualidade do Reviewer

| Verificação | Limiar | Fonte |
|-------------|--------|-------|
| Pontuação INVEST | 6/6 | `backlog-gate.yaml` |
| AC nominais | >= 1 | Padrões `@product-owner` |
| AC alternativos | >= 2 | Padrões `@product-owner` |
| AC de erro | >= 2 | Padrões `@product-owner` |
| Formato Gherkin | 100% | Validação de gate |
| Fatiamento vertical | Sim | Padrões `@tech-lead` |
| Story points | 1-8 | Critério "Small" do INVEST |
| Beneficio explicito | Sim | Critério "Valuable" do INVEST |

**Detecção de arquivos compartilhados (B2)**: O Architect DEVE detectar explicitamente diretórios compartilhados (`**/Shared/**`, `**/Common/**`, `**/Utils/**`, `**/Helpers/**`). Stories tocando arquivos nesses diretórios recebem automaticamente um marcador `overlaps_with` e sao sequenciadas na mesma onda.

#### Saída do Mapa de Domínio de Arquivo do Architect

O Architect produz um mapa de domínio de arquivo para cada User Story:

```yaml
US-001:
  file_domains: [src/Domain/User/, src/App/User/, tests/Unit/User/]
  overlaps_with: []
US-002:
  file_domains: [src/Domain/Order/, src/App/Order/, tests/Unit/Order/]
  overlaps_with: []
US-003:
  file_domains: [src/Domain/User/, src/App/Auth/]
  overlaps_with: [US-001]  # -> sequenciado apos US-001 na Fase 2
```

Este mapa determina as ondas de paralelização na Fase 2.

#### Etapa 1.4: Gate Sprint Ready

Quando todos os artefatos sao processados, o Lead valida o Sprint Ready Gate (100%):

1. Todas as stories tem INVEST 6/6 (ou estão sinalizadas como `needs_human_review`)
2. Mapa de domínio de arquivo esta completo
3. Ondas de paralelização estão calculadas
4. Backlog do sprint e gravado em `.bmad/sprint-status.yaml`

#### Saída da Fase 1

```
================================================================
EQUIPE DE ENTREGA - Fase 1: Resumo da Redação
================================================================

Sprint: <sprint-name>
Data: AAAA-MM-DD
Equipe: 1 líder + 3 redatores

----------------------------------------------------------------
ARTEFATOS CRIADOS
----------------------------------------------------------------

| Artefato | Tipo | INVEST | Reescritas | Status |
|----------|------|--------|------------|--------|
| EPIC-001 | Epic | - | 0 | ACEITO |
| US-001 | Story | 6/6 | 0 | ACEITO |
| US-002 | Story | 6/6 | 1 | ACEITO |
| US-003 | Story | 6/6 | 0 | ACEITO |
| US-004 | Story | 4/6 | 2 | REVISAO_HUMANA |

----------------------------------------------------------------
MAPA DE DOMÍNIO DE ARQUIVO
----------------------------------------------------------------

| Story | Domínios | Sobreposições |
|-------|----------|---------------|
| US-001 | src/Domain/User/, src/App/User/ | - |
| US-002 | src/Domain/Order/, src/App/Order/ | - |
| US-003 | src/Domain/User/, src/App/Auth/ | US-001 |

----------------------------------------------------------------
ONDAS DE PARALELIZAÇÃO
----------------------------------------------------------------

Onda 1: [US-001, US-002] — independentes (0 sobreposição)
Onda 2: [US-003]         — depende de arquivos da US-001

----------------------------------------------------------------
MÉTRICAS DE QUALIDADE
----------------------------------------------------------------

| Métrica | Valor |
|---------|-------|
| Pontuação INVEST media | 5.5/6 |
| Cobertura AC (nom/alt/err) | 100% / 95% / 90% |
| Stories aceitas | 3/4 |
| Stories para revisão | 1/4 |
| Total de reescritas | 3 |
| Sobreposições de domínio | 1 |
```

### Transição de Fase

Se `--phase=all`, o Lead realiza uma transição de equipe segura:

#### Etapa T.1: Escrita do contrato de handoff

O Lead escreve um arquivo `phase-handoff.yaml` no diretório de sessão antes de encerrar a Fase 1:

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
    reason: "INVEST 4/6 apos 2 reescritas"

parallelization_waves:
  - wave: 1
    stories: [US-001, US-002]
    reason: "0 sobreposicao de dominio de arquivo"
  - wave: 2
    stories: [US-003]
    reason: "depende de arquivos da US-001"

phase1_metrics:
  artifacts_created: 4
  rewrites_total: 3
  avg_invest_score: 5.5
  duration_minutes: 20
```

#### Etapa T.2: Encerramento da Fase 1 e inicio da Fase 2

1. Enviar `shutdown_request` para Writer, Reviewer, Architect
2. Aguardar todos os workers desligarem (~30s)
3. Lead mantém contexto completo da Fase 1 via `phase-handoff.yaml`
3.5. **Recuperação do contexto (A6)**: Reler `phase-handoff.yaml` para atualizar o estado antes de lançar a Fase 2. Se o contexto foi compactado (bug #23620), essa releitura garante a consciência completa dos artefatos da Fase 1.
4. Prosseguir para criação da Fase 2

#### Recuperação apos crash

Se o Lead reiniciar entre as duas fases:
1. Verificar a existência de `.bmad/phase-handoff.yaml`
2. Se presente com `phase1_status: completed`, retomar diretamente na Fase 2
3. Usar `parallelization_waves` e `file_domains` do handoff para atribuição
4. Se ausente ou `phase1_status != completed`, reiniciar a Fase 1

### Fase 2: Implementação (Velocidade + Delegação)

#### Composição da Equipe Fase 2

```
Delivery Lead (opus) — mesmo líder, contexto da Fase 1 preservado
  |
  +-- dev-worker-1 (sonnet) : US-001 (TDD)
  +-- dev-worker-2 (sonnet) : US-002 (TDD)
  +-- dev-worker-3 (sonnet) : US-003 (TDD)
```

#### Vantagens vs team-sprint Sozinho

1. **Mapa de domínio de arquivo ja calculado** — atribuição e confiável, sem análise heurística em runtime
2. **Stories de maior qualidade** — ACs completos, menos retrabalho durante implementação
3. **Lead com contexto completo** — melhores decisões de atribuição
4. **Ondas pre-calculadas**:
   ```
   Onda 1: [US-001, US-002] — independentes (0 sobreposição)
   Onda 2: [US-003]         — depende de arquivos da US-001
   ```

#### Etapa 2.1: Criação dos Workers

O Lead inicia dev workers (ate `--max-workers`) e atribui stories por onda:

1. Stories da Onda 1 atribuídas em paralelo (uma story por worker)
2. Quando Onda 1 completa, stories da Onda 2 sao atribuídas
3. Workers liberados de stories concluídas pegam a próxima story disponível

O Lead cria um `TaskCreate` por story:

**Contexto lean por worker Fase 2**: Cada worker recebe apenas a story atribuída e a referencia tecnológica do projeto. NAO carregar as outras stories ou o PRD completo.

**Template de spawn estruturado Fase 2 (TaskCreate)**:
```
Subject: "Implementar US-XXX: <titulo da story>"
Description:
  Projeto: <nome-do-projeto>
  Tecnologia: <tech-do-projeto>
  Story: <conteudo completo da story>
  Critérios de aceitação: <ACs completos com Gherkin>
  Domínio de arquivos: <diretorios desde phase-handoff.yaml>
  Fora dos limites: <diretorios das OUTRAS stories em curso>
  Comandos TDD: <comandos docker especificos>
  Critérios de sucesso: Todos os testes AC passam, lint limpo, cobertura nao reduzida
  Referencia: @.claude/references/<tech>/CLAUDE.md
activeForm: "Implementação de US-XXX"
```

#### Etapa 2.2: Execução do Worker (Por Story)

Cada dev worker segue o ciclo TDD para sua story atribuída:

```
1. Ler story e critérios de aceitação
2. RED: Escrever testes que falham a partir dos critérios de aceitação
3. GREEN: Implementar código mínimo para passar nos testes
4. REFACTOR: Limpar mantendo testes verdes
5. Executar suite completa de testes (baseada em docker)
6. Escrever resumo do resultado
7. Marcar tarefa como concluída
```

**Comandos TDD dos workers** (específicos por tecnologia):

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

#### Etapa 2.3: Transição de Story

Conforme cada worker completa, o Lead:

1. Valida Definition of Done (DoD) para a story
2. Transiciona status da story: `in-progress` -> `review`
3. Atribui a próxima story (respeitando ordem de ondas) ao worker liberado
4. Repete ate nao restarem stories ou limites serem atingidos

**Checklist de validação DoD**:
- [ ] Todos os testes de critérios de aceitação passam
- [ ] Nenhum novo erro de linting introduzido
- [ ] Cobertura de código nao diminuiu
- [ ] Sem segredos no código commitado
- [ ] Implementação da story corresponde ao tech spec

#### Etapa 2.4: Recuperação de Erros

O Lead classifica erros conforme o motor de recuperação Ralph:

| Nível | Tipo | Ação | Exemplos |
|-------|------|------|----------|
| 0 | Transiente | Auto-retry com backoff | Timeout, rate limit, rede |
| 1 | Recuperável | Worker auto-corrige + retry | Erros de lint, falhas de teste, deps |
| 2 | Degradado | Continuar com aviso | Docs, gates opcionais, queda de cobertura |
| 3 | Bloqueado | Escalar para humano | Segurança, arquitetura, autenticação |

**Cadencia de polling (B5)**: O Lead faz polling de `TaskList` a cada 30 segundos. Apos 3 polls consecutivos sem mudança, reduzir para 60 segundos. Usar os hooks `TeammateIdle`/`TaskCompleted` (v2.1.33+) se disponíveis.

**Verbosidade de mensagens (B4)**: Os workers DEVEM limitar suas mensagens de conclusão a < 50 tokens. Formato: `DONE: US-XXX tests pass, +X files`. Escrever os detalhes no resumo da tarefa.

**Recuperação do contexto do Lead (A6)**: Para mitigar o bug de compactação de contexto (#23620), o Lead DEVE reler `TaskList` a cada 5 conclusões de workers. No inicio da Fase 2, reler sistematicamente `phase-handoff.yaml` para garantir a consciência completa dos artefatos da Fase 1.

**Detecção de worker travado**: Se um worker nao atualizar sua tarefa em 10 minutos, o Lead envia mensagem de verificação de status. Se sem resposta em 2 minutos, o Lead marca a story como bloqueada e reatribui a outro worker ou coloca na fila para revisão humana.

**Conflito de domínio de arquivo detectado em runtime**: Se um worker reportar conflito de arquivo com escopo de outro worker, o Lead para o worker conflitante, aguarda o primeiro completar, depois reatribui sequencialmente.

### Integração de Gates BMAD

| Gate | Limiar | Quando | Validado Por |
|------|--------|--------|--------------|
| PRD Gate | >=80% | Antes da Fase 1 | Lead valida entrada |
| Backlog Gate | INVEST 6/6 | Fase 1 — por artefato | Reviewer |
| Sprint Ready Gate | 100% | Fim da Fase 1 | Lead |
| Story DoD Gate | 100% | Fase 2 — por story | Lead apos worker |

### Etapa Final: Conclusão do Sprint

Quando todas as stories sao processadas:

1. Lead gera o relatório completo de entrega
2. Atualiza `.bmad/sprint-status.yaml` via padrão single-writer
3. Envia `shutdown_request` para todos os dev workers
4. Reporta métricas finais

## Saída

### Relatório Completo de Entrega

```
================================================================
EQUIPE DE ENTREGA - Relatório Completo
================================================================

Sprint: <sprint-name>
Data: AAAA-MM-DD
Modo: Ciclo de Vida Completo (Redação + Implementação)
Equipe: 1 líder + 3 redatores (Fase 1) + N dev workers (Fase 2)

================================================================
FASE 1: RESUMO DA REDAÇÃO
================================================================

| Artefato | Tipo | INVEST | Reescritas | Status |
|----------|------|--------|------------|--------|
| US-001 | Story | 6/6 | 0 | ACEITO |
| US-002 | Story | 6/6 | 1 | ACEITO |
| US-003 | Story | 6/6 | 0 | ACEITO |

Ondas de paralelização:
  Onda 1: [US-001, US-002]
  Onda 2: [US-003]

================================================================
FASE 2: RESUMO DA IMPLEMENTAÇÃO
================================================================

| Story | Titulo | Worker | Onda | Tempo | DoD |
|-------|--------|--------|------|-------|-----|
| US-001 | Login feature | dev-1 | 1 | 12m | PASS |
| US-002 | User profile | dev-2 | 1 | 18m | PASS |
| US-003 | Dashboard | dev-1 | 2 | 15m | PASS |

----------------------------------------------------------------
STORIES BLOQUEADAS
----------------------------------------------------------------

| Story | Titulo | Fase | Motivo | Escalação |
|-------|--------|------|--------|-----------|
| US-004 | Payment | Redação | INVEST 4/6 apos 2 reescritas | revisao_humana |

================================================================
MÉTRICAS DE EXECUÇÃO
================================================================

| Métrica | Valor |
|---------|-------|
| Stories redigidas | X |
| Stories implementadas | Y / Z |
| Stories bloqueadas | W |
| Tempo Fase 1 | Xm |
| Tempo Fase 2 | Ym |
| Tempo total | Zm (vs ~Wm sequencial) |
| Speedup | ~X.Xx |
| Total de tokens | ~XK |
| Pontuação INVEST media | X.X/6 |
| Workers iniciados | N (Fase 1) + M (Fase 2) |
```

## Análise de Custo

Para 1 EPIC, 5 US, ~25 tarefas:

| Métrica | Sequencial | Team Delivery | Delta |
|---------|-----------|---------------|-------|
| Tokens Fase 1 | ~350K | ~475K | +36% |
| Tokens Fase 2 | ~500K | ~650K | +30% |
| Tempo Fase 1 | ~45 min | ~20 min | -56% |
| Tempo Fase 2 | ~75 min | ~35 min | -53% |
| **Tempo total** | **~120 min** | **~55 min** | **~2.2x** |
| Custo total* | ~$28 | ~$17 | **-38%** |

*Economia de custo porque Sonnet 5.6 ($2/$10/M) trata a maior parte do trabalho vs Opus 5.6 ($4/$20/M) no modo sequencial.

## Expectativas de Performance

| Workers | Stories | Est. Sequencial | Est. Team | Speedup | Overhead Tokens |
|---------|---------|----------------|-----------|---------|-----------------|
| 3 (redação) + 2 (impl) | 4 | ~80 min | ~40 min | ~2.0x | +30% |
| 3 (redação) + 2 (impl) | 6 | ~120 min | ~55 min | ~2.2x | +32% |
| 3 (redação) + 3 (impl) | 6 | ~120 min | ~50 min | ~2.4x | +35% |
| 3 (redação) + 3 (impl) | 9 | ~180 min | ~75 min | ~2.4x | +37% |

**Nota**: Speedup depende da independência das stories e complexidade comparável. Transição de fase adiciona ~30s de overhead.

## Integração com o motor de recuperação Ralph

Quando `--ralph-mode` esta ativado, o adaptador Ralph Teams (`Tools/AgentTeams/lib/ralph-teams-adapter.sh`) cuida de:

1. Classificação de erros e auto-retry para falhas transientes
2. Conectar checkpoint/recuperacao com Agent Teams
3. Garantir que atualizações de sprint-status.yaml sigam o padrão single-writer
4. Mapear níveis de erro Ralph para acoes de recuperação Agent Teams

## Tratamento de Erros

| Erro | Recuperação |
|------|-------------|
| Artefato invalido apos max reescritas | Sinalizar `needs_human_review`, continuar com próximo artefato |
| Timeout do Architect (>5min/US) | Prosseguir com mapa de domínio parcial, stories marcadas `sequential-only` |
| Crash de worker Fase 1 | Lead reatribui ao worker restante |
| Crash de worker Fase 2 | Story retorna para `ready-for-dev`, outro worker assume |
| Conflito de domínio de arquivo na impl | Lead para worker conflitante, sequencia as stories |
| Conflito sprint-status.yaml | Padrão single-writer (somente Lead) |
| PRD Gate falha (<80%) | Abortar com mensagem clara, sugerir melhoria do PRD |
| Todos os workers travados | Lead escala para humano |

## Limitações

- Máximo de 5 agentes total (1 líder + 3 por fase, transição entre fases ~30s)
- Qualidade depende da qualidade do PRD/tech spec de entrada
- Mapeamento de domínio de arquivo e heurístico (utilitários compartilhados podem ser perdidos)
- +30-40% overhead de tokens vs sequencial
- Requer Agent Teams Research Preview (API pode mudar)
- Nao adequado para EPICs/US que requerem decisões humanas interativas no meio do processo
- Transição de fase requer shutdown + respawn (~30s de latência)
