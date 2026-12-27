# Flutter Tooling - Herramientas y Comandos

## Flutter CLI

### Comandos Esenciales

```bash
# Crear un proyecto nuevo
flutter create my_app
flutter create --org com.company my_app

# Ejecutar la app
flutter run
flutter run -d chrome        # Web
flutter run -d emulator-5554 # Emulador Android
flutter run --release        # Modo release

# Build
flutter build apk           # Android APK
flutter build appbundle     # Android App Bundle
flutter build ios           # iOS
flutter build web           # Web

# Tests
flutter test
flutter test --coverage
flutter test test/unit/specific_test.dart

# Análisis y formato
flutter analyze
dart format lib/ test/
dart fix --dry-run          # Ver las correcciones posibles
dart fix --apply            # Aplicar las correcciones

# Cleaning
flutter clean
flutter pub cache clean
```

### Comandos pub

```bash
# Gestión de dependencias
flutter pub get              # Descargar las dependencias
flutter pub upgrade          # Update
flutter pub outdated         # Ver los paquetes desactualizados
flutter pub deps             # Árbol de dependencias

# Generación de código
dart run build_runner build --delete-conflicting-outputs
dart run build_runner watch  # Modo watch
```

---

## Docker para Flutter

### Dockerfile

```dockerfile
# Dockerfile.flutter
# No hay imagen Docker oficial de Flutter: SDK oficial instalado sobre Debian
# (ghcr.io/cirruslabs/flutter no se actualiza desde mayo de 2026)
FROM debian:trixie-slim

ARG FLUTTER_VERSION=3.50.4
ENV PATH="/opt/flutter/bin:$PATH" HOME=/tmp PUB_CACHE=/var/pub-cache

RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl git unzip xz-utils \
 && rm -r /var/lib/apt/lists/*

# Escritura abierta: los comandos se ejecutan con el UID del host
RUN curl -fsSL "https://storage.googleapis.com/flutter_infra_release/releases/stable/linux/flutter_linux_${FLUTTER_VERSION}-stable.tar.xz" \
      | tar -xJ -C /opt \
 && git config --system --add safe.directory /opt/flutter \
 && HOME=/root flutter precache --web --linux \
 && mkdir -p "$PUB_CACHE" \
 && chmod -R a+rwX /opt/flutter "$PUB_CACHE"

WORKDIR /app
```

```dockerfile
# Dockerfile.android — imagen comunitaria con el SDK de Android (no oficial)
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

build-apk: ## Compilar APK Android (con Dockerfile.android)
	docker build -f Dockerfile.android --output build/android .

build-appbundle: build-apk ## Compilar App Bundle (con Dockerfile.android)

# iOS: imposible en Docker, ejecutar `flutter build ios --release` en macOS

build-web: ## Build Web
	$(FLUTTER) build web --release

test: ## Ejecutar todos los tests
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

docker-run: run ## Ejecutar en Docker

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

# O con pub
dart pub global activate fvm
```

### Configuration

```bash
# Inicializar FVM en el proyecto
fvm install stable
fvm use stable

# Versiones concretas
fvm install 3.50.4
fvm use 3.50.4

# Listar las versiones
fvm list
fvm releases
```

### .fvmrc

```json
{
  "flutter": "3.50.4"
}
```

### Modificar el Makefile para FVM

```makefile
# Usar FVM si está disponible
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

## Scripts Útiles

### scripts/setup.sh

```bash
#!/bin/bash
set -e

echo "🚀 Flutter project setup..."

# Comprobar Flutter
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
# Imagen construida desde Dockerfile.flutter y publicada en el registro del proyecto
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

# Las compilaciones Android requieren el SDK de Android: ver Dockerfile.android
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

## Configuración de VS Code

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

### Lanzar DevTools

```bash
# Desde la app en ejecución
dart devtools

# O en la app
# 1. flutter run
# 2. Pulsar 'v' para abrir DevTools
```

### Funcionalidades de DevTools

- **Inspector**: árbol de widgets, explorador de layout
- **Performance**: renderizado de frames, timeline
- **Memory**: heap snapshot, seguimiento de memoria
- **Network**: monitorización de peticiones HTTP
- **Logging**: logs de consola
- **App size**: análisis del tamaño de la app

---

## Comandos útiles del día a día

```bash
# Flujo de desarrollo diario

# 1. Actualizar las dependencias
make setup

# 2. Generar el código
make generate

# 3. Ejecutar la app
make run

# 4. Tests durante el desarrollo
make test-unit

# 5. Antes del commit
make ci

# 6. Build release
make build-apk
```

---

## Puntos de atención Flutter 3.50 (2026)

### SwiftPM por defecto en iOS

Flutter 3.50+ utiliza **Swift Package Manager (SwiftPM)** como gestor de plugins iOS por defecto, reemplazando a CocoaPods (aún soportado pero deprecado para nuevos proyectos).

```bash
# Verificar la migración SwiftPM
flutter pub upgrade
flutter build ios  # genera Package.swift automáticamente

# Si el plugin no es compatible con SwiftPM (solo CocoaPods legacy)
flutter config --no-use-swift-package-manager
```

