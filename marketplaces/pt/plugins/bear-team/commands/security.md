---
description: "Equipe de Revisão de Segurança - auditoria de segurança multidimensional paralela com subagentes"
argument-hint: "[--scope=full|code|deps|infra] [--max-workers=3] [--engine=subagents|teams]"
---

# Equipe de Revisão de Segurança - Auditoria de Segurança Multi-Dimensão Paralela

Orquestra uma auditoria de segurança abrangente usando Claude Code Agent Teams (v2.1.32+). Inicia um líder de segurança (opus) mais 3 revisores haiku especializados, cada um analisando uma dimensão de segurança diferente em paralelo: vulnerabilidades de código fonte, dependencias/cadeia de suprimentos e infraestrutura/configuracao.

## Argumentos

$ARGUMENTS

- `--scope=full`: Escopo da auditoria (padrão: `full`). Opções: `full`, `code`, `deps`, `infra`
- `--max-workers=3`: Máximo de revisores paralelos (padrão: 3, max: 3)
- `--engine=subagents`: Motor de execução (padrão: `subagents`). Opções: `subagents` (delegação a subagentes pela ferramenta `Agent`, sem pré-requisito), `teams` (Agent Teams experimental). Ver "Motor de execução"
- `--severity=medium`: Severidade minima a reportar: `low`, `medium`, `high`, `critical`
- `--output-dir=<path>`: Diretório de saída personalizado para resultados de segurança
- `--dry-run`: Mostrar composição da equipe e plano de scan sem executar
- `--sarif`: Saída em formato SARIF (para integração CI/CD)
- `--max-cost=<dollars>`: Orçamento máximo em dólares. Se o custo paralelo estimado ultrapassar este limiar, a execução e bloqueada com uma mensagem OVER BUDGET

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

**Escopo**: `--scope=full|code|deps|infra` se aplica aos dois motores (`full` = 3 reviewers em paralelo, um escopo único = um único reviewer).

**Diferença com o `/security-review` nativo**: o comando integrado `/security-review` do Claude Code analisa apenas o diff (alterações pendentes da branch atual). `/bear-team:security` audita todo o repositório conforme o escopo escolhido (código, dependências, infraestrutura). Usar `/security-review` antes de um commit ou PR, `/bear-team:security` para uma auditoria completa.

## Pre-requisitos

- Claude Code v2.1.32+ com suporte a Agent Teams — apenas com `--engine=teams`
- Variável de ambiente `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` definida — apenas com `--engine=teams`
- Docker disponível para executar scanners de segurança
- `Tools/AgentTeams/lib/compatibility-check.sh` disponível
- `Tools/AgentTeams/lib/result-aggregator.sh` disponível
- `Tools/AgentTeams/lib/cost-estimator.sh` disponível

> ℹ️ Esses scripts são instalados automaticamente pelo bear-craft (`make install-agentteams` ou via instalador). Se ausentes, o comando continua em **modo degradado**: estimativa de custo manual e `--ralph-mode` indisponível (não bloqueante).

## Proteção Fast Mode (Confirmação Bloqueante)

**OBRIGATÓRIO**: Antes de lançar a equipe, o líder de segurança DEVE:

1. Detectar se o Fast Mode esta ativo (indicador lightning bolt no terminal)
2. Se Fast Mode ativo:
   - Exibir o dashboard comparativo padrão vs fast via `cost-estimator.sh --fast-mode`
   - **Exibir um aviso bloqueante** com os custos comparados:
     ```
     ⚠️  FAST MODE DETECTADO — Custos Opus 2x mais altos!

     | Modo     | Input ($/M) | Output ($/M) | Custo estimado desta revisão |
     |----------|-------------|--------------|------------------------------|
     | Padrão   | $4.00       | $20.00       | ~$X.XX                       |
     | Fast     | $8.00       | $40.00       | ~$Y.YY                       |

     Deseja continuar em Fast Mode? (sim/nao)
     Recomendação: digite /fast para desativar antes de continuar.
     ```
   - **Aguardar confirmação explicita** do usuário antes de prosseguir
   - Se o usuário recusar, abandonar com uma mensagem sugerindo `/fast` para desativar

## Composição da Equipe

| Papel | Modelo | Agente | Responsabilidade |
|-------|--------|--------|------------------|
| Security Lead | opus | Custom (líder da equipe) | Orquestração, threat modeling, relatório |
| Code Reviewer | haiku | `{tech}-reviewer` | Análise de vulnerabilidades de código fonte |
| Dependency Auditor | haiku | `{tech}-reviewer` | Cadeia de suprimentos, CVE, conformidade de licenças |
| Infra Reviewer | haiku | `devops-engineer` ou `docker-architect` | Segurança de container, segredos, configuração |

