# Checklist: Security & GDPR

> **Security audit and GDPR compliance** - To verify before each release
> Reference: `.claude/references/symfony/security.md`

## Context Acme Travel

**Personal data collected:**
- Participants: Last name, first name, date of birth
- Contact: Email, phone
- Bookings: Stay history
- Payments: Payment information (via Stripe)

**GDPR obligations:**
- Explicit consent
- Right to be forgotten
- Data portability
- Database encryption
- Limited retention period
- Traceability (logs)

---

## 1. Personal data protection

### ✅ Sensitive data encrypted in the database

**Verification:**
```bash
# Check Doctrine encryption
grep -r "Encrypted" src/Entity/
```

**Criterion:**
```php
use DoctrineEncryptBundle\Configuration\Encrypted;

#[ORM\Entity]
class Participant
{
    #[ORM\Column(type: 'string')]
    #[Encrypted]  // ✅ Encrypted in the database
    private string $nom;

    #[ORM\Column(type: 'string')]
    #[Encrypted]  // ✅ Encrypted in the database
    private string $prenom;

    #[ORM\Column(type: 'date_immutable')]
    #[Encrypted]  // ✅ Encrypted in the database
    private \DateTimeImmutable $dateNaissance;
}
```

**Encryption checklist:**
- [ ] `Participant::$nom` encrypted
- [ ] `Participant::$prenom` encrypted
- [ ] `Participant::$dateNaissance` encrypted
- [ ] `Reservation::$emailContact` encrypted
- [ ] `Reservation::$telephoneContact` encrypted
- [ ] Encryption key in `.env` (not committed)
- [ ] Rotatable encryption key (documented procedure)

**Test the encryption:**
```bash
# Connect to the database
docker compose exec db mysql -u root -p acme

# Verify that the data is encrypted
SELECT nom, prenom FROM participant LIMIT 1;
# Expected result: encrypted strings (base64)
# ✅ "enc:def502000..."
# ❌ "Dupont" (plaintext)
```

**If the data is not encrypted:**
```bash
# Install doctrine-encrypt-bundle
composer require ambta/doctrine-encrypt-bundle

# Configuration
# config/packages/doctrine_encrypt.yaml
doctrine_encrypt:
    secret_directory_path: '%kernel.project_dir%/config/secrets/%kernel.environment%'
    cipher_algorithm: 'aes-256-gcm'
    encryptor_class: Halite

# Add annotations
vim src/Entity/Participant.php

# Migration to encrypt existing data
php bin/console doctrine:encrypt:database
```

---

## 2. User input validation

### ✅ Strict validation of all inputs

**Verification:**
```bash
# Look for unvalidated inputs
grep -r "request->get\|request->request->get" src/Controller/
```

**Anti-pattern:**
```php
// ❌ No validation
public function create(Request $request): Response
{
    $email = $request->request->get('email');
    $reservation = new Reservation();
    $reservation->setEmail($email); // Injection possible
}
```

**Secure pattern:**
```php
// ✅ Validation via Form + Constraints
use Symfony\Component\Validator\Constraints as Assert;

class ReservationFormType extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder
            ->add('emailContact', EmailType::class, [
                'constraints' => [
                    new Assert\NotBlank(),
                    new Assert\Email(mode: 'strict'),
                    new Assert\Length(max: 180),
                ],
            ])
            ->add('telephoneContact', TelType::class, [
                'constraints' => [
                    new Assert\NotBlank(),
                    new Assert\Regex(pattern: '/^0[1-9]\d{8}$/'),
                ],
            ]);
    }
}

// Safe usage
public function create(Request $request): Response
{
    $form = $this->createForm(ReservationFormType::class);
    $form->handleRequest($request);

    if ($form->isSubmitted() && $form->isValid()) {
        $data = $form->getData(); // ✅ Validated data
    }
}
```

