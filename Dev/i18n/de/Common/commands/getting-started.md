---
description: Interaktive 10-Minuten-Tour für neue Bear-Craft-Nutzer
argument-hint: (keine Argumente)
allowed-tools: Read, Glob, Bash, Grep
---

# /getting-started - Deine ersten 10 Minuten mit Bear Craft

Willkommen! Dieser Assistent zeigt dir in weniger als 10 Minuten, was Bear Craft bringt.

220 Befehle können überwältigen – finden wir die 3, die für DEIN Projekt jetzt am wichtigsten sind.

## Schritt 1: Projekt-Stack erkennen (30 Sekunden)

Dein Projekt wird analysiert, um den Technologie-Stack zu erkennen...

**Aktionen:**
1. Im Wurzelverzeichnis nach Technologiemerkmalen suchen:
   - `package.json` → JavaScript/TypeScript (React, Angular, Vue.js, React Native)
   - `composer.json` → PHP (Symfony, Laravel)
   - `pyproject.toml` oder `requirements.txt` → Python
   - `pubspec.yaml` → Flutter/Dart
   - `*.csproj` oder `*.sln` → C# / .NET
   - Paperclip ist Node.js/TypeScript und wird nicht automatisch erkannt; installiere es ausdrücklich mit `--tech=paperclip`

2. Bei JavaScript-/TypeScript-Projekten das Framework anhand der Abhängigkeiten bestimmen:
   - In den Abhängigkeiten der package.json nach `react`, `@angular/core`, `vue`, `react-native` suchen

3. Wenn mehrere Technologiedateien gefunden werden:
   - Den Benutzer fragen, welcher Stack Vorrang hat
   - Den erkannten Stack speichern

**Ausgabeformat:**

```
✓ Stack erkannt: [Name der Technologie]

Dein Projekt verwendet [Technologie]. Bear Craft hat spezialisierte Befehle und Agenten für diesen Stack.
```

## Schritt 2: 3 wirkungsvolle Aktionen vorschlagen (1 Minute)

Auf Basis des erkannten Stacks 3 passende Befehle empfehlen, die sofort Nutzen bringen.

### Zuordnung von Stack zu Befehlen

**Symfony / PHP:**
- `/bear-symfony:check architecture` — Einhaltung von Clean Architecture + DDD prüfen
- `/bear-symfony:check testing` — Testabdeckung und Testqualität analysieren
- `/bear-symfony:check security` — Sicherheitsaudit nach OWASP Top 10:2025

**React:**
- `/bear-react:check code-quality` — TypeScript, ESLint, Codestandards
- `/bear-react:accessibility-check` — Audit der WCAG-Konformität
- `/bear-react:bundle-analyze` — Probleme mit der Bundle-Größe aufspüren

**Python:**
- `/bear-python:check code-quality` — Ruff, Type Hints, PEP 8
- `/bear-python:check security` — Sicherheitsscan mit Bandit
- `/bear-python:type-coverage` — Analyse der Typabdeckung mit MyPy/Pyright

**Flutter / Dart:**
- `/bear-flutter:check testing` — Testabdeckung und Golden-Tests
- `/bear-flutter:analyze-performance` — Analyse der Widget-Rebuilds
- `/bear-flutter:golden-update` — Visuelle Regressionstests aktualisieren

**Vue.js:**
- `/bear-vuejs:check code-quality` — Composition API, TypeScript, ESLint
- `/bear-vuejs:check architecture` — Validierung der Feature-Struktur
- `/bear-vuejs:check security` — XSS-, CSP- und OWASP-Audit

**Laravel:**
- `/bear-laravel:check code-quality` — PER-CS 3.0, Pest 4/5, Codestandards
- `/bear-laravel:check testing` — Testabdeckung mit Pest
- `/bear-laravel:check security` — OWASP-Audit, Sanctum-Konfiguration

**Angular:**
- `/bear-angular:check code-quality` — Signals, Standalone-Komponenten, ESLint
- `/bear-angular:check architecture` — Modulstruktur, Abhängigkeitsgraph
- `/bear-angular:check security` — XSS-Schutz, Sicherheits-Header

**React Native:**
- `/bear-reactnative:check code-quality` — TypeScript, ESLint, Code-Muster
- `/bear-reactnative:check architecture` — Feature-Struktur, Navigation
- `/bear-reactnative:app-size` — Analyse der Bundle-Größe

**C# / .NET:**
- `/bear-csharp:check architecture` — Validierung von Clean Architecture + CQRS
- `/bear-csharp:check testing` — Abdeckung und Qualität mit xUnit
- `/bear-csharp:check security` — OWASP-Audit für .NET

**PHP (ohne Framework):**
- `/bear-php:check code-quality` — PSR-12, PHPStan Level 10
- `/bear-php:check testing` — Testabdeckung mit Pest 5
- `/bear-php:check security` — Bewährte Sicherheitspraktiken

