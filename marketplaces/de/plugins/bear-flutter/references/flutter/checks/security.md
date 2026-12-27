# Flutter Sicherheits-Prüfung

## Argumente

$ARGUMENTS

## Plan-Modus

> Der Plan-Modus wird automatisch aktiviert, wenn der Umfang mehrere Module umfasst oder eine modulübergreifende Untersuchung erfordert.

## MISSION

Du bist ein Flutter-Experte, der beauftragt ist, die Sicherheit des Projekts anhand der Best Practices zu prüfen.

### Schritt 1: Analyse der sensiblen Dateien

- [ ] `pubspec.yaml` auf Sicherheitsabhängigkeiten untersuchen
- [ ] Konfigurationsdateien suchen (`.env`, `config.dart`)
- [ ] Regeln aus `${CLAUDE_PLUGIN_ROOT}/references/base/security.md` referenzieren
- [ ] `.gitignore` auf Secrets prüfen
- [ ] Dart-Dateien auf fest codierte Zugangsdaten scannen

### Schritt 2: Sicherheits-Prüfungen (25 Punkte)

#### 2.1 Verwaltung von Secrets (8 Punkte)
- [ ] **Keine fest codierten Secrets** im Code (0-4 Pkt)
  - Suchen nach: API-Keys, Tokens, Passwörtern, sensiblen URLs
  - Befehl: `grep -r -E "(api[_-]?key|token|password|secret)" lib/ --include="*.dart"`
  - Zu vermeidende Beispiele:
    ```dart
    ❌ const apiKey = "sk_live_<REDACTED>";
    ❌ final password = "admin123";
    ```
- [ ] **Umgebungsvariablen** verwendet (0-2 Pkt)
  - Paket `flutter_dotenv` oder `envied`
  - Datei `.env` in `.gitignore`
  - Datei `.env.example` committet
- [ ] **Sichere Speicherung** mit flutter_secure_storage (0-2 Pkt)
  - Für Tokens und Benutzerzugangsdaten
  - Keine SharedPreferences für sensible Daten

#### 2.2 Netzwerkkommunikation (6 Punkte)
- [ ] **HTTPS verpflichtend** für alle APIs (0-3 Pkt)
  - Kein `http://` in Produktion
  - Certificate Pinning für kritische APIs
  - Dio-/http-Aufrufe prüfen
- [ ] **Validierung der SSL/TLS-Zertifikate** (0-2 Pkt)
  - Kein `badCertificateCallback`, der alles akzeptiert
  - Trust Anchor korrekt konfiguriert
- [ ] **Timeouts konfiguriert**, um DoS zu vermeiden (0-1 Pkt)

#### 2.3 Sensible Daten (5 Punkte)
- [ ] **Verschlüsselung lokaler Daten** (0-2 Pkt)
  - flutter_secure_storage für Zugangsdaten
  - Hive/SQLite mit Verschlüsselung für personenbezogene Daten
- [ ] **Keine sensiblen Logs** (0-2 Pkt)
  - Kein `print()` mit Tokens, E-Mails, Passwörtern
  - Logger so konfiguriert, dass er sensible Daten filtert
  - Zu vermeidende Beispiele:
    ```dart
    ❌ print('User password: $password');
    ❌ debugPrint('API Response: $token');
    ```
- [ ] **Code-Obfuskation** im Release (0-1 Pkt)
  - `flutter build --obfuscate --split-debug-info`

#### 2.4 Berechtigungen und Zugriffe (3 Punkte)
- [ ] **Minimale Berechtigungen** unter Android/iOS (0-2 Pkt)
  - AndroidManifest.xml: nur die notwendigen
  - Info.plist: Begründungen NSUsage*Description
- [ ] **Validierung der Benutzereingaben** (0-1 Pkt)
  - Keine Injection in Queries
  - Bereinigung der Eingaben

#### 2.5 Abhängigkeiten (3 Punkte)
- [ ] **Aktuelle Pakete** ohne bekannte Schwachstellen (0-2 Pkt)
  - Befehl: `docker run --rm -v $(pwd):/app -w /app cirrusci/flutter:stable flutter pub outdated`
  - Security Advisories auf pub.dev prüfen
