# Architecture Decision Records (ADR)

> Documentação das principais decisões de arquitetura do projeto

## 📖 O que é uma ADR?

Uma **Architecture Decision Record** (ADR) é um documento que regista uma decisão de arquitetura importante, incluindo:
- O **contexto** e o problema a resolver
- As **alternativas** consideradas, com as respetivas vantagens/desvantagens
- A **decisão** tomada e a sua justificação
- As **consequências** positivas E negativas
- Os detalhes de **implementação**

**Formato utilizado**: MADR 4.0.0 (Markdown Any Decision Records), em português

---

## 📚 Índice das ADRs

### Críticas (P0)

| ADR | Título | Estado | Data | Tags |
|-----|-------|--------|------|------|
| [0001](0001-chiffrement-halite.md) | Cifragem Halite para Dados Sensíveis RGPD | ✅ Accepted | 2025-11-26 | security, rgpd, halite |
| [0002](0002-gedmo-doctrine-extensions.md) | Gedmo Doctrine Extensions para Audit Trail | ✅ Accepted | 2025-11-26 | audit, gedmo, rgpd |
| [0003](0003-clean-architecture-ddd.md) | Clean Architecture + DDD + Hexagonal | 🔄 Refactoring | 2025-11-26 | architecture, ddd |

### Importantes (P1)

| ADR | Título | Estado | Data | Tags |
|-----|-------|--------|------|------|
| [0004](0004-docker-multi-stage.md) | Docker Multi-stage para Dev e Prod | ✅ Accepted | 2025-11-26 | docker, infra |
| [0005](0005-symfony-messenger-async.md) | Symfony Messenger para E-mails Assíncronos | 📝 Proposed | 2025-11-26 | async, messaging |
| [0006](0006-postgresql-database.md) | PostgreSQL 16 como Base de Dados | ✅ Accepted | 2025-11-26 | database |

### Padrão (P2)

| ADR | Título | Estado | Data | Tags |
|-----|-------|--------|------|------|
| [0007](0007-easyadmin-backoffice.md) | EasyAdmin para o Backoffice | ✅ Accepted | 2025-11-26 | admin, crud |
| [0008](0008-tailwind-alpine-frontend.md) | Tailwind CSS + Alpine.js para o Frontend | ✅ Accepted | 2025-11-26 | frontend |
| [0009](0009-phpstan-quality-tools.md) | PHPStan e Ferramentas de Qualidade | ✅ Accepted | 2025-11-26 | quality, phpstan |
| [0010](0010-conventional-commits.md) | Conventional Commits | ✅ Accepted | 2025-11-26 | git, commits |

### Legenda dos Estados

- 📝 **Proposed**: Em discussão, ainda não aceite
- ✅ **Accepted**: Decisão validada e em produção
- 🔄 **Refactoring**: Implementação em curso (migração progressiva)
- ⚠️ **Deprecated**: Obsoleta, já não deve ser utilizada
- 🔄 **Superseded**: Substituída por uma nova ADR (ver ligação)

---

## ✍️ Quando criar uma ADR?

### ✅ CRIAR uma ADR se:

- **Decisão de arquitetura estruturante** com impacto em > 1 bounded context
- **Trade-offs significativos** entre várias opções viáveis
- **Restrição** regulamentar/de segurança/de desempenho que impõe uma escolha
- **Questão recorrente** em code review que exige uma resposta oficial
- **Mudança de paradigma** (ex.: sync → async, monólito → microsserviços)
- **Escolha de tecnologia** importante (framework, biblioteca, infraestrutura)
- **Padrão de arquitetura** novo para a equipa

### ❌ NÃO CRIAR uma ADR se:

- **Decisão tática local** que afeta < 3 ficheiros
- **Bug fix** simples sem impacto na arquitetura
- **CRUD padrão** que segue os patterns existentes
- **Atualização de dependência menor** (versão patch/minor)
- **Escolha óbvia** sem alternativa viável
- **Configuração** de ambiente (salvo se houver impacto na segurança/conformidade)

**Regra de ouro**: Em caso de dúvida, discuta com o Lead Dev antes de criar a ADR.

---

## 🔄 Processo de criação de uma ADR

### 1️⃣ Proposta (Status: Proposed)

```bash
# 1. Criar um branch dedicado
git checkout -b adr/0011-titre-decision

# 2. Copiar o template
cp .claude/adr/template.md .claude/adr/0011-titre-decision.md

# 3. Preencher todas as secções obrigatórias
# - Pelo menos 2 opções com vantagens/desvantagens
# - Justificação clara da decisão
# - Consequências positivas E negativas

# 4. Commit
git add .claude/adr/0011-titre-decision.md
git commit -m "docs: add ADR-0011 for [titre] (Proposed)"
```

### 2️⃣ Discussão (Pull Request)

```bash
# 5. Fazer push e criar a PR
git push origin adr/0011-titre-decision

# 6. Abrir a PR com o título: [ADR] ADR-0011: Título da Decisão
#    - Tag: [ADR]
#    - Reviewers: Lead Dev + 1 Senior no mínimo
#    - Descrição: Ligação para a ADR no corpo da PR
```

**Pontos a discutir na PR**:
- Todas as opções foram consideradas?
- A justificação é convincente?
- As consequências negativas são aceitáveis?
- Há riscos não documentados?
- A implementação é clara?

### 3️⃣ Aceitação (Status: Accepted)

**Critérios de aceitação**:
- ✅ Pelo menos 2 reviewers aprovaram (Lead Dev + 1 Senior)
- ✅ Todas as secções obrigatórias preenchidas
- ✅ Pelo menos 2 opções documentadas com prós/contras
- ✅ Consequências positivas E negativas listadas
- ✅ Referências a regras/código existentes presentes
- ✅ Exemplos de código concretos (não genéricos)

