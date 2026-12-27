# Template: Teste de Integração (PHPUnit)

> **Padrão TDD** - Testes de integração para validar a interação entre componentes
> Referência: `.claude/references/symfony/testing.md`

## O que é um teste de integração?

Um teste de integração:
- ✅ **Testa a interação** entre vários componentes
- ✅ **Utiliza a infraestrutura real** (base de dados, Symfony Kernel)
- ✅ **É mais lento** do que os testes unitários (< 1s por teste)
- ✅ **Transações automáticas** (rollback após cada teste)
- ✅ **Fixtures de dados** para o setup

---

## Template PHPUnit 13 (Symfony WebTestCase)

```php
<?php

declare(strict_types=1);

namespace App\Tests\Integration\[Namespace];

use PHPUnit\Framework\Attributes\Group;
use PHPUnit\Framework\Attributes\Test;
use App\Entity\[Entity];
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\HttpFoundation\Response;

/**
 * Testes de integração: [Feature]
 *
 * O que é testado:
 * - [Interação componente 1 + componente 2]
 * - [Persistência na base de dados]
 * - [Workflow completo]
 */
#[Group('integration')]
class [Feature]IntegrationTest extends WebTestCase
{
    private ?EntityManagerInterface $entityManager;

    /**
     * Setup executado antes de cada teste
     */
    protected function setUp(): void
    {
        // Arrancar o kernel do Symfony
        self::bootKernel();

        // Obter o EntityManager
        $this->entityManager = self::getContainer()
            ->get('doctrine')
            ->getManager();

        // Iniciar uma transação (auto-rollback)
        $this->entityManager->beginTransaction();
    }

    /**
     * Limpeza após cada teste
     */
    protected function tearDown(): void
    {
        // Rollback automático da transação
        if ($this->entityManager && $this->entityManager->getConnection()->isTransactionActive()) {
            $this->entityManager->rollback();
        }

        // Fechar o EntityManager
        if ($this->entityManager) {
            $this->entityManager->close();
            $this->entityManager = null;
        }

        parent::tearDown();
    }

    #[Test]
    public function it_[comportamento]_with_real_database(): void
    {
        // ========================================
        // ARRANGE - Fixtures
        // ========================================
        $entity = new [Entity]();
        // Configuração...

        $this->entityManager->persist($entity);
        $this->entityManager->flush();

        // ========================================
        // ACT - Execução
        // ========================================
        $result = $this->entityManager
            ->getRepository([Entity]::class)
            ->find($entity->getId());

        // ========================================
        // ASSERT - Verificação
        // ========================================
        $this->assertNotNull($result);
        $this->assertEquals($entity->getId(), $result->getId());
    }
}
```

---

## Exemplo 1: Teste Controller + base de dados (WebTestCase)

