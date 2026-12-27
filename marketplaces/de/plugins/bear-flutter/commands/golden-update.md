---
description: Golden-Tests aktualisieren
argument-hint: [arguments]
---

# Golden-Tests aktualisieren

Du bist ein Senior-Flutter-Entwickler. Du musst die Golden-Tests des Projekts verwalten, sie nach beabsichtigten visuellen Änderungen aktualisieren und Regressionen prüfen.

## Argumente
$ARGUMENTS

Argumente:
- Aktion: update, check, compare
- (Optional) Pfad zu einem bestimmten Test

Beispiel: `/bear-flutter:golden-update update` oder `/bear-flutter:golden-update check test/widgets/button_test.dart`

## Plan-Modus

> **Der Plan-Modus ist obligatorisch.** Vor der Ausführung aktiviert Claude den Plan-Modus, um betroffenen Code zu analysieren, einen Implementierungsplan vorzuschlagen und auf Ihre Validierung zu warten, bevor Änderungen vorgenommen werden.

## MISSION

### Schritt 1: Golden-Tests verstehen

Golden-Tests vergleichen die visuelle Darstellung eines Widgets mit einem Referenzbild.

```dart
// test/widgets/my_button_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:my_app/widgets/my_button.dart';

void main() {
  group('MyButton Golden Tests', () {
    testWidgets('default state', (tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: Center(
              child: MyButton(label: 'Click me'),
            ),
          ),
        ),
      );

      await expectLater(
        find.byType(MyButton),
        matchesGoldenFile('goldens/my_button_default.png'),
      );
    });

    testWidgets('pressed state', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: Center(
              child: MyButton(
                label: 'Click me',
                isPressed: true,
              ),
            ),
          ),
        ),
      );

      await expectLater(
        find.byType(MyButton),
        matchesGoldenFile('goldens/my_button_pressed.png'),
      );
    });

    testWidgets('disabled state', (tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: Center(
              child: MyButton(
                label: 'Click me',
                isEnabled: false,
              ),
            ),
          ),
        ),
      );

      await expectLater(
        find.byType(MyButton),
        matchesGoldenFile('goldens/my_button_disabled.png'),
      );
    });
  });
}
```

### Schritt 2: Grundlegende Befehle

```bash
# Golden-Tests prüfen (Vergleich mit den Referenzen)
flutter test --tags=golden

# ALLE Golden-Tests aktualisieren
flutter test --update-goldens

# Einen bestimmten Test aktualisieren
flutter test --update-goldens test/widgets/my_button_test.dart

# Mit einem bestimmten Gerät ausführen (wichtig für die Konsistenz)
flutter test --update-goldens --device-id=linux

# Golden-Tests in der CI überspringen (falls nötig)
flutter test --exclude-tags=golden
```

### Schritt 3: Empfohlene Konfiguration

#### flutter_test_config.dart

```dart
// test/flutter_test_config.dart
import 'dart:async';
import 'package:material_ui/material_ui.dart';

Future<void> testExecutable(FutureOr<void> Function() testMain) async {
  // Schriftkonfiguration für die Konsistenz
  TestWidgetsFlutterBinding.ensureInitialized();

  // Den Golden-File-Comparator konfigurieren
  if (goldenFileComparator is LocalFileComparator) {
    final testUrl = (goldenFileComparator as LocalFileComparator).basedir;
    goldenFileComparator = _CustomGoldenFileComparator(testUrl);
  }

  await testMain();
}

class _CustomGoldenFileComparator extends LocalFileComparator {
  _CustomGoldenFileComparator(Uri basedir) : super(basedir);

  @override
  Future<bool> compare(Uint8List imageBytes, Uri golden) async {
    final result = await super.compare(imageBytes, golden);
    if (!result) {
      // Ausführlicheres Log bei einem Fehlschlag
      print('Golden test failed: $golden');
    }
    return result;
  }
}
```

#### Tags für die Golden-Tests

```dart
// test/widgets/my_button_test.dart
@Tags(['golden'])
library;

import 'package:flutter_test/flutter_test.dart';
// ...
```

### Schritt 4: Best Practices

#### Ordnerstruktur

```
test/
├── goldens/
│   ├── widgets/
│   │   ├── my_button_default.png
│   │   ├── my_button_pressed.png
│   │   └── my_button_disabled.png
│   └── screens/
│       ├── home_screen.png
│       └── settings_screen.png
├── widgets/
│   └── my_button_test.dart
└── screens/
    └── home_screen_test.dart
```

