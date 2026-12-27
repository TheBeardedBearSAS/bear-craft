# Seguridad Flutter

## Almacenamiento Seguro

### flutter_secure_storage

```dart
// pubspec.yaml
dependencies:
  flutter_secure_storage: ^11.2.0

// Usage
class SecureStorageService {
  final FlutterSecureStorage _storage = const FlutterSecureStorage();

  Future<void> saveToken(String token) async {
    await _storage.write(key: 'auth_token', value: token);
  }

  Future<String?> getToken() async {
    return await _storage.read(key: 'auth_token');
  }

  Future<void> deleteToken() async {
    await _storage.delete(key: 'auth_token');
  }

  Future<void> clearAll() async {
    await _storage.deleteAll();
  }
}
```

### ❌ QUÉ NO HACER

```dart
// ❌ SharedPreferences para datos sensibles
final prefs = await SharedPreferences.getInstance();
prefs.setString('password', password); // ¡SIN CIFRAR!

// ❌ Secretos hardcodeados
const apiKey = 'sk_live_<REDACTED>'; // NEVER!

// ❌ Guardar en texto claro
final file = File('token.txt');
file.writeAsString(token); // ¡SIN CIFRAR!
```

---

## Claves de API y secretos

### Variables de entorno

```dart
// .env
API_KEY=your_api_key_here
API_SECRET=your_secret_here

// NO hacer commit de .env
// .gitignore
.env
*.env

// Cargar con flutter_dotenv
dependencies:
  flutter_dotenv: ^6.0.2

// main.dart
await dotenv.load();
final apiKey = dotenv.env['API_KEY'];

// O con dart-define
flutter run --dart-define=API_KEY=your_key

// En el código
const apiKey = String.fromEnvironment('API_KEY');
```

### Obfuscation

```bash
# Compilar con ofuscación
flutter build apk --obfuscate --split-debug-info=build/app/outputs/symbols

flutter build ios --obfuscate --split-debug-info=build/ios/symbols
```

---

## HTTPS y certificate pinning

```dart
import 'dart:io';

import 'package:dio/dio.dart';
import 'package:dio/io.dart';

// Certificate pinning con Dio: solo se confía en la CA embebida.
// badCertificateCallback no puede hacer pinning: no se invoca para un certificado en el que el sistema ya confía.
// Comprobado con dart:io en Linux (no para web): probar en cada plataforma que una CA errónea se rechaza.
class SecureApiClient {
  // pinnedCaPem: bytes PEM de la CA que emite el certificado del servidor.
  SecureApiClient(List<int> pinnedCaPem) {
    dio.httpClientAdapter = IOHttpClientAdapter(
      createHttpClient: () {
        final context = SecurityContext(withTrustedRoots: false)
          ..setTrustedCertificatesBytes(pinnedCaPem);
        return HttpClient(context: context);
      },
    );
  }

  final Dio dio = Dio(BaseOptions(
    baseUrl: 'https://api.example.com',
  ));
}
```

---

## Validación de entradas

```dart
class InputValidator {
  // Prevención de inyección SQL
  static String sanitize(String input) {
    return input.replaceAll(RegExp(r'[^\w\s]'), '');
  }

  // Prevención de XSS
  static String escapeHtml(String input) {
    return input
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#x27;');
  }

  // Validación del correo
  static bool isValidEmail(String email) {
    final regex = RegExp(r'^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$');
    return regex.hasMatch(email);
  }
}
```

---

## Authentication

```dart
// Gestión del token JWT
class AuthService {
  final SecureStorageService _storage;
  final Dio _dio;

  Future<void> login(String email, String password) async {
    final response = await _dio.post('/auth/login', data: {
      'email': email,
      'password': password,
    });

    final token = response.data['token'];

    // Guardar de forma segura
    await _storage.saveToken(token);
  }

  Future<void> refreshToken() async {
    final token = await _storage.getToken();

    final response = await _dio.post('/auth/refresh', data: {
      'token': token,
    });

    final newToken = response.data['token'];
    await _storage.saveToken(newToken);
  }
}

// Interceptor para añadir el token
class AuthInterceptor extends Interceptor {
  final SecureStorageService _storage;

  AuthInterceptor(this._storage);

  @override
  void onRequest(
    RequestOptions options,
    RequestInterceptorHandler handler,
  ) async {
    final token = await _storage.getToken();

    if (token != null) {
      options.headers['Authorization'] = 'Bearer $token';
    }

    handler.next(options);
  }
}
```

---

## Permissions

```dart
// permission_handler
dependencies:
  permission_handler: ^13.1.1

class PermissionService {
  Future<bool> requestCameraPermission() async {
    final status = await Permission.camera.request();
    return status.isGranted;
  }

  Future<bool> requestLocationPermission() async {
    final status = await Permission.location.request();
    return status.isGranted;
  }

  Future<bool> checkPermission(Permission permission) async {
    final status = await permission.status;
    return status.isGranted;
  }
}
```

---

## Checklist de Seguridad

- [ ] Datos sensibles en flutter_secure_storage
- [ ] Claves de API en variables de entorno
- [ ] Solo HTTPS
- [ ] Certificate pinning implementado
- [ ] Ofuscación del código en producción
- [ ] Validación de las entradas del usuario
- [ ] Sin logs sensibles en producción
- [ ] Permisos mínimos
- [ ] Timeout en las peticiones
- [ ] Gestión segura de tokens

---

*La seguridad debe integrarse desde el inicio del desarrollo.*