```php
<?php

declare(strict_types=1);

namespace App\Tests\Integration\Controller;

use PHPUnit\Framework\Attributes\Group;
use PHPUnit\Framework\Attributes\Test;
use App\Entity\Reservation;
use App\Entity\Sejour;
use App\Entity\Participant;
use App\Domain\ValueObject\Money;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\HttpFoundation\Response;

/**
 * Testes de integração: ReservationController
 */
#[Group('integration')]
#[Group('controller')]
class ReservationControllerTest extends WebTestCase
{
    private EntityManagerInterface $entityManager;

    protected function setUp(): void
    {
        self::bootKernel();
        $this->entityManager = self::getContainer()->get('doctrine')->getManager();
        $this->entityManager->beginTransaction();
    }

    protected function tearDown(): void
    {
        if ($this->entityManager->getConnection()->isTransactionActive()) {
            $this->entityManager->rollback();
        }
        $this->entityManager->close();
        parent::tearDown();
    }

    #[Test]
    public function it_creates_reservation_via_form_submission(): void
    {
        // ARRANGE
        $client = static::createClient();

        // Criar uma estadia na base de dados
        $sejour = $this->createSejour('Guadeloupe', 10);

        // ACT - Submeter o formulário
        $crawler = $client->request('GET', '/reservation/new');

        $form = $crawler->selectButton('Reservar')->form([
            'reservation_form[sejour]' => $sejour->getId(),
            'reservation_form[emailContact]' => 'client@example.com',
            'reservation_form[telephoneContact]' => '0612345678',
            'reservation_form[participants][0][nom]' => 'Dupont',
            'reservation_form[participants][0][prenom]' => 'Jean',
            'reservation_form[participants][0][dateNaissance]' => '1990-01-15',
        ]);

        $client->submit($form);

        // ASSERT - Verificar o redirecionamento
        $this->assertResponseRedirects('/reservation/confirmation');

        $client->followRedirect();
        $this->assertResponseIsSuccessful();
        $this->assertSelectorTextContains('h1', 'Reserva confirmada');

        // Verificar na base de dados
        $reservations = $this->entityManager
            ->getRepository(Reservation::class)
            ->findBy(['emailContact' => 'client@example.com']);

        $this->assertCount(1, $reservations);

        $reservation = $reservations[0];
        $this->assertEquals('en_attente', $reservation->getStatut());
        $this->assertCount(1, $reservation->getParticipants());
        $this->assertEquals('Dupont', $reservation->getParticipants()[0]->getNom());
    }

    #[Test]
    public function it_sends_confirmation_emails_after_reservation(): void
    {
        // ARRANGE
        $client = static::createClient();
        $sejour = $this->createSejour('Martinique', 10);

        // ACT
        $client->request('POST', '/api/reservation/create', [
            'sejour_id' => $sejour->getId(),
            'email_contact' => 'client@example.com',
            'telephone_contact' => '0612345678',
            'participants' => [
                ['nom' => 'Martin', 'prenom' => 'Sophie', 'date_naissance' => '1985-05-20'],
            ],
        ]);

        // ASSERT - Verificar a resposta
        $this->assertResponseIsSuccessful();

        // Verificar os e-mails enviados
        $this->assertEmailCount(2); // Client + Admin

        $clientEmail = $this->getMailerMessage(0);
        $this->assertEmailAddressContains($clientEmail, 'to', 'client@example.com');
        $this->assertEmailHeaderSame($clientEmail, 'subject', 'Confirmação de reserva');

        $adminEmail = $this->getMailerMessage(1);
        $this->assertEmailAddressContains($adminEmail, 'to', 'admin@example.com');
    }

    #[Test]
    public function it_returns_error_when_sejour_full(): void
    {
        // ARRANGE
        $client = static::createClient();

        // Criar uma estadia lotada
        $sejourComplet = $this->createSejour('Saint-Martin', 1);
        $sejourComplet->setPlacesRestantes(0);
        $this->entityManager->flush();

        // ACT
        $client->request('POST', '/api/reservation/create', [
            'sejour_id' => $sejourComplet->getId(),
            'email_contact' => 'client@example.com',
            'telephone_contact' => '0612345678',
            'participants' => [
                ['nom' => 'Dupont', 'prenom' => 'Jean', 'date_naissance' => '1990-01-15'],
            ],
        ]);

        // ASSERT
        $this->assertResponseStatusCodeSame(Response::HTTP_CONFLICT);

        $response = json_decode($client->getResponse()->getContent(), true);
        $this->assertEquals('Estadia lotada', $response['error']);
    }

    #[Test]
    public function it_validates_form_data(): void
    {
        // ARRANGE
        $client = static::createClient();
        $sejour = $this->createSejour('Guadeloupe', 10);

        // ACT - Dados inválidos
        $crawler = $client->request('GET', '/reservation/new');

        $form = $crawler->selectButton('Reservar')->form([
            'reservation_form[sejour]' => $sejour->getId(),
            'reservation_form[emailContact]' => 'invalid-email', // E-mail inválido
            'reservation_form[telephoneContact]' => '123', // Demasiado curto
            'reservation_form[participants][0][nom]' => '', // Vazio
        ]);

        $client->submit($form);

        // ASSERT - Sem redirecionamento (erros de validação)
        $this->assertResponseIsUnprocessable();
        $this->assertSelectorExists('.form-error');
        $this->assertSelectorTextContains('.form-error', 'E-mail inválido');
        $this->assertSelectorTextContains('.form-error', 'Apelido obrigatório');
    }

    #[Test]
    public function it_calculates_total_price_correctly(): void
    {
        // ARRANGE
        $client = static::createClient();
        $sejour = $this->createSejour('Guadeloupe', 10);
        $sejour->setPrixTtc(Money::fromEuros(1000.00));
        $this->entityManager->flush();

        // ACT - 2 participantes
        $client->request('POST', '/api/reservation/create', [
            'sejour_id' => $sejour->getId(),
            'email_contact' => 'client@example.com',
            'telephone_contact' => '0612345678',
            'participants' => [
                ['nom' => 'Dupont', 'prenom' => 'Jean', 'date_naissance' => '1990-01-15'],
                ['nom' => 'Martin', 'prenom' => 'Marie', 'date_naissance' => '1985-05-20'],
            ],
        ]);

        // ASSERT
        $response = json_decode($client->getResponse()->getContent(), true);

        // 1000 € × 2 participantes = 2000 €
        $this->assertEquals(2000.00, $response['montant_total']);

        // Verificar na base de dados
        $reservation = $this->entityManager
            ->getRepository(Reservation::class)
            ->find($response['id']);

        $this->assertEquals(2000.00, $reservation->getMontantTotal()->toEuros());
    }

    #[Test]
    public function it_applies_single_supplement_for_one_participant(): void
    {
        // ARRANGE
        $client = static::createClient();
        $sejour = $this->createSejour('Martinique', 10);
        $sejour->setPrixTtc(Money::fromEuros(1000.00));
        $this->entityManager->flush();

        // ACT - apenas 1 participante
        $client->request('POST', '/api/reservation/create', [
            'sejour_id' => $sejour->getId(),
            'email_contact' => 'client@example.com',
            'telephone_contact' => '0612345678',
            'participants' => [
                ['nom' => 'Dupont', 'prenom' => 'Jean', 'date_naissance' => '1990-01-15'],
            ],
        ]);

        // ASSERT
        $response = json_decode($client->getResponse()->getContent(), true);

        // 1000 € + 30% de suplemento individual = 1300 €
        $this->assertEquals(1300.00, $response['montant_total']);
    }

    // ========================================
    // HELPERS
    // ========================================

    private function createSejour(string $destination, int $capacite): Sejour
    {
        $sejour = new Sejour();
        $sejour->setDestination($destination);
        $sejour->setDescription('Magnífica estadia nas Antilhas');
        $sejour->setDateDebut(new \DateTimeImmutable('2025-02-15'));
        $sejour->setDateFin(new \DateTimeImmutable('2025-02-22'));
        $sejour->setCapacite($capacite);
        $sejour->setPlacesRestantes($capacite);
        $sejour->setPrixTtc(Money::fromEuros(1299.99));

        $this->entityManager->persist($sejour);
        $this->entityManager->flush();

        return $sejour;
    }
}
```

