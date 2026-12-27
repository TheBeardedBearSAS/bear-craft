# Template: Teste Unitário (PHPUnit)

> **Padrão TDD** - Testes unitários para validar a lógica de negócio de forma isolada
> Referência: `.claude/references/symfony/testing.md`

## O que é um teste unitário?

Um teste unitário:
- ✅ **Testa uma unidade isolada** (classe, método)
- ✅ **É rápido** (< 10ms por teste)
- ✅ **Não tem dependências externas** (base de dados, filesystem, HTTP)
- ✅ **Utiliza mocks** para as dependências
- ✅ **Segue o padrão AAA** (Arrange, Act, Assert)

---

## Template PHPUnit 13

```php
<?php

declare(strict_types=1);

namespace App\Tests\Unit\[Namespace];

use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Test;
use App\[Namespace]\[ClassToTest];
use App\[Namespace]\[Dependency];
use PHPUnit\Framework\TestCase;
use PHPUnit\Framework\MockObject\MockObject;

/**
 * Testes unitários: [ClassToTest]
 *
 * O que é testado:
 * - [Comportamento 1]
 * - [Comportamento 2]
 * - [Casos limite]
 */
#[CoversClass(\App\[Namespace]\[ClassToTest]::class)]
class [ClassToTest]Test extends TestCase
{
    private [ClassToTest] $sut; // System Under Test
    private [Dependency]|MockObject $dependencyMock;

    /**
     * Setup executado antes de cada teste
     */
    protected function setUp(): void
    {
        // Criar os mocks
        $this->dependencyMock = $this->createMock([Dependency]::class);

        // Criar o SUT (System Under Test)
        $this->sut = new [ClassToTest]($this->dependencyMock);
    }

    /**
     * Limpeza após cada teste (opcional)
     */
    protected function tearDown(): void
    {
        // Libertar os recursos, se necessário
    }

    /**
     * Convenção de nomes: it_[comportamento_esperado]_when_[condição]
     */
    #[Test]
    public function it_[comportamento]_when_[condicao](): void
    {
        // ========================================
        // ARRANGE - Preparação dos dados
        // ========================================
        $input = 'valor de teste';

        // Configuração do mock
        $this->dependencyMock
            ->expects($this->once())
            ->method('someMethod')
            ->with($input)
            ->willReturn('mocked result');

        // ========================================
        // ACT - Execução da ação
        // ========================================
        $result = $this->sut->methodToTest($input);

        // ========================================
        // ASSERT - Verificação do resultado
        // ========================================
        $this->assertEquals('expected result', $result);
    }

    #[Test]
    #[DataProvider('invalidDataProvider')]
    public function it_throws_exception_when_invalid_data($invalidData, string $expectedMessage): void
    {
        // ASSERT
        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage($expectedMessage);

        // ACT
        $this->sut->methodToTest($invalidData);
    }

    /**
     * Data provider para testes parametrizados
     *
     * @return array<string, array{0: mixed, 1: string}>
     */
    public static function invalidDataProvider(): array
    {
        return [
            'empty string' => ['', 'Cannot be empty'],
            'null value' => [null, 'Cannot be null'],
            'negative number' => [-5, 'Must be positive'],
        ];
    }
}
```

---

## Exemplo 1: Teste de um Value Object (Money)

