# Bewährte Sicherheitspraktiken in PHP

## Schutz nach OWASP Top 10:2025

### A01: Fehlerhafte Zugriffskontrolle

```php
<?php

declare(strict_types=1);

// ✅ Korrekte Autorisierungsprüfungen implementieren
final class OrderController
{
    public function __construct(
        private readonly AuthorizationCheckerInterface $authChecker,
        private readonly OrderRepositoryInterface $orderRepository,
    ) {}

    public function show(string $orderId): Response
    {
        $order = $this->orderRepository->find(OrderId::fromString($orderId));

        if ($order === null) {
            throw new NotFoundHttpException('Bestellung nicht gefunden');
        }

        // ✅ Eigentümerschaft oder Berechtigung prüfen
        if (!$this->authChecker->isGranted('VIEW', $order)) {
            throw new AccessDeniedHttpException('Zugriff verweigert');
        }

        return new JsonResponse($order);
    }
}

// ✅ Voter für feingranulare Autorisierung
final class OrderVoter extends Voter
{
    protected function supports(string $attribute, mixed $subject): bool
    {
        return $subject instanceof Order
            && in_array($attribute, ['VIEW', 'EDIT', 'DELETE'], true);
    }

    protected function voteOnAttribute(string $attribute, mixed $subject, TokenInterface $token): bool
    {
        $user = $token->getUser();

        if (!$user instanceof User) {
            return false;
        }

        /** @var Order $order */
        $order = $subject;

        return match ($attribute) {
            'VIEW' => $this->canView($order, $user),
            'EDIT' => $this->canEdit($order, $user),
            'DELETE' => $this->canDelete($order, $user),
            default => false,
        };
    }

    private function canView(Order $order, User $user): bool
    {
        // Der Eigentümer darf lesen
        if ($order->getCustomerId()->equals($user->getId())) {
            return true;
        }

        // Der Administrator darf alles sehen
        return $user->hasRole('ROLE_ADMIN');
    }
}
```

#### Serverseitige Anfragefälschung (SSRF)

```php
<?php

declare(strict_types=1);

// ✅ SSRF-sicherer HTTP-Client
final class SafeHttpClient
{
    private const ALLOWED_SCHEMES = ['https'];

    private const BLOCKED_HOSTS = [
        '127.0.0.1',
        'localhost',
        '0.0.0.0',
        '169.254.169.254', // AWS-Metadaten
        '::1',
    ];

    public function __construct(
        private readonly HttpClientInterface $httpClient,
        private readonly array $allowedHosts = [],
    ) {}

    public function request(string $method, string $url, array $options = []): ResponseInterface
    {
        $parsedUrl = parse_url($url);

        if ($parsedUrl === false) {
            throw new InvalidArgumentException('Ungültige URL');
        }

        // Schema validieren
        $scheme = $parsedUrl['scheme'] ?? '';
        if (!in_array($scheme, self::ALLOWED_SCHEMES, true)) {
            throw new SecurityException('Nur HTTPS-URLs sind erlaubt');
        }

        // Host validieren
        $host = $parsedUrl['host'] ?? '';

        if (in_array($host, self::BLOCKED_HOSTS, true)) {
            throw new SecurityException('Zugriff auf interne Hosts ist nicht erlaubt');
        }

        // Prüfen, ob es eine private IP ist
        $ip = gethostbyname($host);
        if ($this->isPrivateIp($ip)) {
            throw new SecurityException('Zugriff auf private IPs ist nicht erlaubt');
        }

        // Whitelist prüfen, falls konfiguriert
        if (!empty($this->allowedHosts) && !in_array($host, $this->allowedHosts, true)) {
            throw new SecurityException('Host steht nicht auf der Liste erlaubter Hosts');
        }

        return $this->httpClient->request($method, $url, $options);
    }

    private function isPrivateIp(string $ip): bool
    {
        return filter_var(
            $ip,
            FILTER_VALIDATE_IP,
            FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE,
        ) === false;
    }
}
```

### A02: Sicherheitsrelevante Fehlkonfiguration

