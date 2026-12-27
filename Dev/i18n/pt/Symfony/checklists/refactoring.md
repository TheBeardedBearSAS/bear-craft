# Checklist: Refactoring seguro

> **Melhorar o código sem quebrá-lo** - Refactoring com rede de segurança
> Referência: `.claude/references/symfony/coding-standards.md`, `.claude/references/symfony/testing.md`

## O que é um refactoring?

**Refactoring =** Melhorar a estrutura interna do código **SEM** alterar o seu comportamento externo

### ✅ Refactoring (OK)
- Renomear uma variável para maior clareza
- Extrair um método para reduzir a complexidade
- Mover código para organizar melhor
- Simplificar uma condição
- Eliminar duplicação

### ❌ Não é um refactoring (é uma feature/fix)
- Adicionar um novo comportamento
- Corrigir um bug
- Alterar a lógica de negócio
- Modificar a API pública

---

## Princípio fundamental: Rede de segurança

**ANTES de refatorar:**
```bash
# 1. Garantir que TODOS os testes passam
make test
# ✅ Todos os testes devem estar verdes

# 2. Commit do estado estável
git commit -m "chore: estado estável antes do refactoring"
```

**DURANTE o refactoring:**
```bash
# Executar os testes após CADA pequena alteração
make test
# ✅ Se vermelho → desfazer a alteração
```

**DEPOIS do refactoring:**
```bash
# Verificar que nada mudou no comportamento
make test
# ✅ Todos os testes devem continuar passando
```

---

## Fase 1: Preparação

### ✅ Estado estável verificado

**1. Todos os testes passam**
```bash
make test
```

**Resultado esperado:**
```
✅ Testes unitários: 45 passed
✅ Testes de integração: 12 passed
✅ Testes Behat: 8 scenarios passed
```

**Se os testes falharem:**
- ❌ NÃO refatorar
- 🔧 Corrigir os testes primeiro
- ✅ Recomeçar quando tudo estiver verde

**2. Cobertura suficiente**
```bash
make test-coverage
```

**Critério:**
- ✅ Cobertura ≥ 80% no código a refatorar
- ⚠️ Se < 80% → Adicionar testes ANTES de refatorar

**Por quê?** Os testes são a rede de segurança. Sem testes, refatora-se às cegas.

**3. Commit de segurança**
```bash
git add .
git commit -m "chore: estado estável antes do refactoring

Todos os testes passam.
Cobertura: 85%

Pronto para um refactoring seguro.
"
```

---

## Fase 2: Análise do código a refatorar

### ✅ Identificar os "code smells"

#### Code Smell 1: Método longo demais

**Sintoma:**
- Método > 20 linhas
- Faz várias coisas
- Difícil de entender

**Exemplo:**
```php
// ❌ Método longo demais (47 linhas)
public function createReservation(array $data): Reservation
{
    // Validação
    if (empty($data['email'])) {
        throw new InvalidArgumentException('Email obrigatório');
    }
    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
        throw new InvalidArgumentException('Email inválido');
    }
    if (empty($data['participants'])) {
        throw new InvalidArgumentException('Participantes obrigatórios');
    }

    // Busca da estadia
    $sejour = $this->sejourRepository->find($data['sejour_id']);
    if (!$sejour) {
        throw new EntityNotFoundException('Estadia não encontrada');
    }

    // Verificação de disponibilidade
    $nbParticipants = count($data['participants']);
    if ($sejour->getPlacesRestantes() < $nbParticipants) {
        throw new SejourCompletException('Vagas insuficientes');
    }

    // Criação da reserva
    $reservation = new Reservation();
    $reservation->setSejour($sejour);
    $reservation->setEmailContact($data['email']);
    $reservation->setTelephoneContact($data['telephone']);

    // Adição dos participantes
    foreach ($data['participants'] as $participantData) {
        $participant = new Participant();
        $participant->setNom($participantData['nom']);
        $participant->setPrenom($participantData['prenom']);
        $participant->setDateNaissance(new \DateTimeImmutable($participantData['date_naissance']));
        $reservation->addParticipant($participant);
    }

    // Cálculo do preço
    $prixBase = $sejour->getPrixTtc();
    $total = $prixBase->multiply($nbParticipants);
    if ($nbParticipants === 1) {
        $supplement = $total->multiply(0.30);
        $total = $total->add($supplement);
    }
    $reservation->setMontantTotal($total);

    // Persistência
    $this->entityManager->persist($reservation);
    $this->entityManager->flush();

    return $reservation;
}
```

