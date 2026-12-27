# Template: Integrationstest (PHPUnit)

> **TDD-Pattern** - Integrationstests zur Prüfung des Zusammenspiels der Komponenten
> Referenz: `.claude/references/symfony/testing.md`

## Was ist ein Integrationstest?

Ein Integrationstest:
- ✅ **Testet das Zusammenspiel** mehrerer Komponenten
- ✅ **Nutzt die echte Infrastruktur** (Datenbank, Symfony Kernel)
- ✅ **Ist langsamer** als Unit-Tests (< 1s pro Test)
- ✅ **Automatische Transaktionen** (Rollback nach jedem Test)
- ✅ **Daten-Fixtures** für das Setup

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
 * Integrationstests: [Feature]
 *
 * Was getestet wird:
 * - [Zusammenspiel Komponente 1 + Komponente 2]
 * - [Persistierung in der Datenbank]
 * - [Vollständiger Workflow]
 */
#[Group('integration')]
class [Feature]IntegrationTest extends WebTestCase
{
    private ?EntityManagerInterface $entityManager;

    /**
     * Setup, das vor jedem Test ausgeführt wird
     */
    protected function setUp(): void
    {
        // Den Symfony-Kernel booten
        self::bootKernel();

        // Den EntityManager holen
        $this->entityManager = self::getContainer()
            ->get('doctrine')
            ->getManager();

        // Eine Transaktion starten (Auto-Rollback)
        $this->entityManager->beginTransaction();
    }

    /**
     * Aufräumen nach jedem Test
     */
    protected function tearDown(): void
    {
        // Automatischer Rollback der Transaktion
        if ($this->entityManager && $this->entityManager->getConnection()->isTransactionActive()) {
            $this->entityManager->rollback();
        }

        // Den EntityManager schließen
        if ($this->entityManager) {
            $this->entityManager->close();
            $this->entityManager = null;
        }

        parent::tearDown();
    }

