# Checklists do Claude Code

> Checklists para garantir a qualidade e a segurança do código

## Visão geral

Esta pasta contém 4 checklists essenciais para o workflow de desenvolvimento.

**Total:** 4 checklists | ~3700 linhas de procedimentos detalhados

---

## 📋 Lista de checklists

### 1. `pre-commit.md` - Antes de cada commit
**Tempo estimado:** 2-5 minutos

**Uso:** ANTES de cada `git commit`

**Verificações automáticas:**
- ✅ Testes passam (unitários + integração + Behat)
- ✅ PHPStan nível 10 (0 erros)
- ✅ CS-Fixer (código formatado em PER-CS 3.0)
- ✅ Hadolint (Dockerfile válido)
- ✅ Cobertura ≥ 80%
- ✅ Mensagem de commit conforme (Conventional Commits)

**Comando rápido:**
```bash
make pre-commit && git commit
```

**Seções:**
1. Testes automatizados
2. Análise estática (PHPStan)
3. Padrões de código (PHP CS Fixer)
4. Docker (Hadolint)
5. Cobertura de testes
6. Mensagem de commit (Conventional Commits)
7. Documentação (se aplicável)
8. Segurança e RGPD (se houver dados pessoais)

**Quando usar:**
- ✅ Antes de CADA commit
- ✅ Validação contínua
- ✅ Evitar regressões

**Exemplos de mensagens de commit:**
```bash
✅ feat(reservation): adiciona suplemento single para 1 participante
✅ fix(value-object): corrige o arredondamento em Money::multiply
✅ refactor(reservation): extrai PrixCalculatorService
✅ test(reservation): adiciona testes do cálculo do preço total

❌ "update code"  (muito vago)
❌ "fix bug"      (qual bug?)
❌ "WIP"          (não fazer commit de WIP)
```

---

### 2. `new-feature.md` - Nova funcionalidade
**Tempo estimado:** 2h30 (pequena) a 10h (grande)

**Uso:** Workflow completo para implementar uma nova funcionalidade

**Fases TDD:**
```
1. ANÁLISE (30 min)     → Template: .claude/templates/analysis.md
2. TDD RED (1h)         → Templates: test-*.md
3. TDD GREEN (2h)       → Templates: service.md, value-object.md, etc.
4. TDD REFACTOR (1h)    → Princípios SOLID
5. VALIDAÇÃO (30 min)   → Checklist pre-commit
6. PULL REQUEST         → Template de PR
```

**Seções:**
1. **Fase 1:** Análise pré-implementação
2. **Fase 2:** TDD RED (testes que falham)
3. **Fase 3:** TDD GREEN (implementação mínima)
4. **Fase 4:** TDD REFACTOR (melhoria SOLID)
5. **Fase 5:** Validação final (qualidade + testes)
6. **Fase 6:** Pull Request

**Quando usar:**
- ✅ Nova funcionalidade de negócio
- ✅ Novo endpoint de API
- ✅ Novo caso de uso

**Exemplo completo:** funcionalidade "Opções pagas"
- Análise: 30 min
- TDD RED: 1h (12 testes escritos)
- TDD GREEN: 2h (implementação + migração do banco)
- TDD REFACTOR: 1h (Value Objects + serviços)
- Validação: 30 min (PHPStan + cobertura)
- **Total:** 5h

**Tempo por tamanho:**
| Tamanho | Arquivos | Tempo total |
|--------|----------|-------------|
| Pequena | 1 arquivo | 2h30 |
| Média | 3-5 arquivos | 5h |
| Grande | 10+ arquivos | 10h |

---

### 3. `refactoring.md` - Refactoring seguro
**Tempo estimado:** 30 min a 4h

**Uso:** Melhorar o código sem quebrar o comportamento

**Princípio:** Rede de segurança = testes verdes

**Fases:**
1. **Preparação:** Estado estável (testes verdes)
2. **Análise:** Identificar os code smells
3. **Refactoring:** Passos pequenos
4. **Patterns:** Aplicar padrões de refactoring
5. **Validação:** Testes sempre verdes + desempenho OK
6. **Commit:** Documentação do refactoring

**Code smells detectados:**
- ❌ Método longo demais (> 20 linhas)
- ❌ Duplicação (violação de DRY)
- ❌ Complexidade ciclomática alta (> 5)
- ❌ Primitive Obsession
- ❌ God Class (> 300 lines)