**Refactoring: Extrair métodos**
```php
// ✅ Método curto e claro (7 linhas)
public function createReservation(array $data): Reservation
{
    $this->validateData($data);

    $sejour = $this->findSejourOrFail($data['sejour_id']);
    $this->ensureAvailability($sejour, count($data['participants']));

    $reservation = $this->buildReservation($sejour, $data);
    $this->addParticipants($reservation, $data['participants']);
    $this->calculatePrice($reservation);

    $this->entityManager->persist($reservation);
    $this->entityManager->flush();

    return $reservation;
}

private function validateData(array $data): void
{
    // 5 linhas de validação
}

private function findSejourOrFail(int $sejourId): Sejour
{
    // 3 linhas
}

private function ensureAvailability(Sejour $sejour, int $nbParticipants): void
{
    // 3 linhas
}

// etc.
```

#### Code Smell 2: Duplicação (violação de DRY)

**Sintoma:**
- Mesmo código repetido várias vezes
- Copiar e colar evidente

**Exemplo:**
```php
// ❌ Duplicação
public function calculatePriceForSejour(Sejour $sejour, int $nbParticipants): Money
{
    $basePrice = $sejour->getPrixTtc();
    $total = $basePrice->multiply($nbParticipants);

    if ($nbParticipants === 1) {
        $supplement = $total->multiply(0.30);
        $total = $total->add($supplement);
    }

    return $total;
}

public function calculatePriceForReservation(Reservation $reservation): Money
{
    $basePrice = $reservation->getSejour()->getPrixTtc();
    $nbParticipants = $reservation->getNbParticipants();
    $total = $basePrice->multiply($nbParticipants);

    if ($nbParticipants === 1) {
        $supplement = $total->multiply(0.30);
        $total = $total->add($supplement);
    }

    return $total;
}
```

**Refactoring: Extrair a lógica comum**
```php
// ✅ DRY (Don't Repeat Yourself)
public function calculatePriceForSejour(Sejour $sejour, int $nbParticipants): Money
{
    return $this->calculatePrice($sejour->getPrixTtc(), $nbParticipants);
}

public function calculatePriceForReservation(Reservation $reservation): Money
{
    return $this->calculatePrice(
        $reservation->getSejour()->getPrixTtc(),
        $reservation->getNbParticipants()
    );
}

private function calculatePrice(Money $basePrice, int $nbParticipants): Money
{
    $total = $basePrice->multiply($nbParticipants);

    if ($nbParticipants === 1) {
        $supplement = $total->multiply(0.30);
        $total = $total->add($supplement);
    }

    return $total;
}
```

#### Code Smell 3: Complexidade ciclomática alta

**Sintoma:**
- `if`, `else`, `switch` em excesso
- Difícil de testar
- Difícil de entender

**Exemplo:**
```php
// ❌ Complexidade ciclomática = 8 (alta demais)
public function calculateDiscount(Reservation $reservation): Money
{
    $discount = Money::zero();

    if ($reservation->getCodePromo()) {
        $promo = $reservation->getCodePromo();

        if ($promo->getType() === 'percentage') {
            if ($promo->getPourcentage() > 0) {
                $discount = $reservation->getMontantTotal()->multiply($promo->getPourcentage() / 100);
            }
        } elseif ($promo->getType() === 'fixed') {
            if ($promo->getMontantFixe() > 0) {
                $discount = Money::fromEuros($promo->getMontantFixe());
            }
        } elseif ($promo->getType() === 'early_bird') {
            if ($reservation->getCreatedAt() < $promo->getDateLimite()) {
                $discount = $reservation->getMontantTotal()->multiply(0.10);
            }
        }
    }

    return $discount;
}
```

**Refactoring: Strategy pattern / Polimorfismo**
```php
// ✅ Complexidade reduzida + extensível
interface PromoCodeStrategy
{
    public function calculateDiscount(Reservation $reservation): Money;
}

class PercentagePromo implements PromoCodeStrategy
{
    public function calculateDiscount(Reservation $reservation): Money
    {
        return $reservation->getMontantTotal()
            ->multiply($this->pourcentage / 100);
    }
}

class FixedPromo implements PromoCodeStrategy
{
    public function calculateDiscount(Reservation $reservation): Money
    {
        return Money::fromEuros($this->montantFixe);
    }
}

class EarlyBirdPromo implements PromoCodeStrategy
{
    public function calculateDiscount(Reservation $reservation): Money
    {
        if ($reservation->getCreatedAt() < $this->dateLimite) {
            return $reservation->getMontantTotal()->multiply(0.10);
        }
        return Money::zero();
    }
}

// Uso simples
public function calculateDiscount(Reservation $reservation): Money
{
    if (!$promo = $reservation->getCodePromo()) {
        return Money::zero();
    }

    return $promo->getStrategy()->calculateDiscount($reservation);
}
```

