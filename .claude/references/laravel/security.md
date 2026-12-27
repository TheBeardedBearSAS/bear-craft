# Laravel 13 Security Standards

**Source :** https://laravel.com/docs/13.x/authorization | https://laravel.com/docs/13.x/fortify#passkeys

## OWASP Top 10 Protection

### A01:2025 - Broken Access Control (inclut SSRF)

```php
<?php
// Always use Laravel's authorization features

// Policy-based authorization
class OrderPolicy
{
    public function view(User $user, Order $order): bool
    {
        return $user->id === $order->customer_id
            || $user->hasRole('admin');
    }

    public function update(User $user, Order $order): bool
    {
        return $user->id === $order->customer_id
            && $order->status === OrderStatus::Draft;
    }

    public function delete(User $user, Order $order): bool
    {
        return $user->hasRole('admin');
    }
}

// Controller (attributs Laravel 13 : le Controller de base n'a pas les helpers authorize)
use Illuminate\Routing\Attributes\Controllers\Authorize;

#[Authorize('viewAny', Order::class, only: ['index'])]
#[Authorize('create', Order::class, only: ['store'])]
#[Authorize('view', 'order', only: ['show'])]
#[Authorize('update', 'order', only: ['update'])]
#[Authorize('delete', 'order', only: ['destroy'])]
class OrderController extends Controller
{
    public function show(Order $order)
    {
        // Authorization handled automatically
        return OrderResource::make($order);
    }
}

// Gate-based authorization
Gate::define('access-admin-panel', function (User $user) {
    return $user->hasRole('admin');
});

// Middleware-based protection
Route::middleware(['auth', 'can:access-admin-panel'])
    ->prefix('admin')
    ->group(function () {
        Route::resource('users', AdminUserController::class);
    });
```

#### SSRF — Server-Side Request Forgery (consolidé dans A01:2025)

```php
<?php
// Validate and restrict URLs
class WebhookRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'url' => [
                'required',
                'url',
                function ($attribute, $value, $fail) {
                    $parsed = parse_url($value);

                    // Block internal networks
                    $blockedHosts = ['localhost', '127.0.0.1', '0.0.0.0'];
                    if (in_array($parsed['host'] ?? '', $blockedHosts)) {
                        $fail('Internal URLs are not allowed.');
                    }

                    // Only allow HTTPS
                    if (($parsed['scheme'] ?? '') !== 'https') {
                        $fail('Only HTTPS URLs are allowed.');
                    }

                    // Check for private IP ranges
                    $ip = gethostbyname($parsed['host'] ?? '');
                    if (filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE) === false) {
                        $fail('URLs pointing to private networks are not allowed.');
                    }
                },
            ],
        ];
    }
}

// Use allowlist for external services
$allowedDomains = config('services.allowed_webhook_domains');

if (!in_array(parse_url($url, PHP_URL_HOST), $allowedDomains)) {
    throw new InvalidArgumentException('Domain not allowed');
}
```

### A02:2025 - Security Misconfiguration

```php
<?php
// .env configuration for production
// APP_ENV=production
// APP_DEBUG=false
// APP_KEY=base64:your-secure-key-here

// config/app.php
return [
    'debug' => env('APP_DEBUG', false),
    'env' => env('APP_ENV', 'production'),
];

// Disable unnecessary features in production
// config/debugbar.php
return [
    'enabled' => env('DEBUGBAR_ENABLED', false),
];

// Secure headers middleware
class SecureHeaders
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        // X-XSS-Protection est déprécié — s'appuyer sur CSP Level 3
        return $response
            ->header('X-Content-Type-Options', 'nosniff')
            ->header('X-Frame-Options', 'DENY')
            ->header('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; frame-ancestors 'none'; upgrade-insecure-requests")
            ->header('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload')
            ->header('Referrer-Policy', 'strict-origin-when-cross-origin')
            ->header('Permissions-Policy', 'geolocation=(), microphone=(), camera=()')
            ->header('Cross-Origin-Opener-Policy', 'same-origin')
            ->header('Cross-Origin-Embedder-Policy', 'require-corp')
            ->header('Cross-Origin-Resource-Policy', 'same-origin');
    }
}

// Register in bootstrap/app.php
->withMiddleware(function (Middleware $middleware) {
    $middleware->append(SecureHeaders::class);
})
```

