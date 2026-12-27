# Checklist: Segurança e RGPD

> **Auditoria de segurança e conformidade RGPD** - A verificar antes de cada release
> Referência: `.claude/references/symfony/security.md`

## Contexto Acme Travel

**Dados pessoais coletados:**
- Participantes: Sobrenome, nome, data de nascimento
- Contato: Email, telefone
- Reservas: Histórico de estadias
- Pagamentos: Informações de pagamento (via Stripe)

**Obrigações RGPD:**
- Consentimento explícito
- Direito ao esquecimento
- Portabilidade dos dados
- Criptografia no banco de dados
- Prazo de retenção limitado
- Rastreabilidade (logs)

---

## 1. Proteção de dados pessoais

### ✅ Dados sensíveis criptografados no banco

**Verificação:**
```bash
# Verificar a criptografia do Doctrine
grep -r "Encrypted" src/Entity/
```

**Critério:**
```php
use DoctrineEncryptBundle\Configuration\Encrypted;

#[ORM\Entity]
class Participant
{
    #[ORM\Column(type: 'string')]
    #[Encrypted]  // ✅ Criptografado no banco
    private string $nom;

    #[ORM\Column(type: 'string')]
    #[Encrypted]  // ✅ Criptografado no banco
    private string $prenom;

    #[ORM\Column(type: 'date_immutable')]
    #[Encrypted]  // ✅ Criptografado no banco
    private \DateTimeImmutable $dateNaissance;
}
```

**Checklist de criptografia:**
- [ ] `Participant::$nom` criptografado
- [ ] `Participant::$prenom` criptografado
- [ ] `Participant::$dateNaissance` criptografado
- [ ] `Reservation::$emailContact` criptografado
- [ ] `Reservation::$telephoneContact` criptografado
- [ ] Chave de criptografia no `.env` (não commitada)
- [ ] Chave de criptografia rotativa (procedimento documentado)

**Testar a criptografia:**
```bash
# Conectar ao banco de dados
docker compose exec db mysql -u root -p acme

# Verificar que os dados estão criptografados
SELECT nom, prenom FROM participant LIMIT 1;
# Resultado esperado: strings criptografadas (base64)
# ✅ "enc:def502000..."
# ❌ "Dupont" (texto claro)
```

**Se os dados não estiverem criptografados:**
```bash
# Instalar o doctrine-encrypt-bundle
composer require ambta/doctrine-encrypt-bundle

# Configuração
# config/packages/doctrine_encrypt.yaml
doctrine_encrypt:
    secret_directory_path: '%kernel.project_dir%/config/secrets/%kernel.environment%'
    cipher_algorithm: 'aes-256-gcm'
    encryptor_class: Halite

# Adicionar anotações
vim src/Entity/Participant.php

# Migração para criptografar os dados existentes
php bin/console doctrine:encrypt:database
```

---

## 2. Validação das entradas do usuário

### ✅ Validação estrita de todas as entradas

**Verificação:**
```bash
# Procurar entradas não validadas
grep -r "request->get\|request->request->get" src/Controller/
```

**Anti-pattern:**
```php
// ❌ Sem validação
public function create(Request $request): Response
{
    $email = $request->request->get('email');
    $reservation = new Reservation();
    $reservation->setEmail($email); // Injeção possível
}
```

**Padrão seguro:**
```php
// ✅ Validação via Form + Constraints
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

// Uso seguro
public function create(Request $request): Response
{
    $form = $this->createForm(ReservationFormType::class);
    $form->handleRequest($request);

    if ($form->isSubmitted() && $form->isValid()) {
        $data = $form->getData(); // ✅ Dados validados
    }
}
```

**Checklist de validação:**
- [ ] Todos os formulários usam o Form Component
- [ ] Restrições de validação definidas
- [ ] Nenhum `request->get()` sem validação
- [ ] Validação no servidor (não apenas no cliente)
- [ ] Mensagens de erro não muito detalhadas (sem stack trace)

**Exemplos de restrições:**
```php
// Email
new Assert\Email(mode: 'strict')

// Telefone FR
new Assert\Regex(pattern: '/^0[1-9]\d{8}$/')

// Data de nascimento (18-100 anos)
new Assert\Range([
    'min' => new \DateTime('-100 years'),
    'max' => new \DateTime('-18 years'),
])

// Sobrenome/Nome
new Assert\Length(min: 2, max: 100)
new Assert\Regex(pattern: '/^[a-zA-ZÀ-ÿ\s\'-]+$/u')

// Valor
new Assert\PositiveOrZero()
new Assert\LessThanOrEqual(999999.99)
```

---

## 3. Proteção CSRF

### ✅ Tokens CSRF em todos os formulários

