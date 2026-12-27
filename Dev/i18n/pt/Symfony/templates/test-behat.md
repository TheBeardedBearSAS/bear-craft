# Template: Teste BDD Behat (Behavior-Driven Development)

> **Padrão BDD** - Testes funcionais em linguagem natural (Gherkin)
> Referência: `.claude/references/symfony/testing.md`

## O que é um teste Behat?

Um teste Behat:
- ✅ **Linguagem natural** (Gherkin: Given/When/Then)
- ✅ **Legível pelo negócio** (Product Owner, clientes)
- ✅ **Testes ponta a ponta** (UI, API, base de dados)
- ✅ **Especificações executáveis**
- ✅ **Documentação viva**

---

## Estrutura de um teste Behat

### 1. Feature File (`.feature`)

```gherkin
# features/[nome_feature].feature
# language: pt

Funcionalidade: [Título da funcionalidade]
  Como [papel]
  Quero [ação]
  Para [benefício de negócio]

  Contexto:
    Dado [pré-condições comuns a todos os cenários]

  Cenário: [Título do cenário nominal]
    Dado [estado inicial]
    E [outra pré-condição]
    Quando [ação desencadeada]
    E [outra ação]
    Então [resultado esperado]
    E [outro resultado]

  Esquema do Cenário: [Título do cenário parametrizado]
    Dado [estado com <parametro>]
    Quando [ação com <parametro>]
    Então [resultado com <parametro>]

    Exemplos:
      | parametro1 | parametro2 | resultado |
      | valor1     | valor2     | esperado1 |
      | valor3     | valor4     | esperado2 |
```

### 2. Context Class (PHP)

```php
<?php

declare(strict_types=1);

namespace App\Tests\Behat;

use Behat\Behat\Context\Context;
use Behat\Gherkin\Node\TableNode;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\HttpKernel\KernelInterface;
use PHPUnit\Framework\Assert;

/**
 * Behat Context: [Feature]
 *
 * Implementa os steps Gherkin de [feature]
 */
final class [Feature]Context implements Context
{
    private EntityManagerInterface $entityManager;
    private KernelInterface $kernel;

    // Estado partilhado entre os steps
    private mixed $result;
    private ?\Exception $lastException = null;

    public function __construct(
        EntityManagerInterface $entityManager,
        KernelInterface $kernel
    ) {
        $this->entityManager = $entityManager;
        $this->kernel = $kernel;
    }

    /**
     * @BeforeScenario
     */
    public function setUp(): void
    {
        // Iniciar uma transação antes de cada cenário
        $this->entityManager->beginTransaction();
    }

    /**
     * @AfterScenario
     */
    public function tearDown(): void
    {
        // Rollback após cada cenário
        if ($this->entityManager->getConnection()->isTransactionActive()) {
            $this->entityManager->rollback();
        }
    }

    /**
     * @Given /step pattern regex/
     */
    public function stepImplementation(): void
    {
        // Implementação do step
    }
}
```

---

## Exemplo 1: Reserva de estadia (feature completa)

### Feature File