---

## Exemplo 2: Teste de Repository (Doctrine)

```php
<?php

declare(strict_types=1);

namespace App\Tests\Integration\Repository;

use PHPUnit\Framework\Attributes\Group;
use PHPUnit\Framework\Attributes\Test;
use App\Entity\Reservation;
use App\Entity\Sejour;
use App\Repository\ReservationRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

/**
 * Testes de integração: ReservationRepository
 */
#[Group('integration')]
#[Group('repository')]
class ReservationRepositoryTest extends KernelTestCase
{
    private EntityManagerInterface $entityManager;
    private ReservationRepository $repository;

    protected function setUp(): void
    {
        self::bootKernel();

        $this->entityManager = self::getContainer()->get('doctrine')->getManager();
        $this->repository = $this->entityManager->getRepository(Reservation::class);

        $this->entityManager->beginTransaction();
    }

    protected function tearDown(): void
    {
        if ($this->entityManager->getConnection()->isTransactionActive()) {
            $this->entityManager->rollback();
        }
        $this->entityManager->close();
        parent::tearDown();
    }

    #[Test]
    public function it_saves_and_retrieves_reservation(): void
    {
        // ARRANGE
        $sejour = $this->createSejour('Guadeloupe');
        $reservation = new Reservation($sejour, 'client@example.com', '0612345678');

        // ACT - Guardar
        $this->repository->save($reservation, true);

        // Obter
        $retrieved = $this->repository->find($reservation->getId());

        // ASSERT
        $this->assertNotNull($retrieved);
        $this->assertEquals($reservation->getId(), $retrieved->getId());
        $this->assertEquals('client@example.com', $retrieved->getEmailContact());
    }

    #[Test]
    public function it_finds_reservations_by_sejour(): void
    {
        // ARRANGE
        $sejour1 = $this->createSejour('Guadeloupe');
        $sejour2 = $this->createSejour('Martinique');

        $reservation1 = new Reservation($sejour1, 'client1@example.com', '0612345678');
        $reservation2 = new Reservation($sejour1, 'client2@example.com', '0687654321');
        $reservation3 = new Reservation($sejour2, 'client3@example.com', '0698765432');

        $this->repository->save($reservation1, true);
        $this->repository->save($reservation2, true);
        $this->repository->save($reservation3, true);

        // ACT
        $reservations = $this->repository->findBy(['sejour' => $sejour1]);

        // ASSERT
        $this->assertCount(2, $reservations);
        $this->assertEquals($sejour1->getId(), $reservations[0]->getSejour()->getId());
    }

    #[Test]
    public function it_finds_confirmed_reservations(): void
    {
        // ARRANGE
        $sejour = $this->createSejour('Guadeloupe');

        $reservation1 = new Reservation($sejour, 'client1@example.com', '0612345678');
        $reservation1->addParticipant($this->createParticipant());
        $reservation1->confirm();

        $reservation2 = new Reservation($sejour, 'client2@example.com', '0687654321');
        // Não confirmada

        $this->repository->save($reservation1, true);
        $this->repository->save($reservation2, true);

        // ACT
        $confirmedReservations = $this->repository->findBy(['statut' => 'confirmee']);

        // ASSERT
        $this->assertCount(1, $confirmedReservations);
        $this->assertTrue($confirmedReservations[0]->isConfirmee());
    }

    #[Test]
    public function it_counts_participants_for_sejour(): void
    {
        // ARRANGE
        $sejour = $this->createSejour('Martinique');

        $reservation1 = new Reservation($sejour, 'client1@example.com', '0612345678');
        $reservation1->addParticipant($this->createParticipant());
        $reservation1->addParticipant($this->createParticipant());

        $reservation2 = new Reservation($sejour, 'client2@example.com', '0687654321');
        $reservation2->addParticipant($this->createParticipant());

        $this->repository->save($reservation1, true);
        $this->repository->save($reservation2, true);

        // ACT
        $count = $this->repository->countParticipantsBySejour($sejour);

        // ASSERT
        $this->assertEquals(3, $count); // 2 + 1
    }

    #[Test]
    public function it_deletes_reservation_with_cascade(): void
    {
        // ARRANGE
        $sejour = $this->createSejour('Guadeloupe');
        $reservation = new Reservation($sejour, 'client@example.com', '0612345678');

        $participant = $this->createParticipant();
        $reservation->addParticipant($participant);

        $this->repository->save($reservation, true);

        $participantId = $participant->getId();

        // ACT - Eliminar a reserva
        $this->repository->remove($reservation, true);

        // ASSERT - Reserva eliminada
        $this->assertNull($this->repository->find($reservation->getId()));

        // Participante também eliminado (cascade + orphanRemoval)
        $participantRepo = $this->entityManager->getRepository(Participant::class);
        $this->assertNull($participantRepo->find($participantId));
    }

    // ========================================
    // HELPERS
    // ========================================

    private function createSejour(string $destination): Sejour
    {
        $sejour = new Sejour();
        $sejour->setDestination($destination);
        $sejour->setDateDebut(new \DateTimeImmutable('2025-02-15'));
        $sejour->setDateFin(new \DateTimeImmutable('2025-02-22'));
        $sejour->setCapacite(10);
        $sejour->setPlacesRestantes(10);
        $sejour->setPrixTtc(Money::fromEuros(1299.99));

        $this->entityManager->persist($sejour);
        $this->entityManager->flush();

        return $sejour;
    }

    private function createParticipant(): Participant
    {
        $participant = new Participant();
        $participant->setNom('Dupont');
        $participant->setPrenom('Jean');
        $participant->setDateNaissance(new \DateTimeImmutable('1990-01-15'));

        return $participant;
    }
}
```

