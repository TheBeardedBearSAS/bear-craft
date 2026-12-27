# Segurança & RGPD

## Visão geral

A **segurança** e a **conformidade com o RGPD** são **OBRIGATÓRIAS** e críticas para este projeto.

**Objetivos:**
- ✅ Proteção contra o OWASP Top 10
- ✅ Conformidade rigorosa com o RGPD
- ✅ Criptografia de dados sensíveis (alergias, tratamentos médicos)
- ✅ Validação e sanitização sistemáticas
- ✅ Headers CSP
- ✅ Trilha de auditoria para dados pessoais

> **Lembrete sobre o RGPD:**
> Os dados médicos (alergias, tratamentos) dos participantes são **dados sensíveis**
> que exigem **criptografia** e **medidas de proteção reforçadas**.

> **Referências:**
> - `03-coding-standards.md` - Validação de inputs
> - `01-symfony-best-practices.md` - Segurança no Symfony

---

## Índice

1. [Proteções OWASP Top 10](#proteções-owasp-top-10)
2. [Conformidade com o RGPD](#conformidade-com-o-rgpd)
3. [Criptografia de dados sensíveis](#criptografia-de-dados-sensíveis)
4. [Validação e sanitização](#validação-e-sanitização)
5. [Headers de segurança](#headers-de-segurança)
6. [Trilha de auditoria](#trilha-de-auditoria)
7. [Checklist de segurança](#checklist-de-segurança)

---

## Proteções OWASP Top 10

### 1. Injection (SQL, XSS, Command)

#### SQL Injection

```php
<?php

// ❌ PERIGOSO: concatenação de SQL
$sql = "SELECT * FROM reservation WHERE email = '" . $_POST['email'] . "'";
$result = $connection->query($sql);

// ✅ SEGURO: consultas preparadas (Doctrine ORM/DQL)
$query = $entityManager->createQuery(
    'SELECT r FROM App\Entity\Reservation r WHERE r.email = :email'
);
$query->setParameter('email', $email); // ✅ Parâmetro vinculado
$result = $query->getResult();

// ✅ MELHOR AINDA: Repository + QueryBuilder
final class DoctrineReservationRepository
{
    public function findByEmail(Email $email): array
    {
        return $this->createQueryBuilder('r')
            ->where('r.email = :email')
            ->setParameter('email', (string) $email) // ✅ Escapado automaticamente
            ->getQuery()
            ->getResult();
    }
}
```

#### XSS (Cross-Site Scripting)

```twig
{# ❌ PERIGOSO: exibição sem escape #}
{{ userInput|raw }}
<div>{{ comment|raw }}</div>

{# ✅ SEGURO: auto-escape do Twig (padrão) #}
{{ userInput }}
<div>{{ comment }}</div>

{# ✅ Escape explícito se raw for necessário #}
{{ userInput|escape('html') }}
{{ userInput|e }}
```

```php
<?php

// ❌ PERIGOSO: echo direto
echo $_POST['name'];

// ✅ SEGURO: htmlspecialchars
echo htmlspecialchars($_POST['name'], ENT_QUOTES, 'UTF-8');

// ✅ MELHOR AINDA: usar o Twig para a exibição
return $this->render('reservation/show.html.twig', [
    'name' => $name, // Escapado automaticamente pelo Twig
]);
```

#### Command Injection

```php
<?php

// ❌ PERIGOSO: shell_exec com input do usuário
shell_exec('convert ' . $_POST['filename'] . ' output.pdf');

// ✅ SEGURO: usar o componente Process do Symfony
use Symfony\Component\Process\Process;

$process = new Process([
    'convert',
    $filename, // ✅ Argumento separado (injeção impossível)
    'output.pdf',
]);
$process->run();
```

### 2. Broken Authentication

```php
<?php

// ❌ PERIGOSO: comparação simples de senha
if ($inputPassword === $storedPassword) {
    // Login
}

// ✅ SEGURO: usar o PasswordHasher do Symfony
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

final readonly class AuthenticationService
{
    public function __construct(
        private UserPasswordHasherInterface $passwordHasher,
    ) {}

    public function verifyPassword(User $user, string $plainPassword): bool
    {
        // ✅ Usa bcrypt/argon2 (seguro contra timing attacks)
        return $this->passwordHasher->isPasswordValid($user, $plainPassword);
    }

    public function hashPassword(User $user, string $plainPassword): string
    {
        // ✅ Hash seguro com salt automático
        return $this->passwordHasher->hashPassword($user, $plainPassword);
    }
}
```

### 3. Sensitive Data Exposure

```php
<?php

// ❌ PERIGOSO: dados sensíveis em texto claro
#[ORM\Column(type: 'text')]
private string $allergies; // ❌ violação do RGPD!

// ✅ SEGURO: criptografia com Doctrine (ver a seção Criptografia)
#[ORM\Column(type: 'encrypted_text')]
private ?EncryptedData $allergies = null;

// ❌ PERIGOSO: logs com dados sensíveis
$this->logger->info('User login', [
    'email' => $user->getEmail(),
    'password' => $password, // ❌ NUNCA registrar senhas em log!
]);

// ✅ SEGURO: logs sem dados sensíveis
$this->logger->info('User login attempt', [
    'user_id' => $user->getId(),
    // Sem e-mail, sem senha
]);
```

### 4. XML External Entities (XXE)

```php
<?php

// ✅ SEGURO: libxml 2.9+ (padrão desde PHP 7/2013) desativa as entidades externas por padrão.
// NÃO passar LIBXML_NOENT nem LIBXML_DTDLOAD com entrada do usuário.
$xml = simplexml_load_string($userInput);  // safe — nenhuma flag adicional

// ✅ SEGURO (defesa em profundidade, se libxml >= 2.13.0): LIBXML_NO_XXE explícito
// Disponível apenas se libxml >= 2.13.0 (verificar: LIBXML_DOTTED_VERSION >= '2.13.0')
if (defined('LIBXML_NO_XXE')) {
    $xml = simplexml_load_string($userInput, null, LIBXML_NO_XXE);
}

// ❌ PERIGOSO: LIBXML_NOENT ativa a substituição de entidades;
//               LIBXML_DTDLOAD carrega DTDs externos — a combinação clássica de XXE
$xml = simplexml_load_string($userInput, 'SimpleXMLElement', LIBXML_NOENT | LIBXML_DTDLOAD);

// ❌ DEPRECIADO desde PHP 8.0 + PERIGOSO: a função depreciada não anula as flags abaixo
libxml_disable_entity_loader(true);
$xml = simplexml_load_string($userInput, 'SimpleXMLElement', LIBXML_NOENT | LIBXML_DTDLOAD);
```

### 5. Broken Access Control

```php
<?php

// ❌ PERIGOSO: nenhuma verificação de permissão
public function show(int $id): Response
{
    $reservation = $this->repository->find($id);

    return $this->render('reservation/show.html.twig', [
        'reservation' => $reservation, // ❌ Qualquer pessoa pode ver!
    ]);
}

// ✅ SEGURO: verificação com um Voter do Symfony
#[Route('/reservations/{id}', name: 'reservation_show')]
public function show(Reservation $reservation): Response
{
    // ✅ Verifica se o usuário pode ver esta reserva
    $this->denyAccessUnlessGranted('VIEW', $reservation);

    return $this->render('reservation/show.html.twig', [
        'reservation' => $reservation,
    ]);
}
```

```php
<?php

// Voter para verificar as permissões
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
        // ✅ O usuário pode ver as próprias reservas
        return $reservation->getClient()->getEmail() === $user->getUserIdentifier()
            || in_array('ROLE_ADMIN', $user->getRoles());
    }

    private function canEdit(Reservation $reservation, UserInterface $user): bool
    {
        // ✅ Somente o proprietário ou um admin pode alterar
        return $reservation->getClient()->getEmail() === $user->getUserIdentifier()
            || in_array('ROLE_ADMIN', $user->getRoles());
    }
}
```

### 6. Security Misconfiguration

```yaml
# config/packages/security.yaml

security:
    # ✅ Password hasher seguro: sodium = Argon2id via libsodium (OWASP 2026)
    password_hashers:
        Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface:
            algorithm: sodium      # Argon2id via libsodium (always present PHP 8.4+)
            memory_cost: 131072    # 128 MiB in KiB — OWASP 2026 minimum
            time_cost: 3           # iterations — OWASP 2026 minimum
        # Legacy rehash on next login:
        legacy_bcrypt:
            algorithm: bcrypt
            migrate_from: [App\Security\LegacyBcryptHasher]

    # ✅ Firewalls configurados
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
                enable_csrf: true # ✅ Proteção CSRF

            logout:
                path: logout
                target: home

            # ✅ Remember me seguro
            remember_me:
                secret: '%kernel.secret%'
                lifetime: 604800 # 7 dias
                secure: true     # Somente HTTPS
                httponly: true   # Inacessível via JS
                samesite: lax    # Proteção CSRF

    # ✅ Access control
    access_control:
        - { path: ^/admin, roles: ROLE_ADMIN }
        - { path: ^/reservations, roles: ROLE_USER }
```

### 7. XSS (já abordado em Injeção)

### 8. Insecure Deserialization

```php
<?php

// ❌ PERIGOSO: unserialize em input do usuário
$data = unserialize($_POST['data']); // ❌ Remote Code Execution!

// ✅ SEGURO: usar JSON
$data = json_decode($_POST['data'], true, 512, JSON_THROW_ON_ERROR);

// ✅ Validar após a desserialização
if (!isset($data['email']) || !filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
    throw new InvalidArgumentException('Invalid data');
}
```

### 9. Using Components with Known Vulnerabilities

```bash
# ✅ Verificar as dependências regularmente
make security-check

# composer audit
docker-compose exec php composer audit

# Output:
# Found 2 security vulnerability advisories affecting 1 package:
# symfony/http-kernel (v6.4.0)
#   CVE-2024-XXXX: Potential XSS vulnerability
#   Upgrade to 6.4.3

# ✅ Atualizar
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

## Conformidade com o RGPD

### Dados pessoais coletados

| Dado | Tipo | Base legal | Prazo de retenção |
|--------|------|-------------|-------------------|
| Nome, sobrenome | Identidade | Contrato | 3 anos após a viagem |
| E-mail | Contato | Contrato | 3 anos após a viagem |
| Telefone | Contato | Contrato | 3 anos após a viagem |
| **Alergias** | **Saúde (sensível)** | **Consentimento explícito** | **Duração da viagem + exclusão** |
| **Tratamentos médicos** | **Saúde (sensível)** | **Consentimento explícito** | **Duração da viagem + exclusão** |
| Endereço | Localização | Contrato | 3 anos após a viagem |
| Data de nascimento | Identidade | Contrato | 3 anos após a viagem |

### Direitos dos usuários (RGPD)

1. **Direito de acesso:** ver os seus dados pessoais
2. **Direito de retificação:** corrigir os seus dados
3. **Direito ao apagamento:** excluir os seus dados
4. **Direito à portabilidade:** exportar os seus dados
5. **Direito de oposição:** recusar o tratamento dos dados
6. **Direito à limitação:** limitar o uso

### Implementação dos direitos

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
     * Exporta todos os dados pessoais de um cliente (direito à portabilidade, RGPD).
     */
    public function execute(ExportClientDataCommand $command): array
    {
        $client = $this->clientRepository->findById(
            ClientId::fromString($command->clientId)
        );

        // ✅ Exportar TODOS os dados pessoais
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
        // Exportação das reservas com participantes (incluindo dados médicos criptografados)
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
                // ✅ Dados sensíveis descriptografados para a exportação do usuário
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
     * Exclui todos os dados pessoais de um cliente (direito ao apagamento, RGPD).
     */
    public function execute(DeleteClientDataCommand $command): void
    {
        $client = $this->clientRepository->findById($command->clientId);

        // ✅ Verificar se as reservas foram concluídas
        if ($client->hasActiveReservations()) {
            throw new CannotDeleteClientException(
                'Client has active reservations. Cannot delete data.'
            );
        }

        // ✅ Anonimizar os dados em vez de excluir (rastreabilidade contábil)
        $client->anonymize();

        // ✅ Excluir os dados sensíveis (alergias, tratamentos)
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

## Criptografia de dados sensíveis

### Configuração do Halite (criptografia)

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
# ⚠️ Gerar uma chave forte (32 bytes hex = 64 chars)
ENCRYPTION_KEY=your-64-character-hex-encryption-key-here
```

```bash
# Gerar uma chave segura
php -r "echo bin2hex(random_bytes(32)) . PHP_EOL;"
```

### Serviço de criptografia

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

### Value Object para dados criptografados

```php
<?php

namespace App\Domain\Shared\ValueObject;

/**
 * Value object de dados criptografados (para dados sensíveis ao RGPD).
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

### Entity com dados criptografados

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
     * Exclui os dados sensíveis (direito ao apagamento, RGPD).
     */
    public function deleteSensitiveData(): void
    {
        $this->allergies = null;
        $this->traitementsMedicaux = null;
    }
}
```

### Doctrine Type para criptografia automática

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

        // ✅ Armazena o valor CRIPTOGRAFADO no banco
        return $value->getEncrypted();
    }

    public function convertToPHPValue($value, AbstractPlatform $platform): ?EncryptedData
    {
        if ($value === null) {
            return null;
        }

        // ✅ Retorna o objeto EncryptedData (NÃO descriptografado automaticamente)
        return EncryptedData::fromEncrypted($value);
    }

    public function getSQLDeclaration(array $column, AbstractPlatform $platform): string
    {
        return $platform->getClobTypeDeclarationSQL($column);
    }
}
```

### Mapeamento Doctrine

```xml
<!-- Infrastructure/Persistence/Doctrine/Mapping/Participant.orm.xml -->
<entity name="App\Domain\Reservation\Entity\Participant" table="participant">
    <id name="id" type="participant_id"/>

    <!-- ✅ Dados sensíveis criptografados -->
    <field name="allergies" type="encrypted_text" nullable="true" column="allergies_encrypted"/>
    <field name="traitementsMedicaux" type="encrypted_text" nullable="true" column="traitements_medicaux_encrypted"/>
</entity>
```

---

## Validação e sanitização

### Validação no Symfony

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
                    // ✅ Validação de e-mail
                    new Assert\NotBlank(),
                    new Assert\Email(mode: Assert\Email::VALIDATION_MODE_STRICT),
                    new Assert\Length(max: 255),
                ],
            ])
            ->add('nom', TextType::class, [
                'label' => 'Nome',
                'constraints' => [
                    // ✅ Validação de texto
                    new Assert\NotBlank(),
                    new Assert\Length(min: 2, max: 100),
                    new Assert\Regex(
                        pattern: '/^[a-zA-ZÀ-ÿ\s\-\']+$/',
                        message: 'O nome contém caracteres inválidos'
                    ),
                ],
            ]);
    }
}
```

### Sanitização

```php
<?php

namespace App\Application\Reservation\UseCase;

final readonly class CreateReservationUseCase
{
    public function execute(CreateReservationCommand $command): ReservationId
    {
        // ✅ Sanitizar a entrada
        $sanitizedEmail = filter_var(
            trim($command->clientEmail),
            FILTER_SANITIZE_EMAIL
        );

        // ✅ Validar após a sanitização
        if (!filter_var($sanitizedEmail, FILTER_VALIDATE_EMAIL)) {
            throw new InvalidEmailException('Invalid email address');
        }

        $email = Email::fromString($sanitizedEmail);

        // ...
    }
}
```

---

## Headers de segurança

### Configuração do Symfony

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

## Trilha de auditoria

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

### Event Listener para auditoria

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

        // ✅ Auditar apenas algumas entidades
        if (!$this->shouldAudit($entity)) {
            return;
        }

        $changes = [];

        foreach ($args->getEntityChangeSet() as $field => $values) {
            // ✅ Nunca registrar dados sensíveis em texto claro!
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

## Checklist de segurança

### Antes de cada commit

- [ ] **SQL Injection:** Consultas preparadas (Doctrine ORM)
- [ ] **XSS:** Auto-escape do Twig ativado
- [ ] **CSRF:** Tokens CSRF nos formulários
- [ ] **Authentication:** PasswordHasher do Symfony
- [ ] **Access Control:** Voters para verificar permissões
- [ ] **Dados sensíveis:** Criptografados (alergias, tratamentos)
- [ ] **Validação:** Constraints do Symfony Validator
- [ ] **Sanitização:** filter_var() nos inputs
- [ ] **Secrets:** Nenhum segredo no código (usar .env)
- [ ] **Dependências:** `composer audit` passa

### Antes de cada release

- [ ] **OWASP Top 10:** Todas as proteções implementadas
- [ ] **RGPD:** Direitos dos usuários implementados
- [ ] **Criptografia:** Dados médicos criptografados
- [ ] **Security Headers:** CSP, HSTS, X-Frame-Options
- [ ] **Audit Trail:** Logs para dados pessoais
- [ ] **Penetration Testing:** Testes de segurança realizados
- [ ] **Consent:** Consentimento RGPD coletado e armazenado

---

## Recursos

- **OWASP Top 10:** https://owasp.org/www-project-top-ten/
- **RGPD (CNIL):** https://www.cnil.fr/fr/rgpd-de-quoi-parle-t-on
- **Symfony Security:** https://symfony.com/doc/current/security.html
- **Halite (Encryption):** https://github.com/paragonie/halite

---

**Data da última atualização:** 2025-01-26
**Versão:** 1.0.0
**Autor:** The Bearded Bear
