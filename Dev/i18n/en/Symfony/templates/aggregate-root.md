# Template: Aggregate Root (DDD)

> **DDD Pattern** - Root of an aggregate that guarantees business consistency
> Reference: `.claude/references/symfony/architecture.md`

## What Is an Aggregate Root?

An Aggregate Root is:
- ✅ **The single entry point** for modifying the aggregate
- ✅ **The guardian of business invariants** (consistency rules)
- ✅ **The emitter of domain events**
- ✅ **The owner of its child entities**
- ✅ **Referenced by its ID only** (no direct navigation)

**Acme Travel example:**
- `Reservation` is the Aggregate Root
- `Participant` is a child entity
- A `Participant` cannot be modified without going through `Reservation`

---

## PHP 8.2+ Template (Doctrine ORM)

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
 * Responsibility: [Description of the business responsibility]
 *
 * Protected invariants:
 * - [Invariant 1: business rule that must always hold]
 * - [Invariant 2: ...]
 *
 * Domain events:
 * - [DomainEvent1]: When [condition]
 * - [DomainEvent2]: When [condition]
 */
#[ORM\Entity(repositoryClass: [Aggregate]Repository::class)]
#[ORM\Table(name: '[table_name]')]
class [AggregateName]
{
    #[ORM\Id]
    #[ORM\Column(type: 'uuid', unique: true)]
    private Uuid $id;

    // Business properties...

    /**
     * Child entities (owned by the aggregate)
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
     * Domain events to publish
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
    // BUSINESS METHODS (public API)
    // ========================================

    /**
     * [Description of the business method]
     *
     * Invariants checked:
     * - [Invariant 1]
     *
     * Events emitted:
     * - [DomainEvent] if [condition]
     *
     * @throws [DomainException] If [error condition]
     */
    public function [businessMethod]([params]): void
    {
        // 1. Check the invariants
        $this->ensureInvariant[X]();

        // 2. Apply the business logic
        // ...

        // 3. Emit the domain event
        $this->recordEvent(new [DomainEvent]($this));
    }

    /**
     * Adds a child entity
     *
     * @throws [DomainException] If [business rule violated]
     */
    public function add[Child]([ChildEntity] $child): void
    {
        // Check the invariants
        $this->ensureCanAdd[Child]();

        // Set up the bidirectional relationship
        if (!$this->[children]->contains($child)) {
            $this->[children]->add($child);
            $child->set[Aggregate]($this);
        }

        // Event
        $this->recordEvent(new [Child]Added($this, $child));
    }

    /**
     * Removes a child entity
     */
    public function remove[Child]([ChildEntity] $child): void
    {
        if ($this->[children]->removeElement($child)) {
            // Break the relationship
            $child->set[Aggregate](null);

            // Event
            $this->recordEvent(new [Child]Removed($this, $child));
        }
    }

    // ========================================
    // INVARIANT PROTECTION
    // ========================================

    /**
     * Invariant: [Description of the business rule]
     *
     * @throws [DomainException]
     */
    private function ensureInvariant[X](): void
    {
        if (/* condition violated */) {
            throw new [DomainException]('[Business error message]');
        }
    }

    // ========================================
    // DOMAIN EVENTS
    // ========================================

    /**
     * Records a domain event
     */
    private function recordEvent(object $event): void
    {
        $this->domainEvents[] = $event;
    }

    /**
     * Retrieves and clears the domain events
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
     * Returns an immutable copy of the collection
     *
     * @return Collection<int, [ChildEntity]>
     */
    public function get[Children](): Collection
    {
        return $this->[children];
    }

