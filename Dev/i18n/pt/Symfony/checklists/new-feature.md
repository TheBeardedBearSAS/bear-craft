# Checklist: Nova funcionalidade

> **Processo completo** para implementar uma nova funcionalidade
> Referência: `.claude/references/symfony/architecture.md`, `.claude/references/symfony/testing.md`

## Visão geral

```
1. ANÁLISE (30 min)     → Template: .claude/templates/analysis.md
2. TDD RED (1h)         → Template: .claude/templates/test-*.md
3. TDD GREEN (2h)       → Templates: .claude/templates/*.md
4. TDD REFACTOR (1h)    → Princípios SOLID
5. VALIDAÇÃO (30 min)   → Checklist pre-commit
```

**Tempo total estimado:** 5 horas para uma funcionalidade média

---

## Fase 1: Análise pré-implementação

### ✅ Análise completa documentada

**Template:** `.claude/templates/analysis.md`

```bash
# Criar o documento de análise
vim docs/analysis/[YYYY-MM-DD]-[feature-name].md
```

**Conteúdo obrigatório:**
- [ ] **Objetivo de negócio** claramente definido
- [ ] **Critérios de aceitação** (3-5 critérios testáveis)
- [ ] **Arquivos impactados** (novos + modificados)
- [ ] **Impactos identificados:**
  - [ ] Breaking changes (sim/não + detalhes)
  - [ ] Migração do banco de dados (sim/não + script)
  - [ ] Desempenho (benchmarks se necessário)
  - [ ] RGPD (dados pessoais + criptografia)
- [ ] **Riscos + mitigações** (tabela)
- [ ] **Abordagem TDD** (testes a escrever ANTES)
- [ ] **Validação** (revisão da equipe)

**Exemplo concreto:**
```markdown
# Análise: Suplemento single em reservas

## Objetivo
Adicionar um suplemento de 30% sobre o preço total se a reserva
contiver apenas um participante.

## Critérios de aceitação
- [ ] 1 participante → preço × 1.30
- [ ] 2+ participantes → sem suplemento
- [ ] Detalhamento exibido no resumo
- [ ] Email de confirmação inclui o detalhamento

## Arquivos impactados
Novos:
- tests/Unit/Service/PrixCalculatorServiceTest.php

Modificados:
- src/Service/PrixCalculatorService.php
- src/Entity/Reservation.php
- templates/emails/confirmation_client.html.twig

## Impactos
- Breaking changes: NÃO
- Migração do banco de dados: NÃO
- Desempenho: OK (cálculo simples)
- RGPD: NÃO (sem dados pessoais)

## Testes TDD
1. it_applies_single_supplement_when_one_participant()
2. it_does_not_apply_supplement_when_multiple_participants()
3. it_calculates_correct_total_with_supplement()
```

**Validação antes de prosseguir:**
- [ ] Análise revisada por pelo menos 1 pessoa
- [ ] Abordagem técnica validada
- [ ] Testes TDD definidos

---

## Fase 2: TDD - RED (Testes que falham)

### ✅ Testes escritos ANTES da implementação

**Templates:**
- `.claude/templates/test-unit.md`
- `.claude/templates/test-integration.md`
- `.claude/templates/test-behat.md`

### 2.1 Testes unitários

```bash
# Criar o teste ANTES do código
vim tests/Unit/Service/PrixCalculatorServiceTest.php
```

```php
<?php
// Teste que vai falhar (a classe ainda não existe)

class PrixCalculatorServiceTest extends TestCase
{
    #[Test]
    public function it_applies_single_supplement_when_one_participant(): void
    {
        // ARRANGE
        $calculator = new PrixCalculatorService();
        $reservation = $this->createReservation(1); // 1 participant

        // ACT
        $total = $calculator->calculate($reservation);

        // ASSERT
        $basePrice = 1000.00;
        $expectedWithSupplement = 1300.00; // +30%
        $this->assertEquals($expectedWithSupplement, $total->toEuros());
    }
}
```

**Executar o teste (deve FALHAR):**
```bash
make test-unit
# ❌ Class PrixCalculatorService not found (ESPERADO)
```

