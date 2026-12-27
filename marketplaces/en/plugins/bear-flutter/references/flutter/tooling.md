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
# No official Flutter Docker image: official SDK installed on Debian
# (ghcr.io/cirruslabs/flutter has not been updated since May 2026)
FROM debian:trixie-slim

ARG FLUTTER_VERSION=3.50.4
ENV PATH="/opt/flutter/bin:$PATH" HOME=/tmp PUB_CACHE=/var/pub-cache

RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl git unzip xz-utils \
 && rm -r /var/lib/apt/lists/*

# World-writable: commands run with the host UID
RUN curl -fsSL "https://storage.googleapis.com/flutter_infra_release/releases/stable/linux/flutter_linux_${FLUTTER_VERSION}-stable.tar.xz" \
      | tar -xJ -C /opt \
 && git config --system --add safe.directory /opt/flutter \
 && HOME=/root flutter precache --web --linux \
 && mkdir -p "$PUB_CACHE" \
 && chmod -R a+rwX /opt/flutter "$PUB_CACHE"

WORKDIR /app
```

```dockerfile
# Dockerfile.android — community image with the Android SDK (unofficial)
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

build-apk: ## Build Android APK (via Dockerfile.android)
	docker build -f Dockerfile.android --output build/android .

build-appbundle: build-apk ## Build App Bundle (via Dockerfile.android)

# iOS: not possible in Docker, run `flutter build ios --release` on macOS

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
# Image built from Dockerfile.flutter and pushed to the project registry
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

# Android builds need the Android SDK: see Dockerfile.android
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

## Flutter 3.50 Watchpoints (2026)

### SwiftPM default on iOS

Flutter 3.50+ uses **Swift Package Manager (SwiftPM)** as the default iOS plugin manager, replacing CocoaPods (still supported but deprecated for new projects).

```bash
# Verify SwiftPM migration
flutter pub upgrade
flutter build ios  # auto-generates Package.swift

# If plugin is not SwiftPM-compatible (legacy CocoaPods only)
flutter config --no-use-swift-package-manager
```

```yaml
# pubspec.yaml — disable SwiftPM for legacy plugin
flutter:
  use-swift-package-manager: false
```

**Impact:** plugins without SwiftPM support require `use-swift-package-manager: false` or migration by the plugin author. Most official pub.dev plugins already support SwiftPM.

**Source:** https://docs.flutter.dev/packages-and-plugins/swift-package-manager/for-app-developers

### Android Gradle Plugin (AGP) 9

Flutter 3.50 requires at least **AGP 9.1.1**, Gradle 9.3.1, KGP 2.4.10 and Java 17 (recommended: AGP 9.3.1, Gradle 9.5.0, KGP 2.4.20; AGP 10 is not supported; use Flutter ≥ 3.50.4). Update `android/settings.gradle.kts`:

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

**Built-in Kotlin (AGP 9):** the Flutter 3.50 template keeps `android.builtInKotlin=false` and `android.newDsl=false` in `gradle.properties`. To migrate, remove the `kotlin-android` plugin and the `kotlinOptions` block from `android/app/build.gradle.kts` (use `kotlin { compilerOptions { … } }`), then set `android.builtInKotlin=true` once all plugins have migrated. Source: https://docs.flutter.dev/release/breaking-changes/migrate-to-built-in-kotlin/for-app-developers

**Breaking AGP 9:** `android.enableR8.fullMode=true` is on by default (more aggressive proguard); check keep rules for reflection.

**Verified Android matrix (Flutter 3.47):** Java 17 minimum, KGP 2.4.0, AGP 9.1.0, Gradle 9.3.1; default `flutter.compileSdkVersion` / `flutter.targetSdkVersion` = API 36, `flutter.minSdkVersion` = API 24. Minimum iOS 15 and macOS 12; Xcode 27 mandates the `UIScene` lifecycle (an app without UIScene fails to launch). **Security:** use Flutter ≥ 3.47.8, which blocks compromised eMudhra CA keys (GHSA-frr6-h895-5pxp). Sources: https://blog.flutter.dev (what's new in Flutter 3.47), https://docs.flutter.dev/release/release-notes.

**Xcode (Flutter 3.47):** `flutter doctor` requires Xcode 15 minimum and recommends Xcode 16 (`packages/flutter_tools/lib/src/macos/xcode.dart`, tag 3.47.0); the official documentation asks for "the latest version" and mentions Xcode 27 (simulator renamed Device Hub). **`freezed` 4.0.3 / `json_serializable` 6.15.2 compatibility:** compatible (pub.dev), shared `analyzer` 14.x (`>=14.0.0 <15.0.0` for freezed, `>=10.0.0 <15.0.0` for json_serializable), `source_gen` 4.x, `build` 4-5 and `json_annotation` 4.12.x.

### Material / Cupertino Deprecations (Flutter 3.44)

Several legacy components are deprecated:

```dart
// ❌ Deprecated — MaterialButton
MaterialButton(onPressed: () {}, child: Text('OK'));
// ✅ Use ElevatedButton / FilledButton / OutlinedButton / TextButton

// ❌ Deprecated — FlatButton / RaisedButton (removed since 3.0, warning if still present)
// ✅ Migrate to TextButton / ElevatedButton

// ❌ Deprecated — CupertinoTextField without explicit padding (behavior changed)
// ✅ Specify padding: EdgeInsets.symmetric(...)

// ❌ Deprecated — showDialog without barrierDismissible: false for critical dialogs
// ✅ Always specify barrierDismissible explicitly

// ❌ Deprecated — ThemeData.colorSchemeSeed + primarySwatch together
// ✅ Use ColorScheme.fromSeed() only
```

Run `dart fix --apply` to automatically migrate detectable deprecations.

### Migration to `material_ui` / `cupertino_ui` (Flutter 3.50)

`package:flutter/material.dart` and `package:flutter/cupertino.dart` are **formally deprecated in Flutter 3.50**; contributions to them were frozen from 3.44. The replacements are the standalone `material_ui` and `cupertino_ui` packages (1.0.0 matches the frozen framework code; opt-in possible since 3.47).

```bash
# Automated: rewrites imports (add the packages to pubspec.yaml if missing), then re-run dart fix
dart fix --apply --code=migrate_design_widgets
dart fix --apply

# Manual
flutter pub add material_ui
flutter pub add cupertino_ui
```

```dart
// Before
import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';

// After
import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:material_ui/material_ui.dart';
```

- **Localizations**: replace `[GlobalCupertinoLocalizations.delegate, GlobalMaterialLocalizations.delegate, GlobalWidgetsLocalizations.delegate]` with `GlobalMaterialLocalizations.delegates` (or `GlobalCupertinoLocalizations.delegates` for a Cupertino-only `CupertinoApp`). `flutter_localizations` still exports the deprecated classes: remove its import where unneeded or use `show GlobalWidgetsLocalizations` to avoid `ambiguous_import`.
- **`MaterialUiCompatibilityBridge`** (and `CupertinoUiCompatibilityBridge`): temporary, deprecated by design; wrap the app in `MaterialApp.builder` (`// ignore: deprecated_member_use`) while third-party dependencies still import the legacy libraries. It cannot fix type mismatches in public APIs (e.g. `ColorScheme`, `TextTheme`): migrate those dependencies first.
- **Package authors**: migrating is a breaking change for consumers, so bump the major version.
- **Examples in this framework**: code samples still use `package:flutter/material.dart` (it still compiles in 3.50, with deprecation warnings). In a project on Flutter 3.50+, run the `dart fix` command above on generated code rather than editing each sample.

**Source:** https://docs.flutter.dev/release/breaking-changes/material-ui-and-cupertino-ui

### Upgrading the Dart version

```bash
dart migrate --dry-run   # Preview without changes
dart migrate --apply     # Apply
```

**Fixes:** Flutter 3.50.4 adds `Host`/`Origin`/`Sec-Fetch-Site` validation to the debugging tools. Dart 3.14.5 (2026-12-22: `pub` archive extraction, `shelf_static`, DevTools) is not bundled with Flutter yet (3.50.4 = Dart 3.14.4): watch for the next hotfix.

### Breaking changes Flutter 3.44, 3.47 and 3.50

- **3.44**: `RawMenuAnchor` close order changed; `onReorder` deprecated; `TextInputConnection.setStyle` deprecated; `cacheExtent` / `cacheExtentStyle` deprecated; `IconData` is now `final`; Android 17 ignores orientation/resizability restrictions on large screens; `ListTile` reports a debug error when wrapped in a colored widget; Android projects migrate to built-in Kotlin; page transition builders reorganized.
- **3.47**: OpenGL ES render-to-texture content is stored top-down; `Semantics` header / `headingLevel` behavior updated on iOS and Android; `describeEnum` removed (use `Enum.name`).
- **3.50**: Material and Cupertino formally deprecated in favor of `material_ui` / `cupertino_ui` (see above); `DropdownButtonFormField` gains `enabled` and `onChanged` becomes optional; minimum Android build tool versions raised; engine flags restricted in Android release mode; stricter `Intent` verification for Android entrypoints; soft hyphens rendered at line breaks; `WidgetSpan` order changed in right-to-left text; `SafeArea` supports `viewport-fit=cover` on web. `ignoringSemantics` is removed (`IgnorePointer`, `AbsorbPointer`, `SliverIgnorePointer`); the CocoaPods trunk becomes read-only in December 2026. Details: https://docs.flutter.dev/release/breaking-changes

### Web, Wasm, native interop and flavors (Flutter 3.50 docs)

Per the Flutter 3.50 documentation (https://docs.flutter.dev/release/whats-new):

- **Web**: new `--web-content-hash` build flag for cache-busting hashed web assets (https://docs.flutter.dev/deployment/web); a `--no-deprecated-js-interop` build flag is also mentioned (see the web docs for its semantics before use).
- **Wasm in production**: expanded guidance on server headers, pre-compression, cold-start latency and CDN asset loading (https://docs.flutter.dev/deployment/web#deploy-webassembly-in-production), plus browser compatibility updates.
- **Native interop**: new section https://docs.flutter.dev/interop covering Pigeon, `package:ffigen` (C / Objective-C), `package:jnigen` (Java / Kotlin) and native code bundling with build hooks.
- **Flavors**: new guides for desktop flavors on Windows and Linux (https://docs.flutter.dev/deployment/flavors-windows, https://docs.flutter.dev/deployment/flavors-linux).
- **Apple platforms**: iOS 27 / macOS 27 / Xcode 27 readiness and expanded Swift Package Manager migration guidance.
- **AI tooling**: `package:skills_lint` and agentic rules (https://docs.flutter.dev/ai/tools).

**Source:** https://docs.flutter.dev/release/whats-new

**Source:** https://docs.flutter.dev/release/breaking-changes

---

*These tools and configurations optimize the Flutter development workflow.*