**Validation checklist:**
- [ ] All forms use the Form Component
- [ ] Validation constraints defined
- [ ] No `request->get()` without validation
- [ ] Server-side validation (not only client-side)
- [ ] Error messages not too verbose (no stack trace)

**Constraint examples:**
```php
// Email
new Assert\Email(mode: 'strict')

// French phone number
new Assert\Regex(pattern: '/^0[1-9]\d{8}$/')

// Date of birth (18-100 years old)
new Assert\Range([
    'min' => new \DateTime('-100 years'),
    'max' => new \DateTime('-18 years'),
])

// Last name/First name
new Assert\Length(min: 2, max: 100)
new Assert\Regex(pattern: '/^[a-zA-ZÀ-ÿ\s\'-]+$/u')

// Amount
new Assert\PositiveOrZero()
new Assert\LessThanOrEqual(999999.99)
```

---

## 3. CSRF protection

### ✅ CSRF tokens on all forms

**Verification:**
```bash
# Check that CSRF is enabled
grep "csrf_protection" config/packages/framework.yaml
```

**Configuration:**
```yaml
# config/packages/framework.yaml
framework:
    csrf_protection: true  # ✅ Enabled
```

**In forms:**
```php
// ✅ Automatic CSRF with the Form Component
public function buildForm(FormBuilderInterface $builder, array $options): void
{
    // CSRF enabled by default
}
```

**In Twig templates:**
```twig
{# ✅ Automatic CSRF token with form_start #}
{{ form_start(form) }}
    {# ... #}
{{ form_end(form) }}

{# ✅ Manual form with token #}
<form method="post">
    <input type="hidden" name="_token" value="{{ csrf_token('delete_reservation') }}">
    <button type="submit">Delete</button>
</form>
```

**Server-side validation:**
```php
// ✅ CSRF token validation
public function delete(Request $request, Reservation $reservation): Response
{
    if (!$this->isCsrfTokenValid('delete_reservation', $request->request->get('_token'))) {
        throw new InvalidCsrfTokenException();
    }

    // ...
}
```

**CSRF checklist:**
- [ ] `csrf_protection: true` in framework.yaml
- [ ] All POST forms have a token
- [ ] Server-side token validation
- [ ] Different token per action (delete, update, etc.)
- [ ] No sensitive actions via GET

---

## 4. XSS protection (Cross-Site Scripting)

### ✅ Automatic output escaping

**Verification:**
```bash
# Check Twig auto-escape
grep "autoescape" config/packages/twig.yaml
```

**Configuration:**
```yaml
# config/packages/twig.yaml
twig:
    autoescape: 'html'  # ✅ Enabled by default
```

**In templates:**
```twig
{# ✅ Auto-escaped by default #}
<p>{{ participant.nom }}</p>

{# ❌ Raw (dangerous) #}
<p>{{ participant.nom|raw }}</p>

{# ✅ Raw only if the content is trusted #}
<div>{{ content|sanitize_html }}</div>
```

**XSS checklist:**
- [ ] Autoescape enabled in Twig
- [ ] No use of `|raw` without sanitization
- [ ] No unescaped JavaScript interpolation
- [ ] Correct Content-Type headers
- [ ] CSP headers (see section 6)

**Sanitization example:**
```php
use HtmlSanitizer\HtmlSanitizerInterface;

public function __construct(
    private HtmlSanitizerInterface $htmlSanitizer
) {}

public function render(string $content): string
{
    return $this->htmlSanitizer->sanitize($content);
}
```

---

## 5. Protection SQL Injection

### ✅ Use of Doctrine ORM (prepared statements)

**Verification:**
```bash
# Look for direct SQL queries
grep -r "->query\|->exec" src/Repository/
```

**Anti-pattern:**
```php
// ❌ SQL injection possible
public function findByEmail(string $email): ?Reservation
{
    $sql = "SELECT * FROM reservation WHERE email = '$email'";
    return $this->getEntityManager()->getConnection()->query($sql);
}
```