**Tamanho da equipe**: 4 agentes (1 líder + 3 workers). Composição fixa para revisão de segurança.

## Processo

### Etapa 1: Reconhecimento do Projeto

O líder de segurança realiza reconhecimento inicial:

1. Detectar stacks tecnológicos (mesma detecção que team-audit)
2. Identificar pontos de entrada: endpoints de API, formulários, uploads de arquivo
3. Mapear a superfície de ataque: rotas publicas, fronteiras de autenticação, fluxos de dados
4. Criar esboço de threat model (categorias STRIDE)

### Etapa 2: Verificação de Compatibilidade

```bash
# Verificar se o agente code reviewer tem as ferramentas necessárias
Tools/AgentTeams/lib/compatibility-check.sh \
  --agent Dev/i18n/en/<Tech>/agents/<tech>-reviewer.md \
  --require-tools Read,Glob,Grep,Bash

# Verificar infra reviewer
Tools/AgentTeams/lib/compatibility-check.sh \
  --agent Dev/i18n/en/Common/agents/devops-engineer.md \
  --require-tools Read,Glob,Grep,Bash
```

### Etapa 3: Criação da Equipe (Fan-Out)

**Estimativa de custos**: O líder de segurança estima os custos via `cost-estimator.sh --task-type security --techs <worker_count>`.

**Proteção de orçamento**: Se `--max-cost` for especificado, verificar que o custo estimado <= max_cost. Se excedente: exibir `OVER BUDGET`, abandonar.

**Contexto lean por worker**: Cada revisor recebe apenas o contexto necessário para sua dimensão:
- Code Reviewer → `@.claude/references/<tech>/CLAUDE.md` + lista dos arquivos fonte
- Dependency Auditor → lista dos arquivos lockfile (composer.lock, package-lock.json, etc.)
- Infra Reviewer → Dockerfiles, docker-compose.yml, configs CI/CD

```
Security Lead (opus) — orquestra via TaskCreate/SendMessage
  |
  +-- [Revisores Paralelos] -------------------+
  |   Code Reviewer (haiku): Análise de código   |
  |   Dependency Auditor (haiku): Cadeia supr.   |
  |   Infra Reviewer (haiku): Configuração       |
  +---------------------------------------------+
  |
  v (barreira de sincronização)
  |
  Security Lead: Correlacionar, priorizar, reportar
```

O líder cria 3 tarefas via `TaskCreate`:

**Template de spawn estruturado (TaskCreate)**: O líder DEVE incluir em cada tarefa:
```
Subject: "Revisão de segurança <dimensao>"
Description:
  Projeto: <nome-do-projeto>
  Dimensao: <code|deps|infra>
  Scope: <arquivos/diretorios a analisar>
  Ferramentas: <comandos docker a usar>
  Formato de saída: findings no formato { severidade, categoria, arquivo, descrição }
activeForm: "Revisão de segurança <dimensao>"
```

#### Tarefa A: Revisão de Segurança de Código Fonte

**Escopo**: Análise de vulnerabilidades de código fonte da aplicação

| Verificação | O que Buscar | Categoria OWASP |
|-------------|-------------|------------------|
| Autorização | Controles de acesso ausentes, IDOR, escalação de privilégios | A01:2025 |
| Criptografia | Algoritmos fracos, chaves hardcoded, random inseguro | A04:2025 |
| Injection | Padrões de SQL, NoSQL, OS command, LDAP injection | A05:2025 |
| XSS | Saída nao escapada, innerHTML, dangerouslySetInnerHTML | A05:2025 |
| Validação de Entrada | Sanitização ausente, coerção de tipo, upload de arquivo | A05:2025 |
| Autenticação | Politicas de senha fracas, MFA ausente, fixação de sessão | A07:2025 |
| Logging | Dados sensíveis em logs, trilha de auditoria ausente | A09:2025 |
| Tratamento de Erros | Stack traces em respostas, erros detalhados | A10:2025 |

**Comandos Docker por stack**:

```bash
# PHP/Symfony
docker compose exec php vendor/bin/phpstan analyse --level=max

# React/Node
docker compose exec node npm run lint -- --rule 'no-eval: error'
# --plugin sozinho não ativa nenhuma regra (saída 0): indicar as regras
docker compose exec node npx eslint --plugin security \
  --rule 'security/detect-eval-with-expression: error' \
  --rule 'security/detect-child-process: error' \
  --rule 'security/detect-non-literal-fs-filename: error' \
  --rule 'security/detect-unsafe-regex: error' .

# Python
docker compose exec app bandit -r src/
docker compose exec app ruff check --select S .

# Geral (todos os stacks)
# Padrões Grep para vulnerabilidades comuns
# Buscar: eval(, exec(, system(, shell_exec(, innerHTML, dangerouslySetInnerHTML
# Buscar: senhas hardcoded, API keys, tokens no código fonte
```

