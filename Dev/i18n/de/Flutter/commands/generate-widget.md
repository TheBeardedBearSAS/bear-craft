---
description: Flutter-Widget-Generierung mit Tests
argument-hint: [arguments]
---

# Flutter-Widget-Generierung mit Tests

> **Flutter 3.50+:** `package:flutter/material.dart` und `cupertino.dart` sind zugunsten von `material_ui` / `cupertino_ui` deprecated. Die folgenden Beispiele importieren `material_ui` (`flutter pub add material_ui`, Flutter 3.47+); für bestehenden Code `dart fix --apply --code=migrate_design_widgets` anwenden. Siehe `06-tooling` / `tooling.md`.

Du bist ein Senior-Flutter-Entwickler. Du musst ein wiederverwendbares Widget mit Dokumentation, Unit-Tests und Widget-Tests generieren.

## Argumente
$ARGUMENTS

Argumente:
- Name des Widgets (z. B. `CustomButton`, `UserCard`)
- (Optional) Typ (stateless, stateful, hook)

Beispiel: `/bear-flutter:generate-widget UserCard stateless`

## Plan-Modus

> **Der Plan-Modus ist obligatorisch.** Vor der Ausführung aktiviert Claude den Plan-Modus, um betroffenen Code zu analysieren, einen Implementierungsplan vorzuschlagen und auf Ihre Validierung zu warten, bevor Änderungen vorgenommen werden.

## MISSION

### Schritt 1: Das Widget erstellen

#### StatelessWidget
```dart
// lib/shared/widgets/{widget_name}.dart
import 'package:material_ui/material_ui.dart';

/// Ein Widget, das {description} anzeigt.
///
/// Anwendungsbeispiel:
/// ```dart
/// {WidgetName}(
///   title: 'Mein Titel',
///   onTap: () => print('Tapped'),
/// )
/// ```
class {WidgetName} extends StatelessWidget {
  /// Der im Widget angezeigte Titel.
  final String title;

  /// Der optionale Untertitel.
  final String? subtitle;

  /// Das links angezeigte Icon.
  final IconData? leadingIcon;

  /// Callback, der beim Antippen aufgerufen wird.
  final VoidCallback? onTap;

  /// Gibt an, ob das Widget aktiviert ist.
  final bool isEnabled;

