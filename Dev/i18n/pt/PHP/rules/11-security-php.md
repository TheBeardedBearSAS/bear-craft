# Boas práticas de segurança PHP

## Proteção OWASP Top 10:2025

### A01: Quebra de controle de acesso

```php
<?php

declare(strict_types=1);

// ✅ Implementar verificações de autorização adequadas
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
            throw new NotFoundHttpException('Pedido não encontrado');
        }

        // ✅ Verificar a propriedade ou a permissão
        if (!$this->authChecker->isGranted('VIEW', $order)) {
            throw new AccessDeniedHttpException('Acesso negado');
        }

        return new JsonResponse($order);
    }
}

// ✅ Voter para autorização granular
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
        // O proprietário pode visualizar
        if ($order->getCustomerId()->equals($user->getId())) {
            return true;
        }

        // O administrador pode ver tudo
        return $user->hasRole('ROLE_ADMIN');
    }
}
```

#### Falsificação de requisição do lado do servidor (SSRF)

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
        '169.254.169.254', // metadados da AWS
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
            throw new InvalidArgumentException('URL inválida');
        }

        // Validar o esquema
        $scheme = $parsedUrl['scheme'] ?? '';
        if (!in_array($scheme, self::ALLOWED_SCHEMES, true)) {
            throw new SecurityException('Apenas URLs HTTPS são permitidas');
        }

        // Validar o host
        $host = $parsedUrl['host'] ?? '';

        if (in_array($host, self::BLOCKED_HOSTS, true)) {
            throw new SecurityException('Não é permitido o acesso a hosts internos');
        }

        // Verificar se é um IP privado
        $ip = gethostbyname($host);
        if ($this->isPrivateIp($ip)) {
            throw new SecurityException('Não é permitido o acesso a IPs privados');
        }

        // Verificar a lista de permissões, se configurada
        if (!empty($this->allowedHosts) && !in_array($host, $this->allowedHosts, true)) {
            throw new SecurityException('O host não está na lista permitida');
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

### A02: Configuração de segurança incorreta

```php
<?php

// Configurações de segurança do php.ini (produção)

// ✅ Desativar funções perigosas
// disable_functions = exec,passthru,shell_exec,system,proc_open,popen

// ✅ Tratamento de erros
// display_errors = Off
// display_startup_errors = Off
// log_errors = On
// error_log = /var/log/php/error.log

// ✅ Segurança da sessão
// PHP 8.6: use_strict_mode e cookie_httponly valem 1 por padrão, cookie_samesite vale Lax; manter estas configurações explícitas
// session.cookie_httponly = 1
// session.cookie_secure = 1
// session.cookie_samesite = Strict
// session.use_strict_mode = 1
// session.use_only_cookies = 1

// ✅ Upload de arquivos
// file_uploads = On
// upload_max_filesize = 2M
// max_file_uploads = 5

// ✅ Expor menos informações
// expose_php = Off
// allow_url_fopen = Off
// allow_url_include = Off
```

```php
<?php

declare(strict_types=1);

// ✅ Middleware de cabeçalhos de segurança
final class SecurityHeadersMiddleware
{
    public function process(
        ServerRequestInterface $request,
        RequestHandlerInterface $handler,
    ): ResponseInterface {
        $response = $handler->handle($request);

        // X-XSS-Protection está obsoleto — basear-se em CSP Level 3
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

### A03: Falhas na cadeia de suprimentos de software

```bash
# Verificar vulnerabilidades conhecidas
composer audit

# Atualizar dependências
composer update

# Verificar pacotes desatualizados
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

### A04: Falhas criptográficas

```php
<?php

declare(strict_types=1);

// ✅ Hash de senhas com Argon2id — obrigatório em projetos novos (regra 11)
final class Argon2PasswordHasher
{
    public function hash(string $password): string
    {
        // 128 MiB de RAM (mínimo da regra 11), t=4 excede o piso t≥3, 1 thread
        return password_hash($password, PASSWORD_ARGON2ID, [
            'memory_cost' => 131072, // 128 MiB em KiB — mínimo da regra 11
            'time_cost'   => 4,      // ≥3 obrigatório; 4 recomendado para alta segurança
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

// ❌ Legado — bcrypt (PASSWORD_DEFAULT) — NÃO use em código novo (regra 11: NUNCA bcrypt)
// Mantenha apenas para migrar os hashes bcrypt existentes para Argon2id via needsRehash().
final class LegacyBcryptHasher
{
    public function verify(string $password, string $hash): bool
    {
        return password_verify($password, $hash);
    }

    public function needsRehash(string $hash): bool
    {
        // Migrar para Argon2id no próximo login bem-sucedido
        return password_needs_rehash($hash, PASSWORD_DEFAULT, ['cost' => 12]);
    }
}

// ✅ Criptografia de dados
final class Encryptor
{
    private const CIPHER = 'aes-256-gcm';

    public function __construct(
        private readonly string $secretKey,
    ) {
        if (strlen($secretKey) !== 32) {
            throw new InvalidArgumentException('A chave deve ter 32 bytes');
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

        // Concatenar IV + tag + dados criptografados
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
            throw new RuntimeException('Falha na descriptografia');
        }

        return $decrypted;
    }
}
```

### A05: Injeção

```php
<?php

declare(strict_types=1);

// ✅ Prevenção de injeção SQL — consultas preparadas
final class UserRepository
{
    public function __construct(
        private readonly PDO $pdo,
    ) {}

    // ✅ BOM: consulta parametrizada
    public function findByEmail(string $email): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT * FROM users WHERE email = :email'
        );
        $stmt->execute(['email' => $email]);

        $result = $stmt->fetch(PDO::FETCH_ASSOC);

        return $result ?: null;
    }

    // ❌ RUIM: nunca faça isso!
    public function findByEmailUnsafe(string $email): ?array
    {
        // VULNERÁVEL A INJEÇÃO SQL
        $sql = "SELECT * FROM users WHERE email = '{$email}'";
        // ...
    }

    // ✅ Consultas dinâmicas com lista de permissões
    public function findWithSorting(string $column, string $direction): array
    {
        // Lista de colunas permitidas
        $allowedColumns = ['name', 'email', 'created_at'];
        $allowedDirections = ['ASC', 'DESC'];

        if (!in_array($column, $allowedColumns, true)) {
            throw new InvalidArgumentException('Coluna inválida');
        }

        if (!in_array(strtoupper($direction), $allowedDirections, true)) {
            $direction = 'ASC';
        }

        // Nomes de colunas não podem ser parametrizados, mas já foram validados
        $stmt = $this->pdo->prepare(
            "SELECT * FROM users ORDER BY {$column} {$direction}"
        );
        $stmt->execute();

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}

// ✅ Prevenção de injeção de comandos
final class ReportGenerator
{
    public function generate(string $reportName): string
    {
        // Lista de nomes de relatórios permitidos
        $allowedReports = ['sales', 'inventory', 'users'];

        if (!in_array($reportName, $allowedReports, true)) {
            throw new InvalidArgumentException('Nome de relatório inválido');
        }

        // ✅ Use escapeshellarg em toda entrada do usuário
        $escapedName = escapeshellarg($reportName);

        $output = [];
        $returnCode = 0;

        exec("./bin/generate-report {$escapedName}", $output, $returnCode);

        if ($returnCode !== 0) {
            throw new RuntimeException('Falha na geração do relatório');
        }

        return implode("\n", $output);
    }
}
```

### A06: Design inseguro

```php
<?php

declare(strict_types=1);

// ✅ Implementação de um rate limiter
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

// ✅ Uso no controlador de login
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
                'error' => 'Muitas tentativas de login. Tente novamente mais tarde.',
            ], 429);
        }

        if (!$this->rateLimiter->attempt($key)) {
            return new JsonResponse(['error' => 'Limite de requisições excedido'], 429);
        }

        try {
            $token = $this->authService->authenticate(
                $request->get('email'),
                $request->get('password'),
            );

            // Reiniciar o limite após login bem-sucedido
            $this->rateLimiter->clear($key);

            return new JsonResponse(['token' => $token]);
        } catch (AuthenticationException $e) {
            return new JsonResponse(['error' => 'Credenciais inválidas'], 401);
        }
    }
}
```

### A07: Falhas de autenticação

```php
<?php

declare(strict_types=1);

// ✅ Gerenciamento seguro de sessões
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

        // PHP 8.6: use_strict_mode e cookie_httponly valem 1 por padrão, cookie_samesite vale Lax; manter estas configurações explícitas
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

// ✅ Proteção CSRF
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

### A08: Falhas de integridade de software ou de dados

```php
<?php

declare(strict_types=1);

// ✅ Validação de upload de arquivos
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
        // Validar o tamanho
        if ($file->getSize() > self::MAX_SIZE) {
            throw new InvalidArgumentException('Arquivo grande demais');
        }

        // Validar o tipo MIME (a partir do conteúdo, não do cabeçalho)
        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $tempPath = $file->getStream()->getMetadata('uri');
        $mimeType = $finfo->file($tempPath);

        if (!in_array($mimeType, self::ALLOWED_MIME_TYPES, true)) {
            throw new InvalidArgumentException('Tipo de arquivo inválido');
        }

        // Validar a extensão
        $originalName = $file->getClientFilename();
        $extension = strtolower(pathinfo($originalName, PATHINFO_EXTENSION));

        if (!in_array($extension, self::ALLOWED_EXTENSIONS, true)) {
            throw new InvalidArgumentException('Extensão de arquivo inválida');
        }

        // Gerar um nome de arquivo seguro
        $newFilename = bin2hex(random_bytes(16)) . '.' . $extension;
        $targetPath = $this->uploadDir . '/' . $newFilename;

        // Mover o arquivo
        $file->moveTo($targetPath);

        return $newFilename;
    }
}
```

### A09: Falhas de registro e alerta de segurança

```php
<?php