#### Tarefa B: Auditoria de Dependências / Cadeia de Suprimentos

**Escopo**: Análise de vulnerabilidades e licenças de dependências de terceiros (OWASP A03:2025 - Software Supply Chain Failures)

| Verificação | O que Analisar |
|-------------|----------------|
| CVEs conhecidos | Todas as dependências diretas e transitivas |
| Severidade | CVEs críticos e altos requerendo ação imediata |
| Conformidade de licenças | Licenças copyleft em projetos proprietários |
| Pacotes desatualizados | Pacotes com patches de segurança disponíveis |
| Typosquatting | Nomes de pacotes suspeitos similares a pacotes populares |
| Deps nao utilizadas | Dependências declaradas mas nunca importadas |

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

#### Tarefa C: Revisão de Segurança de Infraestrutura / Configuração

**Escopo**: Docker, configuração de deploy, gerenciamento de segredos (OWASP A02:2025 - Security Misconfiguration)

| Verificação | O que Analisar |
|-------------|----------------|
| Segurança Dockerfile | Pinagem de imagem base, usuário nao-root, multi-stage builds |
| Exposição de segredos | Arquivos .env, credenciais hardcoded, segredos nao criptografados |
| Docker Compose | Containers privilegiados, portas expostas, montagens de volume |
| Politica de rede | Exposição desnecessária de portas, isolamento de rede ausente |
| TLS/SSL | Validação de certificado, versões de protocolo, cipher suites |
| Segurança CI/CD | Injeção de segredos, permissões de pipeline, integridade de artefatos |
| Permissões de arquivo | Configs legíveis por todos, exposição de .git, arquivos de backup |

**Comandos de scan**:

```bash
# Segurança Docker
docker compose config --quiet  # Validar sintaxe do compose
# Revisar Dockerfiles para: USER root, tags latest, ADD vs COPY

# Scan de segredos
# Buscar: arquivos .env nao no .gitignore
# Buscar: AWS_SECRET, PRIVATE_KEY, password=, token= no codigo fonte
# Buscar: segredos codificados em base64, chaves SSH no repo

# Revisão de configuração
# Verificar: politicas CORS, headers CSP, HSTS
# Verificar: modo debug desativado em configs de produção
# Verificar: rate limiting configurado
```

### Etapa 4: Barreira de Sincronização

O líder de segurança aguarda todas as 3 tarefas de revisores completarem.

**Cadencia de polling (B5)**: `TaskList` a cada 30 segundos. Apos 3 polls consecutivos sem mudança, reduzir para 60 segundos. Usar os hooks `TeammateIdle`/`TaskCompleted` (v2.1.33+) se disponíveis.

**Verbosidade de mensagens (B4)**: Os revisores DEVEM limitar suas mensagens de conclusão a < 50 tokens. Formato: `DONE: <dimensao> <findings_count> findings (<critical>C/<high>H/<medium>M)`. Escrever os detalhes no arquivo de resultados.