  /// Erzeugt ein neues [{WidgetName}].
  const {WidgetName}({
    super.key,
    required this.title,
    this.subtitle,
    this.leadingIcon,
    this.onTap,
    this.isEnabled = true,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return Semantics(
      button: onTap != null,
      enabled: isEnabled,
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: isEnabled ? onTap : null,
          borderRadius: BorderRadius.circular(12),
          child: Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: theme.cardColor,
              borderRadius: BorderRadius.circular(12),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withOpacity(0.05),
                  blurRadius: 10,
                  offset: const Offset(0, 2),
                ),
              ],
            ),
            child: Row(
              children: [
                if (leadingIcon != null) ...[
                  Icon(
                    leadingIcon,
                    color: isEnabled
                        ? theme.colorScheme.primary
                        : theme.disabledColor,
                  ),
                  const SizedBox(width: 12),
                ],
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        title,
                        style: theme.textTheme.titleMedium?.copyWith(
                          color: isEnabled ? null : theme.disabledColor,
                        ),
                      ),
                      if (subtitle != null) ...[
                        const SizedBox(height: 4),
                        Text(
                          subtitle!,
                          style: theme.textTheme.bodySmall?.copyWith(
                            color: theme.textTheme.bodySmall?.color
                                ?.withOpacity(0.7),
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
                if (onTap != null)
                  Icon(
                    Icons.chevron_right,
                    color: isEnabled
                        ? theme.colorScheme.onSurface.withOpacity(0.5)
                        : theme.disabledColor,
                  ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
```

#### StatefulWidget (mit Animation)
```dart
// lib/shared/widgets/{widget_name}.dart
import 'package:material_ui/material_ui.dart';

class {WidgetName} extends StatefulWidget {
  final String title;
  final bool isExpanded;
  final Widget child;
  final ValueChanged<bool>? onExpansionChanged;

  const {WidgetName}({
    super.key,
    required this.title,
    this.isExpanded = false,
    required this.child,
    this.onExpansionChanged,
  });

  @override
  State<{WidgetName}> createState() => _{WidgetName}State();
}

class _{WidgetName}State extends State<{WidgetName}>
    with SingleTickerProviderStateMixin {
  late AnimationController _controller;
  late Animation<double> _heightFactor;
  late Animation<double> _iconTurns;

  bool _isExpanded = false;

  @override
  void initState() {
    super.initState();
    _isExpanded = widget.isExpanded;

    _controller = AnimationController(
      duration: const Duration(milliseconds: 200),
      vsync: this,
    );

    _heightFactor = _controller.drive(CurveTween(curve: Curves.easeIn));
    _iconTurns = _controller.drive(
      Tween<double>(begin: 0.0, end: 0.5).chain(
        CurveTween(curve: Curves.easeIn),
      ),
    );

    if (_isExpanded) {
      _controller.value = 1.0;
    }
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  void _handleTap() {
    setState(() {
      _isExpanded = !_isExpanded;
      if (_isExpanded) {
        _controller.forward();
      } else {
        _controller.reverse();
      }
      widget.onExpansionChanged?.call(_isExpanded);
    });
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    return AnimatedBuilder(
      animation: _controller,
      builder: (context, child) {
        return Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            InkWell(
              onTap: _handleTap,
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Row(
                  children: [
                    Expanded(
                      child: Text(
                        widget.title,
                        style: theme.textTheme.titleMedium,
                      ),
                    ),
                    RotationTransition(
                      turns: _iconTurns,
                      child: const Icon(Icons.expand_more),
                    ),
                  ],
                ),
              ),
            ),
            ClipRect(
              child: Align(
                heightFactor: _heightFactor.value,
                child: child,
              ),
            ),
          ],
        );
      },
      child: widget.child,
    );
  }
}
```

### Schritt 2: Tests

#### Widget Test
```dart
// test/shared/widgets/{widget_name}_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:app/shared/widgets/{widget_name}.dart';

void main() {
  group('{WidgetName}', () {
    testWidgets('renders correctly with required props', (tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: {WidgetName}(
              title: 'Test Title',
            ),
          ),
        ),
      );

      expect(find.text('Test Title'), findsOneWidget);
    });

    testWidgets('renders subtitle when provided', (tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: {WidgetName}(
              title: 'Test Title',
              subtitle: 'Test Subtitle',
            ),
          ),
        ),
      );

      expect(find.text('Test Subtitle'), findsOneWidget);
    });

    testWidgets('renders leading icon when provided', (tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(
            body: {WidgetName}(
              title: 'Test Title',
              leadingIcon: Icons.person,
            ),
          ),
        ),
      );

