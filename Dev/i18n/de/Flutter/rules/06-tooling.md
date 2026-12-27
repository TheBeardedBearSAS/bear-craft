# Flutter-Tooling - Werkzeuge und Befehle

## Flutter CLI

### Wichtige Befehle

```bash
# Neues Projekt erstellen
flutter create my_app
flutter create --org com.company my_app

# App starten
flutter run
flutter run -d chrome        # Web
flutter run -d emulator-5554 # Android-Emulator
flutter run --release        # Release-Modus

# Build
flutter build apk           # Android APK
flutter build appbundle     # Android App Bundle
flutter build ios           # iOS
flutter build web           # Web

# Tests
flutter test
flutter test --coverage
flutter test test/unit/specific_test.dart

# Analyse und Formatierung
flutter analyze
dart format lib/ test/
dart fix --dry-run          # Mögliche Korrekturen anzeigen
dart fix --apply            # Korrekturen anwenden

# Cleaning
flutter clean
flutter pub cache clean
```

### Pub-Befehle

```bash
# Verwaltung der Abhängigkeiten
flutter pub get              # Abhängigkeiten herunterladen
flutter pub upgrade          # Update
flutter pub outdated         # Veraltete Pakete anzeigen
flutter pub deps             # Abhängigkeitsbaum

# Codegenerierung
dart run build_runner build --delete-conflicting-outputs
dart run build_runner watch  # Watch-Modus
```

---

## Docker für Flutter

### Dockerfile

```dockerfile
# Dockerfile.flutter
# Kein offizielles Flutter-Docker-Image: offizielles SDK auf Debian installiert
# (ghcr.io/cirruslabs/flutter wird seit Mai 2026 nicht mehr aktualisiert)
FROM debian:trixie-slim

ARG FLUTTER_VERSION=3.50.4
ENV PATH="/opt/flutter/bin:$PATH" HOME=/tmp PUB_CACHE=/var/pub-cache

RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl git unzip xz-utils \
 && rm -r /var/lib/apt/lists/*

# Für alle beschreibbar: Befehle laufen mit der UID des Hosts
RUN curl -fsSL "https://storage.googleapis.com/flutter_infra_release/releases/stable/linux/flutter_linux_${FLUTTER_VERSION}-stable.tar.xz" \
      | tar -xJ -C /opt \
 && git config --system --add safe.directory /opt/flutter \
 && HOME=/root flutter precache --web --linux \
 && mkdir -p "$PUB_CACHE" \
 && chmod -R a+rwX /opt/flutter "$PUB_CACHE"

WORKDIR /app
```

```dockerfile
# Dockerfile.android — Community-Image mit Android SDK (inoffiziell)
FROM ghcr.io/gmeligio/flutter-android:3.50.4 AS build
WORKDIR /home/flutter/app
COPY --chown=flutter:flutter . .
RUN flutter pub get \
 && dart run build_runner build \
 && flutter build apk --release \
 && flutter build appbundle --release

FROM scratch
COPY --from=build /home/flutter/app/build/app/outputs/ /
```

### docker-compose.yml

```yaml
services:
  flutter:
    build:
      context: .
      dockerfile: Dockerfile.flutter
    user: "${UID:-1000}:${GID:-1000}"
    volumes:
      - .:/app
      - flutter-pub-cache:/var/pub-cache
    working_dir: /app
    command: flutter test

volumes:
  flutter-pub-cache:
```

---

## Makefile