```yaml
# pubspec.yaml — deshabilitar SwiftPM para plugin legacy
flutter:
  use-swift-package-manager: false
```

**Impacto:** los plugins sin soporte SwiftPM requieren `use-swift-package-manager: false` o migración por parte del autor del plugin. La mayoría de los plugins oficiales de pub.dev ya soportan SwiftPM desde Flutter 3.22+.

**Fuente:** https://docs.flutter.dev/packages-and-plugins/swift-package-manager/for-app-developers

### Android Gradle Plugin (AGP) 9

Flutter 3.50 requiere como mínimo **AGP 9.1.1**, Gradle 9.3.1, KGP 2.4.10 y Java 17 (recomendados: AGP 9.3.1, Gradle 9.5.0, KGP 2.4.20; AGP 10 no está soportado; usar Flutter ≥ 3.50.4). Actualizar `android/settings.gradle.kts`:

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

**Kotlin integrado (AGP 9):** la plantilla de Flutter 3.50 mantiene `android.builtInKotlin=false` y `android.newDsl=false` en `gradle.properties`. Para migrar, quitar el plugin `kotlin-android` y el bloque `kotlinOptions` de `android/app/build.gradle.kts` (usar `kotlin { compilerOptions { … } }`) y pasar a `android.builtInKotlin=true` cuando todos los plugins hayan migrado. Fuente: https://docs.flutter.dev/release/breaking-changes/migrate-to-built-in-kotlin/for-app-developers

**Breaking AGP 9:** `android.enableR8.fullMode=true` por defecto (proguard más agresivo); verificar las reglas de keep para la reflexión.

**Matriz Android verificada (Flutter 3.47):** Java 17 como mínimo, KGP 2.4.0, AGP 9.1.0, Gradle 9.3.1; valores por defecto `flutter.compileSdkVersion` / `flutter.targetSdkVersion` = API 36, `flutter.minSdkVersion` = API 24. iOS mínimo 15 y macOS mínimo 12; Xcode 27 exige el ciclo de vida `UIScene` (una app sin UIScene no arranca). **Seguridad:** usar Flutter ≥ 3.47.8, que bloquea las claves de CA eMudhra comprometidas (GHSA-frr6-h895-5pxp). Fuentes: https://blog.flutter.dev (what's new in Flutter 3.47), https://docs.flutter.dev/release/release-notes.

**Xcode (Flutter 3.47):** `flutter doctor` exige Xcode 15 como mínimo y recomienda Xcode 16 (`packages/flutter_tools/lib/src/macos/xcode.dart`, tag 3.47.0); la documentación oficial pide «la última versión» y menciona Xcode 27 (simulador renombrado Device Hub). **Compatibilidad `freezed` 4.0.3 / `json_serializable` 6.15.2:** compatibles (pub.dev), `analyzer` común 14.x (`>=14.0.0 <15.0.0` en freezed, `>=10.0.0 <15.0.0` en json_serializable), `source_gen` 4.x, `build` 4-5 y `json_annotation` 4.12.x.

### Deprecaciones Material / Cupertino (Flutter 3.47)

Varios componentes legacy están deprecados:

```dart
// ❌ Deprecado — MaterialButton
MaterialButton(onPressed: () {}, child: Text('OK'));
// ✅ Usar ElevatedButton / FilledButton / OutlinedButton / TextButton

// ❌ Deprecado — FlatButton / RaisedButton (eliminados desde 3.0, warning si aún presente)
// ✅ Migrar a TextButton / ElevatedButton

// ❌ Deprecado — CupertinoTextField sin padding explícito (comportamiento cambiado)
// ✅ Especificar padding: EdgeInsets.symmetric(...)

// ❌ Deprecado — showDialog sin barrierDismissible: false para diálogos críticos
// ✅ Siempre especificar barrierDismissible explícitamente

// ❌ Deprecado — ThemeData.colorSchemeSeed + primarySwatch juntos
// ✅ Usar ColorScheme.fromSeed() únicamente
```

Ejecutar `dart fix --apply` para migrar automáticamente las deprecaciones detectables.

### Migración a `material_ui` / `cupertino_ui` (Flutter 3.50)

`package:flutter/material.dart` y `package:flutter/cupertino.dart` están **formalmente deprecados en Flutter 3.50**; las contribuciones a ellos están congeladas desde la 3.44. Los reemplazos son los paquetes independientes `material_ui` y `cupertino_ui` (la 1.0.0 corresponde al código congelado del framework; adopción posible desde la 3.47).

```bash
# Automático: reescribe los imports (añadir los paquetes a pubspec.yaml si faltan) y volver a ejecutar dart fix
dart fix --apply --code=migrate_design_widgets
dart fix --apply

# Manual
flutter pub add material_ui
flutter pub add cupertino_ui
```

```dart
// Antes
import 'package:flutter/cupertino.dart';
import 'package:flutter/material.dart';

// Después
import 'package:cupertino_ui/cupertino_ui.dart';
import 'package:material_ui/material_ui.dart';
```

