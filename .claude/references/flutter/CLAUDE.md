# Flutter 3.50+ / Dart 3.14+ - Quick Reference

## Versions Requises (2026)

| Composant | Version |
|-----------|---------|
| Flutter | 3.50+ |
| Dart | 3.14+ |
| DevTools | 2.42+ |
| Android (compileSdk/targetSdk) | 36 (minSdk 24, Java 17) |
| iOS / macOS | 15.0+ / 12.0+ |
| Xcode | 27 supporté (UIScene obligatoire) |
| Patch sécurité | Flutter ≥ 3.50.4 (validation Host/Origin des outils de debug, [CHANGELOG](https://github.com/flutter/flutter/blob/stable/CHANGELOG.md)) ; Dart 3.14.5 (pub, shelf_static, DevTools) pas encore embarqué ; blocage CA eMudhra depuis 3.47.8 (GHSA-frr6-h895-5pxp) |

**Sources :** [What's new in Flutter](https://docs.flutter.dev/release/whats-new), [Flutter 3.50 Blog](https://blog.flutter.dev/whats-new-in-flutter-3-50), [Dart 3.14 Blog](https://dart.dev/blog/announcing-dart-3-14)

**Material / Cupertino (3.50) :** `package:flutter/material.dart` et `cupertino.dart` sont dépréciés au profit des packages `material_ui` / `cupertino_ui` (`material_ui` 1.14.0, `cupertino_ui` 1.1.8 sur pub.dev). Migration : `dart fix --apply --code=migrate_design_widgets` ; pont temporaire `MaterialUiCompatibilityBridge`. Les exemples de ces références importent `material_ui` (`flutter pub add material_ui`), sauf `mcp-integration.md` (`flutter_markdown_plus` 1.1.0 repose encore sur le Material du SDK). Détails : `tooling.md`. Source : https://docs.flutter.dev/release/breaking-changes/material-ui-and-cupertino-ui

## Architecture Clean

```
lib/
├── core/               # Constantes, erreurs, utils, theme
├── features/           # Modules métier
│   └── [feature]/
│       ├── data/       # Datasources, models, repos impl
│       ├── domain/     # Entities, repos interface, usecases
│       └── presentation/  # BLoC/Riverpod, pages, widgets
├── dependency_injection.dart
└── main.dart
```

## Nouvelles Features 2026

### Dart 3.10 Dot Shorthands & Patterns
```dart
// Avant
if (status == OrderStatus.active) { }

// Dart 3.10+
if (status == .active) { }

// Switch expressions
final label = status switch {
  .pending => 'En attente',
  .active => 'Actif',
  _ => 'Autre',
};

// Lint simplify_variable_pattern (Dart 3.11)
// Avant: switch(value) { case var x: ... }
// Après: switch(value) { case _: ... }
```

### Impeller par défaut (Flutter 3.47)
```yaml
# Activé par défaut sur iOS et Android (−50% rastérisation)
# Désactiver uniquement si nécessaire:
flutter:
  uses-impeller: false  # Déconseillé
```
**Source :** [Impeller performance gains](https://blog.flutter.dev/whats-new-in-flutter-3-44-b0cc1ad3c527)

### WebAssembly (Wasm) & dart:js_interop
```bash
# Build Wasm (2-3x plus rapide)
flutter build web --wasm

# Dev avec Wasm
flutter run -d chrome --wasm
```

```dart
// dart:js_util SUPPRIMÉ en Wasm
// Utiliser dart:js_interop
import 'dart:js_interop';

@JS()
external void myJsFunction();
```
**Source :** [Dart 3.12 Wasm](https://dart.dev/blog/announcing-dart-3-12)

### Material 3 Modulaire
```dart
// Packages indépendants pour Material 3
import 'package:material_color_utilities/material_color_utilities.dart';
```

### Pub Workspaces avec Globs (Dart 3.11)
```yaml
# pubspec.yaml
workspace:
  - packages/*
  - tools/**  # Glob support
```
**Source :** [Dart 3.11 Blog](https://dart.dev/blog/announcing-dart-3-11)

### Unix Domain Sockets (Windows, Dart 3.11)
```dart
// Désormais supporté sur Windows
final socket = await Socket.connect(
  InternetAddress.fromRawAddress([0], type: InternetAddressType.unix),
  0,
);
```

### Dart 3.12 Features
```dart
// (a) Primary constructors (stables depuis Dart 3.13, sans flag)
class Point(final int x, final int y);

// (b) Private named parameters
class Hummingbird {
  final String _petName;
  final int _wingbeatsPerSecond;
  Hummingbird({required this._petName, required this._wingbeatsPerSecond});
}
// Appel : Hummingbird(petName: 'Dash', wingbeatsPerSecond: 75)
// Le _ dans le champ → paramètre nommé public à l'appel
```

**Agentic Hot Reload (Dart 3.12):** Le Dart & Flutter MCP Server permet aux agents IA (Claude Code, Cursor) de déclencher automatiquement le hot reload après chaque modification, sans copie manuelle d'URI.
**Source :** [Dart 3.12 Blog](https://dart.dev/blog/announcing-dart-3-12)

## State Management

```dart
// Riverpod 3.0 Mutations API (expérimentale : peut casser sans version majeure)
@riverpod
class OrderNotifier extends _$OrderNotifier {
  @override
  FutureOr<Order?> build(String id) => fetchOrder(id);
  
  // Pas de state.mutation() — les Mutations sont des objets top-level
  // Voir state-management.md pour l'API Riverpod 3.0 Mutations correcte
}
```
**Sources :** [Riverpod — What's New](https://riverpod.dev/docs/whats_new) | [pub.dev/packages/flutter_riverpod](https://pub.dev/packages/flutter_riverpod)

```dart
// BLoC v9: mounted safety checks
class OrderBloc extends Bloc<OrderEvent, OrderState> {
  OrderBloc() : super(OrderInitial()) {
    on<LoadOrder>(_onLoadOrder);
  }
  
  // BLoC v9: vérification automatique si le bloc est actif
  Future<void> _onLoadOrder(LoadOrder event, Emitter<OrderState> emit) async {
    if (emit.isDone) return;  // BLoC v9: Emitter.isDone (isMounted n'existe pas)
    emit(OrderLoading());
    // ...
  }
}
```
**Source :** BLoC v9 changelog

## Commandes

```bash
# Build
flutter build apk --release
flutter build ios --release
flutter build web --wasm

# Tests
flutter test
flutter test --coverage

# Analyse
flutter analyze
dart fix --apply

# Code generation
dart run build_runner build -d
```

## Documentation Complète

- `project-context.md` - Contexte projet
- `coding-standards.md` - Standards Dart 3.14+
- `wasm.md` - WebAssembly
- `mcp-integration.md` - Model Context Protocol
- `web-performance-2026.md` - Performance web

## Checklist Rapide

- [ ] Flutter 3.50+, Dart 3.14+
- [ ] Dot shorthands utilisés (Dart 3.10)
- [ ] Impeller activé (par défaut)
- [ ] dart:js_interop pour Wasm (pas dart:js_util)
- [ ] const partout où possible
- [ ] Trailing commas
- [ ] Tests >= 80% coverage
- [ ] Web: Wasm build pour prod
- [ ] BLoC v9: emit.isDone checks (Emitter) / isClosed checks (Cubit)
- [ ] Riverpod 3: Mutations API (expérimentale) pour async