#### Code Smell 4: Primitive Obsession

**Sintoma:**
- Uso de tipos primitivos (int, string, float) em vez de objetos de negócio
- Sem validação

**Exemplo:**
```php
// ❌ Primitive obsession
class Reservation
{
    private string $email;
    private int $prixCents;

    public function setEmail(string $email): void
    {
        $this->email = $email; // Sem validação
    }

    public function setPrix(int $cents): void
    {
        $this->prixCents = $cents; // Pode ser negativo
    }
}
```

**Refactoring: Value Objects**
```php
// ✅ Value Objects com validação
class Reservation
{
    private Email $email;
    private Money $prix;

    public function setEmail(Email $email): void
    {
        $this->email = $email; // Já validado em Email::fromString()
    }

    public function setPrix(Money $prix): void
    {
        $this->prix = $prix; // Já validado (não negativo)
    }
}
```

#### Code Smell 5: God Class

**Sintoma:**
- Classe que faz tudo
- Responsabilidades demais (violação do SRP)
- > 300 linhas

**Exemplo:**
```php
// ❌ God Class (500 lignes)
class ReservationManager
{
    public function create() {}
    public function update() {}
    public function delete() {}
    public function sendEmail() {}
    public function generatePdf() {}
    public function calculatePrice() {}
    public function validateData() {}
    public function exportCsv() {}
    // ... outros 20 métodos
}
```

**Refactoring: Separar as responsabilidades**
```php
// ✅ Single Responsibility Principle
class ReservationService         // Gestão de reservas
class ReservationMailer          // Envio de emails
class ReservationPdfGenerator    // Geração de PDF
class PrixCalculatorService      // Cálculo de preço
class ReservationValidator       // Validação
class ReservationExporter        // Exportação CSV
```

---

## Fase 3: Refactoring em passos pequenos

### ✅ Técnica: Baby Steps

**Regra de ouro:** uma única mudança por vez + testes verdes

#### Step 1: Renomear uma variável

```bash
# ANTES
git status  # Clean

# REFACTORING
vim src/Service/ReservationService.php
# Renomear $data para $reservationData (mais claro)

# TESTES
make test
# ✅ Todos passam

# COMMIT
git commit -m "refactor(reservation): renomeia a variável data para reservationData"
```

#### Step 2: Extrair um método

```bash
# REFACTORING
vim src/Service/ReservationService.php
# Extrair a validação para validateReservationData()

# TESTES
make test
# ✅ Todos passam

# COMMIT
git commit -m "refactor(reservation): extrai o método validateReservationData"
```

#### Step 3: Mover o método

```bash
# REFACTORING
vim src/Validator/ReservationValidator.php
# Mover validateReservationData() para uma classe dedicada

# TESTES
make test
# ✅ Todos passam

# COMMIT
git commit -m "refactor(reservation): move a validação para ReservationValidator"
```

**Princípio:** cada commit = código que compila + testes verdes

---

## Fase 4: Padrões de refactoring comuns

### Pattern 1: Extract Method

**Quando:** Método longo demais

```php
// ANTES
public function process(): void
{
    // 10 linhas de código A
    // 15 linhas de código B
    // 8 linhas de código C
}

// DEPOIS
public function process(): void
{
    $this->doA();
    $this->doB();
    $this->doC();
}

private function doA(): void { /* 10 linhas */ }
private function doB(): void { /* 15 linhas */ }
private function doC(): void { /* 8 linhas */ }
```

### Pattern 2: Extract Class

**Quando:** Classe com responsabilidades demais

```php
// ANTES
class ReservationService
{
    public function create() {}
    public function sendEmail() {}
    public function generatePdf() {}
}

// DEPOIS
class ReservationService { public function create() {} }
class ReservationMailer { public function sendEmail() {} }
class ReservationPdfGenerator { public function generatePdf() {} }
```

### Pattern 3: Replace Conditional with Polymorphism

**Quando:** Muitos if/switch sobre um tipo

```php
// ANTES
public function calculate(Promo $promo): Money
{
    if ($promo->type === 'percentage') {
        return $this->calculatePercentage($promo);
    } elseif ($promo->type === 'fixed') {
        return $this->calculateFixed($promo);
    }
}

// DEPOIS
interface PromoStrategy { public function calculate(): Money; }
class PercentagePromo implements PromoStrategy { /* ... */ }
class FixedPromo implements PromoStrategy { /* ... */ }

public function calculate(PromoStrategy $promo): Money
{
    return $promo->calculate();
}
```

