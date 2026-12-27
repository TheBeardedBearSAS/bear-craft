# Análise pré-implementação

> **Obrigatória antes de qualquer implementação** - Referência: `.claude/references/symfony/coding-standards.md`

## Objetivo

**Qual é a funcionalidade a implementar?**

[Descrever claramente o objetivo de negócio e técnico]

**Valor de negócio:**
- [De que forma isto melhora a experiência do utilizador ou o negócio?]

**Critérios de aceitação:**
- [ ] Critério 1
- [ ] Critério 2
- [ ] Critério 3

---

## Ficheiros afetados

### Novos ficheiros a criar

```
src/
├── Entity/
│   └── [NomeEntity].php
├── Repository/
│   └── [NomeEntity]Repository.php
├── Service/
│   └── [NomeService].php
└── Controller/
    └── [NomeController].php

tests/
├── Unit/
│   └── [NomeTest].php
└── Integration/
    └── [NomeIntegrationTest].php
```

### Ficheiros existentes a modificar

- `src/Entity/Reservation.php` - [Motivo da alteração]
- `src/Controller/Admin/DashboardController.php` - [Motivo da alteração]
- `config/services.yaml` - [Configuração a adicionar]

---

## Impactos

### Breaking Changes

**Há breaking changes?** ☐ SIM ☑ NÃO

Se SIM:
- [ ] Impacto na API pública
- [ ] Impacto nos formulários existentes
- [ ] Impacto nos comandos CLI
- [ ] Migração de dados necessária

**Plano de migração:**
```
[Descrever a estratégia de migração, se necessário]
```

### Migração da base de dados

**Requer uma migração?** ☐ SIM ☑ NÃO

Se SIM:
```php
// Version20YYMMDDHHMMSS.php
public function up(Schema $schema): void
{
    // SQL DDL
    $this->addSql('ALTER TABLE reservation ADD COLUMN ...');
}

public function down(Schema $schema): void
{
    // Rollback
    $this->addSql('ALTER TABLE reservation DROP COLUMN ...');
}
```

**Dados de teste:**
```bash
make fixtures-load
```

### Performance

**Impacto no desempenho?** ☐ SIM ☑ NÃO

Se SIM:
- [ ] Potenciais queries N+1 → Verificar com o Symfony Profiler
- [ ] Índices em falta → `CREATE INDEX idx_xxx ON table(column)`
- [ ] Cache necessária → Redis/Symfony Cache
- [ ] Paginação necessária → Pagerfanta

**Benchmark:**
```bash
# Antes
ab -n 1000 -c 10 https://acme.localhost/api/endpoint

# Depois
ab -n 1000 -c 10 https://acme.localhost/api/endpoint
```

### RGPD / Dados pessoais

**Trata dados pessoais?** ☐ SIM ☑ NÃO

Referência: `.claude/references/symfony/security.md`

Se SIM:
- [ ] Dados recolhidos: [apelido, nome próprio, e-mail, telefone, etc.]
- [ ] Consentimento explícito obtido
- [ ] Prazo de conservação definido: [X meses/anos]
- [ ] Direito ao esquecimento implementado
- [ ] Cifragem na base de dados: `doctrine-encrypt-bundle`
- [ ] Anonimização nos logs

**Exemplo:**
```php
use Doctrine\ORM\Mapping as ORM;
use DoctrineEncryptBundle\Configuration\Encrypted;

class Participant
{
    #[ORM\Column(type: 'string')]
    #[Encrypted]
    private string $nom; // Cifrado na base de dados
}
```

---

## Riscos e mitigações

| Risco | Probabilidade | Impacto | Mitigação |
|--------|-------------|--------|------------|
| Perda de dados durante a migração | Baixa | Crítico | Backup da base antes da migração + migração reversível |
| Desempenho degradado | Média | Médio | Índices na base + cache Redis + testes de carga |
| Regressão funcional | Média | Elevado | Testes automatizados exaustivos (cobertura >80%) |
| Não conformidade RGPD | Baixa | Crítico | Revisão de segurança + cifragem + audit logs |

---

## Abordagem TDD

Referência: `.claude/references/symfony/architecture.md` e `.claude/references/symfony/testing.md`

### 1. Testes a escrever ANTES da implementação