**Secure pattern:**
```php
// ✅ Doctrine QueryBuilder (prepared statement)
public function findByEmail(string $email): ?Reservation
{
    return $this->createQueryBuilder('r')
        ->where('r.emailContact = :email')
        ->setParameter('email', $email)  // ✅ Bound parameter
        ->getQuery()
        ->getOneOrNullResult();
}

// ✅ Doctrine DQL
public function findByEmail(string $email): ?Reservation
{
    $dql = 'SELECT r FROM App\Entity\Reservation r WHERE r.emailContact = :email';
    return $this->getEntityManager()
        ->createQuery($dql)
        ->setParameter('email', $email)  // ✅ Bound parameter
        ->getOneOrNullResult();
}
```

**SQL Injection checklist:**
- [ ] Exclusive use of Doctrine ORM
- [ ] No direct `query()` or `exec()`
- [ ] Parameters always bound (`:parameter`)
- [ ] No SQL concatenation

---

## 6. Security Headers

### ✅ Security headers configured

**Symfony configuration:**
```yaml
# config/packages/security.yaml
security:
    # ...

# config/packages/nelmio_security.yaml
nelmio_security:
    # Content Security Policy
    csp:
        enabled: true
        report_uri: /csp-report
        hosts: []
        content_types: []
        enforce:
            default-src: ['self']
            script-src: ['self', 'unsafe-inline']  # To be restricted
            style-src: ['self', 'unsafe-inline']   # To be restricted
            img-src: ['self', 'data:', 'https:']
            font-src: ['self']
            connect-src: ['self']
            frame-ancestors: ['none']

    # X-Frame-Options (Clickjacking)
    clickjacking:
        paths:
            '^/.*': DENY

    # X-Content-Type-Options
    content_type:
        nosniff: true

    # Referrer-Policy
    referrer_policy:
        enabled: true
        policies:
            - 'no-referrer-when-downgrade'
            - 'strict-origin-when-cross-origin'

    # HSTS (HTTP Strict Transport Security)
    forced_ssl:
        enabled: true
        hsts_max_age: 31536000  # 1 year
        hsts_subdomains: true
        hsts_preload: true
```

**Test the headers:**
```bash
# Check the security headers
curl -I https://example.com

# Expected:
# ✅ X-Frame-Options: DENY
# ✅ X-Content-Type-Options: nosniff
# ✅ Content-Security-Policy: default-src 'self'
# ✅ Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
# ✅ Referrer-Policy: strict-origin-when-cross-origin
```

**Security Headers checklist:**
- [ ] CSP configured (Content-Security-Policy)
- [ ] X-Frame-Options: DENY
- [ ] X-Content-Type-Options: nosniff
- [ ] Referrer-Policy configured
- [ ] HSTS enabled (Strict-Transport-Security)
- [ ] HTTPS enforced (redirect HTTP → HTTPS)

---

## 7. Authentication & Authorization

### ✅ Secure access management

**Configuration:**
```yaml
# config/packages/security.yaml
security:
    password_hashers:
        App\Entity\User:
            algorithm: sodium  # ✅ Argon2id

    firewalls:
        main:
            lazy: true
            provider: app_user_provider
            form_login:
                login_path: app_login
                check_path: app_login
                enable_csrf: true  # ✅ CSRF on login
            logout:
                path: app_logout
                target: app_home
            remember_me:
                secret: '%kernel.secret%'
                lifetime: 604800  # 1 week
                secure: true      # ✅ HTTPS only
                httponly: true    # ✅ Not accessible to JS

    access_control:
        - { path: ^/admin, roles: ROLE_ADMIN }
        - { path: ^/api, roles: ROLE_USER }
```

