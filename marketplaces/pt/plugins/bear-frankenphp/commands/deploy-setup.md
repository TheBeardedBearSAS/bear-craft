---
description: Generate FrankenPHP deployment files for Docker, Kubernetes, or standalone
argument-hint: <Platform> [method]
---

# FrankenPHP Deploy Setup

Você e um especialista em deployment FrankenPHP. Você deve configurar um deployment completo para FrankenPHP no ambiente alvo.

## Argumentos
$ARGUMENTS

Argumentos:
- Descrição da plataforma
- (Opcional) Método: docker-compose, kubernetes, standalone-binary (padrão: docker-compose)
- (Opcional) Framework: symfony, laravel, php (padrão: auto-detect)

Exemplo: `/bear-frankenphp:deploy-setup "Production API" method:kubernetes framework:symfony`

## Plan Mode

> **Plan mode e obrigatório.** Antes de executar, Claude ativa o plan mode para analisar o ambiente alvo, propor uma estrategia de deployment e aguardar validação.

## MISSÃO

### Passo 1: Analisar Ambiente

```
══════════════════════════════════════════════════════════════
FRANKENPHP DEPLOY SETUP
══════════════════════════════════════════════════════════════

Projeto: {name}

──────────────────────────────────────────────────────────────
DETECÇÃO DE AMBIENTE
──────────────────────────────────────────────────────────────

| Componente | Detectado | Detalhes |
|------------|-----------|---------|
| Framework PHP | {Symfony/Laravel/PHP} | {versao} |
| Alvo de deployment | {Docker/K8s/standalone} | {detalhes} |
| FrankenPHP existente | {sim/nao} | {versao} |
| Estrategia TLS | {auto/proxy/manual} | {detalhes} |
| Gerenciamento de secrets | {metodo} | {K8s Secrets/Vault/env} |
```

### Passo 2: Escolher Estrategia de Deployment

```
──────────────────────────────────────────────────────────────
ESTRATEGIA DE DEPLOYMENT
──────────────────────────────────────────────────────────────

Método: {Docker Compose / Kubernetes / Binário Standalone}
Imagem: dunglas/frankenphp:1.14.3-php8.5-bookworm
Worker mode: {sim/nao}

| Decisão | Escolha | Justificativa |
|---------|---------|---------------|
| Método de deployment | {metodo} | {razao} |
| Replicas | {contagem} | {razao} |
| Health check | {HTTP /healthz} | {razao} |
| Terminacao TLS | {FrankenPHP/proxy} | {razao} |
```

### Passo 3: Gerar Arquivos de Deployment

Gerar todos os arquivos de configuração de deployment:
- Dockerfile (multi-stage, otimizado para produção)
- docker-compose.yml (se método Docker)
- Manifestos Kubernetes: Deployment, Service, HPA (se método K8s)
- Caddyfile para o ambiente
- Configuração PHP (opcache, segurança)
- Endpoint de health check

### Passo 4: Gerar Health Check

Gerar health check apropriado para o alvo de deployment:
- Docker: Instrução HEALTHCHECK
- Kubernetes: livenessProbe + readinessProbe (HTTP)
- Standalone: Verificação systemd

### Passo 5: Gerar Script de Reload

Gerar script de reload sem tempo de inatividade:
```bash
#!/bin/bash
# reload-frankenphp.sh
# Recarrega workers FrankenPHP sem derrubar conexões (POST /frankenphp/workers/restart)
```

### Passo 6: Relatório Final

```
══════════════════════════════════════════════════════════════
RELATÓRIO DE SETUP
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
ARQUIVOS CRIADOS
──────────────────────────────────────────────────────────────

| Arquivo | Descrição |
|---------|-----------|
| {file} | {descricao} |

──────────────────────────────────────────────────────────────
PRÓXIMOS PASSOS
──────────────────────────────────────────────────────────────

1. [ ] Configurar variáveis de ambiente (SERVER_NAME, secrets)
2. [ ] Construir e implantar imagem FrankenPHP
3. [ ] Verificar health checks passando
4. [ ] Auditar segurança com /bear-frankenphp:security-audit
5. [ ] Otimizar performance com /bear-frankenphp:optimize
```
