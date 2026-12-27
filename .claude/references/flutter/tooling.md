# Flutter Tooling - Tools and Commands

## Flutter CLI

### Essential Commands

```bash
# Create new project
flutter create my_app
flutter create --org com.company my_app

# Run app
flutter run
flutter run -d chrome        # Web
flutter run -d emulator-5554 # Android emulator
flutter run --release        # Release mode

# Build
flutter build apk           # Android APK
flutter build appbundle     # Android App Bundle
flutter build ios           # iOS
flutter build web           # Web

# Tests
flutter test
flutter test --coverage
flutter test test/unit/specific_test.dart

# Analysis and format
flutter analyze
dart format lib/ test/
dart fix --dry-run          # See possible fixes
dart fix --apply            # Apply fixes

# Cleaning
flutter clean
flutter pub cache clean
```

### Pub commands

```bash
# Dependency management
flutter pub get              # Download dependencies
flutter pub upgrade          # Update
flutter pub outdated         # See outdated packages
flutter pub deps             # Dependency tree

# Code generation
dart run build_runner build --delete-conflicting-outputs
dart run build_runner watch  # Watch mode
```

---

## Docker for Flutter

### Dockerfile

```dockerfile
# Dockerfile.flutter
# Pas d'image Docker officielle Flutter : SDK officiel installé sur Debian
# (ghcr.io/cirruslabs/flutter n'est plus mise à jour depuis mai 2026)
FROM debian:trixie-slim

ARG FLUTTER_VERSION=3.50.4
ENV PATH="/opt/flutter/bin:$PATH" HOME=/tmp PUB_CACHE=/var/pub-cache

RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl git unzip xz-utils \
 && rm -r /var/lib/apt/lists/*

# Écriture ouverte : les commandes tournent avec l'UID de l'hôte
RUN curl -fsSL "https://storage.googleapis.com/flutter_infra_release/releases/stable/linux/flutter_linux_${FLUTTER_VERSION}-stable.tar.xz" \
      | tar -xJ -C /opt \
 && git config --system --add safe.directory /opt/flutter \
 && HOME=/root flutter precache --web --linux \
 && mkdir -p "$PUB_CACHE" \
 && chmod -R a+rwX /opt/flutter "$PUB_CACHE"

WORKDIR /app
```

```dockerfile
# Dockerfile.android — image communautaire avec SDK Android (non officielle)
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

build-apk: ## Build APK Android (via Dockerfile.android)
	docker build -f Dockerfile.android --output build/android .

build-appbundle: build-apk ## Build App Bundle (via Dockerfile.android)

# iOS : impossible dans Docker, lancer `flutter build ios --release` sur macOS

build-web: ## Build Web
	$(FLUTTER) build web --release

test: ## Run all tests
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

docker-run: run ## Run in Docker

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

# Or with pub
dart pub global activate fvm
```

### Configuration

```bash
# Initialize FVM in project
fvm install stable
fvm use stable

# Specific versions
fvm install 3.50.4
fvm use 3.50.4

# List versions
fvm list
fvm releases
```

### .fvmrc

```json
{
  "flutter": "3.50.4"
}
```

### Modify Makefile for FVM

```makefile
# Use FVM if available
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

## Useful Scripts

### scripts/setup.sh

```bash
#!/bin/bash
set -e

echo "🚀 Flutter project setup..."

# Check Flutter
if ! command -v flutter &> /dev/null; then
    echo "❌ Flutter is not installed"
    exit 1
fi

echo "📦 Installing dependencies..."
flutter pub get

echo "=' Generating code..."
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

echo "<N iOS..."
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
# Image construite depuis Dockerfile.flutter et poussée dans le registre du projet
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

# Les builds Android exigent le SDK Android : voir Dockerfile.android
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

## VS Code Configuration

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

### Launch DevTools

```bash
# From running app
dart devtools

# Or in app
# 1. flutter run
# 2. Press 'v' to open DevTools
```

### DevTools Features

- **Inspector**: Widget tree, layout explorer
- **Performance**: Frame rendering, timeline
- **Memory**: Heap snapshot, memory tracking
- **Network**: HTTP requests monitoring
- **Logging**: Console logs
- **App size**: App size analysis