```makefile
.PHONY: help setup run build test clean analyze format fix generate docker-run docker-test

# Configuration
IMAGE := flutter-dev:3.50.4
DOCKER_RUN := docker run --rm --user $(shell id -u):$(shell id -g) -v $(PWD):/app -v flutter-pub-cache:/var/pub-cache
FLUTTER := $(DOCKER_RUN) $(IMAGE) flutter
DART := $(DOCKER_RUN) $(IMAGE) dart

help: ## Show help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

setup: docker-build ## Install dependencies
	$(FLUTTER) pub get

run: ## Run application
	$(DOCKER_RUN) -p 8080:8080 $(IMAGE) flutter run -d web-server --web-hostname 0.0.0.0 --web-port 8080

build-apk: ## Android-APK bauen (über Dockerfile.android)
	docker build -f Dockerfile.android --output build/android .

build-appbundle: build-apk ## App Bundle bauen (über Dockerfile.android)

# iOS: in Docker nicht möglich, `flutter build ios --release` unter macOS ausführen

build-web: ## Build Web
	$(FLUTTER) build web --release

test: ## Alle Tests ausführen
	$(FLUTTER) test

test-unit: ## Unit tests only
	$(FLUTTER) test test/unit/

test-widget: ## Widget tests only
	$(FLUTTER) test test/widget/

test-integration: ## Integration tests
	$(FLUTTER) test integration_test/

test-coverage: ## Tests with coverage
	$(FLUTTER) test --coverage
	@echo "Coverage report: coverage/lcov.info"

analyze: ## Analyze code
	$(FLUTTER) analyze

format: ## Format code
	$(DART) format lib/ test/

format-check: ## Check formatting
	$(DART) format --output=none --set-exit-if-changed lib/ test/

fix: ## Apply automatic fixes
	$(DART) fix --apply

generate: ## Generate code (freezed, json_serializable, etc.)
	$(DART) run build_runner build --delete-conflicting-outputs

generate-watch: ## Generate code in watch mode
	$(DART) run build_runner watch --delete-conflicting-outputs

clean: ## Clean project
	$(FLUTTER) clean
	rm -rf build/
	rm -rf .dart_tool/

clean-all: clean ## Complete clean
	rm -rf .flutter-plugins
	rm -rf .flutter-plugins-dependencies
	rm -rf pubspec.lock

upgrade: ## Update dependencies
	$(FLUTTER) pub upgrade

outdated: ## Check outdated dependencies
	$(FLUTTER) pub outdated

docker-build: ## Build Docker image
	docker build -t $(IMAGE) -f Dockerfile.flutter .

docker-run: run ## In Docker ausführen

docker-test: test ## Tests in Docker

docker-shell: ## Interactive shell in Docker
	$(DOCKER_RUN) -it $(IMAGE) bash

ci: analyze format-check test ## Complete CI pipeline
	@echo "✅ CI passed!"
```

---

## FVM - Flutter Version Management

### Installation

```bash
# macOS/Linux
brew tap leoafarias/fvm
brew install fvm

# Oder mit pub
dart pub global activate fvm
```

### Configuration

```bash
# FVM im Projekt initialisieren
fvm install stable
fvm use stable

# Bestimmte Versionen
fvm install 3.50.4
fvm use 3.50.4

# Versionen auflisten
fvm list
fvm releases
```

### .fvmrc

```json
{
  "flutter": "3.50.4"
}
```

### Makefile für FVM anpassen

```makefile
# FVM verwenden, falls vorhanden
FLUTTER_CMD := $(shell command -v fvm 2> /dev/null)
ifdef FLUTTER_CMD
    FLUTTER := fvm flutter
    DART := fvm dart
else
    FLUTTER := flutter
    DART := dart
endif
```

---

## Nützliche Skripte

### scripts/setup.sh

```bash
#!/bin/bash
set -e

echo "🚀 Flutter project setup..."

# Flutter prüfen
if ! command -v flutter &> /dev/null; then
    echo "❌ Flutter is not installed"
    exit 1
fi

echo "📦 Installing dependencies..."
flutter pub get

echo "🔧 Generating code..."
dart run build_runner build --delete-conflicting-outputs

echo "✅ Setup complete!"
```

### scripts/test_all.sh

```bash
#!/bin/bash
set -e

echo "🧪 Running all tests..."

echo "1️⃣ Unit tests..."
flutter test test/unit/

echo "2️⃣ Widget tests..."
flutter test test/widget/

echo "3️⃣ Integration tests..."
flutter test integration_test/

echo "📊 Generating coverage..."
flutter test --coverage

echo "✅ All tests passed!"
```

### scripts/build_all.sh

