# Analyse vor der Implementierung

> **Vor jeder Implementierung verpflichtend** - Referenz: `.claude/references/symfony/coding-standards.md`

## Ziel

**Welches Feature soll implementiert werden?**

[Das fachliche und technische Ziel klar beschreiben]

**Geschäftlicher Nutzen:**
- [Wie verbessert dies die Nutzererfahrung oder das Geschäft?]

**Akzeptanzkriterien:**
- [ ] Kriterium 1
- [ ] Kriterium 2
- [ ] Kriterium 3

---

## Betroffene Dateien

### Neu anzulegende Dateien

```
src/
├── Entity/
│   └── [EntityName].php
├── Repository/
│   └── [EntityName]Repository.php
├── Service/
│   └── [ServiceName].php
└── Controller/
    └── [ControllerName].php

tests/
├── Unit/
│   └── [TestName].php
└── Integration/
    └── [IntegrationTestName].php
```

### Zu ändernde bestehende Dateien

- `src/Entity/Reservation.php` - [Grund der Änderung]
- `src/Controller/Admin/DashboardController.php` - [Grund der Änderung]
- `config/services.yaml` - [Zu ergänzende Konfiguration]

---

## Auswirkungen

### Breaking Changes

**Gibt es Breaking Changes?** ☐ JA ☑ NEIN

Falls JA:
- [ ] Auswirkung auf die öffentliche API
- [ ] Auswirkung auf bestehende Formulare
- [ ] Auswirkung auf CLI-Befehle
- [ ] Datenmigration erforderlich

**Migrationsplan:**
```
[Bei Bedarf die Migrationsstrategie beschreiben]
```

### Datenbankmigration

**Ist eine Migration erforderlich?** ☐ JA ☑ NEIN

Falls JA:
```php
// Version20YYMMDDHHMMSS.php
public function up(Schema $schema): void
{
    // SQL DDL
    $this->addSql('ALTER TABLE reservation ADD COLUMN ...');
}

public function down(Schema $schema): void
{
    // Rollback
    $this->addSql('ALTER TABLE reservation DROP COLUMN ...');
}
```

**Testdaten:**
```bash
make fixtures-load
```

### Performance

**Auswirkung auf die Performance?** ☐ JA ☑ NEIN

Falls JA:
- [ ] Mögliche N+1-Abfragen → Mit dem Symfony Profiler prüfen
- [ ] Fehlende Indizes → `CREATE INDEX idx_xxx ON table(column)`
- [ ] Cache nötig → Redis/Symfony Cache
- [ ] Paginierung erforderlich → Pagerfanta

**Benchmark:**
```bash
# Vorher
ab -n 1000 -c 10 https://acme.localhost/api/endpoint

# Nachher
ab -n 1000 -c 10 https://acme.localhost/api/endpoint
```

### DSGVO / Personenbezogene Daten

**Werden personenbezogene Daten verarbeitet?** ☐ JA ☑ NEIN

Referenz: `.claude/references/symfony/security.md`

Falls JA:
- [ ] Erhobene Daten: [Nachname, Vorname, E-Mail, Telefon usw.]
- [ ] Ausdrückliche Einwilligung eingeholt
- [ ] Aufbewahrungsfrist festgelegt: [X Monate/Jahre]
- [ ] Recht auf Löschung umgesetzt
- [ ] Verschlüsselung in der Datenbank: `doctrine-encrypt-bundle`
- [ ] Anonymisierung in den Logs

**Beispiel:**
```php
use Doctrine\ORM\Mapping as ORM;
use DoctrineEncryptBundle\Configuration\Encrypted;

class Participant
{
    #[ORM\Column(type: 'string')]
    #[Encrypted]
    private string $nom; // In der Datenbank verschlüsselt
}
```

---

## Risiken und Gegenmaßnahmen

| Risiko | Wahrscheinlichkeit | Auswirkung | Gegenmaßnahme |
|--------|-------------|--------|------------|
| Datenverlust bei der Migration | Gering | Kritisch | Datenbank-Backup vor der Migration + umkehrbare Migration |
| Schlechtere Performance | Mittel | Mittel | Datenbankindizes + Redis-Cache + Lasttests |
| Funktionale Regression | Mittel | Hoch | Umfassende automatisierte Tests (>80 % Abdeckung) |
| Verstoß gegen die DSGVO | Gering | Kritisch | Sicherheitsreview + Verschlüsselung + Audit-Logs |

---

## TDD-Vorgehen

Referenz: `.claude/references/symfony/architecture.md` und `.claude/references/symfony/testing.md`

### 1. VOR der Implementierung zu schreibende Tests