### A03:2025 - Software Supply Chain Failures

```bash
# Regular security audits — exclure les dev deps en production
composer audit --no-dev

# Update dependencies regularly
composer update --with-all-dependencies

# Check for security advisories
composer outdated --direct
```

> **Plancher de sécurité :** `laravel/framework` >= 13.46.0 (12.x : >= 12.77.0). 13.44.1 / 12.74.0 corrigent CVE-2026-142610 (haute, DoS par la validation numérique) ; 13.45.0 / 12.75.0 corrigent les avis sur la règle `distinct` (GHSA-jrc9-gpx2-4p3r, GHSA-c7rh-m4h3-jw44, GHSA-w89r-9vfr-qfrm) ; 13.45.0 corrige aussi l'usurpation d'IP avec des proxys de confiance en joker (GHSA-hr84-34m6-4g4j) ; 13.46.0 / 12.76.0 corrigent quatre avis publiés le 2026-12-09 : `X-Forwarded-Prefix` non validé venant de proxys de confiance (injection d'URL dans les URL générées et les liens de réinitialisation de mot de passe : GHSA-584h-q53v-xhgf, GHSA-mgcq-m6gm-6rf9), attributs de balises Vite non échappés (injection HTML : GHSA-ghf7-h74p-xxrm) et épuisement mémoire dans les messages de validation avec clés génériques (GHSA-95r9-r7qm-3h5q) ; l'injection d'opérateur dans la forme à deux arguments de `whereRelation()`, `wherePivot()` et `whereNot()` (GHSA-4829-mfp9-g3rr) est corrigée en 13.46.0 / 12.77.0, d'où le plancher 12.x. Source : https://github.com/laravel/framework/security/advisories
>
> Vérifier aussi les paquets de l'écosystème : `laravel/fortify` >= 1.45.0, `laravel/mcp` >= 1.2.1, `laravel/boost` >= 2.5.5, `livewire/livewire` >= 4.4.9 (3.x : >= 3.8.12), `laravel/ai` >= 1.3.0, `spatie/laravel-medialibrary` >= 11.23.15 (lecture de fichiers arbitraires, GHSA-3f3j-v7xc-j26j).

```json
// composer.json - Pin versions and use version constraints
{
    "require": {
        "php": "^8.3",
        "laravel/framework": "^13.46",
        "laravel/sanctum": "^4.0"
    }
}
```

```bash
# Générer un SBOM (CycloneDX) à chaque build CI
composer require --dev cyclonedx/cyclonedx-php-composer
composer make-bom --output-format=JSON --output-file=sbom.json

# Scanner les images Docker avec Trivy
trivy image --exit-code 1 --severity HIGH,CRITICAL myapp:latest
```

> Utiliser **Renovate** ou **Dependabot** pour les mises à jour automatiques avec gate CI.

### A04:2025 - Cryptographic Failures

> **Règle obligatoire (project rule 11) :** Utiliser **Argon2id** pour les mots de passe. Ne jamais utiliser bcrypt en nouveau code.

```php
<?php
// config/hashing.php — configurer Argon2id
return [
    'driver' => 'argon2id',
    'argon' => [
        'memory' => 131072,  // 128 MiB
        'time'   => 3,
        'threads' => 1,
    ],
];
```

```php
<?php
// Use Laravel's encryption for sensitive data
use Illuminate\Support\Facades\Crypt;

// Encrypting data
$encrypted = Crypt::encryptString($sensitiveData);

// Decrypting data
$decrypted = Crypt::decryptString($encrypted);

// Model attribute encryption
class User extends Authenticatable
{
    protected $casts = [
        'ssn' => 'encrypted',
        'api_key' => 'encrypted',
    ];
}

// Hashing passwords with Argon2id (configured above)
use Illuminate\Support\Facades\Hash;

$hashedPassword = Hash::make($password);  // uses Argon2id driver

if (Hash::check($plainPassword, $hashedPassword)) {
    // Password matches
}

// Never store sensitive data in plain text
// BAD: $user->credit_card = $cardNumber;
// GOOD: Use a payment processor that handles card data
```

### A05:2025 - Injection

```php
<?php
// SQL Injection Prevention - Use Eloquent/Query Builder

// GOOD: Parameterized queries
$users = User::where('email', $email)->get();
$orders = DB::table('orders')->where('status', $status)->get();

// GOOD: Raw expressions with bindings
$results = DB::select('SELECT * FROM users WHERE email = ?', [$email]);

// BAD: Raw queries with concatenation
// $users = DB::select("SELECT * FROM users WHERE email = '$email'");

// XSS Prevention - Always escape output in Blade
// GOOD: {{ $user->name }} - Escapes HTML entities
// BAD: {!! $user->name !!} - Only for trusted HTML content

// Command Injection Prevention
use Symfony\Component\Process\Process;

// GOOD: Use Process component
$process = new Process(['ls', '-la', $directory]);
$process->run();

// BAD: Using shell_exec or exec with user input
// shell_exec("ls -la $directory");
```

### A06:2025 - Insecure Design

```php
<?php
// Rate limiting
Route::middleware(['throttle:api'])
    ->group(function () {
        Route::post('/login', [AuthController::class, 'login']);
    });

// Custom rate limiter
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Support\Facades\RateLimiter;

RateLimiter::for('login', function (Request $request) {
    return Limit::perMinute(5)->by($request->ip());
});

RateLimiter::for('api', function (Request $request) {
    return Limit::perMinute(60)->by($request->user()?->id ?: $request->ip());
});

// Input validation
class StoreOrderRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'customer_id' => ['required', 'integer', 'exists:customers,id'],
            'items' => ['required', 'array', 'min:1', 'max:50'],
            'items.*.product_id' => ['required', 'integer', 'exists:products,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:100'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}

// Business logic validation
public function placeOrder(Order $order): void
{
    if ($order->items->isEmpty()) {
        throw new OrderCannotBePlacedException('Order must have at least one item');
    }

    if ($order->total_amount <= 0) {
        throw new OrderCannotBePlacedException('Order total must be positive');
    }

    // Proceed with order placement
}
```

### A07:2025 - Authentication Failures

**Nouveauté Laravel 13 :** Passkey Authentication (WebAuthn) fourni par Fortify (https://laravel.com/docs/13.x/fortify#passkeys).

```php
<?php
// Passkey Authentication (Laravel 13) - Authentification sans mot de passe
use Laravel\Fortify\Features;

// config/fortify.php
'features' => [
    Features::registration(),
    Features::resetPasswords(),
    Features::emailVerification(),
    Features::updateProfileInformation(),
    Features::updatePasswords(),
    Features::twoFactorAuthentication([
        'confirm' => true,
        'confirmPassword' => true,
    ]),
    Features::passkeys(),  // Nouveauté Laravel 13
],
```

```php
<?php
// app/Models/User.php — Requis pour que Fortify résolve les endpoints WebAuthn
namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Fortify\Contracts\PasskeyUser;
use Laravel\Fortify\PasskeyAuthenticatable;

class User extends Authenticatable implements PasskeyUser
{
    use PasskeyAuthenticatable;

    // ... reste du modèle
}
```

// Laravel Sanctum for API authentication
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;
}

// Token creation with abilities
$token = $user->createToken('api-token', ['orders:read', 'orders:write']);

// Token validation middleware
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        return $request->user();
    });
});

