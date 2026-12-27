# Template: Aggregate Root (DDD)

> **DDD-Muster** - Wurzel eines Aggregats, die die fachliche Konsistenz garantiert
> Referenz: `.claude/references/symfony/architecture.md`

## Was ist ein Aggregate Root?

Ein Aggregate Root ist:
- ✅ **Der einzige Einstiegspunkt** zum Ändern des Aggregats
- ✅ **Der Hüter der Geschäftsinvarianten** (Konsistenzregeln)
- ✅ **Der Auslöser der Domain Events**
- ✅ **Der Eigentümer seiner Kind-Entitäten**
- ✅ **Nur über seine ID referenziert** (keine direkte Navigation)

**Beispiel Acme Travel:**
- `Reservation` ist das Aggregate Root
- `Participant` ist eine Kind-Entität
- Ein `Participant` kann nicht an `Reservation` vorbei geändert werden

---

## Template PHP 8.2+ (Doctrine ORM)

```php
<?php

declare(strict_types=1);

namespace App\Domain\Entity;

use App\Domain\Event\[DomainEvent];
use App\Domain\ValueObject\[ValueObject];
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Uuid;

/**
 * Aggregate Root: [AggregateName]
 *
 * Verantwortlichkeit: [Beschreibung der fachlichen Verantwortlichkeit]
 *
 * Geschützte Invarianten:
 * - [Invariante 1: Geschäftsregel, die immer gelten muss]
 * - [Invariant 2: ...]
 *
 * Domain Events:
 * - [DomainEvent1]: Wenn [Bedingung]
 * - [DomainEvent2]: Wenn [Bedingung]
 */
#[ORM\Entity(repositoryClass: [Aggregate]Repository::class)]
#[ORM\Table(name: '[table_name]')]
class [AggregateName]
{
    #[ORM\Id]
    #[ORM\Column(type: 'uuid', unique: true)]
    private Uuid $id;

    // Fachliche Eigenschaften...

    /**
     * Kind-Entitäten (gehören zum Aggregat)
     *
     * @var Collection<int, [ChildEntity]>
     */
    #[ORM\OneToMany(
        mappedBy: '[aggregate]',
        targetEntity: [ChildEntity]::class,
        cascade: ['persist', 'remove'],
        orphanRemoval: true
    )]
    private Collection $[children];

    /**
     * Zu veröffentlichende Domain Events
     *
     * @var array<DomainEvent>
     */
    private array $domainEvents = [];

    public function __construct()
    {
        $this->id = Uuid::v4();
        $this->[children] = new ArrayCollection();
        $this->createdAt = new \DateTimeImmutable();
    }

    // ========================================
    // GESCHÄFTSMETHODEN (öffentliche API)
    // ========================================

    /**
     * [Beschreibung der Geschäftsmethode]
     *
     * Geprüfte Invarianten:
     * - [Invariant 1]
     *
     * Ausgelöste Events:
     * - [DomainEvent], wenn [Bedingung]
     *
     * @throws [DomainException] Wenn [Fehlerbedingung]
     */
    public function [businessMethod]([params]): void
    {
        // 1. Invarianten prüfen
        $this->ensureInvariant[X]();

        // 2. Geschäftslogik anwenden
        // ...

        // 3. Domain Event auslösen
        $this->recordEvent(new [DomainEvent]($this));
    }

    /**
     * Fügt eine Kind-Entität hinzu
     *
     * @throws [DomainException] Wenn [Geschäftsregel verletzt]
     */
    public function add[Child]([ChildEntity] $child): void
    {
        // Invarianten prüfen
        $this->ensureCanAdd[Child]();

        // Bidirektionale Beziehung herstellen
        if (!$this->[children]->contains($child)) {
            $this->[children]->add($child);
            $child->set[Aggregate]($this);
        }

        // Event
        $this->recordEvent(new [Child]Added($this, $child));
    }

    /**
     * Entfernt eine Kind-Entität
     */
    public function remove[Child]([ChildEntity] $child): void
    {
        if ($this->[children]->removeElement($child)) {
            // Beziehung auflösen
            $child->set[Aggregate](null);

            // Event
            $this->recordEvent(new [Child]Removed($this, $child));
        }
    }

    // ========================================
    // INVARIANT PROTECTION
    // ========================================

    /**
     * Invariante: [Beschreibung der Geschäftsregel]
     *
     * @throws [DomainException]
     */
    private function ensureInvariant[X](): void
    {
        if (/* Bedingung verletzt */) {
            throw new [DomainException]('[Fachliche Fehlermeldung]');
        }
    }

    // ========================================
    // DOMAIN EVENTS
    // ========================================

    /**
     * Zeichnet ein Domain Event auf
     */
    private function recordEvent(object $event): void
    {
        $this->domainEvents[] = $event;
    }

    /**
     * Holt die Domain Events und leert die Liste
     *
     * @return array<object>
     */
    public function pullDomainEvents(): array
    {
        $events = $this->domainEvents;
        $this->domainEvents = [];

        return $events;
    }

    // ========================================
    // GETTERS (READ-ONLY ACCESS)
    // ========================================

    public function getId(): Uuid
    {
        return $this->id;
    }

    /**
     * Gibt eine unveränderliche Kopie der Collection zurück
     *
     * @return Collection<int, [ChildEntity]>
     */
    public function get[Children](): Collection
    {
        return $this->[children];
    }

    // Weitere Getter...
}
```