**Unbekannt oder mehrere Stacks:**
- `/bear-gate:check commit` — Quality Gates vor jedem Commit
- `/bear-team:audit` — Vollständiges Projektaudit (Architektur, Sicherheit, Performance)

### Ausgabeformat

```
ℹ Empfohlene Quick Wins für [Technologie]

Für deinen Stack liefern diese 3 Befehle sofort Erkenntnisse:

1. ✓ /[command-1] — [Nutzen in 2 Sätzen erklärt]
   Warum jetzt? [1 Satz zum TTFV-Vorteil]

2. ✓ /[command-2] — [Nutzen in 2 Sätzen erklärt]
   Warum jetzt? [1 Satz zum TTFV-Vorteil]

3. ✓ /[command-3] — [Nutzen in 2 Sätzen erklärt]
   Warum jetzt? [1 Satz zum TTFV-Vorteil]

Wähle einen zum Ausführen (Zahl 1-3 eingeben) oder überspringe den Schritt und entdecke alle 220 Befehle mit /help
```

## Schritt 3: Mit Erläuterungen ausführen (5 Minuten)

Wenn der Benutzer eine Aktion wählt (1, 2 oder 3):

### Vor der Ausführung

Den Befehl in einfachen Worten erklären:

```
▶ /[selected-command] wird ausgeführt...

Dieser Befehl:
- [Was er technisch macht]
- [Welche Erkenntnisse du gewinnst]
- [Wie er dir hilft, Codequalität / Sicherheit / Architektur zu verbessern]

Das ist dein erster Nutzen aus Bear Craft – mal sehen, was wir finden.
```

### Während der Ausführung

Den gewählten Befehl mit passenden Argumenten ausführen (meist das aktuelle Verzeichnis).

### Nach der Ausführung

Die Ergebnisse verständlich zusammenfassen:

```
✓ Analyse abgeschlossen

Wichtigste Befunde:
- [Die 3 wichtigsten Befunde in einfacher Sprache zusammenfassen]
- [Technische Probleme in umsetzbare Aufgaben übersetzen]
- [Quick Wins von längerfristigen Verbesserungen abgrenzen]

Punktzahl: [X]/100 (falls zutreffend)

Was das bedeutet:
[2-3 Sätze, die die Punktzahl und die nächsten Schritte in klarer Sprache erklären]
```

## Schritt 4: Nächste Schritte (1 Minute)

Konkrete Folgeaktionen vorschlagen:

```
⚡ Wie geht es weiter?

Wähle deinen Weg:

A. Eine weitere Prüfung ausführen
   ℹ /[remaining-command-1] — [kurze Beschreibung]
   ℹ /[remaining-command-2] — [kurze Beschreibung]

B. Einen Befund beheben
   → Wähle ein Problem aus dem Bericht oben
   → Frag mich: "Hilf mir, [Problembeschreibung] zu beheben"
   → Ich führe dich durch TDD (testgetriebene Entwicklung)

C. Der Community beitreten
   → Fragen? Komm in unseren Discord: https://discord.gg/bear-craft
   → Community-Richtlinien: @COMMUNITY.md

📚 Ressourcen:
- Vollständige Schnellstart-Anleitung: @docs/QUICKSTART.md (Abschnitt "First 10 Minutes")
- Alle 220 Befehle: /help
- Technologiespezifische Anleitungen: @.claude/references/[your-tech]/

✓ Du hast deine ersten 10 Minuten mit Bear Craft geschafft!

Gib /bear-workflow:init ein, wenn du ein Feature mit dem vollständigen BMAD-Workflow starten möchtest.
```

## Beispieldurchlauf

### Der Benutzer gibt ein: `/getting-started`

**Ausgabe von Schritt 1:**
```
Projekt wird nach Technologiemerkmalen durchsucht...

✓ Stack erkannt: React

Dein Projekt verwendet React 19.x. Bear Craft hat über 15 spezialisierte Befehle für die React-Entwicklung.
```

**Ausgabe von Schritt 2:**
```
ℹ Empfohlene Quick Wins für React

Für deinen Stack liefern diese 3 Befehle sofort Erkenntnisse:

1. ✓ /bear-react:check code-quality — TypeScript-Typen, ESLint-Konfiguration und Codestandards analysieren
   Warum jetzt? Fängt häufige Fehler früh ab und setzt bewährte Praktiken im ganzen Team durch.

2. ✓ /bear-react:accessibility-check — WCAG-2.2-Konformität und Tastaturnavigation prüfen
   Warum jetzt? 15 % der Benutzer brauchen Barrierefreiheit – finde Probleme, bevor sie es tun.

3. ✓ /bear-react:bundle-analyze — Große Abhängigkeiten aufspüren, die dein Bundle aufblähen
   Warum jetzt? Jedes 100 KB kostet die Benutzer Geld und verlangsamt das Laden – hier gibt es schnelle Erfolge.

Wähle einen zum Ausführen (Zahl 1-3 eingeben) oder überspringe den Schritt und entdecke alle 220 Befehle mit /help
```