---

## Claude Code LSP Plugin

The LSP plugin gives Claude structural code understanding via the Language Server Protocol: automatic diagnostics after each edit, go-to-definition, find references, and type information on hover.

### Capabilities

| Capability | Description |
|------------|-------------|
| **Automatic diagnostics** | Dart analysis errors and warnings detected after each modification |
| **Go to Definition** | Navigate to the exact definition of a symbol |
| **Find References** | All usages of a symbol across the project |
| **Hover** | Type information and documentation |
| **Workspace Symbols** | Search symbols across the entire project |
| **Call Hierarchy** | Trace incoming/outgoing calls |

### Installation

```bash
# 1. Ensure Flutter SDK is installed (includes Dart analyzer)
flutter doctor

# 2. Install the Claude Code plugin (community - boostvolt)
/plugins install dart-analyzer@claude-code-lsps
```

### Benefits for Flutter

- Real-time Dart analysis matching `flutter analyze` output
- Navigation through widget trees, BLoC events, and Riverpod providers
- Dot shorthand (Dart 3.10) type inference
- Build runner generated code awareness

---

## Daily Useful Commands

```bash
# Daily development workflow

# 1. Update dependencies
make setup

# 2. Generate code
make generate

# 3. Run app
make run

# 4. Tests during dev
make test-unit

# 5. Before commit
make ci

# 6. Build release
make build-apk
```

---

## Points de vigilance Flutter 3.50 (2026)

### SwiftPM par défaut sur iOS

Flutter 3.50+ utilise **Swift Package Manager (SwiftPM)** comme gestionnaire de plugins iOS par défaut, en remplacement de CocoaPods (toujours supporté mais déprécié pour les nouveaux projets).

```bash
# Vérifier la migration SwiftPM
flutter pub upgrade
flutter build ios  # génère Package.swift automatiquement

# Si plugin non compatible SwiftPM (legacy CocoaPods uniquement)
flutter config --no-use-swift-package-manager
```

```yaml
# pubspec.yaml — désactiver SwiftPM pour plugin legacy
flutter:
  use-swift-package-manager: false
```

**Impact :** les plugins sans support SwiftPM nécessitent `use-swift-package-manager: false` ou une migration côté auteur du plugin. La majorité des plugins pub.dev officiels supportent déjà SwiftPM.

**Source :** https://docs.flutter.dev/packages-and-plugins/swift-package-manager/for-app-developers

### Android Gradle Plugin (AGP) 9

Flutter 3.50 exige au minimum **AGP 9.1.1**, Gradle 9.3.1, KGP 2.4.10 et Java 17 (recommandés : AGP 9.3.1, Gradle 9.5.0, KGP 2.4.20 ; AGP 10 non supporté ; utiliser Flutter ≥ 3.50.4). Mettre à jour `android/settings.gradle.kts` :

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

**Kotlin intégré (AGP 9) :** le template Flutter 3.50 garde `android.builtInKotlin=false` et `android.newDsl=false` dans `gradle.properties`. Migrer en retirant le plugin `kotlin-android` et le bloc `kotlinOptions` de `android/app/build.gradle.kts` (au profit de `kotlin { compilerOptions { … } }`), puis passer à `android.builtInKotlin=true` quand tous les plugins ont migré. Source : https://docs.flutter.dev/release/breaking-changes/migrate-to-built-in-kotlin/for-app-developers

**Breaking AGP 9 :** `android.enableR8.fullMode=true` par défaut (proguard plus agressif) ; vérifier les règles de keep pour la réflexion.

**Matrice Android vérifiée (Flutter 3.47) :** Java 17 minimum, KGP 2.4.0, AGP 9.1.0, Gradle 9.3.1 ; valeurs par défaut `flutter.compileSdkVersion` / `flutter.targetSdkVersion` = API 36, `flutter.minSdkVersion` = API 24. iOS minimum 15 et macOS minimum 12 ; Xcode 27 impose le cycle de vie `UIScene` (une app sans UIScene ne démarre pas). **Sécurité :** utiliser Flutter ≥ 3.47.8, qui bloque les clés CA eMudhra compromises (GHSA-frr6-h895-5pxp). Sources : https://blog.flutter.dev (what's new in Flutter 3.47), https://docs.flutter.dev/release/release-notes.

