# Template: Aggregate Root (DDD)

> **Padrão DDD** - Raiz de um agregado que garante a coerência de negócio
> Referência: `.claude/references/symfony/architecture.md`

## O que é um Aggregate Root?

Um Aggregate Root é:
- ✅ **Ponto de entrada único** para modificar o agregado
- ✅ **Guardião das invariantes de negócio** (regras de coerência)
- ✅ **Emissor de eventos de domínio**
- ✅ **Proprietário das suas entidades filhas**
- ✅ **Referenciado apenas pelo seu ID** (sem navegação direta)

**Exemplo Acme Travel:**
- `Reservation` é o Aggregate Root
- `Participant` é uma entidade filha
- Não se pode modificar um `Participant` sem passar por `Reservation`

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
 * Aggregate Root: [NomeAggregate]
 *
 * Responsabilidade: [Descrição da responsabilidade de negócio]
 *
 * Invariantes protegidas:
 * - [Invariante 1: regra de negócio a respeitar sempre]
 * - [Invariante 2: ...]
 *
 * Eventos de domínio:
 * - [DomainEvent1]: Quando [condição]
 * - [DomainEvent2]: Quando [condição]
 */
#[ORM\Entity(repositoryClass: [Aggregate]Repository::class)]
#[ORM\Table(name: '[table_name]')]
class [NomeAggregate]
{
    #[ORM\Id]
    #[ORM\Column(type: 'uuid', unique: true)]
    private Uuid $id;

    // Propriedades de negócio...

    /**
     * Entidades filhas (pertencentes ao aggregate)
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
     * Eventos de domínio a publicar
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
    // BUSINESS METHODS (API pública)
    // ========================================

    /**
     * [Descrição do método de negócio]
     *
     * Invariantes verificadas:
     * - [Invariante 1]
     *
     * Eventos emitidos:
     * - [DomainEvent] se [condição]
     *
     * @throws [DomainException] Se [condição de erro]
     */
    public function [businessMethod]([params]): void
    {
        // 1. Verificar as invariantes
        $this->ensureInvariant[X]();

        // 2. Aplicar a lógica de negócio
        // ...

        // 3. Emitir o evento de domínio
        $this->recordEvent(new [DomainEvent]($this));
    }

    /**
     * Adiciona uma entidade filha
     *
     * @throws [DomainException] Se [regra de negócio violada]
     */
    public function add[Child]([ChildEntity] $child): void
    {
        // Verificar as invariantes
        $this->ensureCanAdd[Child]();

        // Estabelecer a relação bidirecional
        if (!$this->[children]->contains($child)) {
            $this->[children]->add($child);
            $child->set[Aggregate]($this);
        }

        // Evento
        $this->recordEvent(new [Child]Added($this, $child));
    }

    /**
     * Remove uma entidade filha
     */
    public function remove[Child]([ChildEntity] $child): void
    {
        if ($this->[children]->removeElement($child)) {
            // Quebrar a relação
            $child->set[Aggregate](null);

            // Evento
            $this->recordEvent(new [Child]Removed($this, $child));
        }
    }

    // ========================================
    // INVARIANT PROTECTION
    // ========================================

    /**
     * Invariante: [Descrição da regra de negócio]
     *
     * @throws [DomainException]
     */
    private function ensureInvariant[X](): void
    {
        if (/* condição violada */) {
            throw new [DomainException]('[Mensagem de erro de negócio]');
        }
    }

    // ========================================
    // DOMAIN EVENTS
    // ========================================

    /**
     * Regista um evento de domínio
     */
    private function recordEvent(object $event): void
    {
        $this->domainEvents[] = $event;
    }

    /**
     * Obtém e esvazia os eventos de domínio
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
     * Devolve uma cópia imutável da coleção
     *
     * @return Collection<int, [ChildEntity]>
     */
    public function get[Children](): Collection
    {
        return $this->[children];
    }

