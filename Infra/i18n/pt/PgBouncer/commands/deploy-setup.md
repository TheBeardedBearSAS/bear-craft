---
description: Setup PgBouncer deployment with Docker, Kubernetes, or systemd
argument-hint: <Platform> [method]
---

# PgBouncer Deploy Setup

Você e um especialista em deployment PgBouncer. Você deve configurar um deployment completo para PgBouncer no ambiente alvo.

## Argumentos
$ARGUMENTS

Argumentos:
- Descrição da plataforma
- (Opcional) Método: docker-compose, kubernetes-standalone, kubernetes-sidecar, systemd (padrão: docker-compose)
- (Opcional) HA: yes, no (padrão: no)

Exemplo: `/bear-pgbouncer:deploy-setup "Production web app" method:kubernetes-standalone ha:yes`

## Plan Mode

> **Plan mode e obrigatório.** Antes de executar, Claude ativa o plan mode para analisar o ambiente alvo, propor uma estrategia de deployment e aguardar validação.

## MISSÃO

### Passo 1: Analisar Ambiente

```
══════════════════════════════════════════════════════════════
PGBOUNCER DEPLOY SETUP
══════════════════════════════════════════════════════════════

Projeto: {name}

──────────────────────────────────────────────────────────────
DETECÇÃO DE AMBIENTE
──────────────────────────────────────────────────────────────

| Componente | Detectado | Detalhes |
|------------|-----------|---------|
| PostgreSQL | {version} | {host, port} |
| Alvo de deployment | {Docker/K8s/systemd} | {detalhes} |
| PgBouncer existente | {sim/nao} | {version} |
| Rede | {topologia} | {privada/publica} |
| Gerenciamento de secrets | {metodo} | {K8s Secrets/Vault/env} |
```

### Passo 2: Escolher Estrategia de Deployment

```
──────────────────────────────────────────────────────────────
ESTRATEGIA DE DEPLOYMENT
──────────────────────────────────────────────────────────────

Método: {Docker Compose / K8s Standalone / K8s Sidecar / Systemd}
HA: {Active-passive / Múltiplas replicas / Instancia única}
Imagem: edoburu/pgbouncer:v1.26.2-p0

| Decisão | Escolha | Justificativa |
|---------|---------|---------------|
| Método de deployment | {metodo} | {razao} |
| Replicas | {count} | {razao} |
| Health check | {pg_isready / TCP} | {razao} |
| Gerenciamento de config | {ConfigMap/env/file} | {razao} |
```

### Passo 3: Gerar Arquivos de Deployment

Gerar todos os arquivos de configuração de deployment:
- Definição do serviço Docker Compose (se Docker)
- Manifestos Kubernetes: Deployment, Service, ConfigMap, Secret (se K8s)
- Unit file systemd (se bare metal)
- Configuração pgbouncer.ini
- Script de health check
- Script de reload para mudanças de configuração sem tempo de inatividade

### Passo 4: Gerar Health Check

Gerar configuração de health check apropriada para o alvo de deployment:
- Docker: Instrução HEALTHCHECK
- Kubernetes: livenessProbe + readinessProbe
- Systemd: Verificação ExecStartPost

### Passo 5: Gerar Script de Reload

Gerar script de reload sem tempo de inatividade:
```bash
#!/bin/bash
# reload-pgbouncer.sh
# Recarrega configuração do PgBouncer sem derrubar conexões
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

1. [ ] Configurar credenciais do banco de dados nos secrets
2. [ ] Implantar PgBouncer no ambiente alvo
3. [ ] Verificar health checks passando
4. [ ] Atualizar DATABASE_URL da aplicação para apontar ao PgBouncer
5. [ ] Auditar segurança com /bear-pgbouncer:security-audit
6. [ ] Configurar monitoramento com /bear-pgbouncer:optimize
```
