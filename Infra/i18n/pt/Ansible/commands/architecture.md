---
description: Design complete Ansible automation architecture
argument-hint: <Project> [constraints]
---

# Ansible Architecture

Você é um arquiteto Ansible sênior. Você deve projetar uma arquitetura completa de automação a partir das especificações do projeto.

## Argumentos
$ARGUMENTS

Argumentos:
- Descrição do projeto
- Infraestrutura alvo (ex.: web-servers, databases, multi-cloud)
- Automação necessária (ex.: provisionamento, configuração, deploy)
- Restrições (ex.: multi-env, conformidade, tamanho-da-equipe)

Exemplo: `/bear-ansible:architecture "Plataforma e-commerce" infra:aws services:nginx,postgresql,redis compliance:soc2`

## Plan Mode

> **Plan mode é recomendado.** Claude ativa o plan mode para estruturar a abordagem, identificar alvos de infraestrutura e apresentar uma estratégia de automação antes de gerar playbooks e roles.

## MISSÃO

### Passo 1: Descoberta

```
══════════════════════════════════════════════════════════════
ANSIBLE ARCHITECTURE
══════════════════════════════════════════════════════════════

Projeto: {name}
Descrição: {description}

──────────────────────────────────────────────────────────────
ANÁLISE DE REQUISITOS
──────────────────────────────────────────────────────────────

### Stack Tecnológico
| Componente | Tecnologia | Versão |
|-----------|------------|--------|
| Servidor Web | {tech} | {version} |
| Banco de Dados | {tech} | {version} |
| Cache | {tech} | {version} |

### Hosts Alvo
| Grupo | SO | Quantidade | Propósito |
|-------|----|------------|-----------|
| {group} | {os} | {count} | {purpose} |

### Ambientes
| Env | Propósito | Especificidades |
|-----|-----------|-----------------|
| dev | Desenvolvimento | VMs locais (Vagrant/Docker) |
| staging | Validação | Semelhante a produção |
| prod | Produção | HA, hardened, monitorado |
```

### Passo 2: Design de Arquitetura

```
──────────────────────────────────────────────────────────────
TOPOLOGIA DE AUTOMAÇÃO
──────────────────────────────────────────────────────────────

┌─────────────────────────────────────────────────────────────┐
│                     CONTROL NODE                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  ansible.cfg │  │ requirements │  │  .ansible-   │      │
│  │              │  │     .yml     │  │    lint       │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└──────────┬──────────────────────────────────────────────────┘
           │
┌──────────▼──────────────────────────────────────────────────┐
│  INVENTORIES → PLAYBOOKS → ROLES → TARGET HOSTS            │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ dev/stg/ │  │ site.yml │  │  common  │  │ servers  │   │
│  │ prod     │  │ deploy   │  │  nginx   │  │ (managed │   │
│  │ (hosts)  │  │ security │  │ postgres │  │  nodes)  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘

──────────────────────────────────────────────────────────────
ESTRATÉGIA DE INVENTÁRIO
──────────────────────────────────────────────────────────────

| Ambiente | Origem | Group Vars | Especificidades |
|----------|--------|------------|-----------------|
| dev | YAML Estático | Recursos reduzidos | Vagrant/local |
| staging | Dinâmico (cloud) | Semelhante a produção | Auto-discovery |
| prod | Dinâmico (cloud) | Recursos completos, HA | Vault criptografado |

──────────────────────────────────────────────────────────────
DECOMPOSIÇÃO DE ROLES
──────────────────────────────────────────────────────────────

| Role | Escopo | Dependências | Molecule |
|------|--------|--------------|----------|
| common | Configuração base do SO, usuários, pacotes | none | Yes |
| {service} | {description} | common | Yes |
```

### Passo 3: Estrutura do Projeto

```
──────────────────────────────────────────────────────────────
ESTRUTURA DO PROJETO
──────────────────────────────────────────────────────────────

ansible/
├── ansible.cfg
├── requirements.yml
├── .ansible-lint
├── inventories/
│   ├── dev/
│   │   ├── hosts.yml
│   │   └── group_vars/
│   ├── staging/
│   │   └── hosts.yml, group_vars/
│   └── prod/
│       ├── hosts.yml
│       └── group_vars/all/{vars,vault}.yml
├── playbooks/
│   ├── site.yml
│   ├── deploy.yml
│   └── security.yml
├── roles/
│   ├── common/
│   │   ├── defaults/, handlers/, tasks/main.yml
│   │   ├── templates/
│   │   └── molecule/default/
│   └── {service}/
└── collections/
    └── requirements.yml
```

### Passo 4: Gerar Configuração

Gerar `ansible.cfg` (caminhos de inventário, configurações SSH, cache de facts, valores padrão de segurança), `requirements.yml` (collections: `ansible.posix`, `community.general`), estrutura de inventário por ambiente e `.ansible-lint` com perfil de segurança para produção. Todas as tasks devem usar FQCN (ex.: `ansible.builtin.copy`).

### Passo 5: Gerar Roles

Gerar esqueletos de roles para cada serviço identificado com `defaults/main.yml`, `tasks/main.yml` (idempotente), `handlers/main.yml`, `templates/` e `molecule/default/` para testes.

### Passo 6: Relatório Final

```
══════════════════════════════════════════════════════════════
ARQUITETURA GERADA
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
ARQUIVOS CRIADOS
──────────────────────────────────────────────────────────────

| Arquivo | Descrição |
|---------|-----------|
| ansible/ansible.cfg | Configuração principal do Ansible |
| ansible/requirements.yml | Dependências de collections |
| ansible/inventories/prod/hosts.yml | Inventário de produção |
| ansible/playbooks/site.yml | Playbook principal |
| ansible/roles/common/tasks/main.yml | Role de configuração base do SO |

──────────────────────────────────────────────────────────────
PRÓXIMOS PASSOS
──────────────────────────────────────────────────────────────

1. [ ] Revisar group_vars e ajustar para cada ambiente
2. [ ] Configurar Ansible Vault com /bear-ansible:security-audit
3. [ ] Configurar pipeline CI/CD com /bear-ansible:deploy-setup
4. [ ] Executar verificação de qualidade com @ansible-quality
5. [ ] Testar roles com Molecule antes do primeiro deploy
```