### 2.2 Testes de integração

```bash
vim tests/Integration/Controller/ReservationControllerTest.php
```

```php
#[Test]
public function it_calculates_price_with_single_supplement(): void
{
    // ARRANGE
    $client = static::createClient();
    $sejour = $this->createSejour(1000.00); // Preço base

    // ACT
    $client->request('POST', '/api/reservation/create', [
        'sejour_id' => $sejour->getId(),
        'participants' => [
            ['nom' => 'Dupont', 'prenom' => 'Jean', 'date_naissance' => '1990-01-15'],
        ],
    ]);

    // ASSERT
    $response = json_decode($client->getResponse()->getContent(), true);
    $this->assertEquals(1300.00, $response['montant_total']);
}
```

### 2.3 Testes BDD (Behat)

```bash
vim features/reservation_pricing.feature
```

```gherkin
Scenario: Suplemento single para 1 participante
  Given uma estadia de "1000.00" €
  When eu reservo com "1" participante
  Then o valor total é de "1300.00 €"
  And eu vejo o detalhe "Suplemento single: +300.00 €"
```

**Executar todos os testes (TODOS devem FALHAR):**
```bash
make test
# ❌ Todos os testes falham (ESPERADO - fase RED)
```

**Checklist da fase RED:**
- [ ] Testes unitários escritos e falhando
- [ ] Testes de integração escritos e falhando
- [ ] Testes Behat escritos e falhando
- [ ] Pelo menos 3 testes por funcionalidade
- [ ] Testes cobrem os casos nominais + erros
- [ ] Commit dos testes (mesmo falhando)

```bash
git add tests/ features/
git commit -m "test(reservation): adiciona testes do suplemento single (RED)

Testes TDD da fase RED para a funcionalidade de suplemento single.
Todos os testes falham porque a implementação ainda não existe.

- Testes unitários: PrixCalculatorServiceTest
- Testes de integração: ReservationControllerTest
- Testes BDD: reservation_pricing.feature

Ref: #42
"
```

---

## Fase 3: TDD - GREEN (Implementação mínima)

### ✅ Implementar o estritamente necessário para os testes passarem

**Templates:**
- `.claude/templates/value-object.md`
- `.claude/templates/service.md`
- `.claude/templates/aggregate-root.md`

### 3.1 Implementar o código de negócio

```bash
# Criar o serviço
vim src/Service/PrixCalculatorService.php
```

```php
<?php

declare(strict_types=1);

namespace App\Service;

use App\Entity\Reservation;
use App\ValueObject\Money;

final readonly class PrixCalculatorService
{
    private const SUPPLEMENT_SINGLE_PERCENT = 30;

    public function calculate(Reservation $reservation): Money
    {
        $basePrice = $reservation->getSejour()->getPrixTtc();
        $nbParticipants = $reservation->getNbParticipants();

        $total = $basePrice->multiply($nbParticipants);

        // Suplemento single se houver apenas 1 participante
        if ($nbParticipants === 1) {
            $supplement = $total->multiply(self::SUPPLEMENT_SINGLE_PERCENT / 100);
            $total = $total->add($supplement);
        }

        return $total;
    }
}
```

### 3.2 Integrar no aggregate

```bash
vim src/Entity/Reservation.php
```

```php
public function calculerMontantTotal(): void
{
    $calculator = new PrixCalculatorService(); // TODO: inject via service
    $total = $calculator->calculate($this);
    $this->montantTotalCents = $total->toCents();
}
```

### 3.3 Executar os testes (devem PASSAR)

```bash
make test
# ✅ Todos os testes passam (fase GREEN)
```

**Se os testes falharem:**
- 🔧 Depurar o teste que falha
- 🔧 Corrigir a implementação
- 🔁 Executar novamente até ficar GREEN

**Checklist da fase GREEN:**
- [ ] Todos os testes unitários passam
- [ ] Todos os testes de integração passam
- [ ] Todos os testes Behat passam
- [ ] Implementação mínima (sem sobre-engenharia)
- [ ] Sem código morto
- [ ] Commit da implementação