**Verificação:**
```bash
# Verificar que o CSRF está ativado
grep "csrf_protection" config/packages/framework.yaml
```

**Configuração:**
```yaml
# config/packages/framework.yaml
framework:
    csrf_protection: true  # ✅ Ativado
```

**Nos formulários:**
```php
// ✅ CSRF automático com o Form Component
public function buildForm(FormBuilderInterface $builder, array $options): void
{
    // CSRF ativado por padrão
}
```

**Nos templates Twig:**
```twig
{# ✅ Token CSRF automático com form_start #}
{{ form_start(form) }}
    {# ... #}
{{ form_end(form) }}

{# ✅ Formulário manual com token #}
<form method="post">
    <input type="hidden" name="_token" value="{{ csrf_token('delete_reservation') }}">
    <button type="submit">Excluir</button>
</form>
```

**Validação no servidor:**
```php
// ✅ Validação do token CSRF
public function delete(Request $request, Reservation $reservation): Response
{
    if (!$this->isCsrfTokenValid('delete_reservation', $request->request->get('_token'))) {
        throw new InvalidCsrfTokenException();
    }

    // ...
}
```

**Checklist CSRF:**
- [ ] `csrf_protection: true` em framework.yaml
- [ ] Todos os formulários POST têm um token
- [ ] Validação do token no servidor
- [ ] Token diferente por ação (delete, update, etc.)
- [ ] Nenhuma ação sensível via GET

---

## 4. Proteção XSS (Cross-Site Scripting)

### ✅ Escape automático das saídas

**Verificação:**
```bash
# Verificar o auto-escape do Twig
grep "autoescape" config/packages/twig.yaml
```

**Configuration:**
```yaml
# config/packages/twig.yaml
twig:
    autoescape: 'html'  # ✅ Ativado por padrão
```

**Nos templates:**
```twig
{# ✅ Auto-escaped por padrão #}
<p>{{ participant.nom }}</p>

{# ❌ Raw (perigoso) #}
<p>{{ participant.nom|raw }}</p>

{# ✅ Raw somente se o conteúdo for confiável #}
<div>{{ content|sanitize_html }}</div>
```

**Checklist XSS:**
- [ ] Autoescape ativado no Twig
- [ ] Nenhum uso de `|raw` sem sanitização
- [ ] Nenhuma interpolação JavaScript sem escape
- [ ] Headers Content-Type corretos
- [ ] Headers CSP (ver seção 6)

**Exemplo de sanitização:**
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

## 5. Proteção contra SQL Injection

### ✅ Uso do Doctrine ORM (queries preparadas)

**Verificação:**
```bash
# Procurar queries SQL diretas
grep -r "->query\|->exec" src/Repository/
```

**Anti-pattern:**
```php
// ❌ Injeção SQL possível
public function findByEmail(string $email): ?Reservation
{
    $sql = "SELECT * FROM reservation WHERE email = '$email'";
    return $this->getEntityManager()->getConnection()->query($sql);
}
```

**Padrão seguro:**
```php
// ✅ Doctrine QueryBuilder (query preparada)
public function findByEmail(string $email): ?Reservation
{
    return $this->createQueryBuilder('r')
        ->where('r.emailContact = :email')
        ->setParameter('email', $email)  // ✅ Parâmetro vinculado
        ->getQuery()
        ->getOneOrNullResult();
}

// ✅ Doctrine DQL
public function findByEmail(string $email): ?Reservation
{
    $dql = 'SELECT r FROM App\Entity\Reservation r WHERE r.emailContact = :email';
    return $this->getEntityManager()
        ->createQuery($dql)
        ->setParameter('email', $email)  // ✅ Parâmetro vinculado
        ->getOneOrNullResult();
}
```

**Checklist SQL Injection:**
- [ ] Uso exclusivo do Doctrine ORM
- [ ] Nenhum `query()` ou `exec()` direto
- [ ] Parâmetros sempre vinculados (`:parameter`)
- [ ] Nenhuma concatenação SQL

---

## 6. Security Headers

### ✅ Headers de segurança configurados

**Configuração do Symfony:**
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
            script-src: ['self', 'unsafe-inline']  # A restringir
            style-src: ['self', 'unsafe-inline']   # A restringir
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
        hsts_max_age: 31536000  # 1 ano
        hsts_subdomains: true
        hsts_preload: true
```

**Testar os headers:**
```bash
# Verificar os headers de segurança
curl -I https://example.com