```php
<?php

// Sicherheitseinstellungen der php.ini (Produktion)

// ✅ Gefährliche Funktionen deaktivieren
// disable_functions = exec,passthru,shell_exec,system,proc_open,popen

// ✅ Fehlerbehandlung
// display_errors = Off
// display_startup_errors = Off
// log_errors = On
// error_log = /var/log/php/error.log

// ✅ Sitzungssicherheit
// PHP 8.6: use_strict_mode und cookie_httponly sind standardmäßig 1, cookie_samesite ist standardmäßig Lax; diese Einstellungen explizit beibehalten
// session.cookie_httponly = 1
// session.cookie_secure = 1
// session.cookie_samesite = Strict
// session.use_strict_mode = 1
// session.use_only_cookies = 1

// ✅ Datei-Uploads
// file_uploads = On
// upload_max_filesize = 2M
// max_file_uploads = 5

// ✅ Weniger Informationen preisgeben
// expose_php = Off
// allow_url_fopen = Off
// allow_url_include = Off
```

```php
<?php

declare(strict_types=1);

// ✅ Middleware für Sicherheits-Header
final class SecurityHeadersMiddleware
{
    public function process(
        ServerRequestInterface $request,
        RequestHandlerInterface $handler,
    ): ResponseInterface {
        $response = $handler->handle($request);

        // X-XSS-Protection ist veraltet — stattdessen CSP Level 3 verwenden
        return $response
            ->withHeader('X-Content-Type-Options', 'nosniff')
            ->withHeader('X-Frame-Options', 'DENY')
            ->withHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
            ->withHeader('Permissions-Policy', 'geolocation=(), camera=()')
            ->withHeader(
                'Content-Security-Policy',
                "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; upgrade-insecure-requests"
            )
            ->withHeader('Cross-Origin-Opener-Policy', 'same-origin')
            ->withHeader('Cross-Origin-Embedder-Policy', 'require-corp')
            ->withHeader(
                'Strict-Transport-Security',
                'max-age=31536000; includeSubDomains'
            );
    }
}
```

### A03: Fehler in der Software-Lieferkette

```bash
# Auf bekannte Schwachstellen prüfen
composer audit

# Abhängigkeiten aktualisieren
composer update

# Veraltete Pakete prüfen
composer outdated
```

```yaml
# .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: "composer"
    directory: "/"
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 10
```

### A04: Kryptografische Fehler

```php
<?php

declare(strict_types=1);

// ✅ Passwort-Hashing mit Argon2id — Pflicht für neue Projekte (Regel 11)
final class Argon2PasswordHasher
{
    public function hash(string $password): string
    {
        // 128 MiB RAM (Minimum laut Regel 11), t=4 liegt über der Untergrenze t≥3, 1 Thread
        return password_hash($password, PASSWORD_ARGON2ID, [
            'memory_cost' => 131072, // 128 MiB in KiB — Minimum laut Regel 11
            'time_cost'   => 4,      // ≥3 erforderlich; 4 für hohe Sicherheit empfohlen
            'threads'     => 1,
        ]);
    }

    public function verify(string $password, string $hash): bool
    {
        return password_verify($password, $hash);
    }

    public function needsRehash(string $hash): bool
    {
        return password_needs_rehash($hash, PASSWORD_ARGON2ID, [
            'memory_cost' => 131072,
            'time_cost'   => 4,
            'threads'     => 1,
        ]);
    }
}

// ❌ Altlast — bcrypt (PASSWORD_DEFAULT) — NICHT in neuem Code verwenden (Regel 11: NIEMALS bcrypt)
// Nur behalten, um bestehende bcrypt-Hashes per needsRehash() auf Argon2id zu migrieren.
final class LegacyBcryptHasher
{
    public function verify(string $password, string $hash): bool
    {
        return password_verify($password, $hash);
    }

    public function needsRehash(string $hash): bool
    {
        // Beim nächsten erfolgreichen Login auf Argon2id migrieren
        return password_needs_rehash($hash, PASSWORD_DEFAULT, ['cost' => 12]);
    }
}

// ✅ Datenverschlüsselung
final class Encryptor
{
    private const CIPHER = 'aes-256-gcm';

    public function __construct(
        private readonly string $secretKey,
    ) {
        if (strlen($secretKey) !== 32) {
            throw new InvalidArgumentException('Der Schlüssel muss 32 Bytes lang sein');
        }
    }

    public function encrypt(string $data): string
    {
        $iv = random_bytes(openssl_cipher_iv_length(self::CIPHER));
        $tag = '';

        $encrypted = openssl_encrypt(
            $data,
            self::CIPHER,
            $this->secretKey,
            OPENSSL_RAW_DATA,
            $iv,
            $tag,
        );

        // IV + Tag + verschlüsselte Daten verketten
        return base64_encode($iv . $tag . $encrypted);
    }

    public function decrypt(string $encryptedData): string
    {
        $data = base64_decode($encryptedData, true);

        $ivLength = openssl_cipher_iv_length(self::CIPHER);
        $tagLength = 16;

        $iv = substr($data, 0, $ivLength);
        $tag = substr($data, $ivLength, $tagLength);
        $encrypted = substr($data, $ivLength + $tagLength);

        $decrypted = openssl_decrypt(
            $encrypted,
            self::CIPHER,
            $this->secretKey,
            OPENSSL_RAW_DATA,
            $iv,
            $tag,
        );

        if ($decrypted === false) {
            throw new RuntimeException('Entschlüsselung fehlgeschlagen');
        }

        return $decrypted;
    }
}
```