### Pattern 4: Introduce Parameter Object

**Quando:** Parâmetros demais (> 3)

```php
// ANTES
public function create(
    string $email,
    string $telephone,
    int $sejourId,
    array $participants,
    ?string $codePromo
): Reservation {}

// DEPOIS
class ReservationData
{
    public function __construct(
        public readonly string $email,
        public readonly string $telephone,
        public readonly int $sejourId,
        public readonly array $participants,
        public readonly ?string $codePromo
    ) {}
}

public function create(ReservationData $data): Reservation {}
```

### Pattern 5: Replace Magic Number with Constant

**Quando:** Números "mágicos" no código

```php
// ANTES
if ($nbParticipants === 1) {
    $supplement = $total->multiply(0.30);
}

// DEPOIS
private const SUPPLEMENT_SINGLE_PERCENT = 30;

if ($nbParticipants === 1) {
    $supplement = $total->multiply(self::SUPPLEMENT_SINGLE_PERCENT / 100);
}
```

---

## Fase 5: Validação pós-refactoring

### ✅ Checklist completo

#### 1. Testes continuam verdes

```bash
make test
```

**Critério:**
- ✅ Exatamente o mesmo número de testes passa como antes
- ✅ Nenhum teste adicionado/removido (salvo se justificado)
- ✅ Mesma cobertura (ou melhor)

**Se os testes falharem:**
- ❌ O refactoring alterou o comportamento (BUG)
- 🔧 Corrigir ou desfazer o refactoring

#### 2. Desempenho não degradado

```bash
# Benchmark simples
time make test
```

**Critério:**
- ✅ Tempo de execução semelhante (± 10%)
- ⚠️ Se > +20% → Investigar

**Para um refactoring crítico:**
```bash
# Antes do refactoring
ab -n 1000 -c 10 https://acme.localhost/api/reservation
# Requests per second: 150

# Depois do refactoring
ab -n 1000 -c 10 https://acme.localhost/api/reservation
# Requests per second: 148  (OK, -1.3%)
```

#### 3. Complexidade reduzida

**Métricas a verificar:**

```bash
# Complexidade ciclomática
docker compose exec php vendor/bin/phpmetrics src/
```

**Critério:**
- ✅ Complexidade média ≤ 5
- ✅ Nenhum método > 10
- ✅ Classes < 300 linhas

#### 4. SOLID respeitado

**Checklist:**
- [ ] **S**ingle Responsibility: cada classe/método faz UMA coisa
- [ ] **O**pen/Closed: extensível sem modificação
- [ ] **L**iskov Substitution: substituição das implementações OK
- [ ] **I**nterface Segregation: interfaces focadas
- [ ] **D**ependency Inversion: depende de abstrações

#### 5. Simplicidade (KISS)

**Perguntas:**
- O código está mais fácil de ler?
- Um júnior entenderia facilmente?
- Há menos níveis de indentação?
- Os nomes estão mais claros?

**Se a resposta a alguma pergunta for "não" → Rever o refactoring**

#### 6. Qualidade do código

```bash
# PHPStan
make phpstan
# ✅ Nível 10, 0 erros (ou menos do que antes)

# CS-Fixer
make cs-fix
# ✅ Código formatado

# Qualidade global
make quality
# ✅ Tudo OK
```

---

## Phase 6: Commit & Documentation

### ✅ Commit de refactoring

**Formato:**
```bash
git commit -m "refactor([scope]): [description]

[Detalhe da alteração]

[Benefícios]

Testes: ✅ [X]/[X] passed (sem regressão)
Desempenho: OK (±[Y]%)
Complexidade: [antes] → [depois]
"
```

**Exemplo:**
```bash
git commit -m "refactor(reservation): extrai PrixCalculatorService

Extração da lógica de cálculo de preço para um serviço dedicado.

Benefícios:
- Melhor separação de responsabilidades (SRP)
- Código reutilizável (DRY)
- Mais fácil de testar

Testes: ✅ 45/45 passed (sem regressão)
Desempenho: OK (-2%)
Complexidade: 8 → 3
"
```

### ✅ Documentação do refactoring

**Se o refactoring for importante → ADR (Architecture Decision Record)**

```markdown
# ADR-005: Extração do PrixCalculatorService

## Status
Aceito

## Contexto
O cálculo de preço estava disperso em vários lugares:
- ReservationService
- Reservation entity
- Controller

Duplicação e violação do SRP.

## Decisão
Criar um PrixCalculatorService dedicado com:
- Cálculo do preço base
- Suplemento single
- Opções pagas
- Código promocional

## Consequências

### Positivas
- Um único lugar para a lógica de preço
- Fácil de testar
- Reutilizável
- Evolução simplificada (novo tipo de suplemento, etc.)

### Negativas
- Uma classe a mais (mas justificada)

## Alternativas consideradas
1. Manter na entidade Reservation → Rejeitado (responsabilidades demais)
2. Helper estático → Rejeitado (não injetável, não testável)
```

