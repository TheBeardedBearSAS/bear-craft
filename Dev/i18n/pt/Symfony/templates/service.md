# Template: Service (Application/Domain)

> **Padrão DDD** - Serviço que contém a lógica de negócio ou a orquestração
> Referência: `.claude/references/symfony/architecture.md`

## Tipos de serviços

### Domain Service
- Lógica de negócio que não pertence a uma entidade específica
- Operações sobre vários aggregates
- Domínio puro (sem dependências de infraestrutura)

### Application Service
- Orquestração de use cases
- Gestão de transações
- Chamada de domain services
- Interação com repositories

---

## Template PHP 8.2+

```php
<?php

declare(strict_types=1);

namespace App\[Domain|Application]\Service;

use App\Domain\Entity\[Entity];
use App\Domain\Repository\[Entity]RepositoryInterface;
use App\Domain\Exception\[DomainException];
use Psr\Log\LoggerInterface;

/**
 * Service: [NomeService]
 *
 * Responsabilidade: [Descrição da responsabilidade única]
 *
 * Use cases:
 * - [Use case 1]
 * - [Use case 2]
 *
 * @see [Ligação para a documentação de negócio, se aplicável]
 */
final readonly class [NomeService]
{
    /**
     * Constructor injection (Symfony autowiring)
     */
    public function __construct(
        private [Entity]RepositoryInterface $[entity]Repository,
        private LoggerInterface $logger,
        // Outras dependências...
    ) {
    }

    /**
     * [Descrição do método]
     *
     * @param array<string, mixed> $data Dados de entrada
     * @return [Entity] Entidade criada/modificada
     * @throws [DomainException] Se [condição de erro]
     */
    public function [nomMethode](array $data): [Entity]
    {
        // 1. Validação dos dados de entrada
        $this->validateData($data);

        // 2. Lógica de negócio
        $entity = $this->buildEntity($data);

        // 3. Persistência
        $this->[entity]Repository->save($entity, true);

        // 4. Logging
        $this->logger->info('[Ação executada]', [
            'entity_id' => $entity->getId(),
            'context' => 'additional_info',
        ]);

        // 5. Retorno
        return $entity;
    }

    /**
     * Validação dos dados de negócio
     *
     * @throws [DomainException]
     */
    private function validateData(array $data): void
    {
        if (/* condition invalide */) {
            throw new [DomainException]('Mensagem de erro de negócio');
        }
    }

    /**
     * Construção da entidade
     */
    private function buildEntity(array $data): [Entity]
    {
        $entity = new [Entity]();
        // Hidratação...
        return $entity;
    }
}
```

---

## Exemplo 1: ReservationService (Application Service)