**Padrões de refactoring:**
1. Extract Method
2. Extract Class
3. Replace Conditional with Polymorphism
4. Introduce Parameter Object
5. Replace Magic Number with Constant

**Quando usar:**
- ✅ Código complexo a simplificar
- ✅ Duplicação detectada
- ✅ Violação de SOLID
- ✅ Reduzir a dívida técnica

**Regra de ouro:** uma mudança de cada vez + testes verdes

**Workflow:**
```bash
# 1. Estado estável
git commit -m "chore: estado estável antes do refactoring"

# 2. Pequena mudança
vim src/Service/ReservationService.php
# Renomear variável

# 3. Testes
make test  # ✅ Verde

# 4. Commit
git commit -m "refactor: renomeia a variável data"

# 5. Repetir (passos pequenos)
```

---

### 4. `security-rgpd.md` - Segurança e RGPD
**Tempo estimado:** 1-2h (auditoria completa)

**Uso:** Antes de cada release + a cada 3 meses

**Seções:**

#### Segurança (11 pontos)
1. Proteção de dados pessoais (criptografia no banco)
2. Validação das entradas do usuário
3. Proteção CSRF
4. Proteção XSS
5. Proteção contra SQL Injection
6. Security Headers (CSP, HSTS, etc.)
7. Autenticação e autorização
8. Testes de segurança

#### RGPD (4 pontos)
8. Consentimento e direitos
9. Direito ao esquecimento (anonimização)
10. Portabilidade dos dados (exportação JSON)
11. Prazo de retenção (limpeza automática)
12. Auditoria e rastreabilidade (logs)

**Checklist final:**

**Segurança:**
- [ ] Dados sensíveis criptografados (`doctrine-encrypt-bundle`)
- [ ] Validação estrita das entradas (Symfony Forms + Constraints)
- [ ] CSRF ativado
- [ ] Proteção XSS (autoescape do Twig)
- [ ] SQL Injection impossível (Doctrine ORM)
- [ ] Security headers (CSP, HSTS, X-Frame-Options)
- [ ] HTTPS obrigatório
- [ ] Senhas com hash (Argon2id)
- [ ] Rate limiting no login
- [ ] Nenhum segredo commitado

**RGPD:**
- [ ] Política de privacidade publicada
- [ ] Consentimento explícito (checkbox)
- [ ] Rastreabilidade do consentimento (data, IP)
- [ ] Direito ao esquecimento implementado (comando CLI)
- [ ] Portabilidade dos dados (exportação JSON)
- [ ] Prazo de retenção definido (máx. 3 anos)
- [ ] Limpeza automática (cron)
- [ ] Logs de ações sensíveis
- [ ] Criptografia dos dados pessoais
- [ ] Procedimento em caso de violação documentado

**Quando usar:**
- ✅ Antes de uma release importante
- ✅ Auditoria trimestral (a cada 3 meses)
- ✅ Após um incidente de segurança
- ✅ Nova coleta de dados

**Comandos de auditoria:**
```bash
# Vulnerabilidades do Composer
composer audit

# Symfony security checker
symfony security:check

# Verificar a criptografia no banco
docker compose exec db mysql -u root -p acme
SELECT nom FROM participant LIMIT 1;
# Esperado: "enc:def502000..." (criptografado)

# Testar os headers de segurança
curl -I https://example.com
# Esperado: CSP, HSTS, X-Frame-Options, etc.
```

---

## 🎯 Workflow recomendado

### Desenvolvimento diário

```bash
# 1. Nova funcionalidade
# Usar: new-feature.md

# 2. Antes de cada commit
# Usar: pre-commit.md
make pre-commit && git commit

# 3. Refactoring se necessário
# Usar: refactoring.md

# 4. Auditoria de segurança/RGPD (trimestral)
# Usar: security-rgpd.md
```

### Workflow completo de uma funcionalidade

```bash
# Step 1: Análise (new-feature.md fase 1)
vim docs/analysis/2025-01-15-feature.md

# Step 2: TDD RED (new-feature.md fase 2)
vim tests/Unit/Service/MyServiceTest.php
make test  # ❌ Failed (esperado)

# Step 3: TDD GREEN (new-feature.md fase 3)
vim src/Service/MyService.php
make test  # ✅ Passed

# Step 4: TDD REFACTOR (new-feature.md fase 4 + refactoring.md)
# Melhorar o código (SOLID, DRY)
make test  # ✅ Continua passando

# Step 5: Pre-commit (pre-commit.md)
make pre-commit  # ✅ Tudo OK
git commit -m "feat(service): adiciona MyService"

# Step 6: PR
git push origin feature/my-feature
# Criar a PR
```

