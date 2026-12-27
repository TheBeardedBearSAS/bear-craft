# Testing TDD & BDD

## Visão geral

O desenvolvimento **TDD (Test-Driven Development)** é **OBRIGATÓRIO** em todo o projeto. O ciclo RED → GREEN → REFACTOR deve ser rigorosamente respeitado.

**Objetivos:**
- ✅ Cobertura de código: **mínimo de 80%**
- ✅ Mutation Score (Infection): **mínimo de 80%**
- ✅ Testes antes da implementação (TDD estrito)
- ✅ BDD com Behat para os cenários de negócio

> **Referências:**
> - `06-docker-hadolint.md` - Comandos Docker para os testes
> - `08-quality-tools.md` - Ferramentas de qualidade (PHPUnit, Infection)
> - `04-solid-principles.md` - Código testável

---

## Índice

1. [TDD - Test-Driven Development](#tdd---test-driven-development)
2. [Estrutura dos testes](#estrutura-dos-testes)
3. [Configuração do PHPUnit](#configuração-do-phpunit)
4. [Testes unitários](#testes-unitários)
5. [Testes de integração](#testes-de-integração)
6. [Testes funcionais](#testes-funcionais)
7. [BDD com Behat](#bdd-com-behat)
8. [Mutation Testing com Infection](#mutation-testing-com-infection)
9. [Checklist de validação](#checklist-de-validação)

---

## TDD - Test-Driven Development

### Ciclo TDD obrigatório

```
┌─────────────────────────────────────────┐
│  1. RED: escrever um teste que falha    │
│     - Teste unitário                    │
│     - Teste funcional                   │
│     - Especificação Behat               │
└─────────────┬───────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│  2. GREEN: código mínimo para passar    │
│     - Implementação mínima              │
│     - Sem otimização                    │
│     - Apenas fazer o teste passar       │
└─────────────┬───────────────────────────┘
              │
              ▼
┌─────────────────────────────────────────┐
│  3. REFACTOR: melhorar o código         │
│     - Eliminar duplicação               │
│     - Aplicar SOLID                     │
│     - Testes sempre verdes              │
└─────────────┬───────────────────────────┘
              │
              └──────┐
                     │ Recomeçar
                     ▼
```

### Regras estritas de TDD

1. **Nunca escrever código de produção sem antes um teste que falhe**
2. **Testes unitários para a lógica de negócio (Domain)**
3. **Testes de integração para os repositories (Infrastructure)**
4. **Testes funcionais para os use cases (Application)**
5. **BDD/Behat para os cenários de negócio do usuário**

### Exemplo de TDD: Value Object Money

#### 1. RED - Teste que falha

```php
<?php

namespace App\Tests\Unit\Domain\Reservation\ValueObject;

use PHPUnit\Framework\Attributes\Test;
use App\Domain\Reservation\ValueObject\Money;
use PHPUnit\Framework\TestCase;

final class MoneyTest extends TestCase
{
    #[Test]
    public function it_creates_money_from_euros(): void
    {
        // Given (RED - A classe ainda não existe)
        $amount = 100.50;

        // When
        $money = Money::fromEuros($amount);

        // Then
        self::assertEquals(10050, $money->getAmountCents());
        self::assertEquals(100.50, $money->getAmountEuros());
    }

    #[Test]
    public function it_adds_two_money_amounts(): void
    {
        // Given
        $money1 = Money::fromEuros(100);
        $money2 = Money::fromEuros(50);

        // When
        $result = $money1->add($money2);

        // Then
        self::assertEquals(150.00, $result->getAmountEuros());
    }

    #[Test]
    public function it_throws_exception_for_negative_amount(): void
    {
        // Expect
        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage('Amount cannot be negative');

        // When
        Money::fromEuros(-10);
    }
}
```

```bash
# Execução (RED)
make test

# ❌ Saída esperada:
# Error: Class "App\Domain\Reservation\ValueObject\Money" not found
```

#### 2. GREEN - Implementação mínima

```php
<?php

namespace App\Domain\Reservation\ValueObject;

// ✅ GREEN: código mínimo para fazer os testes passarem
final readonly class Money
{
    private function __construct(
        private int $amountCents,
    ) {
        if ($amountCents < 0) {
            throw new \InvalidArgumentException('Amount cannot be negative');
        }
    }

    public static function fromEuros(float $amount): self
    {
        if ($amount < 0) {
            throw new \InvalidArgumentException('Amount cannot be negative');
        }

        return new self((int) round($amount * 100));
    }

    public function add(self $other): self
    {
        return new self($this->amountCents + $other->amountCents);
    }

    public function getAmountCents(): int
    {
        return $this->amountCents;
    }

    public function getAmountEuros(): float
    {
        return $this->amountCents / 100;
    }
}
```

```bash
# Execução (GREEN)
make test

# ✅ Saída esperada:
# OK (3 tests, 5 assertions)
```

#### 3. REFACTOR - Melhoria

```php
<?php

namespace App\Domain\Reservation\ValueObject;

// ✅ REFACTOR: adição de métodos úteis, clarificação
final readonly class Money
{
    private const string DEFAULT_CURRENCY = 'EUR';

    private function __construct(
        private int $amountCents,
        private string $currency = self::DEFAULT_CURRENCY,
    ) {
        $this->validateAmount($amountCents);
        $this->validateCurrency($currency);
    }

    public static function fromEuros(float $amount): self
    {
        if ($amount < 0) {
            throw new \InvalidArgumentException('Amount cannot be negative');
        }

        return new self((int) round($amount * 100));
    }

    public static function zero(): self
    {
        return new self(0);
    }

    public function add(self $other): self
    {
        $this->ensureSameCurrency($other);

        return new self($this->amountCents + $other->amountCents, $this->currency);
    }

    public function subtract(self $other): self
    {
        $this->ensureSameCurrency($other);

        return new self($this->amountCents - $other->amountCents, $this->currency);
    }

    public function multiply(float $multiplier): self
    {
        return new self((int) round($this->amountCents * $multiplier), $this->currency);
    }

    public function isPositive(): bool
    {
        return $this->amountCents > 0;
    }

    public function equals(self $other): bool
    {
        return $this->amountCents === $other->amountCents
            && $this->currency === $other->currency;
    }

    public function getAmountCents(): int
    {
        return $this->amountCents;
    }

    public function getAmountEuros(): float
    {
        return $this->amountCents / 100;
    }

    private function validateAmount(int $amountCents): void
    {
        if ($amountCents < 0) {
            throw new \InvalidArgumentException('Amount cannot be negative');
        }
    }

    private function validateCurrency(string $currency): void
    {
        if (empty($currency)) {
            throw new \InvalidArgumentException('Currency cannot be empty');
        }
    }

    private function ensureSameCurrency(self $other): void
    {
        if ($this->currency !== $other->currency) {
            throw new \InvalidArgumentException(
                sprintf('Currency mismatch: %s vs %s', $this->currency, $other->currency)
            );
        }
    }
}
```

```bash
# Testes continuam verdes após a refatoração
make test

# ✅ OK (3 tests, 5 assertions)
```

---

## Estrutura dos testes

```
tests/
├── Unit/                               # Testes unitários (lógica pura)
│   ├── Domain/
│   │   ├── Reservation/
│   │   │   ├── Entity/
│   │   │   │   ├── ReservationTest.php
│   │   │   │   └── ParticipantTest.php
│   │   │   ├── ValueObject/
│   │   │   │   ├── MoneyTest.php
│   │   │   │   ├── ReservationIdTest.php
│   │   │   │   └── ReservationStatusTest.php
│   │   │   └── Service/
│   │   │       └── ReservationPricingServiceTest.php
│   │   └── Shared/
│   │       └── ValueObject/
│   │           ├── EmailTest.php
│   │           └── PhoneNumberTest.php
│   │
├── Integration/                        # Testes de integração (banco, repositories)
│   ├── Infrastructure/
│   │   ├── Persistence/
│   │   │   └── Doctrine/
│   │   │       └── Repository/
│   │   │           └── DoctrineReservationRepositoryTest.php
│   │   └── Notification/
│   │       └── EmailNotificationServiceTest.php
│   │
├── Functional/                         # Testes funcionais (use cases, HTTP)
│   ├── Application/
│   │   └── Reservation/
│   │       └── UseCase/
│   │           ├── CreateReservationUseCaseTest.php
│   │           └── ConfirmReservationUseCaseTest.php
│   ├── Controller/
│   │   └── ReservationControllerTest.php
│   │
├── Behat/                             # Testes BDD (cenários de negócio)
│   ├── bootstrap.php
│   └── Context/
│       ├── ReservationContext.php
│       └── SejourContext.php
│
├── Fixtures/                          # Dados de teste
│   ├── ReservationFixtures.php
│   └── SejourFixtures.php
│
└── bootstrap.php
```

---

## Configuração do PHPUnit

### phpunit.xml.dist

```xml
<?xml version="1.0" encoding="UTF-8"?>
<phpunit xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:noNamespaceSchemaLocation="vendor/phpunit/phpunit/phpunit.xsd"
         bootstrap="tests/bootstrap.php"
         colors="true"
         executionOrder="random"
         beStrictAboutCoverageMetadata="true"
         beStrictAboutOutputDuringTests="true"
         failOnRisky="true"
         failOnWarning="true">

    <php>
        <ini name="display_errors" value="1"/>
        <ini name="error_reporting" value="-1"/>
        <server name="APP_ENV" value="test" force="true"/>
        <server name="SHELL_VERBOSITY" value="-1"/>
        <server name="SYMFONY_PHPUNIT_REMOVE" value=""/>
        <server name="SYMFONY_PHPUNIT_VERSION" value="10.5"/>
    </php>

    <testsuites>
        <!-- Testes unitários: lógica pura, sem dependências -->
        <testsuite name="unit">
            <directory>tests/Unit</directory>
        </testsuite>

        <!-- Testes de integração: repositories, serviços técnicos -->
        <testsuite name="integration">
            <directory>tests/Integration</directory>
        </testsuite>

        <!-- Testes funcionais: use cases, controllers -->
        <testsuite name="functional">
            <directory>tests/Functional</directory>
        </testsuite>
    </testsuites>

    <source>
        <include>
            <directory suffix=".php">src</directory>
        </include>
        <exclude>
            <directory>src/DataFixtures</directory>
            <file>src/Kernel.php</file>
        </exclude>
    </source>

    <coverage pathCoverage="false"
              includeUncoveredFiles="true"
              processUncoveredFiles="true"
              ignoreDeprecatedCodeUnits="true"
              disableCodeCoverageIgnore="false">
        <report>
            <html outputDirectory="var/coverage/html"/>
            <text outputFile="php://stdout" showUncoveredFiles="false"/>
        </report>
    </coverage>
</phpunit>
```

### Comandos de teste

```bash
# Todos os testes
make test

# Somente testes unitários
make test-unit

# Testes de integração
make test-integration

# Testes funcionais
make test-functional

# Com cobertura
make test-coverage

# Arquivo HTML gerado em: var/coverage/html/index.html
```

---

## Testes unitários

### Características

- ✅ **Rápidos** (< 100ms por teste)
- ✅ **Isolados** (sem banco de dados, sem rede)
- ✅ **Determinísticos** (sempre o mesmo resultado)
- ✅ **Independentes** (ordem de execução aleatória)

### Exemplo: ReservationTest

```php
<?php

namespace App\Tests\Unit\Domain\Reservation\Entity;

use PHPUnit\Framework\Attributes\Test;
use App\Domain\Reservation\Entity\Reservation;
use App\Domain\Reservation\Entity\Participant;
use App\Domain\Reservation\ValueObject\ReservationId;
use App\Domain\Reservation\ValueObject\Money;
use App\Domain\Reservation\ValueObject\ReservationStatus;
use App\Domain\Shared\ValueObject\Email;
use PHPUnit\Framework\TestCase;

final class ReservationTest extends TestCase
{
    #[Test]
    public function it_creates_a_reservation(): void
    {
        // Given
        $id = ReservationId::generate();
        $email = Email::fromString('client@example.com');
        $montant = Money::fromEuros(500);

        // When
        $reservation = Reservation::create($id, $email, $montant);

        // Then
        self::assertEquals($id, $reservation->getId());
        self::assertEquals($email, $reservation->getClientEmail());
        self::assertEquals($montant, $reservation->getMontantTotal());
        self::assertEquals(ReservationStatus::EN_ATTENTE, $reservation->getStatut());
    }

    #[Test]
    public function it_adds_a_participant(): void
    {
        // Given
        $reservation = $this->createReservation();
        $participant = $this->createParticipant('Jean Dupont', 30);

        // When
        $reservation->addParticipant($participant);

        // Then
        self::assertCount(1, $reservation->getParticipants());
        self::assertContains($participant, $reservation->getParticipants());
    }

    #[Test]
    public function it_cannot_add_more_than_10_participants(): void
    {
        // Given
        $reservation = $this->createReservation();

        for ($i = 0; $i < 10; $i++) {
            $reservation->addParticipant($this->createParticipant("Participant $i", 25));
        }

        // Expect
        $this->expectException(InvalidReservationException::class);
        $this->expectExceptionMessage('Maximum 10 participants');

        // When
        $reservation->addParticipant($this->createParticipant('Participant 11', 25));
    }

    #[Test]
    public function it_confirms_a_reservation(): void
    {
        // Given
        $reservation = $this->createReservation();
        $reservation->addParticipant($this->createParticipant('Jean', 30));

        // When
        $reservation->confirmer();

        // Then
        self::assertEquals(ReservationStatus::CONFIRMEE, $reservation->getStatut());
    }

    #[Test]
    public function it_cannot_confirm_without_participants(): void
    {
        // Given
        $reservation = $this->createReservation();

        // Expect
        $this->expectException(InvalidReservationException::class);
        $this->expectExceptionMessage('At least one participant required');

        // When
        $reservation->confirmer();
    }

    #[Test]
    public function it_cannot_confirm_a_cancelled_reservation(): void
    {
        // Given
        $reservation = $this->createReservation();
        $reservation->addParticipant($this->createParticipant('Jean', 30));
        $reservation->annuler('Client request');

        // Expect
        $this->expectException(InvalidReservationException::class);
        $this->expectExceptionMessage('Cannot confirm cancelled reservation');

        // When
        $reservation->confirmer();
    }

    #[Test]
    public function it_cancels_a_reservation(): void
    {
        // Given
        $reservation = $this->createReservation();
        $raison = 'Client changed plans';

        // When
        $reservation->annuler($raison);

        // Then
        self::assertEquals(ReservationStatus::ANNULEE, $reservation->getStatut());
    }

    #[Test]
    public function it_records_domain_events(): void
    {
        // Given
        $reservation = $this->createReservation();
        $reservation->addParticipant($this->createParticipant('Jean', 30));

        // When
        $reservation->confirmer();

        // Then
        $events = $reservation->pullDomainEvents();
        self::assertCount(1, $events);
        self::assertInstanceOf(ReservationConfirmedEvent::class, $events[0]);
    }

    // Helper methods
    private function createReservation(): Reservation
    {
        return Reservation::create(
            ReservationId::generate(),
            Email::fromString('test@example.com'),
            Money::fromEuros(500)
        );
    }

    private function createParticipant(string $nom, int $age): Participant
    {
        return Participant::create(
            ParticipantId::generate(),
            PersonName::fromString($nom),
            $age
        );
    }
}
```

---

## Testes de integração

### Características

- ✅ Banco de dados real (PostgreSQL em teste)
- ✅ Rollback das transações após cada teste
- ✅ Fixtures para os dados de teste
- ✅ Testes dos repositories Doctrine

### Exemplo: DoctrineReservationRepositoryTest

```php
<?php

namespace App\Tests\Integration\Infrastructure\Persistence\Doctrine\Repository;

use PHPUnit\Framework\Attributes\Test;
use App\Domain\Reservation\Entity\Reservation;
use App\Domain\Reservation\ValueObject\ReservationId;
use App\Infrastructure\Persistence\Doctrine\Repository\DoctrineReservationRepository;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

final class DoctrineReservationRepositoryTest extends KernelTestCase
{
    private DoctrineReservationRepository $repository;

    protected function setUp(): void
    {
        self::bootKernel();

        $this->repository = self::getContainer()->get(DoctrineReservationRepository::class);
    }

    #[Test]
    public function it_saves_and_finds_a_reservation(): void
    {
        // Given
        $reservation = $this->createReservation();

        // When
        $this->repository->save($reservation);

        // Clear entity manager to ensure fresh load from DB
        self::getContainer()->get('doctrine')->getManager()->clear();

        $found = $this->repository->findById($reservation->getId());

        // Then
        self::assertNotNull($found);
        self::assertEquals($reservation->getId(), $found->getId());
        self::assertEquals($reservation->getClientEmail(), $found->getClientEmail());
    }

    #[Test]
    public function it_throws_exception_when_reservation_not_found(): void
    {
        // Given
        $nonExistentId = ReservationId::generate();

        // Expect
        $this->expectException(ReservationNotFoundException::class);

        // When
        $this->repository->findById($nonExistentId);
    }

    #[Test]
    public function it_deletes_a_reservation(): void
    {
        // Given
        $reservation = $this->createReservation();
        $this->repository->save($reservation);

        // When
        $this->repository->delete($reservation);

        // Then
        $this->expectException(ReservationNotFoundException::class);
        $this->repository->findById($reservation->getId());
    }

    private function createReservation(): Reservation
    {
        return Reservation::create(
            ReservationId::generate(),
            Email::fromString('integration@test.com'),
            Money::fromEuros(750)
        );
    }
}
```

---

## Testes funcionais

### Características

- ✅ Testes completos dos use cases
- ✅ Simulam o comportamento do usuário
- ✅ Verificam os e-mails enviados
- ✅ Testam os controllers HTTP

### Exemplo: CreateReservationUseCaseTest

```php
<?php

namespace App\Tests\Functional\Application\Reservation\UseCase;

use PHPUnit\Framework\Attributes\Test;
use App\Application\Reservation\UseCase\CreateReservation\CreateReservationCommand;
use App\Application\Reservation\UseCase\CreateReservation\CreateReservationUseCase;
use App\Domain\Reservation\Repository\ReservationRepositoryInterface;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

final class CreateReservationUseCaseTest extends KernelTestCase
{
    private CreateReservationUseCase $useCase;
    private ReservationRepositoryInterface $repository;

    protected function setUp(): void
    {
        self::bootKernel();

        $this->useCase = self::getContainer()->get(CreateReservationUseCase::class);
        $this->repository = self::getContainer()->get(ReservationRepositoryInterface::class);
    }

    #[Test]
    public function it_creates_a_reservation(): void
    {
        // Given
        $command = new CreateReservationCommand(
            sejourId: 'sejour-123',
            clientEmail: 'client@example.com',
            participants: [
                ['nom' => 'Jean Dupont', 'age' => 30],
                ['nom' => 'Marie Dupont', 'age' => 28],
            ]
        );

        // When
        $reservationId = $this->useCase->execute($command);

        // Then
        $reservation = $this->repository->findById($reservationId);
        self::assertNotNull($reservation);
        self::assertCount(2, $reservation->getParticipants());
        self::assertTrue($reservation->getMontantTotal()->isPositive());
    }

    #[Test]
    public function it_sends_confirmation_email(): void
    {
        // Given
        $command = new CreateReservationCommand(
            sejourId: 'sejour-123',
            clientEmail: 'client@example.com',
            participants: [['nom' => 'Jean', 'age' => 30]]
        );

        // When
        $this->useCase->execute($command);

        // Then
        self::assertEmailCount(1);

        $email = self::getMailerMessage();
        self::assertEmailAddressContains($email, 'to', 'client@example.com');
        self::assertEmailHtmlBodyContains($email, 'Confirmação de reserva');
    }
}
```

---

## BDD com Behat

### Configuração behat.yml

```yaml
default:
    suites:
        reservation:
            paths: ['%paths.base%/features/reservation']
            contexts:
                - App\Tests\Behat\Context\ReservationContext

    extensions:
        FriendsOfBehat\SymfonyExtension:
            bootstrap: tests/bootstrap.php
```

### Feature: criação de reserva

```gherkin
# features/reservation/create_reservation.feature

Feature: Criar uma reserva
    Como cliente
    Quero reservar uma viagem
    Para participar das atividades

    Background:
        Given as seguintes viagens existem:
            | id          | titre                  | prix  | date_debut | date_fin   |
            | sejour-ski  | Esqui nos Alpes        | 500€  | 2025-02-01 | 2025-02-07 |
            | sejour-surf | Surf em Biarritz       | 450€  | 2025-03-15 | 2025-03-22 |

    Scenario: Criar uma reserva com 2 participantes
        When crio uma reserva para a viagem "sejour-ski" com:
            | nom           | age |
            | Jean Dupont   | 30  |
            | Marie Dupont  | 28  |
        Then a reserva é criada
        And o valor total é "1000€"
        And recebo um e-mail de confirmação

    Scenario: Aplicar um desconto para família numerosa
        When crio uma reserva para a viagem "sejour-ski" com:
            | nom             | age |
            | Adulto 1        | 35  |
            | Adulto 2        | 33  |
            | Filho 1         | 10  |
            | Filho 2         | 8   |
        Then a reserva é criada
        And um desconto de "10%" é aplicado
        And o valor total é "1350€"
        # Base: (500 + 500 + 250 + 250) = 1500
        # Desconto de 10%: 1500 * 0.9 = 1350

    Scenario: Recusar uma reserva sem participantes
        When crio uma reserva para a viagem "sejour-ski" sem participantes
        Then recebo um erro "At least one participant required"
```

### Context do Behat

```php
<?php

namespace App\Tests\Behat\Context;

use App\Application\Reservation\UseCase\CreateReservation\CreateReservationCommand;
use App\Application\Reservation\UseCase\CreateReservation\CreateReservationUseCase;
use Behat\Behat\Context\Context;
use Behat\Gherkin\Node\TableNode;
use Symfony\Component\HttpKernel\KernelInterface;

final class ReservationContext implements Context
{
    private ?string $reservationId = null;
    private ?\Throwable $exception = null;

    public function __construct(
        private readonly KernelInterface $kernel,
    ) {}

    /**
     * @Given as seguintes viagens existem:
     */
    public function lesSejursSuivantsExistent(TableNode $table): void
    {
        // Criação das fixtures
        foreach ($table->getHash() as $row) {
            // Create Sejour fixtures...
        }
    }

    /**
     * @When crio uma reserva para a viagem :sejourId com:
     */
    public function jeCreeuneReservationPourLeSejourAvec(string $sejourId, TableNode $table): void
    {
        $participants = [];

        foreach ($table->getHash() as $row) {
            $participants[] = [
                'nom' => $row['nom'],
                'age' => (int) $row['age'],
            ];
        }

        $command = new CreateReservationCommand(
            sejourId: $sejourId,
            clientEmail: 'behat@test.com',
            participants: $participants
        );

        try {
            $useCase = $this->kernel->getContainer()->get(CreateReservationUseCase::class);
            $this->reservationId = (string) $useCase->execute($command);
        } catch (\Throwable $e) {
            $this->exception = $e;
        }
    }

    /**
     * @Then a reserva é criada
     */
    public function laReservationEstCreee(): void
    {
        if ($this->exception) {
            throw $this->exception;
        }

        if (!$this->reservationId) {
            throw new \RuntimeException('No reservation created');
        }
    }

    /**
     * @Then o valor total é :montant
     */
    public function leMontantTotalEstDe(string $montant): void
    {
        $repository = $this->kernel->getContainer()->get(ReservationRepositoryInterface::class);
        $reservation = $repository->findById(ReservationId::fromString($this->reservationId));

        $expectedAmount = (float) str_replace('€', '', $montant);
        $actualAmount = $reservation->getMontantTotal()->getAmountEuros();

        if ($actualAmount !== $expectedAmount) {
            throw new \RuntimeException(
                sprintf('Expected %s€, got %s€', $expectedAmount, $actualAmount)
            );
        }
    }
}
```

### Execução do Behat

```bash
# Todos os cenários
make behat

# Cenário específico
make behat ARGS="--name='Criar uma reserva com 2 participantes'"

# Saída esperada:
# Feature: Criar uma reserva
#   Scenario: Criar uma reserva com 2 participantes
#     ✓ When crio uma reserva...
#     ✓ Then a reserva é criada
#     ✓ And o valor total é "1000€"
#
# 1 scenario (1 passed)
# 3 steps (3 passed)
```

---

## Mutation Testing com Infection

### Configuração infection.json5

```json5
{
    "$schema": "vendor/infection/infection/resources/schema.json",
    "source": {
        "directories": ["src"]
    },
    "logs": {
        "text": "var/infection/infection.log",
        "html": "var/infection/index.html"
    },
    "mutators": {
        "@default": true
    },
    "minMsi": 80,
    "minCoveredMsi": 90
}
```

### Execução do Infection

```bash
# Mutation testing
make infection

# Saída esperada:
# Infection - PHP Mutation Testing Framework
#
# Running mutation tests...
#
# Mutations: 150
# Killed: 120 (80%)
# Escaped: 20 (13.3%)
# Errors: 5 (3.3%)
# Timed Out: 5 (3.3%)
#
# Mutation Score Indicator (MSI): 80%
# Covered Code MSI: 92%
```

### Exemplos de mutações

```php
// Código original
if ($amount > 0) {
    return true;
}

// Mutação 1: operador alterado
if ($amount >= 0) {  // ❌ Deve ser eliminada por um teste
    return true;
}

// Mutação 2: condição invertida
if ($amount < 0) {   // ❌ Deve ser eliminada por um teste
    return true;
}

// Mutação 3: valor de retorno alterado
if ($amount > 0) {
    return false;    // ❌ Deve ser eliminada por um teste
}
```

**Se uma mutação sobrevive = teste ausente ou fraco!**

---

## Checklist de validação

### Antes de cada commit

- [ ] **TDD:** Testes escritos ANTES da implementação
- [ ] **RED:** O teste falha inicialmente
- [ ] **GREEN:** A implementação mínima faz o teste passar
- [ ] **REFACTOR:** Código melhorado, testes sempre verdes
- [ ] **Cobertura:** `make test-coverage` → mínimo de 80%
- [ ] **Mutação:** `make infection` → MSI mínimo de 80%
- [ ] **BDD:** Cenários Behat para as funcionalidades de negócio
- [ ] **Fast:** Testes unitários < 100ms cada
- [ ] **Isolated:** Testes independentes (ordem aleatória OK)

### Métricas alvo

| Métrica | Meta | Mínimo |
|----------|-------|---------|
| Code Coverage | 85% | 80% |
| Mutation Score (MSI) | 85% | 80% |
| Covered Code MSI | 95% | 90% |
| Testes unitários | < 100ms | < 200ms |
| Testes de integração | < 1s | < 2s |
| Testes funcionais | < 5s | < 10s |

### Comandos de validação

```bash
# Pipeline completo
make test              # Todos os testes
make test-coverage     # Com cobertura
make infection         # Mutation testing
make behat             # Testes BDD

# Validação de CI
make ci
```

---

## Recursos

- **Livro:** *Test-Driven Development by Example* - Kent Beck
- **Livro:** *Growing Object-Oriented Software, Guided by Tests* - Steve Freeman
- **PHPUnit:** [Documentação](https://phpunit.de/documentation.html)
- **Behat:** [Documentação](https://docs.behat.org/)
- **Infection:** [Documentação](https://infection.github.io/)

---

**Data da última atualização:** 2025-01-26
**Versão:** 1.0.0
**Autor:** The Bearded Bear