---

## Exemplo 3: Teste de serviço com base de dados real

```php
<?php

declare(strict_types=1);

namespace App\Tests\Integration\Service;

use PHPUnit\Framework\Attributes\Group;
use PHPUnit\Framework\Attributes\Test;
use App\Application\Service\ReservationService;
use App\Entity\Sejour;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

/**
 * Testes de integração: ReservationService (com base de dados real)
 */
#[Group('integration')]
class ReservationServiceIntegrationTest extends KernelTestCase
{
    private ReservationService $service;
    private EntityManagerInterface $entityManager;

    protected function setUp(): void
    {
        self::bootKernel();

        $this->service = self::getContainer()->get(ReservationService::class);
        $this->entityManager = self::getContainer()->get('doctrine')->getManager();

        $this->entityManager->beginTransaction();
    }

    protected function tearDown(): void
    {
        if ($this->entityManager->getConnection()->isTransactionActive()) {
            $this->entityManager->rollback();
        }
        $this->entityManager->close();
        parent::tearDown();
    }

    #[Test]
    public function it_creates_reservation_with_real_persistence(): void
    {
        // ARRANGE
        $sejour = $this->createSejour('Guadeloupe', 10);

        $data = [
            'sejour_id' => $sejour->getId(),
            'email_contact' => 'client@example.com',
            'telephone_contact' => '0612345678',
            'participants' => [
                ['nom' => 'Dupont', 'prenom' => 'Jean', 'date_naissance' => '1990-01-15'],
            ],
        ];

        // ACT
        $reservation = $this->service->createReservation($data);

        // Recarregar a partir da base de dados
        $this->entityManager->clear();
        $reservationFromDb = $this->entityManager
            ->getRepository(Reservation::class)
            ->find($reservation->getId());

        // ASSERT
        $this->assertNotNull($reservationFromDb);
        $this->assertEquals('en_attente', $reservationFromDb->getStatut());
        $this->assertCount(1, $reservationFromDb->getParticipants());
    }

    private function createSejour(string $destination, int $capacite): Sejour
    {
        $sejour = new Sejour();
        $sejour->setDestination($destination);
        $sejour->setCapacite($capacite);
        $sejour->setPlacesRestantes($capacite);

        $this->entityManager->persist($sejour);
        $this->entityManager->flush();

        return $sejour;
    }
}
```