```php
<?php

declare(strict_types=1);

namespace App\Tests\Unit\Domain\ValueObject;

use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Test;
use App\Domain\ValueObject\Money;
use PHPUnit\Framework\TestCase;

/**
 * Testes unitários: Money Value Object
 */
#[CoversClass(\App\Domain\ValueObject\Money::class)]
class MoneyTest extends TestCase
{
    #[Test]
    public function it_creates_money_from_euros(): void
    {
        // ACT
        $money = Money::fromEuros(1299.99);

        // ASSERT
        $this->assertEquals(129999, $money->toCents());
        $this->assertEquals(1299.99, $money->toEuros());
    }

    #[Test]
    public function it_creates_money_from_cents(): void
    {
        // ACT
        $money = Money::fromCents(129999);

        // ASSERT
        $this->assertEquals(1299.99, $money->toEuros());
    }

    #[Test]
    public function it_formats_to_string_with_currency(): void
    {
        // ARRANGE
        $money = Money::fromEuros(1299.99);

        // ACT
        $formatted = $money->toString();

        // ASSERT
        $this->assertEquals('1 299,99 €', $formatted);
    }

    #[Test]
    public function it_adds_two_amounts(): void
    {
        // ARRANGE
        $sejourPrice = Money::fromEuros(1299.99);
        $assurancePrice = Money::fromEuros(50.00);

        // ACT
        $total = $sejourPrice->add($assurancePrice);

        // ASSERT
        $this->assertEquals(1349.99, $total->toEuros());
        $this->assertEquals(134999, $total->toCents());
    }

    #[Test]
    public function it_subtracts_two_amounts(): void
    {
        // ARRANGE
        $total = Money::fromEuros(1299.99);
        $reduction = Money::fromEuros(100.00);

        // ACT
        $final = $total->subtract($reduction);

        // ASSERT
        $this->assertEquals(1199.99, $final->toEuros());
    }

    #[Test]
    public function it_multiplies_by_factor(): void
    {
        // ARRANGE
        $basePrice = Money::fromEuros(1000.00);

        // ACT
        $withTax = $basePrice->multiply(1.20); // +20% de IVA

        // ASSERT
        $this->assertEquals(1200.00, $withTax->toEuros());
    }

    #[Test]
    public function it_compares_two_amounts(): void
    {
        // ARRANGE
        $price1 = Money::fromEuros(1299.99);
        $price2 = Money::fromEuros(999.99);

        // ASSERT
        $this->assertTrue($price1->isGreaterThan($price2));
        $this->assertFalse($price2->isGreaterThan($price1));
    }

    #[Test]
    public function it_checks_equality(): void
    {
        // ARRANGE
        $money1 = Money::fromEuros(1299.99);
        $money2 = Money::fromCents(129999);
        $money3 = Money::fromEuros(999.99);

        // ASSERT
        $this->assertTrue($money1->equals($money2));
        $this->assertFalse($money1->equals($money3));
    }

    #[Test]
    public function it_detects_zero_amount(): void
    {
        // ARRANGE
        $zero = Money::zero();
        $nonZero = Money::fromEuros(10.00);

        // ASSERT
        $this->assertTrue($zero->isZero());
        $this->assertFalse($nonZero->isZero());
    }

    #[Test]
    public function it_throws_exception_for_negative_amount(): void
    {
        // ASSERT
        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage('O montante não pode ser negativo');

        // ACT
        Money::fromCents(-100);
    }

    #[Test]
    public function it_throws_exception_for_amount_exceeding_limit(): void
    {
        // ASSERT
        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage('O montante excede o limite');

        // ACT
        Money::fromCents(100000000); // > 999.999,99 EUR
    }

    #[Test]
    #[DataProvider('validAmountsProvider')]
    public function it_creates_money_with_valid_amounts(float $euros, int $expectedCents): void
    {
        // ACT
        $money = Money::fromEuros($euros);

        // ASSERT
        $this->assertEquals($expectedCents, $money->toCents());
    }

    /**
     * @return array<string, array{0: float, 1: int}>
     */
    public static function validAmountsProvider(): array
    {
        return [
            'zero' => [0.00, 0],
            'small amount' => [9.99, 999],
            'round number' => [100.00, 10000],
            'typical sejour price' => [1299.99, 129999],
            'max amount' => [999999.99, 99999999],
        ];
    }
}
```

---

## Exemplo 2: Teste de um serviço (com mocks)

