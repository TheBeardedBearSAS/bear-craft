# Checklist: Antes de cada commit

> **Obrigatório antes do git commit** - Garantir a qualidade do código
> Referência: `${CLAUDE_PLUGIN_ROOT}/references/symfony/testing.md`, `${CLAUDE_PLUGIN_ROOT}/references/symfony/coding-standards.md`

## Comando rápido

```bash
# Validar tudo com um único comando
make quality && make test

# Ou se não houver Makefile:
composer phpstan && composer cs-fix && docker compose exec php bin/phpunit
```

---

## 1. Testes automatizados

### ✅ Todos os testes passam

```bash
# Testes unitários
make test-unit
# ou: docker compose exec php bin/phpunit --testsuite=unit

# Testes de integração
make test-integration
# ou: docker compose exec php bin/phpunit --testsuite=integration

# Testes Behat (BDD)
make test-behat
# ou: docker compose exec php vendor/bin/behat

# TODOS os testes
make test
```

**Critérios de sucesso:**
- ✅ Todos os testes passam (0 failed)
- ✅ Sem testes ignorados (salvo motivo válido)
- ✅ Sem warnings

**Em caso de falha:**
- ❌ NÃO fazer commit
- 🔧 Corrigir os testes ou o código
- 🔁 Executar os testes novamente

---

## 2. Análise estática (PHPStan)

### ✅ PHPStan nível 10 sem erros

```bash
make phpstan
# ou: docker compose exec php vendor/bin/phpstan analyse
```

**Critérios de sucesso:**
- ✅ 0 erro no PHPStan nível 10
- ✅ Tipos corretos em todo o código
- ✅ Nenhum código morto detectado

**Erros frequentes a verificar:**
```php
// ❌ Tipo ausente
public function calculate($amount) { }

// ✅ Tipo explícito
public function calculate(Money $amount): Money { }

// ❌ Array sem tipo
/** @var array */
private $items;

// ✅ Array tipado
/** @var array<int, Participant> */
private array $participants;
```

**Em caso de falha:**
- 🔧 Adicionar os tipos ausentes
- 🔧 Corrigir as inconsistências de tipos
- 📖 Referência: `${CLAUDE_PLUGIN_ROOT}/references/symfony/coding-standards.md`

---

## 3. Padrões de código (PHP CS Fixer)

### ✅ Código formatado segundo PER-CS 3.0

```bash
make cs-fix
# ou: docker compose exec php vendor/bin/php-cs-fixer fix
```

**Critérios de sucesso:**
- ✅ Código formatado automaticamente
- ✅ PER-CS 3.0 respeitado
- ✅ Sem espaços no fim das linhas
- ✅ Indentação consistente (4 espaços)

**Verificações automáticas:**
- Declaração de tipos estrita (`declare(strict_types=1);`)
- Imports ordenados alfabeticamente
- Linha em branco antes de `return`
- Sem `else` desnecessários
- `final` em todas as classes

**Em caso de falha:**
- ✅ O fixer corrige automaticamente
- ✅ Verificar as alterações com `git diff`
- ✅ Fazer commit das correções de estilo

---

## 4. Docker (Hadolint)

### ✅ Dockerfile válido (se modificado)

```bash
make hadolint
# ou: docker run --rm -i hadolint/hadolint < Dockerfile
```

**Critérios de sucesso:**
- ✅ Sem erros do Hadolint
- ✅ Boas práticas do Docker respeitadas
- ✅ Imagens com versão fixa (sem `:latest`)

**Verificações principais:**
```dockerfile
# ❌ Versão não fixada
FROM php:fpm

# ✅ Versão explícita
FROM php:8.5-fpm-alpine

# ❌ apt-get sem limpeza
RUN apt-get install -y curl

# ✅ Limpeza na mesma layer
RUN apt-get update && apt-get install -y curl \
    && rm -rf /var/lib/apt/lists/*
```

**Em caso de falha:**
- 🔧 Corrigir o Dockerfile
- 📖 Referência: `${CLAUDE_PLUGIN_ROOT}/references/symfony/coding-standards.md` (seção Docker)

---

## 5. Cobertura de testes

### ✅ Cobertura mínima de 80%

```bash
make test-coverage
# ou: docker compose exec php bin/phpunit --coverage-html build/coverage

# Abrir o relatório
open build/coverage/index.html
```

**Critérios de sucesso:**
- ✅ Cobertura global ≥ 80%
- ✅ Novas classes/métodos testados
- ✅ Ramos principais cobertos

**Se a cobertura for < 80%:**
- ⚠️ Aceitável se:
  - Código legado não alterado
  - Getters/setters simples
  - Configuração/bootstrap
