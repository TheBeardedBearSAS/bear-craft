# Checklist: Before Each Commit

> **Mandatory before git commit** - Guarantee code quality
> Reference: `${CLAUDE_PLUGIN_ROOT}/references/symfony/testing.md`, `${CLAUDE_PLUGIN_ROOT}/references/symfony/coding-standards.md`

## Quick command

```bash
# Validate everything with one command
make quality && make test

# Or if no Makefile is available:
composer phpstan && composer cs-fix && docker compose exec php bin/phpunit
```

---

## 1. Automated tests

### ✅ All tests pass

```bash
# Unit tests
make test-unit
# or: docker compose exec php bin/phpunit --testsuite=unit

# Integration tests
make test-integration
# or: docker compose exec php bin/phpunit --testsuite=integration

# Behat tests (BDD)
make test-behat
# or: docker compose exec php vendor/bin/behat

# ALL tests
make test
```

**Success criteria:**
- ✅ All tests pass (0 failed)
- ✅ No skipped tests (unless for a valid reason)
- ✅ No warnings

**If failure:**
- ❌ Do NOT commit
- 🔧 Fix the tests or the code
- 🔁 Run the tests again

---

## 2. Static analysis (PHPStan)

### ✅ PHPStan level 10 with no errors

```bash
make phpstan
# or: docker compose exec php vendor/bin/phpstan analyse
```

**Success criteria:**
- ✅ 0 PHPStan level 10 errors
- ✅ Correct types everywhere
- ✅ No dead code detected

**Common errors to check:**
```php
// ❌ Missing type
public function calculate($amount) { }

// ✅ Explicit type
public function calculate(Money $amount): Money { }

// ❌ Untyped array
/** @var array */
private $items;

// ✅ Typed array
/** @var array<int, Participant> */
private array $participants;
```

**If failure:**
- 🔧 Add the missing types
- 🔧 Fix type inconsistencies
- 📖 Reference: `${CLAUDE_PLUGIN_ROOT}/references/symfony/coding-standards.md`

---

## 3. Coding Standards (PHP CS Fixer)

### ✅ Code formatted to PER-CS 3.0

```bash
make cs-fix
# or: docker compose exec php vendor/bin/php-cs-fixer fix
```

**Success criteria:**
- ✅ Code formatted automatically
- ✅ PER-CS 3.0 respected
- ✅ No trailing whitespace
- ✅ Consistent indentation (4 spaces)

**Automatic checks:**
- Strict type declaration (`declare(strict_types=1);`)
- Imports sorted alphabetically
- Blank line before `return`
- No unnecessary `else`
- `final` on all classes

**If failure:**
- ✅ The fixer corrects automatically
- ✅ Check the changes with `git diff`
- ✅ Commit the style fixes

---

## 4. Docker (Hadolint)

### ✅ Valid Dockerfile (if modified)

```bash
make hadolint
# or: docker run --rm -i hadolint/hadolint < Dockerfile
```

**Success criteria:**
- ✅ No Hadolint errors
- ✅ Docker best practices respected
- ✅ Images with a pinned version (no `:latest`)

**Key checks:**
```dockerfile
# ❌ Unpinned version
FROM php:fpm

# ✅ Explicit version
FROM php:8.5-fpm-alpine

# ❌ apt-get without cleanup
RUN apt-get install -y curl

# ✅ Cleanup in the same layer
RUN apt-get update && apt-get install -y curl \
    && rm -rf /var/lib/apt/lists/*
```

**If failure:**
- 🔧 Fix the Dockerfile
- 📖 Reference: `${CLAUDE_PLUGIN_ROOT}/references/symfony/coding-standards.md` (Docker section)

---

## 5. Test coverage

### ✅ Minimum 80% coverage

```bash
make test-coverage
# or: docker compose exec php bin/phpunit --coverage-html build/coverage

# Open the report
open build/coverage/index.html
```