**Merge** :
```bash
# 7. Fazer merge da PR na main
git checkout main
git merge adr/0011-titre-decision

# 8. Atualizar o estado no README.md (este ficheiro)
# 9. Push
git push origin main
```

A ADR passa então a ser a **referência oficial** para esta decisão.

### 4️⃣ Implementação

```bash
# Durante a implementação da decisão:
git commit -m "feat: implement [feature] (see ADR-0011)"
```

**Regras de implementação**:
- Seguir estritamente a decisão documentada na ADR
- Referenciar a ADR nos commits pertinentes
- Criar os testes que validam a decisão
- Documentar qualquer desvio significativo em relação à ADR (e eventualmente emendá-la)

### 5️⃣ Superseded (se for necessária uma evolução)

Se uma decisão tiver de ser alterada significativamente:

```bash
# 1. NUNCA eliminar a ADR antiga
# 2. Marcar a ADR antiga como Superseded
#    Status: Superseded by ADR-0015
# 3. Criar uma nova ADR (ADR-0015) que explique:
#    - Porque é que a decisão inicial já não se mantém
#    - O que mudou (contexto, restrições)
#    - A nova decisão
# 4. Ligar as duas ADRs entre si
```

**Razões válidas para Superseded**:
- Alteração das restrições de negócio/regulamentares
- Disponibilidade de uma nova tecnologia mais adequada
- Descoberta de um problema de desempenho/segurança
- Evolução das necessidades de negócio

---

## 📋 Checklist de validação

Antes de submeter uma ADR numa PR, verifique:

- [ ] **Título** claro e descritivo (≤10 palavras)
- [ ] **Estado** correto (Proposed para uma nova ADR)
- [ ] **Data** no formato YYYY-MM-DD
- [ ] **Decisores** listados com nomes completos
- [ ] **Tags** pertinentes (3-5 tags)
- [ ] O **contexto** explica claramente o problema (2-3 parágrafos)
- [ ] **Pelo menos 2 opções** documentadas
- [ ] Cada opção tem **vantagens** E **desvantagens**
- [ ] **Decisão** justificada em detalhe (porquê esta opção?)
- [ ] **Consequências positivas** listadas (3-5)
- [ ] **Consequências negativas** listadas com honestidade (2-4)
- [ ] **Riscos** identificados com mitigação
- [ ] **Implementação**: ficheiros afetados listados
- [ ] **Exemplo de código** concreto do projeto (NÃO genérico)
- [ ] **Referências** a regras `.claude/`, documentação, ADRs relacionadas
- [ ] **Testes** necessários descritos
- [ ] Revisão ortográfica/gramatical

---

## 🔗 Recursos e referências

### Documentação interna

- **Configuração do projeto**: [`.claude/CLAUDE.md`](../CLAUDE.md)
- **Regras de arquitetura**: [`.claude/references/symfony/architecture.md`](../references/symfony/architecture.md)
- **Regras de segurança RGPD**: [`.claude/references/symfony/security.md`](../references/symfony/security.md)
- **Templates de desenvolvimento**: [`.claude/templates/`](../templates/)
- **Checklists de qualidade**: [`.claude/checklists/`](../checklists/)

### Recursos MADR

- [MADR (Markdown Any Decision Records)](https://adr.github.io/madr/) - Formato oficial
- [ADR Tools](https://github.com/npryce/adr-tools) - CLI para gerir ADRs
- [Architecture Decision Records (Michael Nygard)](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions) - Artigo fundador

### Exemplos de projetos Open Source

- [Symfony ADRs](https://github.com/symfony/symfony-docs/tree/master/adr)
- [adr/adr-examples](https://github.com/adr/adr-examples)

---

## 🎯 Boas práticas

### ✅ DO

- **Seja conciso**: 2 páginas no máximo por ADR (salvo casos excecionais)
- **Seja honesto**: Documente as desvantagens e os riscos
- **Seja concreto**: Exemplos de código do projeto, não genéricos
- **Referencie**: Ligue ADRs, regras e código existente
- **Mantenha atualizado**: Acrescente feedback pós-implementação
- **Versione**: Numeração sequencial (0001, 0002, ...)
- **Date**: Data de criação/aceitação clara

### ❌ DON'T

- **Nunca elimine** uma ADR (utilize Superseded)
- **Não copie** código das regras (referencie-as)
- **Não generalize** em excesso (mantenha o contexto do projeto)
- **Não esqueça** as consequências negativas (é crucial)
- **Não adie**: Crie a ADR ANTES da implementação, se possível
- **Não descure** as reviews (2+ reviewers obrigatórios)

---

## 📞 Contacto e suporte

**Questões sobre as ADRs?**
- Lead Dev: [Nome do Lead Dev]
- Architecture Team: [Equipa]
- Slack : #architecture-decisions

**Propor uma alteração a este README**:
```bash
git checkout -b docs/update-adr-readme
# Modificar .claude/adr/README.md
git commit -m "docs: update ADR README with [description]"
# Abrir uma PR com a tag [Documentation]
```

---

## 📊 Estatísticas

**Última atualização**: 2025-11-26

- **Total de ADRs**: 10
- **Aceites**: 9
- **Propostas**: 1
- **Refactoring** : 1
- **Deprecated** : 0
- **Superseded**: 0

---

*Este README é mantido pela equipa de Arquitetura. Qualquer alteração deve ser validada pelo Lead Dev.*
