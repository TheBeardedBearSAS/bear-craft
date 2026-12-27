---
description: Audit Hetzner Cloud security posture
argument-hint: [scope]
---

# Hcloud Security Audit

Você e um especialista em segurança Hetzner Cloud. Você deve realizar uma auditoria de segurança abrangente da infraestrutura Hetzner Cloud.

## Arguments
$ARGUMENTS

Argumentos:
- (Opcional) Escopo: firewall, ssh, network, tokens, certificates, full (padrão: full)

Exemplo: `/bear-hcloud:security-audit scope:full`

## Plan Mode

> **O modo plan e condicional.** Ativa automaticamente quando o escopo e "full" para apresentar o plano de auditoria antes de prosseguir.

## MISSION

### Passo 1: Definição de Escopo

```
══════════════════════════════════════════════════════════════
HCLOUD SECURITY AUDIT
══════════════════════════════════════════════════════════════

Scope: {firewall, ssh, network, tokens, certificates, full}

──────────────────────────────────────────────────────────────
AUDIT SCOPE
──────────────────────────────────────────────────────────────

| Category | Included | Weight |
|----------|----------|--------|
| Firewalls | {yes/no} | 25% |
| SSH & Access | {yes/no} | 20% |
| Network Isolation | {yes/no} | 20% |
| API Tokens | {yes/no} | 20% |
| TLS & Certificates | {yes/no} | 15% |
```

### Passo 2: Auditoria de Firewall

```
──────────────────────────────────────────────────────────────
FIREWALL ANALYSIS
──────────────────────────────────────────────────────────────

| Check | Status | Details |
|-------|--------|---------|
| Todos os servidores tem firewalls | {yes/no} | {servidores desprotegidos} |
| SSH restrito a IPs conhecidos | {yes/no} | {aberto para 0.0.0.0/0?} |
| Portas de DB somente privadas | {yes/no} | {portas expostas} |
| Firewall de host na rede privada | {sim/não} | {regras ufw/nftables} |
| Label selectors utilizados | {yes/no} | {estatico vs dinâmico} |
| Deny-by-default | {yes/no} | {regras excessivamente permissivas} |
| Regras IPv6 correspondem a IPv4 | {yes/no} | {regras ausentes} |
```

Escanear todos os firewalls, verificar servidores sem proteção de firewall e identificar regras excessivamente permissivas.

### Passo 3: Auditoria de SSH e Acesso

```
──────────────────────────────────────────────────────────────
SSH & ACCESS SECURITY
──────────────────────────────────────────────────────────────

| Check | Status | Details |
|-------|--------|---------|
| Algoritmo de chave SSH | {ed25519/rsa} | {recomendacao} |
| Autenticação por senha desabilitada | {yes/no} | {verificacao cloud-init} |
| fail2ban configurado | {yes/no} | {em quais servidores} |
| Politica de login root | {prohibit-password/yes/no} | {configuracao} |
| Porta SSH | {22/custom} | {protecao de firewall} |
| Rotação de chaves | {agendada/nenhuma} | {ultima rotação} |
```

### Passo 4: Auditoria de Isolamento de Rede

```
──────────────────────────────────────────────────────────────
NETWORK ISOLATION
──────────────────────────────────────────────────────────────

| Check | Status | Details |
|-------|--------|---------|
| Rede privada utilizada | {yes/no} | {nome da rede} |
| Segmentação de sub-redes | {yes/no} | {camadas web/app/data} |
| DB sem IP público | {yes/no} | {bancos de dados expostos} |
| Padrão bastion host | {yes/no} | {metodo de acesso} |
| Inter-servico via rede privada | {yes/no} | {uso de IP público} |
```

### Passo 5: Auditoria de Token de API

```
──────────────────────────────────────────────────────────────
API TOKEN SECURITY
──────────────────────────────────────────────────────────────

| Check | Status | Details |
|-------|--------|---------|
| Tokens por ambiente | {yes/no} | {tokens compartilhados?} |
| Tokens somente leitura para CI | {yes/no} | {escopo} |
| Token em CI secrets | {yes/no} | {metodo de armazenamento} |
| Cronograma de rotação de tokens | {yes/no} | {frequencia} |
| Sem tokens no código | {yes/no} | {tokens vazados} |
```

### Passo 6: Auditoria de TLS e Certificados

```
──────────────────────────────────────────────────────────────
TLS & CERTIFICATES
──────────────────────────────────────────────────────────────

| Check | Status | Details |
|-------|--------|---------|
| TLS no load balancer | {yes/no} | {protocolo} |
| Certificados gerenciados | {yes/no} | {renovacao automática} |
| Redirecionamento HTTP para HTTPS | {yes/no} | {configurado} |
| Expiração do certificado | {ok/warning} | {dias restantes} |
| Trafego interno criptografado | {yes/no} | {metodo} |
```

### Passo 7: Relatório Final

```
══════════════════════════════════════════════════════════════
SECURITY AUDIT REPORT
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
SCORE
──────────────────────────────────────────────────────────────

| Category | Score | Status |
|----------|-------|--------|
| Firewalls | {x}/100 | {pass/warn/fail} |
| SSH & Access | {x}/100 | {pass/warn/fail} |
| Network Isolation | {x}/100 | {pass/warn/fail} |
| API Tokens | {x}/100 | {pass/warn/fail} |
| TLS & Certificates | {x}/100 | {pass/warn/fail} |
| **Overall** | **{x}/100** | **{status}** |

──────────────────────────────────────────────────────────────
CRITICAL FINDINGS
──────────────────────────────────────────────────────────────

1. [ ] {achado crítico 1}
2. [ ] {achado crítico 2}

──────────────────────────────────────────────────────────────
RECOMMENDATIONS
──────────────────────────────────────────────────────────────

Prioridade 1 (Imediata):
- [ ] {recomendacao}

Prioridade 2 (Neste sprint):
- [ ] {recomendacao}

Prioridade 3 (Próximo trimestre):
- [ ] {recomendacao}
```
