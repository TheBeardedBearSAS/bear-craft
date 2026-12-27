# Security & GDPR

## Overview

**Security** and **GDPR compliance** are **MANDATORY** and critical for this project.

**Goals:**
- ✅ OWASP Top 10 protection
- ✅ Strict GDPR compliance
- ✅ Encryption of sensitive data (allergies, medical treatments)
- ✅ Systematic validation and sanitization
- ✅ CSP headers
- ✅ Audit trail for personal data

> **GDPR reminder:**
> The medical data (allergies, treatments) of participants is **sensitive data**
> requiring **encryption** and **reinforced protection measures**.

> **References:**
> - `03-coding-standards.md` - Input validation
> - `01-symfony-best-practices.md` - Symfony Security

---

## Table of contents

1. [OWASP Top 10 Protections](#owasp-top-10-protections)
2. [GDPR Compliance](#gdpr-compliance)
3. [Sensitive data encryption](#sensitive-data-encryption)
4. [Validation and sanitization](#validation-and-sanitization)
5. [Security Headers](#security-headers)
6. [Audit Trail](#audit-trail)
7. [Security checklist](#security-checklist)

---

## OWASP Top 10 Protections

### 1. Injection (SQL, XSS, Command)

#### SQL Injection

```php
<?php

// ❌ DANGEROUS: SQL concatenation
$sql = "SELECT * FROM reservation WHERE email = '" . $_POST['email'] . "'";
$result = $connection->query($sql);

// ✅ SAFE: prepared statements (Doctrine ORM/DQL)
$query = $entityManager->createQuery(
    'SELECT r FROM App\Entity\Reservation r WHERE r.email = :email'
);
$query->setParameter('email', $email); // ✅ Bound parameter
$result = $query->getResult();

// ✅ EVEN BETTER: Repository + QueryBuilder
final class DoctrineReservationRepository
{
    public function findByEmail(Email $email): array
    {
        return $this->createQueryBuilder('r')
            ->where('r.email = :email')
            ->setParameter('email', (string) $email) // ✅ Automatically escaped
            ->getQuery()
            ->getResult();
    }
}
```

#### XSS (Cross-Site Scripting)

```twig
{# ❌ DANGEROUS: raw output #}
{{ userInput|raw }}
<div>{{ comment|raw }}</div>

{# ✅ SAFE: Twig auto-escaping (default) #}
{{ userInput }}
<div>{{ comment }}</div>

{# ✅ Explicit escaping if raw is needed #}
{{ userInput|escape('html') }}
{{ userInput|e }}
```

```php
<?php

// ❌ DANGEROUS: direct echo
echo $_POST['name'];

// ✅ SAFE: htmlspecialchars
echo htmlspecialchars($_POST['name'], ENT_QUOTES, 'UTF-8');

// ✅ EVEN BETTER: use Twig for output
return $this->render('reservation/show.html.twig', [
    'name' => $name, // Auto-escaped by Twig
]);
```

#### Command Injection

```php
<?php

// ❌ DANGEROUS: shell_exec with user input
shell_exec('convert ' . $_POST['filename'] . ' output.pdf');

// ✅ SAFE: use the Symfony Process component
use Symfony\Component\Process\Process;

$process = new Process([
    'convert',
    $filename, // ✅ Separate argument (no injection possible)
    'output.pdf',
]);
$process->run();
```

### 2. Broken Authentication

```php
<?php

// ❌ DANGEROUS: plain password comparison
if ($inputPassword === $storedPassword) {
    // Login
}

// ✅ SAFE: use the Symfony PasswordHasher
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

final readonly class AuthenticationService
{
    public function __construct(
        private UserPasswordHasherInterface $passwordHasher,
    ) {}

    public function verifyPassword(User $user, string $plainPassword): bool
    {
        // ✅ Uses bcrypt/argon2 (timing-attack safe)
        return $this->passwordHasher->isPasswordValid($user, $plainPassword);
    }

    public function hashPassword(User $user, string $plainPassword): string
    {
        // ✅ Secure hash with automatic salt
        return $this->passwordHasher->hashPassword($user, $plainPassword);
    }
}
```

### 3. Sensitive Data Exposure

```php
<?php

// ❌ DANGEROUS: sensitive data in clear text
#[ORM\Column(type: 'text')]
private string $allergies; // ❌ GDPR violation!

// ✅ SAFE: Doctrine encryption (see the Encryption section)
#[ORM\Column(type: 'encrypted_text')]
private ?EncryptedData $allergies = null;

// ❌ DANGEROUS: logs with sensitive data
$this->logger->info('User login', [
    'email' => $user->getEmail(),
    'password' => $password, // ❌ NEVER log passwords!
]);

// ✅ SAFE: logs without sensitive data
$this->logger->info('User login attempt', [
    'user_id' => $user->getId(),
    // No email, no password
]);
```

### 4. XML External Entities (XXE)

```php
<?php

// ✅ SAFE: libxml 2.9+ (default since PHP 7/2013) disables external entities by default.
// Do NOT pass LIBXML_NOENT or LIBXML_DTDLOAD with user input.
$xml = simplexml_load_string($userInput);  // safe — no extra flag

// ✅ SAFE (defence in depth, if libxml >= 2.13.0): explicit LIBXML_NO_XXE
// Only available if libxml >= 2.13.0 (check: LIBXML_DOTTED_VERSION >= '2.13.0')
if (defined('LIBXML_NO_XXE')) {
    $xml = simplexml_load_string($userInput, null, LIBXML_NO_XXE);
}

// ❌ DANGEROUS: LIBXML_NOENT enables entity substitution;
//               LIBXML_DTDLOAD loads external DTDs — the classic XXE combination
$xml = simplexml_load_string($userInput, 'SimpleXMLElement', LIBXML_NOENT | LIBXML_DTDLOAD);

// ❌ DEPRECATED since PHP 8.0 + DANGEROUS: the deprecated function does not cancel the flags below
libxml_disable_entity_loader(true);
$xml = simplexml_load_string($userInput, 'SimpleXMLElement', LIBXML_NOENT | LIBXML_DTDLOAD);
```

### 5. Broken Access Control

```php
<?php

// ❌ DANGEROUS: no permission check
public function show(int $id): Response
{
    $reservation = $this->repository->find($id);

    return $this->render('reservation/show.html.twig', [
        'reservation' => $reservation, // ❌ Anyone can see it!
    ]);
}

// ✅ SAFE: check through a Symfony Voter
#[Route('/reservations/{id}', name: 'reservation_show')]
public function show(Reservation $reservation): Response
{
    // ✅ Checks that the user may view this reservation
    $this->denyAccessUnlessGranted('VIEW', $reservation);

    return $this->render('reservation/show.html.twig', [
        'reservation' => $reservation,
    ]);
}
```

```php
<?php

// Voter to check permissions
namespace App\Security\Voter;

use App\Entity\Reservation;
use Symfony\Component\Security\Core\Authentication\Token\TokenInterface;
use Symfony\Component\Security\Core\Authorization\Voter\Voter;
use Symfony\Component\Security\Core\User\UserInterface;

final class ReservationVoter extends Voter
{
    public const VIEW = 'VIEW';
    public const EDIT = 'EDIT';

    protected function supports(string $attribute, mixed $subject): bool
    {
        return in_array($attribute, [self::VIEW, self::EDIT])
            && $subject instanceof Reservation;
    }

    protected function voteOnAttribute(
        string $attribute,
        mixed $subject,
        TokenInterface $token
    ): bool {
        $user = $token->getUser();

        if (!$user instanceof UserInterface) {
            return false;
        }

        /** @var Reservation $reservation */
        $reservation = $subject;

        return match ($attribute) {
            self::VIEW => $this->canView($reservation, $user),
            self::EDIT => $this->canEdit($reservation, $user),
            default => false,
        };
    }

    private function canView(Reservation $reservation, UserInterface $user): bool
    {
        // ✅ Users can view their own reservations
        return $reservation->getClient()->getEmail() === $user->getUserIdentifier()
            || in_array('ROLE_ADMIN', $user->getRoles());
    }

    private function canEdit(Reservation $reservation, UserInterface $user): bool
    {
        // ✅ Only the owner or an admin can edit
        return $reservation->getClient()->getEmail() === $user->getUserIdentifier()
            || in_array('ROLE_ADMIN', $user->getRoles());
    }
}
```

### 6. Security Misconfiguration

```yaml
# config/packages/security.yaml

security:
    # ✅ Secure password hasher: sodium = Argon2id through libsodium (OWASP 2026)
    password_hashers:
        Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface:
            algorithm: sodium      # Argon2id via libsodium (always present PHP 8.4+)
            memory_cost: 131072    # 128 MiB in KiB — OWASP 2026 minimum
            time_cost: 3           # iterations — OWASP 2026 minimum
        # Legacy rehash on next login:
        legacy_bcrypt:
            algorithm: bcrypt
            migrate_from: [App\Security\LegacyBcryptHasher]

    # ✅ Configured firewalls
    firewalls:
        dev:
            pattern: ^/(_(profiler|wdt)|css|images|js)/
            security: false

        main:
            lazy: true
            provider: app_user_provider
            form_login:
                login_path: login
                check_path: login
                enable_csrf: true # ✅ CSRF protection

            logout:
                path: logout
                target: home

            # ✅ Secure remember me
            remember_me:
                secret: '%kernel.secret%'
                lifetime: 604800 # 7 days
                secure: true     # HTTPS only
                httponly: true   # Not accessible from JS
                samesite: lax    # CSRF protection

    # ✅ Access control
    access_control:
        - { path: ^/admin, roles: ROLE_ADMIN }
        - { path: ^/reservations, roles: ROLE_USER }
```

### 7. XSS (already covered under Injection)

### 8. Insecure Deserialization

```php
<?php

// ❌ DANGEROUS: unserialize on user input
$data = unserialize($_POST['data']); // ❌ Remote Code Execution!

// ✅ SAFE: use JSON
$data = json_decode($_POST['data'], true, 512, JSON_THROW_ON_ERROR);

// ✅ Validate after deserialization
if (!isset($data['email']) || !filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
    throw new InvalidArgumentException('Invalid data');
}
```

### 9. Using Components with Known Vulnerabilities

```bash
# ✅ Scan dependencies regularly
make security-check

# composer audit
docker-compose exec php composer audit

# Output:
# Found 2 security vulnerability advisories affecting 1 package:
# symfony/http-kernel (v6.4.0)
#   CVE-2024-XXXX: Potential XSS vulnerability
#   Upgrade to 6.4.3

# ✅ Update
make composer-update
```

### 10. Insufficient Logging & Monitoring

```php
<?php

namespace App\Security\EventListener;

use Symfony\Component\EventDispatcher\Attribute\AsEventListener;
use Symfony\Component\Security\Http\Event\LoginSuccessEvent;
use Symfony\Component\Security\Http\Event\LoginFailureEvent;
use Psr\Log\LoggerInterface;

#[AsEventListener]
final readonly class SecurityEventLogger
{
    public function __construct(
        private LoggerInterface $securityLogger,
    ) {}

    public function __invoke(LoginSuccessEvent|LoginFailureEvent $event): void
    {
        $request = $event->getRequest();

        if ($event instanceof LoginSuccessEvent) {
            // ✅ Log successful login
            $this->securityLogger->info('User login successful', [
                'user_id' => $event->getUser()->getUserIdentifier(),
                'ip' => $request->getClientIp(),
                'user_agent' => $request->headers->get('User-Agent'),
            ]);
        } else {
            // ✅ Log failed login (detect brute-force)
            $this->securityLogger->warning('User login failed', [
                'username' => $request->request->get('_username'),
                'ip' => $request->getClientIp(),
                'user_agent' => $request->headers->get('User-Agent'),
                'error' => $event->getException()->getMessage(),
            ]);
        }
    }
}
```

---

## GDPR Compliance

### Personal data collected

| Data | Type | Legal basis | Retention period |
|--------|------|-------------|-------------------|
| Last name, first name | Identity | Contract | 3 years after the trip |
| Email | Contact | Contract | 3 years after the trip |
| Phone | Contact | Contract | 3 years after the trip |
| **Allergies** | **Health (sensitive)** | **Explicit consent** | **Duration of the trip + deletion** |
| **Medical treatments** | **Health (sensitive)** | **Explicit consent** | **Duration of the trip + deletion** |
| Address | Location | Contract | 3 years after the trip |
| Date of birth | Identity | Contract | 3 years after the trip |

### User rights (GDPR)

1. **Right of access:** see their personal data
2. **Right to rectification:** correct their data
3. **Right to erasure:** delete their data
4. **Right to data portability:** export their data
5. **Right to object:** refuse data processing
6. **Right to restriction:** limit the use

### Implementing the rights

```php
<?php

namespace App\Application\RGPD\UseCase;

use App\Domain\Client\Repository\ClientRepositoryInterface;
use App\Domain\Client\ValueObject\ClientId;
use App\Infrastructure\Encryption\EncryptionService;

final readonly class ExportClientDataUseCase
{
    public function __construct(
        private ClientRepositoryInterface $clientRepository,
        private EncryptionService $encryptionService,
    ) {}

    /**
     * Export all personal data for a client (GDPR right to portability).
     */
    public function execute(ExportClientDataCommand $command): array
    {
        $client = $this->clientRepository->findById(
            ClientId::fromString($command->clientId)
        );

        // ✅ Export ALL personal data
        return [
            'identite' => [
                'nom' => $client->getNom(),
                'prenom' => $client->getPrenom(),
                'email' => (string) $client->getEmail(),
                'telephone' => (string) $client->getTelephone(),
                'date_naissance' => $client->getDateNaissance()->format('Y-m-d'),
            ],
            'adresse' => [
                'rue' => $client->getAdresse()->getRue(),
                'code_postal' => $client->getAdresse()->getCodePostal(),
                'ville' => $client->getAdresse()->getVille(),
            ],
            'reservations' => $this->exportReservations($client),
            'consentements' => $this->exportConsents($client),
        ];
    }

    private function exportReservations(Client $client): array
    {
        // Export reservations with participants (including encrypted medical data)
        return array_map(
            fn (Reservation $r) => [
                'id' => (string) $r->getId(),
                'date_creation' => $r->getCreatedAt()->format('Y-m-d H:i:s'),
                'statut' => $r->getStatut()->value,
                'montant' => $r->getMontantTotal()->getAmountEuros(),
                'participants' => $this->exportParticipants($r),
            ],
            $client->getReservations()->toArray()
        );
    }

    private function exportParticipants(Reservation $reservation): array
    {
        return array_map(
            fn (Participant $p) => [
                'nom' => $p->getNom(),
                'age' => $p->getAge(),
                // ✅ Sensitive data decrypted for the user's export
                'allergies' => $p->getAllergies()?->getDecrypted($this->encryptionService),
                'traitements_medicaux' => $p->getTraitementsMedicaux()?->getDecrypted($this->encryptionService),
            ],
            $reservation->getParticipants()->toArray()
        );
    }
}
```

```php
<?php

namespace App\Application\RGPD\UseCase;

final readonly class DeleteClientDataUseCase
{
    /**
     * Delete all personal data for a client (GDPR right to erasure).
     */
    public function execute(DeleteClientDataCommand $command): void
    {
        $client = $this->clientRepository->findById($command->clientId);

        // ✅ Check that the reservations are over
        if ($client->hasActiveReservations()) {
            throw new CannotDeleteClientException(
                'Client has active reservations. Cannot delete data.'
            );
        }

        // ✅ Anonymize the data instead of deleting it (accounting traceability)
        $client->anonymize();

        // ✅ Delete sensitive data (allergies, treatments)
        foreach ($client->getReservations() as $reservation) {
            foreach ($reservation->getParticipants() as $participant) {
                $participant->deleteSensitiveData();
            }
        }

        $this->clientRepository->save($client);

        // ✅ Audit log
        $this->auditLogger->info('Client data deleted', [
            'client_id' => (string) $command->clientId,
            'deleted_at' => new \DateTimeImmutable(),
        ]);
    }
}
```

---

## Sensitive data encryption

### Halite configuration (encryption)

```php
<?php

// config/services.yaml
parameters:
    app.encryption_key: '%env(ENCRYPTION_KEY)%'

services:
    App\Infrastructure\Encryption\EncryptionService:
        arguments:
            $encryptionKey: '%app.encryption_key%'
```

```bash
# .env
# ⚠️ Generate a strong key (32 bytes hex = 64 chars)
ENCRYPTION_KEY=your-64-character-hex-encryption-key-here
```

```bash
# Generate a secure key
php -r "echo bin2hex(random_bytes(32)) . PHP_EOL;"
```

### Encryption service

```php
<?php

namespace App\Infrastructure\Encryption;

use ParagonIE\Halite\Symmetric\Crypto;
use ParagonIE\Halite\Symmetric\EncryptionKey;
use ParagonIE\HiddenString\HiddenString;

final readonly class EncryptionService
{
    private EncryptionKey $key;

    public function __construct(string $encryptionKey)
    {
        $this->key = new EncryptionKey(new HiddenString(hex2bin($encryptionKey)));
    }

    public function encrypt(string $plaintext): string
    {
        return Crypto::encrypt(
            new HiddenString($plaintext),
            $this->key
        );
    }

    public function decrypt(string $ciphertext): string
    {
        return Crypto::decrypt(
            $ciphertext,
            $this->key
        )->getString();
    }
}
```

### Value Object for encrypted data

```php
<?php

namespace App\Domain\Shared\ValueObject;

/**
 * Encrypted data value object (for GDPR-sensitive data).
 */
final readonly class EncryptedData
{
    private function __construct(
        private string $encryptedValue,
    ) {}

    public static function fromPlaintext(
        string $plaintext,
        EncryptionService $encryptionService
    ): self {
        return new self($encryptionService->encrypt($plaintext));
    }

    public static function fromEncrypted(string $encrypted): self
    {
        return new self($encrypted);
    }

    public function getEncrypted(): string
    {
        return $this->encryptedValue;
    }

    public function getDecrypted(EncryptionService $encryptionService): string
    {
        return $encryptionService->decrypt($this->encryptedValue);
    }
}
```

### Entity with encrypted data

```php
<?php

namespace App\Domain\Reservation\Entity;

use App\Domain\Shared\ValueObject\EncryptedData;

final class Participant
{
    private ?EncryptedData $allergies = null;
    private ?EncryptedData $traitementsMedicaux = null;

    public function setAllergies(
        ?string $plaintext,
        EncryptionService $encryptionService
    ): void {
        $this->allergies = $plaintext !== null
            ? EncryptedData::fromPlaintext($plaintext, $encryptionService)
            : null;
    }

    public function getAllergies(): ?EncryptedData
    {
        return $this->allergies;
    }

    public function getAllergiesDecrypted(EncryptionService $encryptionService): ?string
    {
        return $this->allergies?->getDecrypted($encryptionService);
    }

    /**
     * Delete sensitive data (GDPR right to erasure).
     */
    public function deleteSensitiveData(): void
    {
        $this->allergies = null;
        $this->traitementsMedicaux = null;
    }
}
```

### Doctrine Type for automatic encryption

```php
<?php

namespace App\Infrastructure\Doctrine\Type;

use App\Domain\Shared\ValueObject\EncryptedData;
use App\Infrastructure\Encryption\EncryptionService;
use Doctrine\DBAL\Platforms\AbstractPlatform;
use Doctrine\DBAL\Types\Type;

final class EncryptedTextType extends Type
{
    private static ?EncryptionService $encryptionService = null;

    public static function setEncryptionService(EncryptionService $service): void
    {
        self::$encryptionService = $service;
    }

    public function convertToDatabaseValue($value, AbstractPlatform $platform): ?string
    {
        if ($value === null) {
            return null;
        }

        if (!$value instanceof EncryptedData) {
            throw new \InvalidArgumentException('Expected EncryptedData');
        }

        // ✅ Stores the ENCRYPTED value in the database
        return $value->getEncrypted();
    }

    public function convertToPHPValue($value, AbstractPlatform $platform): ?EncryptedData
    {
        if ($value === null) {
            return null;
        }

        // ✅ Returns the EncryptedData object (NOT decrypted automatically)
        return EncryptedData::fromEncrypted($value);
    }

    public function getSQLDeclaration(array $column, AbstractPlatform $platform): string
    {
        return $platform->getClobTypeDeclarationSQL($column);
    }
}
```

### Doctrine mapping

```xml
<!-- Infrastructure/Persistence/Doctrine/Mapping/Participant.orm.xml -->
<entity name="App\Domain\Reservation\Entity\Participant" table="participant">
    <id name="id" type="participant_id"/>

    <!-- ✅ Encrypted sensitive data -->
    <field name="allergies" type="encrypted_text" nullable="true" column="allergies_encrypted"/>
    <field name="traitementsMedicaux" type="encrypted_text" nullable="true" column="traitements_medicaux_encrypted"/>
</entity>
```

---

## Validation and sanitization

### Symfony validation

```php
<?php

namespace App\Presentation\Form;

use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\EmailType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Validator\Constraints as Assert;

final class ReservationFormType extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder
            ->add('email', EmailType::class, [
                'label' => 'Email',
                'constraints' => [
                    // ✅ Email validation
                    new Assert\NotBlank(),
                    new Assert\Email(mode: Assert\Email::VALIDATION_MODE_STRICT),
                    new Assert\Length(max: 255),
                ],
            ])
            ->add('nom', TextType::class, [
                'label' => 'Name',
                'constraints' => [
                    // ✅ Text validation
                    new Assert\NotBlank(),
                    new Assert\Length(min: 2, max: 100),
                    new Assert\Regex(
                        pattern: '/^[a-zA-ZÀ-ÿ\s\-\']+$/',
                        message: 'The name contains invalid characters'
                    ),
                ],
            ]);
    }
}
```

### Sanitization

```php
<?php

namespace App\Application\Reservation\UseCase;

final readonly class CreateReservationUseCase
{
    public function execute(CreateReservationCommand $command): ReservationId
    {
        // ✅ Sanitize input
        $sanitizedEmail = filter_var(
            trim($command->clientEmail),
            FILTER_SANITIZE_EMAIL
        );

        // ✅ Validate after sanitization
        if (!filter_var($sanitizedEmail, FILTER_VALIDATE_EMAIL)) {
            throw new InvalidEmailException('Invalid email address');
        }

        $email = Email::fromString($sanitizedEmail);

        // ...
    }
}
```

---

## Security Headers

### Symfony configuration

```yaml
# config/packages/nelmio_security.yaml

nelmio_security:
    # ✅ Signed cookies
    signed_cookie:
        names: ['*']

    # ✅ Encrypted cookies
    encrypted_cookie:
        names: ['*']

    # ✅ Content Security Policy
    csp:
        enabled: true
        hosts: []
        content_types: []
        enforce:
            level1_fallback: false
            browser_adaptive:
                enabled: false
            default-src: ['self']
            script-src: ['self', 'unsafe-inline']
            style-src: ['self', 'unsafe-inline']
            img-src: ['self', 'data:']
            font-src: ['self']
            connect-src: ['self']
            frame-ancestors: ['none']
            base-uri: ['self']
            form-action: ['self']

    # ✅ Clickjacking protection
    clickjacking:
        paths:
            '^/.*': DENY

    # ✅ Force HTTPS
    forced_ssl:
        enabled: true
        hsts_max_age: 31536000
        hsts_subdomains: true
        hsts_preload: true

    # ✅ XSS Protection
    xss_protection:
        enabled: true
        mode_block: true

    # ✅ Content Type Sniffing
    content_type:
        nosniff: true
```

---

## Audit Trail

### Entity AuditLog

```php
<?php

namespace App\Domain\Audit\Entity;

final class AuditLog
{
    private string $id;
    private \DateTimeImmutable $occurredAt;
    private string $userId;
    private string $action;
    private string $entityType;
    private string $entityId;
    private array $changes;
    private string $ipAddress;

    public static function create(
        string $userId,
        string $action,
        string $entityType,
        string $entityId,
        array $changes,
        string $ipAddress
    ): self {
        $log = new self();
        $log->id = Uuid::v4()->toRfc4122();
        $log->occurredAt = new \DateTimeImmutable();
        $log->userId = $userId;
        $log->action = $action; // CREATE, UPDATE, DELETE, VIEW
        $log->entityType = $entityType;
        $log->entityId = $entityId;
        $log->changes = $changes;
        $log->ipAddress = $ipAddress;

        return $log;
    }
}
```

### Event Listener for auditing

```php
<?php

namespace App\Infrastructure\Audit\EventListener;

use Doctrine\Bundle\DoctrineBundle\Attribute\AsDoctrineListener;
use Doctrine\ORM\Event\PreUpdateEventArgs;
use Doctrine\ORM\Events;

#[AsDoctrineListener(event: Events::preUpdate)]
final readonly class AuditListener
{
    public function __construct(
        private AuditLogRepository $auditRepository,
        private RequestStack $requestStack,
    ) {}

    public function preUpdate(PreUpdateEventArgs $args): void
    {
        $entity = $args->getObject();

        // ✅ Audit only some entities
        if (!$this->shouldAudit($entity)) {
            return;
        }

        $changes = [];

        foreach ($args->getEntityChangeSet() as $field => $values) {
            // ✅ Never log sensitive data in clear text!
            if ($this->isSensitiveField($field)) {
                $changes[$field] = ['old' => '[ENCRYPTED]', 'new' => '[ENCRYPTED]'];
            } else {
                $changes[$field] = ['old' => $values[0], 'new' => $values[1]];
            }
        }

        $request = $this->requestStack->getCurrentRequest();

        $auditLog = AuditLog::create(
            userId: $this->getUser()?->getId() ?? 'anonymous',
            action: 'UPDATE',
            entityType: get_class($entity),
            entityId: (string) $entity->getId(),
            changes: $changes,
            ipAddress: $request?->getClientIp() ?? 'unknown'
        );

        $this->auditRepository->save($auditLog);
    }

    private function shouldAudit(object $entity): bool
    {
        return $entity instanceof Reservation
            || $entity instanceof Participant
            || $entity instanceof Client;
    }

    private function isSensitiveField(string $field): bool
    {
        return in_array($field, ['allergies', 'traitementsMedicaux', 'password']);
    }
}
```

---

## Security checklist

### Before each commit

- [ ] **SQL Injection:** Prepared statements (Doctrine ORM)
- [ ] **XSS:** Twig auto-escaping enabled
- [ ] **CSRF:** CSRF tokens on forms
- [ ] **Authentication:** Symfony PasswordHasher
- [ ] **Access Control:** Voters to check permissions
- [ ] **Sensitive data:** Encrypted (allergies, treatments)
- [ ] **Validation:** Symfony Validator constraints
- [ ] **Sanitization:** filter_var() on inputs
- [ ] **Secrets:** No hard-coded secrets (use .env)
- [ ] **Dependencies:** `composer audit` passes

### Before each release

- [ ] **OWASP Top 10:** All protections implemented
- [ ] **GDPR:** User rights implemented
- [ ] **Encryption:** Medical data encrypted
- [ ] **Security Headers:** CSP, HSTS, X-Frame-Options
- [ ] **Audit Trail:** Logs for personal data
- [ ] **Penetration Testing:** Security tests performed
- [ ] **Consent:** GDPR consent collected and stored

---

## Resources

- **OWASP Top 10:** https://owasp.org/www-project-top-ten/
- **GDPR (CNIL):** https://www.cnil.fr/fr/rgpd-de-quoi-parle-t-on
- **Symfony Security:** https://symfony.com/doc/current/security.html
- **Halite (Encryption):** https://github.com/paragonie/halite

---

**Last updated:** 2025-01-26
**Version:** 1.0.0
**Author:** The Bearded Bear