    // Outros getters...
}
```

---

## Exemplo concreto: Reservation (Aggregate Root)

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
 * Responsabilidade: Gerir a reserva de uma estadia com os seus participantes
 *
 * Invariantes protegidas:
 * - Uma reserva deve ter pelo menos 1 participante
 * - O número de participantes não pode exceder a capacidade da estadia
 * - Uma reserva confirmada não pode ser modificada
 * - O montante total deve estar sempre coerente com os participantes
 *
 * Eventos de domínio:
 * - ReservationCreated: Na criação
 * - ParticipantAdded: Adição de um participante
 * - ReservationConfirmed: Confirmação do pagamento
 * - ReservationCancelled: Cancelamento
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
     * Adiciona um participante à reserva
     *
     * Invariantes verificadas:
     * - A reserva não deve estar confirmada
     * - A estadia deve ter lugares suficientes
     *
     * Eventos emitidos:
     * - ParticipantAdded
     *
     * @throws ReservationInvalideException Se a reserva estiver confirmada
     * @throws SejourCompletException Se a estadia estiver lotada
     */
    public function addParticipant(Participant $participant): void
    {
        // Invariantes
        $this->ensureNotConfirmed();
        $this->ensureSejourHasAvailablePlaces();

        // Adição
        if (!$this->participants->contains($participant)) {
            $this->participants->add($participant);
            $participant->setReservation($this);

            // Recalcular o preço
            $this->recalculateMontantTotal();

            // Evento
            $this->recordEvent(new ParticipantAdded($this, $participant));
        }
    }

    /**
     * Confirma a reserva (pagamento recebido)
     *
     * Invariantes verificadas:
     * - Deve ter pelo menos 1 participante
     * - Não deve já estar confirmada
     *
     * @throws ReservationInvalideException
     */
    public function confirm(): void
    {
        // Invariantes
        $this->ensureHasParticipants();
        $this->ensureNotConfirmed();

        // Confirmação
        $this->statut = 'confirmee';
        $this->confirmedAt = new \DateTimeImmutable();

        // Reservar os lugares na estadia
        $this->sejour->reserverPlaces($this->getNbParticipants());

        // Evento
        $this->recordEvent(new ReservationConfirmed($this));
    }

    /**
     * Cancela a reserva
     *
     * @throws ReservationInvalideException Se já estiver cancelada
     */
    public function cancel(string $motif): void
    {
        if ($this->statut === 'annulee') {
            throw new ReservationInvalideException('Reserva já cancelada');
        }

        // Se confirmada, libertar os lugares
        if ($this->statut === 'confirmee') {
            $this->sejour->libererPlaces($this->getNbParticipants());
        }

        // Cancelamento
        $this->statut = 'annulee';
        $this->motifAnnulation = $motif;

        // Evento
        $this->recordEvent(new ReservationCancelled($this, $motif));
    }

    /**
     * Recalcula o montante total segundo as regras de negócio
     *
     * Regras:
     * - Preço base × número de participantes
     * - + 30% de suplemento individual se houver apenas 1 participante
     */
    public function recalculateMontantTotal(): void
    {
        $nbParticipants = $this->getNbParticipants();

        if ($nbParticipants === 0) {
            $this->montantTotalCents = 0;
            return;
        }

        // Preço base
        $prixUnitaire = $this->sejour->getPrixTtc();
        $total = $prixUnitaire->multiply($nbParticipants);

        // Suplemento individual (+30% se 1 participante)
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
     * Invariante: Uma reserva deve ter pelo menos 1 participante
     *
     * @throws ReservationInvalideException
     */
    private function ensureHasParticipants(): void
    {
        if ($this->participants->isEmpty()) {
            throw new ReservationInvalideException(
                'Uma reserva deve ter pelo menos 1 participante'
            );
        }
    }

    /**
     * Invariante: Uma reserva confirmada não pode ser modificada
     *
     * @throws ReservationInvalideException
     */
    private function ensureNotConfirmed(): void
    {
        if ($this->statut === 'confirmee') {
            throw new ReservationInvalideException(
                'Não é possível modificar uma reserva confirmada'
            );
        }
    }

    /**
     * Invariante: A estadia deve ter lugares suficientes
     *
     * @throws SejourCompletException
     */
    private function ensureSejourHasAvailablePlaces(): void
    {
        $nbParticipantsActuels = $this->getNbParticipants();

        if (!$this->sejour->hasAvailablePlaces($nbParticipantsActuels + 1)) {
            throw new SejourCompletException(
                sprintf(
                    'Estadia %s lotada: %d lugares restantes',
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

## Entidade filha: Participant

```php
<?php

declare(strict_types=1);

namespace App\Domain\Entity;

use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Uid\Uuid;

/**
 * Entidade: Participant (owned by Reservation aggregate)
 *
 * ⚠️ SÓ pode ser modificada através de Reservation (o aggregate root)
 */
#[ORM\Entity]
#[ORM\Table(name: 'participant')]
class Participant
{
    #[ORM\Id]
    #[ORM\Column(type: 'uuid', unique: true)]
    private Uuid $id;

    /**
     * Referência para o aggregate root (obrigatória)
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
    // (acessível apenas por Reservation)
    // ========================================

    /**
     * @internal Chamado apenas por Reservation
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

## Testes do Aggregate Root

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
        // 1299.99 + 30% de suplemento individual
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
        $this->expectExceptionMessage('Uma reserva deve ter pelo menos 1 participante');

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
        $this->expectExceptionMessage('Não é possível modificar uma reserva confirmada');

        // ACT
        $reservation->addParticipant(new Participant());
    }

    #[Test]
    public function it_throws_exception_when_sejour_full(): void
    {
        // ARRANGE
        $sejourComplet = new Sejour();
        $sejourComplet->setCapacite(1);
        $sejourComplet->setPlacesRestantes(0); // Lotada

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
        $reservation->confirm(); // Lugares reservados

        // ACT
        $reservation->cancel('O cliente mudou de ideias');

        // ASSERT
        $this->assertTrue($reservation->isAnnulee());
        $this->assertEquals(10, $this->sejour->getPlacesRestantes()); // Lugares libertados
    }
}
```

---

## Checklist Aggregate Root

- [ ] Classe com identidade (UUID)
- [ ] O construtor inicializa um estado válido
- [ ] Relações OneToMany com `cascade: ['persist', 'remove']`
- [ ] `orphanRemoval: true` para entidades filhas
- [ ] Invariantes de negócio protegidas (métodos privados `ensure*()`)
- [ ] Eventos de domínio registados (`recordEvent()`)
- [ ] Sem setters públicos (encapsulamento forte)
- [ ] Business methods expressivos (intenção clara)
- [ ] Testes unitários exaustivos (invariantes, eventos)
- [ ] Regras de negócio documentadas em PHPDoc