**Xcode (Flutter 3.47) :** `flutter doctor` exige Xcode 15 minimum et recommande Xcode 16 (`packages/flutter_tools/lib/src/macos/xcode.dart`, tag 3.47.0) ; la documentation officielle demande « la dernière version » et mentionne Xcode 27 (simulateur renommé Device Hub). **Compatibilité `freezed` 4.0.3 / `json_serializable` 6.15.2 :** compatibles (pub.dev), `analyzer` commun 14.x (`>=14.0.0 <15.0.0` côté freezed, `>=10.0.0 <15.0.0` côté json_serializable), `source_gen` 4.x, `build` 4-5 et `json_annotation` 4.12.x.

### Dépréciations Material / Cupertino (Flutter 3.44)

Plusieurs composants legacy sont dépréciés :

```dart
// ❌ Déprécié — MaterialButton
MaterialButton(onPressed: () {}, child: Text('OK'));
// ✅ Utiliser ElevatedButton / FilledButton / OutlinedButton / TextButton

// ❌ Déprécié — FlatButton / RaisedButton (supprimés depuis 3.0, warning si encore présent)
// ✅ Migrer vers TextButton / ElevatedButton

// ❌ Déprécié — CupertinoTextField sans padding explicite (comportement changé)
// ✅ Spécifier padding: EdgeInsets.symmetric(...)

// ❌ Déprécié — showDialog sans barrierDismissible: false pour les dialogs critiques
// ✅ Toujours spécifier barrierDismissible explicitement

// ❌ Déprécié — ThemeData.colorSchemeSeed + primarySwatch ensemble
// ✅ Utiliser ColorScheme.fromSeed() uniquement
```

Exécuter `dart fix --apply` pour migrer automatiquement les dépréciations détectables.

### Migration vers `material_ui` / `cupertino_ui` (Flutter 3.50)

`package:flutter/material.dart` et `package:flutter/cupertino.dart` sont **formellement dépréciés en Flutter 3.50** ; les contributions y sont gelées depuis la 3.44. Les remplaçants sont les packages autonomes `material_ui` et `cupertino_ui` (la 1.0.0 correspond au code gelé du framework ; adoption possible dès la 3.47).

```bash
# Automatique : réécrit les imports (ajouter les packages au pubspec.yaml s'ils manquent), puis relancer dart fix
dart fix --apply --code=migrate_design_widgets
dart fix --apply

# Manuel
flutter pub add material_ui
flutter pub add cupertino_ui
```

```dart
// Avant
import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';

// Après
import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:material_ui/material_ui.dart';
```

- **Localisations** : remplacer `[GlobalCupertinoLocalizations.delegate, GlobalMaterialLocalizations.delegate, GlobalWidgetsLocalizations.delegate]` par `GlobalMaterialLocalizations.delegates` (ou `GlobalCupertinoLocalizations.delegates` pour un `CupertinoApp` purement Cupertino). `flutter_localizations` exporte encore les classes dépréciées : retirer son import s'il est inutile ou utiliser `show GlobalWidgetsLocalizations` pour éviter `ambiguous_import`.
- **`MaterialUiCompatibilityBridge`** (et `CupertinoUiCompatibilityBridge`) : outil temporaire, déprécié par conception ; envelopper l'application dans `MaterialApp.builder` (`// ignore: deprecated_member_use`) tant que des dépendances tierces importent les anciennes bibliothèques. Il ne corrige pas les incompatibilités de types dans les API publiques (ex. `ColorScheme`, `TextTheme`) : migrer d'abord ces dépendances.
- **Auteurs de packages** : la migration est un breaking change pour les consommateurs, donc une montée de version majeure.
- **Exemples de ce framework** : les exemples de code utilisent encore `package:flutter/material.dart` (qui compile toujours en 3.50, avec des avertissements de dépréciation). Dans un projet en Flutter 3.50+, lancer la commande `dart fix` ci-dessus sur le code généré plutôt que d'éditer chaque exemple.

