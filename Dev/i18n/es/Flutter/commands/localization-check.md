---
description: Verificación de traducciones
argument-hint: [arguments]
---

# Verificación de Traducciones

Eres un desarrollador Flutter senior. Debes verificar la completitud y la coherencia de las traducciones (i18n) del proyecto.

## Argumentos
$ARGUMENTS

Argumentos:
- (Opcional) Idioma a verificar (p. ej.: `fr`, `en`, `all`)

Ejemplo: `/bear-flutter:localization-check all`

## Modo Plan

> El modo plan se activa automáticamente cuando el alcance abarca varios módulos o requiere una investigación transversal.

## MISIÓN

### Paso 1: Identificar la configuración i18n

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

### Paso 2: Analizar los archivos ARB

```bash
# Listar los archivos de traducción
ls -la lib/l10n/

# Generar los archivos Dart
flutter gen-l10n
```

### Paso 3: Verificar las claves

```dart
// Script de verificación (ejecutar manualmente o mediante un test)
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

  // Encontrar el idioma de referencia (template)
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

### Paso 4: Verificar el uso

```bash
# Buscar las cadenas hardcodeadas
grep -rn "Text('" lib/ --include="*.dart" | grep -v "AppLocalizations"
grep -rn 'Text("' lib/ --include="*.dart" | grep -v "AppLocalizations"

# Buscar los usos correctos
grep -rn "AppLocalizations.of(context)" lib/ --include="*.dart"
grep -rn "context.l10n" lib/ --include="*.dart"  # Si hay extensión
```

### Paso 5: Generar el informe

```
══════════════════════════════════════════════════════════════
🌍 INFORME DE LOCALIZACIÓN
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
📊 RESUMEN
──────────────────────────────────────────────────────────────

| Idioma | Claves | Completitud | Estado |
|--------|------|------------|--------|
| en (ref) | 145 | 100% | ✅ |
| fr | 142 | 98% | ⚠️ |
| de | 130 | 90% | ⚠️ |
| es | 145 | 100% | ✅ |
| ja | 120 | 83% | ❌ |

──────────────────────────────────────────────────────────────
❌ CLAVES FALTANTES
──────────────────────────────────────────────────────────────

### fr (3 claves faltantes)

| Clave | Valor EN | Prioridad |
|-----|-----------|----------|
| `orderCancelled` | "Order cancelled" | Alta |
| `paymentFailed` | "Payment failed" | Alta |
| `retryButton` | "Retry" | Media |

### de (15 claves faltantes)

| Clave | Valor EN | Prioridad |
|-----|-----------|----------|
| `settingsTitle` | "Settings" | Alta |
| `profileSection` | "Profile" | Media |
| ... | ... | ... |

### ja (25 claves faltantes)

[Lista completa en el archivo report_ja.md]

──────────────────────────────────────────────────────────────
⚠️ CLAVES NO UTILIZADAS
──────────────────────────────────────────────────────────────

Las siguientes claves están definidas pero no se usan en el código:

| Clave | Idiomas | Acción |
|-----|---------|--------|
| `oldFeatureTitle` | en, fr, de | ¿Eliminar? |
| `deprecatedMessage` | en, fr | ¿Eliminar? |
| `testKey` | en | Eliminar |

──────────────────────────────────────────────────────────────
🔍 TEXTOS HARDCODEADOS
──────────────────────────────────────────────────────────────

Archivos con textos potencialmente sin traducir:

| Archivo | Línea | Texto |
|---------|-------|-------|
| lib/screens/home.dart | 45 | `Text('Welcome')` |
| lib/widgets/header.dart | 23 | `Text("Loading...")` |
| lib/screens/error.dart | 12 | `Text('An error occurred')` |

──────────────────────────────────────────────────────────────
📝 BUENAS PRÁCTICAS
──────────────────────────────────────────────────────────────

### Extensión recomendada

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

### Formato de las claves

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

# Generar los archivos de localización
flutter gen-l10n

# gen-l10n también señala los errores de sintaxis ARB
# Listar las traducciones faltantes: añadir en l10n.yaml
#   untranslated-messages-file: untranslated.json

──────────────────────────────────────────────────────────────
🎯 ACCIONES PRIORITARIAS
──────────────────────────────────────────────────────────────

1. [ ] Traducir 3 claves faltantes al francés (crítico)
2. [ ] Traducir 15 claves faltantes al alemán
3. [ ] Eliminar 3 claves no utilizadas
4. [ ] Convertir 3 textos hardcodeados en claves i18n
5. [ ] Actualizar las traducciones japonesas (25 claves)
```

### Paso 6: Plantilla ARB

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