#### Wrapper für Golden-Tests

```dart
// test/helpers/golden_test_wrapper.dart
import 'package:material_ui/material_ui.dart';

Widget goldenTestWrapper({
  required Widget child,
  ThemeData? theme,
  Size size = const Size(400, 600),
}) {
  return MaterialApp(
    debugShowCheckedModeBanner: false,
    theme: theme ?? ThemeData.light(),
    home: Scaffold(
      body: SizedBox(
        width: size.width,
        height: size.height,
        child: Center(child: child),
      ),
    ),
  );
}

// Verwendung
testWidgets('my widget golden', (tester) async {
  await tester.pumpWidget(
    goldenTestWrapper(
      child: const MyWidget(),
      size: const Size(300, 200),
    ),
  );

  await expectLater(
    find.byType(MyWidget),
    matchesGoldenFile('goldens/my_widget.png'),
  );
});
```

#### Mehrere Themes und Plattformen

```dart
void main() {
  final themes = {
    'light': ThemeData.light(),
    'dark': ThemeData.dark(),
  };

  for (final entry in themes.entries) {
    testWidgets('MyButton - ${entry.key} theme', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: entry.value,
          home: const Scaffold(
            body: Center(child: MyButton(label: 'Test')),
          ),
        ),
      );

      await expectLater(
        find.byType(MyButton),
        matchesGoldenFile('goldens/my_button_${entry.key}.png'),
      );
    });
  }
}
```

### Schritt 5: CI/CD-Workflow

```yaml
# .github/workflows/flutter.yml
name: Flutter Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7

      - uses: subosito/flutter-action@v2
        with:
          flutter-version: '3.50.4'

      - name: Install dependencies
        run: flutter pub get

      - name: Run unit tests
        run: flutter test --exclude-tags=golden

      - name: Run golden tests
        run: flutter test --tags=golden
        continue-on-error: true  # Um die Diffs zu sehen

      - name: Upload golden failures
        if: failure()
        uses: actions/upload-artifact@v7
        with:
          name: golden-failures
          path: '**/failures/*.png'
```

### Schritt 6: Abweichungen beheben

```
══════════════════════════════════════════════════════════════
🖼️ GOLDEN-TESTS - ERGEBNIS
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
📊 ZUSAMMENFASSUNG
──────────────────────────────────────────────────────────────

| Kategorie | Tests | Bestanden | Fehlgeschlagen |
|-----------|-------|--------|---------|
| Widgets | 15 | 12 | 3 |
| Screens | 8 | 8 | 0 |
| Components | 10 | 10 | 0 |
| **Total** | 33 | 30 | 3 |

──────────────────────────────────────────────────────────────
❌ FEHLGESCHLAGENE TESTS
──────────────────────────────────────────────────────────────

### 1. my_button_default.png

Abweichung erkannt: 2.3%

Wahrscheinliche Ursache:
- Geändertes Padding
- Geänderte Schriftart
- Aktualisiertes Theme

Maßnahmen:
- [ ] Prüfen, ob die Änderung beabsichtigt ist
- [ ] Falls ja: `flutter test --update-goldens test/widgets/my_button_test.dart`
- [ ] Falls nein: Änderungen zurücksetzen

### 2. user_card_avatar.png

Abweichung erkannt: 15.7%

Wahrscheinliche Ursache:
- Neues Avatar-Design
- Geänderter Border-Radius

Maßnahmen:
- [ ] Review mit dem Designer
- [ ] Nach Freigabe aktualisieren

──────────────────────────────────────────────────────────────
🔧 BEFEHLE
──────────────────────────────────────────────────────────────

# Abweichungen ansehen
open test/goldens/failures/

# Fehlgeschlagene Tests aktualisieren
flutter test --update-goldens test/widgets/my_button_test.dart

# Alle Golden-Tests aktualisieren
flutter test --update-goldens --tags=golden

# Nur die Golden-Tests ausführen
flutter test --tags=golden

──────────────────────────────────────────────────────────────
⚠️ ZUR ERINNERUNG
──────────────────────────────────────────────────────────────

1. Vor dem Aktualisieren immer visuell prüfen
2. Die neuen .png-Dateien zusammen mit dem Code committen
3. Für die Erzeugung der Goldens dieselbe Umgebung verwenden
4. Die visuellen Änderungen im PR dokumentieren
```
