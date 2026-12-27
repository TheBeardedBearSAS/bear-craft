# Bonnes pratiques de sécurité PHP

## Protection OWASP Top 10:2025

### A01 : Contrôle d'accès défaillant

```php
<?php

declare(strict_types=1);

// ✅ Implémenter des contrôles d'autorisation corrects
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
            throw new NotFoundHttpException('Commande introuvable');
        }

        // ✅ Vérifier la propriété ou la permission
        if (!$this->authChecker->isGranted('VIEW', $order)) {
            throw new AccessDeniedHttpException('Accès refusé');
        }

        return new JsonResponse($order);
    }
}

// ✅ Voter pour une autorisation fine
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
        // Le propriétaire peut voir
        if ($order->getCustomerId()->equals($user->getId())) {
            return true;
        }

        // L'administrateur peut tout voir
        return $user->hasRole('ROLE_ADMIN');
    }
}
```

#### Falsification de requête côté serveur (SSRF)

```php
<?php

declare(strict_types=1);

// ✅ Client HTTP protégé contre les SSRF
final class SafeHttpClient
{
    private const ALLOWED_SCHEMES = ['https'];

    private const BLOCKED_HOSTS = [
        '127.0.0.1',
        'localhost',
        '0.0.0.0',
        '169.254.169.254', // métadonnées AWS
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
            throw new InvalidArgumentException('URL invalide');
        }

        // Valider le schéma
        $scheme = $parsedUrl['scheme'] ?? '';
        if (!in_array($scheme, self::ALLOWED_SCHEMES, true)) {
            throw new SecurityException('Seules les URL HTTPS sont autorisées');
        }

        // Valider l'hôte
        $host = $parsedUrl['host'] ?? '';

        if (in_array($host, self::BLOCKED_HOSTS, true)) {
            throw new SecurityException('Accès aux hôtes internes interdit');
        }

        // Vérifier s'il s'agit d'une IP privée
        $ip = gethostbyname($host);
        if ($this->isPrivateIp($ip)) {
            throw new SecurityException('Accès aux IP privées interdit');
        }

        // Vérifier la liste blanche si elle est configurée
        if (!empty($this->allowedHosts) && !in_array($host, $this->allowedHosts, true)) {
            throw new SecurityException('Hôte absent de la liste autorisée');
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

### A02 : Mauvaise configuration de sécurité

```php
<?php

// Réglages de sécurité php.ini (production)

// ✅ Désactiver les fonctions dangereuses
// disable_functions = exec,passthru,shell_exec,system,proc_open,popen

// ✅ Gestion des erreurs
// display_errors = Off
// display_startup_errors = Off
// log_errors = On
// error_log = /var/log/php/error.log

// ✅ Sécurité des sessions
// PHP 8.6 : use_strict_mode et cookie_httponly valent 1 par défaut, cookie_samesite vaut Lax ; garder ces réglages explicites
// session.cookie_httponly = 1
// session.cookie_secure = 1
// session.cookie_samesite = Strict
// session.use_strict_mode = 1
// session.use_only_cookies = 1

// ✅ Envoi de fichiers
// file_uploads = On
// upload_max_filesize = 2M
// max_file_uploads = 5

// ✅ Exposer moins d'informations
// expose_php = Off
// allow_url_fopen = Off
// allow_url_include = Off
```

```php
<?php

declare(strict_types=1);

