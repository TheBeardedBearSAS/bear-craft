# Buenas prácticas de seguridad PHP

## Protección OWASP Top 10:2025

### A01: Control de acceso defectuoso

```php
<?php

declare(strict_types=1);

// ✅ Implementar comprobaciones de autorización adecuadas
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
            throw new NotFoundHttpException('Pedido no encontrado');
        }

        // ✅ Comprobar la propiedad o el permiso
        if (!$this->authChecker->isGranted('VIEW', $order)) {
            throw new AccessDeniedHttpException('Acceso denegado');
        }

        return new JsonResponse($order);
    }
}

// ✅ Voter para una autorización detallada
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
        // El propietario puede ver
        if ($order->getCustomerId()->equals($user->getId())) {
            return true;
        }

        // El administrador puede ver todo
        return $user->hasRole('ROLE_ADMIN');
    }
}
```

#### Falsificación de peticiones del lado del servidor (SSRF)

```php
<?php

declare(strict_types=1);

// ✅ Cliente HTTP protegido contra SSRF
final class SafeHttpClient
{
    private const ALLOWED_SCHEMES = ['https'];

    private const BLOCKED_HOSTS = [
        '127.0.0.1',
        'localhost',
        '0.0.0.0',
        '169.254.169.254', // metadatos de AWS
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
            throw new InvalidArgumentException('URL no válida');
        }

        // Validar el esquema
        $scheme = $parsedUrl['scheme'] ?? '';
        if (!in_array($scheme, self::ALLOWED_SCHEMES, true)) {
            throw new SecurityException('Solo se permiten URL HTTPS');
        }

        // Validar el host
        $host = $parsedUrl['host'] ?? '';

        if (in_array($host, self::BLOCKED_HOSTS, true)) {
            throw new SecurityException('No se permite el acceso a hosts internos');
        }

        // Comprobar si es una IP privada
        $ip = gethostbyname($host);
        if ($this->isPrivateIp($ip)) {
            throw new SecurityException('No se permite el acceso a IP privadas');
        }

        // Comprobar la lista blanca si está configurada
        if (!empty($this->allowedHosts) && !in_array($host, $this->allowedHosts, true)) {
            throw new SecurityException('El host no está en la lista permitida');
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

### A02: Configuración de seguridad incorrecta

```php
<?php

// Ajustes de seguridad de php.ini (producción)

// ✅ Deshabilitar funciones peligrosas
// disable_functions = exec,passthru,shell_exec,system,proc_open,popen

// ✅ Gestión de errores
// display_errors = Off
// display_startup_errors = Off
// log_errors = On
// error_log = /var/log/php/error.log

// ✅ Seguridad de la sesión
// PHP 8.6: use_strict_mode y cookie_httponly valen 1 por defecto, cookie_samesite vale Lax; mantener estos ajustes explícitos
// session.cookie_httponly = 1
// session.cookie_secure = 1
// session.cookie_samesite = Strict
// session.use_strict_mode = 1
// session.use_only_cookies = 1

// ✅ Subida de archivos
// file_uploads = On
// upload_max_filesize = 2M
// max_file_uploads = 5

// ✅ Exponer menos información
// expose_php = Off
// allow_url_fopen = Off
// allow_url_include = Off
```

```php
<?php

declare(strict_types=1);

