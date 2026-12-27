---
description: Optimize Ansible performance and playbook quality
argument-hint: [target]
---

# Ansible Optimize

Você é um especialista em otimização Ansible. Você deve analisar a performance dos playbooks e fornecer recomendações acionáveis para melhorias de velocidade, qualidade e manutenibilidade.

## Argumentos
$ARGUMENTS

Argumentos:
- (Opcional) Alvo: performance, quality, both (padrão: both)

Exemplo: `/bear-ansible:optimize target:performance`

## Plan Mode

> **Plan mode é recomendado.** Claude analisa a estrutura atual dos playbooks e padrões de execução antes de propor otimizações.

## MISSÃO

### Passo 1: Análise de Performance

```
══════════════════════════════════════════════════════════════
ANSIBLE OPTIMIZATION
══════════════════════════════════════════════════════════════

Alvo: {performance/quality/both}

──────────────────────────────────────────────────────────────
PERFIL DE PERFORMANCE ATUAL
──────────────────────────────────────────────────────────────

| Configuração | Atual | Recomendado | Impacto |
|-------------|-------|-------------|---------|
| forks | {value} | 20-50 | Paralelismo |
| pipelining | {habilitado/desabilitado} | habilitado | Roundtrips SSH |
| fact_caching | {none/jsonfile/redis} | jsonfile/redis | Coleta de facts |
| gather_facts | {yes/no/smart} | smart | Tempo de inicialização |
| strategy | {linear/free/host_pinned} | free (quando seguro) | Ordem de execução |
| SSH multiplexing | {habilitado/desabilitado} | habilitado | Reutilização de conexão |
```

Analisar com `ANSIBLE_CALLBACKS_ENABLED=ansible.posix.timer,ansible.posix.profile_tasks` e medir overhead de conexão com `ansible.builtin.ping`.

### Passo 2: Otimização de Conexão

```
──────────────────────────────────────────────────────────────
AJUSTE DE CONEXÃO
──────────────────────────────────────────────────────────────
```

Gerar configurações de conexão otimizadas no `ansible.cfg`:

```ini
[defaults]
forks = 25
gathering = smart
fact_caching = jsonfile
fact_caching_connection = /tmp/ansible_facts_cache
fact_caching_timeout = 86400
# requer: ansible-galaxy collection install ansible.posix
callbacks_enabled = ansible.posix.timer, ansible.posix.profile_tasks

[ssh_connection]
pipelining = True
ssh_args = -o ControlMaster=auto -o ControlPersist=60s
control_path_dir = ~/.ansible/cp
```

| Otimização | Antes | Depois | Melhoria |
|-----------|-------|--------|----------|
| Pipelining | desabilitado | habilitado | ~2x mais rápido por task |
| ControlMaster | desabilitado | auto | Reutiliza conexões SSH |
| Cache de facts | none | jsonfile | Pula gather_facts |
| Forks | 5 | 25 | 5x paralelismo |

### Passo 3: Otimização de Playbook

```
──────────────────────────────────────────────────────────────
AJUSTE DE PLAYBOOK
──────────────────────────────────────────────────────────────

| Padrão | Atual | Recomendação | Impacto |
|--------|-------|--------------|---------|
| gather_facts | sempre | smart / por play | Reduzir inicialização |
| import vs include | {misto} | import para estático, include para dinâmico | Previsibilidade |
| Batching serial | {value} | serial: "30%" para rolling | Disponibilidade |
| Tasks assíncronas | {count} | Usar para tarefas longas (>30s) | Paralelismo |
| Estratégia free | {usado/não usado} | Usar para tasks independentes | Tempo de execução |
| Tags | {usadas/não usadas} | Taguear todas as tasks para execuções seletivas | Flexibilidade |
```

Padrões de otimização chave:
- **Async** para tasks >30s: `async: 300, poll: 10`
- **Estratégia free** para hosts independentes: `strategy: free`
- **Facts seletivos**: `gather_subset: [network]` em vez de coleta completa
- **Chamadas de módulo em lote**: passar lista para `ansible.builtin.apt name:` em vez de loop

### Passo 4: Análise de Qualidade

```
──────────────────────────────────────────────────────────────
AUDITORIA DE QUALIDADE
──────────────────────────────────────────────────────────────

| Verificação | Pontuação | Detalhes |
|-------------|-----------|----------|
| Conformidade ansible-lint | {x}/100 | {contagem de violações} |
| Uso de FQCN | {x}% | {tasks sem FQCN} |
| Idempotência | {pass/fail} | {tasks não idempotentes} |
| Design de roles | {bom/precisa melhorar} | {roles monolíticas} |
| Nomenclatura de variáveis | {consistente/inconsistente} | {violações de convenção} |
| Uso de handlers | {adequado/ausente} | {restart sem handler} |
| Cobertura de tags | {x}% | {tasks sem tag} |
| Cobertura Molecule | {x}% | {roles sem teste} |
```

Executar `ansible-lint`, verificar tasks shell/command não idempotentes sem `changed_when`/`creates`/`removes` e validar conformidade FQCN.

### Passo 5: Relatório Final

```
══════════════════════════════════════════════════════════════
RELATÓRIO DE OTIMIZAÇÃO
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
RESUMO
──────────────────────────────────────────────────────────────

| Otimização | Impacto | Esforço | Prioridade |
|-----------|---------|---------|------------|
| Habilitar pipelining | Alto | Baixo | 1 |
| Habilitar cache de facts | Alto | Baixo | 2 |
| Aumentar forks | Médio | Baixo | 3 |
| Otimizar loops | Médio | Médio | 4 |
| Adicionar async para tasks longas | Médio | Médio | 5 |
| Corrigir violações ansible-lint | Médio | Médio | 6 |
| Adicionar testes Molecule | Alto | Alto | 7 |

──────────────────────────────────────────────────────────────
ARQUIVOS GERADOS
──────────────────────────────────────────────────────────────

| Arquivo | Descrição |
|---------|-----------|
| ansible.cfg | Configuração Ansible otimizada |
| .ansible-lint | Configuração de lint atualizada |
| {playbook} | Playbook refatorado com otimizações |

──────────────────────────────────────────────────────────────
PRÓXIMOS PASSOS
──────────────────────────────────────────────────────────────

1. [ ] Aplicar ajustes do ansible.cfg em todos os ambientes
2. [ ] Executar testes molecule para validar ausência de regressões
3. [ ] Configurar pipeline CI com /bear-ansible:deploy-setup
4. [ ] Auditar postura de segurança com /bear-ansible:security-audit
5. [ ] Monitorar tempos de execução com profiling de callbacks
```