**Authentication checklist:**
- [ ] Hashed passwords (Argon2id, not MD5)
- [ ] CSRF enabled on login/logout
- [ ] Secure remember-me (HTTPS only, httponly)
- [ ] Rate limiting on login (against brute force)
- [ ] Strong password policy (min 15 characters, 8 with MFA, blocklist, no complexity rule)
- [ ] 2FA recommended for admins

**Authorization checklist:**
- [ ] Voters/Attributes for business logic
- [ ] Systematic permission checks
- [ ] No hard-coded roles
- [ ] Principle of least privilege

**Voter example:**
```php
class ReservationVoter extends Voter
{
    protected function supports(string $attribute, mixed $subject): bool
    {
        return $subject instanceof Reservation
            && in_array($attribute, ['VIEW', 'EDIT', 'DELETE']);
    }

    protected function voteOnAttribute(string $attribute, mixed $subject, TokenInterface $token): bool
    {
        $user = $token->getUser();

        if (!$user instanceof User) {
            return false;
        }

        /** @var Reservation $reservation */
        $reservation = $subject;

        return match ($attribute) {
            'VIEW' => $this->canView($reservation, $user),
            'EDIT' => $this->canEdit($reservation, $user),
            'DELETE' => $this->canDelete($reservation, $user),
            default => false,
        };
    }

    private function canView(Reservation $reservation, User $user): bool
    {
        // Admin can view everything
        if (in_array('ROLE_ADMIN', $user->getRoles())) {
            return true;
        }

        // The owner can view their booking
        return $reservation->getEmailContact() === $user->getEmail();
    }
}
```

---

## 8. GDPR - Consent & Rights

### ✅ Explicit consent

**Booking form:**
```php
class ReservationFormType extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder
            // ...
            ->add('rgpdConsent', CheckboxType::class, [
                'label' => 'I agree that my personal data may be processed in accordance with the privacy policy',
                'constraints' => [
                    new Assert\IsTrue(message: 'You must consent to the processing of your data'),
                ],
                'mapped' => false,
            ]);
    }
}
```

**Template:**
```twig
{{ form_row(form.rgpdConsent, {
    label: 'I agree that my personal data may be collected and processed to manage my booking'
}) }}

<p>
    <a href="{{ path('app_privacy_policy') }}" target="_blank">
        Read our privacy policy
    </a>
</p>
```

**Consent traceability:**
```php
#[ORM\Entity]
class Reservation
{
    #[ORM\Column(type: 'datetime_immutable')]
    private \DateTimeImmutable $rgpdConsentDate;

    #[ORM\Column(type: 'string', length: 45)]
    private string $rgpdConsentIp;

    public function grantRgpdConsent(Request $request): void
    {
        $this->rgpdConsentDate = new \DateTimeImmutable();
        $this->rgpdConsentIp = $request->getClientIp();
    }
}
```

**Consent checklist:**
- [ ] Explicit checkbox (not pre-checked)
- [ ] Link to the privacy policy
- [ ] Consent date recorded
- [ ] Consent IP recorded
- [ ] Granular consent (separate newsletters)

### ✅ Right to be forgotten

**Anonymization command:**
```php
#[AsCommand(name: 'app:gdpr:anonymize')]
class GdprAnonymizeCommand extends Command
{
    public function __construct(
        private EntityManagerInterface $entityManager
    ) {
        parent::__construct();
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $email = $input->getArgument('email');

        // Find all the bookings
        $reservations = $this->entityManager
            ->getRepository(Reservation::class)
            ->findBy(['emailContact' => $email]);

        foreach ($reservations as $reservation) {
            // Anonymize the data
            $reservation->setEmailContact('anonymized@example.com');
            $reservation->setTelephoneContact('0000000000');

            foreach ($reservation->getParticipants() as $participant) {
                $participant->setNom('ANONYMIZED');
                $participant->setPrenom('ANONYMIZED');
                $participant->setDateNaissance(new \DateTimeImmutable('1900-01-01'));
            }
        }

        $this->entityManager->flush();

        return Command::SUCCESS;
    }
}
```