    // Other getters...
}
```

---

## Concrete Example: Reservation (Aggregate Root)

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
 * Responsibility: Manage a trip booking with its participants
 *
 * Protected invariants:
 * - A booking must have at least 1 participant
 * - The number of participants cannot exceed the trip capacity
 * - A confirmed booking cannot be modified
 * - The total amount must always be consistent with the participants
 *
 * Domain events:
 * - ReservationCreated: On creation
 * - ParticipantAdded: A participant is added
 * - ReservationConfirmed: Payment confirmation
 * - ReservationCancelled: Cancellation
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
     * Adds a participant to the booking
     *
     * Invariants checked:
     * - The booking must not be confirmed
     * - The trip must have enough places
     *
     * Events emitted:
     * - ParticipantAdded
     *
     * @throws ReservationInvalideException If the booking is confirmed
     * @throws SejourCompletException If the trip is full
     */
    public function addParticipant(Participant $participant): void
    {
        // Invariants
        $this->ensureNotConfirmed();
        $this->ensureSejourHasAvailablePlaces();

        // Addition
        if (!$this->participants->contains($participant)) {
            $this->participants->add($participant);
            $participant->setReservation($this);

            // Recalculate the price
            $this->recalculateMontantTotal();

            // Event
            $this->recordEvent(new ParticipantAdded($this, $participant));
        }
    }

    /**
     * Confirms the booking (payment received)
     *
     * Invariants checked:
     * - Must have at least 1 participant
     * - Must not already be confirmed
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

        // Reserve the places on the trip
        $this->sejour->reserverPlaces($this->getNbParticipants());

        // Event
        $this->recordEvent(new ReservationConfirmed($this));
    }

    /**
     * Cancels the booking
     *
     * @throws ReservationInvalideException If already cancelled
     */
    public function cancel(string $motif): void
    {
        if ($this->statut === 'annulee') {
            throw new ReservationInvalideException('Booking already cancelled');
        }

        // If confirmed, release the places
        if ($this->statut === 'confirmee') {
            $this->sejour->libererPlaces($this->getNbParticipants());
        }

        // Cancellation
        $this->statut = 'annulee';
        $this->motifAnnulation = $motif;

        // Event
        $this->recordEvent(new ReservationCancelled($this, $motif));
    }

    /**
     * Recalculates the total amount according to the business rules
     *
     * Rules:
     * - Base price × number of participants
     * - + 30% single supplement if only 1 participant
     */
    public function recalculateMontantTotal(): void
    {
        $nbParticipants = $this->getNbParticipants();

        if ($nbParticipants === 0) {
            $this->montantTotalCents = 0;
            return;
        }

        // Base price
        $prixUnitaire = $this->sejour->getPrixTtc();
        $total = $prixUnitaire->multiply($nbParticipants);

        // Single supplement (+30% if 1 participant)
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
     * Invariant: A booking must have at least 1 participant
     *
     * @throws ReservationInvalideException
     */
    private function ensureHasParticipants(): void
    {
        if ($this->participants->isEmpty()) {
            throw new ReservationInvalideException(
                'A booking must have at least 1 participant'
            );
        }
    }

    /**
     * Invariant: A confirmed booking cannot be modified
     *
     * @throws ReservationInvalideException
     */
    private function ensureNotConfirmed(): void
    {
        if ($this->statut === 'confirmee') {
            throw new ReservationInvalideException(
                'A confirmed booking cannot be modified'
            );
        }
    }

    /**
     * Invariant: The trip must have enough places
     *
     * @throws SejourCompletException
     */
    private function ensureSejourHasAvailablePlaces(): void
    {
        $nbParticipantsActuels = $this->getNbParticipants();

        if (!$this->sejour->hasAvailablePlaces($nbParticipantsActuels + 1)) {
            throw new SejourCompletException(
                sprintf(
                    'Trip %s is full: %d places left',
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

## Child Entity: Participant

```php
<?php

declare(strict_types=1);

namespace App\Domain\Entity;

use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Uuid;

/**
 * Entity: Participant (owned by Reservation aggregate)
 *
 * ⚠️ Can ONLY be modified through Reservation (the aggregate root)
 */
#[ORM\Entity]
#[ORM\Table(name: 'participant')]
class Participant
{
    #[ORM\Id]
    #[ORM\Column(type: 'uuid', unique: true)]
    private Uuid $id;

    /**
     * Reference to the aggregate root (mandatory)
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
    // (accessible only from Reservation)
    // ========================================

    /**
     * @internal Called only by Reservation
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

## Aggregate Root Tests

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
        // 1299.99 + 30% single supplement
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
        $this->expectExceptionMessage('A booking must have at least 1 participant');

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
        $this->expectExceptionMessage('A confirmed booking cannot be modified');

        // ACT
        $reservation->addParticipant(new Participant());
    }

    #[Test]
    public function it_throws_exception_when_sejour_full(): void
    {
        // ARRANGE
        $sejourComplet = new Sejour();
        $sejourComplet->setCapacite(1);
        $sejourComplet->setPlacesRestantes(0); // Full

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
        $reservation->confirm(); // Places reserved

        // ACT
        $reservation->cancel('The customer changed their mind');

        // ASSERT
        $this->assertTrue($reservation->isAnnulee());
        $this->assertEquals(10, $this->sejour->getPlacesRestantes()); // Places released
    }
}
```

---

## Aggregate Root Checklist

- [ ] Class with an identity (UUID)
- [ ] Constructor initializes a valid state
- [ ] OneToMany relations with `cascade: ['persist', 'remove']`
- [ ] `orphanRemoval: true` for child entities
- [ ] Business invariants protected (private `ensure*()` methods)
- [ ] Domain events recorded (`recordEvent()`)
- [ ] No public setters (strong encapsulation)
- [ ] Expressive business methods (clear intent)
- [ ] Exhaustive unit tests (invariants, events)
- [ ] Business rules documented in PHPDoc