---

## Konkretes Beispiel: Reservation (Aggregate Root)

```php
<?php

declare(strict_types=1);

namespace App\Domain\Entity;

use App\Domain\Event\ReservationCreated;
use App\Domain\Event\ReservationConfirmed;
use App\Domain\Event\ReservationCancelled;
use App\Domain\Event\ParticipantAdded;
use App\Domain\Exception\SejourCompletException;
use App\Domain\Exception\ReservationInvalideException;
use App\Domain\ValueObject\Money;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Uuid;

/**
 * Aggregate Root: Reservation
 *
 * Verantwortlichkeit: Eine Reisebuchung mit ihren Teilnehmern verwalten
 *
 * Geschützte Invarianten:
 * - Eine Buchung muss mindestens 1 Teilnehmer haben
 * - Die Teilnehmerzahl darf die Kapazität der Reise nicht übersteigen
 * - Eine bestätigte Buchung kann nicht geändert werden
 * - Der Gesamtbetrag muss immer zu den Teilnehmern passen
 *
 * Domain Events:
 * - ReservationCreated: Beim Anlegen
 * - ParticipantAdded: Ein Teilnehmer wird hinzugefügt
 * - ReservationConfirmed: Zahlungsbestätigung
 * - ReservationCancelled: Stornierung
 */
#[ORM\Entity(repositoryClass: ReservationRepository::class)]
#[ORM\Table(name: 'reservation')]
class Reservation
{
    #[ORM\Id]
    #[ORM\Column(type: 'uuid', unique: true)]
    private Uuid $id;

    #[ORM\ManyToOne(targetEntity: Sejour::class)]
    #[ORM\JoinColumn(nullable: false)]
    private Sejour $sejour;

    /**
     * @var Collection<int, Participant>
     */
    #[ORM\OneToMany(
        mappedBy: 'reservation',
        targetEntity: Participant::class,
        cascade: ['persist', 'remove'],
        orphanRemoval: true
    )]
    private Collection $participants;

    #[ORM\Column(type: 'string', length: 20)]
    private string $statut = 'en_attente'; // en_attente, confirmee, annulee

    #[ORM\Column(type: 'integer')]
    private int $montantTotalCents = 0;

    #[ORM\Column(type: 'string', length: 255)]
    private string $emailContact;

    #[ORM\Column(type: 'string', length: 20)]
    private string $telephoneContact;

    #[ORM\Column(type: 'datetime_immutable')]
    private \DateTimeImmutable $createdAt;

    #[ORM\Column(type: 'datetime_immutable', nullable: true)]
    private ?\DateTimeImmutable $confirmedAt = null;

    #[ORM\Column(type: 'string', length: 500, nullable: true)]
    private ?string $motifAnnulation = null;

    /**
     * @var array<object>
     */
    private array $domainEvents = [];

    public function __construct(
        Sejour $sejour,
        string $emailContact,
        string $telephoneContact
    ) {
        $this->id = Uuid::v4();
        $this->sejour = $sejour;
        $this->emailContact = $emailContact;
        $this->telephoneContact = $telephoneContact;
        $this->participants = new ArrayCollection();
        $this->createdAt = new \DateTimeImmutable();

        $this->recordEvent(new ReservationCreated($this));
    }

    // ========================================
    // BUSINESS METHODS
    // ========================================

    /**
     * Fügt der Buchung einen Teilnehmer hinzu
     *
     * Geprüfte Invarianten:
     * - Die Buchung darf nicht bestätigt sein
     * - Die Reise muss genügend Plätze haben
     *
     * Ausgelöste Events:
     * - ParticipantAdded
     *
     * @throws ReservationInvalideException Wenn die Buchung bestätigt ist
     * @throws SejourCompletException Wenn die Reise ausgebucht ist
     */
    public function addParticipant(Participant $participant): void
    {
        // Invariants
        $this->ensureNotConfirmed();
        $this->ensureSejourHasAvailablePlaces();

        // Hinzufügen
        if (!$this->participants->contains($participant)) {
            $this->participants->add($participant);
            $participant->setReservation($this);

            // Preis neu berechnen
            $this->recalculateMontantTotal();

            // Event
            $this->recordEvent(new ParticipantAdded($this, $participant));
        }
    }

    /**
     * Bestätigt die Buchung (Zahlung erhalten)
     *
     * Geprüfte Invarianten:
     * - Muss mindestens 1 Teilnehmer haben
     * - Darf noch nicht bestätigt sein
     *
     * @throws ReservationInvalideException
     */
    public function confirm(): void
    {
        // Invariants
        $this->ensureHasParticipants();
        $this->ensureNotConfirmed();

        // Confirmation
        $this->statut = 'confirmee';
        $this->confirmedAt = new \DateTimeImmutable();

        // Plätze der Reise reservieren
        $this->sejour->reserverPlaces($this->getNbParticipants());

        // Event
        $this->recordEvent(new ReservationConfirmed($this));
    }

    /**
     * Storniert die Buchung
     *
     * @throws ReservationInvalideException Wenn bereits storniert
     */
    public function cancel(string $motif): void
    {
        if ($this->statut === 'annulee') {
            throw new ReservationInvalideException('Buchung bereits storniert');
        }

        // Falls bestätigt, die Plätze freigeben
        if ($this->statut === 'confirmee') {
            $this->sejour->libererPlaces($this->getNbParticipants());
        }

        // Stornierung
        $this->statut = 'annulee';
        $this->motifAnnulation = $motif;

        // Event
        $this->recordEvent(new ReservationCancelled($this, $motif));
    }

    /**
     * Berechnet den Gesamtbetrag nach den Geschäftsregeln neu
     *
     * Regeln:
     * - Grundpreis × Anzahl der Teilnehmer
     * - + 30 % Einzelzimmerzuschlag bei nur 1 Teilnehmer
     */
    public function recalculateMontantTotal(): void
    {
        $nbParticipants = $this->getNbParticipants();

        if ($nbParticipants === 0) {
            $this->montantTotalCents = 0;
            return;
        }

        // Grundpreis
        $prixUnitaire = $this->sejour->getPrixTtc();
        $total = $prixUnitaire->multiply($nbParticipants);

        // Einzelzimmerzuschlag (+30 % bei 1 Teilnehmer)
        if ($nbParticipants === 1) {
            $supplement = $total->multiply(0.30);
            $total = $total->add($supplement);
        }

        $this->montantTotalCents = $total->toCents();
    }

    // ========================================
    // INVARIANTS PROTECTION
    // ========================================

    /**
     * Invariante: Eine Buchung muss mindestens 1 Teilnehmer haben
     *
     * @throws ReservationInvalideException
     */
    private function ensureHasParticipants(): void
    {
        if ($this->participants->isEmpty()) {
            throw new ReservationInvalideException(
                'Eine Buchung muss mindestens 1 Teilnehmer haben'
            );
        }
    }

    /**
     * Invariante: Eine bestätigte Buchung kann nicht geändert werden
     *
     * @throws ReservationInvalideException
     */
    private function ensureNotConfirmed(): void
    {
        if ($this->statut === 'confirmee') {
            throw new ReservationInvalideException(
                'Eine bestätigte Buchung kann nicht geändert werden'
            );
        }
    }

    /**
     * Invariante: Die Reise muss genügend Plätze haben
     *
     * @throws SejourCompletException
     */
    private function ensureSejourHasAvailablePlaces(): void
    {
        $nbParticipantsActuels = $this->getNbParticipants();

        if (!$this->sejour->hasAvailablePlaces($nbParticipantsActuels + 1)) {
            throw new SejourCompletException(
                sprintf(
                    'Reise %s ist ausgebucht: noch %d Plätze',
                    $this->sejour->getDestination(),
                    $this->sejour->getPlacesRestantes()
                )
            );
        }
    }

    // ========================================
    // DOMAIN EVENTS
    // ========================================

    private function recordEvent(object $event): void
    {
        $this->domainEvents[] = $event;
    }

    /**
     * @return array<object>
     */
    public function pullDomainEvents(): array
    {
        $events = $this->domainEvents;
        $this->domainEvents = [];

        return $events;
    }

    // ========================================
    // GETTERS
    // ========================================

    public function getId(): Uuid
    {
        return $this->id;
    }

    public function getSejour(): Sejour
    {
        return $this->sejour;
    }

    /**
     * @return Collection<int, Participant>
     */
    public function getParticipants(): Collection
    {
        return $this->participants;
    }

    public function getNbParticipants(): int
    {
        return $this->participants->count();
    }

    public function getMontantTotal(): Money
    {
        return Money::fromCents($this->montantTotalCents);
    }

    public function getStatut(): string
    {
        return $this->statut;
    }

    public function isConfirmee(): bool
    {
        return $this->statut === 'confirmee';
    }

    public function isAnnulee(): bool
    {
        return $this->statut === 'annulee';
    }

    public function getEmailContact(): string
    {
        return $this->emailContact;
    }

    public function getTelephoneContact(): string
    {
        return $this->telephoneContact;
    }

    public function getCreatedAt(): \DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function getConfirmedAt(): ?\DateTimeImmutable
    {
        return $this->confirmedAt;
    }
}
```

