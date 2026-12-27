# Vollständiges Flutter-Konformitäts-Audit

## Argumente

$ARGUMENTS (optional: Pfad des zu analysierenden Projekts)

## Plan-Modus

> Der Plan-Modus wird automatisch aktiviert, wenn der Umfang mehrere Module umfasst oder eine modulübergreifende Untersuchung erfordert.

## AUFTRAG

Ein vollständiges Konformitäts-Audit des Flutter-Projekts durchführen, indem die 4 Hauptprüfungen orchestriert werden: Architektur, Codequalität, Tests und Sicherheit. Einen konsolidierten Bericht mit einer Gesamtbewertung von 100 Punkten erstellen.

### Schritt 1: Vorbereitung des Audits

Die Audit-Umgebung vorbereiten:
- [ ] Pfad des zu prüfenden Projekts bestimmen
- [ ] Vorhandensein der Konfigurationsdateien prüfen (pubspec.yaml, analysis_options.yaml)
- [ ] Hauptverzeichnisse auflisten (lib/, test/, android/, ios/ usw.)
- [ ] Projektstruktur und Flutter-Version bestimmen

**Hinweis**: Wenn $ARGUMENTS angegeben ist, als Projektpfad verwenden, sonst das aktuelle Verzeichnis.

### Schritt 2: Architektur-Audit (25 Punkte)

Die vollständige Architekturprüfung ausführen:

**Befehl**: Den Slash-Befehl `/bear-flutter:check architecture` verwenden oder die Schritte in `${CLAUDE_PLUGIN_ROOT}/references/flutter/checks/architecture.md` manuell befolgen

**Bewertete Kriterien**:
- Schichtenaufbau nach Clean Architecture (6 Pkt.)
- Trennung Domain/Data/Presentation (6 Pkt.)
- Dependency Injection (get_it, injectable, riverpod) (4 Pkt.)
- Feature-basierte modulare Struktur (4 Pkt.)
- SOLID-Prinzipien in der Architektur (3 Pkt.)
- Core/Shared-Hilfsfunktionen (2 Pkt.)

**Referenz**: `${CLAUDE_PLUGIN_ROOT}/references/flutter/checks/architecture.md`

### Schritt 3: Codequalitäts-Audit (25 Punkte)

Die Codequalitätsprüfung ausführen:

**Befehl**: Den Slash-Befehl `/bear-flutter:check code-quality` verwenden oder die Schritte in `${CLAUDE_PLUGIN_ROOT}/references/flutter/checks/code-quality.md` manuell befolgen

**Bewertete Kriterien**:
- Effective-Dart-Konventionen (5 Pkt.)
- Flutter analyze (keine Warnungen) (5 Pkt.)
- Strenge von Linting und analysis_options (4 Pkt.)
- KISS/DRY/YAGNI-Prinzipien (4 Pkt.)
- Dokumentation mit ///-Kommentaren (4 Pkt.)
- Fehlerbehandlung (3 Pkt.)

**Referenz**: `${CLAUDE_PLUGIN_ROOT}/references/flutter/checks/code-quality.md`

### Schritt 4: Test-Audit (25 Punkte)

Die Testprüfung ausführen:

**Befehl**: Den Slash-Befehl `/bear-flutter:check testing` verwenden oder die Schritte in `${CLAUDE_PLUGIN_ROOT}/references/flutter/checks/testing.md` manuell befolgen

**Bewertete Kriterien**:
- Codeabdeckung (7 Pkt.)
- Unit-Tests für Domain und Data (6 Pkt.)
- Widget-Tests für die UI (4 Pkt.)
- Integrationstests (3 Pkt.)
- Testqualität und AAA-Muster (3 Pkt.)
- Mocks (mockito/mocktail) und Fixtures (2 Pkt.)

**Referenz**: `${CLAUDE_PLUGIN_ROOT}/references/flutter/checks/testing.md`

### Schritt 5: Sicherheits-Audit (25 Punkte)

Die Sicherheitsprüfung ausführen:

**Befehl**: Den Slash-Befehl `/bear-flutter:check security` verwenden oder die Schritte in `${CLAUDE_PLUGIN_ROOT}/references/flutter/checks/security.md` manuell befolgen

**Bewertete Kriterien**:
- Secrets und fest codierte Zugangsdaten (6 Pkt.)
- Netzwerksicherheit (HTTPS, SSL/TLS) (5 Pkt.)
- Speicherung sensibler Daten (flutter_secure_storage) (4 Pkt.)
- Schwachstellen in Abhängigkeiten (4 Pkt.)
- Plattformberechtigungen (Android/iOS) (3 Pkt.)
- Eingabevalidierung (2 Pkt.)
- Obfuskierung im Release (1 Pkt.)

**Referenz**: `${CLAUDE_PLUGIN_ROOT}/references/flutter/checks/security.md`

### Schritt 6: Konsolidierung und Gesamtbewertung

Die Gesamtpunktzahl berechnen und den konsolidierten Bericht erstellen:
- [ ] Die 4 Punktzahlen addieren (maximal 100 Punkte)
- [ ] Kritische Kategorien (<50 %) identifizieren
- [ ] Alle kritischen übergreifenden Probleme auflisten
- [ ] Maßnahmen nach Wirkung und Aufwand priorisieren
- [ ] Den konsolidierten Abschlussbericht erstellen

**Bewertungsskala**:
- 90-100: Hervorragend - Referenzprojekt
- 75-89: Sehr gut - einige kleinere Verbesserungen
- 60-74: Akzeptabel - Verbesserungen erforderlich
- 40-59: Unzureichend - umfangreiches Refactoring erforderlich
- 0-39: Kritisch - vollständige Überarbeitung nötig