---

## Exemplos completos de refactoring

### Example 1: Simplificar a validação

**ANTES (15 linhas, complexidade 5):**
```php
private function validateReservationData(array $data): void
{
    if (empty($data['email'])) {
        throw new InvalidArgumentException('Email obrigatório');
    }

    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
        throw new InvalidArgumentException('Email inválido');
    }

    if (empty($data['participants'])) {
        throw new InvalidArgumentException('Participantes obrigatórios');
    }

    if (count($data['participants']) > 10) {
        throw new InvalidArgumentException('Máximo de 10 participantes');
    }
}
```

**DEPOIS (3 linhas, complexidade 1):**
```php
private function validateReservationData(array $data): void
{
    Assert::email($data['email'] ?? null, 'Email inválido');
    Assert::notEmpty($data['participants'], 'Participantes obrigatórios');
    Assert::maxCount($data['participants'], 10, 'Máximo de 10 participantes');
}
```

**Commit:**
```bash
git commit -m "refactor(reservation): usa Assert na validação

Substitui os if/throw por webmozart/assert para maior clareza.

Complexidade: 5 → 1
Linhas: 15 → 3
"
```

### Example 2: Extrair um Value Object

**ANTES:**
```php
class Reservation
{
    private int $montantTotalCents;

    public function setMontantTotal(int $cents): void
    {
        $this->montantTotalCents = $cents;
    }

    public function getMontantTotal(): float
    {
        return $this->montantTotalCents / 100;
    }
}
```

**DEPOIS:**
```php
class Reservation
{
    private Money $montantTotal;

    public function setMontantTotal(Money $montant): void
    {
        $this->montantTotal = $montant;
    }

    public function getMontantTotal(): Money
    {
        return $this->montantTotal;
    }
}
```

**Commit:**
```bash
git commit -m "refactor(reservation): substitui int pelo VO Money

Extração do Value Object Money para:
- Evitar erros de cálculo com float
- Validação automática (não negativo)
- Encapsulamento da lógica monetária

Tests: ✅ 45/45 passed
"
```

---

## Checklist final

Antes de fazer o merge do refactoring:

- [ ] Todos os testes passam (mesmo número de antes)
- [ ] Desempenho não degradado (< +10%)
- [ ] Complexidade reduzida (métrica medida)
- [ ] Código mais simples (KISS)
- [ ] SOLID respeitado
- [ ] PHPStan nível 10 OK
- [ ] Código formatado (PER-CS 3.0)
- [ ] Commits atômicos (1 mudança = 1 commit)
- [ ] Mensagem de commit clara
- [ ] Documentação se o refactoring for grande (ADR)
- [ ] Revisão realizada

**Se todas as caixas estiverem marcadas → MERGE!** 🎉

---

## Anti-patterns a evitar

### ❌ Refactoring "Big Bang"

```bash
# ❌ RUIM
# 3 dias de refactoring sem commit
# Depois 1 commit enorme com 50 arquivos modificados
git commit -m "refactor: melhora todo o código"
```

**Por que é ruim:**
- Impossível de revisar
- Alto risco de regressão
- Difícil fazer rollback
- Perda do histórico

```bash
# ✅ BOM
# Commits atômicos
git commit -m "refactor: renomeia a variável data"
git commit -m "refactor: extrai o método validateData"
git commit -m "refactor: move a validação para uma classe dedicada"
```

### ❌ Refactoring sem testes

```bash
# ❌ RUIM
make test
# ❌ 5 tests failed

# Refatora-se assim mesmo...
```

**Consequência:** Risco de quebrar o código sem perceber

```bash
# ✅ BOM
make test
# ❌ 5 tests failed

# 1. Corrigir os testes
# 2. DEPOIS refatorar
```

### ❌ Misturar refactoring e feature

```bash
# ❌ RUIM
git commit -m "feat: adiciona opções pagas + refactor do pricing"
```

**Consequência:** Se a feature for rejeitada, perde-se o refactoring

```bash
# ✅ BOM
git commit -m "refactor: extrai PrixCalculatorService"
git commit -m "feat: adiciona opções pagas"
```

---

**Tempo estimado de um refactoring:** 30 min - 4h conforme o tamanho

**Regra:** Se > 4h → Dividir em vários refactorings menores