### A05: Injection

```php
<?php

declare(strict_types=1);

// ✅ Schutz vor SQL-Injection — Prepared Statements
final class UserRepository
{
    public function __construct(
        private readonly PDO $pdo,
    ) {}

    // ✅ GUT: parametrisierte Abfrage
    public function findByEmail(string $email): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT * FROM users WHERE email = :email'
        );
        $stmt->execute(['email' => $email]);

        $result = $stmt->fetch(PDO::FETCH_ASSOC);

        return $result ?: null;
    }

    // ❌ SCHLECHT: So etwas niemals tun!
    public function findByEmailUnsafe(string $email): ?array
    {
        // ANFÄLLIG FÜR SQL-INJECTION
        $sql = "SELECT * FROM users WHERE email = '{$email}'";
        // ...
    }

    // ✅ Dynamische Abfragen mit Whitelist
    public function findWithSorting(string $column, string $direction): array
    {
        // Whitelist erlaubter Spalten
        $allowedColumns = ['name', 'email', 'created_at'];
        $allowedDirections = ['ASC', 'DESC'];

        if (!in_array($column, $allowedColumns, true)) {
            throw new InvalidArgumentException('Ungültige Spalte');
        }

        if (!in_array(strtoupper($direction), $allowedDirections, true)) {
            $direction = 'ASC';
        }

        // Spaltennamen lassen sich nicht parametrisieren, wurden aber validiert
        $stmt = $this->pdo->prepare(
            "SELECT * FROM users ORDER BY {$column} {$direction}"
        );
        $stmt->execute();

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}

// ✅ Schutz vor Command Injection
final class ReportGenerator
{
    public function generate(string $reportName): string
    {
        // Whitelist erlaubter Berichtsnamen
        $allowedReports = ['sales', 'inventory', 'users'];

        if (!in_array($reportName, $allowedReports, true)) {
            throw new InvalidArgumentException('Ungültiger Berichtsname');
        }

        // ✅ escapeshellarg für jede Benutzereingabe verwenden
        $escapedName = escapeshellarg($reportName);

        $output = [];
        $returnCode = 0;

        exec("./bin/generate-report {$escapedName}", $output, $returnCode);

        if ($returnCode !== 0) {
            throw new RuntimeException('Berichtserstellung fehlgeschlagen');
        }

        return implode("\n", $output);
    }
}
```

### A06: Unsicheres Design

```php
<?php

declare(strict_types=1);

// ✅ Implementierung eines Rate Limiters
final class RateLimiter
{
    public function __construct(
        private readonly CacheInterface $cache,
        private readonly int $maxAttempts = 5,
        private readonly int $decaySeconds = 60,
    ) {}

    public function attempt(string $key): bool
    {
        $cacheKey = 'rate_limit:' . $key;
        $attempts = $this->cache->get($cacheKey, 0);

        if ($attempts >= $this->maxAttempts) {
            return false;
        }

        $this->cache->set($cacheKey, $attempts + 1, $this->decaySeconds);

        return true;
    }

    public function tooManyAttempts(string $key): bool
    {
        return $this->cache->get('rate_limit:' . $key, 0) >= $this->maxAttempts;
    }

    public function remainingAttempts(string $key): int
    {
        $attempts = $this->cache->get('rate_limit:' . $key, 0);

        return max(0, $this->maxAttempts - $attempts);
    }

    public function clear(string $key): void
    {
        $this->cache->delete('rate_limit:' . $key);
    }
}

// ✅ Verwendung im Login-Controller
final class LoginController
{
    public function __construct(
        private readonly RateLimiter $rateLimiter,
        private readonly AuthenticationService $authService,
    ) {}

    public function login(Request $request): Response
    {
        $key = 'login:' . $request->getClientIp();

        if ($this->rateLimiter->tooManyAttempts($key)) {
            return new JsonResponse([
                'error' => 'Zu viele Anmeldeversuche. Bitte später erneut versuchen.',
            ], 429);
        }

        if (!$this->rateLimiter->attempt($key)) {
            return new JsonResponse(['error' => 'Anfragelimit überschritten'], 429);
        }

        try {
            $token = $this->authService->authenticate(
                $request->get('email'),
                $request->get('password'),
            );

            // Limit nach erfolgreichem Login zurücksetzen
            $this->rateLimiter->clear($key);

            return new JsonResponse(['token' => $token]);
        } catch (AuthenticationException $e) {
            return new JsonResponse(['error' => 'Ungültige Anmeldedaten'], 401);
        }
    }
}
```