---

## Fixtures de dados

```php
// Método 1: Fixtures inline
private function loadFixtures(): void
{
    $sejour1 = new Sejour();
    $sejour1->setDestination('Guadeloupe');
    // ...
    $this->entityManager->persist($sejour1);

    $sejour2 = new Sejour();
    $sejour2->setDestination('Martinique');
    // ...
    $this->entityManager->persist($sejour2);

    $this->entityManager->flush();
}

// Método 2: Utilizar o DoctrineFixturesBundle
use Doctrine\Bundle\FixturesBundle\FixtureGroupInterface;

protected function setUp(): void
{
    self::bootKernel();

    // Carregar as fixtures do grupo "test"
    $this->loadFixtures([
        SejourFixtures::class,
    ]);
}
```

---

## Checklist Teste de Integração

- [ ] Extends `WebTestCase` ou `KernelTestCase`
- [ ] Transação em `setUp()` + rollback em `tearDown()`
- [ ] Fixtures de dados claras
- [ ] Testar a interação entre componentes
- [ ] Verificar a persistência na base de dados
- [ ] Testar os casos de erro (restrições da base de dados, etc.)
- [ ] Asserções sobre os e-mails enviados (se aplicável)
- [ ] Desempenho aceitável (< 1s por teste)
- [ ] Limpeza completa em `tearDown()`
- [ ] Grupo `@group integration` para isolamento