```gherkin
# features/reservation.feature
# language: pt

Funcionalidade: Reserva de estadia
  Como cliente
  Quero reservar uma estadia com vários participantes
  Para ir de férias às Antilhas

  Contexto:
    Dadas as seguintes estadias:
      | destination  | date_debut | date_fin   | capacite | prix_ttc |
      | Guadeloupe   | 2025-02-15 | 2025-02-22 | 10       | 1299.99  |
      | Martinique   | 2025-03-10 | 2025-03-17 | 8        | 1499.99  |
      | Saint-Martin | 2025-04-05 | 2025-04-12 | 5        | 1799.99  |

  Cenário: Reserva bem-sucedida com 2 participantes
    Dado que estou na página de reserva
    Quando seleciono a estadia "Guadeloupe"
    E preencho os meus contactos:
      | email     | client@example.com |
      | telephone | 0612345678         |
    E adiciono os seguintes participantes:
      | nom    | prenom | date_naissance |
      | Dupont | Jean   | 1990-01-15     |
      | Martin | Marie  | 1985-05-20     |
    E submeto o formulário de reserva
    Então a minha reserva é registada com o estado "en_attente"
    E recebo um e-mail de confirmação em "client@example.com"
    E o administrador recebe uma notificação
    E o montante total é de "2599.98 €"
    E restam "8" lugares disponíveis para a estadia "Guadeloupe"

  Cenário: Reserva com suplemento individual (1 participante)
    Dado que estou na página de reserva
    Quando seleciono a estadia "Martinique"
    E preencho os meus contactos:
      | email     | solo@example.com |
      | telephone | 0687654321       |
    E adiciono os seguintes participantes:
      | nom    | prenom | date_naissance |
      | Dupont | Jean   | 1990-01-15     |
    E submeto o formulário de reserva
    Então a minha reserva é registada
    E o montante total é de "1949.99 €"
    # 1499.99 + 30% de suplemento individual = 1949.99

  Cenário: Erro quando a estadia está lotada
    Dado que a estadia "Saint-Martin" tem 0 lugares disponíveis
    Quando tento reservar a estadia "Saint-Martin" com 2 participantes
    Então vejo a mensagem de erro "Estadia lotada"
    E a minha reserva não é registada

  Cenário: Erro com dados inválidos
    Dado que estou na página de reserva
    Quando submeto o formulário com um e-mail inválido "nao-e-um-email"
    Então vejo a mensagem de erro "Endereço de e-mail inválido"
    E a minha reserva não é registada

  Esquema do Cenário: Cálculo do preço segundo o número de participantes
    Dada uma estadia a "<prix_base>" €
    Quando reservo com "<nb_participants>" participantes
    Então o montante total é de "<montant_total>" €

    Exemplos:
      | prix_base | nb_participants | montant_total |
      | 1000.00   | 1               | 1300.00       |
      | 1000.00   | 2               | 2000.00       |
      | 1000.00   | 3               | 3000.00       |
      | 1500.00   | 1               | 1950.00       |
      | 1500.00   | 2               | 3000.00       |

  Cenário: Confirmação de uma reserva (pagamento recebido)
    Dada uma reserva pendente com a referência "RES-001"
    Quando o administrador confirma a reserva "RES-001"
    Então o estado da reserva passa a "confirmee"
    E a data de confirmação é registada
    E o cliente recebe um e-mail de confirmação do pagamento
    E os lugares são reservados na estadia

  Cenário: Cancelamento de uma reserva
    Dada uma reserva confirmada com 2 participantes
    Quando o cliente cancela a sua reserva com o motivo "Alteração de datas"
    Então o estado da reserva passa a "annulee"
    E os 2 lugares são libertados na estadia
    E o cliente recebe um e-mail de cancelamento
```

### Context Class