// Ability checking
Route::middleware(['auth:sanctum', 'ability:orders:write'])
    ->post('/orders', [OrderController::class, 'store']);

// Password confirmation for sensitive actions
Route::middleware(['auth', 'password.confirm'])->group(function () {
    Route::delete('/account', [AccountController::class, 'destroy']);
});

// Multi-factor authentication
use Laravel\Fortify\Features;

// config/fortify.php
'features' => [
    Features::registration(),
    Features::resetPasswords(),
    Features::emailVerification(),
    Features::updateProfileInformation(),
    Features::updatePasswords(),
    Features::twoFactorAuthentication([
        'confirm' => true,
        'confirmPassword' => true,
    ]),
],
```

### A08:2025 - Software or Data Integrity Failures

```php
<?php
// Signed URLs for secure file downloads
use Illuminate\Support\Facades\URL;

$signedUrl = URL::signedRoute('download', ['file' => $fileId]);
$temporarySignedUrl = URL::temporarySignedRoute(
    'download',
    now()->addMinutes(30),
    ['file' => $fileId]
);

// Validate signed URL in controller
public function download(Request $request, string $file)
{
    if (!$request->hasValidSignature()) {
        abort(401);
    }

    return Storage::download($file);
}

// Request forgery protection (enabled by default, Laravel 13)
// `Illuminate\Foundation\Http\Middleware\PreventRequestForgery` (web group) checks the
// Sec-Fetch-Site header first (origin verification), then falls back to the CSRF token.
// Origin-only mode (403 on failure instead of 419): $middleware->preventRequestForgery(originOnly: true);
<form method="POST" action="/orders">
    @csrf
    <!-- form fields -->
