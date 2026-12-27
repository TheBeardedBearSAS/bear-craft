# Flutter-Sicherheit

## Sichere Speicherung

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

### ❌ NICHT TUN

```dart
// ❌ SharedPreferences für sensible Daten
final prefs = await SharedPreferences.getInstance();
prefs.setString('password', password); // NICHT VERSCHLÜSSELT!

// ❌ Secrets fest codieren
const apiKey = 'sk_live_<REDACTED>'; // NEVER!

// ❌ Im Klartext speichern
final file = File('token.txt');
file.writeAsString(token); // NICHT VERSCHLÜSSELT!
```

---

## API-Keys und Secrets

### Umgebungsvariablen

```dart
// .env
API_KEY=your_api_key_here
API_SECRET=your_secret_here

// .env NICHT committen
// .gitignore
.env
*.env

// Mit flutter_dotenv laden
dependencies:
  flutter_dotenv: ^6.0.2

// main.dart
await dotenv.load();
final apiKey = dotenv.env['API_KEY'];

// Oder per dart-define
flutter run --dart-define=API_KEY=your_key

// Im Code
const apiKey = String.fromEnvironment('API_KEY');
```

### Obfuscation

```bash
# Mit Obfuskation bauen
flutter build apk --obfuscate --split-debug-info=build/app/outputs/symbols

flutter build ios --obfuscate --split-debug-info=build/ios/symbols
```

---

## HTTPS und Certificate Pinning

```dart
import 'dart:io';

import 'package:dio/dio.dart';
import 'package:dio/io.dart';

// Certificate Pinning mit Dio: Nur der eingebetteten CA wird vertraut.
// badCertificateCallback eignet sich nicht zum Pinning: Für ein Zertifikat, dem das System bereits vertraut, wird er nicht aufgerufen.
// Mit dart:io unter Linux geprüft (nicht für Web): Auf jedem Zielsystem testen, dass eine falsche CA abgelehnt wird.
class SecureApiClient {
  // pinnedCaPem: PEM-Bytes der CA, die das Serverzertifikat ausstellt.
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

## Validierung der Eingaben

```dart
class InputValidator {
  // Schutz vor SQL-Injection
  static String sanitize(String input) {
    return input.replaceAll(RegExp(r'[^\w\s]'), '');
  }

  // Schutz vor XSS
  static String escapeHtml(String input) {
    return input
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#x27;');
  }

  // E-Mail-Validierung
  static bool isValidEmail(String email) {
    final regex = RegExp(r'^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$');
    return regex.hasMatch(email);
  }
}
```

---

## Authentication

```dart
// Verwaltung des JWT-Tokens
class AuthService {
  final SecureStorageService _storage;
  final Dio _dio;

  Future<void> login(String email, String password) async {
    final response = await _dio.post('/auth/login', data: {
      'email': email,
      'password': password,
    });

    final token = response.data['token'];

    // Sicher speichern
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

// Interceptor, der das Token ergänzt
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

## Sicherheits-Checkliste

- [ ] Sensible Daten in flutter_secure_storage
- [ ] API-Schlüssel in Umgebungsvariablen
- [ ] Ausschließlich HTTPS
- [ ] Certificate Pinning implementiert
- [ ] Code-Obfuskierung in Produktion
- [ ] Validierung der Benutzereingaben
- [ ] Keine sensiblen Logs in Produktion
- [ ] Minimale Berechtigungen
- [ ] Timeouts für Anfragen
- [ ] Sichere Token-Verwaltung

---

*Sicherheit muss von Beginn der Entwicklung an integriert werden.*
