# Outils de Qualité Flutter

## Dart Analyze

### Configuration analysis_options.yaml

```yaml
include: package:flutter_lints/flutter.yaml

analyzer:
  exclude:
    - "**/*.g.dart"
    - "**/*.freezed.dart"
    - "build/**"
    - "lib/generated/**"
  
  errors:
    invalid_annotation_target: ignore
    missing_required_param: error
    missing_return: error
    todo: ignore
  
  language:
    strict-casts: true
    strict-inference: true
    strict-raw-types: true

linter:
  rules:
    # Errors
    - avoid_dynamic_calls
    - avoid_empty_else
    - avoid_relative_lib_imports
    - avoid_slow_async_io
    - avoid_type_to_string
    - cancel_subscriptions
    - close_sinks
    - valid_regexps
    
    # Style
    - always_declare_return_types
    - always_put_control_body_on_new_line
    - always_put_required_named_parameters_first
    - always_use_package_imports
    - avoid_print
    - avoid_unnecessary_containers
    - prefer_const_constructors
    - prefer_const_declarations
    - prefer_final_fields
    - prefer_final_locals
    - prefer_single_quotes
    - require_trailing_commas
    - use_key_in_widget_constructors
```

### Commandes

```bash
# Analyser le code
flutter analyze

# Analyser avec verbosité
flutter analyze --verbose

# Analyser fichier spécifique
flutter analyze lib/features/auth/

# CI mode
flutter analyze --no-pub --fatal-infos
```

---

## DCM (Dart Code Metrics)

> `dart_code_metrics` sur pub.dev est abandonné : ne pas l'ajouter au `pubspec.yaml`. DCM est désormais un binaire commercial séparé (licence requise, https://dcm.dev/). La base gratuite est `flutter analyze` avec `flutter_lints` ou `very_good_analysis`.

### Configuration

```yaml
# analysis_options.yaml
dart_code_metrics:
  anti-patterns:
    - long-method
    - long-parameter-list
  metrics:
    cyclomatic-complexity: 20
    number-of-parameters: 4
    maximum-nesting-level: 5
  metrics-exclude:
    - test/**
    - "**/*.g.dart"
    - "**/*.freezed.dart"
  rules:
    - avoid-returning-widgets
    - avoid-unnecessary-setstate
    - prefer-conditional-expressions
    - prefer-moving-to-variable
    - prefer-extracting-callbacks
```

### Commandes

```bash
# Analyser
dcm analyze lib

# Check unused files
dcm check-unused-files lib

# Check unused code
dcm check-unused-code lib
```

---

## Very Good Analysis

```yaml
# pubspec.yaml
dev_dependencies:
  very_good_analysis: ^11.1.0
```

```yaml
# analysis_options.yaml
include: package:very_good_analysis/analysis_options.yaml
```

---

## Flutter Lints

```yaml
dev_dependencies:
  flutter_lints: ^6.0.0  # Flutter 3.50 / Dart 3.14+ (v3.x ne couvre pas les sealed classes et dot shorthands)
```

---

## Custom Lint Rules

```dart
// custom_lints/lib/custom_lints.dart

import 'package:custom_lint_builder/custom_lint_builder.dart';

PluginBase createPlugin() => _ExamplePlugin();

class _ExamplePlugin extends PluginBase {
  @override
  List<LintRule> getLintRules(CustomLintConfigs configs) => [
        NoHardcodedStringsRule(),
      ];
}

class NoHardcodedStringsRule extends DartLintRule {
  NoHardcodedStringsRule() : super(code: _code);

  static const _code = LintCode(
    name: 'no_hardcoded_strings',
    problemMessage: 'Avoid hardcoded strings, use localization',
  );

  @override
  void run(
    CustomLintResolver resolver,
    ErrorReporter reporter,
    CustomLintContext context,
  ) {
    context.registry.addStringLiteral((node) {
      // Logic to detect hardcoded strings in Text widgets
      reporter.reportErrorForNode(code, node);
    });
  }
}
```

---

## CI/CD Integration

```yaml
# .github/workflows/quality.yml
name: Quality Checks

on: [push, pull_request]

jobs:
  analyze:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: subosito/flutter-action@v2
        with:
          flutter-version: '3.50.2'
      
      - name: Get dependencies
        run: flutter pub get
      
      - name: Analyze
        run: flutter analyze --fatal-infos
      
      - name: Format check
        run: dart format --output=none --set-exit-if-changed .
```

---

## Makefile

```makefile
quality: analyze format-check ## Toutes les vérifications qualité

analyze: ## Analyser le code
	flutter analyze --fatal-infos

format-check: ## Vérifier le formatage
	dart format --output=none --set-exit-if-changed lib/ test/

fix: ## Appliquer les corrections automatiques
	dart fix --apply
```

---

*Ces outils garantissent un haut niveau de qualité du code Flutter.*
