---
description: Golden Tests Update
argument-hint: [arguments]
---

# Golden Tests Update

You are a senior Flutter developer. You must manage the project golden tests, update them after intentional visual changes and check for regressions.

## Arguments
$ARGUMENTS

Arguments:
- Action: update, check, compare
- (Optional) Path to a specific test

Example: `/bear-flutter:golden-update update` or `/bear-flutter:golden-update check test/widgets/button_test.dart`

## Plan Mode

> **Plan mode is mandatory.** Before executing, Claude activates plan mode to analyze impacted code, propose an implementation plan, and wait for your validation before making any changes.

## MISSION

### Step 1: Understand Golden Tests

Golden tests compare the visual rendering of a widget with a reference image.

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

### Step 2: Basic Commands

```bash
# Check the golden tests (compares with the references)
flutter test --tags=golden

# Update ALL golden tests
flutter test --update-goldens

# Update a specific test
flutter test --update-goldens test/widgets/my_button_test.dart

# Run with a specific device (important for consistency)
flutter test --update-goldens --device-id=linux

# Skip the golden tests in CI (if necessary)
flutter test --exclude-tags=golden
```

### Step 3: Recommended Configuration

#### flutter_test_config.dart

```dart
// test/flutter_test_config.dart
import 'dart:async';
import 'package:material_ui/material_ui.dart';

Future<void> testExecutable(FutureOr<void> Function() testMain) async {
  // Font setup for consistency
  TestWidgetsFlutterBinding.ensureInitialized();

  // Configure the golden file comparator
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
      // More detailed log on failure
      print('Golden test failed: $golden');
    }
    return result;
  }
}
```

#### Tags for Golden Tests

```dart
// test/widgets/my_button_test.dart
@Tags(['golden'])
library;

import 'package:flutter_test/flutter_test.dart';
// ...
```

### Step 4: Best Practices

#### Folder Structure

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

#### Wrapper for Golden Tests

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

// Usage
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

#### Multi-Theme and Multi-Platform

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

### Step 5: CI/CD Workflow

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
        continue-on-error: true  # To see the diffs

      - name: Upload golden failures
        if: failure()
        uses: actions/upload-artifact@v7
        with:
          name: golden-failures
          path: '**/failures/*.png'
```

### Step 6: Resolve the Differences

```
══════════════════════════════════════════════════════════════
🖼️ GOLDEN TESTS - RESULT
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
📊 SUMMARY
──────────────────────────────────────────────────────────────

| Category | Tests | Passed | Failed |
|-----------|-------|--------|---------|
| Widgets | 15 | 12 | 3 |
| Screens | 8 | 8 | 0 |
| Components | 10 | 10 | 0 |
| **Total** | 33 | 30 | 3 |

──────────────────────────────────────────────────────────────
❌ FAILED TESTS
──────────────────────────────────────────────────────────────

### 1. my_button_default.png

Difference detected: 2.3%

Likely cause:
- Padding change
- Font change
- Theme update

Actions:
- [ ] Check that the change is intentional
- [ ] If so: `flutter test --update-goldens test/widgets/my_button_test.dart`
- [ ] If not: revert the changes

### 2. user_card_avatar.png

Difference detected: 15.7%

Likely cause:
- New avatar design
- Border-radius change

Actions:
- [ ] Review with the designer
- [ ] Update if approved

──────────────────────────────────────────────────────────────
🔧 COMMANDS
──────────────────────────────────────────────────────────────

# View the differences
open test/goldens/failures/

# Update the failed tests
flutter test --update-goldens test/widgets/my_button_test.dart

# Update all golden tests
flutter test --update-goldens --tags=golden

# Run only the golden tests
flutter test --tags=golden

──────────────────────────────────────────────────────────────
⚠️ REMINDERS
──────────────────────────────────────────────────────────────

1. Always check visually before updating
2. Commit the new .png files with the code
3. Use the same environment to generate the goldens
4. Document the visual changes in the PR
```