```php
<?php

declare(strict_types=1);

namespace App\Tests\Unit\Application\Service;

use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Test;
use App\Application\Service\ReservationService;
use App\Domain\Entity\Reservation;
use App\Domain\Entity\Sejour;
use App\Domain\Entity\Participant;
use App\Domain\Repository\ReservationRepositoryInterface;
use App\Domain\Repository\SejourRepositoryInterface;
use App\Domain\Exception\SejourCompletException;
use App\Application\Mailer\ReservationMailer;
use Doctrine\ORM\EntityManagerInterface;
use Psr\Log\LoggerInterface;
use PHPUnit\Framework\TestCase;
use PHPUnit\Framework\MockObject\MockObject;

/**
 * Testes unitários: ReservationService
 */
#[CoversClass(\App\Application\Service\ReservationService::class)]
class ReservationServiceTest extends TestCase
{
    private ReservationService $service;
    private ReservationRepositoryInterface|MockObject $reservationRepositoryMock;
    private SejourRepositoryInterface|MockObject $sejourRepositoryMock;
    private ReservationMailer|MockObject $mailerMock;
    private EntityManagerInterface|MockObject $entityManagerMock;
    private LoggerInterface|MockObject $loggerMock;

    protected function setUp(): void
    {
        // Criar todos os mocks
        $this->reservationRepositoryMock = $this->createMock(ReservationRepositoryInterface::class);
        $this->sejourRepositoryMock = $this->createMock(SejourRepositoryInterface::class);
        $this->mailerMock = $this->createMock(ReservationMailer::class);
        $this->entityManagerMock = $this->createMock(EntityManagerInterface::class);
        $this->loggerMock = $this->createMock(LoggerInterface::class);

        // Criar o serviço com os mocks
        $this->service = new ReservationService(
            $this->reservationRepositoryMock,
            $this->sejourRepositoryMock,
            $this->mailerMock,
            $this->entityManagerMock,
            $this->loggerMock
        );
    }

    #[Test]
    public function it_creates_reservation_successfully(): void
    {
        // ARRANGE
        $sejour = $this->createSejour('Guadeloupe', 10);
        $data = [
            'sejour_id' => 1,
            'email_contact' => 'client@example.com',
            'telephone_contact' => '0612345678',
            'participants' => [
                ['nom' => 'Dupont', 'prenom' => 'Jean', 'date_naissance' => '1990-01-15'],
            ],
        ];

        // Configuração dos mocks
        $this->sejourRepositoryMock
            ->expects($this->once())
            ->method('find')
            ->with(1)
            ->willReturn($sejour);

        $this->entityManagerMock
            ->expects($this->once())
            ->method('beginTransaction');

        $this->entityManagerMock
            ->expects($this->once())
            ->method('commit');

        $this->reservationRepositoryMock
            ->expects($this->once())
            ->method('save')
            ->with($this->isInstanceOf(Reservation::class), true);

        $this->mailerMock
            ->expects($this->exactly(2))
            ->method('sendConfirmationClient')
            ->willReturnCallback(function (Reservation $reservation) {
                $this->assertEquals('client@example.com', $reservation->getEmailContact());
            });

        $this->loggerMock
            ->expects($this->once())
            ->method('info')
            ->with(
                'Reserva criada com sucesso',
                $this->arrayHasKey('reservation_id')
            );

        // ACT
        $reservation = $this->service->createReservation($data);

        // ASSERT
        $this->assertInstanceOf(Reservation::class, $reservation);
        $this->assertEquals('en_attente', $reservation->getStatut());
        $this->assertCount(1, $reservation->getParticipants());
    }

    #[Test]
    public function it_throws_exception_when_sejour_not_found(): void
    {
        // ARRANGE
        $data = [
            'sejour_id' => 999,
            'email_contact' => 'client@example.com',
            'telephone_contact' => '0612345678',
            'participants' => [],
        ];

        $this->sejourRepositoryMock
            ->expects($this->once())
            ->method('find')
            ->with(999)
            ->willReturn(null);

        // ASSERT
        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage('Estadia não encontrada');

        // ACT
        $this->service->createReservation($data);
    }

    #[Test]
    public function it_throws_exception_when_sejour_full(): void
    {
        // ARRANGE
        $sejourComplet = $this->createSejour('Martinique', 10);
        $sejourComplet->setPlacesRestantes(0); // Lotada!

        $data = [
            'sejour_id' => 1,
            'email_contact' => 'client@example.com',
            'telephone_contact' => '0612345678',
            'participants' => [
                ['nom' => 'Dupont', 'prenom' => 'Jean', 'date_naissance' => '1990-01-15'],
            ],
        ];

        $this->sejourRepositoryMock
            ->expects($this->once())
            ->method('find')
            ->with(1)
            ->willReturn($sejourComplet);

        // ASSERT
        $this->expectException(SejourCompletException::class);

        // ACT
        $this->service->createReservation($data);
    }

    #[Test]
    public function it_rollbacks_transaction_on_error(): void
    {
        // ARRANGE
        $sejour = $this->createSejour('Guadeloupe', 10);
        $data = [
            'sejour_id' => 1,
            'email_contact' => 'client@example.com',
            'telephone_contact' => '0612345678',
            'participants' => [
                ['nom' => 'Dupont', 'prenom' => 'Jean', 'date_naissance' => '1990-01-15'],
            ],
        ];

        $this->sejourRepositoryMock
            ->method('find')
            ->willReturn($sejour);

        $this->entityManagerMock
            ->expects($this->once())
            ->method('beginTransaction');

        // Simular um erro ao guardar
        $this->reservationRepositoryMock
            ->method('save')
            ->willThrowException(new \RuntimeException('Database error'));

        $this->entityManagerMock
            ->expects($this->once())
            ->method('rollback');

        $this->loggerMock
            ->expects($this->once())
            ->method('error')
            ->with('Erro na criação da reserva', $this->anything());

        // ASSERT
        $this->expectException(\RuntimeException::class);

        // ACT
        $this->service->createReservation($data);
    }

    #[Test]
    #[DataProvider('invalidParticipantDataProvider')]
    public function it_throws_exception_for_invalid_participant_data(array $participantData, string $expectedMessage): void
    {
        // ARRANGE
        $sejour = $this->createSejour('Guadeloupe', 10);
        $data = [
            'sejour_id' => 1,
            'email_contact' => 'client@example.com',
            'telephone_contact' => '0612345678',
            'participants' => [$participantData],
        ];

        $this->sejourRepositoryMock
            ->method('find')
            ->willReturn($sejour);

        // ASSERT
        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage($expectedMessage);

        // ACT
        $this->service->createReservation($data);
    }

    /**
     * @return array<string, array{0: array<string, mixed>, 1: string}>
     */
    public static function invalidParticipantDataProvider(): array
    {
        return [
            'empty nom' => [
                ['nom' => '', 'prenom' => 'Jean', 'date_naissance' => '1990-01-15'],
                'Apelido e nome próprio obrigatórios',
            ],
            'empty prenom' => [
                ['nom' => 'Dupont', 'prenom' => '', 'date_naissance' => '1990-01-15'],
                'Apelido e nome próprio obrigatórios',
            ],
            'underage participant' => [
                ['nom' => 'Dupont', 'prenom' => 'Enfant', 'date_naissance' => '2020-01-15'],
                'O participante deve ser maior de idade',
            ],
        ];
    }

    // ========================================
    // HELPERS
    // ========================================

    private function createSejour(string $destination, int $capacite): Sejour
    {
        $sejour = new Sejour();
        $sejour->setDestination($destination);
        $sejour->setCapacite($capacite);
        $sejour->setPlacesRestantes($capacite);
        $sejour->setPrixTtc(Money::fromEuros(1299.99));

        return $sejour;
    }
}
```