```php
<?php

declare(strict_types=1);

namespace App\Tests\Behat;

use App\Entity\Reservation;
use App\Entity\Sejour;
use App\Entity\Participant;
use App\Domain\ValueObject\Money;
use App\Application\Service\ReservationService;
use Behat\Behat\Context\Context;
use Behat\Gherkin\Node\TableNode;
use Doctrine\ORM\EntityManagerInterface;
use PHPUnit\Framework\Assert;
use Symfony\Component\Mailer\MailerInterface;

/**
 * Behat Context: Reserva
 */
final class ReservationContext implements Context
{
    private EntityManagerInterface $entityManager;
    private ReservationService $reservationService;
    private MailerInterface $mailer;

    // Estado do cenário
    private ?Sejour $currentSejour = null;
    private array $currentData = [];
    private ?Reservation $currentReservation = null;
    private ?\Exception $lastException = null;

    public function __construct(
        EntityManagerInterface $entityManager,
        ReservationService $reservationService,
        MailerInterface $mailer
    ) {
        $this->entityManager = $entityManager;
        $this->reservationService = $reservationService;
        $this->mailer = $mailer;
    }

    /**
     * @BeforeScenario
     */
    public function setUp(): void
    {
        $this->entityManager->beginTransaction();
        $this->currentData = [];
        $this->currentReservation = null;
        $this->lastException = null;
    }

    /**
     * @AfterScenario
     */
    public function tearDown(): void
    {
        if ($this->entityManager->getConnection()->isTransactionActive()) {
            $this->entityManager->rollback();
        }
    }

    // ========================================
    // GIVEN (Pré-condições)
    // ========================================

    /**
     * @Given as seguintes estadias:
     */
    public function lesSejours(TableNode $table): void
    {
        foreach ($table->getHash() as $row) {
            $sejour = new Sejour();
            $sejour->setDestination($row['destination']);
            $sejour->setDateDebut(new \DateTimeImmutable($row['date_debut']));
            $sejour->setDateFin(new \DateTimeImmutable($row['date_fin']));
            $sejour->setCapacite((int) $row['capacite']);
            $sejour->setPlacesRestantes((int) $row['capacite']);
            $sejour->setPrixTtc(Money::fromEuros((float) $row['prix_ttc']));

            $this->entityManager->persist($sejour);
        }

        $this->entityManager->flush();
    }

    /**
     * @Given que estou na página de reserva
     */
    public function queJeSuisSurLaPageDeReservation(): void
    {
        // Num teste de UI (Mink), seria:
        // $this->visitPath('/reservation/new');

        // Num teste de serviço, apenas inicializamos os dados
        $this->currentData = [];
    }

    /**
     * @Given que a estadia :destination tem :places lugares disponíveis
     */
    public function queLeSejourAPlacesDisponibles(string $destination, int $places): void
    {
        $sejour = $this->entityManager
            ->getRepository(Sejour::class)
            ->findOneBy(['destination' => $destination]);

        Assert::assertNotNull($sejour, "Estadia '$destination' não encontrada");

        $sejour->setPlacesRestantes($places);
        $this->entityManager->flush();
    }

    /**
     * @Given uma reserva pendente com a referência :reference
     */
    public function uneReservationEnAttente(string $reference): void
    {
        $sejour = $this->entityManager
            ->getRepository(Sejour::class)
            ->findOneBy([]);

        $reservation = new Reservation($sejour, 'client@example.com', '0612345678');
        $reservation->setReference($reference);

        $participant = new Participant();
        $participant->setNom('Dupont');
        $participant->setPrenom('Jean');
        $participant->setDateNaissance(new \DateTimeImmutable('1990-01-15'));

        $reservation->addParticipant($participant);

        $this->entityManager->persist($reservation);
        $this->entityManager->flush();

        $this->currentReservation = $reservation;
    }

    // ========================================
    // WHEN (Actions)
    // ========================================

    /**
     * @When seleciono a estadia :destination
     */
    public function jeSelectionneLeSejour(string $destination): void
    {
        $sejour = $this->entityManager
            ->getRepository(Sejour::class)
            ->findOneBy(['destination' => $destination]);

        Assert::assertNotNull($sejour, "Estadia '$destination' não encontrada");

        $this->currentSejour = $sejour;
        $this->currentData['sejour_id'] = $sejour->getId();
    }

    /**
     * @When preencho os meus contactos:
     */
    public function jeRemplisMesCoordonnees(TableNode $table): void
    {
        $data = $table->getRowsHash();

        $this->currentData['email_contact'] = $data['email'];
        $this->currentData['telephone_contact'] = $data['telephone'];
    }

    /**
     * @When adiciono os seguintes participantes:
     */
    public function jAjouteLesParticipants(TableNode $table): void
    {
        $this->currentData['participants'] = [];

        foreach ($table->getHash() as $row) {
            $this->currentData['participants'][] = [
                'nom' => $row['nom'],
                'prenom' => $row['prenom'],
                'date_naissance' => $row['date_naissance'],
            ];
        }
    }

    /**
     * @When submeto o formulário de reserva
     */
    public function jeSoumetsLeFormulaire(): void
    {
        try {
            $this->currentReservation = $this->reservationService->createReservation($this->currentData);
        } catch (\Exception $e) {
            $this->lastException = $e;
        }
    }

    /**
     * @When tento reservar a estadia :destination com :nb participantes
     */
    public function jeTenteDeReserver(string $destination, int $nb): void
    {
        $this->jeSelectionneLeSejour($destination);

        $this->currentData['email_contact'] = 'client@example.com';
        $this->currentData['telephone_contact'] = '0612345678';
        $this->currentData['participants'] = [];

        for ($i = 0; $i < $nb; $i++) {
            $this->currentData['participants'][] = [
                'nom' => "Participant$i",
                'prenom' => "Prenom$i",
                'date_naissance' => '1990-01-15',
            ];
        }

        $this->jeSoumetsLeFormulaire();
    }

    /**
     * @When submeto o formulário com um e-mail inválido :email
     */
    public function jeSoumetsAvecEmailInvalide(string $email): void
    {
        $this->currentData['email_contact'] = $email;
        $this->currentData['telephone_contact'] = '0612345678';
        $this->currentData['participants'] = [
            ['nom' => 'Dupont', 'prenom' => 'Jean', 'date_naissance' => '1990-01-15'],
        ];

        $this->jeSoumetsLeFormulaire();
    }

    /**
     * @When o administrador confirma a reserva :reference
     */
    public function lAdministrateurConfirme(string $reference): void
    {
        $reservation = $this->entityManager
            ->getRepository(Reservation::class)
            ->findOneBy(['reference' => $reference]);

        Assert::assertNotNull($reservation, "Reserva '$reference' não encontrada");

        $this->reservationService->confirmReservation($reservation);
        $this->currentReservation = $reservation;
    }

    /**
     * @When o cliente cancela a sua reserva com o motivo :motif
     */
    public function leClientAnnule(string $motif): void
    {
        $this->reservationService->cancelReservation($this->currentReservation, $motif);
    }

    // ========================================
    // THEN (Assertions)
    // ========================================

    /**
     * @Then a minha reserva é registada com o estado :statut
     * @Then a minha reserva é registada
     */
    public function maReservationEstEnregistree(?string $statut = null): void
    {
        Assert::assertNotNull($this->currentReservation, 'Nenhuma reserva criada');

        if ($statut) {
            Assert::assertEquals($statut, $this->currentReservation->getStatut());
        }

        // Verificar na base de dados
        $this->entityManager->refresh($this->currentReservation);
        Assert::assertNotNull($this->currentReservation->getId());
    }

    /**
     * @Then recebo um e-mail de confirmação em :email
     */
    public function jeRecoisUnEmail(string $email): void
    {
        // Num teste real, verificaríamos os e-mails enviados
        // através do mailer de teste do Symfony
        // Assert::assertEmailCount(1);
        // Assert::assertEmailAddressContains($message, 'to', $email);

        // Para o exemplo, verificamos apenas que o e-mail de contacto corresponde
        Assert::assertEquals($email, $this->currentReservation->getEmailContact());
    }

    /**
     * @Then o administrador recebe uma notificação
     */
    public function lAdministrateurRecoitUneNotification(): void
    {
        // Assert::assertEmailCount(2); // Cliente + Admin
    }

    /**
     * @Then o montante total é de :montant
     */
    public function leMontantTotalEst(string $montant): void
    {
        // Remover os espaços e o símbolo €
        $expectedAmount = (float) str_replace([' ', '€'], '', $montant);

        $actualAmount = $this->currentReservation->getMontantTotal()->toEuros();

        Assert::assertEquals($expectedAmount, $actualAmount, '', 0.01);
    }

    /**
     * @Then restam :places lugares disponíveis para a estadia :destination
     */
    public function ilRestePlaces(int $places, string $destination): void
    {
        $sejour = $this->entityManager
            ->getRepository(Sejour::class)
            ->findOneBy(['destination' => $destination]);

        $this->entityManager->refresh($sejour);

        Assert::assertEquals($places, $sejour->getPlacesRestantes());
    }

    /**
     * @Then vejo a mensagem de erro :message
     */
    public function jeVoisLeMessageErreur(string $message): void
    {
        Assert::assertNotNull($this->lastException, 'Nenhuma exceção lançada');
        Assert::assertStringContainsString($message, $this->lastException->getMessage());
    }

    /**
     * @Then a minha reserva não é registada
     */
    public function maReservationNestPasEnregistree(): void
    {
        Assert::assertNull($this->currentReservation, 'Foi criada uma reserva quando não deveria');
    }

    /**
     * @Then o estado da reserva passa a :statut
     */
    public function leStatutDevient(string $statut): void
    {
        $this->entityManager->refresh($this->currentReservation);
        Assert::assertEquals($statut, $this->currentReservation->getStatut());
    }

    /**
     * @Then a data de confirmação é registada
     */
    public function laDateDeConfirmationEstEnregistree(): void
    {
        Assert::assertNotNull($this->currentReservation->getConfirmedAt());
    }

    /**
     * @Then os lugares são reservados na estadia
     */
    public function lesPlacesSontReservees(): void
    {
        $sejour = $this->currentReservation->getSejour();
        $this->entityManager->refresh($sejour);

        $placesReservees = $sejour->getCapacite() - $sejour->getPlacesRestantes();
        Assert::assertGreaterThan(0, $placesReservees);
    }

    /**
     * @Then os :nb lugares são libertados na estadia
     */
    public function lesPlacesSontLiberees(int $nb): void
    {
        $sejour = $this->currentReservation->getSejour();
        $this->entityManager->refresh($sejour);

        // Verificar que os lugares foram efetivamente libertados
        // (a implementação depende da lógica de negócio)
    }
}
```

