# Outils de Qualité Flutter

## Analyse Dart (dart analyze)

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

# Mode CI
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

# Vérifier les fichiers inutilisés
dcm check-unused-files lib

# Vérifier le code inutilisé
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

## Règles de lint personnalisées

`custom_lint` (0.8.1) exige `analyzer` 8 et ne cohabite pas avec `freezed` 4 : utiliser les plugins d'analyseur officiels (Dart 3.10+). Dépendances du paquet `custom_lints/` : `analysis_server_plugin: ^0.3.27`, `analyzer: 14.8.0`.

```dart
// custom_lints/lib/main.dart
import 'package:analysis_server_plugin/plugin.dart';
import 'package:analysis_server_plugin/registry.dart';
import 'package:analyzer/analysis_rule/analysis_rule.dart';
import 'package:analyzer/analysis_rule/rule_context.dart';
import 'package:analyzer/analysis_rule/rule_visitor_registry.dart';
import 'package:analyzer/dart/ast/ast.dart';
import 'package:analyzer/dart/ast/visitor.dart';
import 'package:analyzer/error/error.dart';

final plugin = _ExamplePlugin();

class _ExamplePlugin extends Plugin {
  @override
  String get name => 'custom_lints';

  @override
  void register(PluginRegistry registry) {
    registry.registerWarningRule(NoHardcodedStringsRule());
  }
}

class NoHardcodedStringsRule extends AnalysisRule {
  static const LintCode code = LintCode(
    'no_hardcoded_strings',
    'Avoid hardcoded strings, use localization.',
  );

  NoHardcodedStringsRule()
      : super(name: 'no_hardcoded_strings', description: 'Use localization.');

  @override
  DiagnosticCode get diagnosticCode => code;

  @override
  void registerNodeProcessors(
    RuleVisitorRegistry registry,
    RuleContext context,
  ) {
    registry.addSimpleStringLiteral(this, _Visitor(this));
  }
}

class _Visitor extends SimpleAstVisitor<void> {
  final AnalysisRule rule;

  _Visitor(this.rule);

  @override
  void visitSimpleStringLiteral(SimpleStringLiteral node) {
    // Logique de détection des chaînes codées en dur dans les widgets Text
    rule.reportAtNode(node);
  }
}
```

Activation dans l'`analysis_options.yaml` de l'application :

```yaml
plugins:
  custom_lints:
    path: custom_lints
```

---

## Intégration CI/CD

```yaml
# .github/workflows/quality.yml
name: Quality Checks

on: [push, pull_request]

jobs:
  analyze:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: subosito/flutter-action@v2
        with:
          flutter-version: '3.50.4'
      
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