</form>

// SRI for external scripts
<script src="https://cdn.example.com/app.js"
        integrity="sha384-hash-here"
        crossorigin="anonymous"></script>
```

### A09:2025 - Security Logging and Alerting Failures

```php
<?php
// config/logging.php
'channels' => [
    'security' => [
        'driver' => 'daily',
        'path' => storage_path('logs/security.log'),
        'level' => 'info',
        'days' => 90,
    ],
],

// Security event logging
use Illuminate\Support\Facades\Log;

class AuthController extends Controller
{
    public function login(LoginRequest $request)
    {
        if (Auth::attempt($request->only('email', 'password'))) {
            Log::channel('security')->info('User logged in', [
                'user_id' => Auth::id(),
                'ip' => $request->ip(),
                'user_agent' => $request->userAgent(),
            ]);

            return response()->json(['message' => 'Logged in']);
        }

        Log::channel('security')->warning('Failed login attempt', [
            'email' => $request->email,
            'ip' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return response()->json(['message' => 'Invalid credentials'], 401);
    }
}

// Activity logging with Spatie
// activitylog 5 (PHP 8.4+). v4 : Traits\LogsActivity, LogOptions, dontSubmitEmptyLogs()
use Spatie\Activitylog\Models\Concerns\LogsActivity;
use Spatie\Activitylog\Support\LogOptions;

class Order extends Model
{
    use LogsActivity;

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['status', 'total_amount'])
            ->logOnlyDirty()
            ->dontLogEmptyChanges();
    }
}
```

### A10:2025 - Mishandling of Exceptional Conditions

```php
<?php
// bootstrap/app.php — ne jamais exposer les stack traces en production (APP_DEBUG=false)
// Depuis Laravel 11, app/Exceptions/Handler.php n'est plus utilisé
use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(web: __DIR__.'/../routes/web.php', api: __DIR__.'/../routes/api.php')
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->render(function (Throwable $e, Request $request) {
            // 401, 403, 404, 422... gardent leur rendu par défaut
            if (! $request->expectsJson()
                || $e instanceof HttpExceptionInterface
                || $e instanceof AuthenticationException
                || $e instanceof HttpResponseException
                || $e instanceof ValidationException) {
                return null;
            }

            // L'exception complète est déjà journalisée côté serveur par Laravel
            return response()->json(['message' => 'An unexpected error occurred.'], 500);
        });
    })->create();
```

```env
# Désactiver les stack traces en production — obligatoire
APP_DEBUG=false
```

> **Règle :** Ne jamais retourner de stack trace en production. Logger via `Log::error()` centralement et retourner des messages génériques.

## Authentication Best Practices

### Laravel Sanctum (API Tokens)

```php
<?php
// Install Sanctum
// composer require laravel/sanctum
// php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
// php artisan migrate