- ❌ Não aceitável se:
  - Nova lógica de negócio não testada
  - Novos métodos públicos não testados

**Ações:**
- 🔧 Adicionar os testes unitários ausentes
- 🔧 Adicionar testes de integração se necessário
- 📖 Referência: `${CLAUDE_PLUGIN_ROOT}/references/symfony/testing.md`

---

## 6. Mensagem de commit (Conventional Commits)

### ✅ Mensagem em conformidade com a convenção

```bash
# Formato:
<type>(<scope>): <description>

[corpo opcional]

[rodapé opcional]
```

**Tipos permitidos:**
- `feat`: Nova funcionalidade
- `fix`: Correção de bug
- `refactor`: Refactoring (sem mudança funcional)
- `test`: Adição/alteração de testes
- `docs`: Apenas documentação
- `style`: Formatação (sem mudança de código)
- `perf`: Melhoria de desempenho
- `chore`: Tarefas técnicas (deps, config, etc.)

**Exemplos VÁLIDOS:**

```bash
feat(reservation): adiciona suplemento single para 1 participante

Implementa a regra de negócio de +30% no preço quando há um único participante.

Closes #42
```

```bash
fix(participant): corrige a validação de idade mínima

Adiciona a verificação de que o participante é maior de idade (≥18 anos).

BREAKING CHANGE: Participantes menores de idade não são mais aceitos.
```

```bash
test(reservation): adiciona testes do cálculo do preço total

Cobre os casos:
- 1 participante (com suplemento)
- 2+ participantes (sem suplemento)
- Com opções pagas
```

```bash
refactor(value-object): extrai Money para um VO

Substitui int/float pelo objeto Money para evitar erros
de cálculo com valores monetários.
```

**Exemplos INVÁLIDOS:**

```bash
❌ "update code"  (muito vago)
❌ "fix bug"      (qual bug?)
❌ "WIP"          (não fazer commit de WIP)
❌ "update"       (tipo ausente)
```

**Regras:**
- Descrição em português (código em inglês)
- Imperativo presente ("adiciona", não "adicionado")
- Primeira letra minúscula
- Sem ponto final
- Máximo de 72 caracteres na primeira linha
- Corpo detalhado se necessário (após linha em branco)

**Se não estiver em conformidade:**
- 🔧 Reformular a mensagem
- 📖 Referência: https://www.conventionalcommits.org/

---

## 7. Documentação (se aplicável)

### ✅ Documentação atualizada

**Verificar se é necessário:**
- [ ] README.md atualizado (nova funcionalidade, mudança de API)
- [ ] PHPDoc completo nos métodos públicos
- [ ] ADR (Architecture Decision Record) se for uma decisão importante
- [ ] CHANGELOG.md atualizado (se houver versionamento)

**Exemplos que exigem documentação:**
- Nova rota de API
- Novo comando CLI
- Mudança de configuração (env vars, services.yaml)
- Breaking change

**Se faltar documentação:**
- 🔧 Adicionar a documentação necessária
- 📖 Referência: `${CLAUDE_PLUGIN_ROOT}/references/symfony/coding-standards.md`

---

## 8. Segurança e RGPD (se houver dados pessoais)

### ✅ Conformidade de segurança/RGPD

**Se o commit envolver dados pessoais:**
- [ ] Dados criptografados no banco (`doctrine-encrypt-bundle`)
- [ ] Validação estrita das entradas
- [ ] Sem dados sensíveis nos logs
- [ ] Consentimento RGPD em caso de nova coleta
- [ ] Sem segredos em texto claro (`.env`, sem commit)

**Verificar:**
```bash
# Procurar possíveis segredos
git diff --cached | grep -i 'password\|secret\|api_key'

# Nenhum .env commitado
git diff --cached --name-only | grep '.env$'
```

**Se for detectada uma violação:**
- ❌ NÃO fazer commit
- 🔧 Remover os segredos
- 🔧 Usar variáveis de ambiente
- 📖 Referência: `${CLAUDE_PLUGIN_ROOT}/references/symfony/security.md`

---

## Checklist final antes do commit

```bash
# 1. Status limpo
git status

# 2. Revisão do diff
git diff --cached

# 3. Qualidade OK
make quality
✅ PHPStan: 0 erros
✅ CS-Fixer: Código formatado

# 4. Tests OK
make test
✅ Testes unitários: PASSED
✅ Testes de integração: PASSED
✅ Testes Behat: PASSED

# 5. Coverage OK
make test-coverage
✅ Cobertura: ≥ 80%

# 6. Mensagem de commit preparada
✅ Formato: <type>(<scope>): <description>
✅ Descrição clara e concisa

# 7. Se tudo estiver OK → COMMIT
git add .
git commit -m "feat(reservation): adiciona suplemento single para 1 participante

Implementa a regra de negócio de +30% no preço quando há um único participante.
Testes unitários e de integração adicionados.
Cobertura: 85%

Closes #42
"
```