declare(strict_types=1);

// ✅ Logger de eventos de segurança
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

### A10: Tratamento inadequado de condições excepcionais

```php
<?php

declare(strict_types=1);

// ✅ Falhar fechado: registre os detalhes e retorne um erro genérico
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
            $this->logger->error('Falha no pagamento', ['exception' => $e]);

            return new JsonResponse(['error' => 'Falha no pagamento'], 502);
        }

        return new JsonResponse(['status' => 'paid']);
    }
}

// ❌ RUIM: um catch vazio que continua como se o pagamento tivesse dado certo
```

## Prevenção de XSS

```php
<?php

declare(strict_types=1);

// ✅ Codificação de saída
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

// Uso em templates
// ✅ BOM
echo HtmlEncoder::encode($userInput);
echo '<div data-value="' . HtmlEncoder::encodeAttribute($value) . '">';

// ❌ RUIM - Nunca faça isso
echo $userInput;
echo "<script>var data = '{$userInput}';</script>";
```

## Gerenciamento de segredos

```php
<?php

declare(strict_types=1);

// ✅ Leia os segredos do ambiente (ou de um vault), nunca do código
$databaseUrl = $_ENV['DATABASE_URL'] ?? throw new RuntimeException('DATABASE_URL is not set');

// ✅ #[\SensitiveParameter] (PHP 8.2+) oculta o valor nos stack traces
function connect(string $dsn, string $user, #[\SensitiveParameter] string $password): PDO
{
    return new PDO($dsn, $user, $password);
}

// ❌ RUIM: segredo fixo no código
$apiKey = 'hard-coded-api-key';
```

## Checklist de segurança

- [ ] Toda entrada do usuário validada e sanitizada
- [ ] Consultas preparadas em todas as consultas ao banco de dados
- [ ] Hash de senhas com Argon2id (128 MiB, t≥3) — nunca bcrypt em código novo
- [ ] Proteção CSRF em todos os formulários
- [ ] Rate limiting nos endpoints de autenticação
- [ ] Cabeçalhos de segurança configurados
- [ ] Cookies de sessão HttpOnly e Secure
- [ ] Uploads de arquivos validados (tipo, tamanho, conteúdo)
- [ ] Nenhum dado sensível em URLs ou logs
- [ ] Dependências auditadas regularmente
- [ ] Mensagens de erro não vazam informações
- [ ] HTTPS obrigatório em todo lugar