// ✅ Middleware des en-têtes de sécurité
final class SecurityHeadersMiddleware
{
    public function process(
        ServerRequestInterface $request,
        RequestHandlerInterface $handler,
    ): ResponseInterface {
        $response = $handler->handle($request);

        // X-XSS-Protection est déprécié — s'appuyer sur CSP Level 3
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

### A03 : Défaillances de la chaîne d'approvisionnement logicielle

```bash
# Rechercher les vulnérabilités connues
composer audit

# Mettre à jour les dépendances
composer update

# Lister les paquets obsolètes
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

### A04 : Défaillances cryptographiques

```php
<?php

declare(strict_types=1);

// ✅ Hachage des mots de passe avec Argon2id — obligatoire pour les nouveaux projets (règle 11)
final class Argon2PasswordHasher
{
    public function hash(string $password): string
    {
        // 128 Mio de RAM (minimum de la règle 11), t=4 dépasse le plancher t≥3, 1 thread
        return password_hash($password, PASSWORD_ARGON2ID, [
            'memory_cost' => 131072, // 128 Mio en Kio — minimum de la règle 11
            'time_cost'   => 4,      // ≥3 requis ; 4 recommandé en haute sécurité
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

// ❌ Legacy — bcrypt (PASSWORD_DEFAULT) — NE PAS utiliser dans du nouveau code (règle 11 : JAMAIS bcrypt)
// À conserver uniquement pour migrer les hashes bcrypt existants vers Argon2id via needsRehash().
final class LegacyBcryptHasher
{
    public function verify(string $password, string $hash): bool
    {
        return password_verify($password, $hash);
    }

    public function needsRehash(string $hash): bool
    {
        // Migrer vers Argon2id à la prochaine connexion réussie
        return password_needs_rehash($hash, PASSWORD_DEFAULT, ['cost' => 12]);
    }
}

// ✅ Chiffrement des données
final class Encryptor
{
    private const CIPHER = 'aes-256-gcm';

    public function __construct(
        private readonly string $secretKey,
    ) {
        if (strlen($secretKey) !== 32) {
            throw new InvalidArgumentException('La clé doit faire 32 octets');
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

        // Concaténer IV + tag + données chiffrées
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
            throw new RuntimeException('Échec du déchiffrement');
        }

        return $decrypted;
    }
}
```

### A05 : Injection

```php
<?php

declare(strict_types=1);

// ✅ Prévention des injections SQL — requêtes préparées
final class UserRepository
{
    public function __construct(
        private readonly PDO $pdo,
    ) {}

    // ✅ BON : requête paramétrée
    public function findByEmail(string $email): ?array
    {
        $stmt = $this->pdo->prepare(
            'SELECT * FROM users WHERE email = :email'
        );
        $stmt->execute(['email' => $email]);

        $result = $stmt->fetch(PDO::FETCH_ASSOC);

        return $result ?: null;
    }

    // ❌ MAUVAIS : ne jamais faire cela !
    public function findByEmailUnsafe(string $email): ?array
    {
        // VULNÉRABLE À L'INJECTION SQL
        $sql = "SELECT * FROM users WHERE email = '{$email}'";
        // ...
    }

    // ✅ Requêtes dynamiques avec liste blanche
    public function findWithSorting(string $column, string $direction): array
    {
        // Liste blanche des colonnes autorisées
        $allowedColumns = ['name', 'email', 'created_at'];
        $allowedDirections = ['ASC', 'DESC'];

        if (!in_array($column, $allowedColumns, true)) {
            throw new InvalidArgumentException('Colonne invalide');
        }

        if (!in_array(strtoupper($direction), $allowedDirections, true)) {
            $direction = 'ASC';
        }

        // Les noms de colonnes ne sont pas paramétrables, mais ils ont été validés
        $stmt = $this->pdo->prepare(
            "SELECT * FROM users ORDER BY {$column} {$direction}"
        );
        $stmt->execute();

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}

// ✅ Prévention des injections de commandes
final class ReportGenerator
{
    public function generate(string $reportName): string
    {
        // Liste blanche des noms de rapports autorisés
        $allowedReports = ['sales', 'inventory', 'users'];

        if (!in_array($reportName, $allowedReports, true)) {
            throw new InvalidArgumentException('Nom de rapport invalide');
        }

        // ✅ Utiliser escapeshellarg pour toute saisie utilisateur
        $escapedName = escapeshellarg($reportName);

        $output = [];
        $returnCode = 0;

        exec("./bin/generate-report {$escapedName}", $output, $returnCode);

        if ($returnCode !== 0) {
            throw new RuntimeException('Échec de la génération du rapport');
        }

        return implode("\n", $output);
    }
}
```

### A06 : Conception non sécurisée

```php
<?php

declare(strict_types=1);

// ✅ Implémentation d'un rate limiter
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

// ✅ Utilisation dans le contrôleur de connexion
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
                'error' => 'Trop de tentatives de connexion. Réessayez plus tard.',
            ], 429);
        }

        if (!$this->rateLimiter->attempt($key)) {
            return new JsonResponse(['error' => 'Limite de requêtes dépassée'], 429);
        }

        try {
            $token = $this->authService->authenticate(
                $request->get('email'),
                $request->get('password'),
            );

            // Réinitialiser le compteur après une connexion réussie
            $this->rateLimiter->clear($key);

            return new JsonResponse(['token' => $token]);
        } catch (AuthenticationException $e) {
            return new JsonResponse(['error' => 'Identifiants invalides'], 401);
        }
    }
}
```

### A07 : Défaillances d'authentification

```php
<?php

declare(strict_types=1);

// ✅ Gestion sécurisée des sessions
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

        // PHP 8.6 : use_strict_mode et cookie_httponly valent 1 par défaut, cookie_samesite vaut Lax ; garder ces réglages explicites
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

// ✅ Protection CSRF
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

### A08 : Défaillances d'intégrité des logiciels ou des données

```php
<?php

declare(strict_types=1);

// ✅ Validation des fichiers envoyés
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
        // Valider la taille
        if ($file->getSize() > self::MAX_SIZE) {
            throw new InvalidArgumentException('Fichier trop volumineux');
        }

        // Valider le type MIME (à partir du contenu, pas de l'en-tête)
        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $tempPath = $file->getStream()->getMetadata('uri');
        $mimeType = $finfo->file($tempPath);

        if (!in_array($mimeType, self::ALLOWED_MIME_TYPES, true)) {
            throw new InvalidArgumentException('Type de fichier invalide');
        }

        // Valider l'extension
        $originalName = $file->getClientFilename();
        $extension = strtolower(pathinfo($originalName, PATHINFO_EXTENSION));

        if (!in_array($extension, self::ALLOWED_EXTENSIONS, true)) {
            throw new InvalidArgumentException('Extension de fichier invalide');
        }

        // Générer un nom de fichier sûr
        $newFilename = bin2hex(random_bytes(16)) . '.' . $extension;
        $targetPath = $this->uploadDir . '/' . $newFilename;

        // Déplacer le fichier
        $file->moveTo($targetPath);

        return $newFilename;
    }
}
```

### A09 : Défaillances de journalisation et d'alerte de sécurité

```php
<?php

declare(strict_types=1);

// ✅ Journal des événements de sécurité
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

### A10 : Mauvaise gestion des conditions exceptionnelles

```php
<?php

declare(strict_types=1);

// ✅ Échec fermé : journaliser le détail, renvoyer une erreur générique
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
            $this->logger->error('Échec du paiement', ['exception' => $e]);

            return new JsonResponse(['error' => 'Échec du paiement'], 502);
        }