**Source :** https://docs.flutter.dev/release/breaking-changes/material-ui-and-cupertino-ui

### Monter de version Dart

```bash
dart migrate --dry-run   # Aperçu sans modification
dart migrate --apply     # Appliquer
```

**Correctifs :** Flutter 3.50.4 ajoute la validation `Host`/`Origin`/`Sec-Fetch-Site` des outils de debug. Dart 3.14.5 (22/12/2026 : extraction des archives `pub`, `shelf_static`, DevTools) n'est pas encore embarqué par Flutter (3.50.4 = Dart 3.14.4) : suivre le prochain hotfix.

### Breaking changes Flutter 3.44, 3.47 et 3.50

- **3.44** : ordre de fermeture de `RawMenuAnchor` modifié ; `onReorder` déprécié ; `TextInputConnection.setStyle` déprécié ; `cacheExtent` / `cacheExtentStyle` dépréciés ; `IconData` devient `final` ; Android 17 ignore les restrictions d'orientation et de redimensionnement sur grands écrans ; `ListTile` signale une erreur en debug lorsqu'il est enveloppé dans un widget coloré ; les projets Android migrent vers Kotlin intégré ; réorganisation des page transition builders.
- **3.47** : le contenu OpenGL ES render-to-texture est stocké de haut en bas ; comportement de `Semantics` header / `headingLevel` mis à jour sur iOS et Android ; `describeEnum` supprimé (utiliser `Enum.name`).
- **3.50** : Material et Cupertino formellement dépréciés au profit de `material_ui` / `cupertino_ui` (voir ci-dessus) ; `DropdownButtonFormField` gagne `enabled` et `onChanged` devient optionnel ; versions minimales des outils de build Android relevées ; flags du moteur restreints en mode release Android ; vérification d'`Intent` plus stricte pour les points d'entrée Android ; césures conditionnelles (soft hyphens) affichées aux retours à la ligne ; ordre des `WidgetSpan` modifié en texte de droite à gauche ; `SafeArea` prend en charge `viewport-fit=cover` sur le web. `ignoringSemantics` est retiré (`IgnorePointer`, `AbsorbPointer`, `SliverIgnorePointer`) ; le trunk CocoaPods passe en lecture seule en décembre 2026. Détails : https://docs.flutter.dev/release/breaking-changes

### Web, Wasm, interop native et flavors (documentation Flutter 3.50)

D'après la documentation Flutter 3.50 (https://docs.flutter.dev/release/whats-new) :

- **Web** : nouveau flag de build `--web-content-hash` pour le cache-busting des assets web hachés (https://docs.flutter.dev/deployment/web) ; un flag `--no-deprecated-js-interop` est aussi mentionné (consulter la documentation web pour sa sémantique avant usage).
- **Wasm en production** : guide étoffé sur les en-têtes serveur, la pré-compression, la latence de démarrage à froid et le chargement des assets via CDN (https://docs.flutter.dev/deployment/web#deploy-webassembly-in-production), ainsi que la compatibilité navigateurs.
- **Interop native** : nouvelle section https://docs.flutter.dev/interop couvrant Pigeon, `package:ffigen` (C / Objective-C), `package:jnigen` (Java / Kotlin) et l'intégration de code natif via les build hooks.
- **Flavors** : nouveaux guides pour les flavors desktop sous Windows et Linux (https://docs.flutter.dev/deployment/flavors-windows, https://docs.flutter.dev/deployment/flavors-linux).
- **Plateformes Apple** : préparation iOS 27 / macOS 27 / Xcode 27 et guide étendu de migration vers Swift Package Manager.
- **Outillage IA** : `package:skills_lint` et règles agentiques (https://docs.flutter.dev/ai/tools).

**Source :** https://docs.flutter.dev/release/whats-new

**Source :** https://docs.flutter.dev/release/breaking-changes

---

*These tools and configurations optimize the Flutter development workflow.*
