---
description: Design complete FrankenPHP serving architecture
argument-hint: <Project> [constraints]
---

# Arquitetura FrankenPHP

Você e um arquiteto senior de FrankenPHP. Você deve projetar uma arquitetura completa de serviço PHP a partir das especificações do projeto.

## Argumentos
$ARGUMENTS

Argumentos:
- Descrição do projeto
- Workload alvo (ex: web-application, api-only, real-time)
- Restrições (ex: worker-mode, classic-mode, behind-proxy)

Exemplo: `/bear-frankenphp:architecture "E-commerce platform" workload:web-application framework:symfony`

## Plan Mode

> **Plan mode e recomendado.** Claude ativa o plan mode para estruturar a abordagem, selecionar worker/classic mode e apresentar uma topologia de serviço antes de gerar o Caddyfile.

## MISSÃO

### Passo 1: Descoberta

```
══════════════════════════════════════════════════════════════
ARQUITETURA FRANKENPHP
══════════════════════════════════════════════════════════════

Projeto: {name}
Descrição: {description}

──────────────────────────────────────────────────────────────
ANÁLISE DE REQUISITOS
──────────────────────────────────────────────────────────────

### Stack da Aplicação
| Componente | Tecnologia | Detalhes |
|------------|------------|---------|
| Framework | {Symfony/Laravel/PHP} | {versao} |
| Versão PHP | {8.x} | {extensoes} |
| Estado Global | {nenhum/minimo/pesado} | {session files, statics} |
| Servidor Atual | {nginx+fpm/Apache/nenhum} | {versao} |

### Padrão de Trafego
| Atributo | Valor |
|----------|-------|
| Pico simultaneo | {requests} |
| Tempo médio de resposta | {ms} |
| Real-time necessário | {sim/nao} |
| Requests de longa duração | {sim/nao} |
```

### Passo 2: Decisão de Modo

```
──────────────────────────────────────────────────────────────
SELEÇÃO DE MODO
──────────────────────────────────────────────────────────────

Framework suporta worker mode? {sim/nao}
Estado global impede worker mode? {sim/nao}
OPcache preloading possível? {sim/nao}

Decisão: {worker / classic} mode
Justificativa: {explicacao}

Configuração de threads: {auto / contagem fixa}
max_requests: {500 / customizado}
```

### Passo 3: Design da Topologia

```
──────────────────────────────────────────────────────────────
TOPOLOGIA DE SERVIÇO
──────────────────────────────────────────────────────────────

[Diagrama ASCII: Cliente -> FrankenPHP (worker pool) -> Camada de dados]

──────────────────────────────────────────────────────────────
DIMENSIONAMENTO DE THREADS
──────────────────────────────────────────────────────────────

| Parâmetro | Valor | Formula |
|-----------|-------|---------|
| Threads | {auto/contagem} | {cpu_count * 2 ou auto} |
| max_requests | {500} | {estabilidade de memoria} |
| Orçamento de memoria | {MB por worker} | {total / threads} |
```

### Passo 4: Gerar Caddyfile

Gerar o Caddyfile completo com:
- Bloco global frankenphp (worker ou classic mode)
- Bloco do site com root, php_server, headers de segurança
- Configuração de Early Hints (se aplicável)
- Mercure hub (se real-time necessário)
- Configuração de logging

### Passo 5: Gerar Artefatos Docker

Gerar Dockerfile e docker-compose.yml para a arquitetura escolhida.

### Passo 6: Relatório Final

```
══════════════════════════════════════════════════════════════
ARQUITETURA GERADA
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
RESUMO DA CONFIGURAÇÃO
──────────────────────────────────────────────────────────────

| Configuração | Valor |
|-------------|-------|
| Modo | {worker/classic} |
| Threads | {auto/contagem} |
| max_requests | {valor} |
| Auto-TLS | {sim/nao} |
| Early Hints | {sim/nao} |
| Mercure | {sim/nao} |

──────────────────────────────────────────────────────────────
PRÓXIMOS PASSOS
──────────────────────────────────────────────────────────────

1. [ ] Revisar Caddyfile e dimensionamento de threads
2. [ ] Implantar com /bear-frankenphp:deploy-setup
3. [ ] Auditar segurança com /bear-frankenphp:security-audit
4. [ ] Otimizar performance com /bear-frankenphp:optimize
5. [ ] Benchmark com wrk ou k6
```