### Schritt 7: Empfehlungen und Aktionsplan

Die abschließenden Empfehlungen erstellen:
- [ ] Die 3 wichtigsten Maßnahmen über alle Kategorien bestimmen
- [ ] Aufwand (Niedrig/Mittel/Hoch) je Maßnahme schätzen
- [ ] Wirkung (Niedrig/Mittel/Hoch) je Maßnahme schätzen
- [ ] Eine Umsetzungsreihenfolge vorschlagen
- [ ] Quick Wins vorschlagen (hohes Verhältnis von Wirkung zu Aufwand)

## AUSGABEFORMAT

```
FLUTTER-KONFORMITÄTS-AUDIT - VOLLSTÄNDIGER BERICHT
=============================================

GESAMTBEWERTUNG: XX/100

KONFORMITÄTSSTUFE: [Hervorragend/Sehr gut/Akzeptabel/Unzureichend/Kritisch]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

PUNKTZAHLEN JE KATEGORIE:

ARCHITEKTUR        : XX/25  [██████████░░░░░░░░░░] XX%
CODEQUALITÄT       : XX/25  [██████████░░░░░░░░░░] XX%
TESTS              : XX/25  [██████████░░░░░░░░░░] XX%
SICHERHEIT         : XX/25  [██████████░░░░░░░░░░] XX%

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

GESAMTSTÄRKEN:
1. [In mehreren Kategorien festgestellte Stärke]
2. [Weitere wesentliche Stärke]
3. [Dritte Stärke]

GESAMTVERBESSERUNGEN:
1. [Kleinere übergreifende Verbesserung]
2. [Weitere empfohlene Verbesserung]
3. [Dritte Verbesserung]

KRITISCHE PROBLEME:
1. [Kritisches Problem Nr. 1 - betroffene Kategorie]
2. [Kritisches Problem Nr. 2 - betroffene Kategorie]
3. [Kritisches Problem Nr. 3 - betroffene Kategorie]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

DETAILS JE KATEGORIE:

┌─────────────────────────────────────────────┐
│ ARCHITEKTUR (XX/25)                         │
└─────────────────────────────────────────────┘

Teilpunktzahlen:
  • Clean-Architecture-Schichten : XX/6
  • Schichtentrennung            : XX/6
  • Dependency Injection         : XX/4
  • Feature-basierte Module      : XX/4
  • SOLID-Prinzipien             : XX/3
  • Core/Shared-Hilfsfunktionen  : XX/2

Stärken:
- [Stärken der Architektur]

Probleme:
- [Probleme der Architektur]

[Entsprechende Abschnitte für Codequalität, Tests und Sicherheit...]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

TOP 3 PRIORITÄRE MASSNAHMEN (ALLE KATEGORIEN):

1. KRITISCH - [Maßnahme Nr. 1]
   Kategorie : [Architektur/Qualität/Tests/Sicherheit]
   Wirkung   : [Hoch/Mittel/Niedrig]
   Aufwand   : [Hoch/Mittel/Niedrig]
   Priorität : SOFORT

   Ausführliche Beschreibung:
   [Erklärung des Problems und Lösungsvorschlag]

   Betroffene Dateien:
   - [Datei:Zeile]

   Korrekturbeispiel:
   [Code oder Korrekturbefehl]

2. WICHTIG - [Maßnahme Nr. 2]
   [Gleiches Format...]

3. EMPFOHLEN - [Maßnahme Nr. 3]
   [Gleiches Format...]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

QUICK WINS (hohe Wirkung / geringer Aufwand):

- [Quick Win Nr. 1] - Kategorie: [X] - Wirkung: [X] - Aufwand: [X]
- [Quick Win Nr. 2] - Kategorie: [X] - Wirkung: [X] - Aufwand: [X]
- [Quick Win Nr. 3] - Kategorie: [X] - Wirkung: [X] - Aufwand: [X]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

EMPFOHLENER AKTIONSPLAN:

WOCHE 1 (sofort):
- [ ] [Kritische Maßnahme Nr. 1]
- [ ] [Vorrangiger Quick Win]

WOCHEN 2-4 (kurzfristig):
- [ ] [Wichtige Maßnahme Nr. 2]
- [ ] [Weitere Quick Wins]

MONATE 2-3 (mittelfristig):
- [ ] [Empfohlene Maßnahme Nr. 3]
- [ ] [Schrittweise Verbesserungen]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

MANAGEMENT-ZUSAMMENFASSUNG:

[Zusammenfassender Absatz zum Gesamtzustand des Projekts, zu den größten
Stärken und Schwächen und zum empfohlenen Weg, die Konformität zu
verbessern. Angeben, ob das Projekt produktionsreif ist,
Korrekturen benötigt oder ein Refactoring braucht.]

Gesamtempfehlung: [Produktionsreif / Kleinere Korrekturen /
Umfangreiches Refactoring / Überarbeitung nötig]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## WICHTIGE HINWEISE

- Dieser Befehl orchestriert die 4 spezialisierten Audits
- Docker für alle Analysewerkzeuge verwenden
- Zu jedem Problem konkrete Beispiele mit Datei:Zeile angeben
- Maßnahmen nach der Wirkung/Aufwand-Matrix priorisieren
- Sicherheitsprobleme haben IMMER höchste Priorität
- Automatisierbare Korrekturen vorschlagen (Skripte, Pre-commit-Hooks)
- Der Bericht muss umsetzbar sein, nicht nur beschreibend
- Die Empfehlungen an den fachlichen Kontext des Projekts anpassen