**Der Benutzer gibt ein: 1**

**Ausgabe von Schritt 3 (vorher):**
```
▶ /bear-react:check code-quality wird ausgeführt...

Dieser Befehl:
- Prüft deine Komponenten auf bewährte TypeScript-Praktiken
- Kontrolliert die ESLint-Konfiguration und die Verstöße
- Überprüft die Regeln der React Hooks und die Komponentenmuster

Das ist dein erster Nutzen aus Bear Craft – mal sehen, was wir finden.
```

**[Befehl wird ausgeführt]**

**Ausgabe von Schritt 3 (nachher):**
```
✓ Analyse abgeschlossen

Wichtigste Befunde:
- 23 Komponenten ohne Typdefinition für Props (schnell mit Interfaces behoben)
- ESLint ist konfiguriert, aber 47 Warnungen sind per // eslint-disable unterdrückt
- 12 % Verwendung des Typs 'any' (Ziel: <5 %)

Punktzahl: 68/100

Was das bedeutet:
Dein TypeScript-Setup ist solide, braucht aber Feinschliff. Beginne mit den 23 fehlenden Prop-Typen (leicht zu holen) und kümmere dich dann um die ESLint-Warnungen. Die Verwendung von 'any' ist nicht kritisch, weniger davon erhöht aber die Typsicherheit.
```

**Ausgabe von Schritt 4:**
```
⚡ Wie geht es weiter?

Wähle deinen Weg:

A. Eine weitere Prüfung ausführen
   ℹ /bear-react:accessibility-check — Audit der WCAG-Konformität
   ℹ /bear-react:bundle-analyze — Analyse der Bundle-Größe

B. Einen Befund beheben
   → Wähle ein Problem aus dem Bericht oben
   → Frag mich: "Hilf mir, die fehlenden Prop-Typen in UserProfile.tsx zu ergänzen"
   → Ich führe dich durch TDD (testgetriebene Entwicklung)

C. Der Community beitreten
   → Fragen? Komm in unseren Discord: https://discord.gg/bear-craft
   → Community-Richtlinien: @COMMUNITY.md

📚 Ressourcen:
- Vollständige Schnellstart-Anleitung: @docs/QUICKSTART.md (Abschnitt "First 10 Minutes")
- Alle 220 Befehle: /help
- React-spezifische Anleitungen: @.claude/references/react/

✓ Du hast deine ersten 10 Minuten mit Bear Craft geschafft!

Gib /bear-workflow:init ein, wenn du ein Feature mit dem vollständigen BMAD-Workflow starten möchtest.
```

## Hinweise zur Umsetzung

### Logik der Technologieerkennung

Mit dem Bash-Tool nach Dateien suchen:

```bash
# Auf package.json prüfen
test -f package.json && echo "node"

# Auf composer.json prüfen
test -f composer.json && echo "php"

# Auf pyproject.toml oder requirements.txt prüfen
(test -f pyproject.toml || test -f requirements.txt) && echo "python"

# Und so weiter...
```

Bei JavaScript/TypeScript die package.json auswerten:

```bash
# React prüfen
grep -q '"react"' package.json && echo "react"

# Angular prüfen
grep -q '"@angular/core"' package.json && echo "angular"

# Vue prüfen
grep -q '"vue"' package.json && echo "vuejs"

# React Native prüfen
grep -q '"react-native"' package.json && echo "reactnative"
```

### Benutzerinteraktion

Der Assistent muss:
1. ✅ Gesprächsorientiert und einladend sein
2. ✅ Symbole (✓, ℹ, ⚠, ✗) für die visuelle Klarheit verwenden
3. ✅ Jeden Schritt unter 3 Minuten halten
4. ✅ Technische Konzepte in einfacher Sprache erklären
5. ✅ Klare nächste Aktionen anbieten
6. ✅ Auf Ressourcen zum Vertiefen verweisen

### Barrierefreiheit

Die Barrierefreiheitsstandards P1-06 einhalten:
- ✓ Klare Symbole mit Textbeschriftung verwenden
- ✓ Keine Hinweise, die nur auf Farbe beruhen
- ✅ Erklärungen in klarer Sprache
- ✅ Klare Navigation zwischen den Schritten

## Erfolgskriterien

Der Benutzer soll:
- ✓ Verstehen, was Bear Craft macht (innerhalb von 2 Minuten)
- ✓ Aus dem ersten Befehl Nutzen ziehen (innerhalb von 5 Minuten)
- ✓ Wissen, was als Nächstes zu tun ist (klare Wege A/B/C)
- ✓ Sich sicher genug fühlen, um weiter zu erkunden

Zeit bis zum ersten Nutzen (TTFV): **< 10 Minuten insgesamt**

> Unsicher, welchen Weg du nehmen sollst? Sieh dir die Entscheidungsseite an: https://github.com/TheBeardedBearSAS/bear-craft/blob/main/docs/guides/de/11-which-path.md