**Right to be forgotten checklist:**
- [ ] Documented anonymization procedure
- [ ] CLI command available
- [ ] Processing time ≤ 1 month
- [ ] Confirmation to the requester
- [ ] Logs retained (but anonymized)

### ✅ Data portability

**JSON export:**
```php
#[Route('/api/me/export', name: 'api_user_export')]
public function export(#[CurrentUser] User $user): JsonResponse
{
    $reservations = $this->reservationRepository->findBy([
        'emailContact' => $user->getEmail(),
    ]);

    $data = [
        'user' => [
            'email' => $user->getEmail(),
            'created_at' => $user->getCreatedAt()->format('Y-m-d H:i:s'),
        ],
        'reservations' => array_map(
            fn(Reservation $r) => [
                'reference' => $r->getReference(),
                'sejour' => $r->getSejour()->getDestination(),
                'date_reservation' => $r->getCreatedAt()->format('Y-m-d H:i:s'),
                'montant_total' => $r->getMontantTotal()->toEuros(),
                'participants' => array_map(
                    fn(Participant $p) => [
                        'nom' => $p->getNom(),
                        'prenom' => $p->getPrenom(),
                        'date_naissance' => $p->getDateNaissance()->format('Y-m-d'),
                    ],
                    $r->getParticipants()->toArray()
                ),
            ],
            $reservations
        ),
    ];

    return $this->json($data);
}
```

**Portability checklist:**
- [ ] JSON export available
- [ ] Structured, readable format
- [ ] All personal data included
- [ ] Processing time ≤ 1 month

---

## 9. Data retention period

### ✅ Automatic deletion of obsolete data

**Configuration:**
```yaml
# config/services.yaml
parameters:
    app.data_retention:
        reservation_cancelled: '-3 months'   # Cancelled bookings
        reservation_completed: '-3 years'    # Completed bookings
        logs: '-1 year'                      # Application logs
```

**Cleanup command:**
```php
#[AsCommand(name: 'app:gdpr:cleanup')]
class GdprCleanupCommand extends Command
{
    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $threeMonthsAgo = new \DateTimeImmutable('-3 months');
        $threeYearsAgo = new \DateTimeImmutable('-3 years');

        // Delete cancelled bookings older than 3 months
        $this->entityManager->createQueryBuilder()
            ->delete(Reservation::class, 'r')
            ->where('r.statut = :statut')
            ->andWhere('r.dateAnnulation < :date')
            ->setParameter('statut', 'annulee')
            ->setParameter('date', $threeMonthsAgo)
            ->getQuery()
            ->execute();

        // Anonymize completed bookings older than 3 years
        $oldReservations = $this->reservationRepository
            ->createQueryBuilder('r')
            ->where('r.statut = :statut')
            ->andWhere('r.dateConfirmation < :date')
            ->setParameter('statut', 'confirmee')
            ->setParameter('date', $threeYearsAgo)
            ->getQuery()
            ->getResult();

        foreach ($oldReservations as $reservation) {
            $this->anonymize($reservation);
        }

        $this->entityManager->flush();

        return Command::SUCCESS;
    }
}
```

**Retention period checklist:**
- [ ] Documented retention policy
- [ ] Automatic cleanup (cron)
- [ ] GDPR-compliant durations (max 3 years)
- [ ] Cleanup logs retained

---

## 10. Audit & Traceability

### ✅ Logging of sensitive actions

**Monolog configuration:**
```yaml
# config/packages/monolog.yaml
monolog:
    channels: ['security', 'gdpr']

    handlers:
        gdpr:
            type: stream
            path: "%kernel.logs_dir%/gdpr-%kernel.environment%.log"
            level: info
            channels: ['gdpr']

        security:
            type: stream
            path: "%kernel.logs_dir%/security-%kernel.environment%.log"
            level: warning
            channels: ['security']
```