```php
<?php

declare(strict_types=1);

namespace App\Application\Service;

use App\Domain\Entity\Reservation;
use App\Domain\Entity\Sejour;
use App\Domain\Entity\Participant;
use App\Domain\Repository\ReservationRepositoryInterface;
use App\Domain\Repository\SejourRepositoryInterface;
use App\Domain\Exception\SejourCompletException;
use App\Domain\Exception\ParticipantInvalideException;
use App\Application\Mailer\ReservationMailer;
use Doctrine\ORM\EntityManagerInterface;
use Psr\Log\LoggerInterface;

/**
 * Service: Gestão das reservas
 *
 * Responsabilidade: Orquestrar a criação/modificação de reservas
 *
 * Use cases:
 * - Criar uma reserva com participantes
 * - Validar a disponibilidade da estadia
 * - Enviar os e-mails de confirmação
 * - Calcular o preço total
 */
final readonly class ReservationService
{
    public function __construct(
        private ReservationRepositoryInterface $reservationRepository,
        private SejourRepositoryInterface $sejourRepository,
        private ReservationMailer $mailer,
        private EntityManagerInterface $entityManager,
        private LoggerInterface $logger,
    ) {
    }

    /**
     * Cria uma nova reserva
     *
     * @param array{
     *     sejour_id: int,
     *     email_contact: string,
     *     telephone_contact: string,
     *     participants: array<array{nom: string, prenom: string, date_naissance: string}>
     * } $data
     *
     * @throws SejourCompletException Se não houver lugares suficientes
     * @throws ParticipantInvalideException Se um participante for inválido
     */
    public function createReservation(array $data): Reservation
    {
        // 1. Obter a estadia
        $sejour = $this->sejourRepository->find($data['sejour_id']);
        if (!$sejour) {
            throw new \InvalidArgumentException('Estadia não encontrada');
        }

        // 2. Verificar a disponibilidade
        $nbParticipants = count($data['participants']);
        if (!$sejour->hasAvailablePlaces($nbParticipants)) {
            throw new SejourCompletException(
                sprintf(
                    'Estadia lotada: %d lugares pedidos, %d disponíveis',
                    $nbParticipants,
                    $sejour->getPlacesRestantes()
                )
            );
        }

        // 3. Transação para garantir a coerência
        $this->entityManager->beginTransaction();

        try {
            // 4. Criar a reserva
            $reservation = new Reservation();
            $reservation->setSejour($sejour);
            $reservation->setEmailContact($data['email_contact']);
            $reservation->setTelephoneContact($data['telephone_contact']);
            $reservation->setStatut('en_attente');

            // 5. Adicionar os participantes
            foreach ($data['participants'] as $participantData) {
                $participant = $this->createParticipant($participantData);
                $reservation->addParticipant($participant);
            }

            // 6. Calcular o preço total
            $reservation->calculerMontantTotal();

            // 7. Guardar
            $this->reservationRepository->save($reservation, true);

            // 8. Commit da transação
            $this->entityManager->commit();

            // 9. Enviar e-mails (fora da transação)
            $this->mailer->sendConfirmationClient($reservation);
            $this->mailer->sendNotificationAdmin($reservation);

            // 10. Log
            $this->logger->info('Reserva criada com sucesso', [
                'reservation_id' => $reservation->getId(),
                'sejour_id' => $sejour->getId(),
                'nb_participants' => $nbParticipants,
            ]);

            return $reservation;

        } catch (\Exception $e) {
            $this->entityManager->rollback();
            $this->logger->error('Erro na criação da reserva', [
                'error' => $e->getMessage(),
                'sejour_id' => $data['sejour_id'],
            ]);
            throw $e;
        }
    }

    /**
     * Confirma uma reserva (pagamento recebido)
     */
    public function confirmReservation(Reservation $reservation): void
    {
        $reservation->setStatut('confirmee');
        $reservation->setDateConfirmation(new \DateTimeImmutable());

        $this->reservationRepository->save($reservation, true);

        $this->mailer->sendReservationConfirmee($reservation);

        $this->logger->info('Reserva confirmada', [
            'reservation_id' => $reservation->getId(),
        ]);
    }

    /**
     * Cancela uma reserva
     */
    public function cancelReservation(Reservation $reservation, string $motif): void
    {
        // Libertar os lugares
        $sejour = $reservation->getSejour();
        $sejour->libererPlaces($reservation->getNbParticipants());

        // Marcar como cancelada
        $reservation->setStatut('annulee');
        $reservation->setMotifAnnulation($motif);
        $reservation->setDateAnnulation(new \DateTimeImmutable());

        $this->reservationRepository->save($reservation, true);

        $this->mailer->sendReservationAnnulee($reservation);

        $this->logger->warning('Reserva cancelada', [
            'reservation_id' => $reservation->getId(),
            'motif' => $motif,
        ]);
    }

    /**
     * Cria um participante a partir dos dados
     *
     * @throws ParticipantInvalideException
     */
    private function createParticipant(array $data): Participant
    {
        // Validação
        if (empty($data['nom']) || empty($data['prenom'])) {
            throw new ParticipantInvalideException('Apelido e nome próprio obrigatórios');
        }

        // Validação da idade (exemplo: apenas maiores de idade)
        $dateNaissance = new \DateTimeImmutable($data['date_naissance']);
        $age = $dateNaissance->diff(new \DateTimeImmutable())->y;

        if ($age < 18) {
            throw new ParticipantInvalideException('O participante deve ser maior de idade');
        }

        $participant = new Participant();
        $participant->setNom($data['nom']);
        $participant->setPrenom($data['prenom']);
        $participant->setDateNaissance($dateNaissance);

        return $participant;
    }
}
```

**Tests:**
```php
class ReservationServiceTest extends KernelTestCase
{
    private ReservationService $service;
    private EntityManagerInterface $entityManager;

    protected function setUp(): void
    {
        self::bootKernel();
        $this->service = self::getContainer()->get(ReservationService::class);
        $this->entityManager = self::getContainer()->get(EntityManagerInterface::class);
    }

    #[Test]
    public function it_creates_reservation_successfully(): void
    {
        // ARRANGE
        $sejour = $this->createSejour('Guadeloupe', 10);
        $data = [
            'sejour_id' => $sejour->getId(),
            'email_contact' => 'client@example.com',
            'telephone_contact' => '0612345678',
            'participants' => [
                ['nom' => 'Dupont', 'prenom' => 'Jean', 'date_naissance' => '1990-01-15'],
                ['nom' => 'Martin', 'prenom' => 'Marie', 'date_naissance' => '1985-05-20'],
            ],
        ];

        // ACT
        $reservation = $this->service->createReservation($data);

        // ASSERT
        $this->assertInstanceOf(Reservation::class, $reservation);
        $this->assertCount(2, $reservation->getParticipants());
        $this->assertEquals('en_attente', $reservation->getStatut());
        $this->assertEquals(8, $sejour->getPlacesRestantes()); // 10 - 2
    }

    #[Test]
    public function it_throws_exception_when_sejour_full(): void
    {
        // ARRANGE
        $sejour = $this->createSejour('Martinique', 1); // apenas 1 lugar
        $data = [
            'sejour_id' => $sejour->getId(),
            'email_contact' => 'client@example.com',
            'telephone_contact' => '0612345678',
            'participants' => [
                ['nom' => 'Dupont', 'prenom' => 'Jean', 'date_naissance' => '1990-01-15'],
                ['nom' => 'Martin', 'prenom' => 'Marie', 'date_naissance' => '1985-05-20'],
            ],
        ];

        // ASSERT
        $this->expectException(SejourCompletException::class);
        $this->expectExceptionMessage('Estadia lotada: 2 lugares pedidos, 1 disponíveis');

        // ACT
        $this->service->createReservation($data);
    }

    #[Test]
    public function it_sends_emails_after_reservation(): void
    {
        // ARRANGE
        $sejour = $this->createSejour('Guadeloupe', 10);
        $data = [...];

        // ACT
        $this->service->createReservation($data);

        // ASSERT
        $this->assertEmailCount(2); // Client + Admin
        $this->assertEmailAddressContains($emails[0], 'to', 'client@example.com');
        $this->assertEmailAddressContains($emails[1], 'to', 'admin@example.com');
    }
}
```