---

## Asserções comuns do PHPUnit

```php
// Igualdade
$this->assertEquals($expected, $actual);
$this->assertSame($expected, $actual); // Strict (===)
$this->assertNotEquals($expected, $actual);

// Types
$this->assertIsString($value);
$this->assertIsInt($value);
$this->assertIsBool($value);
$this->assertIsArray($value);
$this->assertInstanceOf(ClassName::class, $object);

// Null/Empty
$this->assertNull($value);
$this->assertNotNull($value);
$this->assertEmpty($array);
$this->assertNotEmpty($array);

// Booleanos
$this->assertTrue($condition);
$this->assertFalse($condition);

// Strings
$this->assertStringContainsString('needle', $haystack);
$this->assertStringStartsWith('prefix', $string);
$this->assertStringEndsWith('suffix', $string);
$this->assertMatchesRegularExpression('/pattern/', $string);

// Arrays
$this->assertCount(3, $array);
$this->assertContains('value', $array);
$this->assertArrayHasKey('key', $array);
$this->assertArrayNotHasKey('key', $array);

// Exceptions
$this->expectException(ExceptionClass::class);
$this->expectExceptionMessage('Expected message');
$this->expectExceptionCode(500);

// Floats (com delta)
$this->assertEqualsWithDelta(1.5, 1.51, 0.1);

// Objects
$this->assertObjectHasProperty('property', $object);
```