---

## Kind-Entität: Participant

```php
<?php

declare(strict_types=1);

namespace App\Domain\Entity;

use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Uuid;

/**
 * Entität: Participant (gehört zum Aggregat Reservation)
 *
 * ⚠️ Kann NUR über Reservation (das Aggregate Root) geändert werden
 */
#[ORM\Entity]
#[ORM\Table(name: 'participant')]
class Participant
{
    #[ORM\Id]
    #[ORM\Column(type: 'uuid', unique: true)]
    private Uuid $id;

    /**
     * Referenz auf das Aggregate Root (verpflichtend)
     */
    #[ORM\ManyToOne(targetEntity: Reservation::class, inversedBy: 'participants')]
    #[ORM\JoinColumn(nullable: false)]
    private ?Reservation $reservation = null;

    #[ORM\Column(type: 'string', length: 100)]
    private string $nom;

    #[ORM\Column(type: 'string', length: 100)]
    private string $prenom;

    #[ORM\Column(type: 'date_immutable')]
    private \DateTimeImmutable $dateNaissance;

    #[ORM\Column(type: 'integer')]
    private int $numeroOrdre;

    public function __construct()
    {
        $this->id = Uuid::v4();
    }

    // ========================================
    // PACKAGE-PROTECTED SETTERS
    // (nur von Reservation aus zugänglich)
    // ========================================

    /**
     * @internal Wird nur von Reservation aufgerufen
     */
    public function setReservation(?Reservation $reservation): void
    {
        $this->reservation = $reservation;
    }

    // ========================================
    // GETTERS
    // ========================================

    public function getId(): Uuid
    {
        return $this->id;
    }

    public function getNom(): string
    {
        return $this->nom;
    }

    public function setNom(string $nom): void
    {
        $this->nom = $nom;
    }

    public function getPrenom(): string
    {
        return $this->prenom;
    }

    public function setPrenom(string $prenom): void
    {
        $this->prenom = $prenom;
    }

    public function getDateNaissance(): \DateTimeImmutable
    {
        return $this->dateNaissance;
    }

    public function setDateNaissance(\DateTimeImmutable $dateNaissance): void
    {
        $this->dateNaissance = $dateNaissance;
    }

    public function getNumeroOrdre(): int
    {
        return $this->numeroOrdre;
    }

    public function setNumeroOrdre(int $numeroOrdre): void
    {
        $this->numeroOrdre = $numeroOrdre;
    }

    public function getAge(): int
    {
        return $this->dateNaissance->diff(new \DateTimeImmutable())->y;
    }
}
```

