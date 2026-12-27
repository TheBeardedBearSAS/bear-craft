# Architecture Decision Records (ADR)

> Documentation of the major architectural decisions of the project

## 📖 What Is an ADR?

An **Architecture Decision Record** (ADR) is a document that captures an important architectural decision, including:
- The **context** and the problem to solve
- The **alternatives** considered, with their pros and cons
- The **decision** made and its justification
- The **consequences**, both positive AND negative
- The **implementation** details

**Format used**: MADR 4.0.0 (Markdown Any Decision Records), in English

---

## 📚 ADR Index

### Critical (P0)

| ADR | Title | Status | Date | Tags |
|-----|-------|--------|------|------|
| [0001](0001-chiffrement-halite.md) | Halite Encryption for Sensitive GDPR Data | ✅ Accepted | 2025-11-26 | security, rgpd, halite |
| [0002](0002-gedmo-doctrine-extensions.md) | Gedmo Doctrine Extensions for Audit Trail | ✅ Accepted | 2025-11-26 | audit, gedmo, rgpd |
| [0003](0003-clean-architecture-ddd.md) | Clean Architecture + DDD + Hexagonal | 🔄 Refactoring | 2025-11-26 | architecture, ddd |

### Important (P1)

| ADR | Title | Status | Date | Tags |
|-----|-------|--------|------|------|
| [0004](0004-docker-multi-stage.md) | Docker Multi-stage for Dev and Prod | ✅ Accepted | 2025-11-26 | docker, infra |
| [0005](0005-symfony-messenger-async.md) | Symfony Messenger for Asynchronous Emails | 📝 Proposed | 2025-11-26 | async, messaging |
| [0006](0006-postgresql-database.md) | PostgreSQL 16 as the Database | ✅ Accepted | 2025-11-26 | database |

### Standard (P2)

| ADR | Title | Status | Date | Tags |
|-----|-------|--------|------|------|
| [0007](0007-easyadmin-backoffice.md) | EasyAdmin for the Back Office | ✅ Accepted | 2025-11-26 | admin, crud |
| [0008](0008-tailwind-alpine-frontend.md) | Tailwind CSS + Alpine.js for the Frontend | ✅ Accepted | 2025-11-26 | frontend |
| [0009](0009-phpstan-quality-tools.md) | PHPStan and Quality Tools | ✅ Accepted | 2025-11-26 | quality, phpstan |
| [0010](0010-conventional-commits.md) | Conventional Commits | ✅ Accepted | 2025-11-26 | git, commits |

### Status Legend

- 📝 **Proposed**: Under discussion, not yet accepted
- ✅ **Accepted**: Decision approved and in production
- 🔄 **Refactoring**: Implementation in progress (gradual migration)
- ⚠️ **Deprecated**: Obsolete, no longer to be used
- 🔄 **Superseded**: Replaced by a new ADR (see link)

---

## ✍️ When to Create an ADR?

### ✅ CREATE an ADR if:

- **Structuring architectural decision** impacting > 1 bounded context
- **Significant trade-offs** between several viable options
- **Regulatory/security/performance constraint** that imposes a choice
- **Recurring question** in code review that needs an official answer
- **Paradigm shift** (e.g. sync → async, monolith → microservices)
- **Major technology choice** (framework, library, infrastructure)
- **Architectural pattern** new to the team

### ❌ DO NOT CREATE an ADR if:

- **Local tactical decision** affecting < 3 files
- **Simple bug fix** with no architectural impact
- **Standard CRUD** following the existing patterns
- **Minor dependency update** (patch/minor version)
- **Obvious choice** with no viable alternative
- **Environment configuration** (unless it affects security/compliance)

**Golden rule**: If in doubt, discuss it with the Lead Dev before creating the ADR.

---

## 🔄 ADR Creation Process

### 1️⃣ Proposal (Status: Proposed)

```bash
# 1. Create a dedicated branch
git checkout -b adr/0011-titre-decision

# 2. Copy the template
cp .claude/adr/template.md .claude/adr/0011-titre-decision.md

# 3. Fill in all mandatory sections
# - At least 2 options with pros and cons
# - Clear justification of the decision
# - Positive AND negative consequences

# 4. Commit
git add .claude/adr/0011-titre-decision.md
git commit -m "docs: add ADR-0011 for [titre] (Proposed)"
```

### 2️⃣ Discussion (Pull Request)

```bash
# 5. Push and create the PR
git push origin adr/0011-titre-decision

# 6. Open a PR titled: [ADR] ADR-0011: Decision Title
#    - Tag: [ADR]
#    - Reviewers: Lead Dev + 1 Senior at least
#    - Description: Link to the ADR in the PR body
```

**Points to discuss in the PR**:
- Have all the options been considered?
- Is the justification convincing?
- Are the negative consequences acceptable?
- Are there undocumented risks?
- Is the implementation clear?

### 3️⃣ Acceptance (Status: Accepted)