        return new JsonResponse(['status' => 'paid']);
    }
}

// ❌ MAUVAIS : un catch vide qui continue comme si le paiement avait réussi
```

## Prévention XSS

```php
<?php

declare(strict_types=1);

// ✅ Encodage des sorties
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

// Utilisation dans les templates
// ✅ BON
echo HtmlEncoder::encode($userInput);
echo '<div data-value="' . HtmlEncoder::encodeAttribute($value) . '">';

// ❌ MAUVAIS — ne jamais faire cela
echo $userInput;
echo "<script>var data = '{$userInput}';</script>";
```

## Gestion des secrets

```php
<?php

declare(strict_types=1);

// ✅ Lire les secrets depuis l'environnement (ou un coffre), jamais depuis le code
$databaseUrl = $_ENV['DATABASE_URL'] ?? throw new RuntimeException('DATABASE_URL is not set');

// ✅ #[\SensitiveParameter] (PHP 8.2+) masque la valeur dans les traces de pile
function connect(string $dsn, string $user, #[\SensitiveParameter] string $password): PDO
{
    return new PDO($dsn, $user, $password);
}

// ❌ MAUVAIS : secret codé en dur
$apiKey = 'hard-coded-api-key';
```

## Checklist de sécurité

- [ ] Toutes les saisies utilisateur validées et assainies
- [ ] Requêtes préparées pour toutes les requêtes en base
- [ ] Mots de passe hachés avec Argon2id (128 Mio, t≥3) — jamais bcrypt dans du nouveau code
- [ ] Protection CSRF sur tous les formulaires
- [ ] Limitation de débit sur les points d'authentification
- [ ] En-têtes de sécurité configurés
- [ ] Cookies de session HttpOnly et Secure
- [ ] Fichiers envoyés validés (type, taille, contenu)
- [ ] Aucune donnée sensible dans les URL ou les journaux
- [ ] Dépendances auditées régulièrement
- [ ] Les messages d'erreur ne divulguent pas d'informations
- [ ] HTTPS imposé partout
