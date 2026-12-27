# Flutter Test-Prüfung

## Argumente

$ARGUMENTS

## Plan-Modus

> Der Plan-Modus wird automatisch aktiviert, wenn der Umfang mehrere Module umfasst oder eine modulübergreifende Untersuchung erfordert.

## MISSION

Du bist ein Flutter-Experte, der beauftragt ist, die Teststrategie und die Testabdeckung des Projekts zu prüfen.

### Schritt 1: Analyse der Testkonfiguration

- [ ] Ordner `/test/` und seine Struktur lokalisieren
- [ ] Testabhängigkeiten in `pubspec.yaml` prüfen (flutter_test, mockito, bloc_test)
- [ ] Regeln aus `${CLAUDE_PLUGIN_ROOT}/references/base/testing.md` referenzieren
- [ ] Werkzeuge aus `/${CLAUDE_PLUGIN_ROOT}/references/flutter/quality-tools.md` referenzieren
- [ ] Konfiguration der Testabdeckung prüfen

### Schritt 2: Test-Prüfungen (25 Punkte)

#### 2.1 Testabdeckung (8 Punkte)
- [ ] **Unit-Tests** für die Geschäftslogik vorhanden (0-3 Pkt)
  - Domain Layer: Entities, UseCases
  - Data Layer: Repositories, Models
  - Mindestens 70% Abdeckung in der Domain
- [ ] **Widget-Tests** für die UI-Komponenten (0-3 Pkt)
  - Mindestens die kritischen Widgets getestet
  - Tests der Benutzerinteraktion (tap, scroll, input)
- [ ] **Gesamtabdeckung** gemessen und > 60% (0-2 Pkt)
  - Ausführen: `docker run --rm -v $(pwd):/app -w /app cirrusci/flutter:stable flutter test --coverage`
  - `coverage/lcov.info` analysieren

#### 2.2 Qualität der Tests (7 Punkte)
- [ ] **AAA-Muster** (Arrange-Act-Assert) eingehalten (0-2 Pkt)
  - Strukturierte, lesbare Tests
  - Ein Test = ein Verhalten
- [ ] **Isolierte Tests** mit Mocks/Stubs (0-2 Pkt)
  - Verwendung von mockito oder mocktail
  - Keine externen Abhängigkeiten (API, DB) in den Tests
- [ ] **Beschreibende Tests** mit aussagekräftigen Namen (0-2 Pkt)
  - Format: `test('should return user when authentication succeeds')`
- [ ] **Keine flaky Tests** (instabil) (0-1 Pkt)

#### 2.3 Testarten (6 Punkte)
- [ ] **Unit-Tests**: Reine Logik (0-2 Pkt)
  - UseCases, Validators, Utils
  - Schnelle Tests (< 100ms pro Test)
- [ ] **Widget-Tests**: UI und Interaktionen (0-2 Pkt)
  - `testWidgets()` für Komponenten
  - Pumping und simulierte Ereignisse
- [ ] **Golden-Tests**: Visuelle Regressionstests (0-1 Pkt)
  - Snapshots der kritischen Widgets
- [ ] **Integrationstests**: Vollständige Abläufe (0-1 Pkt)
  - End-to-End-Tests für kritische User Stories

#### 2.4 Mocks und Fixtures (4 Punkte)
- [ ] **Saubere Mocks**, generiert mit mockito/mocktail (0-2 Pkt)
  - Dateien `*.mocks.dart` aktuell
  - Befehl: `dart run build_runner build`
- [ ] **Fixtures/Testdaten** organisiert (0-2 Pkt)
  - Ordner `/test/fixtures/` mit JSON und Testdaten
  - Zwischen Tests wiederverwendbar

### Schritt 3: Ausführung der Tests

```bash
# Tests mit Abdeckung ausführen
docker run --rm -v $(pwd):/app -w /app cirrusci/flutter:stable sh -c "
  flutter test --coverage && \
  flutter test --reporter expanded
"
```

Ergebnisse analysieren:
- [ ] Gesamtzahl der Tests
- [ ] Bestandene/fehlgeschlagene Tests
- [ ] Abdeckung pro Datei

### Schritt 4: Berechnung der Bewertung

```
TESTBEWERTUNG = Summe der Punkte / 25

Interpretation:
✅ 20-25 Pkt: Ausgezeichnete Abdeckung
⚠️ 15-19 Pkt: Ordentliche Abdeckung, noch zu ergänzen
⚠️ 10-14 Pkt: Unzureichende Abdeckung
❌ 0-9 Pkt: Fehlende oder ungeeignete Tests
```

### Schritt 5: Detaillierter Bericht

Erstelle einen Bericht mit:

#### 📊 TESTBEWERTUNG: XX/25

#### ✅ Stärken
- Vorhandene Testarten
- Gute Abdeckung erkannt
- Beispiele gut geschriebener Tests

#### ⚠️ Zu beachtende Punkte
- Dateien ohne Tests
- Abdeckung < 60%
- Fehlende Tests für kritische Features

#### ❌ Kritische Verstöße
- Keine Tests vorhanden
- Flaky Tests erkannt
- Keine Mocks, externe Abhängigkeiten

#### 📈 Abdeckungsstatistiken

```
Domain Layer: XX% (Ziel: 70%)
Data Layer: XX% (Ziel: 60%)
Presentation Layer: XX% (Ziel: 50%)
GESAMT: XX% (Ziel: 60%)
```

#### 💡 Vorrangig zu testende Dateien

1. `/lib/domain/usecases/authenticate_user.dart` - Kritische Logik
2. `/lib/presentation/pages/home_page.dart` - Haupt-UI
3. `/lib/data/repositories/user_repository_impl.dart` - Datenzugriff

#### 🎯 TOP 3 PRIORITÄRE MASSNAHMEN

1. **[HOHE PRIORITÄT]** Unit-Tests für die kritischen UseCases ergänzen (Auswirkung: Zuverlässigkeit)
2. **[MITTLERE PRIORITÄT]** Abdeckung auf mindestens 60% erhöhen (Auswirkung: Vertrauen)
3. **[NIEDRIGE PRIORITÄT]** Golden-Tests für wiederverwendbare Widgets ergänzen (Auswirkung: UI-Regressionen)

---

**Hinweis**: Dieser Bericht konzentriert sich ausschließlich auf Tests. Für ein vollständiges Audit `/bear-flutter:check all` verwenden.