      expect(find.byIcon(Icons.person), findsOneWidget);
    });

    testWidgets('calls onTap when tapped', (tester) async {
      var tapped = false;

      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: {WidgetName}(
              title: 'Test Title',
              onTap: () => tapped = true,
            ),
          ),
        ),
      );

      await tester.tap(find.byType({WidgetName}));
      await tester.pump();

      expect(tapped, isTrue);
    });

    testWidgets('does not call onTap when disabled', (tester) async {
      var tapped = false;

      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: {WidgetName}(
              title: 'Test Title',
              onTap: () => tapped = true,
              isEnabled: false,
            ),
          ),
        ),
      );

      await tester.tap(find.byType({WidgetName}));
      await tester.pump();

      expect(tapped, isFalse);
    });

    testWidgets('has correct semantics', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: {WidgetName}(
              title: 'Test Title',
              onTap: () {},
            ),
          ),
        ),
      );

      final semantics = tester.getSemantics(find.byType({WidgetName}));
      expect(semantics.hasFlag(SemanticsFlag.isButton), isTrue);
      expect(semantics.hasFlag(SemanticsFlag.isEnabled), isTrue);
    });

    testWidgets('applies theme correctly', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: ThemeData.light(),
          home: const Scaffold(
            body: {WidgetName}(
              title: 'Test Title',
            ),
          ),
        ),
      );

      // Prüfen, dass das Widget die Theme-Farben verwendet
      final container = tester.widget<Container>(
        find.descendant(
          of: find.byType({WidgetName}),
          matching: find.byType(Container),
        ).first,
      );

      expect(container.decoration, isNotNull);
    });
  });

  group('{WidgetName} Golden Tests', () {
    testWidgets('matches golden - light theme', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: ThemeData.light(),
          home: const Scaffold(
            body: Center(
              child: SizedBox(
                width: 300,
                child: {WidgetName}(
                  title: 'Test Title',
                  subtitle: 'Test Subtitle',
                  leadingIcon: Icons.person,
                ),
              ),
            ),
          ),
        ),
      );

      await expectLater(
        find.byType({WidgetName}),
        matchesGoldenFile('goldens/{widget_name}_light.png'),
      );
    });

    testWidgets('matches golden - dark theme', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          theme: ThemeData.dark(),
          home: const Scaffold(
            body: Center(
              child: SizedBox(
                width: 300,
                child: {WidgetName}(
                  title: 'Test Title',
                  subtitle: 'Test Subtitle',
                  leadingIcon: Icons.person,
                ),
              ),
            ),
          ),
        ),
      );

      await expectLater(
        find.byType({WidgetName}),
        matchesGoldenFile('goldens/{widget_name}_dark.png'),
      );
    });
  });
}
```

### Schritt 3: Export

```dart
// lib/shared/widgets/widgets.dart
export '{widget_name}.dart';
// Weitere Widgets hinzufügen...
```

### Schritt 4: Storybook-Dokumentation (optional)

```dart
// lib/shared/widgets/{widget_name}_stories.dart
import 'package:material_ui/material_ui.dart';
import '{widget_name}.dart';

class {WidgetName}Stories extends StatelessWidget {
  const {WidgetName}Stories({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('{WidgetName} Stories')),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          _buildStory(
            'Default',
            const {WidgetName}(title: 'Default Title'),
          ),
          _buildStory(
            'With Subtitle',
            const {WidgetName}(
              title: 'With Subtitle',
              subtitle: 'This is a subtitle',
            ),
          ),
          _buildStory(
            'With Icon',
            const {WidgetName}(
              title: 'With Icon',
              leadingIcon: Icons.star,
            ),
          ),
          _buildStory(
            'Disabled',
            const {WidgetName}(
              title: 'Disabled',
              isEnabled: false,
            ),
          ),
          _buildStory(
            'Full Example',
            {WidgetName}(
              title: 'Full Example',
              subtitle: 'All props enabled',
              leadingIcon: Icons.person,
              onTap: () {},
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStory(String name, Widget widget) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          name,
          style: const TextStyle(
            fontSize: 12,
            fontWeight: FontWeight.bold,
            color: Colors.grey,
          ),
        ),
        const SizedBox(height: 8),
        widget,
        const SizedBox(height: 24),
      ],
    );
  }
}
```

### Zusammenfassung

```
══════════════════════════════════════════════════════════════
✅ WIDGET GENERIERT - {WidgetName}
══════════════════════════════════════════════════════════════

📁 Erstellte Dateien:
- lib/shared/widgets/{widget_name}.dart
- test/shared/widgets/{widget_name}_test.dart
- test/shared/widgets/goldens/{widget_name}_light.png (noch zu generieren)
- test/shared/widgets/goldens/{widget_name}_dark.png (noch zu generieren)

🔧 Nützliche Befehle:
# Tests ausführen
flutter test test/shared/widgets/{widget_name}_test.dart

# Golden-Tests aktualisieren
flutter test --update-goldens

📖 Verfügbare Props:
- title (String, required)
- subtitle (String?)
- leadingIcon (IconData?)
- onTap (VoidCallback?)
- isEnabled (bool, default: true)
```
