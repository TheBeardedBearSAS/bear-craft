# Clean Architecture + DDD + Hexagonal

## Visão geral

Este documento define a arquitetura **obrigatória** do projeto, baseada em:
- **Clean Architecture** (Uncle Bob)
- **Domain-Driven Design** (Eric Evans)
- **Hexagonal Architecture / Ports & Adapters** (Alistair Cockburn)

> **Referências:**
> - `01-symfony-best-practices.md` - Padrões Symfony
> - `04-solid-principles.md` - Princípios SOLID
> - `13-ddd-patterns.md` - Padrões DDD detalhados
> - `08-quality-tools.md` - Validação da arquitetura (Deptrac)

---

## Índice

1. [Princípios arquiteturais](#princípios-arquiteturais)
2. [Estrutura de diretórios](#estrutura-de-diretórios)
3. [Bounded Contexts](#bounded-contexts)
4. [Camadas da arquitetura](#camadas-da-arquitetura)
5. [Fluxo de dados](#fluxo-de-dados)
6. [Regras de dependência](#regras-de-dependência)
7. [Checklist de validação](#checklist-de-validação)

---

## Princípios arquiteturais

### 1. Independência do domínio de negócio

O código de negócio **não deve depender** de:
- ❌ Frameworks (Symfony, Doctrine)
- ❌ UI (Controllers, Forms, Templates)
- ❌ Banco de dados (PostgreSQL, MySQL)
- ❌ Serviços externos (APIs, e-mail, SMS)

### 2. Regra de dependência

```
┌──────────────────────────────────────────────────┐
│                                                  │
│   DOMÍNIO (Business Logic)                      │
│   ↑                                              │
│   │ depende de                                   │
│   │                                              │
├───┴──────────────────────────────────────────────┤
│   APPLICATION (Use Cases)                        │
│   ↑                                              │
│   │ depende de                                   │
│   │                                              │
├───┴──────────────────────────────────────────────┤
│   INFRAESTRUTURA (Técnica)                       │
│   ↑                                              │
│   │ usado por                                    │
│   │                                              │
├───┴──────────────────────────────────────────────┤
│   APRESENTAÇÃO (UI)                              │
│                                                  │
└──────────────────────────────────────────────────┘
```

**Regra de ouro:** as dependências apontam sempre para dentro (para o domínio).

### 3. Testabilidade

Cada camada deve ser testável **de forma independente**:
- **Domínio:** testes unitários sem Symfony/Doctrine
- **Aplicação:** testes de integração com mocks
- **Infraestrutura:** testes de integração com banco de dados
- **Apresentação:** testes funcionais E2E

---

## Estrutura de diretórios

### Estrutura atual

```
src/
├── Domain/                          # CAMADA DE DOMÍNIO (Business Logic)
│   ├── Catalog/                     # Bounded Context: Catálogo
│   │   ├── Entity/
│   │   │   └── Sejour.php
│   │   ├── ValueObject/
│   │   │   ├── SejourId.php
│   │   │   ├── DateRange.php
│   │   │   └── Destination.php
│   │   ├── Repository/
│   │   │   └── SejourRepositoryInterface.php
│   │   ├── Service/
│   │   │   └── SejourAvailabilityService.php
│   │   ├── Event/
│   │   │   └── SejourPublishedEvent.php
│   │   └── Exception/
│   │       └── SejourNotFoundException.php
│   │
│   ├── Reservation/                 # Bounded Context: Reservas
│   │   ├── Entity/
│   │   │   ├── Reservation.php      # Aggregate Root
│   │   │   └── Participant.php      # Entity
│   │   ├── ValueObject/
│   │   │   ├── ReservationId.php
│   │   │   ├── ReservationStatus.php
│   │   │   └── Money.php
│   │   ├── Repository/
│   │   │   ├── ReservationRepositoryInterface.php
│   │   │   └── ReservationFinderInterface.php
│   │   ├── Service/                 # Domain Services
│   │   │   ├── ReservationPricingService.php
│   │   │   └── ReservationValidator.php
│   │   ├── Pricing/                 # Subdomínio Pricing
│   │   │   ├── DiscountPolicyInterface.php
│   │   │   └── Policy/
│   │   │       ├── FamilyDiscountPolicy.php
│   │   │       └── EarlyBookingDiscountPolicy.php
│   │   ├── Event/
│   │   │   ├── ReservationCreatedEvent.php
│   │   │   ├── ReservationConfirmedEvent.php
│   │   │   └── ReservationCancelledEvent.php
│   │   └── Exception/
│   │       ├── ReservationNotFoundException.php
│   │       └── InvalidReservationException.php
│   │
│   ├── Notification/                # Bounded Context: Notifications
│   │   ├── Service/
│   │   │   └── NotificationServiceInterface.php
│   │   ├── ValueObject/
│   │   │   ├── EmailTemplate.php
│   │   │   └── NotificationChannel.php
│   │   └── Exception/
│   │       └── NotificationFailedException.php
│   │
│   └── Shared/                      # Shared Kernel
│       ├── ValueObject/
│       │   ├── Email.php
│       │   ├── PhoneNumber.php
│       │   ├── PostalAddress.php
│       │   └── PersonName.php
│       ├── Exception/
│       │   └── DomainException.php
│       └── Interface/
│           ├── AggregateRootInterface.php
│           └── DomainEventInterface.php
│
├── Application/                     # CAMADA DE APLICAÇÃO (Use Cases)
│   ├── Reservation/
│   │   ├── UseCase/
│   │   │   ├── CreateReservation/
│   │   │   │   ├── CreateReservationUseCase.php
│   │   │   │   ├── CreateReservationCommand.php
│   │   │   │   └── CreateReservationCommandHandler.php
│   │   │   ├── ConfirmReservation/
│   │   │   │   ├── ConfirmReservationUseCase.php
│   │   │   │   └── ConfirmReservationCommand.php
│   │   │   └── CancelReservation/
│   │   │       ├── CancelReservationUseCase.php
│   │   │       └── CancelReservationCommand.php
│   │   ├── Query/
│   │   │   ├── GetReservationDetails/
│   │   │   │   ├── GetReservationDetailsQuery.php
│   │   │   │   ├── GetReservationDetailsQueryHandler.php
│   │   │   │   └── ReservationDetailsDTO.php
│   │   │   └── ListReservations/
│   │   │       └── ListReservationsQuery.php
│   │   └── EventHandler/
│   │       ├── SendConfirmationEmailOnReservationConfirmed.php
│   │       └── UpdateStatisticsOnReservationCreated.php
│   │
│   └── Catalog/
│       ├── UseCase/
│       │   └── PublishSejour/
│       └── Query/
│           └── SearchSejours/
│
├── Infrastructure/                  # CAMADA DE INFRAESTRUTURA (Técnica)
│   ├── Persistence/
│   │   ├── Doctrine/
│   │   │   ├── Repository/
│   │   │   │   ├── DoctrineReservationRepository.php
│   │   │   │   └── DoctrineSejourRepository.php
│   │   │   ├── Type/
│   │   │   │   ├── EmailType.php
│   │   │   │   ├── MoneyType.php
│   │   │   │   └── ReservationIdType.php
│   │   │   └── Mapping/
│   │   │       ├── Reservation.orm.xml
│   │   │       └── Sejour.orm.xml
│   │   └── InMemory/                # Para testes
│   │       └── InMemoryReservationRepository.php
│   │
│   ├── Notification/
│   │   ├── EmailNotificationService.php
│   │   ├── Mailer/
│   │   │   ├── SymfonyMailerAdapter.php
│   │   │   └── Template/
│   │   │       ├── ReservationConfirmationTemplate.php
│   │   │       └── ReservationCancellationTemplate.php
│   │   └── Message/                 # Symfony Messenger
│   │       ├── SendReservationConfirmationEmail.php
│   │       └── Handler/
│   │           └── SendReservationConfirmationEmailHandler.php
│   │
│   ├── Cache/
│   │   ├── RedisSejourCacheAdapter.php
│   │   └── RedisCacheWarmer.php
│   │
│   ├── EventBus/
│   │   └── SymfonyEventBusAdapter.php
│   │
│   └── Http/
│       └── Client/
│           └── ExternalApiClient.php
│
└── Presentation/                    # CAMADA DE APRESENTAÇÃO (UI)
    ├── Controller/
    │   ├── Web/
    │   │   ├── ReservationController.php
    │   │   ├── HomeController.php
    │   │   └── SejourController.php
    │   ├── Api/
    │   │   └── ReservationApiController.php
    │   └── Admin/
    │       ├── DashboardController.php
    │       ├── ReservationCrudController.php
    │       └── SejourCrudController.php
    │
    ├── Form/
    │   ├── ReservationFormType.php
    │   └── ParticipantType.php
    │
    ├── Twig/
    │   ├── Component/
    │   │   └── ReservationForm.php
    │   └── Extension/
    │       └── MoneyExtension.php
    │
    └── Command/                     # CLI
        ├── ImportSejoursCommand.php
        └── SendPendingNotificationsCommand.php
```

### Regras de nomenclatura

| Camada | Sufixo | Exemplo |
|--------|---------|---------|
| Entity | Sem sufixo | `Reservation`, `Sejour` |
| Value Object | Sem sufixo | `Money`, `Email`, `ReservationId` |
| Repository Interface | `Interface` | `ReservationRepositoryInterface` |
| Repository Impl | `Repository` | `DoctrineReservationRepository` |
| Domain Service | `Service` | `ReservationPricingService` |
| Use Case | `UseCase` | `CreateReservationUseCase` |
| Command | `Command` | `CreateReservationCommand` |
| Query | `Query` | `GetReservationDetailsQuery` |
| Handler | `Handler` | `CreateReservationCommandHandler` |
| Event | `Event` | `ReservationConfirmedEvent` |
| Exception | `Exception` | `ReservationNotFoundException` |
| DTO | `DTO` | `ReservationDetailsDTO` |

---

## Bounded Contexts

O sistema é dividido em 3 **Bounded Contexts** principais:

### 1. Catalog (Catálogo)

**Responsabilidade:** gestão de viagens, destinos e disponibilidades

**Ubiquitous Language:**
- **Viagem (Sejour):** viagem organizada com datas, destino e preço
- **Destino:** local da viagem (cidade, país, região)
- **Disponibilidade:** vagas disponíveis para uma viagem
- **Temporada:** período de validade das tarifas

**Entidades principais:**
- `Sejour` (Aggregate Root)
- `Destination` (Value Object)
- `DateRange` (Value Object)

**Casos de uso:**
- Publicar uma nova viagem
- Pesquisar viagens
- Verificar disponibilidades
- Gerenciar tarifas sazonais

### 2. Reservation (Reserva)

**Responsabilidade:** gestão de reservas, participantes e pagamentos

**Ubiquitous Language:**
- **Reserva:** pedido de participação em uma viagem
- **Participante:** pessoa inscrita (criança/adulto)
- **Status:** estado da reserva (pendente, confirmada, cancelada)
- **Valor:** preço total da reserva
- **Desconto:** redução aplicada (família numerosa, antecipação)

**Entidades principais:**
- `Reservation` (Aggregate Root)
- `Participant` (Entity)
- `Money` (Value Object)
- `ReservationStatus` (Value Object / Enum)

**Casos de uso:**
- Criar uma reserva
- Confirmar uma reserva
- Cancelar uma reserva
- Calcular o preço total
- Aplicar descontos

### 3. Notification (Notificação)

**Responsabilidade:** envio de e-mails e notificações

**Ubiquitous Language:**
- **Notificação:** mensagem enviada ao cliente
- **Template:** modelo de mensagem (confirmação, cancelamento)
- **Canal:** meio de envio (e-mail, SMS no futuro)

**Services:**
- `NotificationServiceInterface`
- `EmailNotificationService`

**Casos de uso:**
- Enviar confirmação de reserva
- Enviar cancelamento de reserva
- Enviar lembrete de pagamento

### Anti-Corruption Layer (ACL)

Comunicação entre Bounded Contexts por meio de **interfaces** e **DTOs**:

```php
<?php

namespace App\Application\Reservation\UseCase\CreateReservation;

use App\Domain\Catalog\Repository\SejourRepositoryInterface;
use App\Domain\Reservation\Repository\ReservationRepositoryInterface;

// ✅ O BC Reservation se comunica com o BC Catalog por interfaces
final readonly class CreateReservationUseCase
{
    public function __construct(
        private ReservationRepositoryInterface $reservationRepository,
        private SejourRepositoryInterface $sejourRepository, // ACL
    ) {}

    public function execute(CreateReservationCommand $command): void
    {
        // Obtém o Sejour (Catalog BC)
        $sejour = $this->sejourRepository->findById($command->sejourId);

        // Cria a Reservation (Reservation BC)
        $reservation = Reservation::create(
            // ...
            $sejour, // Referência ao Sejour
        );

        $this->reservationRepository->save($reservation);
    }
}
```

---

## Camadas da arquitetura

### CAMADA 1: Domain (Domínio)

**Responsabilidade:** lógica de negócio pura, regras de negócio

**Conteúdo:**
- Entities (Aggregate Roots)
- Value Objects
- Domain Services
- Repository Interfaces
- Domain Events
- Exceções de negócio

**Regras:**
- ✅ PHP puro (sem dependência de framework)
- ✅ Testável em testes unitários sem banco de dados
- ✅ Contém a lógica de negócio crítica
- ❌ Sem annotations do Doctrine
- ❌ Sem dependência do Symfony
- ❌ Sem lógica de persistência

**Exemplo:**

```php
<?php

namespace App\Domain\Reservation\Entity;

use App\Domain\Reservation\ValueObject\ReservationId;
use App\Domain\Reservation\ValueObject\Money;
use App\Domain\Reservation\ValueObject\ReservationStatus;
use App\Domain\Reservation\Event\ReservationConfirmedEvent;

// ✅ Entidade de domínio pura (sem annotations do Doctrine aqui)
final class Reservation
{
    private ReservationId $id;
    private Money $montantTotal;
    private ReservationStatus $statut;
    /** @var list<DomainEventInterface> */
    private array $domainEvents = [];

    private function __construct(
        ReservationId $id,
        Money $montantTotal,
        ReservationStatus $statut
    ) {
        $this->id = $id;
        $this->montantTotal = $montantTotal;
        $this->statut = $statut;
    }

    public static function create(
        ReservationId $id,
        Money $montantTotal
    ): self {
        return new self(
            $id,
            $montantTotal,
            ReservationStatus::EN_ATTENTE
        );
    }

    // ✅ Lógica de negócio no domínio
    public function confirmer(): void
    {
        if ($this->statut === ReservationStatus::ANNULEE) {
            throw new InvalidReservationException('Cannot confirm cancelled reservation');
        }

        $this->statut = ReservationStatus::CONFIRMEE;

        // Registra um evento de domínio
        $this->recordEvent(new ReservationConfirmedEvent($this->id));
    }

    public function annuler(string $raison): void
    {
        if ($this->statut === ReservationStatus::TERMINEE) {
            throw new InvalidReservationException('Cannot cancel completed reservation');
        }

        $this->statut = ReservationStatus::ANNULEE;
        $this->recordEvent(new ReservationCancelledEvent($this->id, $raison));
    }

    private function recordEvent(DomainEventInterface $event): void
    {
        $this->domainEvents[] = $event;
    }

    public function pullDomainEvents(): array
    {
        $events = $this->domainEvents;
        $this->domainEvents = [];
        return $events;
    }

    // Getters
    public function getId(): ReservationId
    {
        return $this->id;
    }

    public function getMontantTotal(): Money
    {
        return $this->montantTotal;
    }

    public function setMontantTotal(Money $montant): void
    {
        $this->montantTotal = $montant;
    }

    public function getStatut(): ReservationStatus
    {
        return $this->statut;
    }
}
```

### CAMADA 2: Application (Casos de uso)

**Responsabilidade:** orquestração, coordenação dos use cases

**Conteúdo:**
- Use Cases
- Commands / Queries (CQRS)
- Command/Query Handlers
- DTOs
- Event Handlers

**Regras:**
- ✅ Coordena as entidades de domínio
- ✅ Gerencia as transações
- ✅ Despacha os eventos
- ❌ Sem lógica de negócio
- ❌ Sem acesso direto ao banco (via repositories)

**Exemplo:**

```php
<?php

namespace App\Application\Reservation\UseCase\ConfirmReservation;

use App\Domain\Reservation\Repository\ReservationRepositoryInterface;
use App\Domain\Reservation\ValueObject\ReservationId;
use Symfony\Component\Messenger\MessageBusInterface;

// ✅ Use Case: orquestra o domínio
final readonly class ConfirmReservationUseCase
{
    public function __construct(
        private ReservationRepositoryInterface $repository,
        private MessageBusInterface $eventBus,
    ) {}

    public function execute(ConfirmReservationCommand $command): void
    {
        // 1. Recuperação
        $reservation = $this->repository->findById(
            ReservationId::fromString($command->reservationId)
        );

        // 2. Lógica de negócio (no domínio)
        $reservation->confirmer();

        // 3. Persistência
        $this->repository->save($reservation);

        // 4. Eventos de domínio
        foreach ($reservation->pullDomainEvents() as $event) {
            $this->eventBus->dispatch($event);
        }
    }
}

// ✅ Command: DTO simples
final readonly class ConfirmReservationCommand
{
    public function __construct(
        public string $reservationId,
    ) {}
}
```

### CAMADA 3: Infrastructure (Técnica)

**Responsabilidade:** implementação técnica, frameworks, banco de dados

**Conteúdo:**
- Repository Implementations (Doctrine)
- Doctrine Types
- ORM Mappings
- Email Services
- Cache Adapters
- HTTP Clients

**Regras:**
- ✅ Implementa as interfaces do domínio
- ✅ Usa Doctrine, Symfony etc.
- ✅ Gerencia a persistência
- ❌ Sem lógica de negócio

**Exemplo:**

```php
<?php

namespace App\Infrastructure\Persistence\Doctrine\Repository;

use App\Domain\Reservation\Entity\Reservation;
use App\Domain\Reservation\Repository\ReservationRepositoryInterface;
use App\Domain\Reservation\ValueObject\ReservationId;
use Doctrine\ORM\EntityManagerInterface;

// ✅ Implementação Doctrine (Infrastructure)
final readonly class DoctrineReservationRepository implements ReservationRepositoryInterface
{
    public function __construct(
        private EntityManagerInterface $entityManager,
    ) {}

    public function findById(ReservationId $id): Reservation
    {
        $reservation = $this->entityManager->find(Reservation::class, $id->getValue());

        if (!$reservation) {
            throw ReservationNotFoundException::withId($id);
        }

        return $reservation;
    }

    public function save(Reservation $reservation): void
    {
        $this->entityManager->persist($reservation);
        $this->entityManager->flush();
    }
}
```

### CAMADA 4: Presentation (UI)

**Responsabilidade:** interface do usuário, API, CLI

**Conteúdo:**
- Controllers (Web, API, Admin)
- Forms
- Commands (Console)
- Twig Components

**Regras:**
- ✅ Delega aos use cases
- ✅ Valida as entradas do usuário
- ✅ Transforma as respostas em HTTP/JSON
- ❌ Sem lógica de negócio
- ❌ Sem acesso direto aos repositories

**Exemplo:**

```php
<?php

namespace App\Presentation\Controller\Web;

use App\Application\Reservation\UseCase\ConfirmReservation\ConfirmReservationCommand;
use App\Application\Reservation\UseCase\ConfirmReservation\ConfirmReservationUseCase;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

// ✅ Controller: delega ao use case
final class ReservationController extends AbstractController
{
    public function __construct(
        private readonly ConfirmReservationUseCase $confirmReservationUseCase,
    ) {}

    #[Route('/reservations/{id}/confirm', name: 'reservation_confirm', methods: ['POST'])]
    public function confirm(string $id): Response
    {
        // Validação básica
        if (empty($id)) {
            throw $this->createNotFoundException();
        }

        // Delega ao use case
        $command = new ConfirmReservationCommand($id);
        $this->confirmReservationUseCase->execute($command);

        $this->addFlash('success', 'Reserva confirmada com sucesso');

        return $this->redirectToRoute('reservation_show', ['id' => $id]);
    }
}
```

---

## Fluxo de dados

### Fluxo de criação de uma reserva

```
1. APRESENTAÇÃO
   │
   ├─> ReservationController::create(Request)
   │   └─> Validação do formulário
   │
2. APPLICATION
   │
   ├─> CreateReservationUseCase::execute(Command)
   │   ├─> Repository::findSejour()
   │   ├─> Reservation::create()           (Domínio)
   │   ├─> ReservationPricingService       (Domínio)
   │   ├─> Repository::save()
   │   └─> EventBus::dispatch(Event)
   │
3. EVENT HANDLERS
   │
   ├─> SendConfirmationEmailHandler
   │   └─> NotificationService::send()     (Infrastructure)
   │
   └─> UpdateStatisticsHandler
       └─> StatisticsService::update()     (Infrastructure)
```

### Código completo do fluxo

```php
<?php

// 1. APRESENTAÇÃO - Controller
namespace App\Presentation\Controller\Web;

final class ReservationController extends AbstractController
{
    public function __construct(
        private readonly CreateReservationUseCase $createReservation,
    ) {}

    #[Route('/reservations/create', methods: ['POST'])]
    public function create(Request $request): Response
    {
        $form = $this->createForm(ReservationFormType::class);
        $form->handleRequest($request);

        if ($form->isSubmitted() && $form->isValid()) {
            $data = $form->getData();

            // ✅ Cria um Command a partir do formulário
            $command = new CreateReservationCommand(
                sejourId: $data['sejourId'],
                clientEmail: $data['email'],
                participants: $data['participants'],
            );

            // ✅ Delega ao use case
            $reservationId = $this->createReservation->execute($command);

            return $this->redirectToRoute('reservation_confirmation', [
                'id' => (string) $reservationId,
            ]);
        }

        return $this->render('reservation/create.html.twig', [
            'form' => $form,
        ]);
    }
}

// 2. APLICAÇÃO - Use Case
namespace App\Application\Reservation\UseCase\CreateReservation;

final readonly class CreateReservationUseCase
{
    public function __construct(
        private ReservationRepositoryInterface $reservationRepository,
        private SejourRepositoryInterface $sejourRepository,
        private ReservationPricingService $pricingService,
        private MessageBusInterface $eventBus,
    ) {}

    public function execute(CreateReservationCommand $command): ReservationId
    {
        // ✅ Obtém a viagem (Catalog BC)
        $sejour = $this->sejourRepository->findById(
            SejourId::fromString($command->sejourId)
        );

        // ✅ Cria a reserva (Domínio)
        $reservation = Reservation::create(
            ReservationId::generate(),
            $sejour,
            Email::fromString($command->clientEmail)
        );

        // Adiciona os participantes
        foreach ($command->participants as $participantData) {
            $reservation->addParticipant(
                Participant::create(
                    PersonName::fromString($participantData['nom']),
                    $participantData['age']
                )
            );
        }

        // ✅ Calcula o preço (Domain Service)
        $montant = $this->pricingService->calculateTotalPrice($reservation);
        $reservation->setMontantTotal($montant);

        // ✅ Salva
        $this->reservationRepository->save($reservation);

        // ✅ Despacha os eventos de domínio
        foreach ($reservation->pullDomainEvents() as $event) {
            $this->eventBus->dispatch($event);
        }

        return $reservation->getId();
    }
}

// 3. INFRAESTRUTURA - Event Handler
namespace App\Application\Reservation\EventHandler;

use Symfony\Component\Messenger\Attribute\AsMessageHandler;

#[AsMessageHandler]
final readonly class SendConfirmationEmailOnReservationCreated
{
    public function __construct(
        private NotificationServiceInterface $notificationService,
    ) {}

    public function __invoke(ReservationCreatedEvent $event): void
    {
        // ✅ Envia o e-mail de confirmação
        $this->notificationService->sendReservationConfirmation(
            $event->reservationId
        );
    }
}
```

---

## Regras de dependência

### Validação com Deptrac

```yaml
# deptrac.yaml
deptrac:
    paths:
        - src/

    layers:
        - name: Domain
          collectors:
              - type: directory
                value: src/Domain/.*

        - name: Application
          collectors:
              - type: directory
                value: src/Application/.*

        - name: Infrastructure
          collectors:
              - type: directory
                value: src/Infrastructure/.*

        - name: Presentation
          collectors:
              - type: directory
                value: src/Presentation/.*

    ruleset:
        # ✅ Domain não depende de NADA
        Domain: []

        # ✅ Application depende somente de Domain
        Application:
            - Domain

        # ✅ Infrastructure depende de Domain e Application
        Infrastructure:
            - Domain
            - Application

        # ✅ Presentation depende de Application e Infrastructure
        Presentation:
            - Application
            - Infrastructure
            - Domain  # Somente para os VOs nos DTOs
```

### Execução

```bash
# Validar a arquitetura
vendor/bin/deptrac analyze

# Deve exibir: ✅ All rules validated successfully
```

### Violações comuns

#### ❌ VIOLAÇÃO: Domain depende do Symfony

```php
<?php

namespace App\Domain\Reservation\Entity;

use Doctrine\ORM\Mapping as ORM; // ❌ VIOLATION

#[ORM\Entity] // ❌ Doctrine no Domain
class Reservation
{
    // ...
}
```

#### ✅ CORREÇÃO: mapeamento XML separado

```php
<?php

namespace App\Domain\Reservation\Entity;

// ✅ Entidade pura
final class Reservation
{
    private ReservationId $id;
    private Money $montantTotal;
    // ...
}
```

```xml
<!-- Infrastructure/Persistence/Doctrine/Mapping/Reservation.orm.xml -->
<?xml version="1.0" encoding="UTF-8"?>
<doctrine-mapping>
    <entity name="App\Domain\Reservation\Entity\Reservation"
            table="reservation">
        <id name="id" type="reservation_id">
            <generator strategy="NONE"/>
        </id>
        <embedded name="montantTotal" class="App\Domain\Reservation\ValueObject\Money"/>
    </entity>
</doctrine-mapping>
```

---

## Checklist de validação

### Antes de cada commit

- [ ] **Domain:** Sem dependência externa (Symfony, Doctrine)
- [ ] **Domain:** Entidades testáveis em testes unitários
- [ ] **Application:** Use cases coordenam e não contêm lógica de negócio
- [ ] **Infrastructure:** Implementa as interfaces do domínio
- [ ] **Presentation:** Delega aos use cases
- [ ] **Deptrac:** `vendor/bin/deptrac analyze` passa
- [ ] **Tests:** Cada camada testada de forma independente

### PHPStan

```bash
# Nível máximo + regras estritas
vendor/bin/phpstan analyse -l max src/
```

### Architecture Decision Records

Documentar as escolhas arquiteturais importantes em `docs/adr/`:

```markdown
# ADR-001: Uso de Value Objects para Money

**Status:** Aceito

**Contexto:**
Gestão de valores monetários com precisão (centavos).

**Decisão:**
Usar um Value Object `Money` armazenado em centavos (int).

**Consequências:**
- ✅ Precisão garantida (sem float)
- ✅ Imutabilidade
- ✅ Type safety
- ❌ Um pouco mais verboso
```

---

## Recursos

- **Livro:** *Clean Architecture* - Robert C. Martin
- **Livro:** *Domain-Driven Design* - Eric Evans
- **Livro:** *Implementing Domain-Driven Design* - Vaughn Vernon
- **Artigo:** [Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture/)
- **Ferramenta:** [Deptrac](https://github.com/deptrac/deptrac)

---

**Data da última atualização:** 2025-01-26
**Versão:** 1.0.0
**Autor:** The Bearded Bear
