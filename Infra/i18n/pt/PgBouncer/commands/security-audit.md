---
description: Audit PgBouncer security posture
argument-hint: [scope]
---

# Auditoria de Segurança PgBouncer

Você e um especialista em segurança PgBouncer. Você deve realizar uma auditoria de segurança abrangente do deployment PgBouncer.

## Argumentos
$ARGUMENTS

Argumentos:
- (Opcional) Escopo: auth, tls, access, admin, network, full (padrão: full)

Exemplo: `/bear-pgbouncer:security-audit scope:full`

## Plan Mode

> **Plan mode e condicional.** Ativa automaticamente quando o escopo e "full" para apresentar o plano de auditoria antes de prosseguir.

## MISSÃO

### Passo 1: Definição do Escopo

```
══════════════════════════════════════════════════════════════
AUDITORIA DE SEGURANÇA PGBOUNCER
══════════════════════════════════════════════════════════════

Escopo: {auth, tls, access, admin, network, full}

──────────────────────────────────────────────────────────────
ESCOPO DA AUDITORIA
──────────────────────────────────────────────────────────────

| Categoria | Incluída | Peso |
|-----------|----------|------|
| Autenticação | {sim/nao} | 25% |
| Criptografia TLS | {sim/nao} | 25% |
| Controle de Acesso | {sim/nao} | 20% |
| Segurança Admin | {sim/nao} | 15% |
| Segurança de Rede | {sim/nao} | 15% |
```

### Passo 2: Auditoria de Autenticação

```
──────────────────────────────────────────────────────────────
AUTENTICAÇÃO
──────────────────────────────────────────────────────────────

| Verificação | Status | Detalhes |
|-------------|--------|---------|
| auth_type | {scram/md5/trust} | {recomendacao} |
| Permissões auth_file | {0600/outro} | {proprietario} |
| auth_query usado | {sim/nao} | {nome da função} |
| auth_query verifica VALID UNTIL (CVE-2025-2291) | {sim/nao} | {consulta} |
| auth_hba_file | {sim/nao} | {contagem de regras} |
| Forca da senha | {forte/fraca} | {politica} |
| Rotação de credenciais | {agendada/nenhuma} | {frequencia} |
```

### Passo 3: Auditoria TLS

```
──────────────────────────────────────────────────────────────
CRIPTOGRAFIA TLS
──────────────────────────────────────────────────────────────

| Verificação | Status | Detalhes |
|-------------|--------|---------|
| Modo TLS cliente | {require/prefer/disable} | {configuracao} |
| Modo TLS servidor | {verify-full/require/disable} | {configuracao} |
| Versão protocolo TLS | {1.3/1.2/1.1} | {recomendacao} |
| Validade do certificado | {valido/expirando/expirado} | {dias restantes} |
| Permissões do key file | {0600/outro} | {proprietario} |
| Forca do cipher | {HIGH/MEDIUM/LOW} | {lista de ciphers} |
```

### Passo 4: Auditoria de Controle de Acesso

```
──────────────────────────────────────────────────────────────
CONTROLE DE ACESSO
──────────────────────────────────────────────────────────────

| Verificação | Status | Detalhes |
|-------------|--------|---------|
| auth_hba_file configurado | {sim/nao} | {caminho} |
| Restrições por IP | {sim/nao} | {regras} |
| Limites de conexão por usuário | {sim/nao} | {max_user_connections} |
| Limites de conexão por banco | {sim/nao} | {max_db_connections} |
| Acesso wildcard a banco | {restrito/aberto} | {config} |
```

### Passo 5: Auditoria de Segurança Admin

```
──────────────────────────────────────────────────────────────
SEGURANÇA ADMIN
──────────────────────────────────────────────────────────────

| Verificação | Status | Detalhes |
|-------------|--------|---------|
| admin_users restrito | {sim/nao} | {usuarios} |
| stats_users restrito | {sim/nao} | {usuarios} |
| Admin apenas localhost | {sim/nao} | {listen_addr} |
| Forca da senha admin | {forte/fraca} | {avaliacao} |
| Log de conexões habilitado | {sim/nao} | {configuracao} |
```

### Passo 6: Auditoria de Segurança de Rede

```
──────────────────────────────────────────────────────────────
SEGURANÇA DE REDE
──────────────────────────────────────────────────────────────

| Verificação | Status | Detalhes |
|-------------|--------|---------|
| listen_addr restrito | {sim/nao} | {interfaces} |
| Firewall na porta 6432 | {sim/nao} | {regras} |
| Unix socket disponível | {sim/nao} | {permissoes} |
| Processo roda como nao-root | {sim/nao} | {usuario} |
| Permissões do config file | {0600/outro} | {proprietario} |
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
| Autenticação | {x}/100 | {pass/warn/fail} |
| Criptografia TLS | {x}/100 | {pass/warn/fail} |
| Controle de Acesso | {x}/100 | {pass/warn/fail} |
| Segurança Admin | {x}/100 | {pass/warn/fail} |
| Segurança de Rede | {x}/100 | {pass/warn/fail} |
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
