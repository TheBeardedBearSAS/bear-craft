# Estándares de Codificación Flutter/Dart

## Principio Central

Seguir **Effective Dart**: la guía oficial para el estilo y las mejores prácticas de Dart.

Referencias:
- [Effective Dart: Style](https://dart.dev/guides/language/effective-dart/style)
- [Effective Dart: Documentation](https://dart.dev/guides/language/effective-dart/documentation)
- [Effective Dart: Usage](https://dart.dev/guides/language/effective-dart/usage)
- [Effective Dart: Design](https://dart.dev/guides/language/effective-dart/design)

---

## Convenciones de Nomenclatura

### 1. Archivos y Carpetas

**Regla**: `snake_case` para todos los archivos y carpetas.

```
✅ BUENO
lib/features/user_profile/presentation/pages/edit_profile_page.dart
lib/core/utils/string_validators.dart
test/features/authentication/auth_bloc_test.dart

❌ MALO
lib/features/UserProfile/presentation/pages/EditProfilePage.dart
lib/core/utils/StringValidators.dart
test/features/authentication/authBlocTest.dart
```

**Excepciones**:
- README.md, CHANGELOG.md (convenciones de Markdown)
- Makefile, Dockerfile (convenciones de Unix)

### 2. Clases, Enums, Typedefs, Extensiones

**Regla**: `UpperCamelCase` (PascalCase)

```dart
✅ BUENO
class UserProfile {}
class HttpClient {}
enum OrderStatus { pending, confirmed, shipped }
typedef ValidationCallback = bool Function(String);
extension StringExtension on String {}
mixin NetworkMixin {}

❌ MALO
class userProfile {}
class HTTPClient {}  // A menos que sea un acrónimo estándar (HTTP, URL, ID)
enum orderStatus {}
typedef validationCallback = bool Function(String);
```

**Acrónimos**: Tratar como palabras normales

```dart
✅ BUENO
class HttpRequest {}
class ApiClient {}
class DbHelper {}
class IoUtils {}

❌ MALO
class HTTPRequest {}
class APIClient {}
class DBHelper {}
class IOUtils {}
```

### 3. Variables, Funciones, Parámetros

**Regla**: `lowerCamelCase`

```dart
✅ BUENO
String userName;
int itemCount;
void calculateTotalPrice() {}
final isAuthenticated = true;
const maxRetryAttempts = 3;

❌ MALO
String user_name;
int ItemCount;
void CalculateTotalPrice() {}
final IsAuthenticated = true;
const MAX_RETRY_ATTEMPTS = 3;
```

### 4. Constantes

**Regla**: dejar que `dart format` gestione las comas finales, sin colocarlas a mano.

```dart
✅ BUENO
const defaultTimeout = Duration(seconds: 30);
const apiBaseUrl = 'https://api.example.com';
const maxFileSize = 5 * 1024 * 1024; // 5 MB

// En una clase
class ApiConstants {
  static const baseUrl = 'https://api.example.com';
  static const timeout = Duration(seconds: 30);
}

❌ MALO
const DEFAULT_TIMEOUT = Duration(seconds: 30);
const API_BASE_URL = 'https://api.example.com';
const MAX_FILE_SIZE = 5 * 1024 * 1024;
```

### 5. Miembros Privados

**Regla**: Prefijo con guion bajo `_`

```dart
✅ BUENO
class MyClass {
  String _privateField;

  void _privateMethod() {}

  String get _privateGetter => _privateField;
}

// Archivos internos del paquete
lib/src/_internal_helper.dart

❌ MALO
class MyClass {
  String privateField; // ¡No es privado!

  void privateMethod() {} // ¡Público!
}
```

---

## Formato y Estilo

### 1. Longitud de Línea

**Regla**: Máximo 80 caracteres por línea.

```dart
✅ BUENO
final user = User(
  id: '123',
  name: 'John Doe',
  email: 'john@example.com',
  phoneNumber: '+33612345678',
);

❌ MALO
final user = User(id: '123', name: 'John Doe', email: 'john@example.com', phoneNumber: '+33612345678');
```

**Configuración**: `analysis_options.yaml` o configuración del IDE

```
formatter:
  page_width: 80
```

### 2. Indentación

**Regla**: 2 espacios (NO tabulaciones).

```dart
✅ BUENO
class MyClass {
  void myMethod() {
    if (condition) {
      doSomething();
    }
  }
}

❌ MALO
class MyClass {
    void myMethod() {  // 4 espacios
        if (condition) {
            doSomething();
        }
    }
}
```

### 3. Llaves

**Regla**: Usar siempre llaves, incluso para líneas simples.

```dart
✅ BUENO
if (condition) {
  doSomething();
}

for (var item in items) {
  print(item);
}

❌ MALO
if (condition)
  doSomething();

for (var item in items) print(item);
```

### 4. Comas Finales

**Regla**: Agregar siempre coma final para listas multi-línea.

```dart
✅ BUENO
final colors = [
  Colors.red,
  Colors.blue,
  Colors.green,
]; // Añadida por el formateador cuando la lista ocupa varias líneas

Widget build(BuildContext context) {
  return Column(
    children: [
      Text('Line 1'),
      Text('Line 2'),
      Text('Line 3'),
    ], // Añadida por el formateador cuando la lista ocupa varias líneas
  );
}

❌ MALO
final colors = [
  Colors.red,
  Colors.blue,
  Colors.green // Formato manual: dart format lo reescribirá
];
```

**Nota**: desde Dart 3.7, el formateador añade y quita las comas finales según el ancho de página.

---

## Organización del código

### 1. Orden de los miembros en una clase

**Regla recomendada**:

```dart
class MyClass {
  // 1. Constantes estáticas
  static const defaultValue = 42;

  // 2. Campos estáticos
  static int instanceCount = 0;

  // 3. Campos de instancia (públicos y luego privados)
  final String id;
  final String name;
  String? _cachedValue;

  // 4. Constructores
  MyClass({
    required this.id,
    required this.name,
  }) {
    instanceCount++;
  }

  // 5. Constructores con nombre
  MyClass.empty() : this(id: '', name: '');

  // 6. Getters/Setters
  String get displayName => name.toUpperCase();

  set value(String val) => _cachedValue = val;

  // 7. Métodos públicos
  void doSomething() {
    _helperMethod();
  }

  // 8. Métodos privados
  void _helperMethod() {
    // ...
  }

  // 9. Overrides (toString, hashCode, etc.)
  @override
  String toString() => 'MyClass($id, $name)';
}
```

### 2. Imports

**Regla**: organizar en 3 grupos separados por una línea vacía.

```dart
✅ BUENO
// 1. Dart core
import 'dart:async';
import 'dart:convert';

// 2. Paquetes externos
import 'package:dio/dio.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:material_ui/material_ui.dart';

// 3. Imports internos (relativos)
import '../../core/utils/validators.dart';
import '../domain/entities/user.dart';
import 'widgets/user_card.dart';

❌ MALO
import 'package:material_ui/material_ui.dart';
import '../domain/entities/user.dart';
import 'dart:async';
import 'package:dio/dio.dart';
```

**Automatizar**: la acción «Organize Imports» del IDE o `dart fix --apply` los ordena.

```bash
dart format lib/
```

### 3. Exports

**Regla**: crear archivos barrel para agrupar los exports.

```dart
// lib/features/authentication/authentication.dart
export 'domain/entities/user.dart';
export 'domain/repositories/auth_repository.dart';
export 'domain/usecases/login.dart';
export 'domain/usecases/logout.dart';

export 'presentation/bloc/auth_bloc.dart';
export 'presentation/pages/login_page.dart';

// Uso en otros lugares
import 'package:myapp/features/authentication/authentication.dart';

// En lugar de múltiples imports
import 'package:myapp/features/authentication/domain/entities/user.dart';
import 'package:myapp/features/authentication/domain/repositories/auth_repository.dart';
// ...
```

---

## Widgets de Flutter

### 1. Preferir constructores `const`

**Regla**: usar siempre `const` cuando el widget sea inmutable.

```dart
✅ BUENO
class MyWidget extends StatelessWidget {
  const MyWidget({super.key}); // constructor const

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

// Uso
const MyWidget() // const también al usarlo

❌ MALO
class MyWidget extends StatelessWidget {
  MyWidget({super.key}); // Sin const

  @override
  Widget build(BuildContext context) {
    return Column( // Sin const
      children: [
        Text('Static text'),
        SizedBox(height: 16),
        Icon(Icons.home),
      ],
    );
  }
}
```

**Por qué**: `const` permite a Flutter reutilizar el widget en lugar de reconstruirlo.

### 2. Extraer widgets en lugar de métodos

**Regla**: crear widgets separados en lugar de métodos que devuelven widgets.

```dart
✅ BUENO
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

❌ MALO
class MyPage extends StatelessWidget {
  const MyPage({super.key});

  Widget _buildHeader() { // Método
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

**Por qué**:
- Los widgets separados pueden usar `const`
- Mejor rendimiento (Flutter puede optimizar)
- Más fáciles de probar
- El hot reload funciona mejor

### 3. El parámetro `key` primero

**Regla**: poner siempre `key` como primer parámetro.

```dart
✅ BUENO
class MyWidget extends StatelessWidget {
  const MyWidget({
    super.key, // Siempre primero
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

❌ MALO
class MyWidget extends StatelessWidget {
  const MyWidget({
    required this.title,
    super.key, // No está primero
    required this.onTap,
  });

  // ...
}
```

### 4. Parámetros obligatorios y opcionales

**Regla**:
- `required` para los parámetros obligatorios
- Parámetros con nombre a partir de 2 parámetros
- Opcional con `?` o un valor por defecto

```dart
✅ BUENO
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

// Uso
UserCard(
  user: currentUser,
  onTap: () => navigate(),
  backgroundColor: Colors.blue,
)

❌ MALO
class UserCard extends StatelessWidget {
  UserCard(
    this.user, // Posicional
    this.onTap, // Posicional
    [this.showAvatar = true], // Posicional opcional
  );

  final User user;
  final VoidCallback onTap;
  final bool showAvatar;

  // ...
}

// Uso poco claro
UserCard(currentUser, () => navigate(), false)
```

---

## Tipos e inferencia

### 1. Inferencia de tipos

**Regla**: dejar que Dart infiera los tipos evidentes y anotar los complejos.

```dart
✅ BUENO
// Inferencia evidente
var name = 'John'; // claramente un String
var count = 42; // claramente un int
final items = <String>[]; // Tipo explícito para una colección vacía
const timeout = Duration(seconds: 30); // Tipo evidente

// Anotación para mayor claridad
List<Map<String, dynamic>> complexData = [];
Future<Either<Failure, User>> result = fetchUser();

// Parámetros y retornos: anotar siempre
String formatName(String name) {
  return name.toUpperCase();
}

❌ MALO
String name = 'John'; // Verboso
int count = 42; // Verboso
var items = []; // Tipo poco claro
var timeout = Duration(seconds: 30); // Correcto, pero const es mejor

// Sin anotación
formatName(name) { // Falta el tipo de retorno
  return name.toUpperCase();
}
```

### 2. Tipos nulables

**Regla**: usar la null safety de forma explícita.

```dart
✅ BUENO
// Nulable explícito
String? userName; // Puede ser null
int? age; // Puede ser null

// No nulable
String email = 'default@example.com';
int count = 0;

// Gestión de null
void displayUser(String? name) {
  // 1. Comprobación de null
  if (name != null) {
    print(name.toUpperCase());
  }

  // 2. Operador null-aware
  print(name?.toUpperCase());

  // 3. Coalescencia de nulos
  print(name ?? 'Anonymous');

  // 4. Aserción no nula (peligrosa, evitar)
  print(name!.toUpperCase()); // ⚠️ Falla si es null
}

❌ MALO
// Tipo nulable sin motivo
String? email = 'test@example.com'; // Debería ser no nulable

// Aserción no nula abusiva
void displayUser(String? name) {
  print(name!.toUpperCase()); // ⚠️ Mala práctica
}
```

### 3. Colecciones

**Regla**: indicar el tipo en las colecciones vacías e inferirlo en las inicializadas.

```dart
✅ BUENO
// Colecciones vacías: tipo explícito
final List<String> names = [];
final Map<String, int> scores = {};
final Set<int> uniqueIds = {};

// Colecciones inicializadas: inferencia
final names = ['Alice', 'Bob', 'Charlie'];
final scores = {'Alice': 100, 'Bob': 90};
final uniqueIds = {1, 2, 3};

// Con const
const emptyList = <String>[];
const colors = [Colors.red, Colors.blue];

❌ MALO
// Falta el tipo en una colección vacía
final names = []; // ¡tipo dynamic!
final scores = {}; // ¡Map<dynamic, dynamic>!

// Tipo verboso cuando basta la inferencia
final List<String> names = ['Alice', 'Bob'];
```

---

## Documentación y comentarios

### 1. Dartdoc para las API públicas

**Regla**: documentar todas las clases, métodos y propiedades públicas.

```dart
✅ BUENO
/// Gestiona la autenticación de los usuarios.
///
/// Esta clase permite iniciar y cerrar la sesión de los usuarios
/// y gestionar el estado de su sesión.
///
/// Ejemplo:
/// ```dart
/// final authService = AuthService();
/// final user = await authService.login('email@example.com', 'password');
/// ```
class AuthService {
  /// Inicia la sesión de un usuario con correo y contraseña.
  ///
  /// Devuelve un [User] si tiene éxito.
  ///
  /// Lanza [AuthException] si las credenciales no son válidas.
  Future<User> login(String email, String password) async {
    // Implementación
  }

  /// Cierra la sesión del usuario actual.
  ///
  /// Borra el token de sesión y redirige a la pantalla de inicio de sesión.
  Future<void> logout() async {
    // Implementación
  }
}

❌ MALO
// Sin documentación
class AuthService {
  Future<User> login(String email, String password) async {
    // ...
  }
}

// Comentario mal formateado
// Este método inicia la sesión del usuario
Future<User> login(String email, String password) async {
  // ...
}
```

**Formato Dartdoc**:
- `///` para la documentación (no `//` ni `/* */`)
- Primera línea = resumen corto
- Detalles tras una línea vacía
- Ejemplos de código con ` ```dart ... ``` `
- Referencias con `[ClassName]` o `[methodName]`

### 2. Comentarios internos

**Regla**: explicar el «porqué», no el «qué».

```dart
✅ BUENO
// SHA-256 para verificar la integridad de un archivo: las colisiones MD5 se pueden forjar
// (una contraseña requiere un hash lento como Argon2id, calculado en el servidor)
final checksum = sha256.convert(fileBytes);

// Reintentar si falla, porque la API puede no estar disponible temporalmente
for (var i = 0; i < maxRetries; i++) {
  try {
    return await apiCall();
  } catch (e) {
    if (i == maxRetries - 1) rethrow;
  }
}

❌ MALO
// Calcular un hash
final checksum = sha256.convert(fileBytes);

// Repetir 3 veces
for (var i = 0; i < 3; i++) {
  // Llamar a la API
  apiCall();
}
```

### 3. TODO y FIXME

**Regla**: usar etiquetas estándar con contexto.

```dart
✅ BUENO
// TODO(john): implementar la validación del correo en el cliente
// Issue: https://github.com/org/repo/issues/123

// FIXME: posible condición de carrera con dos peticiones simultáneas
// Hace falta un mutex o una cola

// HACK: solución temporal para un bug del paquete xxx v1.2.3
// Eliminar cuando se corrija el paquete

❌ MALO
// TODO arreglar esto
// fixme
// Esto no funciona bien
```

---

## Gestión de errores

### 1. Excepciones específicas

**Regla**: crear excepciones propias en lugar de lanzar un String.

```dart
✅ BUENO
class ValidationException implements Exception {
  final String message;
  final String field;

  ValidationException(this.message, {required this.field});

  @override
  String toString() => 'ValidationException: $message (field: $field)';
}

// Uso
if (email.isEmpty) {
  throw ValidationException('Email cannot be empty', field: 'email');
}

// Catch específico
try {
  validate(email);
} on ValidationException catch (e) {
  print('Validation error on ${e.field}: ${e.message}');
} catch (e) {
  print('Unexpected error: $e');
}

❌ MALO
if (email.isEmpty) {
  throw 'Email cannot be empty'; // lanza un String
}

// Catch genérico
try {
  validate(email);
} catch (e) {
  // No se pueden distinguir los tipos de error
  print('Error: $e');
}
```

### 2. Patrón Either<Failure, Success>

**Regla**: en la lógica de negocio, preferir Either a throw.

```dart
✅ BUENO
import 'package:fpdart/fpdart.dart';

// Definir los Failures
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

// El use case devuelve un Either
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

// Uso
final result = await login(email, password);
result.fold(
  (failure) => showError(failure.message),
  (user) => navigateToHome(user),
);

❌ MALO
Future<User> login(String email, String password) async {
  if (email.isEmpty) {
    throw Exception('Email cannot be empty'); // Excepción genérica
  }

  return await api.login(email, password); // Excepción no capturada
}

// Uso: no distingue entre tipos de error
try {
  final user = await login(email, password);
  navigateToHome(user);
} catch (e) {
  // Todos los casos se tratan igual
  showError(e.toString());
}
```

---

## Extensiones de Dart

**Regla**: usar extensiones para añadir métodos utilitarios.

```dart
✅ BUENO
// lib/core/extensions/string_extension.dart

extension StringExtension on String {
  /// Comprueba si la cadena es un correo válido
  bool get isValidEmail {
    final emailRegex = RegExp(r'^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$');
    return emailRegex.hasMatch(this);
  }

  /// Pone en mayúscula la primera letra
  String get capitalize {
    if (isEmpty) {
      return this;
    }
    return '${this[0].toUpperCase()}${substring(1)}';
  }

  /// Trunca a una longitud máxima con puntos suspensivos
  String truncate(int maxLength, {String ellipsis = '...'}) {
    if (length <= maxLength) {
      return this;
    }
    return '${substring(0, maxLength - ellipsis.length)}$ellipsis';
  }
}

// Uso
final email = 'test@example.com';
if (email.isValidEmail) {
  print('Valid!');
}

final name = 'john'.capitalize; // 'John'
final long = 'Very long text'.truncate(10); // 'Very lo...'

❌ MALO
// Clase con métodos estáticos
class StringUtils {
  static bool isValidEmail(String value) {
    // ...
  }

  static String capitalize(String value) {
    // ...
  }
}

// Uso menos ergonómico
if (StringUtils.isValidEmail(email)) {
  // ...
}

final name = StringUtils.capitalize('john');
```

**Extensiones sobre BuildContext**:

```dart
// lib/core/extensions/build_context_extension.dart

extension BuildContextExtension on BuildContext {
  /// Devuelve el ThemeData
  ThemeData get theme => Theme.of(this);

  /// Devuelve el ColorScheme
  ColorScheme get colorScheme => theme.colorScheme;

  /// Devuelve los datos de MediaQuery
  MediaQueryData get mediaQuery => MediaQuery.of(this);

  /// Devuelve el ancho de la pantalla
  double get screenWidth => mediaQuery.size.width;

  /// Devuelve el alto de la pantalla
  double get screenHeight => mediaQuery.size.height;

  /// Comprueba si el modo oscuro está activo
  bool get isDarkMode => theme.brightness == Brightness.dark;

  /// Navegación
  void push(Widget page) {
    Navigator.of(this).push(
      MaterialPageRoute<void>(builder: (_) => page),
    );
  }

  void pop<T>([T? result]) {
    Navigator.of(this).pop(result);
  }

  /// Mostrar un SnackBar
  void showSnackBar(String message) {
    ScaffoldMessenger.of(this).showSnackBar(
      SnackBar(content: Text(message)),
    );
  }
}

// Uso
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

## Asincronía y Futures

### 1. async/await en lugar de then/catchError

**Regla**: preferir async/await por legibilidad.

```dart
✅ BUENO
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

// Uso
try {
  final user = await fetchUser('123');
  print(user.name);
} catch (e) {
  print('Failed to fetch user');
}

❌ MALO
Future<User> fetchUser(String id) {
  return dio.get<Map<String, dynamic>>('/users/$id').then((response) {
    return User.fromJson(response.data!);
  }).catchError((e) {
    print('Error: $e');
    throw e;
  });
}

// Uso
fetchUser('123').then((user) {
  print(user.name);
}).catchError((e) {
  print('Failed to fetch user');
});
```

### 2. FutureOr para mayor flexibilidad

**Regla**: usar `FutureOr<T>` cuando el resultado pueda ser síncrono o asíncrono.

```dart
✅ BUENO
import 'dart:async';

FutureOr<String> getData(bool fromCache) {
  if (fromCache) {
    return 'cached data'; // Síncrono
  } else {
    return Future.delayed(
      const Duration(seconds: 1),
      () => 'fresh data',
    ); // Asíncrono
  }
}

// Uso uniforme
final data = await getData(false);
```

---

## Resumen de los linters

**Configuración recomendada**: `analysis_options.yaml`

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
    # Estilo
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

    # Errores
    - avoid_dynamic_calls
    - avoid_slow_async_io
    - avoid_type_to_string
    - cancel_subscriptions
    - close_sinks
    - valid_regexps

    # Buenas prácticas
    - avoid_bool_literals_in_conditional_expressions
    - avoid_catching_errors
    - avoid_field_initializers_in_const_classes
    - prefer_collection_literals
    - prefer_constructors_over_static_methods
    - prefer_if_null_operators
    - prefer_null_aware_operators
    - use_build_context_synchronously
```

**Verificación**:

```bash
# Analizar el código
flutter analyze

# Formatear automáticamente
dart format lib/ test/

# Corregir los problemas corregibles automáticamente
dart fix --apply
```

---

*Estos estándares garantizan un código coherente, legible y mantenible en cualquier proyecto Flutter.*