**Success criteria:**
- ✅ Overall coverage ≥ 80%
- ✅ New classes/methods tested
- ✅ Main branches covered

**If coverage < 80%:**
- ⚠️ Acceptable if:
  - Untouched legacy code
  - Simple getters/setters
  - Configuration/bootstrap
- ❌ Not acceptable if:
  - Untested new business logic
  - Untested new public methods

**Actions:**
- 🔧 Add the missing unit tests
- 🔧 Add integration tests if needed
- 📖 Reference: `${CLAUDE_PLUGIN_ROOT}/references/symfony/testing.md`

---

## 6. Commit message (Conventional Commits)

### ✅ Message follows the convention

```bash
# Format:
<type>(<scope>): <description>

[optional body]

[optional footer]
```

**Allowed types:**
- `feat`: New feature
- `fix`: Bug fix
- `refactor`: Refactoring (no functional change)
- `test`: Adding/modifying tests
- `docs`: Documentation only
- `style`: Formatting (no code change)
- `perf`: Performance improvement
- `chore`: Technical tasks (deps, config, etc.)

**VALID examples:**

```bash
feat(reservation): add single supplement for 1 participant

Implements the business rule of +30% on the price when there is only one participant.

Closes #42
```

```bash
fix(participant): fix minimum age validation

Adds the check that the participant is an adult (≥18 years old).

BREAKING CHANGE: Underage participants are no longer accepted.
```

```bash
test(reservation): add total price calculation tests

Covers the cases:
- 1 participant (with supplement)
- 2+ participants (without supplement)
- With paid options
```

```bash
refactor(value-object): extract Money into a VO

Replaces int/float with the Money object to avoid calculation
errors on amounts.
```

**INVALID examples:**

```bash
❌ "update code"  (too vague)
❌ "fix bug"      (which bug?)
❌ "WIP"          (don't commit WIP)
❌ "update"       (type missing)
```

**Rules:**
- Description in English (code in English)
- Imperative present ("add", not "added")
- Lowercase first letter
- No trailing period
- Max 72 characters for the first line
- Detailed body if needed (after a blank line)

**If non-compliant:**
- 🔧 Reword the message
- 📖 Reference: https://www.conventionalcommits.org/

---

## 7. Documentation (if applicable)

### ✅ Documentation updated

**Check if needed:**
- [ ] README.md updated (new feature, API change)
- [ ] Complete PHPDoc on public methods
- [ ] ADR (Architecture Decision Record) if a significant decision
- [ ] CHANGELOG.md updated (if versioning)

**Examples that require documentation:**
- New API route
- New CLI command
- Config change (env vars, services.yaml)
- Breaking change

**If documentation is missing:**
- 🔧 Add the required documentation
- 📖 Reference: `${CLAUDE_PLUGIN_ROOT}/references/symfony/coding-standards.md`

---

## 8. Security & GDPR (if personal data)

### ✅ Security/GDPR compliance

**If the commit touches personal data:**
- [ ] Data encrypted in the database (`doctrine-encrypt-bundle`)
- [ ] Strict input validation
- [ ] No sensitive data in logs
- [ ] GDPR consent for any new collection
- [ ] No plaintext secrets (`.env`, never commit)

**Check:**
```bash
# Look for potential secrets
git diff --cached | grep -i 'password\|secret\|api_key'

# No committed .env
git diff --cached --name-only | grep '.env$'
```

**If a violation is detected:**
- ❌ Do NOT commit
- 🔧 Remove the secrets
- 🔧 Use environment variables
- 📖 Reference: `${CLAUDE_PLUGIN_ROOT}/references/symfony/security.md`

---

## Final checklist before commit

