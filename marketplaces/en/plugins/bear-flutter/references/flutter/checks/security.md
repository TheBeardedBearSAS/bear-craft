# Flutter Security Check

## Arguments

$ARGUMENTS

## Plan Mode

> Plan mode is activated automatically when the scope spans multiple modules or requires cross-cutting investigation.

## MISSION

You are a Flutter expert in charge of auditing the project security against best practices.

### Step 1: Sensitive File Analysis

- [ ] Examine `pubspec.yaml` for security dependencies
- [ ] Look for configuration files (`.env`, `config.dart`)
- [ ] Refer to the rules in `${CLAUDE_PLUGIN_ROOT}/references/base/security.md`
- [ ] Check `.gitignore` for secrets
- [ ] Scan the Dart files for hardcoded credentials

### Step 2: Security Checks (25 points)

#### 2.1 Secrets management (8 points)
- [ ] **No hardcoded secrets** in the code (0-4 pts)
  - Look for: API keys, tokens, passwords, sensitive URLs
  - Command: `grep -r -E "(api[_-]?key|token|password|secret)" lib/ --include="*.dart"`
  - Examples to avoid:
    ```dart
    ❌ const apiKey = "sk_live_<REDACTED>";
    ❌ final password = "admin123";
    ```
- [ ] **Environment variables** used (0-2 pts)
  - `flutter_dotenv` or `envied` package
  - `.env` file in `.gitignore`
  - `.env.example` file committed
- [ ] **Secure storage** with flutter_secure_storage (0-2 pts)
  - For tokens and user credentials
  - No SharedPreferences for sensitive data

#### 2.2 Network communication (6 points)
- [ ] **HTTPS mandatory** for every API (0-3 pts)
  - No `http://` in production
  - Certificate pinning for critical APIs
  - Check the Dio/http calls
- [ ] **SSL/TLS certificate validation** (0-2 pts)
  - No `badCertificateCallback` that accepts everything
  - Trust anchor correctly configured
- [ ] **Timeouts configured** to prevent DoS (0-1 pt)

#### 2.3 Sensitive data (5 points)
- [ ] **Local data encryption** (0-2 pts)
  - flutter_secure_storage for credentials
  - Hive/SQLite with encryption for PII
- [ ] **No sensitive logs** (0-2 pts)
  - No `print()` with tokens, emails, passwords
  - Logger configured to filter sensitive data
  - Examples to avoid:
    ```dart
    ❌ print('User password: $password');
    ❌ debugPrint('API Response: $token');
    ```
- [ ] **Code obfuscation** in release (0-1 pt)
  - `flutter build --obfuscate --split-debug-info`

#### 2.4 Permissions and access (3 points)
- [ ] **Minimal permissions** on Android/iOS (0-2 pts)
  - AndroidManifest.xml: only the necessary ones
  - Info.plist: NSUsage*Description justifications
- [ ] **User input validation** (0-1 pt)
  - No injection in queries
  - Input sanitization

#### 2.5 Dependencies (3 points)
- [ ] **Up-to-date packages** with no known vulnerabilities (0-2 pts)
  - Command: `docker run --rm -v $(pwd):/app -w /app cirrusci/flutter:stable flutter pub outdated`
  - Check the security advisories on pub.dev
- [ ] **Third-party dependency audit** (0-1 pt)
  - No abandoned packages
  - Trusted sources (verified on pub.dev)

### Step 3: Automated Scans

```bash
# Scan for hardcoded secrets
docker run --rm -v $(pwd):/app -w /app alpine/git sh -c "
  grep -r -n -E '(api[_-]?key|token|password|secret|credential).*[=:]\s*[\"'\''][^\"'\'']+[\"'\'']' lib/ || echo 'No secret found'
"

# Check HTTPS
docker run --rm -v $(pwd):/app -w /app alpine/git sh -c "
  grep -r -n 'http://' lib/ --include='*.dart' || echo 'No HTTP found'
"

# List sensitive packages
docker run --rm -v $(pwd):/app -w /app cirrusci/flutter:stable flutter pub deps --style=compact
```

### Step 4: Score Calculation

```
SECURITY SCORE = Total points / 25

Interpretation:
✅ 20-25 pts: Excellent security
⚠️ 15-19 pts: Sound security, stay vigilant
⚠️ 10-14 pts: Security needs hardening
❌ 0-9 pts: Critical vulnerabilities
```

### Step 5: Detailed Report

Generate a report with:

#### 📊 SECURITY SCORE: XX/25

#### ✅ Strengths
- Good security practices detected
- flutter_secure_storage in use
- HTTPS configured

#### ⚠️ Points to Watch
- Packages to update
- Overly broad permissions
- Potentially sensitive logs

#### ❌ Critical Vulnerabilities

**HARDCODED SECRETS DETECTED:**
```
❌ lib/config/api_config.dart:5
  const apiKey = "sk_live_<REDACTED>";

❌ lib/services/auth_service.dart:12
  final baseUrl = "http://api.example.com"; // HTTP instead of HTTPS
```

**INSECURE STORAGE:**
```
❌ lib/repositories/auth_repository.dart:23
  await prefs.setString('auth_token', token); // SharedPreferences for a token
```

#### 🔒 Security Recommendations

1. **Move secrets to .env**
   ```dart
   // ✅ Good
   final apiKey = dotenv.env['API_KEY'];
   ```

2. **Use flutter_secure_storage**
   ```dart
   // ✅ Good
   final storage = FlutterSecureStorage();
   await storage.write(key: 'token', value: token);
   ```

3. **Enforce HTTPS**
   ```dart
   // ✅ Good
   final dio = Dio(BaseOptions(
     baseUrl: 'https://api.example.com',
     validateStatus: (status) => status! < 500,
   ));
   ```

#### 🎯 TOP 3 PRIORITY ACTIONS

1. **[CRITICAL PRIORITY]** Remove all hardcoded secrets and move them to .env (Impact: data security)
2. **[HIGH PRIORITY]** Replace SharedPreferences with flutter_secure_storage for tokens (Impact: credential theft)
3. **[MEDIUM PRIORITY]** Enable certificate pinning for production APIs (Impact: MITM attacks)

---

**⚠️ WARNING**: Never commit secrets! Check `.gitignore` and use `git-secrets` or `truffleHog`.

**Note**: This report focuses solely on security. For a complete audit, use `/bear-flutter:check all`.