// config/sanctum.php
return [
    'stateful' => explode(',', env('SANCTUM_STATEFUL_DOMAINS', 'localhost')),
    'expiration' => 60 * 24 * 7, // 7 days
    'token_prefix' => 'laravel_',
];

// Token creation
public function login(LoginRequest $request): JsonResponse
{
    $user = User::where('email', $request->email)->first();

    if (!$user || !Hash::check($request->password, $user->password)) {
        return response()->json(['message' => 'Invalid credentials'], 401);
    }

    // Revoke existing tokens
    $user->tokens()->delete();

    // Create new token with abilities
    $token = $user->createToken('api-token', [
        'orders:read',
        'orders:write',
        'profile:read',
        'profile:update',
    ]);

    return response()->json([
        'token' => $token->plainTextToken,
        'expires_at' => now()->addDays(7)->toIso8601String(),
    ]);
}

// Token revocation
public function logout(Request $request): JsonResponse
{
    $request->user()->currentAccessToken()->delete();

    return response()->json(['message' => 'Logged out']);
}
```

### Laravel Passport (OAuth2)

```php
<?php
// For OAuth2 server implementation
// composer require laravel/passport
// php artisan passport:install

// config/auth.php
'guards' => [
    'api' => [
        'driver' => 'passport',
        'provider' => 'users',
    ],
],

// Scopes definition
Passport::tokensCan([
    'read-orders' => 'Read order information',
    'write-orders' => 'Create and update orders',
    'delete-orders' => 'Delete orders',
]);

// Client credentials grant
Route::middleware(['client', 'scopes:read-orders'])->group(function () {
    Route::get('/orders', [OrderController::class, 'index']);
});
```

## Data Validation

### Request Validation

```php
<?php
class StoreOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('create', Order::class);
    }

    public function rules(): array
    {
        return [
            'customer_id' => [
                'required',
                'integer',
                Rule::exists('customers', 'id')->where('active', true),
            ],
            'items' => ['required', 'array', 'min:1', 'max:100'],
            'items.*.product_id' => [
                'required',
                'integer',
                Rule::exists('products', 'id')->where('available', true),
            ],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:999'],
            'shipping_address' => ['required', 'array'],
            'shipping_address.street' => ['required', 'string', 'max:255'],
            'shipping_address.city' => ['required', 'string', 'max:100'],
            'shipping_address.postal_code' => ['required', 'string', 'max:20'],
            'shipping_address.country' => ['required', 'string', 'size:2'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'coupon_code' => ['nullable', 'string', new ValidCouponCode()],
        ];
    }

    public function messages(): array
    {
        return [
            'items.min' => 'At least one item is required.',
            'items.max' => 'Maximum 100 items per order.',
            'items.*.quantity.max' => 'Maximum quantity per item is 999.',
        ];
    }

    protected function prepareForValidation(): void
    {
        // Sanitize input
        $this->merge([
            'notes' => strip_tags($this->notes ?? ''),
        ]);
    }
}
```

### Custom Validation Rules

```php
<?php
// app/Rules/ValidCouponCode.php
namespace App\Rules;

use App\Models\Coupon;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class ValidCouponCode implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        $coupon = Coupon::where('code', $value)->first();

        if (!$coupon) {
            $fail('The coupon code is invalid.');
            return;
        }

        if ($coupon->isExpired()) {
            $fail('The coupon code has expired.');
            return;
        }

        if ($coupon->usageLimit && $coupon->usage_count >= $coupon->usageLimit) {
            $fail('The coupon code has reached its usage limit.');
        }
    }
}
```

## File Upload Security

```php
<?php
class UploadDocumentRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'document' => [
                'required',
                'file',
                'mimes:pdf,doc,docx',
                'max:10240', // 10MB
                function ($attribute, $value, $fail) {
                    // Verify MIME type matches extension
                    $mimeType = $value->getMimeType();
                    $extension = $value->getClientOriginalExtension();

                    $allowedMimes = [
                        'pdf' => 'application/pdf',
                        'doc' => 'application/msword',
                        'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                    ];

                    if (($allowedMimes[$extension] ?? null) !== $mimeType) {
                        $fail('File type does not match extension.');
                    }
                },
            ],
        ];
    }
}

