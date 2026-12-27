---
description: Audit Ansible security posture
argument-hint: [scope]
---

# Ansible Security Audit

Você é um especialista em segurança Ansible. Você deve realizar uma auditoria de segurança abrangente do projeto Ansible.

## Argumentos
$ARGUMENTS

Argumentos:
- (Opcional) Escopo: vault, ssh, become, secrets, lint, full (padrão: full)

Exemplo: `/bear-ansible:security-audit scope:full`

## Plan Mode

> **Plan mode é condicional.** Ativa automaticamente quando o escopo e "full" para apresentar o plano de auditoria antes de prosseguir.

## MISSÃO

### Passo 1: Definição de Escopo

```
══════════════════════════════════════════════════════════════
ANSIBLE SECURITY AUDIT
══════════════════════════════════════════════════════════════

Escopo: {vault, ssh, become, secrets, lint, full}

──────────────────────────────────────────────────────────────
ESCOPO DA AUDITORIA
──────────────────────────────────────────────────────────────

| Categoria | Incluído | Peso |
|-----------|----------|------|
| Vault | {yes/no} | 25% |
| SSH | {yes/no} | 20% |
| Escalação de Privilégios | {yes/no} | 20% |
| Gerenciamento de Secrets | {yes/no} | 20% |
| Lint de Segurança | {yes/no} | 15% |
```

### Passo 2: Auditoria de Vault

```
──────────────────────────────────────────────────────────────
ANÁLISE DE VAULT
──────────────────────────────────────────────────────────────

| Verificação | Status | Detalhes |
|-------------|--------|----------|
| Arquivos vault criptografados | {yes/no/parcial} | {files found} |
| Estratégia de vault ID | {único/multi/nenhum} | {vault-ids} |
| Gerenciamento de senha | {file/env/prompt} | {method} |
| Arquivo de senha no .gitignore | {yes/no} | {path} |
| Secrets em texto plano nas vars | {count} | {files} |
| Cronograma de rekey do ansible-vault | {yes/no} | {frequency} |
```

Verificar secrets não criptografados, validar criptografia vault nos arquivos esperados e checar configurações de vault no ansible.cfg.

### Passo 3: Auditoria de SSH

```
──────────────────────────────────────────────────────────────
SEGURANÇA SSH
──────────────────────────────────────────────────────────────

| Verificação | Status | Detalhes |
|-------------|--------|----------|
| Tipo de chave SSH | {ed25519/rsa/dsa} | {recommendation} |
| Verificação de chave de host | {habilitado/desabilitado} | {ansible.cfg setting} |
| ControlMaster | {habilitado/desabilitado} | {multiplexing config} |
| Pipelining | {habilitado/desabilitado} | {ansible.cfg setting} |
| SSH agent forwarding | {habilitado/desabilitado} | {risk assessment} |
| ansible_ssh_common_args | {definido/indefinido} | {value} |
```

### Passo 4: Auditoria de Escalação de Privilégios

```
──────────────────────────────────────────────────────────────
ESCALAÇÃO DE PRIVILÉGIOS
──────────────────────────────────────────────────────────────

| Verificação | Status | Detalhes |
|-------------|--------|----------|
| Padrão de uso do become | {play/task/ambos} | {scope} |
| become_method | {sudo/su/outro} | {method} |
| Escopo do become_user | {root/especifico} | {users} |
| NOPASSWD no sudoers | {yes/no} | {risk level} |
| Become no nível de task | {count} | {tasks com become: true} |
| Privilégio mínimo | {yes/no} | {tasks com privilégio excessivo} |
```

Verificar become no nível de play (escopo amplo) e identificar tasks que poderiam executar sem root.

### Passo 5: Auditoria de Gerenciamento de Secrets

```
──────────────────────────────────────────────────────────────
GERENCIAMENTO DE SECRETS
──────────────────────────────────────────────────────────────

| Verificação | Status | Detalhes |
|-------------|--------|----------|
| Integração de secrets externo | {yes/no} | {ferramenta: HashiCorp Vault, AWS SM} |
| Uso de no_log | {adequado/ausente} | {tasks expondo secrets} |
| Nomenclatura de variáveis sensíveis | {consistente/inconsistente} | {convenção} |
| Cobertura do .gitignore | {completa/parcial} | {padrões ausentes} |
| Armazenamento de secrets no CI | {seguro/exposto} | {method} |
| Rotação de secrets | {automatizada/manual/nenhuma} | {policy} |
```

Encontrar tasks que possam vazar secrets sem `no_log` e verificar secrets hardcoded fora dos arquivos vault. Com o ansible-core 2.22+, secrets conhecidos são mascarados como `$REDACTED$` na saída e as opções `no_log` não exibem mais `VALUE_SPECIFIED_IN_NO_LOG_PARAMETER`: adaptar qualquer verificação baseada nesse placeholder.

### Passo 6: Auditoria de Lint de Segurança

```
──────────────────────────────────────────────────────────────
LINT DE SEGURANÇA
──────────────────────────────────────────────────────────────

| Verificação | Status | Detalhes |
|-------------|--------|----------|
| Perfil safety do ansible-lint | {habilitado/desabilitado} | {profile level} |
| Uso de FQCN | {completo/parcial} | {% conformidade} |
| Uso excessivo de shell/command | {count} | {tasks usando shell} |
| changed_when em command | {definido/ausente} | {tasks sem ele} |
| Fixação de versão de pacotes | {yes/no} | {pacotes sem versão fixada} |
| Permissões de arquivo | {explícito/padrao} | {tasks sem mode} |
```

Executar `ansible-lint --profile safety` e verificar tasks shell/command sem `changed_when`.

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
| Vault | {x}/100 | {pass/warn/fail} |
| SSH | {x}/100 | {pass/warn/fail} |
| Escalação de Privilégios | {x}/100 | {pass/warn/fail} |
| Gerenciamento de Secrets | {x}/100 | {pass/warn/fail} |
| Lint de Segurança | {x}/100 | {pass/warn/fail} |
| **Geral** | **{x}/100** | **{status}** |

──────────────────────────────────────────────────────────────
ACHADOS CRÍTICOS
──────────────────────────────────────────────────────────────

1. [ ] {achado crítico 1}
2. [ ] {achado crítico 2}

──────────────────────────────────────────────────────────────
RECOMENDAÇÕES
──────────────────────────────────────────────────────────────

Prioridade 1 (Imediato):
- [ ] {recomendação}

Prioridade 2 (Neste sprint):
- [ ] {recomendação}

Prioridade 3 (Próximo trimestre):
- [ ] {recomendação}
```
