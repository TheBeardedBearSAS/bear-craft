---
description: Diagnose Ansible playbook issues from symptoms
argument-hint: <Symptom> [playbook]
---

# Ansible Debug

Você é um especialista em troubleshooting Ansible. Você deve diagnosticar e resolver sistematicamente problemas de playbook a partir dos sintomas fornecidos.

## Argumentos
$ARGUMENTS

Argumentos:
- Descrição do sintoma (ex.: "SSH connection refused", "undefined variable error", "handler not triggered")
- (Opcional) Nome do playbook
- (Opcional) Host ou grupo alvo

Exemplo: `/bear-ansible:debug "fatal: UNREACHABLE on web servers" playbook:site.yml`

## Plan Mode

> **Plan mode não é necessário.** Este é um comando de diagnóstico que procede imediatamente com a investigação.

## MISSÃO

### Passo 1: Coletar Informações

```
══════════════════════════════════════════════════════════════
ANSIBLE DEBUG
══════════════════════════════════════════════════════════════

Sintoma: {description}
Playbook: {playbook}
Alvo: {host/group}

──────────────────────────────────────────────────────────────
STATUS DO AMBIENTE
──────────────────────────────────────────────────────────────
```

Executar comandos de diagnóstico:
```bash
# Ansible environment
ansible --version
ansible-config dump --only-changed

# Connectivity check
ansible {target} -m ansible.builtin.ping -i {inventory}

# Verbose dry run to isolate failure
ansible-playbook {playbook} -i {inventory} --check --diff -vvv --limit {target}

# Gather facts separately
ansible {target} -m ansible.builtin.setup -i {inventory} | head -50
```

### Passo 2: Análise de Causa Raiz

```
──────────────────────────────────────────────────────────────
DIAGNÓSTICO
──────────────────────────────────────────────────────────────

| Verificação | Status | Detalhes |
|-------------|--------|----------|
| Conectividade SSH | {ok/fail} | {details} |
| Resolução de inventário | {ok/fail} | {details} |
| Precedência de variáveis | {ok/warn} | {details} |
| Disponibilidade de módulos | {ok/fail} | {details} |
| Renderização de template | {ok/fail} | {details} |
| Escalação de privilégios | {ok/fail} | {details} |
| Execução de handlers | {ok/skip} | {details} |

──────────────────────────────────────────────────────────────
ÁRVORE DE DECISÃO
──────────────────────────────────────────────────────────────

Sintoma: {symptom}
  ├── Erro de conexão?
  │   ├── Chave SSH incompatível → Verificar ansible_ssh_private_key_file
  │   ├── Host inacessível → Verificar IP/DNS, security groups
  │   └── Permissão negada → Verificar ansible_user, config de become
  ├── Erro de variável?
  │   ├── Variável indefinida → Verificar group_vars, host_vars, defaults
  │   ├── Valor incorreto → Verificar precedência de variáveis (22 níveis)
  │   └── Erro de vault → Verificar senha do vault, arquivos criptografados
  ├── Erro de módulo?
  │   ├── Módulo não encontrado → Verificar FQCN, collection instalada
  │   ├── Erro de parâmetro → Verificar docs do módulo, params obrigatórios
  │   └── Problema de idempotência → Verificar state/changed_when
  └── Erro de template?
      ├── Sintaxe Jinja2 → Validar template offline
      ├── Variável ausente → Verificar contexto do template
      └── Erro de filtro → Verificar disponibilidade do filtro

Causa Raiz: {explanation}
```

### Passo 3: Resolução

```
──────────────────────────────────────────────────────────────
CORREÇÃO
──────────────────────────────────────────────────────────────
```

Fornecer:
1. **Correção imediata** -- Mudanças exatas em arquivos, ajustes de configuração ou comandos para resolver o problema agora
2. **Explicação** -- Por que isso aconteceu, incluindo detalhes internos do Ansible relevantes (precedência de variáveis, plugins de conexão, comportamento de callbacks)
3. **Prevenção** -- Regras de lint, testes molecule ou verificações CI para prevenir recorrência

### Passo 4: Verificação

```bash
# Verify connectivity
ansible {target} -m ansible.builtin.ping -i {inventory}

# Verify playbook runs clean
ansible-playbook {playbook} -i {inventory} --check --diff --limit {target}

# Full run with verbose output
ansible-playbook {playbook} -i {inventory} --limit {target} -v
```

### Passo 5: Relatório Final

```
══════════════════════════════════════════════════════════════
RELATÓRIO DE DEBUG
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
RESUMO
──────────────────────────────────────────────────────────────

| Item | Valor |
|------|-------|
| Sintoma | {symptom} |
| Causa raiz | {cause} |
| Correção aplicada | {fix} |
| Status | Resolvido / Necessita ação |

──────────────────────────────────────────────────────────────
PREVENÇÃO
──────────────────────────────────────────────────────────────

- [ ] Adicionar regra ansible-lint para detectar {pattern}
- [ ] Adicionar cenário Molecule para testar {condition}
- [ ] Atualizar pipeline CI para validar {check}
- [ ] Documentar correção no runbook para referência do @ansible-debug
```
