# Sécurité Flutter

## Stockage sécurisé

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

### ❌ Ne PAS faire

```dart
// ❌ SharedPreferences pour données sensibles
final prefs = await SharedPreferences.getInstance();
prefs.setString('password', password); // NON CRYPTÉ !

// ❌ Hardcoder secrets
const apiKey = 'sk_live_<REDACTED>'; // JAMAIS !

// ❌ Stocker en clair
final file = File('token.txt');
file.writeAsString(token); // NON CRYPTÉ !
```

---

## Clés d'API et secrets

### Variables d'environnement

```dart
// .env
API_KEY=your_api_key_here
API_SECRET=your_secret_here

// Ne PAS commiter .env
// .gitignore
.env
*.env

// Charger avec flutter_dotenv
dependencies:
  flutter_dotenv: ^6.0.2

// main.dart
await dotenv.load();
final apiKey = dotenv.env['API_KEY'];

// Ou dart-define
flutter run --dart-define=API_KEY=your_key

// Dans le code
const apiKey = String.fromEnvironment('API_KEY');
```

### Obfuscation

```bash
# Build avec obfuscation
flutter build apk --obfuscate --split-debug-info=build/app/outputs/symbols

flutter build ios --obfuscate --split-debug-info=build/ios/symbols
```

---

## HTTPS et certificate pinning

```dart
import 'dart:io';

import 'package:dio/dio.dart';
import 'package:dio/io.dart';

// Certificate pinning avec Dio : seule la CA embarquée est approuvée.
// badCertificateCallback ne permet pas d'épingler : il n'est pas appelé pour un certificat déjà approuvé par le système.
// Vérifié avec dart:io sous Linux (hors web) : tester qu'une mauvaise CA est rejetée sur chaque cible.
class SecureApiClient {
  // pinnedCaPem : octets PEM de la CA qui émet le certificat du serveur.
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

## Validation des entrées

```dart
class InputValidator {
  // Prévention de l'injection SQL
  static String sanitize(String input) {
    return input.replaceAll(RegExp(r'[^\w\s]'), '');
  }

  // Prévention du XSS
  static String escapeHtml(String input) {
    return input
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#x27;');
  }

  // Validation de l'e-mail
  static bool isValidEmail(String email) {
    final regex = RegExp(r'^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$');
    return regex.hasMatch(email);
  }
}
```

---

## Authentication

```dart
// Gestion du token JWT
class AuthService {
  final SecureStorageService _storage;
  final Dio _dio;

  Future<void> login(String email, String password) async {
    final response = await _dio.post('/auth/login', data: {
      'email': email,
      'password': password,
    });

    final token = response.data['token'];
    
    // Stocker de manière sécurisée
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

// Interceptor pour ajouter token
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

## Checklist Sécurité

- [ ] Données sensibles dans flutter_secure_storage
- [ ] API keys dans variables d'environnement
- [ ] HTTPS uniquement
- [ ] Certificate pinning implémenté
- [ ] Obfuscation du code en production
- [ ] Validation des entrées utilisateur
- [ ] Pas de logs sensibles en production
- [ ] Permissions minimales
- [ ] Timeout sur les requêtes
- [ ] Gestion sécurisée des tokens

---

*La sécurité doit être intégrée dès le début du développement.*