#### Testes unitários (PHPUnit)

```php
// tests/Unit/Service/ReservationServiceTest.php
class ReservationServiceTest extends TestCase
{
    #[Test]
    public function it_creates_reservation_with_valid_data(): void
    {
        // ARRANGE
        $repository = $this->createMock(ReservationRepository::class);
        $service = new ReservationService($repository);

        // ACT
        $reservation = $service->create([...]);

        // ASSERT
        $this->assertInstanceOf(Reservation::class, $reservation);
    }

    #[Test]
    public function it_throws_exception_when_sejour_full(): void
    {
        // ARRANGE
        // ACT
        // ASSERT
        $this->expectException(SejourCompletException::class);
    }
}
```

#### Testes de integração (Symfony Kernel)

```php
// tests/Integration/Controller/ReservationControllerTest.php
class ReservationControllerTest extends WebTestCase
{
    #[Test]
    public function it_submits_reservation_form_successfully(): void
    {
        // ARRANGE
        $client = static::createClient();

        // ACT
        $crawler = $client->request('POST', '/reservation/create', [...]);

        // ASSERT
        $this->assertResponseIsSuccessful();
        $this->assertEmailCount(2); // Cliente + Admin
    }
}
```

#### Testes BDD (Behat)

```gherkin
# features/reservation.feature
Funcionalidade: Criação de reserva
  Como cliente
  Quero reservar uma estadia
  Para ir de férias

  Cenário: Reserva com 2 participantes
    Dada uma estadia "Guadeloupe" com 10 lugares disponíveis
    Quando crio uma reserva para 2 participantes
    Então a reserva é confirmada
    E restam 8 lugares disponíveis
    E recebo um e-mail de confirmação
```

### 2. Ciclo TDD

```
🔴 RED   → Escrever o teste que falha
🟢 GREEN → Implementar o mínimo para o teste passar
🔵 REFACTOR → Melhorar o código (SOLID, Clean Code)
```

**Comandos:**
```bash
# RED: o teste falha
make test-unit

# GREEN: implementação mínima
vim src/Service/ReservationService.php

# Verificar que passa
make test-unit

# REFACTOR: melhorar o código
make quality  # PHPStan + CS-Fixer

# Verificar que continua a passar
make test
```

### 3. Cobertura esperada

**Objetivo:** 80% no mínimo (referência: `.claude/references/symfony/testing.md`)

```bash
make test-coverage
# Abrir build/coverage/index.html
```

---

## Checklist de validação

Antes de começar a implementação:

- [ ] Análise concluída e revista
- [ ] Impactos identificados e mitigações definidas
- [ ] Testes TDD escritos (RED)
- [ ] Abordagem validada pela equipa
- [ ] Migração da base preparada (se necessário)
- [ ] Conformidade RGPD verificada (se houver dados pessoais)

**Data da análise:** [YYYY-MM-DD]
**Analista:** [Nome]
**Reviewers:** [Nomes]

---

## Exemplo concreto da Acme Travel

### Objetivo
Adicionar a gestão de opções pagas nas reservas (seguro de cancelamento, suplemento individual, etc.)

### Ficheiros afetados
- `src/Entity/Reservation.php` - Relação OneToMany para OptionReservation
- `src/Entity/OptionReservation.php` - Nova entidade
- `src/Form/ReservationFormType.php` - Adição de CollectionType para as opções

### Migração da base de dados
```sql
CREATE TABLE option_reservation (
    id INT AUTO_INCREMENT PRIMARY KEY,
    reservation_id INT NOT NULL,
    libelle VARCHAR(255) NOT NULL,
    prix_ttc DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (reservation_id) REFERENCES reservation(id)
);
```

### Testes TDD
```php
#[Test]
public function it_calculates_total_with_options(): void
{
    // ARRANGE
    $reservation = new Reservation();
    $reservation->setPrixBase(1000);
    $reservation->addOption(new OptionReservation('Assurance', 50));

    // ACT
    $total = $reservation->getMontantTotal();

    // ASSERT
    $this->assertEquals(1050, $total);
}
```

### Riscos
- Desempenho: queries N+1 → `$qb->leftJoin('r.options', 'o')`
- RGPD: Não aplicável (sem dados pessoais)