- **Localizaciones**: sustituir `[GlobalCupertinoLocalizations.delegate, GlobalMaterialLocalizations.delegate, GlobalWidgetsLocalizations.delegate]` por `GlobalMaterialLocalizations.delegates` (o `GlobalCupertinoLocalizations.delegates` para un `CupertinoApp` exclusivamente Cupertino). `flutter_localizations` sigue exportando las clases deprecadas: eliminar su import si no hace falta o usar `show GlobalWidgetsLocalizations` para evitar `ambiguous_import`.
- **`MaterialUiCompatibilityBridge`** (y `CupertinoUiCompatibilityBridge`): herramienta temporal, deprecada por diseño; envolver la aplicación en `MaterialApp.builder` (`// ignore: deprecated_member_use`) mientras haya dependencias de terceros que importen las bibliotecas antiguas. No corrige incompatibilidades de tipos en las API públicas (p. ej. `ColorScheme`, `TextTheme`): migrar primero esas dependencias.
- **Autores de paquetes**: la migración es un breaking change para los consumidores, por lo que requiere subir la versión mayor.
- **Ejemplos de este framework**: los ejemplos de código siguen usando `package:flutter/material.dart` (que todavía compila en 3.50, con avisos de deprecación). En un proyecto con Flutter 3.50+, ejecutar el comando `dart fix` anterior sobre el código generado en lugar de editar cada ejemplo.

**Fuente:** https://docs.flutter.dev/release/breaking-changes/material-ui-and-cupertino-ui

### Subir de versión de Dart

```bash
dart migrate --dry-run   # Vista previa sin cambios
dart migrate --apply     # Aplicar
```

**Correcciones:** Flutter 3.50.4 añade la validación `Host`/`Origin`/`Sec-Fetch-Site` en las herramientas de depuración. Dart 3.14.5 (22/12/2026: extracción de archivos `pub`, `shelf_static`, DevTools) aún no viene incluido en Flutter (3.50.4 = Dart 3.14.4): seguir el próximo hotfix.

### Breaking changes de Flutter 3.44, 3.47 y 3.50

- **3.44**: cambia el orden de cierre de `RawMenuAnchor`; `onReorder` obsoleto; `TextInputConnection.setStyle` obsoleto; `cacheExtent` / `cacheExtentStyle` obsoletos; `IconData` pasa a ser `final`; Android 17 ignora las restricciones de orientación y redimensionado en pantallas grandes; `ListTile` informa un error en debug cuando está envuelto en un widget con color; los proyectos Android migran a Kotlin integrado; reorganización de los page transition builders.
- **3.47**: el contenido OpenGL ES render-to-texture se almacena de arriba abajo; comportamiento de `Semantics` header / `headingLevel` actualizado en iOS y Android; `describeEnum` eliminado (usar `Enum.name`).
- **3.50**: Material y Cupertino deprecados formalmente en favor de `material_ui` / `cupertino_ui` (ver arriba); `DropdownButtonFormField` incorpora `enabled` y `onChanged` pasa a ser opcional; versiones mínimas de las herramientas de build de Android elevadas; flags del motor restringidos en modo release de Android; verificación de `Intent` más estricta para los puntos de entrada de Android; guiones suaves (soft hyphens) mostrados en los saltos de línea; orden de `WidgetSpan` modificado en texto de derecha a izquierda; `SafeArea` admite `viewport-fit=cover` en la web. `ignoringSemantics` se elimina (`IgnorePointer`, `AbsorbPointer`, `SliverIgnorePointer`); el trunk de CocoaPods pasa a solo lectura en diciembre de 2026. Detalles: https://docs.flutter.dev/release/breaking-changes

### Web, Wasm, interop nativa y flavors (documentación Flutter 3.50)

Según la documentación de Flutter 3.50 (https://docs.flutter.dev/release/whats-new):

- **Web**: nuevo flag de build `--web-content-hash` para el cache-busting de assets web con hash (https://docs.flutter.dev/deployment/web); también se menciona un flag `--no-deprecated-js-interop` (consultar la documentación web para conocer su semántica antes de usarlo).
- **Wasm en producción**: guía ampliada sobre cabeceras del servidor, precompresión, latencia de arranque en frío y carga de assets vía CDN (https://docs.flutter.dev/deployment/web#deploy-webassembly-in-production), además de la compatibilidad de navegadores.
- **Interop nativa**: nueva sección https://docs.flutter.dev/interop que cubre Pigeon, `package:ffigen` (C / Objective-C), `package:jnigen` (Java / Kotlin) y la integración de código nativo mediante build hooks.
- **Flavors**: nuevas guías para flavors de escritorio en Windows y Linux (https://docs.flutter.dev/deployment/flavors-windows, https://docs.flutter.dev/deployment/flavors-linux).
- **Plataformas Apple**: preparación para iOS 27 / macOS 27 / Xcode 27 y guía ampliada de migración a Swift Package Manager.
- **Herramientas de IA**: `package:skills_lint` y reglas agénticas (https://docs.flutter.dev/ai/tools).

**Fuente:** https://docs.flutter.dev/release/whats-new

**Fuente:** https://docs.flutter.dev/release/breaking-changes

---

*Estas herramientas y configuraciones optimizan el flujo de trabajo de desarrollo Flutter.*
