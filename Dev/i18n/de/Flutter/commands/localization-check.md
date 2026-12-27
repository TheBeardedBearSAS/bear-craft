---
description: Prüfung der Übersetzungen
argument-hint: [arguments]
---

# Prüfung der Übersetzungen

Du bist ein Senior-Flutter-Entwickler. Du musst die Vollständigkeit und Konsistenz der Übersetzungen (i18n) des Projekts prüfen.

## Argumente
$ARGUMENTS

Argumente:
- (Optional) Zu prüfende Sprache (z. B. `fr`, `en`, `all`)

Beispiel: `/bear-flutter:localization-check all`

## Plan-Modus

> Der Plan-Modus wird automatisch aktiviert, wenn der Umfang mehrere Module umfasst oder eine modulübergreifende Untersuchung erfordert.

## MISSION

### Schritt 1: Die i18n-Konfiguration ermitteln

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

### Schritt 2: Die ARB-Dateien analysieren

```bash
# Übersetzungsdateien auflisten
ls -la lib/l10n/

# Dart-Dateien generieren
flutter gen-l10n
```

### Schritt 3: Die Schlüssel prüfen

```dart
// Prüfskript (manuell oder über einen Test ausführen)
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

  // Referenzsprache (Template) ermitteln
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

### Schritt 4: Die Verwendung prüfen

```bash
# Fest codierte Zeichenketten suchen
grep -rn "Text('" lib/ --include="*.dart" | grep -v "AppLocalizations"
grep -rn 'Text("' lib/ --include="*.dart" | grep -v "AppLocalizations"

# Korrekte Verwendungen suchen
grep -rn "AppLocalizations.of(context)" lib/ --include="*.dart"
grep -rn "context.l10n" lib/ --include="*.dart"  # Falls Extension vorhanden
```

### Schritt 5: Den Bericht erstellen

```
══════════════════════════════════════════════════════════════
🌍 LOKALISIERUNGSBERICHT
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
📊 ZUSAMMENFASSUNG
──────────────────────────────────────────────────────────────

| Sprache | Schlüssel | Vollständigkeit | Status |
|--------|------|------------|--------|
| en (ref) | 145 | 100% | ✅ |
| fr | 142 | 98% | ⚠️ |
| de | 130 | 90% | ⚠️ |
| es | 145 | 100% | ✅ |
| ja | 120 | 83% | ❌ |

──────────────────────────────────────────────────────────────
❌ FEHLENDE SCHLÜSSEL
──────────────────────────────────────────────────────────────

### fr (3 fehlende Schlüssel)

| Schlüssel | EN-Wert | Priorität |
|-----|-----------|----------|
| `orderCancelled` | "Order cancelled" | Hoch |
| `paymentFailed` | "Payment failed" | Hoch |
| `retryButton` | "Retry" | Mittel |

### de (15 fehlende Schlüssel)

| Schlüssel | EN-Wert | Priorität |
|-----|-----------|----------|
| `settingsTitle` | "Settings" | Hoch |
| `profileSection` | "Profile" | Mittel |
| ... | ... | ... |

### ja (25 fehlende Schlüssel)

[Vollständige Liste in der Datei report_ja.md]

──────────────────────────────────────────────────────────────
⚠️ UNGENUTZTE SCHLÜSSEL
──────────────────────────────────────────────────────────────

Die folgenden Schlüssel sind definiert, werden aber im Code nicht verwendet:

| Schlüssel | Sprachen | Aktion |
|-----|---------|--------|
| `oldFeatureTitle` | en, fr, de | Löschen? |
| `deprecatedMessage` | en, fr | Löschen? |
| `testKey` | en | Löschen |

──────────────────────────────────────────────────────────────
🔍 FEST CODIERTE TEXTE
──────────────────────────────────────────────────────────────

Dateien mit möglicherweise nicht übersetzten Texten:

| Datei | Zeile | Text |
|---------|-------|-------|
| lib/screens/home.dart | 45 | `Text('Welcome')` |
| lib/widgets/header.dart | 23 | `Text("Loading...")` |
| lib/screens/error.dart | 12 | `Text('An error occurred')` |

──────────────────────────────────────────────────────────────
📝 BEST PRACTICES
──────────────────────────────────────────────────────────────

### Empfohlene Extension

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

### Format der Schlüssel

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

# Lokalisierungsdateien generieren
flutter gen-l10n

# gen-l10n meldet auch ARB-Syntaxfehler
# Fehlende Übersetzungen auflisten: in l10n.yaml ergänzen
#   untranslated-messages-file: untranslated.json

──────────────────────────────────────────────────────────────
🎯 PRIORITÄRE MASSNAHMEN
──────────────────────────────────────────────────────────────

1. [ ] 3 fehlende Schlüssel ins Französische übersetzen (kritisch)
2. [ ] 15 fehlende Schlüssel ins Deutsche übersetzen
3. [ ] 3 ungenutzte Schlüssel löschen
4. [ ] 3 fest codierte Texte in i18n-Schlüssel umwandeln
5. [ ] Die japanischen Übersetzungen aktualisieren (25 Schlüssel)
```

### Schritt 6: ARB-Vorlage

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