```bash
git add src/
git commit -m "feat(reservation): implementa suplemento single (GREEN)

Implementação mínima para os testes TDD passarem.

Lógica:
- 1 participante → preço × 1.30
- 2+ participantes → sem suplemento

Tests: ✅ 8/8 passed

Ref: #42
"
```

---

## Fase 4: TDD - REFACTOR (Melhoria do código)

### ✅ Melhorar o código sem alterar o comportamento

**Princípios a aplicar:**
- SOLID (Single Responsibility, Open/Closed, etc.)
- DRY (Don't Repeat Yourself)
- KISS (Keep It Simple, Stupid)
- Clean Code

### 4.1 Refactoring: Injeção de dependências

**ANTES (acoplamento forte):**
```php
public function calculerMontantTotal(): void
{
    $calculator = new PrixCalculatorService(); // ❌ New dentro do método
    $total = $calculator->calculate($this);
}
```

**DEPOIS (injeção):**
```php
// Reservation.php
public function calculerMontantTotal(PrixCalculatorService $calculator): void
{
    $total = $calculator->calculate($this);
    $this->montantTotalCents = $total->toCents();
}

// ReservationService.php
public function __construct(
    private readonly PrixCalculatorService $calculator
) {}

public function createReservation(array $data): Reservation
{
    // ...
    $reservation->calculerMontantTotal($this->calculator);
}
```

### 4.2 Refactoring: Extrair um Value Object

**ANTES (primitive obsession):**
```php
private const SUPPLEMENT_SINGLE_PERCENT = 30;

$supplement = $total->multiply(self::SUPPLEMENT_SINGLE_PERCENT / 100);
```

**DEPOIS (Value Object):**
```php
final readonly class SupplementRate
{
    public static function single(): self
    {
        return new self(30); // 30%
    }

    private function __construct(private int $percent) {}

    public function apply(Money $amount): Money
    {
        return $amount->multiply($this->percent / 100);
    }
}

// Uso
$supplement = SupplementRate::single()->apply($total);
```

### 4.3 Executar os testes (devem CONTINUAR PASSANDO)

```bash
make test
# ✅ Todos os testes passam (sem regressão)
```

**Checklist da fase REFACTOR:**
- [ ] Testes continuam passando (sem regressão)
- [ ] Código mais legível/manutenível
- [ ] Princípios SOLID respeitados
- [ ] Sem duplicação
- [ ] Nomes expressivos (métodos, variáveis)
- [ ] Complexidade reduzida
- [ ] PHPStan nível 10 OK
- [ ] Commit do refactoring

```bash
git add src/
git commit -m "refactor(reservation): melhora PrixCalculatorService (REFACTOR)

Refactoring TDD sem alteração de comportamento:

- Injeção de dependências (sem new)
- Extração do Value Object SupplementRate
- Melhor separação de responsabilidades

Tests: ✅ 8/8 passed (sem regressão)
PHPStan: nível 10 OK

Ref: #42
"
```

---

## Fase 5: Validação final

### ✅ Checklist completo antes do merge

### 5.1 Qualidade do código

```bash
# PHPStan
make phpstan
# ✅ Nível 10, 0 erros

# CS-Fixer
make cs-fix
# ✅ Código formatado PER-CS 3.0

# Hadolint (se o Dockerfile foi modificado)
make hadolint
# ✅ Sem erros
```

### 5.2 Testes completos

```bash
# Todos os testes
make test
# ✅ Todos passam

# Coverage
make test-coverage
# ✅ Coverage ≥ 80%
```

**Verificar o relatório de cobertura:**
```bash
open build/coverage/index.html
```

- [ ] Novas classes/métodos ≥ 80% cobertos
- [ ] Ramos principais testados
- [ ] Casos de erro testados

### 5.3 Clean Architecture respeitada

**Verificar a estrutura:**
```
src/
├── Domain/               # Entidades, Value Objects, Events
│   ├── Entity/
│   ├── ValueObject/
│   ├── Event/
│   └── Exception/
├── Application/          # Use cases, Services
│   └── Service/
└── Infrastructure/       # Repositories, Controllers
    ├── Repository/
    └── Controller/
```

**Checklist de arquitetura:**
- [ ] Domain não depende de NADA
- [ ] Application depende apenas de Domain
- [ ] Infrastructure depende de Domain + Application
- [ ] Sem acoplamento circular
- [ ] Interfaces em Domain, implementações em Infrastructure

### 5.4 SOLID respeitado

#### Single Responsibility Principle
- [ ] Cada classe tem UMA única responsabilidade
- [ ] Cada método faz UMA única coisa

#### Open/Closed Principle
- [ ] Extensível sem modificar o código existente
- [ ] Usa interfaces/classes abstratas para extensão

#### Liskov Substitution Principle
- [ ] As implementações respeitam o contrato
- [ ] Sem surpresas nas subclasses

#### Interface Segregation Principle
- [ ] Interfaces pequenas e focadas
- [ ] Sem interfaces "faz-tudo"

#### Dependency Inversion Principle
- [ ] Depende de abstrações (interfaces)
- [ ] Sem dependências concretas

### 5.5 Documentação

- [ ] PHPDoc completo nos métodos públicos
- [ ] README.md atualizado (se API pública)
- [ ] CHANGELOG.md atualizado
- [ ] ADR se houver decisão arquitetural importante

**Exemplo de PHPDoc:**
```php
/**
 * Calcula o preço total de uma reserva
 *
 * Aplica as regras de negócio:
 * - Preço base × número de participantes
 * - Suplemento single (+30%) se houver apenas 1 participante
 * - Opções pagas
 *
 * @param Reservation $reservation Reserva a calcular
 * @return Money Valor total com impostos
 *
 * @throws ReservationInvalideException Se a reserva não tiver participantes
 */
public function calculate(Reservation $reservation): Money
{
    // ...
}
```

### 5.6 Segurança e RGPD

**Se houver dados pessoais:**
- [ ] Criptografia no banco (`doctrine-encrypt-bundle`)
- [ ] Validação estrita das entradas
- [ ] Sem dados sensíveis nos logs
- [ ] Consentimento RGPD
- [ ] Prazo de retenção definido

**Se houver exposição de API:**
- [ ] Autenticação/Autorização
- [ ] Rate limiting
- [ ] Validação de entradas
- [ ] Sanitização de saídas
- [ ] CORS configurado

---

## Phase 6: Pull Request

### ✅ Criar uma PR de qualidade

```bash
# Push da branch
git push origin feature/supplement-single

# Criar a PR (via GitHub/GitLab)
```

**Template de PR:**
```markdown
## Descrição

Adiciona um suplemento de 30% sobre o preço total das reservas
com um único participante (quarto single).

## Motivação

Alinhamento com a política de preços dos hotéis parceiros.

## Alterações

- ✅ `PrixCalculatorService`: Cálculo do suplemento
- ✅ `Reservation::calculerMontantTotal()`: Usa o serviço
- ✅ `SupplementRate` Value Object: Encapsula a taxa
- ✅ Templates de email: Exibição do detalhamento

## Testes

- ✅ 8 testes unitários (100% de cobertura)
- ✅ 3 testes de integração
- ✅ 2 cenários Behat

**Cobertura:** 85% (+5%)

## Checklist

- [x] Testes passam
- [x] PHPStan nível 10 OK
- [x] Código formatado (PER-CS 3.0)
- [x] Documentação atualizada
- [x] Sem breaking changes
- [x] Migração do banco: N/A
- [x] RGPD: N/A

## Capturas de tela

[Capturas de tela se houver UI]

## Fecha

Closes #42
```

**Checklist da PR:**
- [ ] Título claro e conciso
- [ ] Descrição completa
- [ ] Link para o ticket/issue
- [ ] Capturas de tela se houver UI
- [ ] Testes passam no CI/CD
- [ ] Revisores atribuídos
- [ ] Labels apropriadas

---

## Exemplo completo: Funcionalidade "Opções pagas"

### Step 1: Análise (30 min)

```markdown
# Análise: Opções pagas em reservas

## Objetivo
Permitir adicionar opções pagas (seguro, bagagem extra)
às reservas.

## Critérios de aceitação
- [ ] Adição de opções via formulário
- [ ] Preço total inclui as opções
- [ ] Email de confirmação lista as opções
- [ ] Admin pode gerenciar as opções disponíveis

## Arquivos impactados
Novos:
- src/Entity/OptionReservation.php
- src/Form/OptionType.php
- tests/Unit/Entity/OptionReservationTest.php

Modificados:
- src/Entity/Reservation.php (relação OneToMany)
- src/Service/PrixCalculatorService.php (cálculo com opções)
- templates/reservation/index.html.twig (formulário)

## Migração do banco de dados
```sql
CREATE TABLE option_reservation (
    id INT AUTO_INCREMENT PRIMARY KEY,
    reservation_id INT NOT NULL,
    libelle VARCHAR(255) NOT NULL,
    prix_ttc_cents INT NOT NULL,
    FOREIGN KEY (reservation_id) REFERENCES reservation(id) ON DELETE CASCADE
);
```

## Testes TDD
1. it_adds_option_to_reservation()
2. it_calculates_total_with_options()
3. it_removes_option_from_reservation()
```

### Step 2: TDD RED (1h)

```bash
# Testes unitários
vim tests/Unit/Entity/ReservationTest.php

# Testes de integração
vim tests/Integration/Service/ReservationServiceTest.php

# Testes Behat
vim features/reservation_options.feature

# Executar (devem falhar)
make test
# ❌ 12 tests failed (ESPERADO)

# Commit
git commit -m "test(reservation): adiciona testes de opções pagas (RED)"
```

### Step 3: TDD GREEN (2h)

```bash
# Migration
docker compose exec php bin/console make:migration
vim migrations/Version20YYMMDDHHMMSS.php
docker compose exec php bin/console doctrine:migrations:migrate

# Entidade
vim src/Entity/OptionReservation.php

# Relação
vim src/Entity/Reservation.php

# Serviço
vim src/Service/PrixCalculatorService.php

# Executar (devem passar)
make test
# ✅ 12/12 tests passed

# Commit
git commit -m "feat(reservation): implementa opções pagas (GREEN)"
```

### Step 4: TDD REFACTOR (1h)

```bash
# Extrair Value Object
vim src/ValueObject/OptionPrice.php

# Injeção de dependências
vim src/Service/PrixCalculatorService.php

# Executar (devem continuar passando)
make test
# ✅ 12/12 tests passed

# Commit
git commit -m "refactor(reservation): melhora a gestão de opções (REFACTOR)"
```

### Step 5: Validation (30 min)

```bash
# Qualidade
make quality
# ✅ PHPStan + CS-Fixer OK

# Coverage
make test-coverage
# ✅ 88%

# Checklist pre-commit
make pre-commit
# ✅ Tudo OK
```

### Step 6: PR

```bash
git push origin feature/options-payantes
# Criar a PR no GitHub/GitLab
```

---

## Tempos estimados por tamanho de funcionalidade

| Tamanho | Análise | TDD RED | TDD GREEN | REFACTOR | Validação | Total |
|--------|---------|---------|-----------|----------|------------|-------|
| **Pequena** (1 arquivo) | 15 min | 30 min | 1h | 30 min | 15 min | **2h30** |
| **Média** (3-5 arquivos) | 30 min | 1h | 2h | 1h | 30 min | **5h** |
| **Grande** (10+ arquivos) | 1h | 2h | 4h | 2h | 1h | **10h** |

---

## Checklist final

- [ ] Fase 1: Análise documentada e validada
- [ ] Fase 2: Testes escritos (RED)
- [ ] Fase 3: Implementação mínima (GREEN)
- [ ] Fase 4: Refactoring SOLID (REFACTOR)
- [ ] Fase 5: Validação completa (qualidade + testes)
- [ ] Fase 6: PR criada e revisada

**Se todas as caixas estiverem marcadas → MERGE!** 🎉
