# Estrutura Clean Architecture + DDD

## Visão geral

Este documento apresenta a estrutura **completa** de diretórios para migrar o projeto Acme Travel para Clean Architecture + DDD.

> **Referências:**
> - `.claude/references/symfony/architecture.md` - Arquitetura global
> - `.claude/references/symfony/ddd-patterns.md` - Padrões DDD detalhados
> - `.claude/examples/aggregate-examples.md` - Exemplos de Aggregates
> - `.claude/examples/value-object-examples.md` - Exemplos de Value Objects

---

## Índice

1. [Arquitetura completa](#arquitetura-completa)
2. [Bounded Contexts detalhados](#bounded-contexts-detalhados)
3. [Princípios de organização](#princípios-de-organização)
4. [Migração progressiva](#migração-progressiva)
5. [Estimativa dos ficheiros](#estimativa-dos-ficheiros)

---

## Arquitetura completa

### Estrutura src/ completa

```
src/
├── Domain/                                    # CAMADA DE DOMÍNIO (PHP puro, 0 dependências)
│   ├── Catalog/                              # BC: Catálogo de estadias
│   │   ├── Entity/
│   │   │   └── Sejour.php                    # Aggregate Root
│   │   ├── ValueObject/
│   │   │   ├── SejourId.php
│   │   │   ├── Destination.php
│   │   │   ├── DateRange.php
│   │   │   ├── Price.php
│   │   │   ├── Capacity.php
│   │   │   └── SlugValue.php
│   │   ├── Repository/
│   │   │   ├── SejourRepositoryInterface.php
│   │   │   └── SejourFinderInterface.php     # Para queries read-only
│   │   ├── Service/
│   │   │   ├── SejourAvailabilityService.php # Cálculo de disponibilidades
│   │   │   └── SejourPricingService.php      # Cálculo de tarifas sazonais
│   │   ├── Event/
│   │   │   ├── SejourPublishedEvent.php
│   │   │   ├── SejourUnpublishedEvent.php
│   │   │   └── SejourCapacityChangedEvent.php
│   │   └── Exception/
│   │       ├── SejourNotFoundException.php
│   │       ├── SejourFullyBookedException.php
│   │       └── InvalidSejourException.php
│   │
│   ├── Reservation/                          # BC: Reservas
│   │   ├── Entity/
│   │   │   ├── Reservation.php               # Aggregate Root
│   │   │   └── Participant.php               # Entity (parte do Aggregate)
│   │   ├── ValueObject/
│   │   │   ├── ReservationId.php
│   │   │   ├── ParticipantId.php
│   │   │   ├── ReservationStatus.php         # Enum: EN_ATTENTE, CONFIRMEE, ANNULEE
│   │   │   ├── Money.php
│   │   │   ├── PersonName.php
│   │   │   ├── Gender.php                    # Enum: MALE, FEMALE, OTHER
│   │   │   ├── MedicalInfo.php               # Dados médicos cifrados
│   │   │   └── EmergencyContact.php
│   │   ├── Repository/
│   │   │   ├── ReservationRepositoryInterface.php
│   │   │   └── ReservationFinderInterface.php
│   │   ├── Service/
│   │   │   ├── ReservationPricingService.php # Cálculo do preço total
│   │   │   ├── ReservationValidator.php      # Validação das regras de negócio
│   │   │   └── DiscountCalculator.php        # Cálculo de descontos
│   │   ├── Pricing/                          # Subdomínio: políticas de desconto
│   │   │   ├── DiscountPolicyInterface.php
│   │   │   └── Policy/
│   │   │       ├── FamilyDiscountPolicy.php  # Desconto de família numerosa
│   │   │       ├── EarlyBookingDiscountPolicy.php
│   │   │       ├── ChildDiscountPolicy.php   # -50% crianças
│   │   │       └── InfantDiscountPolicy.php  # Grátis < 3 anos
│   │   ├── Event/
│   │   │   ├── ReservationCreatedEvent.php
│   │   │   ├── ReservationConfirmedEvent.php
│   │   │   ├── ReservationCancelledEvent.php
│   │   │   ├── ParticipantAddedEvent.php
│   │   │   └── ParticipantRemovedEvent.php
│   │   ├── Specification/
│   │   │   ├── ConfirmedReservationSpecification.php
│   │   │   ├── HighAmountReservationSpecification.php
│   │   │   └── PendingPaymentSpecification.php
│   │   └── Exception/
│   │       ├── ReservationNotFoundException.php
│   │       ├── InvalidReservationException.php
│   │       ├── ParticipantNotFoundException.php
│   │       └── MaxParticipantsExceededException.php
│   │
│   ├── Notification/                         # BC: Notificações
│   │   ├── Service/
│   │   │   └── NotificationServiceInterface.php
│   │   ├── ValueObject/
│   │   │   ├── EmailTemplate.php             # Enum: CONFIRMATION, CANCELLATION
│   │   │   ├── NotificationChannel.php       # Enum: EMAIL, SMS (futuro)
│   │   │   └── NotificationStatus.php        # Enum: PENDING, SENT, FAILED
│   │   ├── Event/
│   │   │   ├── NotificationSentEvent.php
│   │   │   └── NotificationFailedEvent.php
│   │   └── Exception/
│   │       └── NotificationFailedException.php
│   │
│   └── Shared/                               # SHARED KERNEL (partilhado entre BCs)
│       ├── ValueObject/
│       │   ├── Email.php                     # Validação de e-mail
│       │   ├── PhoneNumber.php               # Formato FR: +33 ou 06/07
│       │   ├── PostalAddress.php             # Morada postal completa
│       │   ├── PersonName.php                # Apelido + nome próprio
│       │   └── DateTimeValueObject.php       # Wrapper de DateTimeImmutable
│       ├── Exception/
│       │   ├── DomainException.php           # Exceção base
│       │   ├── ValidationException.php
│       │   └── NotFoundException.php
│       └── Interface/
│           ├── AggregateRootInterface.php    # Marker interface
│           ├── DomainEventInterface.php      # getOccurredOn()
│           └── ValueObjectInterface.php      # equals()
│
├── Application/                              # CAMADA DE APLICAÇÃO (Use Cases)
│   ├── Reservation/
│   │   ├── UseCase/
│   │   │   ├── CreateReservation/
│   │   │   │   ├── CreateReservationUseCase.php
│   │   │   │   ├── CreateReservationCommand.php
│   │   │   │   └── CreateReservationCommandHandler.php
│   │   │   ├── ConfirmReservation/
│   │   │   │   ├── ConfirmReservationUseCase.php
│   │   │   │   ├── ConfirmReservationCommand.php
│   │   │   │   └── ConfirmReservationCommandHandler.php
│   │   │   ├── CancelReservation/
│   │   │   │   ├── CancelReservationUseCase.php
│   │   │   │   ├── CancelReservationCommand.php
│   │   │   │   └── CancelReservationCommandHandler.php
│   │   │   ├── AddParticipant/
│   │   │   │   ├── AddParticipantUseCase.php
│   │   │   │   └── AddParticipantCommand.php
│   │   │   └── RemoveParticipant/
│   │   │       ├── RemoveParticipantUseCase.php
│   │   │       └── RemoveParticipantCommand.php
│   │   ├── Query/                            # CQRS: Read side
│   │   │   ├── GetReservationDetails/
│   │   │   │   ├── GetReservationDetailsQuery.php
│   │   │   │   ├── GetReservationDetailsQueryHandler.php
│   │   │   │   └── ReservationDetailsDTO.php
│   │   │   ├── ListReservations/
│   │   │   │   ├── ListReservationsQuery.php
│   │   │   │   ├── ListReservationsQueryHandler.php
│   │   │   │   └── ReservationListItemDTO.php
│   │   │   └── GetReservationStats/
│   │   │       ├── GetReservationStatsQuery.php
│   │   │       └── ReservationStatsDTO.php
│   │   └── EventHandler/
│   │       ├── SendConfirmationEmailOnReservationConfirmed.php
│   │       ├── SendCancellationEmailOnReservationCancelled.php
│   │       ├── UpdateSejourCapacityOnReservationConfirmed.php
│   │       └── UpdateStatisticsOnReservationCreated.php
│   │
│   ├── Catalog/
│   │   ├── UseCase/
│   │   │   ├── PublishSejour/
│   │   │   │   ├── PublishSejourUseCase.php
│   │   │   │   └── PublishSejourCommand.php
│   │   │   ├── UnpublishSejour/
│   │   │   │   ├── UnpublishSejourUseCase.php
│   │   │   │   └── UnpublishSejourCommand.php
│   │   │   └── UpdateSejourCapacity/
│   │   │       ├── UpdateSejourCapacityUseCase.php
│   │   │       └── UpdateSejourCapacityCommand.php
│   │   ├── Query/
│   │   │   ├── SearchSejours/
│   │   │   │   ├── SearchSejoursQuery.php
│   │   │   │   ├── SearchSejoursQueryHandler.php
│   │   │   │   └── SejourSearchResultDTO.php
│   │   │   └── GetSejourDetails/
│   │   │       ├── GetSejourDetailsQuery.php
│   │   │       └── SejourDetailsDTO.php
│   │   └── EventHandler/
│   │       └── InvalidateCacheOnSejourPublished.php
│   │
│   └── Notification/
│       ├── UseCase/
│       │   └── SendEmail/
│       │       ├── SendEmailUseCase.php
│       │       └── SendEmailCommand.php
│       └── EventHandler/
│           └── LogNotificationFailure.php
│
├── Infrastructure/                           # CAMADA DE INFRAESTRUTURA (Técnica)
│   ├── Persistence/
│   │   ├── Doctrine/
│   │   │   ├── Repository/
│   │   │   │   ├── DoctrineReservationRepository.php
│   │   │   │   ├── DoctrineReservationFinder.php
│   │   │   │   ├── DoctrineSejourRepository.php
│   │   │   │   └── DoctrineSejourFinder.php
│   │   │   ├── Type/                         # Custom Doctrine Types
│   │   │   │   ├── EmailType.php
│   │   │   │   ├── MoneyType.php
│   │   │   │   ├── ReservationIdType.php
│   │   │   │   ├── SejourIdType.php
│   │   │   │   ├── ParticipantIdType.php
│   │   │   │   ├── PhoneNumberType.php
│   │   │   │   ├── ReservationStatusType.php
│   │   │   │   └── GenderType.php
│   │   │   ├── Mapping/                      # Mappings XML/YAML (sem annotations)
│   │   │   │   ├── Reservation.orm.xml
│   │   │   │   ├── Participant.orm.xml
│   │   │   │   └── Sejour.orm.xml
│   │   │   └── Migration/                    # Migrações Doctrine
│   │   │       └── Version20250126000000.php
│   │   └── InMemory/                         # Para testes unitários
│   │       ├── InMemoryReservationRepository.php
│   │       └── InMemorySejourRepository.php
│   │
│   ├── Notification/
│   │   ├── EmailNotificationService.php      # Implementação de NotificationServiceInterface
│   │   ├── Mailer/
│   │   │   ├── SymfonyMailerAdapter.php
│   │   │   └── Template/
│   │   │       ├── ReservationConfirmationTemplate.php
│   │   │       ├── ReservationCancellationTemplate.php
│   │   │       └── AdminNotificationTemplate.php
│   │   └── Message/                          # Symfony Messenger
│   │       ├── SendReservationConfirmationEmail.php
│   │       ├── SendReservationCancellationEmail.php
│   │       └── Handler/
│   │           ├── SendReservationConfirmationEmailHandler.php
│   │           └── SendReservationCancellationEmailHandler.php
│   │
│   ├── Cache/
│   │   ├── RedisSejourCacheAdapter.php
│   │   ├── RedisReservationCacheAdapter.php
│   │   └── RedisCacheWarmer.php
│   │
│   ├── EventBus/
│   │   ├── SymfonyEventBusAdapter.php        # Wrapper do Symfony EventDispatcher
│   │   └── Middleware/
│   │       └── DomainEventDispatcherMiddleware.php
│   │
│   ├── Http/
│   │   └── Client/
│   │       └── ExternalApiClient.php         # Para integrações futuras
│   │
│   └── Security/
│       ├── Encryption/
│       │   ├── MedicalDataEncryptor.php      # Cifragem de dados médicos (RGPD)
│       │   └── EncryptionKeyProvider.php
│       └── Voter/
│           └── ReservationVoter.php          # Security voters do Symfony
│
└── Presentation/                             # CAMADA DE APRESENTAÇÃO (UI)
    ├── Controller/
    │   ├── Web/
    │   │   ├── HomeController.php
    │   │   ├── SejourController.php          # Lista e detalhes das estadias
    │   │   ├── ReservationController.php     # Formulário de reserva
    │   │   └── AvantApresController.php      # Página Antes/Depois
    │   ├── Api/                              # API REST (futuro)
    │   │   ├── ReservationApiController.php
    │   │   └── SejourApiController.php
    │   └── Admin/
    │       ├── DashboardController.php       # EasyAdmin Dashboard
    │       ├── ReservationCrudController.php
    │       ├── ParticipantCrudController.php
    │       ├── SejourCrudController.php
    │       └── AvisSejourCrudController.php
    │
    ├── Form/
    │   ├── ReservationFormType.php
    │   ├── ParticipantType.php
    │   └── DataTransformer/
    │       ├── MoneyTransformer.php
    │       └── EmailTransformer.php
    │
    ├── Twig/
    │   ├── Component/
    │   │   ├── ReservationForm.php           # LiveComponent
    │   │   └── SejourCard.php
    │   ├── Extension/
    │   │   ├── MoneyExtension.php            # {{ money|euros }}
    │   │   └── DateRangeExtension.php
    │   └── Runtime/
    │       └── SejourRuntime.php
    │
    ├── Command/                              # CLI Symfony Console
    │   ├── ImportSejoursCommand.php
    │   ├── SendPendingNotificationsCommand.php
    │   └── GenerateReservationReportCommand.php
    │
    └── Validator/                            # Restrições do Symfony Validator
        ├── Constraints/
        │   ├── ValidReservation.php
        │   ├── ValidParticipant.php
        │   └── ValidSejourDates.php
        └── ConstraintsValidator/
            ├── ValidReservationValidator.php
            ├── ValidParticipantValidator.php
            └── ValidSejourDatesValidator.php
```

---

## Bounded Contexts detalhados

### 1. Catalog (Catálogo de estadias)

**Responsabilidade:** Gestão do catálogo de estadias, destinos, tarifas e disponibilidades.

**Ubiquitous Language:**
- **Séjour** (estadia): Viagem organizada com datas, destino e capacidade
- **Destination** (destino): Local da estadia (cidade, país, região)
- **Capacité** (capacidade): Número de lugares disponíveis
- **Tarif** (tarifa): Preço por pessoa consoante a época
- **Publication** (publicação): Tornar uma estadia visível/reservável

**Entities:**
- `Sejour` (Aggregate Root)

**Value Objects:**
- `SejourId`, `Destination`, `DateRange`, `Price`, `Capacity`, `SlugValue`

**Domain Services:**
- `SejourAvailabilityService`: Cálculo dos lugares restantes
- `SejourPricingService`: Cálculo de tarifas sazonais

**Events:**
- `SejourPublishedEvent`, `SejourUnpublishedEvent`, `SejourCapacityChangedEvent`

**Use Cases:**
- Publicar uma estadia
- Retirar uma estadia da venda
- Atualizar a capacidade
- Pesquisar estadias (Query)

---

### 2. Reservation (Reservas)

**Responsabilidade:** Gestão completa das reservas e dos participantes.

**Ubiquitous Language:**
- **Réservation** (reserva): Pedido de participação numa estadia
- **Participant** (participante): Pessoa inscrita (identidade, informações médicas)
- **Statut** (estado): EN_ATTENTE, CONFIRMEE, ANNULEE, TERMINEE
- **Montant** (montante): Preço total calculado com descontos
- **Remise** (desconto): Redução (família numerosa, reserva antecipada, criança)

**Entities:**
- `Reservation` (Aggregate Root)
- `Participant` (Entity, parte do Aggregate)

**Value Objects:**
- `ReservationId`, `ParticipantId`, `ReservationStatus`, `Money`, `PersonName`, `Gender`, `MedicalInfo`, `EmergencyContact`

**Domain Services:**
- `ReservationPricingService`: Cálculo do preço total
- `ReservationValidator`: Validação das regras de negócio
- `DiscountCalculator`: Cálculo de descontos

**Pricing Policies:**
- `FamilyDiscountPolicy`: -10% com 3+ participantes
- `EarlyBookingDiscountPolicy`: -15% se reservado > 2 meses antes
- `ChildDiscountPolicy`: -50% para crianças (< 18 anos)
- `InfantDiscountPolicy`: Grátis para bebés (< 3 anos)

**Events:**
- `ReservationCreatedEvent`, `ReservationConfirmedEvent`, `ReservationCancelledEvent`
- `ParticipantAddedEvent`, `ParticipantRemovedEvent`

**Use Cases:**
- Criar uma reserva
- Confirmar uma reserva
- Cancelar uma reserva
- Adicionar/Remover um participante
- Consultar os detalhes de uma reserva (Query)
- Listar reservas com filtros (Query)

---

### 3. Notification (Notificações)

**Responsabilidade:** Envio de e-mails e notificações a clientes e admin.

**Ubiquitous Language:**
- **Notification** (notificação): Mensagem enviada a um destinatário
- **Template**: Modelo de mensagem (confirmação, cancelamento)
- **Canal**: E-mail (SMS no futuro)
- **Statut** (estado): PENDING, SENT, FAILED

**Value Objects:**
- `EmailTemplate`, `NotificationChannel`, `NotificationStatus`

**Services:**
- `NotificationServiceInterface` (Domain)
- `EmailNotificationService` (Infrastructure)

**Events:**
- `NotificationSentEvent`, `NotificationFailedEvent`

**Use Cases:**
- Enviar e-mail de confirmação
- Enviar e-mail de cancelamento
- Enviar notificação ao admin (nova reserva)

---

## Princípios de organização

### 1. Regra de dependência

```
Domain (0 dependências)
  ↑
Application (depende de Domain)
  ↑
Infrastructure (depende de Domain + Application)
  ↑
Presentation (depende de Application + Infrastructure)
```

### 2. Testabilidade por camada

| Camada | Tipo de teste | Isolamento |
|--------|-------------|-----------|
| **Domain** | Unit (PHPUnit) | Completo (0 dependências) |
| **Application** | Integration (mocks) | Use Cases com repos mock |
| **Infrastructure** | Integration (DB) | Com base de dados de teste |
| **Presentation** | Functional (Behat) | E2E com navegador |

### 3. Nomenclatura estrita

| Tipo | Sufixo | Exemplo |
|------|---------|---------|
| Aggregate Root | Nenhum | `Reservation`, `Sejour` |
| Entity | Nenhum | `Participant` |
| Value Object | Nenhum | `Money`, `Email`, `ReservationId` |
| Repository Interface | `Interface` | `ReservationRepositoryInterface` |
| Repository Impl | `Repository` | `DoctrineReservationRepository` |
| Finder Interface | `Interface` | `ReservationFinderInterface` |
| Finder Impl | `Finder` | `DoctrineReservationFinder` |
| Domain Service | `Service` | `ReservationPricingService` |
| Use Case | `UseCase` | `CreateReservationUseCase` |
| Command | `Command` | `CreateReservationCommand` |
| Query | `Query` | `GetReservationDetailsQuery` |
| Handler | `Handler` ou `QueryHandler` | `CreateReservationCommandHandler` |
| Event | `Event` | `ReservationConfirmedEvent` |
| DTO | `DTO` | `ReservationDetailsDTO` |
| Exception | `Exception` | `ReservationNotFoundException` |

---

## Migração progressiva

### Fase 1: Shared Kernel (Semana 1)

Criar prioritariamente os Value Objects partilhados:

```
Domain/Shared/ValueObject/
├── Email.php
├── PhoneNumber.php
├── PersonName.php
└── PostalAddress.php
```

**Vantagem:** Utilizáveis de imediato no código existente.

### Fase 2: Reservation Bounded Context (Semanas 2-3)

Migrar `Reservation` e `Participant` para DDD:

1. Criar `Domain/Reservation/Entity/` com o Aggregate Root
2. Criar os Value Objects (`ReservationId`, `Money`, `ReservationStatus`)
3. Criar a Repository Interface
4. Implementar `Infrastructure/Persistence/Doctrine/Repository/`
5. Migrar os Use Cases

### Fase 3: Catalog Bounded Context (Semana 4)

Migrar `Sejour`:

1. Criar `Domain/Catalog/Entity/Sejour.php`
2. Criar os Value Objects (`SejourId`, `Destination`, `DateRange`)
3. Domain Services (`SejourAvailabilityService`)

### Fase 4: Application Layer (Semanas 5-6)

Criar os Use Cases:

- Commands (write): `CreateReservation`, `ConfirmReservation`, etc.
- Queries (read): `GetReservationDetails`, `ListReservations`
- Event Handlers

### Fase 5: Notification Bounded Context (Semana 7)

Migrar o sistema de notificações:

- Assíncrono com Symfony Messenger
- Domain Events → Event Handlers → Notifications

---

## Estimativa dos ficheiros

### Número de ficheiros por camada

| Camada | Diretório | Ficheiros estimados |
|--------|-----------|------------------|
| **Domain** | | **~120 ficheiros** |
| | Domain/Catalog/ | 15 |
| | Domain/Reservation/ | 35 |
| | Domain/Notification/ | 10 |
| | Domain/Shared/ | 15 |
| **Application** | | **~50 ficheiros** |
| | Application/Reservation/ | 30 |
| | Application/Catalog/ | 15 |
| | Application/Notification/ | 5 |
| **Infrastructure** | | **~40 ficheiros** |
| | Infrastructure/Persistence/ | 20 |
| | Infrastructure/Notification/ | 10 |
| | Infrastructure/Cache/ | 3 |
| | Infrastructure/EventBus/ | 2 |
| | Infrastructure/Security/ | 5 |
| **Presentation** | | **~30 ficheiros** |
| | Presentation/Controller/ | 10 |
| | Presentation/Form/ | 5 |
| | Presentation/Twig/ | 8 |
| | Presentation/Command/ | 3 |
| | Presentation/Validator/ | 4 |
| **TOTAL** | | **~240 ficheiros** |

### Rácio código atual vs Clean Architecture

- **Código atual:** ~50 ficheiros (MVC clássico)
- **Clean Architecture:** ~240 ficheiros
- **Rácio:** 5x mais ficheiros

**Porquê?**
- Separação estrita de responsabilidades
- Interfaces + implementações
- Commands/Queries CQRS
- Value Objects explícitos
- Event Handlers dedicados

**Benefícios:**
- ✅ Testabilidade unitária completa
- ✅ Evolução facilitada
- ✅ Manutenção simplificada (SRP)
- ✅ Lógica de negócio protegida
- ✅ Migração progressiva possível

---

## Validação da arquitetura

### Deptrac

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

        # ✅ Application depende apenas de Domain
        Application:
            - Domain

        # ✅ Infrastructure depende de Domain e Application
        Infrastructure:
            - Domain
            - Application

        # ✅ Presentation depende de tudo
        Presentation:
            - Application
            - Infrastructure
            - Domain  # Para VOs nos DTOs
```

**Comando:**
```bash
make deptrac
```

---

## Checklist de migração

### Antes de criar um novo ficheiro

- [ ] **Camada:** Identificar a camada correta (Domain/Application/Infrastructure/Presentation)
- [ ] **Bounded Context:** Identificar o BC (Catalog, Reservation, Notification, Shared)
- [ ] **Tipo:** Entity, VO, Service, Repository, UseCase, etc.
- [ ] **Nomenclatura:** Respeitar o sufixo obrigatório
- [ ] **Dependências:** Verificar a regra de dependência
- [ ] **Testes:** Criar o teste unitário ANTES da implementação (TDD)

### Após a criação

- [ ] **PHPStan:** `make phpstan` (nível máximo)
- [ ] **CS-Fixer:** `make cs-fix`
- [ ] **Deptrac:** `make deptrac`
- [ ] **Tests:** `make test`
- [ ] **Cobertura:** Verificar cobertura > 80%

---

**Data de criação:** 2025-11-26
**Version:** 1.0.0
**Autor:** The Bearded Bear