---

## 📚 Referências cruzadas

### Templates associados
`.claude/templates/`:
- `analysis.md` → Usado em `new-feature.md` fase 1
- `test-*.md` → Usados em `new-feature.md` fases 2-3
- `service.md`, `value-object.md`, etc. → Usados em `new-feature.md` fase 3

### Regras associadas
`.claude/references/symfony/`:
- `architecture.md` → Arquitetura DDD
- `coding-standards.md` → Padrões de código
- `testing.md` → Estratégia TDD
- `security.md` → Segurança e RGPD

---

## 💡 Dicas de uso

### 1. Pre-commit: Automação

Criar um hook Git:
```bash
# .git/hooks/pre-commit
#!/bin/bash
make pre-commit || exit 1
```

Ou usar o Husky (npm):
```json
// package.json
{
  "husky": {
    "hooks": {
      "pre-commit": "make pre-commit"
    }
  }
}
```

### 2. New-feature: Respeitar o TDD

**NÃO** programar antes dos testes:
```bash
# ❌ RUIM
vim src/Service/MyService.php  # Código primeiro
vim tests/Unit/Service/MyServiceTest.php  # Testes depois

# ✅ BOM
vim tests/Unit/Service/MyServiceTest.php  # Testes primeiro (RED)
make test  # ❌ Failed
vim src/Service/MyService.php  # Código depois (GREEN)
make test  # ✅ Passed
```

### 3. Refactoring: Passos pequenos

**NÃO** refatorar tudo de uma vez:
```bash
# ❌ RUIM (Big Bang)
# 3 dias de refactoring
git commit -m "refactor: melhora tudo"  # 50 arquivos

# ✅ BOM (passos pequenos)
git commit -m "refactor: renomeia variável"  # 1 arquivo
git commit -m "refactor: extrai método"      # 1 arquivo
git commit -m "refactor: move classe"        # 2 arquivos
```

### 4. Segurança-RGPD: Automação

Criar um cron para a limpeza RGPD:
```bash
# crontab -e
# Limpeza RGPD todos os dias às 2h
0 2 * * * cd /path/to/project && docker compose exec php bin/console app:gdpr:cleanup
```

---

## 📊 Estatísticas

| Checklist | Linhas | Tempo estimado | Frequência |
|-----------|--------|--------------|-----------|
| pre-commit.md | 527 | 2-5 min | Cada commit |
| new-feature.md | 765 | 2h30-10h | Cada funcionalidade |
| refactoring.md | 975 | 30min-4h | Conforme necessário |
| security-rgpd.md | 920 | 1-2h | Trimestral |

**Total:** ~3700 linhas de procedimentos detalhados

---

## ⚠️ Pontos de atenção

### NUNCA
- ❌ Commit sem o `pre-commit.md` validado
- ❌ Funcionalidade sem análise (`new-feature.md` fase 1)
- ❌ Refactoring sem testes verdes
- ❌ Release sem auditoria de segurança/RGPD

### SEMPRE
- ✅ Executar os testes antes do commit
- ✅ PHPStan nível 10 sem erros
- ✅ Cobertura ≥ 80%
- ✅ Mensagem de commit conforme (Conventional Commits)

---

## 🚀 Atalhos do Makefile

Adicionar ao `Makefile`:

```makefile
.PHONY: pre-commit
pre-commit: ## Checklist pre-commit
	@echo "🔍 Validação pre-commit..."
	@$(MAKE) phpstan
	@$(MAKE) cs-fix
	@$(MAKE) test
	@$(MAKE) test-coverage
	@echo "✅ Pronto para o commit!"

.PHONY: security-audit
security-audit: ## Auditoria de segurança/RGPD
	@echo "🔒 Auditoria de segurança..."
	composer audit
	symfony security:check
	@echo "📋 Ver checklist: .claude/checklists/security-rgpd.md"
```

Uso:
```bash
make pre-commit       # Antes de cada commit
make security-audit   # Auditoria de segurança trimestral
```

---

**Última atualização:** 2025-11-26
**Responsável:** Lead Dev
**Frequência de revisão:** Mensal