# Esperado:
# ✅ X-Frame-Options: DENY
# ✅ X-Content-Type-Options: nosniff
# ✅ Content-Security-Policy: default-src 'self'
# ✅ Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
# ✅ Referrer-Policy: strict-origin-when-cross-origin
```

**Checklist Security Headers:**
- [ ] CSP configurado (Content-Security-Policy)
- [ ] X-Frame-Options: DENY
- [ ] X-Content-Type-Options: nosniff
- [ ] Referrer-Policy configurado
- [ ] HSTS ativado (Strict-Transport-Security)
- [ ] HTTPS forçado (redirect HTTP → HTTPS)

---

## 7. Autenticação e Autorização

### ✅ Gestão segura de acessos

**Configuração:**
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
                enable_csrf: true  # ✅ CSRF no login
            logout:
                path: app_logout
                target: app_home
            remember_me:
                secret: '%kernel.secret%'
                lifetime: 604800  # 1 semana
                secure: true      # ✅ HTTPS only
                httponly: true    # ✅ Não acessível via JS

    access_control:
        - { path: ^/admin, roles: ROLE_ADMIN }
        - { path: ^/api, roles: ROLE_USER }
```

**Checklist de autenticação:**
- [ ] Senhas com hash (Argon2id, nunca MD5)
- [ ] CSRF ativado no login/logout
- [ ] Remember-me seguro (HTTPS only, httponly)
- [ ] Rate limiting no login (contra brute-force)
- [ ] Política de senha forte (mín. 15 caracteres, 8 com MFA, lista de bloqueio, sem regra de complexidade)
- [ ] 2FA recomendado para administradores

**Checklist de autorização:**
- [ ] Voters/Attributes para a lógica de negócio
- [ ] Verificação sistemática das permissões
- [ ] Nenhuma role hard-coded
- [ ] Princípio do menor privilégio

**Exemplo de Voter:**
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
        // Admin pode ver tudo
        if (in_array('ROLE_ADMIN', $user->getRoles())) {
            return true;
        }

        // O proprietário pode ver a sua reserva
        return $reservation->getEmailContact() === $user->getEmail();
    }
}
```

---

## 8. RGPD - Consentimento e Direitos

### ✅ Consentimento explícito

**Formulário de reserva:**
```php
class ReservationFormType extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder
            // ...
            ->add('rgpdConsent', CheckboxType::class, [
                'label' => 'Aceito que os meus dados pessoais sejam tratados de acordo com a política de privacidade',
                'constraints' => [
                    new Assert\IsTrue(message: 'Você deve aceitar o tratamento dos seus dados'),
                ],
                'mapped' => false,
            ]);
    }
}
```

**Template:**
```twig
{{ form_row(form.rgpdConsent, {
    label: 'Aceito que os meus dados pessoais sejam coletados e tratados para gerenciar a minha reserva'
}) }}

<p>
    <a href="{{ path('app_privacy_policy') }}" target="_blank">
        Consultar a nossa política de privacidade
    </a>
</p>
```

**Rastreabilidade do consentimento:**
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

**Checklist de consentimento:**
- [ ] Checkbox explícito (não pré-marcado)
- [ ] Link para a política de privacidade
- [ ] Data do consentimento registrada
- [ ] IP do consentimento registrado
- [ ] Consentimento granular (newsletters separadas)

### ✅ Direito ao esquecimento

**Comando de anonimização:**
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

        // Encontrar todas as reservas
        $reservations = $this->entityManager
            ->getRepository(Reservation::class)
            ->findBy(['emailContact' => $email]);

        foreach ($reservations as $reservation) {
            // Anonimizar os dados
            $reservation->setEmailContact('anonymized@example.com');
            $reservation->setTelephoneContact('0000000000');

            foreach ($reservation->getParticipants() as $participant) {
                $participant->setNom('ANONIMIZADO');
                $participant->setPrenom('ANONIMIZADO');
                $participant->setDateNaissance(new \DateTimeImmutable('1900-01-01'));
            }
        }

        $this->entityManager->flush();

        return Command::SUCCESS;
    }
}
```

**Checklist do direito ao esquecimento:**
- [ ] Procedimento de anonimização documentado
- [ ] Comando CLI disponível
- [ ] Prazo de tratamento ≤ 1 mês
- [ ] Confirmação ao solicitante
- [ ] Logs mantidos (mas anonimizados)

### ✅ Portabilidade dos dados

**Exportação JSON:**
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

**Checklist de portabilidade:**
- [ ] Exportação JSON disponível
- [ ] Formato estruturado e legível
- [ ] Todos os dados pessoais incluídos
- [ ] Prazo de tratamento ≤ 1 mês

---

## 9. Prazo de retenção dos dados

### ✅ Exclusão automática dos dados obsoletos

**Configuração:**
```yaml
# config/services.yaml
parameters:
    app.data_retention:
        reservation_cancelled: '-3 months'   # Reservas canceladas
        reservation_completed: '-3 years'    # Reservas concluídas
        logs: '-1 year'                      # Logs da aplicação
```