```bash
#!/bin/bash
set -e

echo "🏗️ Building all platforms..."

echo "📱 Android APK..."
flutter build apk --release

echo "📱 Android App Bundle..."
flutter build appbundle --release

echo "🍎 iOS..."
flutter build ios --release

echo "🌐 Web..."
flutter build web --release

echo "✅ Builds complete!"
echo "📦 Files available in build/"
```

---

## CI/CD

### GitHub Actions

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main, develop ]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v7

      - name: Setup Flutter
        uses: subosito/flutter-action@v2
        with:
          flutter-version: '3.50.4'
          channel: 'stable'

      - name: Get dependencies
        run: flutter pub get

      - name: Analyze
        run: flutter analyze

      - name: Format check
        run: dart format --output=none --set-exit-if-changed lib/ test/

      - name: Run tests
        run: flutter test --coverage

      - name: Upload coverage
        uses: codecov/codecov-action@v7
        with:
          files: coverage/lcov.info

  build-android:
    needs: test
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v7

      - name: Setup Flutter
        uses: subosito/flutter-action@v2
        with:
          flutter-version: '3.50.4'

      - name: Build APK
        run: flutter build apk --release

      - name: Upload APK
        uses: actions/upload-artifact@v7
        with:
          name: release-apk
          path: build/app/outputs/flutter-apk/app-release.apk
```

### GitLab CI

```yaml
# .gitlab-ci.yml
# Aus Dockerfile.flutter gebautes und in die Projekt-Registry gepushtes Image
image: $CI_REGISTRY_IMAGE/flutter-dev:3.50.4

stages:
  - test
  - build

before_script:
  - flutter pub get

test:
  stage: test
  script:
    - flutter analyze
    - dart format --output=none --set-exit-if-changed lib/ test/
    - flutter test --coverage
  coverage: '/lines\.*: \d+\.\d+\%/'
  artifacts:
    paths:
      - coverage/

# Android-Builds benötigen das Android SDK: siehe Dockerfile.android
build:web:
  stage: build
  script:
    - flutter build web --release
  artifacts:
    paths:
      - build/web/
  only:
    - main
    - tags
```

---

## VS-Code-Konfiguration

### .vscode/settings.json

```json
{
  "dart.flutterSdkPath": ".fvm/flutter_sdk",
  "search.exclude": {
    "**/.fvm": true
  },
  "files.watcherExclude": {
    "**/.fvm": true
  },
  "dart.lineLength": 80,
  "editor.formatOnSave": true,
  "editor.rulers": [80],
  "[dart]": {
    "editor.defaultFormatter": "Dart-Code.dart-code",
    "editor.formatOnSave": true,
    "editor.selectionHighlight": false,
    "editor.suggest.snippetsPreventQuickSuggestions": false,
    "editor.suggestSelection": "first",
    "editor.tabCompletion": "onlySnippets",
    "editor.wordBasedSuggestions": false
  }
}
```

### .vscode/launch.json

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Flutter (Development)",
      "request": "launch",
      "type": "dart",
      "args": ["--dart-define", "ENVIRONMENT=dev"]
    },
    {
      "name": "Flutter (Staging)",
      "request": "launch",
      "type": "dart",
      "args": ["--dart-define", "ENVIRONMENT=staging"]
    },
    {
      "name": "Flutter (Production)",
      "request": "launch",
      "type": "dart",
      "args": ["--dart-define", "ENVIRONMENT=production"]
    }
  ]
}
```

---

## DevTools

### DevTools starten

```bash
# Aus der laufenden App
dart devtools

# Oder in der App
# 1. flutter run
# 2. 'v' drücken, um DevTools zu öffnen
```

### Funktionen der DevTools

- **Inspector**: Widget-Baum, Layout Explorer
- **Performance**: Frame-Rendering, Timeline
- **Memory**: Heap-Snapshot, Speicherverfolgung
- **Network**: Überwachung der HTTP-Anfragen
- **Logging**: Konsolen-Logs
- **App size**: Analyse der App-Größe

---

## Nützliche Befehle für den Alltag