---

## Exemplos de workflow completo

### Workflow 1: Nova funcionalidade

```bash
# 1. Desenvolvimento TDD
vim tests/Unit/Service/ReservationServiceTest.php  # RED
vim src/Service/ReservationService.php             # GREEN
make test-unit                                     # ✅

# 2. Qualidade
make cs-fix                                        # Auto-format
make phpstan                                       # ✅ Nível 10

# 3. Testes completos
make test                                          # ✅ Todos passam

# 4. Cobertura
make test-coverage                                 # ✅ 85%

# 5. Commit
git add .
git commit -m "feat(reservation): adiciona cálculo de preço com opções

Implementa o cálculo do preço total incluindo:
- Preço base × nº de participantes
- Suplemento single se 1 participante
- Opções pagas (seguro, etc.)

Testes: 12 testes adicionados (85% de cobertura)
PHPStan: nível 10 OK

Closes #45
"
```

### Workflow 2: Correção de bug

```bash
# 1. Teste de não regressão (RED)
vim tests/Unit/ValueObject/MoneyTest.php
make test-unit                                     # ❌ Failed (esperado)

# 2. Fix (GREEN)
vim src/ValueObject/Money.php
make test-unit                                     # ✅ Passed

# 3. Qualidade
make quality                                       # ✅ OK

# 4. Commit
git commit -m "fix(value-object): corrige o arredondamento em Money::multiply

O cálculo multiply() arredondava os centavos incorretamente,
causando diferenças de preço de 0,01 €.

Adição de round() com PHP_ROUND_HALF_UP.

Fixes #67
"
```

---

## Em caso de problema

### Os testes falham

```bash
# Identificar o teste que falha
make test-unit --verbose

# Depurar
docker compose exec php bin/phpunit --filter=testMethodName --debug

# Verificar as fixtures
docker compose exec php bin/console doctrine:fixtures:load --env=test
```

### PHPStan falha

```bash
# Ver os erros detalhados
make phpstan --verbose

# Analisar um arquivo específico
docker compose exec php vendor/bin/phpstan analyse src/Service/ReservationService.php -l 8
```

### Cobertura muito baixa

```bash
# Ver os arquivos não cobertos
make test-coverage

# Adicionar os testes ausentes
vim tests/Unit/[ClassToTest]Test.php
```

---

## Comando tudo em um

```bash
# Script que faz tudo (adicionar ao Makefile)
make pre-commit
```

```makefile
# Makefile
.PHONY: pre-commit
pre-commit: ## Validação completa antes do commit
	@echo "🔍 PHPStan..."
	@$(MAKE) phpstan
	@echo "✅ PHPStan OK"
	@echo ""
	@echo "🎨 CS-Fixer..."
	@$(MAKE) cs-fix
	@echo "✅ Código formatado"
	@echo ""
	@echo "🧪 Tests..."
	@$(MAKE) test
	@echo "✅ Tests OK"
	@echo ""
	@echo "📊 Coverage..."
	@$(MAKE) test-coverage
	@echo "✅ Coverage OK"
	@echo ""
	@echo "🐳 Hadolint..."
	@$(MAKE) hadolint || true
	@echo ""
	@echo "🎉 Pronto para o commit!"
```

Uso:
```bash
make pre-commit && git commit
```

---

## Lembretes importantes

### ⚠️ NUNCA fazer commit de

- ❌ Testes que falham
- ❌ Código que não compila
- ❌ Erros do PHPStan nível 10
- ❌ Segredos/senhas em texto claro
- ❌ Arquivos `.env` (exceto `.env.dist`)
- ❌ Código comentado (excluir, não comentar)
- ❌ `var_dump()`, `dd()`, `console.log()`
- ❌ `//TODO` sem ticket associado
- ❌ Código não formatado (CS-Fixer)

### ✅ Sempre fazer commit de

- ✅ Testes que passam
- ✅ Código formatado (PER-CS 3.0)
- ✅ PHPStan nível 10 OK
- ✅ Documentação atualizada
- ✅ Mensagem de commit clara
- ✅ Cobertura ≥ 80%

---

**Tempo estimado para este checklist:** 2-5 minutos

**Se levar mais de 5 minutos:** provavelmente há um problema a corrigir antes do commit.
