---
description: Translation Check
argument-hint: [arguments]
---

# Translation Check

You are a senior Flutter developer. You must check the completeness and consistency of the project translations (i18n).

## Arguments
$ARGUMENTS

Arguments:
- (Optional) Language to check (e.g. `fr`, `en`, `all`)

Example: `/bear-flutter:localization-check all`

## Plan Mode

> Plan mode is activated automatically when the scope spans multiple modules or requires cross-cutting investigation.

## MISSION

### Step 1: Identify the i18n Configuration

```yaml
# pubspec.yaml
dependencies:
  flutter_localizations:
    sdk: flutter
  intl: ^0.20.3

flutter:
  generate: true

# l10n.yaml
arb-dir: lib/l10n
template-arb-file: app_en.arb
output-localization-file: app_localizations.dart
output-class: AppLocalizations
```

### Step 2: Analyze the ARB Files

```bash
# List the translation files
ls -la lib/l10n/

# Generate the Dart files
flutter gen-l10n
```

### Step 3: Check the Keys

```dart
// Verification script (run manually or through a test)
import 'dart:convert';
import 'dart:io';

void main() {
  final arbFiles = Directory('lib/l10n')
      .listSync()
      .whereType<File>()
      .where((f) => f.path.endsWith('.arb'));

  final Map<String, Map<String, dynamic>> translations = {};

  for (final file in arbFiles) {
    final lang = file.path.split('app_').last.replaceAll('.arb', '');
    final content = jsonDecode(file.readAsStringSync()) as Map<String, dynamic>;
    translations[lang] = content;
  }

  // Find the reference language (template)
  final reference = translations['en']!;
  final referenceKeys = reference.keys
      .where((k) => !k.startsWith('@'))
      .toSet();

  print('Reference language: en');
  print('Keys count: ${referenceKeys.length}');
  print('');

  for (final entry in translations.entries) {
    if (entry.key == 'en') continue;

    final keys = entry.value.keys
        .where((k) => !k.startsWith('@'))
        .toSet();

    final missing = referenceKeys.difference(keys);
    final extra = keys.difference(referenceKeys);

    print('Language: ${entry.key}');
    print('  Keys: ${keys.length}');
    print('  Missing: ${missing.length}');
    print('  Extra: ${extra.length}');

    if (missing.isNotEmpty) {
      print('  Missing keys:');
      for (final key in missing) {
        print('    - $key');
      }
    }
    print('');
  }
}
```

### Step 4: Check the Usage

```bash
# Look for hardcoded strings
grep -rn "Text('" lib/ --include="*.dart" | grep -v "AppLocalizations"
grep -rn 'Text("' lib/ --include="*.dart" | grep -v "AppLocalizations"

# Look for correct usages
grep -rn "AppLocalizations.of(context)" lib/ --include="*.dart"
grep -rn "context.l10n" lib/ --include="*.dart"  # If using the extension
```

### Step 5: Generate the Report