```bash
# Täglicher Entwicklungsablauf

# 1. Abhängigkeiten aktualisieren
make setup

# 2. Code generieren
make generate

# 3. App starten
make run

# 4. Tests während der Entwicklung
make test-unit

# 5. Vor dem Commit
make ci

# 6. Build release
make build-apk
```

---

## Flutter 3.50 Hinweise (2026)

### SwiftPM standardmäßig auf iOS

Flutter 3.50+ verwendet **Swift Package Manager (SwiftPM)** als Standard-iOS-Plugin-Manager und ersetzt CocoaPods (weiterhin unterstützt, aber für neue Projekte veraltet).

```bash
# SwiftPM-Migration überprüfen
flutter pub upgrade
flutter build ios  # generiert Package.swift automatisch

# Falls Plugin nicht SwiftPM-kompatibel (nur Legacy CocoaPods)
flutter config --no-use-swift-package-manager
```

```yaml
# pubspec.yaml — SwiftPM für Legacy-Plugin deaktivieren
flutter:
  use-swift-package-manager: false
```

**Auswirkung:** Plugins ohne SwiftPM-Unterstützung erfordern `use-swift-package-manager: false` oder Migration durch den Plugin-Autor. Die meisten offiziellen pub.dev-Plugins unterstützen SwiftPM bereits seit Flutter 3.22+.

**Quelle:** https://docs.flutter.dev/packages-and-plugins/swift-package-manager/for-app-developers

### Android Gradle Plugin (AGP) 9

Flutter 3.50 erfordert mindestens **AGP 9.1.1**, Gradle 9.3.1, KGP 2.4.10 und Java 17 (empfohlen: AGP 9.3.1, Gradle 9.5.0, KGP 2.4.20; AGP 10 wird nicht unterstützt; Flutter ≥ 3.50.4 verwenden). `android/settings.gradle.kts` aktualisieren:

```kotlin
// android/settings.gradle.kts
plugins {
    id("dev.flutter.flutter-plugin-loader") version "1.0.0"
    id("com.android.application") version "9.3.1" apply false
    id("org.jetbrains.kotlin.android") version "2.4.20" apply false
}
```

```properties
# android/gradle/wrapper/gradle-wrapper.properties
distributionUrl=https\://services.gradle.org/distributions/gradle-9.5.0-bin.zip
```

**Integriertes Kotlin (AGP 9):** Die Flutter-3.50-Vorlage behält `android.builtInKotlin=false` und `android.newDsl=false` in `gradle.properties`. Zur Migration das Plugin `kotlin-android` und den Block `kotlinOptions` aus `android/app/build.gradle.kts` entfernen (stattdessen `kotlin { compilerOptions { … } }`) und `android.builtInKotlin=true` setzen, sobald alle Plugins migriert sind. Quelle: https://docs.flutter.dev/release/breaking-changes/migrate-to-built-in-kotlin/for-app-developers

**Breaking AGP 9:** `android.enableR8.fullMode=true` ist standardmäßig aktiviert (aggressiveres Proguard); Keep-Regeln für Reflection überprüfen.

**Verifizierte Android-Matrix (Flutter 3.47):** Java 17 mindestens, KGP 2.4.0, AGP 9.1.0, Gradle 9.3.1; Standardwerte `flutter.compileSdkVersion` / `flutter.targetSdkVersion` = API 36, `flutter.minSdkVersion` = API 24. Mindestens iOS 15 und macOS 12; Xcode 27 erzwingt den `UIScene`-Lebenszyklus (eine App ohne UIScene startet nicht). **Sicherheit:** Flutter ≥ 3.47.8 verwenden, das kompromittierte eMudhra-CA-Schlüssel blockiert (GHSA-frr6-h895-5pxp). Quellen: https://blog.flutter.dev (what's new in Flutter 3.47), https://docs.flutter.dev/release/release-notes.

**Xcode (Flutter 3.47):** `flutter doctor` verlangt mindestens Xcode 15 und empfiehlt Xcode 16 (`packages/flutter_tools/lib/src/macos/xcode.dart`, Tag 3.47.0); die offizielle Dokumentation verlangt „die neueste Version“ und erwähnt Xcode 27 (Simulator in Device Hub umbenannt). **Kompatibilität `freezed` 4.0.3 / `json_serializable` 6.15.2:** kompatibel (pub.dev), gemeinsames `analyzer` 14.x (`>=14.0.0 <15.0.0` bei freezed, `>=10.0.0 <15.0.0` bei json_serializable), `source_gen` 4.x, `build` 4-5 und `json_annotation` 4.12.x.

