---
description: Audit FrankenPHP security posture
argument-hint: [scope]
---

# Auditoria de Segurança FrankenPHP

Você e um especialista em segurança FrankenPHP. Você deve realizar uma auditoria de segurança abrangente do deployment FrankenPHP.

## Argumentos
$ARGUMENTS

Argumentos:
- (Opcional) Escopo: tls, headers, caddyfile, container, php, admin, full (padrão: full)

Exemplo: `/bear-frankenphp:security-audit scope:full`

## Plan Mode

> **Plan mode e condicional.** Ativa automaticamente quando o escopo e "full" para apresentar o plano de auditoria antes de prosseguir.

## MISSÃO

### Passo 1: Definição do Escopo

```
══════════════════════════════════════════════════════════════
AUDITORIA DE SEGURANÇA FRANKENPHP
══════════════════════════════════════════════════════════════

Escopo: {tls, headers, caddyfile, container, php, admin, full}

──────────────────────────────────────────────────────────────
ESCOPO DA AUDITORIA
──────────────────────────────────────────────────────────────

| Categoria | Incluída | Peso |
|-----------|----------|------|
| Configuração TLS | {sim/nao} | 25% |
| Headers de Segurança | {sim/nao} | 20% |
| Hardening do Caddyfile | {sim/nao} | 20% |
| Segurança de Container | {sim/nao} | 15% |
| Hardening PHP | {sim/nao} | 10% |
| Admin API | {sim/nao} | 10% |
```

### Passo 2: Auditoria TLS

```
──────────────────────────────────────────────────────────────
CONFIGURAÇÃO TLS
──────────────────────────────────────────────────────────────

| Verificação | Status | Detalhes |
|-------------|--------|---------|
| Auto-HTTPS habilitado | {sim/nao/proxy} | {configuracao} |
| Versão do protocolo TLS | {1.3/1.2} | {recomendacao} |
| Header HSTS | {definido/ausente} | {max-age, preload} |
| Validade do certificado | {valido/expirando/expirado} | {dias restantes} |
| HTTP/3 habilitado | {sim/nao} | {status UDP 443} |
| Suporte ECH | {sim/nao} | {funcionalidade v1.6+} |
| Suporte PQC | {sim/nao} | {funcionalidade v1.6+} |
| HTTP/3 0-RTT | {desativado/tratado} | {425 em `Early-Data: 1`} |
```

### Passo 3: Auditoria de Headers de Segurança

```
──────────────────────────────────────────────────────────────
HEADERS DE SEGURANÇA
──────────────────────────────────────────────────────────────

| Header | Status | Valor |
|--------|--------|-------|
| Strict-Transport-Security | {definido/ausente} | {valor} |
| X-Content-Type-Options | {definido/ausente} | {valor} |
| X-Frame-Options | {definido/ausente} | {valor} |
| Content-Security-Policy | {definido/ausente} | {valor} |
| Referrer-Policy | {definido/ausente} | {valor} |
| Permissions-Policy | {definido/ausente} | {valor} |
| Header Server removido | {sim/nao} | {valor} |
```

### Passo 4: Auditoria do Caddyfile

```
──────────────────────────────────────────────────────────────
HARDENING DO CADDYFILE
──────────────────────────────────────────────────────────────

| Verificação | Status | Detalhes |
|-------------|--------|---------|
| Rate limiting configurado | {sim/nao} | {limites} |
| Filtragem de IP (se necessário) | {sim/nao} | {regras} |
| Endpoints de debug desabilitados | {sim/nao} | {caminhos} |
| Paginas de erro customizadas | {sim/nao} | {sem vazamento de info} |
| Secrets via env vars | {sim/nao} | {nao hardcoded} |
| Mercure `anonymous` / `cors_origins` | {sim/não} | {apenas atualizações públicas, sem `*`} |
| Raiz de documentos fora de FAT | {sim/não} | {ou caminhos `.php.` rejeitados} |
```

### Passo 5: Auditoria de Container

```
──────────────────────────────────────────────────────────────
SEGURANÇA DE CONTAINER
──────────────────────────────────────────────────────────────

| Verificação | Status | Detalhes |
|-------------|--------|---------|
| Usuário nao-root | {sim/nao} | {usuario} |
| Capabilities mínimas | {sim/nao} | {capabilities} |
| Filesystem read-only | {sim/nao} | {caminhos graváveis} |
| Sem secrets nas camadas | {sim/nao} | {avaliacao} |
| Scan de vulnerabilidades da imagem | {pass/fail} | {contagem CVE} |
```

### Passo 6: Auditoria PHP

```
──────────────────────────────────────────────────────────────
SEGURANÇA PHP
──────────────────────────────────────────────────────────────

| Verificação | Status | Detalhes |
|-------------|--------|---------|
| disable_functions | {definido/vazio} | {funcoes} |
| open_basedir | {definido/vazio} | {caminhos} |
| expose_php | {off/on} | {recomendacao} |
| Cookies de sessão seguros | {sim/nao} | {httpOnly, secure, sameSite} |
| allow_url_include | {off/on} | {recomendacao} |
```

### Passo 7: Relatório Final

```
══════════════════════════════════════════════════════════════
RELATÓRIO DE AUDITORIA DE SEGURANÇA
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
PONTUAÇÃO
──────────────────────────────────────────────────────────────

| Categoria | Pontuação | Status |
|-----------|-----------|--------|
| Configuração TLS | {x}/100 | {pass/warn/fail} |
| Headers de Segurança | {x}/100 | {pass/warn/fail} |
| Hardening do Caddyfile | {x}/100 | {pass/warn/fail} |
| Segurança de Container | {x}/100 | {pass/warn/fail} |
| Hardening PHP | {x}/100 | {pass/warn/fail} |
| Admin API | {x}/100 | {pass/warn/fail} |
| **Geral** | **{x}/100** | **{status}** |

──────────────────────────────────────────────────────────────
DESCOBERTAS CRÍTICAS
──────────────────────────────────────────────────────────────

1. [ ] {descoberta crítica 1}
2. [ ] {descoberta crítica 2}

──────────────────────────────────────────────────────────────
RECOMENDAÇÕES
──────────────────────────────────────────────────────────────

Prioridade 1 (Imediata):
- [ ] {recomendacao}

Prioridade 2 (Este sprint):
- [ ] {recomendacao}

Prioridade 3 (Próximo trimestre):
- [ ] {recomendacao}
```