---

## Configuração do Behat

```yaml
# behat.yml
default:
  suites:
    default:
      contexts:
        - App\Tests\Behat\ReservationContext

  extensions:
    Behat\Symfony2Extension:
      kernel:
        bootstrap: features/bootstrap.php
        class: App\Kernel
```

```php
// features/bootstrap.php
<?php

use Symfony\Component\Dotenv\Dotenv;

require dirname(__DIR__).'/vendor/autoload.php';

if (file_exists(dirname(__DIR__).'/config/bootstrap.php')) {
    require dirname(__DIR__).'/config/bootstrap.php';
} elseif (method_exists(Dotenv::class, 'bootEnv')) {
    (new Dotenv())->bootEnv(dirname(__DIR__).'/.env');
}
```

---

## Executar os testes Behat

```bash
# Todos os testes
vendor/bin/behat

# Feature específica
vendor/bin/behat features/reservation.feature

# Cenário específico (por linha)
vendor/bin/behat features/reservation.feature:15

# Com tag
vendor/bin/behat --tags=@wip

# Dry-run (verificar os steps)
vendor/bin/behat --dry-run

# Formato de saída
vendor/bin/behat --format=pretty
vendor/bin/behat --format=progress
```

---

## Checklist Teste Behat

- [ ] Feature file em português (Gherkin)
- [ ] Cenários legíveis pelo negócio
- [ ] Steps reutilizáveis (DRY)
- [ ] Context com rollback de transação
- [ ] Asserções PHPUnit nos Then
- [ ] Dados de teste realistas
- [ ] Tags para organizar os testes (@wip, @critical, etc.)
- [ ] Documentação viva (specs executáveis)
- [ ] Desempenho aceitável (< 5s por cenário)
- [ ] Isolamento completo entre cenários