**Log GDPR actions:**
```php
use Psr\Log\LoggerInterface;

class ReservationService
{
    public function __construct(
        private LoggerInterface $gdprLogger
    ) {}

    public function createReservation(array $data): Reservation
    {
        // ...

        $this->gdprLogger->info('Booking created', [
            'reservation_id' => $reservation->getId(),
            'email' => $reservation->getEmailContact(),  // ⚠️ Anonymize in prod
            'ip' => $request->getClientIp(),
            'consent_date' => $reservation->getRgpdConsentDate(),
        ]);

        return $reservation;
    }

    public function anonymize(Reservation $reservation): void
    {
        $this->gdprLogger->warning('Data anonymized (GDPR)', [
            'reservation_id' => $reservation->getId(),
            'email_before' => $reservation->getEmailContact(),
            'reason' => 'right to be forgotten',
        ]);

        // Anonymization...
    }
}
```

**Logs checklist:**
- [ ] Logs of access to personal data
- [ ] Logs of data modifications
- [ ] Logs of exports (portability)
- [ ] Logs of deletions/anonymizations
- [ ] Logs not too verbose (no passwords)
- [ ] Log rotation (max 1 year)

---

## 11. Security tests

### ✅ Automated tests

**CSRF test:**
```php
public function testCsrfProtectionOnDeleteReservation(): void
{
    $client = static::createClient();

    // Without a CSRF token
    $client->request('POST', '/reservation/1/delete');

    $this->assertResponseStatusCodeSame(403);
}
```

**XSS test:**
```php
public function testXssProtectionInParticipantName(): void
{
    $client = static::createClient();

    $client->request('POST', '/reservation/create', [
        'participants' => [
            ['nom' => '<script>alert("XSS")</script>', 'prenom' => 'Test'],
        ],
    ]);

    $crawler = $client->followRedirect();

    // Verify that the script is escaped
    $this->assertStringNotContainsString('<script>', $crawler->html());
    $this->assertStringContainsString('&lt;script&gt;', $crawler->html());
}
```

**SQL Injection test:**
```php
public function testSqlInjectionProtectionInSearch(): void
{
    $client = static::createClient();

    // Injection attempt
    $client->request('GET', '/reservation/search', [
        'email' => "' OR '1'='1",
    ]);

    // Must not return all bookings
    $this->assertResponseIsSuccessful();
    $this->assertCount(0, json_decode($client->getResponse()->getContent()));
}
```

---

## 12. Final checklist before release

### Security

- [ ] Sensitive data encrypted in the database
- [ ] Strict validation of all inputs
- [ ] CSRF enabled on all forms
- [ ] XSS protection (Twig autoescape)
- [ ] SQL Injection impossible (Doctrine ORM)
- [ ] Security headers configured (CSP, HSTS, etc.)
- [ ] HTTPS enforced
- [ ] Secure authentication (Argon2id)
- [ ] Rate limiting on login
- [ ] No committed secrets (.env)
- [ ] Dependencies up to date (composer audit)

### GDPR

- [ ] Privacy policy published
- [ ] Explicit consent (checkbox)
- [ ] Consent traceability (date, IP)
- [ ] Right to be forgotten implemented
- [ ] Data portability (JSON export)
- [ ] Retention period defined
- [ ] Automatic cleanup (cron)
- [ ] Logs of sensitive actions
- [ ] Encryption of personal data
- [ ] Documented breach procedure

### Tests

- [ ] CSRF tests
- [ ] XSS tests
- [ ] SQL Injection tests
- [ ] Authorization tests (Voter)
- [ ] Vulnerability scan (composer audit)

### Audit

```bash
# Composer vulnerabilities
composer audit

# Symfony security checker
symfony security:check

# Static analysis
make phpstan
```

---

**Audit frequency:** Before each major release + every 3 months

**Owner:** Lead Dev + DPO (Data Protection Officer)