---

## Mocking com PHPUnit

```php
// Criar um mock
$mock = $this->createMock(MyInterface::class);

// Stub (valor de retorno)
$mock->method('getValue')->willReturn(42);

// Expectation (verificação de chamada)
$mock->expects($this->once())
     ->method('save')
     ->with($this->equalTo($expectedArg))
     ->willReturn(true);

// Vários retornos
$mock->method('getNext')
     ->willReturnOnConsecutiveCalls(1, 2, 3);

// Exception
$mock->method('process')
     ->willThrowException(new \RuntimeException('Error'));

// Callback
$mock->method('calculate')
     ->willReturnCallback(fn($x) => $x * 2);

// Matchers
$this->once()           // Chamado exatamente 1 vez
$this->never()          // Nunca chamado
$this->exactly(3)       // Chamado exatamente 3 vezes
$this->atLeastOnce()    // Pelo menos 1 vez
$this->any()            // Qualquer número de vezes
```

---

## Boas práticas

### ✅ DO

```php
// Nome de teste expressivo
public function it_confirms_reservation_when_payment_received(): void

// Padrão AAA claro
public function it_calculates_total_price(): void
{
    // ARRANGE
    $reservation = new Reservation(...);

    // ACT
    $total = $reservation->getMontantTotal();

    // ASSERT
    $this->assertEquals(1299.99, $total->toEuros());
}

// Um único conceito por teste
public function it_adds_participant(): void { /* ... */ }
public function it_throws_exception_when_sejour_full(): void { /* ... */ }
```

### ❌ DON'T

```php
// Nome vago
public function test1(): void

// Demasiadas responsabilidades
public function testEverything(): void
{
    // Teste de 50 linhas que verifica 10 coisas diferentes
}

// Dependências reais (já não é unitário)
public function testWithRealDatabase(): void
{
    $em = new EntityManager(...); // ❌ EntityManager real
}
```

---

## Checklist Teste Unitário

- [ ] Padrão AAA (Arrange, Act, Assert)
- [ ] Nome expressivo `it_[comportamento]_when_[condicao]`
- [ ] Uma única responsabilidade por teste
- [ ] Mocks para todas as dependências
- [ ] Asserções claras e precisas
- [ ] Data providers para testes parametrizados
- [ ] Cobertura > 80% do código testado
- [ ] Rápido (< 100ms para todos os testes unitários)
- [ ] Independente (sem ordem de execução)
- [ ] Documentação PHPDoc se a lógica for complexa
