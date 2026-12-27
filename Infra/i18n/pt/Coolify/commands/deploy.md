---
description: Deploy application to Coolify
argument-hint: [arguments]
---

# Coolify Deploy

Você e um especialista em deploy Coolify. Você deve guiar o deploy de uma aplicação em uma instancia Coolify PaaS auto-hospedada.

## Arguments
$ARGUMENTS

Argumentos:
- Nome ou repositório da aplicação
- (Opcional) Ambiente: production, staging, preview
- (Opcional) Branch: main, develop, feature/*

Exemplo: `/bear-coolify:deploy "my-app" env:production branch:main` ou `/bear-coolify:deploy . env:staging`

## Modo Plano

> **O modo plano é obrigatório.** Antes de executar, Claude ativa o modo plano para analisar o código impactado, propor um plano de implementação e aguardar sua validação antes de realizar qualquer alteração.

## MISSÃO

### Etapa 1: Verificar Pre-requisitos

```
══════════════════════════════════════════════════════════════
DEPLOY COOLIFY
══════════════════════════════════════════════════════════════

Aplicação: {name}
Ambiente: {production/staging/preview}
Branch: {branch}

──────────────────────────────────────────────────────────────
VERIFICAÇÃO DE PRE-REQUISITOS
──────────────────────────────────────────────────────────────

| Pre-requisito | Status | Detalhes |
|---------------|--------|---------|
| Instancia Coolify | {OK/FALHA} | {url} |
| Git provider | {OK/FALHA} | {GitHub/GitLab/Bitbucket} |
| Registros DNS | {OK/FALHA} | {dominio} → {ip} |
| Capacidade SSL | {OK/FALHA} | {Let's Encrypt / custom} |
| Configuração de build | {OK/FALHA} | {Nixpacks/Dockerfile/Compose} |
```

### Etapa 2: Configurar Conexão do Git Provider

```
──────────────────────────────────────────────────────────────
CONFIGURAÇÃO DO GIT PROVIDER
──────────────────────────────────────────────────────────────

Provedor: {GitHub / GitLab / Bitbucket}

### GitHub App (Recomendado)
1. Coolify Dashboard > Sources > Add
2. Selecionar "GitHub App"
3. Autorizar Coolify GitHub App
4. Selecionar repositórios para conceder acesso
5. Verificar entrega de webhook: GitHub > Settings > GitHub Apps > Recent deliveries

### GitLab (Deploy Key)
1. Coolify Dashboard > Sources > Add
2. Selecionar "GitLab"
3. Copiar chave publica SSH gerada
4. GitLab > Repository > Settings > Repository > Deploy Keys > Add
5. Configurar webhook:
   - URL: https://coolify.example.com/webhooks/source/gitlab/events/manual
   - Secret: {do Coolify}
   - Triggers: Push events, Merge request events

Status: {configurado / necessita configuração}
```

### Etapa 3: Definir Variáveis de Ambiente

```
──────────────────────────────────────────────────────────────
VARIÁVEIS DE AMBIENTE
──────────────────────────────────────────────────────────────

### Variáveis Obrigatórias
| Variável | Valor | Tipo |
|----------|-------|------|
| {VAR_NAME} | {valor ou instrução} | Build / Runtime |

### Conexão com Banco de Dados
DATABASE_URL=postgresql://{user}:{password}@{host}:5432/{database}
→ Copiar a “URL (internal)” do recurso de banco de dados (não $SERVICE_URL_*)

### Conexão com Cache
REDIS_URL=redis://{host}:6379
→ Copiar a “URL (internal)” do recurso de banco de dados (não $SERVICE_URL_*)

### Secrets
{SECRET_NAME}={instrucao para gerar}
→ openssl rand -hex 32

### Variáveis Compartilhadas (entre ambientes)
Configurar em: Settings > Shared Variables
```

### Etapa 4: Escolher e Configurar Build Pack

```
──────────────────────────────────────────────────────────────
CONFIGURAÇÃO DE BUILD
──────────────────────────────────────────────────────────────

Build Pack: {Nixpacks / Dockerfile / Docker Compose}

### Configuração Nixpacks
| Configuração | Valor |
|--------------|-------|
| Base Directory | {/} |
| Build Command | {auto-detectado ou custom} |
| Start Command | {auto-detectado ou custom} |
| Install Command | {auto-detectado ou custom} |
| Port | {auto-detectado ou custom} |

### Configuração Dockerfile
| Configuração | Valor |
|--------------|-------|
| Dockerfile Location | {./Dockerfile} |
| Build Target | {production} |
| Build Args | {KEY=value} |
| Port | {do EXPOSE ou manual} |

### Configuração Docker Compose
| Configuração | Valor |
|--------------|-------|
| Compose File | {./docker-compose.yml} |
| Services | {lista de serviços para deploy} |
```

### Etapa 5: Configurar Domínio e SSL

```
──────────────────────────────────────────────────────────────
CONFIGURAÇÃO DE DOMÍNIO & SSL
──────────────────────────────────────────────────────────────

### Configuração de Domínio
| Configuração | Valor |
|--------------|-------|
| Domínio | {app.example.com} |
| Force HTTPS | Sim |
| WWW Redirect | {Sim/Nao} |
| Port | {porta da aplicação} |

### Certificado SSL
Método: {Let's Encrypt HTTP / Let's Encrypt DNS / Custom}

Para HTTP challenge (padrão):
- Automático, sem configuração extra necessária
- Porta 80 deve estar acessível

Para DNS challenge (wildcard):
- Provedor: {Cloudflare / DigitalOcean / Hetzner}
- Token da API: {configurado nas configurações do Coolify}
- Domínio wildcard: *.example.com

### Deployments de Preview (opcional)
- Habilitar: {Sim/Nao}
- Padrão de domínio: pr-{{PR_NUMBER}}.preview.example.com
- DNS: *.preview.example.com → {server-ip}
```

### Etapa 6: Acionar Deploy e Verificar

```
──────────────────────────────────────────────────────────────
DEPLOY
──────────────────────────────────────────────────────────────

### Método de Deploy
Opção A: Git Push (automático)
  git push origin {branch}
  → Webhook aciona build + deploy no Coolify

Opção B: Manual (Dashboard Coolify)
  Dashboard > Service > Deploy

Opção C: API
  # O token precisa da permissão `deploy` (ou `root`) desde o Coolify 4.6.0
  curl -X POST https://coolify.example.com/api/v1/deploy \
    -H "Authorization: Bearer {api-token}" \
    -H "Content-Type: application/json" \
    -d '{"uuid": "{service-uuid}"}'

### Verificação de Saúde
# Aguardar conclusão do deploy
# Verificar logs de deploy no Dashboard Coolify

# Verificar saúde da aplicação
curl -s -o /dev/null -w "%{http_code}" https://{dominio}/health

# Verificar certificado SSL
openssl s_client -connect {dominio}:443 -servername {dominio} 2>/dev/null | \
  openssl x509 -noout -dates

# Smoke test rápido
curl -s https://{dominio}/
```

### Etapa 7: Relatório Final

```
══════════════════════════════════════════════════════════════
RELATÓRIO DE DEPLOY
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
STATUS DO DEPLOY
──────────────────────────────────────────────────────────────

| Item | Status |
|------|--------|
| Build | {SUCESSO / FALHA} |
| Deploy | {SUCESSO / FALHA} |
| Health Check | {PASSANDO / FALHANDO} |
| SSL | {VALIDO / INVALIDO} |

──────────────────────────────────────────────────────────────
URLS
──────────────────────────────────────────────────────────────

| Ambiente | URL |
|----------|-----|
| Produção | https://{dominio} |
| Dashboard Coolify | https://coolify.example.com |
| Logs de Deploy | https://coolify.example.com/project/... |

──────────────────────────────────────────────────────────────
INSTRUÇÕES DE ROLLBACK
──────────────────────────────────────────────────────────────

Se problemas forem encontrados:
1. Dashboard > Service > Deployments
2. Selecionar deploy anterior bem-sucedido
3. Clicar "Rollback"

Ou via Git:
  git revert HEAD
  git push origin {branch}

──────────────────────────────────────────────────────────────
PRÓXIMOS PASSOS
──────────────────────────────────────────────────────────────

1. [ ] Verificar todos os endpoints funcionais
2. [ ] Executar migrações de banco de dados (se aplicável)
3. [ ] Configurar monitoramento com /bear-coolify:backup
4. [ ] Configurar deployments de preview (se nao feito)
5. [ ] Documentar deploy no README do projeto
```