// ✅ Middleware de cabeceras de seguridad
final class SecurityHeadersMiddleware
{
    public function process(
        ServerRequestInterface $request,
        RequestHandlerInterface $handler,
    ): ResponseInterface {
        $response = $handler->handle($request);

        // X-XSS-Protection está obsoleto — basarse en CSP Level 3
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

### A03: Fallos en la cadena de suministro de software

```bash
# Buscar vulnerabilidades conocidas
composer audit

# Actualizar dependencias
composer update

# Listar paquetes obsoletos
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

### A04: Fallos criptográficos

```php
<?php

declare(strict_types=1);

// ✅ Hash de contraseñas con Argon2id — obligatorio en proyectos nuevos (regla 11)
final class Argon2PasswordHasher
{
    public function hash(string $password): string
    {
        // 128 MiB de RAM (mínimo de la regla 11), t=4 supera el umbral t≥3, 1 hilo
        return password_hash($password, PASSWORD_ARGON2ID, [
            'memory_cost' => 131072, // 128 MiB en KiB — mínimo de la regla 11
            'time_cost'   => 4,      // ≥3 obligatorio; 4 recomendado para alta seguridad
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

// ❌ Heredado — bcrypt (PASSWORD_DEFAULT) — NO usar en código nuevo (regla 11: NUNCA bcrypt)
// Conservar solo para migrar los hashes bcrypt existentes a Argon2id mediante needsRehash().
final class LegacyBcryptHasher
{
    public function verify(string $password, string $hash): bool
    {
        return password_verify($password, $hash);
    }

    public function needsRehash(string $hash): bool
    {
        // Migrar a Argon2id en el próximo inicio de sesión correcto
        return password_needs_rehash($hash, PASSWORD_DEFAULT, ['cost' => 12]);
    }
}

// ✅ Cifrado de datos
final class Encryptor
{
    private const CIPHER = 'aes-256-gcm';

    public function __construct(
        private readonly string $secretKey,
    ) {
        if (strlen($secretKey) !== 32) {
            throw new InvalidArgumentException('La clave debe tener 32 bytes');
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

        // Concatenar IV + tag + datos cifrados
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
            throw new RuntimeException('Error al descifrar');
        }

        return $decrypted;
    }
}
```

### A05: Inyección

```php
<?php

declare(strict_types=1);

// ✅ Prevención de inyección SQL: sentencias preparadas
final class UserRepository
{
    public function __construct(
        private readonly PDO $pdo,
    ) {}

    // ✅ BIEN: consulta parametrizada
    public function findByEmail(string $email): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT * FROM users WHERE email = :email'
        );
        $stmt->execute(['email' => $email]);

        $result = $stmt->fetch(PDO::FETCH_ASSOC);

        return $result ?: null;
    }

    // ❌ MAL: ¡no hacer esto nunca!
    public function findByEmailUnsafe(string $email): ?array
    {
        // VULNERABLE A INYECCIÓN SQL
        $sql = "SELECT * FROM users WHERE email = '{$email}'";
        // ...
    }

    // ✅ Consultas dinámicas con lista blanca
    public function findWithSorting(string $column, string $direction): array
    {
        // Lista blanca de columnas permitidas
        $allowedColumns = ['name', 'email', 'created_at'];
        $allowedDirections = ['ASC', 'DESC'];

        if (!in_array($column, $allowedColumns, true)) {
            throw new InvalidArgumentException('Columna no válida');
        }

        if (!in_array(strtoupper($direction), $allowedDirections, true)) {
            $direction = 'ASC';
        }

        // Los nombres de columna no se pueden parametrizar, pero ya se han validado
        $stmt = $this->pdo->prepare(
            "SELECT * FROM users ORDER BY {$column} {$direction}"
        );
        $stmt->execute();

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}

// ✅ Prevención de inyección de comandos
final class ReportGenerator
{
    public function generate(string $reportName): string
    {
        // Lista blanca de nombres de informes permitidos
        $allowedReports = ['sales', 'inventory', 'users'];

        if (!in_array($reportName, $allowedReports, true)) {
            throw new InvalidArgumentException('Nombre de informe no válido');
        }

        // ✅ Usar escapeshellarg en cualquier entrada del usuario
        $escapedName = escapeshellarg($reportName);

        $output = [];
        $returnCode = 0;

        exec("./bin/generate-report {$escapedName}", $output, $returnCode);

        if ($returnCode !== 0) {
            throw new RuntimeException('Error al generar el informe');
        }

        return implode("\n", $output);
    }
}
```

### A06: Diseño inseguro

```php
<?php

declare(strict_types=1);

// ✅ Implementación de un rate limiter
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

// ✅ Uso en el controlador de inicio de sesión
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
                'error' => 'Demasiados intentos de inicio de sesión. Inténtelo más tarde.',
            ], 429);
        }

        if (!$this->rateLimiter->attempt($key)) {
            return new JsonResponse(['error' => 'Límite de peticiones superado'], 429);
        }

        try {
            $token = $this->authService->authenticate(
                $request->get('email'),
                $request->get('password'),
            );

            // Restablecer el límite tras un inicio de sesión correcto
            $this->rateLimiter->clear($key);

            return new JsonResponse(['token' => $token]);
        } catch (AuthenticationException $e) {
            return new JsonResponse(['error' => 'Credenciales no válidas'], 401);
        }
    }
}
```

### A07: Fallos de autenticación

```php
<?php