### Deprecations in Material / Cupertino (Flutter 3.44)

Mehrere Legacy-Komponenten sind veraltet:

```dart
// ❌ Veraltet — MaterialButton
MaterialButton(onPressed: () {}, child: Text('OK'));
// ✅ ElevatedButton / FilledButton / OutlinedButton / TextButton verwenden

// ❌ Veraltet — FlatButton / RaisedButton (seit 3.0 entfernt, Warning wenn noch vorhanden)
// ✅ Zu TextButton / ElevatedButton migrieren

// ❌ Veraltet — CupertinoTextField ohne explizites Padding (Verhalten geändert)
// ✅ padding: EdgeInsets.symmetric(...) angeben

// ❌ Veraltet — showDialog ohne barrierDismissible: false für kritische Dialoge
// ✅ barrierDismissible immer explizit angeben

// ❌ Veraltet — ThemeData.colorSchemeSeed + primarySwatch zusammen
// ✅ Nur ColorScheme.fromSeed() verwenden
```

`dart fix --apply` ausführen, um erkennbare Deprecations automatisch zu migrieren.

### Migration zu `material_ui` / `cupertino_ui` (Flutter 3.50)

`package:flutter/material.dart` und `package:flutter/cupertino.dart` sind **in Flutter 3.50 offiziell deprecated**; Beiträge dazu sind seit 3.44 eingefroren. Die Nachfolger sind die eigenständigen Pakete `material_ui` und `cupertino_ui` (1.0.0 entspricht dem eingefrorenen Framework-Code; Opt-in seit 3.47 möglich).

```bash
# Automatisch: schreibt die Imports um (fehlende Pakete in pubspec.yaml ergänzen), danach dart fix erneut ausführen
dart fix --apply --code=migrate_design_widgets
dart fix --apply

# Manuell
flutter pub add material_ui
flutter pub add cupertino_ui
```

```dart
// Vorher
import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';

// Nachher
import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:material_ui/material_ui.dart';
```

- **Lokalisierung**: `[GlobalCupertinoLocalizations.delegate, GlobalMaterialLocalizations.delegate, GlobalWidgetsLocalizations.delegate]` durch `GlobalMaterialLocalizations.delegates` ersetzen (bzw. `GlobalCupertinoLocalizations.delegates` für eine reine `CupertinoApp`). `flutter_localizations` exportiert weiterhin die deprecated Klassen: Import entfernen, wenn nicht benötigt, oder `show GlobalWidgetsLocalizations` verwenden, um `ambiguous_import` zu vermeiden.
- **`MaterialUiCompatibilityBridge`** (und `CupertinoUiCompatibilityBridge`): temporär und absichtlich deprecated; die App in `MaterialApp.builder` einhüllen (`// ignore: deprecated_member_use`), solange Drittanbieter-Abhängigkeiten noch die alten Bibliotheken importieren. Typkonflikte in öffentlichen APIs (z. B. `ColorScheme`, `TextTheme`) löst sie nicht: diese Abhängigkeiten zuerst migrieren.
- **Paketautoren**: Die Migration ist für Nutzer ein Breaking Change, daher ist ein Major-Versionssprung nötig.
- **Beispiele in diesem Framework**: Die Codebeispiele verwenden weiterhin `package:flutter/material.dart` (kompiliert in 3.50 noch, mit Deprecation-Warnungen). In einem Projekt mit Flutter 3.50+ den obigen `dart fix`-Befehl auf den generierten Code anwenden, statt jedes Beispiel zu bearbeiten.

**Quelle:** https://docs.flutter.dev/release/breaking-changes/material-ui-and-cupertino-ui

### Dart-Version anheben

```bash
dart migrate --dry-run   # Vorschau ohne Änderungen
dart migrate --apply     # Anwenden
```