### A07: Authentifizierungsfehler

```php
<?php

declare(strict_types=1);

// ✅ Sichere Sitzungsverwaltung
final class SessionManager
{
    public function __construct(
        private readonly int $lifetime = 1800, // 30 minutes
    ) {}

    public function start(): void
    {
        if (session_status() === PHP_SESSION_ACTIVE) {
            return;
        }

        // PHP 8.6: use_strict_mode und cookie_httponly sind standardmäßig 1, cookie_samesite ist standardmäßig Lax; diese Einstellungen explizit beibehalten
        ini_set('session.cookie_httponly', '1');
        ini_set('session.cookie_secure', '1');
        ini_set('session.cookie_samesite', 'Strict');
        ini_set('session.use_strict_mode', '1');
        ini_set('session.gc_maxlifetime', (string) $this->lifetime);

        session_start();
    }

    public function regenerate(): void
    {
        session_regenerate_id(true);
    }

    public function destroy(): void
    {
        $_SESSION = [];

        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(
                session_name(),
                '',
                time() - 42000,
                $params['path'],
                $params['domain'],
                $params['secure'],
                $params['httponly'],
            );
        }

        session_destroy();
    }
}

// ✅ CSRF-Schutz
final class CsrfTokenManager
{
    public function generateToken(): string
    {
        $token = bin2hex(random_bytes(32));
        $_SESSION['csrf_token'] = $token;

        return $token;
    }

    public function validateToken(string $token): bool
    {
        if (!isset($_SESSION['csrf_token'])) {
            return false;
        }

        return hash_equals($_SESSION['csrf_token'], $token);
    }
}
```

### A08: Fehler bei der Software- oder Datenintegrität

```php
<?php

declare(strict_types=1);

// ✅ Validierung von Datei-Uploads
final class FileUploader
{
    private const ALLOWED_MIME_TYPES = [
        'image/jpeg',
        'image/png',
        'image/gif',
        'application/pdf',
    ];

    private const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif', 'pdf'];

    private const MAX_SIZE = 5 * 1024 * 1024; // 5MB

    public function __construct(
        private readonly string $uploadDir,
    ) {}

    public function upload(UploadedFileInterface $file): string
    {
        // Größe validieren
        if ($file->getSize() > self::MAX_SIZE) {
            throw new InvalidArgumentException('Datei zu groß');
        }

        // MIME-Typ validieren (aus dem Dateiinhalt, nicht aus dem Header)
        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $tempPath = $file->getStream()->getMetadata('uri');
        $mimeType = $finfo->file($tempPath);

        if (!in_array($mimeType, self::ALLOWED_MIME_TYPES, true)) {
            throw new InvalidArgumentException('Ungültiger Dateityp');
        }

        // Dateiendung validieren
        $originalName = $file->getClientFilename();
        $extension = strtolower(pathinfo($originalName, PATHINFO_EXTENSION));

        if (!in_array($extension, self::ALLOWED_EXTENSIONS, true)) {
            throw new InvalidArgumentException('Ungültige Dateiendung');
        }

        // Sicheren Dateinamen erzeugen
        $newFilename = bin2hex(random_bytes(16)) . '.' . $extension;
        $targetPath = $this->uploadDir . '/' . $newFilename;

        // Datei verschieben
        $file->moveTo($targetPath);

        return $newFilename;
    }
}
```

### A09: Fehler bei Sicherheitsprotokollierung und Alarmierung

