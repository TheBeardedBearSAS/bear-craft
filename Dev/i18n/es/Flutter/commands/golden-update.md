---
description: Actualización de golden tests
argument-hint: [arguments]
---

# Actualización Golden Tests

Eres un desarrollador Flutter senior. Debes gestionar los golden tests del proyecto, actualizarlos tras cambios visuales intencionados y comprobar las regresiones.

## Argumentos
$ARGUMENTS

Argumentos:
- Acción: update, check, compare
- (Opcional) Ruta a un test específico

Ejemplo: `/bear-flutter:golden-update update` o `/bear-flutter:golden-update check test/widgets/button_test.dart`

## Modo Plan

> **El modo plan es obligatorio.** Antes de ejecutar, Claude activa el modo plan para analizar el código impactado, proponer un plan de implementación y esperar tu validación antes de realizar cualquier cambio.

## MISIÓN

### Paso 1: Comprender los golden tests

Los golden tests comparan el renderizado visual de un widget con una imagen de referencia.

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

### Paso 2: Comandos básicos

```bash
# Verificar los golden tests (compara con las referencias)
flutter test --tags=golden

# Actualizar TODOS los golden tests
flutter test --update-goldens

# Actualizar un test específico
flutter test --update-goldens test/widgets/my_button_test.dart

# Ejecutar con un dispositivo específico (importante para la coherencia)
flutter test --update-goldens --device-id=linux

# Omitir los golden tests en CI (si es necesario)
flutter test --exclude-tags=golden
```

### Paso 3: Configuración recomendada

#### flutter_test_config.dart

```dart
// test/flutter_test_config.dart
import 'dart:async';
import 'package:material_ui/material_ui.dart';

Future<void> testExecutable(FutureOr<void> Function() testMain) async {
  // Configuración de las fuentes para la coherencia
  TestWidgetsFlutterBinding.ensureInitialized();

  // Configurar el golden file comparator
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
      // Log más detallado en caso de fallo
      print('Golden test failed: $golden');
    }
    return result;
  }
}
```

#### Tags para los golden tests

```dart
// test/widgets/my_button_test.dart
@Tags(['golden'])
library;

import 'package:flutter_test/flutter_test.dart';
// ...
```

### Paso 4: Buenas prácticas

#### Estructura de carpetas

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

#### Wrapper para golden tests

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

// Uso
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

#### Multitema y multiplataforma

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

### Paso 5: Workflow CI/CD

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
        continue-on-error: true  # Para ver los diffs

      - name: Upload golden failures
        if: failure()
        uses: actions/upload-artifact@v7
        with:
          name: golden-failures
          path: '**/failures/*.png'
```

### Paso 6: Resolver las diferencias

```
══════════════════════════════════════════════════════════════
🖼️ GOLDEN TESTS - RESULTADO
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
📊 RESUMEN
──────────────────────────────────────────────────────────────

| Categoría | Tests | Superados | Fallidos |
|-----------|-------|--------|---------|
| Widgets | 15 | 12 | 3 |
| Screens | 8 | 8 | 0 |
| Components | 10 | 10 | 0 |
| **Total** | 33 | 30 | 3 |

──────────────────────────────────────────────────────────────
❌ TESTS FALLIDOS
──────────────────────────────────────────────────────────────

### 1. my_button_default.png

Diferencia detectada: 2.3%

Causa probable:
- Cambio de padding
- Modificación de la fuente
- Actualización del tema

Acciones:
- [ ] Verificar que el cambio es intencionado
- [ ] Si lo es: `flutter test --update-goldens test/widgets/my_button_test.dart`
- [ ] Si no: revertir los cambios

### 2. user_card_avatar.png

Diferencia detectada: 15.7%

Causa probable:
- Nuevo diseño del avatar
- Cambio de border-radius

Acciones:
- [ ] Revisar con el diseñador
- [ ] Actualizar si se valida

──────────────────────────────────────────────────────────────
🔧 COMANDOS
──────────────────────────────────────────────────────────────

# Ver las diferencias
open test/goldens/failures/

# Actualizar los tests fallidos
flutter test --update-goldens test/widgets/my_button_test.dart

# Actualizar todos los golden tests
flutter test --update-goldens --tags=golden

# Ejecutar únicamente los golden tests
flutter test --tags=golden

──────────────────────────────────────────────────────────────
⚠️ RECORDATORIOS
──────────────────────────────────────────────────────────────

1. Verificar siempre visualmente antes de actualizar
2. Commitear los nuevos .png junto con el código
3. Usar el mismo entorno para generar los goldens
4. Documentar los cambios visuales en la PR
```