```
══════════════════════════════════════════════════════════════
🌍 LOCALIZATION REPORT
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
📊 SUMMARY
──────────────────────────────────────────────────────────────

| Language | Keys | Completeness | Status |
|--------|------|------------|--------|
| en (ref) | 145 | 100% | ✅ |
| fr | 142 | 98% | ⚠️ |
| de | 130 | 90% | ⚠️ |
| es | 145 | 100% | ✅ |
| ja | 120 | 83% | ❌ |

──────────────────────────────────────────────────────────────
❌ MISSING KEYS
──────────────────────────────────────────────────────────────

### fr (3 missing keys)

| Key | EN Value | Priority |
|-----|-----------|----------|
| `orderCancelled` | "Order cancelled" | High |
| `paymentFailed` | "Payment failed" | High |
| `retryButton` | "Retry" | Medium |

### de (15 missing keys)

| Key | EN Value | Priority |
|-----|-----------|----------|
| `settingsTitle` | "Settings" | High |
| `profileSection` | "Profile" | Medium |
| ... | ... | ... |

### ja (25 missing keys)

[Full list in the report_ja.md file]

──────────────────────────────────────────────────────────────
⚠️ UNUSED KEYS
──────────────────────────────────────────────────────────────

The following keys are defined but not used in the code:

| Key | Languages | Action |
|-----|---------|--------|
| `oldFeatureTitle` | en, fr, de | Delete? |
| `deprecatedMessage` | en, fr | Delete? |
| `testKey` | en | Delete |

──────────────────────────────────────────────────────────────
🔍 HARDCODED TEXT
──────────────────────────────────────────────────────────────

Files with potentially untranslated text:

| File | Line | Text |
|---------|-------|-------|
| lib/screens/home.dart | 45 | `Text('Welcome')` |
| lib/widgets/header.dart | 23 | `Text("Loading...")` |
| lib/screens/error.dart | 12 | `Text('An error occurred')` |

──────────────────────────────────────────────────────────────
📝 BEST PRACTICES
──────────────────────────────────────────────────────────────

### Recommended Extension

```dart
// lib/core/extensions/l10n_extension.dart
import 'package:flutter/widgets.dart';
import 'package:my_app/l10n/app_localizations.dart';

extension L10nExtension on BuildContext {
  AppLocalizations get l10n => AppLocalizations.of(this)!;
}

// Usage
Text(context.l10n.welcomeMessage)
```

### Key Format

```json
// app_en.arb
{
  "welcomeMessage": "Welcome, {name}!",
  "@welcomeMessage": {
    "description": "Welcome message with user name",
    "placeholders": {
      "name": {
        "type": "String",
        "example": "John"
      }
    }
  },
  "itemCount": "{count, plural, =0{No items} =1{1 item} other{{count} items}}",
  "@itemCount": {
    "description": "Number of items",
    "placeholders": {
      "count": {
        "type": "int"
      }
    }
  }
}
```

──────────────────────────────────────────────────────────────
🔧 COMMANDES
──────────────────────────────────────────────────────────────

# Generate the localization files
flutter gen-l10n

# gen-l10n also reports ARB syntax errors
# List missing translations: add to l10n.yaml
#   untranslated-messages-file: untranslated.json

──────────────────────────────────────────────────────────────
🎯 PRIORITY ACTIONS
──────────────────────────────────────────────────────────────

1. [ ] Translate 3 missing keys into French (critical)
2. [ ] Translate 15 missing keys into German
3. [ ] Delete 3 unused keys
4. [ ] Convert 3 hardcoded texts into i18n keys
5. [ ] Update the Japanese translations (25 keys)
```

### Step 6: ARB Template

```json
// lib/l10n/app_en.arb
{
  "@@locale": "en",
  "@@last_modified": "2024-01-15T10:30:00Z",

  "appTitle": "My App",
  "@appTitle": {
    "description": "The title of the application"
  },

  "welcomeMessage": "Welcome, {userName}!",
  "@welcomeMessage": {
    "description": "Welcome message shown on home screen",
    "placeholders": {
      "userName": {
        "type": "String",
        "example": "John"
      }
    }
  },

  "itemsInCart": "{count, plural, =0{Your cart is empty} =1{1 item in cart} other{{count} items in cart}}",
  "@itemsInCart": {
    "description": "Shows number of items in shopping cart",
    "placeholders": {
      "count": {
        "type": "int",
        "format": "compact"
      }
    }
  },

  "orderDate": "Ordered on {date}",
  "@orderDate": {
    "description": "Shows when an order was placed",
    "placeholders": {
      "date": {
        "type": "DateTime",
        "format": "yMMMd"
      }
    }
  },

  "price": "{amount}",
  "@price": {
    "description": "Formatted price",
    "placeholders": {
      "amount": {
        "type": "double",
        "format": "currency",
        "optionalParameters": {
          "symbol": "€",
          "decimalDigits": 2
        }
      }
    }
  }
}
```