declare(strict_types=1);

// ✅ Gestión segura de sesiones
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

        // PHP 8.6: use_strict_mode y cookie_httponly valen 1 por defecto, cookie_samesite vale Lax; mantener estos ajustes explícitos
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

// ✅ Protección CSRF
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

### A08: Fallos de integridad del software o de los datos

```php
<?php

declare(strict_types=1);

// ✅ Validación de archivos subidos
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
        // Validar el tamaño
        if ($file->getSize() > self::MAX_SIZE) {
            throw new InvalidArgumentException('Archivo demasiado grande');
        }

        // Validar el tipo MIME (a partir del contenido, no de la cabecera)
        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $tempPath = $file->getStream()->getMetadata('uri');
        $mimeType = $finfo->file($tempPath);

        if (!in_array($mimeType, self::ALLOWED_MIME_TYPES, true)) {
            throw new InvalidArgumentException('Tipo de archivo no válido');
        }

        // Validar la extensión
        $originalName = $file->getClientFilename();
        $extension = strtolower(pathinfo($originalName, PATHINFO_EXTENSION));

        if (!in_array($extension, self::ALLOWED_EXTENSIONS, true)) {
            throw new InvalidArgumentException('Extensión de archivo no válida');
        }

        // Generar un nombre de archivo seguro
        $newFilename = bin2hex(random_bytes(16)) . '.' . $extension;
        $targetPath = $this->uploadDir . '/' . $newFilename;

        // Mover el archivo
        $file->moveTo($targetPath);

        return $newFilename;
    }
}
```

### A09: Fallos de registro y alertas de seguridad

```php
<?php

declare(strict_types=1);

// ✅ Registro de eventos de seguridad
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

### A10: Gestión incorrecta de condiciones excepcionales

```php
<?php

declare(strict_types=1);

// ✅ Fallar en cerrado: registrar el detalle y devolver un error genérico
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
            $this->logger->error('Error en el pago', ['exception' => $e]);

            return new JsonResponse(['error' => 'Error en el pago'], 502);
        }

        return new JsonResponse(['status' => 'paid']);
    }
}

// ❌ MAL: un catch vacío que continúa como si el pago hubiera tenido éxito
```

## Prevención de XSS

```php
<?php

declare(strict_types=1);

// ✅ Codificación de salida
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

// Uso en plantillas
// ✅ BIEN
echo HtmlEncoder::encode($userInput);
echo '<div data-value="' . HtmlEncoder::encodeAttribute($value) . '">';

// ❌ MAL - No hacer esto nunca
echo $userInput;
echo "<script>var data = '{$userInput}';</script>";
```

## Gestión de secretos

```php
<?php

declare(strict_types=1);

// ✅ Leer los secretos del entorno (o de un vault), nunca del código
$databaseUrl = $_ENV['DATABASE_URL'] ?? throw new RuntimeException('DATABASE_URL is not set');

// ✅ #[\SensitiveParameter] (PHP 8.2+) oculta el valor en las trazas de pila
function connect(string $dsn, string $user, #[\SensitiveParameter] string $password): PDO
{
    return new PDO($dsn, $user, $password);
}

// ❌ MAL: secreto escrito en el código
$apiKey = 'hard-coded-api-key';
```

## Checklist de seguridad

- [ ] Toda entrada del usuario validada y saneada
- [ ] Sentencias preparadas en todas las consultas a la base de datos
- [ ] Hash de contraseñas con Argon2id (128 MiB, t≥3) — nunca bcrypt en código nuevo
- [ ] Protección CSRF en todos los formularios
- [ ] Limitación de peticiones en los endpoints de autenticación
- [ ] Cabeceras de seguridad configuradas
- [ ] Cookies de sesión HttpOnly y Secure
- [ ] Archivos subidos validados (tipo, tamaño, contenido)
- [ ] Ningún dato sensible en URL ni en logs
- [ ] Dependencias auditadas con regularidad
- [ ] Los mensajes de error no filtran información
- [ ] HTTPS obligatorio en todas partes