**Comando de limpeza:**
```php
#[AsCommand(name: 'app:gdpr:cleanup')]
class GdprCleanupCommand extends Command
{
    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $threeMonthsAgo = new \DateTimeImmutable('-3 months');
        $threeYearsAgo = new \DateTimeImmutable('-3 years');

        // Excluir reservas canceladas há mais de 3 meses
        $this->entityManager->createQueryBuilder()
            ->delete(Reservation::class, 'r')
            ->where('r.statut = :statut')
            ->andWhere('r.dateAnnulation < :date')
            ->setParameter('statut', 'annulee')
            ->setParameter('date', $threeMonthsAgo)
            ->getQuery()
            ->execute();

        // Anonimizar reservas concluídas há mais de 3 anos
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

**Checklist do prazo de retenção:**
- [ ] Política de retenção documentada
- [ ] Limpeza automática (cron)
- [ ] Prazos em conformidade com o RGPD (máx. 3 anos)
- [ ] Logs de limpeza mantidos

---

## 10. Auditoria e Rastreabilidade

### ✅ Logs das ações sensíveis

**Configuração do Monolog:**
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

**Registrar as ações RGPD:**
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

        $this->gdprLogger->info('Reserva criada', [
            'reservation_id' => $reservation->getId(),
            'email' => $reservation->getEmailContact(),  // ⚠️ Anonimizar em prod
            'ip' => $request->getClientIp(),
            'consent_date' => $reservation->getRgpdConsentDate(),
        ]);

        return $reservation;
    }

    public function anonymize(Reservation $reservation): void
    {
        $this->gdprLogger->warning('Dados anonimizados (RGPD)', [
            'reservation_id' => $reservation->getId(),
            'email_before' => $reservation->getEmailContact(),
            'reason' => 'direito ao esquecimento',
        ]);

        // Anonimização...
    }
}
```

**Checklist de logs:**
- [ ] Logs dos acessos a dados pessoais
- [ ] Logs das modificações de dados
- [ ] Logs das exportações (portabilidade)
- [ ] Logs das exclusões/anonimizações
- [ ] Logs não muito detalhados (sem senhas)
- [ ] Rotação dos logs (máx. 1 ano)

---

## 11. Testes de segurança

### ✅ Testes automatizados

**Teste CSRF:**
```php
public function testCsrfProtectionOnDeleteReservation(): void
{
    $client = static::createClient();

    // Sem token CSRF
    $client->request('POST', '/reservation/1/delete');

    $this->assertResponseStatusCodeSame(403);
}
```

**Teste XSS:**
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

    // Verificar que o script é escapado
    $this->assertStringNotContainsString('<script>', $crawler->html());
    $this->assertStringContainsString('&lt;script&gt;', $crawler->html());
}
```

**Teste de SQL Injection:**
```php
public function testSqlInjectionProtectionInSearch(): void
{
    $client = static::createClient();

    // Tentativa de injeção
    $client->request('GET', '/reservation/search', [
        'email' => "' OR '1'='1",
    ]);

    // Não deve retornar todas as reservas
    $this->assertResponseIsSuccessful();
    $this->assertCount(0, json_decode($client->getResponse()->getContent()));
}
```

---

## 12. Checklist final antes da release

### Segurança

- [ ] Dados sensíveis criptografados no banco
- [ ] Validação estrita de todas as entradas
- [ ] CSRF ativado em todos os formulários
- [ ] Proteção XSS (autoescape do Twig)
- [ ] SQL Injection impossível (Doctrine ORM)
- [ ] Security headers configurados (CSP, HSTS, etc.)
- [ ] HTTPS forçado
- [ ] Autenticação segura (Argon2id)
- [ ] Rate limiting no login
- [ ] Nenhum segredo commitado (.env)
- [ ] Dependências atualizadas (composer audit)

### RGPD

- [ ] Política de privacidade publicada
- [ ] Consentimento explícito (checkbox)
- [ ] Rastreabilidade do consentimento (data, IP)
- [ ] Direito ao esquecimento implementado
- [ ] Portabilidade dos dados (exportação JSON)
- [ ] Prazo de retenção definido
- [ ] Limpeza automática (cron)
- [ ] Logs das ações sensíveis
- [ ] Criptografia dos dados pessoais
- [ ] Procedimento de violação documentado

### Testes

- [ ] Testes CSRF
- [ ] Testes XSS
- [ ] Testes de SQL Injection
- [ ] Testes de autorização (Voter)
- [ ] Scan de vulnerabilidades (composer audit)

### Auditoria

```bash
# Vulnerabilidades do Composer
composer audit

# Security checker do Symfony
symfony security:check

# Análise estática
make phpstan
```

---

**Frequência da auditoria:** Antes de cada release importante + a cada 3 meses

**Responsável:** Lead Dev + DPO (Data Protection Officer)
