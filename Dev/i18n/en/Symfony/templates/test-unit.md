# Template: Unit Test (PHPUnit)

> **TDD Pattern** - Unit tests to validate business logic in isolation
> Reference: `.claude/references/symfony/testing.md`

## What Is a Unit Test?

A unit test:
- ✅ **Tests an isolated unit** (class, method)
- ✅ **Is fast** (< 10ms per test)
- ✅ **Has no external dependencies** (database, filesystem, HTTP)
- ✅ **Uses mocks** for dependencies
- ✅ **Follows the AAA pattern** (Arrange, Act, Assert)

---

## PHPUnit 13 Template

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
 * Unit tests: [ClassToTest]
 *
 * What is tested:
 * - [Behavior 1]
 * - [Behavior 2]
 * - [Edge cases]
 */
#[CoversClass(\App\[Namespace]\[ClassToTest]::class)]
class [ClassToTest]Test extends TestCase
{
    private [ClassToTest] $sut; // System Under Test
    private [Dependency]|MockObject $dependencyMock;

    /**
     * Setup run before each test
     */
    protected function setUp(): void
    {
        // Create the mocks
        $this->dependencyMock = $this->createMock([Dependency]::class);

        // Create the SUT (System Under Test)
        $this->sut = new [ClassToTest]($this->dependencyMock);
    }

    /**
     * Cleanup after each test (optional)
     */
    protected function tearDown(): void
    {
        // Release resources if necessary
    }

    /**
     * Naming convention: it_[expected_behavior]_when_[condition]
     */
    #[Test]
    public function it_[behavior]_when_[condition](): void
    {
        // ========================================
        // ARRANGE - Prepare the data
        // ========================================
        $input = 'test value';

        // Configure the mock
        $this->dependencyMock
            ->expects($this->once())
            ->method('someMethod')
            ->with($input)
            ->willReturn('mocked result');

        // ========================================
        // ACT - Execute the action
        // ========================================
        $result = $this->sut->methodToTest($input);

        // ========================================
        // ASSERT - Verify the result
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
     * Data provider for parameterized tests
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

## Example 1: Testing a Value Object (Money)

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
 * Unit tests: Money Value Object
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
        $withTax = $basePrice->multiply(1.20); // +20% VAT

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
        $this->expectExceptionMessage('The amount cannot be negative');

        // ACT
        Money::fromCents(-100);
    }

    #[Test]
    public function it_throws_exception_for_amount_exceeding_limit(): void
    {
        // ASSERT
        $this->expectException(\InvalidArgumentException::class);
        $this->expectExceptionMessage('The amount exceeds the limit');

        // ACT
        Money::fromCents(100000000); // > EUR 999,999.99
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

## Example 2: Testing a Service (with mocks)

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
 * Unit tests: ReservationService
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
        // Create all the mocks
        $this->reservationRepositoryMock = $this->createMock(ReservationRepositoryInterface::class);
        $this->sejourRepositoryMock = $this->createMock(SejourRepositoryInterface::class);
        $this->mailerMock = $this->createMock(ReservationMailer::class);
        $this->entityManagerMock = $this->createMock(EntityManagerInterface::class);
        $this->loggerMock = $this->createMock(LoggerInterface::class);

        // Create the service with the mocks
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

        // Configure the mocks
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
                'Booking created successfully',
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
        $this->expectExceptionMessage('Trip not found');

        // ACT
        $this->service->createReservation($data);
    }

    #[Test]
    public function it_throws_exception_when_sejour_full(): void
    {
        // ARRANGE
        $sejourComplet = $this->createSejour('Martinique', 10);
        $sejourComplet->setPlacesRestantes(0); // Full!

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

        // Simulate an error on save
        $this->reservationRepositoryMock
            ->method('save')
            ->willThrowException(new \RuntimeException('Database error'));

        $this->entityManagerMock
            ->expects($this->once())
            ->method('rollback');

        $this->loggerMock
            ->expects($this->once())
            ->method('error')
            ->with('Booking creation error', $this->anything());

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
                'Last name and first name are required',
            ],
            'empty prenom' => [
                ['nom' => 'Dupont', 'prenom' => '', 'date_naissance' => '1990-01-15'],
                'Last name and first name are required',
            ],
            'underage participant' => [
                ['nom' => 'Dupont', 'prenom' => 'Enfant', 'date_naissance' => '2020-01-15'],
                'Participant must be an adult',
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

## Common PHPUnit Assertions

```php
// Equality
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

// Booleans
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

// Floats (with delta)
$this->assertEqualsWithDelta(1.5, 1.51, 0.1);

// Objects
$this->assertObjectHasProperty('property', $object);
```

---

## Mocking with PHPUnit

```php
// Create a mock
$mock = $this->createMock(MyInterface::class);

// Stub (return value)
$mock->method('getValue')->willReturn(42);

// Expectation (call verification)
$mock->expects($this->once())
     ->method('save')
     ->with($this->equalTo($expectedArg))
     ->willReturn(true);

// Multiple returns
$mock->method('getNext')
     ->willReturnOnConsecutiveCalls(1, 2, 3);

// Exception
$mock->method('process')
     ->willThrowException(new \RuntimeException('Error'));

// Callback
$mock->method('calculate')
     ->willReturnCallback(fn($x) => $x * 2);

// Matchers
$this->once()           // Called exactly once
$this->never()          // Never called
$this->exactly(3)       // Called exactly 3 times
$this->atLeastOnce()    // At least once
$this->any()            // Any number of times
```

---

## Best Practices

### ✅ DO

```php
// Expressive test name
public function it_confirms_reservation_when_payment_received(): void

// Clear AAA pattern
public function it_calculates_total_price(): void
{
    // ARRANGE
    $reservation = new Reservation(...);

    // ACT
    $total = $reservation->getMontantTotal();

    // ASSERT
    $this->assertEquals(1299.99, $total->toEuros());
}

// Only one concept per test
public function it_adds_participant(): void { /* ... */ }
public function it_throws_exception_when_sejour_full(): void { /* ... */ }
```

### ❌ DON'T

```php
// Vague name
public function test1(): void

// Too many responsibilities
public function testEverything(): void
{
    // 50-line test that checks 10 different things
}

// Real dependencies (no longer a unit test)
public function testWithRealDatabase(): void
{
    $em = new EntityManager(...); // ❌ Real EntityManager
}
```

---

## Unit Test Checklist

- [ ] AAA pattern (Arrange, Act, Assert)
- [ ] Expressive name `it_[behavior]_when_[condition]`
- [ ] A single responsibility per test
- [ ] Mocks for all dependencies
- [ ] Clear and precise assertions
- [ ] Data providers for parameterized tests
- [ ] Coverage > 80% of the tested code
- [ ] Fast (< 100ms for all unit tests)
- [ ] Independent (no execution order)
- [ ] PHPDoc documentation if the logic is complex
