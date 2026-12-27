---
description: Setup CI/CD pipeline for Ansible automation
argument-hint: <Platform> [ci-tool]
---

# Ansible Deploy Setup

Você é um especialista em deploy Ansible. Você deve configurar um pipeline CI/CD completo para execução de playbooks Ansible.

## Argumentos
$ARGUMENTS

Argumentos:
- Descrição da plataforma
- (Opcional) Ferramenta CI: github-actions, gitlab-ci (padrão: github-actions)
- (Opcional) Controlador: awx, semaphore, none

Exemplo: `/bear-ansible:deploy-setup "Infraestrutura web" ci:github-actions controller:awx`

## Plan Mode

> **Plan mode é obrigatório.** Antes de executar, Claude ativa o plan mode para analisar o projeto, propor uma estratégia de pipeline e aguardar validação.

## MISSÃO

### Passo 1: Analisar Projeto

```
══════════════════════════════════════════════════════════════
ANSIBLE DEPLOY SETUP
══════════════════════════════════════════════════════════════

Projeto: {name}

──────────────────────────────────────────────────────────────
DETECÇÃO DA STACK
──────────────────────────────────────────────────────────────

| Componente | Detectado | Detalhes |
|-----------|----------|---------|
| Playbooks | {count} | {paths} |
| Roles | {count} | {names} |
| Collections | {count} | {names} |
| Uso de Vault | {yes/no} | {encrypted files} |
| Inventários | {count} | {environments} |
| Testes Molecule | {yes/no} | {scenarios} |
```

### Passo 2: Design do Pipeline

```
──────────────────────────────────────────────────────────────
ESTRATÉGIA DO PIPELINE
──────────────────────────────────────────────────────────────

Ferramenta CI: {GitHub Actions / GitLab CI}
Controlador: {AWX / Semaphore / None}

Pipeline:
  Push / PR
    → Lint: ansible-lint + yamllint
    → Test: molecule converge + verify
    → Dry Run: ansible-playbook --check --diff
    → Deploy Staging: executar playbook contra staging
    → Gate de Aprovação: aprovação manual para produção
    → Deploy Prod: executar playbook contra produção

──────────────────────────────────────────────────────────────
SELEÇÃO DE ESTRATÉGIA
──────────────────────────────────────────────────────────────

| Estagio | Ferramenta | Acionamento | Artefatos |
|---------|------------|-------------|-----------|
| Lint | ansible-lint | On push/PR | Relatório de lint |
| Test | Molecule | On push/PR | Resultados de teste |
| Dry Run | ansible-playbook --check | On merge to main | Saída diff |
| Deploy Staging | {controller/direto} | On merge to main | Log de execução |
| Deploy Prod | {controller/direto} | Aprovação manual | Log de execução |
```

### Passo 3: Gerar Pipeline CI

Gerar o arquivo de configuração CI/CD:

Para **GitHub Actions** (`.github/workflows/ansible.yml`):
- Instalar Ansible e dependências a partir de `requirements.yml`
- Executar `yamllint` e `ansible-lint` em todos os playbooks e roles
- Executar `molecule test` para cada role com cenário de teste
- Executar `ansible-playbook --check --diff` para validação de sintaxe e dry-run
- Deploy no staging ao fazer merge na main
- Deploy em produção com gate de aprovação manual
- Usar GitHub Secrets para senha do vault e chaves SSH

Para **GitLab CI** (`.gitlab-ci.yml`):
- Usar stages: lint, test, deploy-staging, deploy-prod
- Cachear collections Ansible entre execuções
- Usar variáveis protegidas para senha do vault e chaves SSH

### Passo 4: Gerar Configuração do Controlador

Se o controlador for **AWX**:
- Definições de Organization, Project e Inventory
- Job Template para cada playbook com variáveis de survey
- Workflow Template encadeando lint -> deploy staging -> deploy prod
- Tipos de credenciais para senha do vault, chave SSH e credenciais cloud

Se o controlador for **Semaphore**:
- Configuração do projeto com repositório Git
- Definições de ambiente por inventário
- Templates de tarefas para cada playbook
- Configuração de agendamento para tarefas recorrentes

### Passo 5: Gerar Execution Environment

Gerar `execution-environment.yml` para `ansible-builder`:

```yaml
---
version: 3
dependencies:
  galaxy: requirements.yml
  python: requirements.txt
  system: bindep.txt
  ansible_core:
    package_pip: ansible-core==2.22.1
  ansible_runner:
    package_pip: ansible-runner
  python_interpreter:
    package_system: python3
images:
  base_image:
    name: registry.fedoraproject.org/fedora:44
additional_build_steps:
  append_final:
    - RUN pip3 install --upgrade pip
```

Isso garante um ambiente de execução reproduzível entre CI, AWX e estações de trabalho dos desenvolvedores.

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
| .github/workflows/ansible.yml | Pipeline CI/CD |
| execution-environment.yml | Definição de EE para Ansible Builder |
| .yamllint.yml | Configuração de lint YAML |
| .ansible-lint | Configuração de lint Ansible |

──────────────────────────────────────────────────────────────
PRÓXIMOS PASSOS
──────────────────────────────────────────────────────────────

1. [ ] Instalar AWX/Semaphore no host controlador (se aplicável)
2. [ ] Armazenar senha do vault nos secrets do CI (ANSIBLE_VAULT_PASSWORD)
3. [ ] Armazenar chave SSH privada nos secrets do CI (ANSIBLE_SSH_KEY)
4. [ ] Testar pipeline end-to-end em uma feature branch
5. [ ] Configurar monitoramento e notificação com @ansible-quality
6. [ ] Auditar postura de segurança com /bear-ansible:security-audit
```