**Acceptance criteria**:
- ✅ At least 2 reviewers have approved (Lead Dev + 1 Senior)
- ✅ All mandatory sections filled in
- ✅ At least 2 options documented with pros/cons
- ✅ Positive AND negative consequences listed
- ✅ References to existing rules/code present
- ✅ Concrete code examples (not generic)

**Merge** :
```bash
# 7. Merge the PR into main
git checkout main
git merge adr/0011-titre-decision

# 8. Update the status in README.md (this file)
# 9. Push
git push origin main
```

The ADR then becomes the **official reference** for this decision.

### 4️⃣ Implementation

```bash
# While implementing the decision:
git commit -m "feat: implement [feature] (see ADR-0011)"
```

**Implementation rules**:
- Strictly follow the decision documented in the ADR
- Reference the ADR in the relevant commits
- Create the tests that validate the decision
- Document any significant deviation from the ADR (and possibly amend it)

### 5️⃣ Superseded (If a Change Is Needed)

If a decision has to be significantly modified:

```bash
# 1. NEVER delete the old ADR
# 2. Mark the old ADR as Superseded
#    Status: Superseded by ADR-0015
# 3. Create a new ADR (ADR-0015) explaining:
#    - Why the initial decision no longer holds
#    - What has changed (context, constraints)
#    - The new decision
# 4. Link the two ADRs to each other
```

**Valid reasons for Superseded**:
- Change in business/regulatory constraints
- A better-suited new technology is available
- Performance/security problem discovered
- Evolution of business needs

---

## 📋 Validation Checklist

Before submitting an ADR in a PR, check:

- [ ] Clear and descriptive **title** (≤10 words)
- [ ] Correct **status** (Proposed for a new ADR)
- [ ] **Date** in YYYY-MM-DD format
- [ ] **Deciders** listed with full names
- [ ] Relevant **tags** (3-5 tags)
- [ ] **Context** clearly explains the problem (2-3 paragraphs)
- [ ] **At least 2 options** documented
- [ ] Each option has **pros** AND **cons**
- [ ] **Decision** justified in detail (why this option?)
- [ ] **Positive consequences** listed (3-5)
- [ ] **Negative consequences** listed honestly (2-4)
- [ ] **Risks** identified with mitigation
- [ ] **Implementation**: affected files listed
- [ ] Concrete **code example** from the project (NOT generic)
- [ ] **References** to `.claude/` rules, docs, related ADRs
- [ ] Required **tests** described
- [ ] Spelling/grammar proofread

---

## 🔗 Resources and References

### Internal Documentation

- **Project configuration**: [`.claude/CLAUDE.md`](../CLAUDE.md)
- **Architecture rules**: [`.claude/references/symfony/architecture.md`](../references/symfony/architecture.md)
- **GDPR security rules**: [`.claude/references/symfony/security.md`](../references/symfony/security.md)
- **Development templates**: [`.claude/templates/`](../templates/)
- **Quality checklists**: [`.claude/checklists/`](../checklists/)

### MADR Resources

- [MADR (Markdown Any Decision Records)](https://adr.github.io/madr/) - Official format
- [ADR Tools](https://github.com/npryce/adr-tools) - CLI to manage ADRs
- [Architecture Decision Records (Michael Nygard)](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions) - Founding article

### Open Source Project Examples

- [Symfony ADRs](https://github.com/symfony/symfony-docs/tree/master/adr)
- [adr/adr-examples](https://github.com/adr/adr-examples)

---

## 🎯 Best Practices

### ✅ DO

- **Be concise**: 2 pages maximum per ADR (except in exceptional cases)
- **Be honest**: Document the drawbacks and risks
- **Be concrete**: Code examples from the project, not generic ones
- **Reference**: Link ADRs, rules, existing code
- **Keep it up to date**: Add post-implementation feedback
- **Version**: Sequential numbering (0001, 0002, ...)
- **Date**: Clear creation/acceptance date

### ❌ DON'T

- **Never delete** an ADR (use Superseded)
- **Do not copy** code from the rules (reference them)
- **Do not over-generalize** (keep the project context)
- **Do not forget** the negative consequences (this is crucial)
- **Do not delay**: Create the ADR BEFORE implementation if possible
- **Do not neglect** reviews (2+ reviewers mandatory)

---

## 📞 Contact and Support

**Questions about ADRs?**
- Lead Dev: [Lead Dev name]
- Architecture Team: [Team]
- Slack : #architecture-decisions

**Proposing a change to this README**:
```bash
git checkout -b docs/update-adr-readme
# Edit .claude/adr/README.md
git commit -m "docs: update ADR README with [description]"
# Open a PR tagged [Documentation]
```

---

## 📊 Statistics

**Last updated**: 2025-11-26

- **Total ADRs**: 10
- **Accepted**: 9
- **Proposed**: 1
- **Refactoring** : 1
- **Deprecated** : 0
- **Superseded**: 0

---

*This README is maintained by the Architecture team. Any change must be approved by the Lead Dev.*