    #[Test]
    public function it_[behavior]_with_real_database(): void
    {
        // ========================================
        // ARRANGE - Fixtures
        // ========================================
        $entity = new [Entity]();
        // Konfiguration...

        $this->entityManager->persist($entity);
        $this->entityManager->flush();

        // ========================================
        // ACT - Ausführung
        // ========================================
        $result = $this->entityManager
            ->getRepository([Entity]::class)
            ->find($entity->getId());

        // ========================================
        // ASSERT - Prüfung
        // ========================================
        $this->assertNotNull($result);
        $this->assertEquals($entity->getId(), $result->getId());
    }
}
```

---

## Beispiel 1: Test Controller + Datenbank (WebTestCase)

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
 * Integrationstests: ReservationController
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

        // Eine Reise in der Datenbank anlegen
        $sejour = $this->createSejour('Guadeloupe', 10);

        // ACT - Das Formular absenden
        $crawler = $client->request('GET', '/reservation/new');

        $form = $crawler->selectButton('Buchen')->form([
            'reservation_form[sejour]' => $sejour->getId(),
            'reservation_form[emailContact]' => 'client@example.com',
            'reservation_form[telephoneContact]' => '0612345678',
            'reservation_form[participants][0][nom]' => 'Dupont',
            'reservation_form[participants][0][prenom]' => 'Jean',
            'reservation_form[participants][0][dateNaissance]' => '1990-01-15',
        ]);

        $client->submit($form);

        // ASSERT - Die Weiterleitung prüfen
        $this->assertResponseRedirects('/reservation/confirmation');

        $client->followRedirect();
        $this->assertResponseIsSuccessful();
        $this->assertSelectorTextContains('h1', 'Buchung bestätigt');

        // In der Datenbank prüfen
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

        // ASSERT - Die Antwort prüfen
        $this->assertResponseIsSuccessful();

        // Die gesendeten E-Mails prüfen
        $this->assertEmailCount(2); // Client + Admin

        $clientEmail = $this->getMailerMessage(0);
        $this->assertEmailAddressContains($clientEmail, 'to', 'client@example.com');
        $this->assertEmailHeaderSame($clientEmail, 'subject', 'Buchungsbestätigung');

        $adminEmail = $this->getMailerMessage(1);
        $this->assertEmailAddressContains($adminEmail, 'to', 'admin@example.com');
    }

    #[Test]
    public function it_returns_error_when_sejour_full(): void
    {
        // ARRANGE
        $client = static::createClient();

        // Eine ausgebuchte Reise anlegen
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
        $this->assertEquals('Reise ausgebucht', $response['error']);
    }

    #[Test]
    public function it_validates_form_data(): void
    {
        // ARRANGE
        $client = static::createClient();
        $sejour = $this->createSejour('Guadeloupe', 10);

        // ACT - Ungültige Daten
        $crawler = $client->request('GET', '/reservation/new');

        $form = $crawler->selectButton('Buchen')->form([
            'reservation_form[sejour]' => $sejour->getId(),
            'reservation_form[emailContact]' => 'invalid-email', // Ungültige E-Mail
            'reservation_form[telephoneContact]' => '123', // Zu kurz
            'reservation_form[participants][0][nom]' => '', // Leer
        ]);

        $client->submit($form);

        // ASSERT - Keine Weiterleitung (Validierungsfehler)
        $this->assertResponseIsUnprocessable();
        $this->assertSelectorExists('.form-error');
        $this->assertSelectorTextContains('.form-error', 'Ungültige E-Mail');
        $this->assertSelectorTextContains('.form-error', 'Nachname ist ein Pflichtfeld');
    }

    #[Test]
    public function it_calculates_total_price_correctly(): void
    {
        // ARRANGE
        $client = static::createClient();
        $sejour = $this->createSejour('Guadeloupe', 10);
        $sejour->setPrixTtc(Money::fromEuros(1000.00));
        $this->entityManager->flush();

        // ACT - 2 Teilnehmer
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

        // 1000 € × 2 Teilnehmer = 2000 €
        $this->assertEquals(2000.00, $response['montant_total']);

        // In der Datenbank prüfen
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

        // ACT - nur 1 Teilnehmer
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

        // 1000 € + 30 % Einzelzuschlag = 1300 €
        $this->assertEquals(1300.00, $response['montant_total']);
    }

    // ========================================
    // HELPERS
    // ========================================

    private function createSejour(string $destination, int $capacite): Sejour
    {
        $sejour = new Sejour();
        $sejour->setDestination($destination);
        $sejour->setDescription('Wunderschöne Reise auf die Antillen');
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

## Beispiel 2: Repository-Test (Doctrine)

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
 * Integrationstests: ReservationRepository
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

        // ACT - Speichern
        $this->repository->save($reservation, true);

        // Laden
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
        // Nicht bestätigt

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

        // ACT - Die Buchung löschen
        $this->repository->remove($reservation, true);

        // ASSERT - Buchung gelöscht
        $this->assertNull($this->repository->find($reservation->getId()));

        // Teilnehmer ebenfalls gelöscht (cascade + orphanRemoval)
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

## Beispiel 3: Service-Test mit echter Datenbank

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
 * Integrationstests: ReservationService (mit echter Datenbank)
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

        // Aus der Datenbank neu laden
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

## Daten-Fixtures

```php
// Methode 1: Inline-Fixtures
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

// Methode 2: DoctrineFixturesBundle verwenden
use Doctrine\Bundle\FixturesBundle\FixtureGroupInterface;

protected function setUp(): void
{
    self::bootKernel();

    // Die Fixtures der Gruppe "test" laden
    $this->loadFixtures([
        SejourFixtures::class,
    ]);
}
```

---

## Checkliste Integrationstest

- [ ] Extends `WebTestCase` oder `KernelTestCase`
- [ ] Transaktion in `setUp()` + Rollback in `tearDown()`
- [ ] Klare Daten-Fixtures
- [ ] Das Zusammenspiel der Komponenten testen
- [ ] Die Persistierung in der Datenbank prüfen
- [ ] Fehlerfälle testen (Datenbank-Constraints usw.)
- [ ] Assertions auf gesendete E-Mails (falls zutreffend)
- [ ] Akzeptable Performance (< 1s pro Test)
- [ ] Vollständiges Aufräumen in `tearDown()`
- [ ] Gruppe `@group integration` zur Isolation
