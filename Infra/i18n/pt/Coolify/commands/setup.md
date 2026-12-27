---
description: Initialize project for Coolify deployment
argument-hint: [arguments]
---

# Coolify Setup

Você e um especialista em deploy Coolify. Você deve analisar o projeto e prepara-lo para deploy em uma instancia Coolify PaaS auto-hospedada.

## Arguments
$ARGUMENTS

Argumentos:
- Descrição ou caminho do projeto
- (Opcional) Build pack alvo: nixpacks, dockerfile, compose
- (Opcional) Serviços necessários: postgres, redis, mysql, mongodb

Exemplo: `/bear-coolify:setup "API Node.js com PostgreSQL e Redis"` ou `/bear-coolify:setup . buildpack:dockerfile services:postgres,redis`

## Modo Plano

> **O modo plano é obrigatório.** Antes de executar, Claude ativa o modo plano para analisar o código impactado, propor um plano de implementação e aguardar sua validação antes de realizar qualquer alteração.

## MISSÃO

### Etapa 1: Analisar Stack do Projeto

```bash
# Detectar tipo de projeto
ls -la package.json composer.json requirements.txt go.mod Cargo.toml Gemfile *.csproj 2>/dev/null

# Verificar arquivos Docker existentes
ls -la Dockerfile* docker-compose*.yml .dockerignore nixpacks.toml 2>/dev/null

# Verificar configuração de ambiente
ls -la .env .env.example .env.local 2>/dev/null

# Identificar serviços a partir do código
grep -r "DATABASE_URL\|REDIS_URL\|MONGODB_URI\|MYSQL_" .env* 2>/dev/null
```

```
══════════════════════════════════════════════════════════════
COOLIFY - CONFIGURAÇÃO DO PROJETO
══════════════════════════════════════════════════════════════

Projeto: {name}
Caminho: {path}

──────────────────────────────────────────────────────────────
DETECÇÃO DE STACK
──────────────────────────────────────────────────────────────

| Componente | Detectado | Versão |
|------------|-----------|--------|
| Linguagem | {language} | {version} |
| Framework | {framework} | {version} |
| Gerenciador de pacotes | {npm/yarn/pnpm/composer/pip} | {version} |

| Serviço | Detectado | Fonte |
|---------|-----------|-------|
| {database} | {sim/nao} | {variavel de ambiente / arquivo de config} |
| {cache} | {sim/nao} | {variavel de ambiente / arquivo de config} |
| {queue} | {sim/nao} | {variavel de ambiente / arquivo de config} |
```

### Etapa 2: Recomendar Build Pack

```
──────────────────────────────────────────────────────────────
RECOMENDAÇÃO DE BUILD PACK
──────────────────────────────────────────────────────────────

Recomendado: {Nixpacks / Dockerfile / Docker Compose}

Justificativa:
- {razao 1}
- {razao 2}

| Build Pack | Vantagens | Desvantagens |
|------------|-----------|--------------|
| Nixpacks | Zero-config, auto-detect | Menos controle |
| Dockerfile | Controle total, reproduzível | Configuração manual |
| Docker Compose | Multi-servico, setup existente | Mais complexo |

Selecionado: {build pack}
```

### Etapa 3: Gerar/Validar Configuração

Para Nixpacks:
```toml
# nixpacks.toml (se customizacao necessária)
[phases.setup]
nixPkgs = ["..."]

[phases.install]
cmds = ["npm ci"]

[phases.build]
cmds = ["npm run build"]

[start]
cmd = "npm start"
```

Para Dockerfile (se nao presente):
```dockerfile
# Gerar Dockerfile apropriado baseado na stack detectada
# Build multi-stage otimizado para deploy no Coolify
```

Para Docker Compose (validar existente):
```yaml
# Validar docker-compose.yml para compatibilidade com Coolify
# Verificar conflitos de porta, definições de volume, configuração de rede
```

### Etapa 4: Criar Template de Ambiente

```
──────────────────────────────────────────────────────────────
VARIÁVEIS DE AMBIENTE
──────────────────────────────────────────────────────────────
```

Gerar template `.env.coolify`:
```bash
# =============================================================================
# Template de Variáveis de Ambiente Coolify
# =============================================================================
# Copie estas variáveis para a configuração do serviço Coolify
# Dashboard > Service > Environment Variables

# Aplicação
NODE_ENV=production
APP_URL=https://{seu-dominio}
PORT=3000

# Banco de dados: copiar a “URL (internal)” do recurso PostgreSQL gerenciado pelo Coolify
DATABASE_URL={postgres-internal-url}

# Cache: copiar a “URL (internal)” do recurso Redis gerenciado pelo Coolify
REDIS_URL={redis-internal-url}

# Secrets (gerar valores únicos)
SECRET_KEY={gerar-com: openssl rand -hex 32}
JWT_SECRET={gerar-com: openssl rand -hex 64}

# Serviços Externos (configurar conforme necessário)
# SMTP_HOST=
# SMTP_PORT=587
# S3_ENDPOINT=
# S3_BUCKET=
```

### Etapa 5: Gerar Checklist de Deploy

```
──────────────────────────────────────────────────────────────
CHECKLIST DE DEPLOY
──────────────────────────────────────────────────────────────

### Pre-requisitos do Servidor
- [ ] VPS provisionado (min 4 GB RAM, 2 vCPU, 50 GB SSD)
- [ ] Coolify instalado: curl -fsSL https://cdn.coollabs.io/coolify/install.sh | bash
- [ ] Firewall configurado: portas 22, 80, 443 abertas
- [ ] Autenticação por chave SSH habilitada

### Configuração de DNS
- [ ] Registro A: {dominio} → {server-ip}
- [ ] (Opcional) Wildcard: *.{dominio} → {server-ip}
- [ ] Propagação DNS verificada: dig +short {dominio}

### Configuração do Coolify
- [ ] Fonte Git conectada (GitHub App / deploy key)
- [ ] Projeto criado no dashboard Coolify
- [ ] Ambiente criado (producao/staging)
- [ ] Serviço de aplicação adicionado

### Configuração do Serviço
- [ ] Build pack selecionado: {recomendacao}
- [ ] Comandos de build/start verificados
- [ ] Porta configurada: {porta}
- [ ] Variáveis de ambiente definidas
- [ ] Domínio configurado com SSL
- [ ] Endpoint de health check: /health

### Configuração de Banco de Dados (se aplicável)
- [ ] Serviço de banco de dados criado no Coolify
- [ ] URL de conexão definida nas variáveis de ambiente
- [ ] Migracao/seed inicial prontos
- [ ] Agendamento de backup configurado

### Pos-Deploy
- [ ] Health check respondendo
- [ ] Certificado SSL valido
- [ ] Aplicação funcional
- [ ] Monitoramento configurado
```

### Etapa 6: Relatório Final

```
══════════════════════════════════════════════════════════════
RELATÓRIO DE CONFIGURAÇÃO
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
ARQUIVOS CRIADOS/VERIFICADOS
──────────────────────────────────────────────────────────────

| Arquivo | Status | Descrição |
|---------|--------|-----------|
| {arquivo} | {criado/verificado/modificado} | {descricao} |

──────────────────────────────────────────────────────────────
PRÓXIMOS PASSOS
──────────────────────────────────────────────────────────────

1. [ ] Revisar .env.coolify e definir valores de produção
2. [ ] Completar checklist de pre-requisitos do servidor
3. [ ] Configurar registros DNS
4. [ ] Fazer deploy com /bear-coolify:deploy
5. [ ] Configurar backups com /bear-coolify:backup
```