**Recuperação do contexto do líder (A6)**: Para mitigar o bug de compactação de contexto (#23620), o líder DEVE reler `TaskList` apos cada conclusão de revisor para atualizar sua consciência do estado da equipe.

Timeout: 8 minutos por revisor. Se um revisor exceder o timeout, o líder prossegue com resultados disponíveis e registra a lacuna.

### Etapa 5: Correlação e Priorização

O líder de segurança correlaciona achados entre todas as 3 dimensões:

1. **Referencia cruzada**: Uma dependência vulnerável (Tarefa B) usada em um caminho de código propenso a injection (Tarefa A) e elevada para Crítico
2. **Análise de cadeia de ataque**: Combinar achados para identificar caminhos de ataque multi-etapa
3. **Desduplicar**: Mesmo problema encontrado por múltiplos revisores e consolidado
4. **Priorizar**: Pontuar cada achado por severidade x exploitabilidade x impacto

**Matriz de severidade**:

| Severidade | Faixa CVSS | Resposta |
|------------|-----------|----------|
| Crítica | 9.0 - 10.0 | Correção imediata necessária |
| Alta | 7.0 - 8.9 | Corrigir no sprint atual |
| Media | 4.0 - 6.9 | Planejar para próximo sprint |
| Baixa | 0.1 - 3.9 | Backlog / aceitar risco |

### Etapa 6: Geração do Relatório

```
================================================================
EQUIPE DE REVISÃO DE SEGURANÇA - Relatório
================================================================

Projeto: <nome-do-projeto>
Data: AAAA-MM-DD
Escopo: <full|code|deps|infra>
Equipe: 1 líder + 3 revisores

================================================================
RESUMO EXECUTIVO
================================================================

| Severidade | Quantidade |
|------------|------------|
| Crítica | X |
| Alta | X |
| Media | X |
| Baixa | X |
| Total | X |

Nível de Risco Global: <Critico|Alto|Medio|Baixo>

================================================================
ACHADOS POR DIMENSAO
================================================================

-- CÓDIGO FONTE (Code Reviewer) --

| # | Severidade | Categoria | Arquivo | Descrição |
|---|------------|-----------|---------|-----------|
| 1 | ALTA | A05:Injection | src/... | SQL injection em... |
| 2 | MEDIA | A07:Auth | src/... | Senha fraca... |

-- DEPENDÊNCIAS (Dependency Auditor) --

| # | Severidade | Pacote | Versão | CVE | Correção Disponível |
|---|------------|--------|--------|-----|---------------------|
| 1 | CRÍTICA | lib-x | 1.2.3 | CVE-2026-XXXX | 1.2.4 |
| 2 | ALTA | lib-y | 4.5.6 | CVE-2026-YYYY | 5.0.0 |

-- INFRAESTRUTURA (Infra Reviewer) --

| # | Severidade | Componente | Descrição |
|---|------------|------------|-----------|
| 1 | ALTA | Dockerfile | Executando como root |
| 2 | MEDIA | .env | Nao no .gitignore |

================================================================
CADEIAS DE ATAQUE (Achados Correlacionados)
================================================================

Cadeia 1: SQL Injection via dependência vulnerável
  Etapa 1: Biblioteca ORM desatualizada (CVE-2026-XXXX)
  Etapa 2: Input do usuário alcanca query builder sem sanitização
  Impacto: Comprometimento do banco de dados
  Severidade: CRÍTICA

================================================================
PLANO DE REMEDIAÇÃO
================================================================

| Prioridade | Ação | Esforço | Impacto |
|------------|------|---------|---------|
| 1 | Atualizar lib-x para 1.2.4 | Baixo | Corrige CVE-2026-XXXX |
| 2 | Adicionar sanitização de input em src/... | Médio | Bloqueia injection |
| 3 | Mudar para usuário nao-root no Docker | Baixo | Reduz raio de explosao |

================================================================
MÉTRICAS DE EXECUÇÃO
================================================================

| Métrica | Valor |
|---------|-------|
| Tempo total | Xs (vs ~Ys sequencial) |
| Speedup | ~X.Xx |
| Total de tokens | ~XK |
| Achados descobertos | X |
| Revisores concluídos | 3/3 |
```

### Etapa 7: Limpeza

O líder de segurança envia `shutdown_request` para todos os revisores e limpa os diretórios de saída isolados.

## Expectativas de Performance

| Escopo | Est. Sequencial | Est. Team | Speedup | Overhead Tokens |
|--------|----------------|-----------|---------|-----------------|
| Somente código | ~5 min | ~5 min | 1x (sem paralelismo) | 0% |
| Somente deps | ~3 min | ~3 min | 1x (sem paralelismo) | 0% |
| Completo | ~12 min | ~6 min | ~2x | +30% |

**Nota**: Escopo completo se beneficia de paralelismo 3 vias. Escopos individuais (`--scope=code`) rodam como tarefas de worker único sem overhead de equipe.

## Tratamento de Erros

| Erro | Recuperação |
|------|-------------|
| Timeout do revisor (>8min) | Líder prossegue com resultados parciais, registra lacuna |
| Crash do revisor | Líder registra erro, reporta dimensão como "nao avaliada" |
| Docker indisponível | Revisor faz fallback para análise somente por padrões de código |
| Nenhuma vulnerabilidade encontrada | Relatório indica status limpo (nao e um erro) |
| Ferramenta de scanner nao instalada | Revisor pula scanner, usa análise baseada em grep |

## Limitações

- Equipe fixa de 4 agentes (1 líder + 3 revisores)
- Nao substitui ferramentas especializadas de segurança (SAST/DAST/SCA) — complementa-as
- Achados dependem do conhecimento de segurança do modelo (sem detecção de zero-day)
- Custo de tokens ~30% maior que sequencial devido a duplicação de contexto
- Requer Agent Teams Research Preview (API pode mudar)
- Qualidade da correlação de cadeias de ataque depende da capacidade de raciocínio do agente líder