---

## Exemplo 2: PrixCalculatorService (Domain Service)

```php
<?php

declare(strict_types=1);

namespace App\Domain\Service;

use App\Domain\Entity\Reservation;
use App\Domain\ValueObject\Money;

/**
 * Service: Cálculo do preço das reservas
 *
 * Responsabilidade: Calcular o preço total segundo as regras de negócio
 *
 * Regras:
 * - Preço base × número de participantes
 * - + Suplemento individual se houver 1 participante
 * - + Opções (seguro, etc.)
 * - - Desconto por código promocional
 */
final readonly class PrixCalculatorService
{
    private const SUPPLEMENT_SINGLE_PERCENT = 30; // +30% se 1 participante

    public function calculate(Reservation $reservation): Money
    {
        $total = $this->calculateBasePrice($reservation);
        $total = $this->applySingleSupplement($reservation, $total);
        $total = $this->addOptions($reservation, $total);
        $total = $this->applyPromoCode($reservation, $total);

        return $total;
    }

    private function calculateBasePrice(Reservation $reservation): Money
    {
        $prixUnitaire = $reservation->getSejour()->getPrixTtc();
        $nbParticipants = $reservation->getNbParticipants();

        return $prixUnitaire->multiply($nbParticipants);
    }

    private function applySingleSupplement(Reservation $reservation, Money $current): Money
    {
        if ($reservation->getNbParticipants() === 1) {
            $supplement = $current->multiply(self::SUPPLEMENT_SINGLE_PERCENT / 100);
            return $current->add($supplement);
        }

        return $current;
    }

    private function addOptions(Reservation $reservation, Money $current): Money
    {
        $total = $current;

        foreach ($reservation->getOptions() as $option) {
            $total = $total->add($option->getPrix());
        }

        return $total;
    }

    private function applyPromoCode(Reservation $reservation, Money $current): Money
    {
        if ($codePromo = $reservation->getCodePromo()) {
            $reduction = $current->multiply($codePromo->getPourcentageReduction() / 100);
            return $current->subtract($reduction);
        }

        return $current;
    }
}
```

---

## Princípios SOLID

### Single Responsibility Principle (SRP)
✅ Um serviço = uma responsabilidade de negócio

```php
// ❌ MAU: Serviço que faz tudo
class ReservationManager {
    public function create() {}
    public function sendEmail() {}
    public function generatePdf() {}
    public function calculatePrice() {}
}

// ✅ BOM: Serviços separados
class ReservationService {} // Gestão das reservas
class ReservationMailer {} // Envio de e-mails
class PdfGenerator {} // Geração de PDF
class PrixCalculator {} // Cálculo do preço
```

### Dependency Inversion Principle (DIP)
✅ Depender de interfaces, não de implementações

```php
// Interface (domain)
interface ReservationRepositoryInterface {
    public function save(Reservation $reservation): void;
}

// O serviço depende da interface
class ReservationService {
    public function __construct(
        private ReservationRepositoryInterface $repository // Interface, não implementação
    ) {}
}

// Implementação (infrastructure)
class DoctrineReservationRepository implements ReservationRepositoryInterface {
    public function save(Reservation $reservation): void {
        // Doctrine ORM
    }
}
```

---

## Checklist Service

- [ ] Classe `final readonly`
- [ ] Apenas constructor injection
- [ ] Uma única responsabilidade (SRP)
- [ ] Sem lógica de negócio no construtor
- [ ] Métodos públicos documentados (PHPDoc)
- [ ] Gestão das exceções de negócio
- [ ] Logging das operações importantes
- [ ] Transações para garantir a coerência
- [ ] Testes unitários + de integração (cobertura >80%)
- [ ] Dependências injetadas através de interfaces (DIP)