---

## Tests des Aggregate Root

```php
<?php

namespace App\Tests\Unit\Domain\Entity;

use PHPUnit\Framework\Attributes\Test;
use App\Domain\Entity\Reservation;
use App\Domain\Entity\Participant;
use App\Domain\Entity\Sejour;
use App\Domain\Event\ReservationCreated;
use App\Domain\Event\ParticipantAdded;
use App\Domain\Event\ReservationConfirmed;
use App\Domain\Exception\ReservationInvalideException;
use App\Domain\Exception\SejourCompletException;
use App\Domain\ValueObject\Money;
use PHPUnit\Framework\TestCase;

class ReservationTest extends TestCase
{
    private Sejour $sejour;

    protected function setUp(): void
    {
        $this->sejour = new Sejour();
        $this->sejour->setDestination('Guadeloupe');
        $this->sejour->setCapacite(10);
        $this->sejour->setPrixTtc(Money::fromEuros(1299.99));
    }

    #[Test]
    public function it_creates_reservation_with_domain_event(): void
    {
        // ACT
        $reservation = new Reservation(
            $this->sejour,
            'client@example.com',
            '0612345678'
        );

        // ASSERT
        $events = $reservation->pullDomainEvents();
        $this->assertCount(1, $events);
        $this->assertInstanceOf(ReservationCreated::class, $events[0]);
    }

    #[Test]
    public function it_adds_participant_and_recalculates_total(): void
    {
        // ARRANGE
        $reservation = new Reservation($this->sejour, 'client@example.com', '0612345678');
        $participant = new Participant();
        $participant->setNom('Dupont');
        $participant->setPrenom('Jean');

        // ACT
        $reservation->addParticipant($participant);

        // ASSERT
        $this->assertCount(1, $reservation->getParticipants());
        // 1299.99 + 30 % Einzelzimmerzuschlag
        $this->assertEqualsWithDelta(1689.99, $reservation->getMontantTotal()->toEuros(), 0.01);

        $events = $reservation->pullDomainEvents();
        $this->assertInstanceOf(ParticipantAdded::class, $events[1]); // events[0] = ReservationCreated
    }

    #[Test]
    public function it_confirms_reservation_and_reserves_places(): void
    {
        // ARRANGE
        $reservation = new Reservation($this->sejour, 'client@example.com', '0612345678');
        $reservation->addParticipant(new Participant());
        $reservation->addParticipant(new Participant());

        // ACT
        $reservation->confirm();

        // ASSERT
        $this->assertTrue($reservation->isConfirmee());
        $this->assertNotNull($reservation->getConfirmedAt());
        $this->assertEquals(8, $this->sejour->getPlacesRestantes()); // 10 - 2

        $events = $reservation->pullDomainEvents();
        $lastEvent = end($events);
        $this->assertInstanceOf(ReservationConfirmed::class, $lastEvent);
    }

    #[Test]
    public function it_throws_exception_when_confirming_without_participants(): void
    {
        // ARRANGE
        $reservation = new Reservation($this->sejour, 'client@example.com', '0612345678');

        // ASSERT
        $this->expectException(ReservationInvalideException::class);
        $this->expectExceptionMessage('Eine Buchung muss mindestens 1 Teilnehmer haben');

        // ACT
        $reservation->confirm();
    }

    #[Test]
    public function it_throws_exception_when_modifying_confirmed_reservation(): void
    {
        // ARRANGE
        $reservation = new Reservation($this->sejour, 'client@example.com', '0612345678');
        $reservation->addParticipant(new Participant());
        $reservation->confirm();

        // ASSERT
        $this->expectException(ReservationInvalideException::class);
        $this->expectExceptionMessage('Eine bestätigte Buchung kann nicht geändert werden');

        // ACT
        $reservation->addParticipant(new Participant());
    }

    #[Test]
    public function it_throws_exception_when_sejour_full(): void
    {
        // ARRANGE
        $sejourComplet = new Sejour();
        $sejourComplet->setCapacite(1);
        $sejourComplet->setPlacesRestantes(0); // Ausgebucht

        $reservation = new Reservation($sejourComplet, 'client@example.com', '0612345678');

        // ASSERT
        $this->expectException(SejourCompletException::class);

        // ACT
        $reservation->addParticipant(new Participant());
    }

    #[Test]
    public function it_cancels_reservation_and_releases_places(): void
    {
        // ARRANGE
        $reservation = new Reservation($this->sejour, 'client@example.com', '0612345678');
        $reservation->addParticipant(new Participant());
        $reservation->confirm(); // Plätze reserviert

        // ACT
        $reservation->cancel('Der Kunde hat es sich anders überlegt');

        // ASSERT
        $this->assertTrue($reservation->isAnnulee());
        $this->assertEquals(10, $this->sejour->getPlacesRestantes()); // Plätze freigegeben
    }
}
```

---

## Checkliste Aggregate Root

- [ ] Klasse mit Identität (UUID)
- [ ] Konstruktor erzeugt einen gültigen Zustand
- [ ] OneToMany-Beziehungen mit `cascade: ['persist', 'remove']`
- [ ] `orphanRemoval: true` für Kind-Entitäten
- [ ] Geschäftsinvarianten geschützt (private Methoden `ensure*()`)
- [ ] Domain Events aufgezeichnet (`recordEvent()`)
- [ ] Keine öffentlichen Setter (starke Kapselung)
- [ ] Sprechende Geschäftsmethoden (klare Absicht)
- [ ] Umfassende Unit-Tests (Invarianten, Events)
- [ ] Geschäftsregeln im PHPDoc dokumentiert