// Secure file storage
use Illuminate\Support\Facades\Gate;

class DocumentController extends Controller
{
    public function store(UploadDocumentRequest $request): JsonResponse
    {
        $file = $request->file('document');

        // Generate secure filename
        $filename = Str::uuid() . '.' . $file->getClientOriginalExtension();

        // Store outside public directory
        $path = $file->storeAs(
            'documents/' . auth()->id(),
            $filename,
            's3' // Or 'local' with private disk
        );

        $document = Document::create([
            'user_id' => auth()->id(),
            'original_name' => $file->getClientOriginalName(),
            'path' => $path,
            'size' => $file->getSize(),
            'mime_type' => $file->getMimeType(),
        ]);

        return response()->json([
            'document' => DocumentResource::make($document),
        ], 201);
    }

    public function download(Document $document): Response
    {
        Gate::authorize('view', $document);

        return Storage::disk('s3')->download(
            $document->path,
            $document->original_name
        );
    }
}
```

## Environment Security

```env
# .env.example - Never commit actual .env file

# Application
APP_NAME=MyApp
APP_ENV=production
APP_KEY=
APP_DEBUG=false
APP_URL=https://myapp.com

# Database
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=myapp
DB_USERNAME=
DB_PASSWORD=

# Redis
REDIS_HOST=127.0.0.1
REDIS_PASSWORD=
REDIS_PORT=6379

# Mail (use transactional email service)
MAIL_MAILER=smtp
MAIL_HOST=
MAIL_PORT=587
MAIL_USERNAME=
MAIL_PASSWORD=
MAIL_ENCRYPTION=tls

# Session
SESSION_DRIVER=redis
SESSION_LIFETIME=120
SESSION_SECURE_COOKIE=true
SESSION_SAME_SITE=strict

# Sanctum
SANCTUM_STATEFUL_DOMAINS=myapp.com
```

```php
<?php
// config/session.php
return [
    'driver' => env('SESSION_DRIVER', 'redis'),
    'lifetime' => env('SESSION_LIFETIME', 120),
    'expire_on_close' => true,
    'encrypt' => true,
    'secure' => env('SESSION_SECURE_COOKIE', true),
    'http_only' => true,
    'same_site' => env('SESSION_SAME_SITE', 'strict'),
];
```

## Security Checklist

### Authentication & Authorization
- [ ] Laravel Sanctum/Passport configured
- [ ] Passkey Authentication enabled (Laravel 13 - WebAuthn)
- [ ] Token expiration set appropriately
- [ ] Policies defined for all models
- [ ] Gates defined for non-model authorization
- [ ] Rate limiting on authentication endpoints
- [ ] Password reset tokens expire quickly

### Input Validation
- [ ] All inputs validated via Form Requests
- [ ] File uploads validated (type, size, content)
- [ ] SQL injection prevented (Eloquent/Query Builder)
- [ ] XSS prevented (Blade escaping)
- [ ] CSRF protection enabled

### Configuration
- [ ] APP_DEBUG=false in production
- [ ] APP_KEY set and secure
- [ ] HTTPS enforced
- [ ] Security headers configured
- [ ] Sensitive data encrypted
- [ ] .env not committed to version control

### Dependencies
- [ ] composer audit passes
- [ ] Dependencies up to date
- [ ] No known vulnerabilities

### Logging & Monitoring
- [ ] Security events logged
- [ ] Failed login attempts tracked
- [ ] Sensitive data not logged
- [ ] Log retention policy defined

### API Security
- [ ] Rate limiting configured
- [ ] CORS properly configured
- [ ] API versioning implemented
- [ ] Sensitive endpoints require authentication