```php
<?php

declare(strict_types=1);

// ✅ Logger für Sicherheitsereignisse
final class SecurityLogger
{
    public function __construct(
        private readonly LoggerInterface $logger,
    ) {}

    public function logLoginAttempt(
        string $email,
        bool $success,
        string $ipAddress,
    ): void {
        $level = $success ? LogLevel::INFO : LogLevel::WARNING;

        $this->logger->log($level, 'Login attempt', [
            'email' => $email,
            'success' => $success,
            'ip_address' => $ipAddress,
            'timestamp' => (new DateTimeImmutable())->format(DATE_ATOM),
            'user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? 'unknown',
        ]);
    }

    public function logAccessDenied(
        string $userId,
        string $resource,
        string $action,
    ): void {
        $this->logger->warning('Access denied', [
            'user_id' => $userId,
            'resource' => $resource,
            'action' => $action,
            'timestamp' => (new DateTimeImmutable())->format(DATE_ATOM),
        ]);
    }

    public function logSuspiciousActivity(
        string $description,
        array $context = [],
    ): void {
        $this->logger->error('Suspicious activity', array_merge([
            'description' => $description,
            'timestamp' => (new DateTimeImmutable())->format(DATE_ATOM),
        ], $context));
    }
}
```

### A10: Fehlerhafte Behandlung von Ausnahmesituationen

```php
<?php

declare(strict_types=1);

// ✅ Fail closed: Details protokollieren, generischen Fehler zurückgeben
final class PaymentController
{
    public function __construct(
        private readonly PaymentGatewayInterface $gateway,
        private readonly LoggerInterface $logger,
    ) {}

    public function pay(Order $order): JsonResponse
    {
        try {
            $this->gateway->charge($order);
        } catch (\Throwable $e) {
            $this->logger->error('Zahlung fehlgeschlagen', ['exception' => $e]);

            return new JsonResponse(['error' => 'Zahlung fehlgeschlagen'], 502);
        }

        return new JsonResponse(['status' => 'paid']);
    }
}

// ❌ SCHLECHT: ein leerer catch-Block, der weitermacht, als wäre die Zahlung erfolgreich gewesen
```

## XSS-Schutz

```php
<?php

declare(strict_types=1);

// ✅ Ausgabekodierung
final class HtmlEncoder
{
    public static function encode(string $value): string
    {
        return htmlspecialchars($value, ENT_QUOTES | ENT_HTML5, 'UTF-8');
    }

    public static function encodeAttribute(string $value): string
    {
        return htmlspecialchars($value, ENT_QUOTES | ENT_HTML5, 'UTF-8');
    }

    public static function encodeJs(string $value): string
    {
        return json_encode($value, JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_HEX_AMP);
    }
}

// Verwendung in Templates
// ✅ GUT
echo HtmlEncoder::encode($userInput);
echo '<div data-value="' . HtmlEncoder::encodeAttribute($value) . '">';

// ❌ SCHLECHT — So etwas niemals tun
echo $userInput;
echo "<script>var data = '{$userInput}';</script>";
```

## Verwaltung von Secrets

```php
<?php

declare(strict_types=1);

// ✅ Secrets aus der Umgebung (oder einem Vault) lesen, nie aus dem Code
$databaseUrl = $_ENV['DATABASE_URL'] ?? throw new RuntimeException('DATABASE_URL is not set');

// ✅ #[\SensitiveParameter] (PHP 8.2+) verbirgt den Wert in Stacktraces
function connect(string $dsn, string $user, #[\SensitiveParameter] string $password): PDO
{
    return new PDO($dsn, $user, $password);
}

// ❌ SCHLECHT: fest codiertes Secret
$apiKey = 'hard-coded-api-key';
```

## Sicherheits-Checkliste

- [ ] Alle Benutzereingaben validiert und bereinigt
- [ ] Prepared Statements für alle Datenbankabfragen
- [ ] Passwort-Hashing mit Argon2id (128 MiB, t≥3) — nie bcrypt in neuem Code
- [ ] CSRF-Schutz in allen Formularen
- [ ] Rate Limiting auf Authentifizierungs-Endpunkten
- [ ] Sicherheits-Header konfiguriert
- [ ] Session-Cookies mit HttpOnly und Secure
- [ ] Datei-Uploads validiert (Typ, Größe, Inhalt)
- [ ] Keine sensiblen Daten in URLs oder Logs
- [ ] Abhängigkeiten werden regelmäßig geprüft
- [ ] Fehlermeldungen geben keine Informationen preis
- [ ] HTTPS überall erzwungen