```bash
# 1. Clean status
git status

# 2. Diff review
git diff --cached

# 3. Quality OK
make quality
✅ PHPStan: 0 errors
✅ CS-Fixer: Code formatted

# 4. Tests OK
make test
✅ Unit tests: PASSED
✅ Integration tests: PASSED
✅ Behat tests: PASSED

# 5. Coverage OK
make test-coverage
✅ Coverage: ≥ 80%

# 6. Commit message ready
✅ Format: <type>(<scope>): <description>
✅ Clear and concise description

# 7. If all OK → COMMIT
git add .
git commit -m "feat(reservation): add single supplement for 1 participant

Implements the business rule of +30% on the price when there is only one participant.
Unit and integration tests added.
Coverage: 85%

Closes #42
"
```

---

## Full workflow examples

### Workflow 1: New feature

```bash
# 1. TDD development
vim tests/Unit/Service/ReservationServiceTest.php  # RED
vim src/Service/ReservationService.php             # GREEN
make test-unit                                     # ✅

# 2. Quality
make cs-fix                                        # Auto-format
make phpstan                                       # ✅ Level 10

# 3. Full test run
make test                                          # ✅ All pass

# 4. Coverage
make test-coverage                                 # ✅ 85%

# 5. Commit
git add .
git commit -m "feat(reservation): add price calculation with options

Implements the total price calculation including:
- Base price × number of participants
- Single supplement if 1 participant
- Paid options (insurance, etc.)

Tests: 12 tests added (85% coverage)
PHPStan: level 10 OK

Closes #45
"
```

### Workflow 2: Bug fix

```bash
# 1. Regression test (RED)
vim tests/Unit/ValueObject/MoneyTest.php
make test-unit                                     # ❌ Failed (expected)

# 2. Fix (GREEN)
vim src/ValueObject/Money.php
make test-unit                                     # ✅ Passed

# 3. Quality
make quality                                       # ✅ OK

# 4. Commit
git commit -m "fix(value-object): fix rounding in Money::multiply

The multiply() calculation rounded cents incorrectly,
causing price discrepancies of €0.01.

Added round() with PHP_ROUND_HALF_UP.

Fixes #67
"
```

---

## Troubleshooting

### Tests fail

```bash
# Identify the failing test
make test-unit --verbose

# Debug
docker compose exec php bin/phpunit --filter=testMethodName --debug

# Check the fixtures
docker compose exec php bin/console doctrine:fixtures:load --env=test
```

### PHPStan fails

```bash
# Show detailed errors
make phpstan --verbose

# Analyze a specific file
docker compose exec php vendor/bin/phpstan analyse src/Service/ReservationService.php -l 8
```

### Coverage too low

```bash
# Show uncovered files
make test-coverage

# Add the missing tests
vim tests/Unit/[ClassToTest]Test.php
```

---

## All-in-one command

```bash
# Script that does everything (to add to the Makefile)
make pre-commit
```

```makefile
# Makefile
.PHONY: pre-commit
pre-commit: ## Full validation before commit
	@echo "🔍 PHPStan..."
	@$(MAKE) phpstan
	@echo "✅ PHPStan OK"
	@echo ""
	@echo "🎨 CS-Fixer..."
	@$(MAKE) cs-fix
	@echo "✅ Code formatted"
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
	@echo "🎉 Ready to commit!"
```

Usage:
```bash
make pre-commit && git commit
```

---

## Important reminders

### ⚠️ NEVER commit

- ❌ Failing tests
- ❌ Code that does not compile
- ❌ PHPStan level 10 errors
- ❌ Plaintext secrets/passwords
- ❌ `.env` files (except `.env.dist`)
- ❌ Commented-out code (delete it, don't comment it)
- ❌ `var_dump()`, `dd()`, `console.log()`
- ❌ `//TODO` without an associated ticket
- ❌ Unformatted code (CS-Fixer)

### ✅ Always commit

- ✅ Passing tests
- ✅ Formatted code (PER-CS 3.0)
- ✅ PHPStan level 10 OK
- ✅ Documentation up to date
- ✅ Clear commit message
- ✅ Coverage ≥ 80%

---

**Estimated time for this checklist:** 2-5 minutes

**If it takes more than 5 minutes:** there is probably a problem to fix before committing.
