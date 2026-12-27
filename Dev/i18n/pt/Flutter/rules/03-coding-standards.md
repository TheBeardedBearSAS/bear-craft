# Padrões de Codificação Flutter/Dart

## Princípio Central

Siga o **Effective Dart**: o guia oficial para estilo e melhores práticas em Dart.

Referências:
- [Effective Dart: Style](https://dart.dev/guides/language/effective-dart/style)
- [Effective Dart: Documentation](https://dart.dev/guides/language/effective-dart/documentation)
- [Effective Dart: Usage](https://dart.dev/guides/language/effective-dart/usage)
- [Effective Dart: Design](https://dart.dev/guides/language/effective-dart/design)

---

## Convenções de Nomenclatura

### 1. Arquivos e Pastas

**Regra**: `snake_case` para todos os arquivos e pastas.

```
✅ BOM
lib/features/user_profile/presentation/pages/edit_profile_page.dart
lib/core/utils/string_validators.dart
test/features/authentication/auth_bloc_test.dart

❌ RUIM
lib/features/UserProfile/presentation/pages/EditProfilePage.dart
lib/core/utils/StringValidators.dart
test/features/authentication/authBlocTest.dart
```

**Exceções**:
- README.md, CHANGELOG.md (convenções Markdown)
- Makefile, Dockerfile (convenções Unix)

### 2. Classes, Enums, Typedefs, Extensions

**Regra**: `UpperCamelCase` (PascalCase)

```dart
✅ BOM
class UserProfile {}
class HttpClient {}
enum OrderStatus { pending, confirmed, shipped }
typedef ValidationCallback = bool Function(String);
extension StringExtension on String {}
mixin NetworkMixin {}

❌ RUIM
class userProfile {}
class HTTPClient {}  // A menos que seja um acrônimo padrão (HTTP, URL, ID)
enum orderStatus {}
typedef validationCallback = bool Function(String);
```

**Acrônimos**: Trate como palavras normais

```dart
✅ BOM
class HttpRequest {}
class ApiClient {}
class DbHelper {}
class IoUtils {}

❌ RUIM
class HTTPRequest {}
class APIClient {}
class DBHelper {}
class IOUtils {}
```

### 3. Variáveis, Funções, Parâmetros

**Regra**: `lowerCamelCase`

```dart
✅ BOM
String userName;
int itemCount;
void calculateTotalPrice() {}
final isAuthenticated = true;
const maxRetryAttempts = 3;

❌ RUIM
String user_name;
int ItemCount;
void CalculateTotalPrice() {}
final IsAuthenticated = true;
const MAX_RETRY_ATTEMPTS = 3;
```

### 4. Constantes

**Regra**: deixar o `dart format` gerenciar as vírgulas finais, sem colocá-las à mão.

```dart
✅ BOM
const defaultTimeout = Duration(seconds: 30);
const apiBaseUrl = 'https://api.example.com';
const maxFileSize = 5 * 1024 * 1024; // 5 MB

// Em uma classe
class ApiConstants {
  static const baseUrl = 'https://api.example.com';
  static const timeout = Duration(seconds: 30);
}

❌ RUIM
const DEFAULT_TIMEOUT = Duration(seconds: 30);
const API_BASE_URL = 'https://api.example.com';
const MAX_FILE_SIZE = 5 * 1024 * 1024;
```

### 5. Membros Privados

**Regra**: Prefixo com underscore `_`

```dart
✅ BOM
class MyClass {
  String _privateField;

  void _privateMethod() {}

  String get _privateGetter => _privateField;
}

// Arquivos internos do pacote
lib/src/_internal_helper.dart

❌ RUIM
class MyClass {
  String privateField; // Não é privado!

  void privateMethod() {} // Público!
}
```

---

## Formatação e Estilo

### 1. Comprimento de Linha

**Regra**: Máximo de 80 caracteres por linha.

```dart
✅ BOM
final user = User(
  id: '123',
  name: 'John Doe',
  email: 'john@example.com',
  phoneNumber: '+33612345678',
);

❌ RUIM
final user = User(id: '123', name: 'John Doe', email: 'john@example.com', phoneNumber: '+33612345678');
```

**Configuração**: `analysis_options.yaml` ou configurações da IDE

```
formatter:
  page_width: 80
```

### 2. Indentação

**Regra**: 2 espaços (SEM tabs).

```dart
✅ BOM
class MyClass {
  void myMethod() {
    if (condition) {
      doSomething();
    }
  }
}

❌ RUIM
class MyClass {
    void myMethod() {  // 4 espaços
        if (condition) {
            doSomething();
        }
    }
}
```

### 3. Chaves

**Regra**: Sempre use chaves, mesmo para linhas únicas.

```dart
✅ BOM
if (condition) {
  doSomething();
}

for (var item in items) {
  print(item);
}

❌ RUIM
if (condition)
  doSomething();

for (var item in items) print(item);
```

### 4. Vírgulas Finais

**Regra**: Sempre adicione vírgula final para listas multi-linha.

```dart
✅ BOM
final colors = [
  Colors.red,
  Colors.blue,
  Colors.green,
]; // Adicionada pelo formatador quando a lista ocupa várias linhas

Widget build(BuildContext context) {
  return Column(
    children: [
      Text('Line 1'),
      Text('Line 2'),
      Text('Line 3'),
    ], // Adicionada pelo formatador quando a lista ocupa várias linhas
  );
}

❌ RUIM
final colors = [
  Colors.red,
  Colors.blue,
  Colors.green // Formatação manual: o dart format vai reescrevê-la
];
```

**Nota**: desde o Dart 3.7, o formatador adiciona e remove as vírgulas finais conforme a largura da página.

---

## Organização do código

### 1. Ordem dos membros em uma classe

**Regra recomendada**:

```dart
class MyClass {
  // 1. Constantes estáticas
  static const defaultValue = 42;

  // 2. Campos estáticos
  static int instanceCount = 0;

  // 3. Campos de instância (públicos e depois privados)
  final String id;
  final String name;
  String? _cachedValue;

  // 4. Construtores
  MyClass({
    required this.id,
    required this.name,
  }) {
    instanceCount++;
  }

  // 5. Construtores nomeados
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

**Regra**: organizar em 3 grupos separados por uma linha em branco.

```dart
✅ BOM
// 1. Dart core
import 'dart:async';
import 'dart:convert';

// 2. Pacotes externos
import 'package:dio/dio.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:material_ui/material_ui.dart';

// 3. Imports internos (relativos)
import '../../core/utils/validators.dart';
import '../domain/entities/user.dart';
import 'widgets/user_card.dart';

❌ RUIM
import 'package:material_ui/material_ui.dart';
import '../domain/entities/user.dart';
import 'dart:async';
import 'package:dio/dio.dart';
```

**Automatizar**: a ação "Organize Imports" da IDE ou `dart fix --apply` os ordena.

```bash
dart format lib/
```

### 3. Exports

**Regra**: criar arquivos barrel para agrupar os exports.

```dart
// lib/features/authentication/authentication.dart
export 'domain/entities/user.dart';
export 'domain/repositories/auth_repository.dart';
export 'domain/usecases/login.dart';
export 'domain/usecases/logout.dart';

export 'presentation/bloc/auth_bloc.dart';
export 'presentation/pages/login_page.dart';

// Uso em outros lugares
import 'package:myapp/features/authentication/authentication.dart';

// Em vez de vários imports
import 'package:myapp/features/authentication/domain/entities/user.dart';
import 'package:myapp/features/authentication/domain/repositories/auth_repository.dart';
// ...
```

---

## Widgets do Flutter

### 1. Preferir construtores `const`

**Regra**: sempre usar `const` quando o widget for imutável.

```dart
✅ BOM
class MyWidget extends StatelessWidget {
  const MyWidget({super.key}); // construtor const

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
const MyWidget() // const também no uso

❌ RUIM
class MyWidget extends StatelessWidget {
  MyWidget({super.key}); // Sem const

  @override
  Widget build(BuildContext context) {
    return Column( // Sem const
      children: [
        Text('Static text'),
        SizedBox(height: 16),
        Icon(Icons.home),
      ],
    );
  }
}
```

**Por quê**: `const` permite que o Flutter reutilize o widget em vez de reconstruí-lo.

### 2. Extrair widgets em vez de métodos

**Regra**: criar widgets separados em vez de métodos que retornam widgets.

```dart
✅ BOM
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

❌ RUIM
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

**Por quê**:
- Widgets separados podem usar `const`
- Melhor desempenho (o Flutter pode otimizar)
- Mais fáceis de testar
- O hot reload funciona melhor

### 3. O parâmetro `key` primeiro

**Regra**: sempre colocar `key` como primeiro parâmetro.

```dart
✅ BOM
class MyWidget extends StatelessWidget {
  const MyWidget({
    super.key, // Sempre primeiro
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

❌ RUIM
class MyWidget extends StatelessWidget {
  const MyWidget({
    required this.title,
    super.key, // Não está primeiro
    required this.onTap,
  });

  // ...
}
```

### 4. Parâmetros obrigatórios e opcionais

**Regra**:
- `required` para parâmetros obrigatórios
- Parâmetros nomeados a partir de 2 parâmetros
- Opcional com `?` ou um valor padrão

```dart
✅ BOM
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

❌ RUIM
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

// Uso pouco claro
UserCard(currentUser, () => navigate(), false)
```

---

## Tipos e inferência

### 1. Inferência de tipos

**Regra**: deixar o Dart inferir os tipos óbvios e anotar os complexos.

```dart
✅ BOM
// Inferência óbvia
var name = 'John'; // claramente uma String
var count = 42; // claramente um int
final items = <String>[]; // Tipo explícito para uma coleção vazia
const timeout = Duration(seconds: 30); // Tipo óbvio

// Anotação para clareza
List<Map<String, dynamic>> complexData = [];
Future<Either<Failure, User>> result = fetchUser();

// Parâmetros e retornos: sempre anotar
String formatName(String name) {
  return name.toUpperCase();
}

❌ RUIM
String name = 'John'; // Verboso
int count = 42; // Verboso
var items = []; // Tipo pouco claro
var timeout = Duration(seconds: 30); // Aceitável, mas const é melhor

// Sem anotação
formatName(name) { // Falta o tipo de retorno
  return name.toUpperCase();
}
```

### 2. Tipos anuláveis

**Regra**: usar o null safety de forma explícita.

```dart
✅ BOM
// Anulável explícito
String? userName; // Pode ser null
int? age; // Pode ser null

// Não anulável
String email = 'default@example.com';
int count = 0;

// Tratamento de null
void displayUser(String? name) {
  // 1. Verificação de null
  if (name != null) {
    print(name.toUpperCase());
  }

  // 2. Operador null-aware
  print(name?.toUpperCase());

  // 3. Coalescência de nulos
  print(name ?? 'Anonymous');

  // 4. Asserção não nula (perigosa, evitar)
  print(name!.toUpperCase()); // ⚠️ Falha se for null
}

❌ RUIM
// Tipo anulável sem motivo
String? email = 'test@example.com'; // Deveria ser não anulável

// Asserção não nula abusiva
void displayUser(String? name) {
  print(name!.toUpperCase()); // ⚠️ Má prática
}
```

### 3. Coleções

**Regra**: informar o tipo em coleções vazias e inferi-lo nas inicializadas.

```dart
✅ BOM
// Coleções vazias: tipo explícito
final List<String> names = [];
final Map<String, int> scores = {};
final Set<int> uniqueIds = {};

// Coleções inicializadas: inferência
final names = ['Alice', 'Bob', 'Charlie'];
final scores = {'Alice': 100, 'Bob': 90};
final uniqueIds = {1, 2, 3};

// Com const
const emptyList = <String>[];
const colors = [Colors.red, Colors.blue];

❌ RUIM
// Falta o tipo em uma coleção vazia
final names = []; // tipo dynamic!
final scores = {}; // Map<dynamic, dynamic>!

// Tipo verboso quando a inferência basta
final List<String> names = ['Alice', 'Bob'];
```

---

## Documentação e comentários

### 1. Dartdoc para APIs públicas

**Regra**: documentar todas as classes, métodos e propriedades públicas.

```dart
✅ BOM
/// Gerencia a autenticação dos usuários.
///
/// Esta classe oferece métodos para conectar e desconectar usuários
/// e para gerenciar o estado da sessão.
///
/// Exemplo:
/// ```dart
/// final authService = AuthService();
/// final user = await authService.login('email@example.com', 'password');
/// ```
class AuthService {
  /// Autentica um usuário com e-mail e senha.
  ///
  /// Retorna um [User] em caso de sucesso.
  ///
  /// Lança [AuthException] se as credenciais forem inválidas.
  Future<User> login(String email, String password) async {
    // Implementação
  }

  /// Desconecta o usuário atual.
  ///
  /// Apaga o token de sessão e redireciona para a tela de login.
  Future<void> logout() async {
    // Implementação
  }
}

❌ RUIM
// Sem documentação
class AuthService {
  Future<User> login(String email, String password) async {
    // ...
  }
}

// Comentário mal formatado
// Este método autentica o usuário
Future<User> login(String email, String password) async {
  // ...
}
```

**Formato Dartdoc**:
- `///` para documentação (não `//` nem `/* */`)
- Primeira linha = resumo curto
- Detalhes após uma linha em branco
- Exemplos de código com ` ```dart ... ``` `
- Referências com `[ClassName]` ou `[methodName]`

### 2. Comentários internos

**Regra**: explicar o "porquê", não o "quê".

```dart
✅ BOM
// SHA-256 para verificar a integridade de um arquivo: colisões MD5 podem ser forjadas
// (senhas exigem um hash lento como Argon2id, calculado no servidor)
final checksum = sha256.convert(fileBytes);

// Tentar novamente em caso de falha, pois a API pode estar temporariamente indisponível
for (var i = 0; i < maxRetries; i++) {
  try {
    return await apiCall();
  } catch (e) {
    if (i == maxRetries - 1) rethrow;
  }
}

❌ RUIM
// Calcular um hash
final checksum = sha256.convert(fileBytes);

// Repetir 3 vezes
for (var i = 0; i < 3; i++) {
  // Chamar a API
  apiCall();
}
```

### 3. TODO e FIXME

**Regra**: usar tags padrão com contexto.

```dart
✅ BOM
// TODO(john): implementar a validação de e-mail no cliente
// Issue: https://github.com/org/repo/issues/123

// FIXME: possível condição de corrida com duas requisições simultâneas
// É preciso um mutex ou uma fila

// HACK: solução temporária para um bug no pacote xxx v1.2.3
// Remover quando o pacote for corrigido

❌ RUIM
// TODO consertar isso
// fixme
// Isto não funciona direito
```

---

## Tratamento de erros

### 1. Exceções específicas

**Regra**: criar exceções próprias em vez de lançar uma String.

```dart
✅ BOM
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

❌ RUIM
if (email.isEmpty) {
  throw 'Email cannot be empty'; // lança uma String
}

// Catch genérico
try {
  validate(email);
} catch (e) {
  // Não é possível distinguir os tipos de erro
  print('Error: $e');
}
```

### 2. Padrão Either<Failure, Success>

**Regra**: na lógica de negócio, preferir Either a throw.

```dart
✅ BOM
import 'package:fpdart/fpdart.dart';

// Definir os Failures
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

// O use case retorna um Either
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

❌ RUIM
Future<User> login(String email, String password) async {
  if (email.isEmpty) {
    throw Exception('Email cannot be empty'); // Exceção genérica
  }

  return await api.login(email, password); // Exceção não capturada
}

// Uso: sem distinção entre os tipos de erro
try {
  final user = await login(email, password);
  navigateToHome(user);
} catch (e) {
  // Todos os casos tratados da mesma forma
  showError(e.toString());
}
```

---

## Extensões do Dart

**Regra**: usar extensões para adicionar métodos utilitários.

```dart
✅ BOM
// lib/core/extensions/string_extension.dart

extension StringExtension on String {
  /// Verifica se a string é um e-mail válido
  bool get isValidEmail {
    final emailRegex = RegExp(r'^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$');
    return emailRegex.hasMatch(this);
  }

  /// Coloca a primeira letra em maiúscula
  String get capitalize {
    if (isEmpty) {
      return this;
    }
    return '${this[0].toUpperCase()}${substring(1)}';
  }

  /// Trunca em um comprimento máximo com reticências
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

❌ RUIM
// Classe com métodos estáticos
class StringUtils {
  static bool isValidEmail(String value) {
    // ...
  }

  static String capitalize(String value) {
    // ...
  }
}

// Uso menos ergonômico
if (StringUtils.isValidEmail(email)) {
  // ...
}

final name = StringUtils.capitalize('john');
```

**Extensões sobre BuildContext**:

```dart
// lib/core/extensions/build_context_extension.dart

extension BuildContextExtension on BuildContext {
  /// Retorna o ThemeData
  ThemeData get theme => Theme.of(this);

  /// Retorna o ColorScheme
  ColorScheme get colorScheme => theme.colorScheme;

  /// Retorna os dados do MediaQuery
  MediaQueryData get mediaQuery => MediaQuery.of(this);

  /// Retorna a largura da tela
  double get screenWidth => mediaQuery.size.width;

  /// Retorna a altura da tela
  double get screenHeight => mediaQuery.size.height;

  /// Verifica se o modo escuro está ativo
  bool get isDarkMode => theme.brightness == Brightness.dark;

  /// Navegação
  void push(Widget page) {
    Navigator.of(this).push(
      MaterialPageRoute<void>(builder: (_) => page),
    );
  }

  void pop<T>([T? result]) {
    Navigator.of(this).pop(result);
  }

  /// Exibir um SnackBar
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

## Assincronismo e Futures

### 1. async/await em vez de then/catchError

**Regra**: preferir async/await pela legibilidade.

```dart
✅ BOM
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

❌ RUIM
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

### 2. FutureOr para flexibilidade

**Regra**: usar `FutureOr<T>` quando o resultado puder ser síncrono ou assíncrono.

```dart
✅ BOM
import 'dart:async';

FutureOr<String> getData(bool fromCache) {
  if (fromCache) {
    return 'cached data'; // Síncrono
  } else {
    return Future.delayed(
      const Duration(seconds: 1),
      () => 'fresh data',
    ); // Assíncrono
  }
}

// Uso uniforme
final data = await getData(false);
```

---

## Resumo dos linters

**Configuração recomendada**: `analysis_options.yaml`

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

    # Erros
    - avoid_dynamic_calls
    - avoid_slow_async_io
    - avoid_type_to_string
    - cancel_subscriptions
    - close_sinks
    - valid_regexps

    # Boas práticas
    - avoid_bool_literals_in_conditional_expressions
    - avoid_catching_errors
    - avoid_field_initializers_in_const_classes
    - prefer_collection_literals
    - prefer_constructors_over_static_methods
    - prefer_if_null_operators
    - prefer_null_aware_operators
    - use_build_context_synchronously
```

**Verificação**:

```bash
# Analisar o código
flutter analyze

# Formatar automaticamente
dart format lib/ test/

# Corrigir os problemas corrigíveis automaticamente
dart fix --apply
```

---

*Estes padrões garantem um código consistente, legível e de fácil manutenção em qualquer projeto Flutter.*
