---
description: Flutter Widget Generation with Tests
argument-hint: [arguments]
---

# Flutter Widget Generation with Tests

> **Flutter 3.50+:** `package:flutter/material.dart` and `cupertino.dart` are deprecated in favor of `material_ui` / `cupertino_ui`. The examples below import `material_ui` (`flutter pub add material_ui`, Flutter 3.47+); for existing code, run `dart fix --apply --code=migrate_design_widgets`. See `06-tooling` / `tooling.md`.

You are a senior Flutter developer. You must generate a reusable widget with documentation, unit tests and widget tests.

## Arguments
$ARGUMENTS

Arguments:
- Widget name (e.g. `CustomButton`, `UserCard`)
- (Optional) Type (stateless, stateful, hook)

Example: `/bear-flutter:generate-widget UserCard stateless`

## Plan Mode

> **Plan mode is mandatory.** Before executing, Claude activates plan mode to analyze impacted code, propose an implementation plan, and wait for your validation before making any changes.

## MISSION

### Step 1: Create the Widget

#### StatelessWidget
```dart
// lib/shared/widgets/{widget_name}.dart
import 'package:material_ui/material_ui.dart';

/// A widget that displays {description}.
///
/// Usage example:
/// ```dart
/// {WidgetName}(
///   title: 'My title',
///   onTap: () => print('Tapped'),
/// )
/// ```
class {WidgetName} extends StatelessWidget {
  /// The title displayed in the widget.
  final String title;

  /// The optional subtitle.
  final String? subtitle;

  /// The icon displayed on the left.
  final IconData? leadingIcon;

  /// Callback invoked on tap.
  final VoidCallback? onTap;

  /// Whether the widget is enabled.
  final bool isEnabled;

  /// Creates a new [{WidgetName}].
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

#### StatefulWidget (with animation)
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

### Step 2: Tests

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

      // Check that the widget uses the theme colors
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

### Step 3: Export

```dart
// lib/shared/widgets/widgets.dart
export '{widget_name}.dart';
// Add the other widgets...
```

### Step 4: Storybook Documentation (optional)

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

### Summary

```
══════════════════════════════════════════════════════════════
✅ WIDGET GENERATED - {WidgetName}
══════════════════════════════════════════════════════════════

📁 Files created:
- lib/shared/widgets/{widget_name}.dart
- test/shared/widgets/{widget_name}_test.dart
- test/shared/widgets/goldens/{widget_name}_light.png (to be generated)
- test/shared/widgets/goldens/{widget_name}_dark.png (to be generated)

🔧 Useful commands:
# Run the tests
flutter test test/shared/widgets/{widget_name}_test.dart

# Update the golden tests
flutter test --update-goldens

📖 Available props:
- title (String, required)
- subtitle (String?)
- leadingIcon (IconData?)
- onTap (VoidCallback?)
- isEnabled (bool, default: true)
```
