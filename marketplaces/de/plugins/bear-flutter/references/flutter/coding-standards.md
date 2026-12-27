# Flutter/Dart Coding-Standards

## Grundprinzip

Befolgen Sie **Effective Dart**: den offiziellen Leitfaden für Dart-Stil und Best Practices.

Referenzen:
- [Effective Dart: Style](https://dart.dev/guides/language/effective-dart/style)
- [Effective Dart: Documentation](https://dart.dev/guides/language/effective-dart/documentation)
- [Effective Dart: Usage](https://dart.dev/guides/language/effective-dart/usage)
- [Effective Dart: Design](https://dart.dev/guides/language/effective-dart/design)

---

## Namenskonventionen

### 1. Dateien und Ordner

**Regel**: `snake_case` für alle Dateien und Ordner.

```
✅ GUT
lib/features/user_profile/presentation/pages/edit_profile_page.dart
lib/core/utils/string_validators.dart
test/features/authentication/auth_bloc_test.dart

❌ SCHLECHT
lib/features/UserProfile/presentation/pages/EditProfilePage.dart
lib/core/utils/StringValidators.dart
test/features/authentication/authBlocTest.dart
```

**Ausnahmen**:
- README.md, CHANGELOG.md (Markdown-Konventionen)
- Makefile, Dockerfile (Unix-Konventionen)

### 2. Klassen, Enums, Typedefs, Extensions

**Regel**: `UpperCamelCase` (PascalCase)

```dart
✅ GUT
class UserProfile {}
class HttpClient {}
enum OrderStatus { pending, confirmed, shipped }
typedef ValidationCallback = bool Function(String);
extension StringExtension on String {}
mixin NetworkMixin {}

❌ SCHLECHT
class userProfile {}
class HTTPClient {}  // Außer bei einem gängigen Akronym (HTTP, URL, ID)
enum orderStatus {}
typedef validationCallback = bool Function(String);
```

**Akronyme**: Wie normale Wörter behandeln

```dart
✅ GUT
class HttpRequest {}
class ApiClient {}
class DbHelper {}
class IoUtils {}

❌ SCHLECHT
class HTTPRequest {}
class APIClient {}
class DBHelper {}
class IOUtils {}
```

### 3. Variablen, Funktionen, Parameter

**Regel**: `lowerCamelCase`

```dart
✅ GUT
String userName;
int itemCount;
void calculateTotalPrice() {}
final isAuthenticated = true;
const maxRetryAttempts = 3;

❌ SCHLECHT
String user_name;
int ItemCount;
void CalculateTotalPrice() {}
final IsAuthenticated = true;
const MAX_RETRY_ATTEMPTS = 3;
```

### 4. Konstanten

**Regel**: `dart format` die abschließenden Kommas verwalten lassen, nicht von Hand setzen.

```dart
✅ GUT
const defaultTimeout = Duration(seconds: 30);
const apiBaseUrl = 'https://api.example.com';
const maxFileSize = 5 * 1024 * 1024; // 5 MB

// In einer Klasse
class ApiConstants {
  static const baseUrl = 'https://api.example.com';
  static const timeout = Duration(seconds: 30);
}

❌ SCHLECHT
const DEFAULT_TIMEOUT = Duration(seconds: 30);
const API_BASE_URL = 'https://api.example.com';
const MAX_FILE_SIZE = 5 * 1024 * 1024;
```

### 5. Private Member

**Regel**: Mit Unterstrich `_` präfixen

```dart
✅ GUT
class MyClass {
  String _privateField;

  void _privateMethod() {}

  String get _privateGetter => _privateField;
}

// Paketinterne Dateien
lib/src/_internal_helper.dart

❌ SCHLECHT
class MyClass {
  String privateField; // Nicht privat!

  void privateMethod() {} // Öffentlich!
}
```

---

## Formatierung und Stil

### 1. Zeilenlänge

**Regel**: Höchstens 80 Zeichen pro Zeile.

```dart
✅ GUT
final user = User(
  id: '123',
  name: 'John Doe',
  email: 'john@example.com',
  phoneNumber: '+33612345678',
);

❌ SCHLECHT
final user = User(id: '123', name: 'John Doe', email: 'john@example.com', phoneNumber: '+33612345678');
```

**Konfiguration**: `analysis_options.yaml` oder IDE-Einstellungen

```
formatter:
  page_width: 80
```

### 2. Einrückung

**Regel**: 2 Leerzeichen (KEINE Tabs).

```dart
✅ GUT
class MyClass {
  void myMethod() {
    if (condition) {
      doSomething();
    }
  }
}

❌ SCHLECHT
class MyClass {
    void myMethod() {  // 4 Leerzeichen
        if (condition) {
            doSomething();
        }
    }
}
```

### 3. Geschweifte Klammern

**Regel**: Immer geschweifte Klammern verwenden, auch bei einzeiligen Anweisungen.

```dart
✅ GUT
if (condition) {
  doSomething();
}

for (var item in items) {
  print(item);
}

❌ SCHLECHT
if (condition)
  doSomething();

for (var item in items) print(item);
```

### 4. Trailing Commas

**Regel**: Bei mehrzeiligen Listen immer ein abschließendes Komma setzen.

```dart
✅ GUT
final colors = [
  Colors.red,
  Colors.blue,
  Colors.green,
]; // Vom Formatter ergänzt, wenn die Liste über mehrere Zeilen geht

Widget build(BuildContext context) {
  return Column(
    children: [
      Text('Line 1'),
      Text('Line 2'),
      Text('Line 3'),
    ], // Vom Formatter ergänzt, wenn die Liste über mehrere Zeilen geht
  );
}

❌ SCHLECHT
final colors = [
  Colors.red,
  Colors.blue,
  Colors.green // Manuelles Layout: dart format schreibt es um
];
```

**Hinweis**: Seit Dart 3.7 setzt und entfernt der Formatter abschließende Kommas selbst, abhängig von der Seitenbreite.

---

## Codeorganisation

### 1. Reihenfolge der Member in einer Klasse

**Empfohlene Regel**:

```dart
class MyClass {
  // 1. Statische Konstanten
  static const defaultValue = 42;

  // 2. Statische Felder
  static int instanceCount = 0;

  // 3. Instanzfelder (erst öffentliche, dann private)
  final String id;
  final String name;
  String? _cachedValue;

  // 4. Konstruktoren
  MyClass({
    required this.id,
    required this.name,
  }) {
    instanceCount++;
  }

  // 5. Benannte Konstruktoren
  MyClass.empty() : this(id: '', name: '');

  // 6. Getters/Setters
  String get displayName => name.toUpperCase();

  set value(String val) => _cachedValue = val;

  // 7. Öffentliche Methoden
  void doSomething() {
    _helperMethod();
  }

  // 8. Private Methoden
  void _helperMethod() {
    // ...
  }

  // 9. Overrides (toString, hashCode, etc.)
  @override
  String toString() => 'MyClass($id, $name)';
}
```

### 2. Imports

**Regel**: In 3 durch eine Leerzeile getrennte Gruppen gliedern.

```dart
✅ GUT
// 1. Dart core
import 'dart:async';
import 'dart:convert';

// 2. Externe Packages
import 'package:dio/dio.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:material_ui/material_ui.dart';

// 3. Interne Imports (relativ)
import '../../core/utils/validators.dart';
import '../domain/entities/user.dart';
import 'widgets/user_card.dart';

❌ SCHLECHT
import 'package:material_ui/material_ui.dart';
import '../domain/entities/user.dart';
import 'dart:async';
import 'package:dio/dio.dart';
```

**Automatisieren**: Die IDE-Aktion „Organize Imports“ oder `dart fix --apply` sortiert sie.

```bash
dart format lib/
```

### 3. Exports

**Regel**: Barrel-Dateien für gebündelte Exports anlegen.

```dart
// lib/features/authentication/authentication.dart
export 'domain/entities/user.dart';
export 'domain/repositories/auth_repository.dart';
export 'domain/usecases/login.dart';
export 'domain/usecases/logout.dart';

export 'presentation/bloc/auth_bloc.dart';
export 'presentation/pages/login_page.dart';

// Verwendung an anderer Stelle
import 'package:myapp/features/authentication/authentication.dart';

// Statt mehrerer Imports
import 'package:myapp/features/authentication/domain/entities/user.dart';
import 'package:myapp/features/authentication/domain/repositories/auth_repository.dart';
// ...
```

---

## Flutter-Widgets

### 1. `const`-Konstruktoren bevorzugen

**Regel**: Immer `const` verwenden, wenn das Widget unveränderlich ist.

```dart
✅ GUT
class MyWidget extends StatelessWidget {
  const MyWidget({super.key}); // const-Konstruktor

  @override
  Widget build(BuildContext context) {
    return const Column(
      children: [
        Text('Static text'),
        SizedBox(height: 16),
        Icon(Icons.home),
      ],
    );
  }
}

// Verwendung
const MyWidget() // const auch bei der Verwendung

❌ SCHLECHT
class MyWidget extends StatelessWidget {
  MyWidget({super.key}); // Nicht const

  @override
  Widget build(BuildContext context) {
    return Column( // Nicht const
      children: [
        Text('Static text'),
        SizedBox(height: 16),
        Icon(Icons.home),
      ],
    );
  }
}
```

**Warum**: Mit `const` kann Flutter das Widget wiederverwenden, statt es neu zu bauen.

### 2. Widgets statt Methoden extrahieren

**Regel**: Eigene Widgets erstellen statt Methoden, die Widgets zurückgeben.

```dart
✅ GUT
class MyPage extends StatelessWidget {
  const MyPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        const _Header(),
        const _Body(),
        const _Footer(),
      ],
    );
  }
}

class _Header extends StatelessWidget {
  const _Header();

  @override
  Widget build(BuildContext context) {
    return const Text('Header');
  }
}

❌ SCHLECHT
class MyPage extends StatelessWidget {
  const MyPage({super.key});

  Widget _buildHeader() { // Methode
    return const Text('Header');
  }

  Widget _buildBody() {
    return const Text('Body');
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        _buildHeader(),
        _buildBody(),
      ],
    );
  }
}
```

**Warum**:
- Eigene Widgets können `const` verwenden
- Bessere Performance (Flutter kann optimieren)
- Einfacher zu testen
- Hot Reload funktioniert besser

### 3. Der Parameter `key` zuerst

**Regel**: `key` immer als ersten Parameter angeben.

```dart
✅ GUT
class MyWidget extends StatelessWidget {
  const MyWidget({
    super.key, // Immer zuerst
    required this.title,
    required this.onTap,
    this.color,
  });

  final String title;
  final VoidCallback onTap;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    return Container();
  }
}

❌ SCHLECHT
class MyWidget extends StatelessWidget {
  const MyWidget({
    required this.title,
    super.key, // Nicht an erster Stelle
    required this.onTap,
  });

  // ...
}
```

### 4. Pflicht- und optionale Parameter

**Regel**:
- `required` für Pflichtparameter
- Benannte Parameter ab mehr als 2 Parametern
- Optional mit `?` oder Standardwert

```dart
✅ GUT
class UserCard extends StatelessWidget {
  const UserCard({
    super.key,
    required this.user,
    required this.onTap,
    this.showAvatar = true,
    this.backgroundColor,
  });

  final User user;
  final VoidCallback onTap;
  final bool showAvatar;
  final Color? backgroundColor;

  // ...
}

// Verwendung
UserCard(
  user: currentUser,
  onTap: () => navigate(),
  backgroundColor: Colors.blue,
)

❌ SCHLECHT
class UserCard extends StatelessWidget {
  UserCard(
    this.user, // Positionsparameter
    this.onTap, // Positionsparameter
    [this.showAvatar = true], // Optionaler Positionsparameter
  );

  final User user;
  final VoidCallback onTap;
  final bool showAvatar;

  // ...
}

// Unklare Verwendung
UserCard(currentUser, () => navigate(), false)
```

---

## Typen und Inferenz

### 1. Typinferenz

**Regel**: Offensichtliche Typen von Dart ableiten lassen, komplexe annotieren.

```dart
✅ GUT
// Offensichtliche Inferenz
var name = 'John'; // eindeutig ein String
var count = 42; // eindeutig ein int
final items = <String>[]; // Expliziter Typ für eine leere Collection
const timeout = Duration(seconds: 30); // Offensichtlicher Typ

// Annotation zur Klarheit
List<Map<String, dynamic>> complexData = [];
Future<Either<Failure, User>> result = fetchUser();

// Parameter und Rückgabewerte: immer annotieren
String formatName(String name) {
  return name.toUpperCase();
}

❌ SCHLECHT
String name = 'John'; // Weitschweifig
int count = 42; // Weitschweifig
var items = []; // Unklarer Typ
var timeout = Duration(seconds: 30); // In Ordnung, aber const ist besser

// Keine Annotation
formatName(name) { // Rückgabetyp fehlt
  return name.toUpperCase();
}
```

### 2. Nullable Typen

**Regel**: Null Safety explizit nutzen.

```dart
✅ GUT
// Explizit nullable
String? userName; // Kann null sein
int? age; // Kann null sein

// Nicht nullable
String email = 'default@example.com';
int count = 0;

// Umgang mit null
void displayUser(String? name) {
  // 1. Null-Prüfung
  if (name != null) {
    print(name.toUpperCase());
  }

  // 2. Null-aware-Operator
  print(name?.toUpperCase());

  // 3. Null-Coalescing
  print(name ?? 'Anonymous');

  // 4. Null-Assertion (gefährlich, vermeiden)
  print(name!.toUpperCase()); // ⚠️ Absturz bei null
}

❌ SCHLECHT
// Nullable Typ ohne Grund
String? email = 'test@example.com'; // Sollte nicht nullable sein

// Missbräuchliche Null-Assertion
void displayUser(String? name) {
  print(name!.toUpperCase()); // ⚠️ Schlechte Praxis
}
```

### 3. Collections

**Regel**: Bei leeren Collections den Typ angeben, bei initialisierten ableiten lassen.

```dart
✅ GUT
// Leere Collections: expliziter Typ
final List<String> names = [];
final Map<String, int> scores = {};
final Set<int> uniqueIds = {};

// Initialisierte Collections: Inferenz
final names = ['Alice', 'Bob', 'Charlie'];
final scores = {'Alice': 100, 'Bob': 90};
final uniqueIds = {1, 2, 3};

// Mit const
const emptyList = <String>[];
const colors = [Colors.red, Colors.blue];

❌ SCHLECHT
// Fehlender Typ bei leerer Collection
final names = []; // Typ dynamic!
final scores = {}; // Map<dynamic, dynamic>!

// Weitschweifiger Typ, obwohl die Inferenz genügt
final List<String> names = ['Alice', 'Bob'];
```

---

## Dokumentation und Kommentare

### 1. Dartdoc für öffentliche APIs

**Regel**: Alle öffentlichen Klassen, Methoden und Properties dokumentieren.

```dart
✅ GUT
/// Verwaltet die Authentifizierung der Benutzer.
///
/// Diese Klasse bietet Methoden zum An- und Abmelden
/// und zur Verwaltung des Sitzungszustands.
///
/// Beispiel:
/// ```dart
/// final authService = AuthService();
/// final user = await authService.login('email@example.com', 'password');
/// ```
class AuthService {
  /// Meldet einen Benutzer mit E-Mail und Passwort an.
  ///
  /// Gibt bei Erfolg einen [User] zurück.
  ///
  /// Wirft [AuthException], wenn die Zugangsdaten ungültig sind.
  Future<User> login(String email, String password) async {
    // Implementierung
  }

  /// Meldet den aktuellen Benutzer ab.
  ///
  /// Löscht das Sitzungstoken und leitet zum Anmeldebildschirm weiter.
  Future<void> logout() async {
    // Implementierung
  }
}

❌ SCHLECHT
// Keine Dokumentation
class AuthService {
  Future<User> login(String email, String password) async {
    // ...
  }
}

// Falsch formatierter Kommentar
// Diese Methode meldet den Benutzer an
Future<User> login(String email, String password) async {
  // ...
}
```

**Dartdoc-Format**:
- `///` für Dokumentation (nicht `//` oder `/* */`)
- Erste Zeile = kurze Zusammenfassung
- Details nach einer Leerzeile
- Codebeispiele mit ` ```dart ... ``` `
- Verweise mit `[ClassName]` oder `[methodName]`

### 2. Interne Kommentare

**Regel**: Das „Warum“ erklären, nicht das „Was“.

```dart
✅ GUT
// SHA-256 zur Prüfung der Dateiintegrität: MD5-Kollisionen lassen sich fälschen
// (Passwörter brauchen einen langsamen Hash wie Argon2id, serverseitig berechnet)
final checksum = sha256.convert(fileBytes);

// Bei Fehlern erneut versuchen, da die API vorübergehend ausfallen kann
for (var i = 0; i < maxRetries; i++) {
  try {
    return await apiCall();
  } catch (e) {
    if (i == maxRetries - 1) rethrow;
  }
}

❌ SCHLECHT
// Einen Hash berechnen
final checksum = sha256.convert(fileBytes);

// 3-mal wiederholen
for (var i = 0; i < 3; i++) {
  // Die API aufrufen
  apiCall();
}
```

### 3. TODO und FIXME

**Regel**: Standard-Tags mit Kontext verwenden.

```dart
✅ GUT
// TODO(john): Clientseitige E-Mail-Validierung implementieren
// Issue: https://github.com/org/repo/issues/123

// FIXME: Race Condition bei zwei gleichzeitigen Anfragen möglich
// Ein Mutex oder eine Queue ist nötig

// HACK: Vorübergehender Workaround für einen Bug im Package xxx v1.2.3
// Entfernen, sobald das Package korrigiert ist

❌ SCHLECHT
// TODO das reparieren
// fixme
// Das funktioniert nicht richtig
```

---

## Fehlerbehandlung

### 1. Spezifische Exceptions

**Regel**: Eigene Exceptions erstellen, statt einen String zu werfen.

```dart
✅ GUT
class ValidationException implements Exception {
  final String message;
  final String field;

  ValidationException(this.message, {required this.field});

  @override
  String toString() => 'ValidationException: $message (field: $field)';
}

// Verwendung
if (email.isEmpty) {
  throw ValidationException('Email cannot be empty', field: 'email');
}

// Spezifisches catch
try {
  validate(email);
} on ValidationException catch (e) {
  print('Validation error on ${e.field}: ${e.message}');
} catch (e) {
  print('Unexpected error: $e');
}

❌ SCHLECHT
if (email.isEmpty) {
  throw 'Email cannot be empty'; // wirft einen String
}

// Generisches catch
try {
  validate(email);
} catch (e) {
  // Fehlertypen lassen sich nicht unterscheiden
  print('Error: $e');
}
```

### 2. Either<Failure, Success>-Pattern

**Regel**: In der Geschäftslogik Either gegenüber throw bevorzugen.

```dart
✅ GUT
import 'package:fpdart/fpdart.dart';

// Die Failures definieren
abstract class Failure {
  final String message;
  const Failure(this.message);
}

class ValidationFailure extends Failure {
  const ValidationFailure(super.message);
}

class NetworkFailure extends Failure {
  const NetworkFailure(super.message);
}

class ServerFailure extends Failure {
  const ServerFailure(super.message);
}

// Der Use Case gibt ein Either zurück
Future<Either<Failure, User>> login(String email, String password) async {
  if (email.isEmpty) {
    return const Left(ValidationFailure('Email cannot be empty'));
  }

  try {
    final user = await api.login(email, password);
    return Right(user);
  } on NetworkException {
    return const Left(NetworkFailure('No internet connection'));
  } catch (e) {
    return Left(ServerFailure('Unexpected error: $e'));
  }
}

// Verwendung
final result = await login(email, password);
result.fold(
  (failure) => showError(failure.message),
  (user) => navigateToHome(user),
);

❌ SCHLECHT
Future<User> login(String email, String password) async {
  if (email.isEmpty) {
    throw Exception('Email cannot be empty'); // Generische Exception
  }

  return await api.login(email, password); // Nicht abgefangene Exception
}

// Verwendung: keine Unterscheidung der Fehlertypen
try {
  final user = await login(email, password);
  navigateToHome(user);
} catch (e) {
  // Alle Fälle werden gleich behandelt
  showError(e.toString());
}
```

---

## Dart-Extensions

**Regel**: Extensions nutzen, um Hilfsmethoden hinzuzufügen.

```dart
✅ GUT
// lib/core/extensions/string_extension.dart

extension StringExtension on String {
  /// Prüft, ob die Zeichenkette eine gültige E-Mail ist
  bool get isValidEmail {
    final emailRegex = RegExp(r'^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$');
    return emailRegex.hasMatch(this);
  }

  /// Schreibt den ersten Buchstaben groß
  String get capitalize {
    if (isEmpty) {
      return this;
    }
    return '${this[0].toUpperCase()}${substring(1)}';
  }

  /// Kürzt auf eine Maximallänge mit Auslassungspunkten
  String truncate(int maxLength, {String ellipsis = '...'}) {
    if (length <= maxLength) {
      return this;
    }
    return '${substring(0, maxLength - ellipsis.length)}$ellipsis';
  }
}

// Verwendung
final email = 'test@example.com';
if (email.isValidEmail) {
  print('Valid!');
}

final name = 'john'.capitalize; // 'John'
final long = 'Very long text'.truncate(10); // 'Very lo...'

❌ SCHLECHT
// Klasse mit statischen Methoden
class StringUtils {
  static bool isValidEmail(String value) {
    // ...
  }

  static String capitalize(String value) {
    // ...
  }
}

// Weniger ergonomische Verwendung
if (StringUtils.isValidEmail(email)) {
  // ...
}

final name = StringUtils.capitalize('john');
```

**Extensions auf BuildContext**:

```dart
// lib/core/extensions/build_context_extension.dart

extension BuildContextExtension on BuildContext {
  /// Gibt das ThemeData zurück
  ThemeData get theme => Theme.of(this);

  /// Gibt das ColorScheme zurück
  ColorScheme get colorScheme => theme.colorScheme;

  /// Gibt die MediaQuery-Daten zurück
  MediaQueryData get mediaQuery => MediaQuery.of(this);

  /// Gibt die Bildschirmbreite zurück
  double get screenWidth => mediaQuery.size.width;

  /// Gibt die Bildschirmhöhe zurück
  double get screenHeight => mediaQuery.size.height;

  /// Prüft, ob der Dunkelmodus aktiv ist
  bool get isDarkMode => theme.brightness == Brightness.dark;

  /// Navigation
  void push(Widget page) {
    Navigator.of(this).push(
      MaterialPageRoute<void>(builder: (_) => page),
    );
  }

  void pop<T>([T? result]) {
    Navigator.of(this).pop(result);
  }

  /// Eine SnackBar anzeigen
  void showSnackBar(String message) {
    ScaffoldMessenger.of(this).showSnackBar(
      SnackBar(content: Text(message)),
    );
  }
}

// Verwendung
Widget build(BuildContext context) {
  return Container(
    color: context.colorScheme.primary,
    width: context.screenWidth * 0.8,
    child: ElevatedButton(
      onPressed: () {
        context.showSnackBar('Success!');
        context.push(const NextPage());
      },
      child: const Text('Continue'),
    ),
  );
}
```

---

## Asynchronität und Futures

### 1. async/await statt then/catchError

**Regel**: Der Lesbarkeit halber async/await bevorzugen.

```dart
✅ GUT
Future<User> fetchUser(String id) async {
  try {
    final response = await dio.get<Map<String, dynamic>>('/users/$id');
    final user = User.fromJson(response.data!);
    return user;
  } catch (e) {
    print('Error: $e');
    rethrow;
  }
}

// Verwendung
try {
  final user = await fetchUser('123');
  print(user.name);
} catch (e) {
  print('Failed to fetch user');
}

❌ SCHLECHT
Future<User> fetchUser(String id) {
  return dio.get<Map<String, dynamic>>('/users/$id').then((response) {
    return User.fromJson(response.data!);
  }).catchError((e) {
    print('Error: $e');
    throw e;
  });
}

// Verwendung
fetchUser('123').then((user) {
  print(user.name);
}).catchError((e) {
  print('Failed to fetch user');
});
```

### 2. FutureOr für Flexibilität

**Regel**: `FutureOr<T>` verwenden, wenn das Ergebnis synchron oder asynchron sein kann.

```dart
✅ GUT
import 'dart:async';

FutureOr<String> getData(bool fromCache) {
  if (fromCache) {
    return 'cached data'; // Synchron
  } else {
    return Future.delayed(
      const Duration(seconds: 1),
      () => 'fresh data',
    ); // Asynchron
  }
}

// Einheitliche Verwendung
final data = await getData(false);
```

---

## Übersicht der Linter

**Empfohlene Konfiguration**: `analysis_options.yaml`

```yaml
include: package:flutter_lints/flutter.yaml

formatter:
  page_width: 80
  trailing_commas: automate

analyzer:
  exclude:
    - "**/*.g.dart"
    - "**/*.freezed.dart"

  errors:
    invalid_annotation_target: ignore

  language:
    strict-casts: true
    strict-inference: true
    strict-raw-types: true

linter:
  rules:
    # Stil
    - always_declare_return_types
    - always_put_control_body_on_new_line
    - always_put_required_named_parameters_first
    - prefer_relative_imports
    - avoid_print
    - avoid_returning_null_for_void
    - avoid_unnecessary_containers
    - avoid_web_libraries_in_flutter
    - prefer_const_constructors
    - prefer_const_constructors_in_immutables
    - prefer_const_declarations
    - prefer_const_literals_to_create_immutables
    - prefer_final_fields
    - prefer_final_in_for_each
    - prefer_final_locals
    - prefer_single_quotes
    - sort_child_properties_last
    - use_key_in_widget_constructors

    # Fehler
    - avoid_dynamic_calls
    - avoid_slow_async_io
    - avoid_type_to_string
    - cancel_subscriptions
    - close_sinks
    - valid_regexps

    # Bewährte Praktiken
    - avoid_bool_literals_in_conditional_expressions
    - avoid_catching_errors
    - avoid_field_initializers_in_const_classes
    - prefer_collection_literals
    - prefer_constructors_over_static_methods
    - prefer_if_null_operators
    - prefer_null_aware_operators
    - use_build_context_synchronously
```

**Überprüfung**:

```bash
# Code analysieren
flutter analyze

# Automatisch formatieren
dart format lib/ test/

# Automatisch behebbare Probleme korrigieren
dart fix --apply
```

---

*Diese Standards sorgen in jedem Flutter-Projekt für konsistenten, lesbaren und wartbaren Code.*