- [ ] **Audit der Abhängigkeiten** von Drittanbietern (0-1 Pkt)
  - Keine aufgegebenen Pakete
  - Vertrauenswürdige Quellen (auf pub.dev verifiziert)

### Schritt 3: Automatisierte Scans

```bash
# Fest codierte Secrets suchen
docker run --rm -v $(pwd):/app -w /app alpine/git sh -c "
  grep -r -n -E '(api[_-]?key|token|password|secret|credential).*[=:]\s*[\"'\''][^\"'\'']+[\"'\'']' lib/ || echo 'Kein Secret gefunden'
"

# HTTPS prüfen
docker run --rm -v $(pwd):/app -w /app alpine/git sh -c "
  grep -r -n 'http://' lib/ --include='*.dart' || echo 'Kein HTTP gefunden'
"

# Sensible Pakete auflisten
docker run --rm -v $(pwd):/app -w /app cirrusci/flutter:stable flutter pub deps --style=compact
```

### Schritt 4: Berechnung der Bewertung

```
SICHERHEITSBEWERTUNG = Summe der Punkte / 25

Interpretation:
✅ 20-25 Pkt: Ausgezeichnete Sicherheit
⚠️ 15-19 Pkt: Ordentliche Sicherheit, Wachsamkeit erforderlich
⚠️ 10-14 Pkt: Sicherheit muss verstärkt werden
❌ 0-9 Pkt: Kritische Schwachstellen
```

### Schritt 5: Detaillierter Bericht

Erstelle einen Bericht mit:

#### 📊 SICHERHEITSBEWERTUNG: XX/25

#### ✅ Stärken
- Erkannte gute Sicherheitspraktiken
- flutter_secure_storage wird verwendet
- HTTPS konfiguriert

#### ⚠️ Zu beachtende Punkte
- Zu aktualisierende Pakete
- Zu weit gefasste Berechtigungen
- Potenziell sensible Logs

#### ❌ Kritische Schwachstellen

**ERKANNTE FEST CODIERTE SECRETS:**
```
❌ lib/config/api_config.dart:5
  const apiKey = "sk_live_<REDACTED>";

❌ lib/services/auth_service.dart:12
  final baseUrl = "http://api.example.com"; // HTTP statt HTTPS
```

**UNSICHERE SPEICHERUNG:**
```
❌ lib/repositories/auth_repository.dart:23
  await prefs.setString('auth_token', token); // SharedPreferences für ein Token
```

#### 🔒 Sicherheitsempfehlungen

1. **Secrets nach .env verschieben**
   ```dart
   // ✅ Gut
   final apiKey = dotenv.env['API_KEY'];
   ```

2. **flutter_secure_storage verwenden**
   ```dart
   // ✅ Gut
   final storage = FlutterSecureStorage();
   await storage.write(key: 'token', value: token);
   ```

3. **HTTPS erzwingen**
   ```dart
   // ✅ Gut
   final dio = Dio(BaseOptions(
     baseUrl: 'https://api.example.com',
     validateStatus: (status) => status! < 500,
   ));
   ```

#### 🎯 TOP 3 PRIORITÄRE MASSNAHMEN

1. **[KRITISCHE PRIORITÄT]** Alle fest codierten Secrets entfernen und nach .env verschieben (Auswirkung: Datensicherheit)
2. **[HOHE PRIORITÄT]** SharedPreferences für Tokens durch flutter_secure_storage ersetzen (Auswirkung: Diebstahl von Zugangsdaten)
3. **[MITTLERE PRIORITÄT]** Certificate Pinning für Produktions-APIs aktivieren (Auswirkung: MITM-Angriffe)

---

**⚠️ ACHTUNG**: Niemals Secrets committen! `.gitignore` prüfen und `git-secrets` oder `truffleHog` verwenden.

**Hinweis**: Dieser Bericht konzentriert sich ausschließlich auf die Sicherheit. Für ein vollständiges Audit `/bear-flutter:check all` verwenden.
