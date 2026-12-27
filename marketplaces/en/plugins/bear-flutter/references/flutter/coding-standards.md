# Flutter/Dart Coding Standards

## Core Principle

Follow **Effective Dart**: the official guide for Dart style and best practices.

References:
- [Effective Dart: Style](https://dart.dev/guides/language/effective-dart/style)
- [Effective Dart: Documentation](https://dart.dev/guides/language/effective-dart/documentation)
- [Effective Dart: Usage](https://dart.dev/guides/language/effective-dart/usage)
- [Effective Dart: Design](https://dart.dev/guides/language/effective-dart/design)

---

## Naming Conventions

### 1. Files and Folders

**Rule**: `snake_case` for all files and folders.

```
✅ GOOD
lib/features/user_profile/presentation/pages/edit_profile_page.dart
lib/core/utils/string_validators.dart
test/features/authentication/auth_bloc_test.dart

❌ BAD
lib/features/UserProfile/presentation/pages/EditProfilePage.dart
lib/core/utils/StringValidators.dart
test/features/authentication/authBlocTest.dart
```

**Exceptions**:
- README.md, CHANGELOG.md (Markdown conventions)
- Makefile, Dockerfile (Unix conventions)

### 2. Classes, Enums, Typedefs, Extensions

**Rule**: `UpperCamelCase` (PascalCase)

```dart
✅ GOOD
class UserProfile {}
class HttpClient {}
enum OrderStatus { pending, confirmed, shipped }
typedef ValidationCallback = bool Function(String);
extension StringExtension on String {}
mixin NetworkMixin {}

❌ BAD
class userProfile {}
class HTTPClient {}  // Unless it's a standard acronym (HTTP, URL, ID)
enum orderStatus {}
typedef validationCallback = bool Function(String);
```

**Acronyms**: Treat as normal words

```dart
✅ GOOD
class HttpRequest {}
class ApiClient {}
class DbHelper {}
class IoUtils {}

❌ BAD
class HTTPRequest {}
class APIClient {}
class DBHelper {}
class IOUtils {}
```

### 3. Variables, Functions, Parameters

**Rule**: `lowerCamelCase`

```dart
✅ GOOD
String userName;
int itemCount;
void calculateTotalPrice() {}
final isAuthenticated = true;
const maxRetryAttempts = 3;

❌ BAD
String user_name;
int ItemCount;
void CalculateTotalPrice() {}
final IsAuthenticated = true;
const MAX_RETRY_ATTEMPTS = 3;
```

### 4. Constants

**Rule**: Let `dart format` manage trailing commas; do not place them by hand.

```dart
✅ GOOD
const defaultTimeout = Duration(seconds: 30);
const apiBaseUrl = 'https://api.example.com';
const maxFileSize = 5 * 1024 * 1024; // 5 MB

// In a class
class ApiConstants {
  static const baseUrl = 'https://api.example.com';
  static const timeout = Duration(seconds: 30);
}

❌ BAD
const DEFAULT_TIMEOUT = Duration(seconds: 30);
const API_BASE_URL = 'https://api.example.com';
const MAX_FILE_SIZE = 5 * 1024 * 1024;
```

### 5. Private Members

**Rule**: Prefix with underscore `_`

```dart
✅ GOOD
class MyClass {
  String _privateField;

  void _privateMethod() {}

  String get _privateGetter => _privateField;
}

// Internal package files
lib/src/_internal_helper.dart

❌ BAD
class MyClass {
  String privateField; // Not private!

  void privateMethod() {} // Public!
}
```

---

## Formatting and Style

### 1. Line Length

**Rule**: Maximum 80 characters per line.

```dart
✅ GOOD
final user = User(
  id: '123',
  name: 'John Doe',
  email: 'john@example.com',
  phoneNumber: '+33612345678',
);

❌ BAD
final user = User(id: '123', name: 'John Doe', email: 'john@example.com', phoneNumber: '+33612345678');
```

**Configuration**: `analysis_options.yaml` or IDE settings

```
formatter:
  page_width: 80
```

### 2. Indentation

**Rule**: 2 spaces (NO tabs).

```dart
✅ GOOD
class MyClass {
  void myMethod() {
    if (condition) {
      doSomething();
    }
  }
}

❌ BAD
class MyClass {
    void myMethod() {  // 4 spaces
        if (condition) {
            doSomething();
        }
    }
}
```

### 3. Braces

**Rule**: Always use braces, even for single lines.

```dart
✅ GOOD
if (condition) {
  doSomething();
}

for (var item in items) {
  print(item);
}

❌ BAD
if (condition)
  doSomething();

for (var item in items) print(item);
```

### 4. Trailing Commas

**Rule**: Always add trailing comma for multi-line lists.

```dart
✅ GOOD
final colors = [
  Colors.red,
  Colors.blue,
  Colors.green,
]; // Added by the formatter when the list is split over several lines

Widget build(BuildContext context) {
  return Column(
    children: [
      Text('Line 1'),
      Text('Line 2'),
      Text('Line 3'),
    ], // Added by the formatter when the list is split over several lines
  );
}

❌ BAD
final colors = [
  Colors.red,
  Colors.blue,
  Colors.green // Hand-made layout: dart format will rewrite it
];
```

**Note**: Since Dart 3.7 the formatter adds and removes trailing commas itself, based on the page width.

---

## Code Organization

### 1. Order of members in a class

**Recommended rule**:

```dart
class MyClass {
  // 1. Static constants
  static const defaultValue = 42;

  // 2. Static fields
  static int instanceCount = 0;

  // 3. Instance fields (public, then private)
  final String id;
  final String name;
  String? _cachedValue;

  // 4. Constructors
  MyClass({
    required this.id,
    required this.name,
  }) {
    instanceCount++;
  }

  // 5. Named constructors
  MyClass.empty() : this(id: '', name: '');

  // 6. Getters/Setters
  String get displayName => name.toUpperCase();

  set value(String val) => _cachedValue = val;

  // 7. Public methods
  void doSomething() {
    _helperMethod();
  }

  // 8. Private methods
  void _helperMethod() {
    // ...
  }

  // 9. Overrides (toString, hashCode, etc.)
  @override
  String toString() => 'MyClass($id, $name)';
}
```

### 2. Imports

**Rule**: Organize in 3 groups separated by a blank line.

```dart
✅ GOOD
// 1. Dart core
import 'dart:async';
import 'dart:convert';

// 2. External packages
import 'package:dio/dio.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:material_ui/material_ui.dart';

// 3. Internal imports (relative)
import '../../core/utils/validators.dart';
import '../domain/entities/user.dart';
import 'widgets/user_card.dart';

❌ BAD
import 'package:material_ui/material_ui.dart';
import '../domain/entities/user.dart';
import 'dart:async';
import 'package:dio/dio.dart';
```

**Automate**: the IDE "Organize Imports" action or `dart fix --apply` sorts them.

```bash
dart format lib/
```

### 3. Exports

**Rule**: Create barrel files for grouped exports.

```dart
// lib/features/authentication/authentication.dart
export 'domain/entities/user.dart';
export 'domain/repositories/auth_repository.dart';
export 'domain/usecases/login.dart';
export 'domain/usecases/logout.dart';

export 'presentation/bloc/auth_bloc.dart';
export 'presentation/pages/login_page.dart';

// Usage elsewhere
import 'package:myapp/features/authentication/authentication.dart';

// Instead of multiple imports
import 'package:myapp/features/authentication/domain/entities/user.dart';
import 'package:myapp/features/authentication/domain/repositories/auth_repository.dart';
// ...
```

---

## Flutter Widgets

### 1. Prefer `const` constructors

**Rule**: Always use `const` when the widget is immutable.

```dart
✅ GOOD
class MyWidget extends StatelessWidget {
  const MyWidget({super.key}); // const constructor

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

// Usage
const MyWidget() // const at the call site too

❌ BAD
class MyWidget extends StatelessWidget {
  MyWidget({super.key}); // Not const

  @override
  Widget build(BuildContext context) {
    return Column( // Not const
      children: [
        Text('Static text'),
        SizedBox(height: 16),
        Icon(Icons.home),
      ],
    );
  }
}
```

**Why**: `const` lets Flutter reuse the widget instead of rebuilding it.

### 2. Extract widgets rather than methods

**Rule**: Create separate widgets rather than methods returning widgets.

```dart
✅ GOOD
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

❌ BAD
class MyPage extends StatelessWidget {
  const MyPage({super.key});

  Widget _buildHeader() { // Method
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

**Why**:
- Separate widgets can use `const`
- Better performance (Flutter can optimize)
- Easier to test
- Hot reload works better

### 3. Key parameter first

**Rule**: Always put `key` as the first parameter.

```dart
✅ GOOD
class MyWidget extends StatelessWidget {
  const MyWidget({
    super.key, // Always first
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

❌ BAD
class MyWidget extends StatelessWidget {
  const MyWidget({
    required this.title,
    super.key, // Not first
    required this.onTap,
  });

  // ...
}
```

### 4. Required vs Optional parameters

**Rule**:
- `required` for mandatory parameters
- Named parameters beyond 2 parameters
- Optional with `?` or a default value

```dart
✅ GOOD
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

// Usage
UserCard(
  user: currentUser,
  onTap: () => navigate(),
  backgroundColor: Colors.blue,
)

❌ BAD
class UserCard extends StatelessWidget {
  UserCard(
    this.user, // Positional
    this.onTap, // Positional
    [this.showAvatar = true], // Optional positional
  );

  final User user;
  final VoidCallback onTap;
  final bool showAvatar;

  // ...
}

// Usage - unclear
UserCard(currentUser, () => navigate(), false)
```

---

## Types and Inference

### 1. Type inference

**Rule**: Let Dart infer obvious types, annotate complex ones.

```dart
✅ GOOD
// Obvious inference
var name = 'John'; // obviously a String
var count = 42; // obviously an int
final items = <String>[]; // Explicit type for an empty collection
const timeout = Duration(seconds: 30); // Obvious type

// Annotation for clarity
List<Map<String, dynamic>> complexData = [];
Future<Either<Failure, User>> result = fetchUser();

// Parameters and return types: always annotate
String formatName(String name) {
  return name.toUpperCase();
}

❌ BAD
String name = 'John'; // Verbose
int count = 42; // Verbose
var items = []; // Unclear type
var timeout = Duration(seconds: 30); // OK but const is better

// No annotation
formatName(name) { // Missing return type
  return name.toUpperCase();
}
```

### 2. Nullable types

**Rule**: Use null safety explicitly.

```dart
✅ GOOD
// Explicitly nullable
String? userName; // May be null
int? age; // May be null

// Non-nullable
String email = 'default@example.com';
int count = 0;

// Handling null
void displayUser(String? name) {
  // 1. Null check
  if (name != null) {
    print(name.toUpperCase());
  }

  // 2. Null-aware operator
  print(name?.toUpperCase());

  // 3. Null coalescing
  print(name ?? 'Anonymous');

  // 4. Null assertion (dangerous - avoid)
  print(name!.toUpperCase()); // ⚠️ Crashes if null
}

❌ BAD
// Nullable type for no reason
String? email = 'test@example.com'; // Should be non-nullable

// Abusive null assertion
void displayUser(String? name) {
  print(name!.toUpperCase()); // ⚠️ Bad practice
}
```

### 3. Collections

**Rule**: State the type for empty collections, infer it for initialized ones.

```dart
✅ GOOD
// Empty collections: explicit type
final List<String> names = [];
final Map<String, int> scores = {};
final Set<int> uniqueIds = {};

// Initialized collections: inference
final names = ['Alice', 'Bob', 'Charlie'];
final scores = {'Alice': 100, 'Bob': 90};
final uniqueIds = {1, 2, 3};

// With const
const emptyList = <String>[];
const colors = [Colors.red, Colors.blue];

❌ BAD
// Missing type for an empty collection
final names = []; // dynamic type!
final scores = {}; // Map<dynamic, dynamic>!

// Verbose type where inference is enough
final List<String> names = ['Alice', 'Bob'];
```

---

## Documentation and Comments

### 1. Dartdoc for public APIs

**Rule**: Document every public class, method and property.

```dart
✅ GOOD
/// Manages user authentication.
///
/// This class provides methods to sign users in and out,
/// and to manage the state of their session.
///
/// Example:
/// ```dart
/// final authService = AuthService();
/// final user = await authService.login('email@example.com', 'password');
/// ```
class AuthService {
  /// Signs a user in with an email and a password.
  ///
  /// Returns a [User] on success.
  ///
  /// Throws [AuthException] if the credentials are invalid.
  Future<User> login(String email, String password) async {
    // Implementation
  }

  /// Signs the current user out.
  ///
  /// Clears the session token and redirects to the login screen.
  Future<void> logout() async {
    // Implementation
  }
}

❌ BAD
// No documentation
class AuthService {
  Future<User> login(String email, String password) async {
    // ...
  }
}

// Badly formatted comment
// This method logs in the user
Future<User> login(String email, String password) async {
  // ...
}
```

**Dartdoc format**:
- `///` for documentation (not `//` or `/* */`)
- First line = short summary
- Details after a blank line
- Code examples with ` ```dart ... ``` `
- References with `[ClassName]` or `[methodName]`

### 2. Internal comments

**Rule**: Explain the "why", not the "what".

```dart
✅ GOOD
// SHA-256 to check file integrity: MD5 collisions can be forged
// (passwords need a slow hash such as Argon2id, computed server-side)
final checksum = sha256.convert(fileBytes);

// Retry on failure because the API may be temporarily unavailable
for (var i = 0; i < maxRetries; i++) {
  try {
    return await apiCall();
  } catch (e) {
    if (i == maxRetries - 1) rethrow;
  }
}

❌ BAD
// Compute a hash
final checksum = sha256.convert(fileBytes);

// Loop 3 times
for (var i = 0; i < 3; i++) {
  // Call the API
  apiCall();
}
```

### 3. TODO and FIXME

**Rule**: Use standard tags with context.

```dart
✅ GOOD
// TODO(john): Implement client-side email validation
// Issue: https://github.com/org/repo/issues/123

// FIXME: Possible race condition with two simultaneous requests
// A mutex or a queue is needed

// HACK: Temporary workaround for a bug in package xxx v1.2.3
// Remove once the package is fixed

❌ BAD
// TODO fix this
// fixme
// This doesn't work properly
```

---

## Error Handling

### 1. Specific exceptions

**Rule**: Create custom exceptions rather than throwing a String.

```dart
✅ GOOD
class ValidationException implements Exception {
  final String message;
  final String field;

  ValidationException(this.message, {required this.field});

  @override
  String toString() => 'ValidationException: $message (field: $field)';
}

// Usage
if (email.isEmpty) {
  throw ValidationException('Email cannot be empty', field: 'email');
}

// Specific catch
try {
  validate(email);
} on ValidationException catch (e) {
  print('Validation error on ${e.field}: ${e.message}');
} catch (e) {
  print('Unexpected error: $e');
}

❌ BAD
if (email.isEmpty) {
  throw 'Email cannot be empty'; // throw String
}

// Generic catch
try {
  validate(email);
} catch (e) {
  // Error types cannot be told apart
  print('Error: $e');
}
```

### 2. Either<Failure, Success> pattern

**Rule**: For business logic, prefer Either over throw.

```dart
✅ GOOD
import 'package:fpdart/fpdart.dart';

// Define the Failures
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

// The use case returns an Either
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

// Usage
final result = await login(email, password);
result.fold(
  (failure) => showError(failure.message),
  (user) => navigateToHome(user),
);

❌ BAD
Future<User> login(String email, String password) async {
  if (email.isEmpty) {
    throw Exception('Email cannot be empty'); // Generic exception
  }

  return await api.login(email, password); // Uncaught exception
}

// Usage - no distinction between error types
try {
  final user = await login(email, password);
  navigateToHome(user);
} catch (e) {
  // Every case handled the same way
  showError(e.toString());
}
```

---

## Dart Extensions

**Rule**: Use extensions to add utility methods.

```dart
✅ GOOD
// lib/core/extensions/string_extension.dart

extension StringExtension on String {
  /// Checks whether the string is a valid email
  bool get isValidEmail {
    final emailRegex = RegExp(r'^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$');
    return emailRegex.hasMatch(this);
  }

  /// Capitalizes the first letter
  String get capitalize {
    if (isEmpty) {
      return this;
    }
    return '${this[0].toUpperCase()}${substring(1)}';
  }

  /// Truncates to a maximum length with an ellipsis
  String truncate(int maxLength, {String ellipsis = '...'}) {
    if (length <= maxLength) {
      return this;
    }
    return '${substring(0, maxLength - ellipsis.length)}$ellipsis';
  }
}

// Usage
final email = 'test@example.com';
if (email.isValidEmail) {
  print('Valid!');
}

final name = 'john'.capitalize; // 'John'
final long = 'Very long text'.truncate(10); // 'Very lo...'

❌ BAD
// Class with static methods
class StringUtils {
  static bool isValidEmail(String value) {
    // ...
  }

  static String capitalize(String value) {
    // ...
  }
}

// Less ergonomic usage
if (StringUtils.isValidEmail(email)) {
  // ...
}

final name = StringUtils.capitalize('john');
```

**Extensions on BuildContext**:

```dart
// lib/core/extensions/build_context_extension.dart

extension BuildContextExtension on BuildContext {
  /// Returns the ThemeData
  ThemeData get theme => Theme.of(this);

  /// Returns the ColorScheme
  ColorScheme get colorScheme => theme.colorScheme;

  /// Returns the MediaQuery data
  MediaQueryData get mediaQuery => MediaQuery.of(this);

  /// Returns the screen width
  double get screenWidth => mediaQuery.size.width;

  /// Returns the screen height
  double get screenHeight => mediaQuery.size.height;

  /// Checks whether dark mode is active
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

  /// Show a SnackBar
  void showSnackBar(String message) {
    ScaffoldMessenger.of(this).showSnackBar(
      SnackBar(content: Text(message)),
    );
  }
}

// Usage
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

## Asynchrony and Futures

### 1. async/await rather than then/catchError

**Rule**: Prefer async/await for readability.

```dart
✅ GOOD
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

// Usage
try {
  final user = await fetchUser('123');
  print(user.name);
} catch (e) {
  print('Failed to fetch user');
}

❌ BAD
Future<User> fetchUser(String id) {
  return dio.get<Map<String, dynamic>>('/users/$id').then((response) {
    return User.fromJson(response.data!);
  }).catchError((e) {
    print('Error: $e');
    throw e;
  });
}

// Usage
fetchUser('123').then((user) {
  print(user.name);
}).catchError((e) {
  print('Failed to fetch user');
});
```

### 2. FutureOr for flexibility

**Rule**: Use `FutureOr<T>` when the result can be sync or async.

```dart
✅ GOOD
import 'dart:async';

FutureOr<String> getData(bool fromCache) {
  if (fromCache) {
    return 'cached data'; // Synchronous
  } else {
    return Future.delayed(
      const Duration(seconds: 1),
      () => 'fresh data',
    ); // Asynchronous
  }
}

// Uniform usage
final data = await getData(false);
```

---

## Linter Summary

**Recommended configuration**: `analysis_options.yaml`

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
    # Style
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

    # Errors
    - avoid_dynamic_calls
    - avoid_slow_async_io
    - avoid_type_to_string
    - cancel_subscriptions
    - close_sinks
    - valid_regexps

    # Best practices
    - avoid_bool_literals_in_conditional_expressions
    - avoid_catching_errors
    - avoid_field_initializers_in_const_classes
    - prefer_collection_literals
    - prefer_constructors_over_static_methods
    - prefer_if_null_operators
    - prefer_null_aware_operators
    - use_build_context_synchronously
```

**Verification**:

```bash
# Analyze the code
flutter analyze

# Format automatically
dart format lib/ test/

# Fix the auto-fixable issues
dart fix --apply
```

---

*These standards ensure consistent, readable, and maintainable code in any Flutter project.*