#### Unit-Tests (PHPUnit)

```php
// tests/Unit/Service/ReservationServiceTest.php
class ReservationServiceTest extends TestCase
{
    #[Test]
    public function it_creates_reservation_with_valid_data(): void
    {
        // ARRANGE
        $repository = $this->createMock(ReservationRepository::class);
        $service = new ReservationService($repository);

        // ACT
        $reservation = $service->create([...]);

        // ASSERT
        $this->assertInstanceOf(Reservation::class, $reservation);
    }

    #[Test]
    public function it_throws_exception_when_sejour_full(): void
    {
        // ARRANGE
        // ACT
        // ASSERT
        $this->expectException(SejourCompletException::class);
    }
}
```

#### Integrationstests (Symfony Kernel)

```php
// tests/Integration/Controller/ReservationControllerTest.php
class ReservationControllerTest extends WebTestCase
{
    #[Test]
    public function it_submits_reservation_form_successfully(): void
    {
        // ARRANGE
        $client = static::createClient();

        // ACT
        $crawler = $client->request('POST', '/reservation/create', [...]);

        // ASSERT
        $this->assertResponseIsSuccessful();
        $this->assertEmailCount(2); // Client + Admin
    }
}
```

#### BDD-Tests (Behat)

```gherkin
# features/reservation.feature
Feature: Buchung anlegen
  Als Kunde
  möchte ich eine Reise buchen
  damit ich in den Urlaub fahren kann

  Scenario: Buchung mit 2 Teilnehmern
    Given eine Reise "Guadeloupe" mit 10 freien Plätzen
    When ich eine Buchung für 2 Teilnehmer anlege
    Then ist die Buchung bestätigt
    And es sind noch 8 Plätze frei
    And ich erhalte eine Bestätigungs-E-Mail
```

### 2. TDD-Zyklus

```
🔴 RED   → Den fehlschlagenden Test schreiben
🟢 GREEN → Das Minimum implementieren, damit der Test besteht
🔵 REFACTOR → Den Code verbessern (SOLID, Clean Code)
```

**Befehle:**
```bash
# RED: Der Test schlägt fehl
make test-unit

# GREEN: minimale Implementierung
vim src/Service/ReservationService.php

# Prüfen, dass er besteht
make test-unit

# REFACTOR: Code verbessern
make quality  # PHPStan + CS-Fixer

# Prüfen, dass er weiterhin besteht
make test
```

### 3. Erwartete Abdeckung

**Ziel:** mindestens 80 % (Referenz: `.claude/references/symfony/testing.md`)

```bash
make test-coverage
# build/coverage/index.html öffnen
```

---

## Checkliste zur Freigabe

Vor Beginn der Implementierung:

- [ ] Analyse abgeschlossen und geprüft
- [ ] Auswirkungen ermittelt und Gegenmaßnahmen festgelegt
- [ ] TDD-Tests geschrieben (RED)
- [ ] Vorgehen vom Team bestätigt
- [ ] Datenbankmigration vorbereitet (falls nötig)
- [ ] DSGVO-Konformität geprüft (bei personenbezogenen Daten)

**Datum der Analyse:** [JJJJ-MM-TT]
**Analyse durch:** [Name]
**Review durch:** [Namen]

---

## Konkretes Beispiel Acme Travel

### Ziel
Kostenpflichtige Optionen bei Buchungen verwalten (Reiserücktrittsversicherung, Einzelzimmerzuschlag usw.)

### Betroffene Dateien
- `src/Entity/Reservation.php` - OneToMany-Beziehung zu OptionReservation
- `src/Entity/OptionReservation.php` - Neue Entität
- `src/Form/ReservationFormType.php` - CollectionType für die Optionen ergänzt

### Datenbankmigration
```sql
CREATE TABLE option_reservation (
    id INT AUTO_INCREMENT PRIMARY KEY,
    reservation_id INT NOT NULL,
    libelle VARCHAR(255) NOT NULL,
    prix_ttc DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (reservation_id) REFERENCES reservation(id)
);
```

### TDD-Tests
```php
#[Test]
public function it_calculates_total_with_options(): void
{
    // ARRANGE
    $reservation = new Reservation();
    $reservation->setPrixBase(1000);
    $reservation->addOption(new OptionReservation('Assurance', 50));

    // ACT
    $total = $reservation->getMontantTotal();

    // ASSERT
    $this->assertEquals(1050, $total);
}
```

### Risiken
- Performance: N+1-Abfragen → `$qb->leftJoin('r.options', 'o')`
- DSGVO: Nicht betroffen (keine personenbezogenen Daten)