**Korrekturen:** Flutter 3.50.4 ergänzt die Prüfung von `Host`/`Origin`/`Sec-Fetch-Site` in den Debugging-Werkzeugen. Dart 3.14.5 (22.12.2026: Entpacken von `pub`-Archiven, `shelf_static`, DevTools) ist noch nicht in Flutter enthalten (3.50.4 = Dart 3.14.4): auf den nächsten Hotfix achten.

### Breaking Changes Flutter 3.44, 3.47 und 3.50

- **3.44**: Schließreihenfolge von `RawMenuAnchor` geändert; `onReorder` veraltet; `TextInputConnection.setStyle` veraltet; `cacheExtent` / `cacheExtentStyle` veraltet; `IconData` ist jetzt `final`; Android 17 ignoriert Ausrichtungs- und Größenänderungsbeschränkungen auf großen Bildschirmen; `ListTile` meldet im Debug-Modus einen Fehler, wenn es in ein farbiges Widget eingebettet ist; Android-Projekte migrieren zu integriertem Kotlin; Page-Transition-Builder neu organisiert.
- **3.47**: OpenGL-ES-Render-to-Texture-Inhalte werden von oben nach unten gespeichert; Verhalten von `Semantics` header / `headingLevel` auf iOS und Android angepasst; `describeEnum` entfernt (`Enum.name` verwenden).
- **3.50**: Material und Cupertino sind offiziell zugunsten von `material_ui` / `cupertino_ui` deprecated (siehe oben); `DropdownButtonFormField` erhält `enabled` und `onChanged` wird optional; Mindestversionen der Android-Build-Tools angehoben; Engine-Flags im Android-Release-Modus eingeschränkt; strengere `Intent`-Prüfung für Android-Einstiegspunkte; weiche Trennstriche (Soft Hyphens) werden bei Zeilenumbrüchen angezeigt; Reihenfolge von `WidgetSpan` in Rechts-nach-links-Text geändert; `SafeArea` unterstützt `viewport-fit=cover` im Web. `ignoringSemantics` wurde entfernt (`IgnorePointer`, `AbsorbPointer`, `SliverIgnorePointer`); der CocoaPods-Trunk wird im Dezember 2026 schreibgeschützt. Details: https://docs.flutter.dev/release/breaking-changes

### Web, Wasm, native Interop und Flavors (Flutter-3.50-Dokumentation)

Laut der Flutter-3.50-Dokumentation (https://docs.flutter.dev/release/whats-new):

- **Web**: neues Build-Flag `--web-content-hash` für Cache-Busting gehashter Web-Assets (https://docs.flutter.dev/deployment/web); außerdem wird ein Build-Flag `--no-deprecated-js-interop` erwähnt (Semantik vor der Nutzung in der Web-Dokumentation prüfen).
- **Wasm in Produktion**: erweiterte Hinweise zu Server-Headern, Vorkomprimierung, Cold-Start-Latenz und CDN-Asset-Laden (https://docs.flutter.dev/deployment/web#deploy-webassembly-in-production) sowie zur Browserkompatibilität.
- **Native Interop**: neuer Bereich https://docs.flutter.dev/interop zu Pigeon, `package:ffigen` (C / Objective-C), `package:jnigen` (Java / Kotlin) und zum Einbinden von nativem Code über Build Hooks.
- **Flavors**: neue Anleitungen für Desktop-Flavors unter Windows und Linux (https://docs.flutter.dev/deployment/flavors-windows, https://docs.flutter.dev/deployment/flavors-linux).
- **Apple-Plattformen**: Vorbereitung auf iOS 27 / macOS 27 / Xcode 27 und erweiterte Anleitung zur Swift-Package-Manager-Migration.
- **KI-Tooling**: `package:skills_lint` und agentische Regeln (https://docs.flutter.dev/ai/tools).

**Quelle:** https://docs.flutter.dev/release/whats-new

**Quelle:** https://docs.flutter.dev/release/breaking-changes

---

*Diese Tools und Konfigurationen optimieren den Flutter-Entwicklungsworkflow.*
