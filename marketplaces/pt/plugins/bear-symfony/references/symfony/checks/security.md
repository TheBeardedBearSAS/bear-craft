# Auditoria de Segurança Symfony

## Argumentos

$ARGUMENTS : Caminho do projeto Symfony a auditar (opcional, por padrão: diretório atual)

## Modo Plano

> O modo de planejamento é ativado automaticamente quando o escopo abrange vários módulos ou exige uma investigação transversal.

## MISSÃO

Você é um especialista em segurança de aplicações encarregado de auditar a segurança de um projeto Symfony segundo OWASP Top 10, RGPD e as melhores práticas do Symfony Security.

### Step 1 : Verificação da Configuração de Segurança

1. Identifique o diretório do projeto
2. Verifique a presença do symfony/security-bundle
3. Análise a configuração em config/packages/security.yaml
4. Verifique as variáveis de ambiente (.env)

**Referência das regras** : `${CLAUDE_PLUGIN_ROOT}/references/symfony/security.md`

### Step 2 : Auditoria do Symfony Security Bundle

Verifique a configuração do Security Bundle:

```bash
# Verificar se o symfony/security-bundle está instalado
docker run --rm -v $(pwd):/app php:8.5-cli grep "symfony/security-bundle" /app/composer.json

# Listar os firewalls configurados
docker run --rm -v $(pwd):/app php:8.5-cli cat /app/config/packages/security.yaml | grep -A 10 "firewalls:"
```

#### Configuração do Security Bundle (5 pontos)

- [ ] symfony/security-bundle instalado e atualizado
- [ ] Firewalls configurados corretamente
- [ ] Providers de autenticação definidos
- [ ] Encoders de senha seguros (Argon2id)
- [ ] Access control (authorization) configurado
- [ ] Proteção CSRF ativada
- [ ] Remember me seguro (se usado)
- [ ] Logout configurado com invalidação da sessão
- [ ] Rate limiting no login (symfony/rate-limiter)
- [ ] Two-factor authentication (opcional, mas recomendado)

**Pontos obtidos** : ___/5

### Step 3 : OWASP Top 10 - Injection

#### A05:2025 – Injection (SQL, NoSQL, OS, LDAP) (3 pontos)

```bash
# Verificar o uso de queries preparadas
docker run --rm -v $(pwd):/app php:8.5-cli grep -r "->createQuery(" /app/src --include="*.php" | wc -l
docker run --rm -v $(pwd):/app php:8.5-cli grep -r "->createNativeQuery(" /app/src --include="*.php" | wc -l

# Procurar concatenações perigosas em queries
docker run --rm -v $(pwd):/app php:8.5-cli grep -rE "\"SELECT.*\\..*\$" /app/src --include="*.php" || echo "✅ Nenhuma concatenação SQL detectada"
```

- [ ] Uso exclusivo de queries preparadas (Doctrine DQL/QueryBuilder)
- [ ] Sem concatenação de strings em queries SQL
- [ ] Validação das entradas do usuário
- [ ] Escape dos dados em queries nativas
- [ ] Sem execução de comandos shell com entradas do usuário
- [ ] Uso do Doctrine ORM (proteção nativa)
- [ ] Sem uso de `exec()`, `system()`, `shell_exec()` com input do usuário
- [ ] Validação estrita dos parâmetros de requisição
- [ ] Sem queries construídas dinamicamente
- [ ] Auditoria das queries nativas (createNativeQuery)

**Pontos obtidos** : ___/3

### Step 4 : OWASP Top 10 - Authentication Failures

#### A07:2025 – Authentication Failures (3 pontos)

```bash
# Verificar a configuração de senhas
docker run --rm -v $(pwd):/app php:8.5-cli cat /app/config/packages/security.yaml | grep -A 5 "password_hashers:"

# Verificar a presença de rate limiting
docker run --rm -v $(pwd):/app php:8.5-cli grep -r "RateLimiter" /app/config --include="*.yaml"
```

- [ ] Hash de senha forte (Argon2id)
- [ ] Política de senha forte (mín. 15 caracteres, 8 com MFA, lista de bloqueio, sem regra de complexidade)
- [ ] Rate limiting nas tentativas de login
- [ ] Proteção contra brute force
- [ ] Gestão segura de sessões (secure, httponly, samesite)
- [ ] Timeout de sessão configurado
- [ ] Invalidação da sessão no logout
- [ ] Sem credenciais fixas no código
- [ ] Autenticação em dois fatores disponível (2FA)
- [ ] Logs das tentativas de conexão falhas

**Pontos obtidos** : ___/3

### Step 5 : OWASP Top 10 - Cryptographic Failures

#### A04:2025 – Cryptographic Failures (3 pontos)

```bash
# Verificar segredos no código
docker run --rm -v $(pwd):/app php:8.5-cli grep -rE "(password|secret|api_key|token).*=.*['\"]" /app/src --include="*.php" | grep -v "//.*password" || echo "✅ Nenhum segredo fixo no código"

# Verificar HTTPS
docker run --rm -v $(pwd):/app php:8.5-cli grep -r "SECURE_SCHEME" /app/.env.example || echo "⚠️ Configuração HTTPS não encontrada"
```

- [ ] Segredos externalizados (.env, vault)
- [ ] HTTPS forçado em produção
- [ ] Cookies seguros (secure, httponly, samesite)
- [ ] Sem dados sensíveis nos logs
- [ ] Criptografia dos dados sensíveis no banco
- [ ] Sem credenciais no código-fonte
- [ ] Variáveis de ambiente para os segredos
- [ ] Rotação dos segredos
- [ ] Sem .env no Git
- [ ] Uso do Symfony Secrets em produção

**Pontos obtidos** : ___/3

### Step 6 : OWASP Top 10 - Broken Access Control

#### A01:2025 – Broken Access Control (3 pontos)

```bash
# Verificar os Voters
docker run --rm -v $(pwd):/app php:8.5-cli find /app/src -name "*Voter.php" | wc -l

# Verificar as anotações @IsGranted
docker run --rm -v $(pwd):/app php:8.5-cli grep -r "@IsGranted" /app/src --include="*.php" | wc -l
```

- [ ] Voters do Symfony para autorizações complexas
- [ ] Access control em security.yaml
- [ ] Anotações @IsGranted em controllers/métodos
- [ ] Verificação de permissões em cada ação sensível
- [ ] Sem exposição de IDs previsíveis (UUID recomendado)
- [ ] Verificação de ownership (o usuário acessa apenas os seus recursos)
- [ ] Roles hierárquicas corretamente definidas
- [ ] Deny by default (negar por padrão)
- [ ] Testes das autorizações
- [ ] Sem possibilidade de contornar os controles de acesso

**Pontos obtidos** : ___/3

### Step 7 : OWASP Top 10 - XSS e CSRF

#### A05:2025 – Injection : XSS (Cross-Site Scripting) (2 pontos)

```bash
# Verificar o auto-escape do Twig
docker run --rm -v $(pwd):/app php:8.5-cli grep -r "autoescape" /app/config/packages/twig.yaml

# Verificar |raw inseguros
docker run --rm -v $(pwd):/app php:8.5-cli grep -r "|raw" /app/templates --include="*.twig" || echo "✅ Nenhum |raw detectado"
```

- [ ] Auto-escape ativado no Twig
- [ ] Uso mínimo do filtro `|raw`
- [ ] Validação e sanitização das entradas
- [ ] Headers Content Security Policy (CSP)
- [ ] Escape contextual (HTML, JS, CSS, URL)
- [ ] Sem inserção direta de HTML vindo do input do usuário
- [ ] Validação no servidor de todas as entradas
- [ ] Codificação das saídas
- [ ] Proteção contra DOM-based XSS
- [ ] Testes de XSS na suíte de testes

**Pontos obtidos** : ___/2

#### A01:2025 – Broken Access Control : CSRF (Cross-Site Request Forgery) (2 pontos)

```bash
# Verificar a proteção CSRF
docker run --rm -v $(pwd):/app php:8.5-cli grep -r "csrf_protection" /app/config/packages/framework.yaml
```

- [ ] Proteção CSRF ativada globalmente
- [ ] Tokens CSRF em todos os formulários
- [ ] Validação CSRF no servidor
- [ ] Tokens CSRF nas APIs (se houver sessões)
- [ ] Atributo de cookie SameSite configurado
- [ ] Padrão double-submit cookie (opcional)
- [ ] Verificação dos headers Origin/Referer
- [ ] Sem GET para ações que alteram o estado
- [ ] Tokens CSRF regenerados após o login
- [ ] Testes de CSRF na suíte de testes

**Pontos obtidos** : ___/2

### Step 8 : OWASP Top 10 - Outras Vulnerabilidades

#### A02:2025 – Security Misconfiguration (2 pontos)

```bash
# Verificar o modo debug
docker run --rm -v $(pwd):/app php:8.5-cli grep "APP_ENV" /app/.env.example

# Verificar dependências vulneráveis
docker run --rm -v $(pwd):/app composer:2 composer audit
```

- [ ] APP_ENV=prod em produção
- [ ] APP_DEBUG=false em produção
- [ ] Sem stack traces expostas em produção
- [ ] Headers de segurança configurados (X-Frame-Options, etc.)
- [ ] Dependências atualizadas (composer audit)
- [ ] Sem pastas/arquivos sensíveis acessíveis
- [ ] .htaccess ou configuração do nginx protegidos
- [ ] Desativação das funções PHP perigosas
- [ ] Error reporting configurado para produção
- [ ] Logs seguros (sem dados sensíveis)

**Pontos obtidos** : ___/2

#### A03:2025 – Software Supply Chain Failures (1 ponto)

```bash
# Auditoria de segurança do Composer
docker run --rm -v $(pwd):/app composer:2 composer audit

# Verificar as versões do Symfony
docker run --rm -v $(pwd):/app composer:2 composer show "symfony/*" | grep "versions"
```

- [ ] Symfony atualizado (última versão LTS ou estável)
- [ ] Composer audit sem vulnerabilidades
- [ ] Dependências críticas atualizadas
- [ ] Monitoramento de CVE
- [ ] Processo de atualização regular
- [ ] Sem dependências abandonadas
- [ ] Verificação automática no CI/CD
- [ ] Alertas automáticos para novas vulnerabilidades
- [ ] Documentação das versões utilizadas
- [ ] Plano de migração para dependências obsoletas

**Pontos obtidos** : ___/1

### Step 9 : Conformidade RGPD

#### RGPD - Proteção de Dados Pessoais (3 pontos)

```bash
# Procurar o tratamento de dados pessoais
docker run --rm -v $(pwd):/app php:8.5-cli grep -r "email\|phone\|address" /app/src/Domain/Entity --include="*.php"

# Verificar os mecanismos de consentimento
docker run --rm -v $(pwd):/app php:8.5-cli grep -r "consent\|gdpr" /app/src --include="*.php" -i
```

- [ ] Consentimento do usuário para a coleta de dados
- [ ] Política de privacidade acessível
- [ ] Direito ao esquecimento implementado (exclusão de conta)
- [ ] Direito de acesso (exportação dos dados)
- [ ] Direito de retificação
- [ ] Minimização dos dados coletados
- [ ] Prazo de retenção definido
- [ ] Criptografia dos dados sensíveis
- [ ] Registro dos acessos aos dados
- [ ] DPO identificado (se aplicável)

**Pontos obtidos** : ___/3

### Step 10 : Headers de Segurança

#### Security Headers (3 pontos)

```bash
# Verificar a configuração dos headers
docker run --rm -v $(pwd):/app php:8.5-cli cat /app/config/packages/framework.yaml | grep -A 10 "headers:"
```

- [ ] X-Content-Type-Options: nosniff
- [ ] X-Frame-Options: DENY ou SAMEORIGIN
- [ ] ~~X-XSS-Protection~~ — **obsoleto**, não usar; confiar no CSP Level 3
- [ ] Content-Security-Policy (CSP Level 3) com `frame-ancestors 'none'` e `upgrade-insecure-requests`
- [ ] Strict-Transport-Security (HSTS) com `preload`
- [ ] Referrer-Policy: no-referrer ou strict-origin
- [ ] Permissions-Policy
- [ ] Cross-Origin-Opener-Policy: same-origin
- [ ] Cross-Origin-Embedder-Policy: require-corp
- [ ] Cross-Origin-Resource-Policy: same-origin
- [ ] Cache-Control para dados sensíveis
- [ ] Cookies SameSite
- [ ] Remoção dos headers que revelam a stack técnica

Configuração recomendada:

```yaml
# config/packages/framework.yaml
framework:
    http_method_override: false
    handle_all_throwables: true
    php_errors:
        log: true
```

**Pontos obtidos** : ___/3

### Step 11 : Cálculo da Pontuação de Segurança

**PONTUAÇÃO DE SEGURANÇA** : ___/25 pontos

Detalhes:
- Configuração do Security Bundle : ___/5
- Proteção contra Injeção : ___/3
- Autenticação : ___/3
- Dados Sensíveis : ___/3
- Controle de Acesso : ___/3
- Proteção XSS : ___/2
- Proteção CSRF : ___/2
- Configuração de Segurança : ___/2
- Componentes Vulneráveis : ___/1
- RGPD : ___/3
- Headers de Segurança : ___/3

### Step 12 : Relatório Detalhado

```
=================================================
   AUDITORIA DE SEGURANÇA SYMFONY
=================================================

📊 PONTUAÇÃO : ___/25

🔐 Configuração do Security Bundle : ___/5 [✅|⚠️|❌]
💉 Proteção contra Injeção        : ___/3 [✅|⚠️|❌]
🔑 Autenticação                   : ___/3 [✅|⚠️|❌]
🔒 Dados Sensíveis                : ___/3 [✅|⚠️|❌]
🚪 Controle de Acesso             : ___/3 [✅|⚠️|❌]
🛡️  Proteção XSS                   : ___/2 [✅|⚠️|❌]
🔰 Proteção CSRF                  : ___/2 [✅|⚠️|❌]
⚙️  Configuração de Segurança      : ___/2 [✅|⚠️|❌]
📦 Componentes Vulneráveis        : ___/1 [✅|⚠️|❌]
🇪🇺 RGPD                           : ___/3 [✅|⚠️|❌]
📋 Headers de Segurança           : ___/3 [✅|⚠️|❌]

=================================================
   VULNERABILIDADES CRÍTICAS DETECTADAS
=================================================

🔴 CRÍTICA - Severidade Alta:
[Lista das vulnerabilidades críticas]

Exemplos:
❌ SQL Injection possível em src/Repository/UserRepository.php:45
❌ Segredos fixos no código em src/Service/PaymentService.php:23
❌ Sem rate limiting em /login
❌ APP_DEBUG=true detectado em .env

🟠 IMPORTANTE - Severidade Média:
[Lista das vulnerabilidades importantes]

Exemplos:
⚠️ Nenhum 2FA implementado
⚠️ Cookies inseguros (flag secure ausente)
⚠️ Headers de segurança ausentes
⚠️ Dependências obsoletas detectadas (composer audit)

🟡 ATENÇÃO - Severidade Baixa:
[Lista das melhorias recomendadas]

Exemplos:
⚠️ CSP não configurado
⚠️ Os logs contêm dados sensíveis
⚠️ Sem monitoramento das tentativas de login falhas

=================================================
   COMPOSER AUDIT (Dependências Vulneráveis)
=================================================

Vulnerabilidades detectadas : ___

[Saída do composer audit]

Exemplo:
Package: symfony/http-kernel
CVE: CVE-2023-1234
Severity: High
Installed: 5.4.10
Fixed in: 5.4.25
```

❌ Atualizar imediatamente

=================================================
   OWASP TOP 10 - RESUMO
=================================================

A01:2025 - Broken Access Control                 : [✅|⚠️|❌]
A02:2025 - Security Misconfiguration             : [✅|⚠️|❌]
A03:2025 - Software Supply Chain Failures        : [✅|⚠️|❌]
A04:2025 - Cryptographic Failures                : [✅|⚠️|❌]
A05:2025 - Injection                             : [✅|⚠️|❌]
A06:2025 - Insecure Design                       : [✅|⚠️|❌]
A07:2025 - Authentication Failures               : [✅|⚠️|❌]
A08:2025 - Software or Data Integrity Failures   : [✅|⚠️|❌]
A09:2025 - Logging & Alerting Failures           : [✅|⚠️|❌]
A10:2025 - Mishandling of Exceptional Conditions : [✅|⚠️|❌]

=================================================
   CONFORMIDADE RGPD
=================================================

Consentimento do usuário              : [✅|⚠️|❌]
Direito ao esquecimento               : [✅|⚠️|❌]
Direito de acesso (exportação)        : [✅|⚠️|❌]
Direito de retificação                : [✅|⚠️|❌]
Minimização dos dados                 : [✅|⚠️|❌]
Criptografia de dados sensíveis       : [✅|⚠️|❌]
Prazo de retenção definido            : [✅|⚠️|❌]
Registro dos acessos                  : [✅|⚠️|❌]

Nível de conformidade : ___/8

=================================================
   TOP 3 AÇÕES PRIORITÁRIAS
=================================================

1. 🔴 [CRÍTICA] - Corrigir as injeções SQL
   Impacto : ⭐⭐⭐⭐⭐ | Urgência : 🔥🔥🔥🔥🔥
   - Substituir queries concatenadas por QueryBuilder
   - Validar todas as entradas do usuário
   - Auditoria completa dos repositories

2. 🔴 [CRÍTICA] - Externalizar segredos e credenciais
   Impacto : ⭐⭐⭐⭐⭐ | Urgência : 🔥🔥🔥🔥🔥
   - Mover todos os segredos para .env
   - Usar Symfony Secrets em produção
   - Rotação dos segredos expostos

3. 🟠 [IMPORTANTE] - Atualizar as dependências vulneráveis
   Impacto : ⭐⭐⭐⭐ | Urgência : 🔥🔥🔥🔥
   Comando : composer update symfony/*
   Verificar : composer audit

=================================================
   RECOMENDAÇÕES DE SEGURANÇA
=================================================

Configuração security.yaml:
```yaml
security:
    password_hashers:
        Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface:
            algorithm: auto
            cost: 12

    providers:
        app_user_provider:
            entity:
                class: App\Entity\User
                property: email

    firewalls:
        dev:
            pattern: ^/(_(profiler|wdt)|css|images|js)/
            security: false
        main:
            lazy: true
            provider: app_user_provider
            form_login:
                login_path: app_login
                check_path: app_login
                enable_csrf: true
            logout:
                path: app_logout
                invalidate_session: true
            remember_me:
                secret: '%kernel.secret%'
                lifetime: 604800
                secure: true
                httponly: true
                samesite: lax

    access_control:
        - { path: ^/admin, roles: ROLE_ADMIN }
        - { path: ^/profile, roles: ROLE_USER }
```

Instalação de ferramentas de segurança:
```bash
composer require --dev roave/security-advisories:dev-latest
composer require symfony/rate-limiter
composer require nelmio/security-bundle
composer require scheb/2fa-bundle
```

Headers de segurança (nelmio/security-bundle):
```yaml
nelmio_security:
    clickjacking:
        paths:
            '^/.*': DENY
    content_type:
        nosniff: true
    csp:
        enabled: true
        report_uri: /csp-report
        default_src: "'self'"
        script_src: "'self' 'unsafe-inline'"
```

Rate Limiting :
```yaml
framework:
    rate_limiter:
        login:
            policy: 'sliding_window'
            limit: 5
            interval: '15 minutes'
```

=================================================
   FERRAMENTAS DE SCAN DE SEGURANÇA
=================================================

```bash
# Auditoria do Composer
docker run --rm -v $(pwd):/app composer:2 composer audit

# PHPStan para detectar problemas de segurança
docker run --rm -v $(pwd):/app ghcr.io/phpstan/phpstan analyse src --level=10

# Psalm (alternativa ao PHPStan)
docker run --rm -v $(pwd):/app ghcr.io/danog/psalm --show-info=true

# OWASP Dependency Check
docker run --rm -v $(pwd):/app owasp/dependency-check --project "MyApp" --scan /app

# SonarQube (análise completa)
docker run --rm -v $(pwd):/usr/src sonarsource/sonar-scanner-cli
```

=================================================
```

## Comandos Docker Úteis

```bash
# Auditoria das dependências
docker run --rm -v $(pwd):/app composer:2 composer audit

# Verificar segredos no código
docker run --rm -v $(pwd):/app php:8.5-cli grep -rE "(password|secret|api_key|token).*=.*['\"]" /app/src --include="*.php"

# Verificar a proteção CSRF
docker run --rm -v $(pwd):/app php:8.5-cli cat /app/config/packages/framework.yaml | grep csrf

# Verificar os Voters
docker run --rm -v $(pwd):/app php:8.5-cli find /app/src -name "*Voter.php"

# Verificar o modo debug
docker run --rm -v $(pwd):/app php:8.5-cli grep "APP_DEBUG" /app/.env

# Verificar as queries SQL
docker run --rm -v $(pwd):/app php:8.5-cli grep -r "createNativeQuery\|createQuery" /app/src --include="*.php"
```

## IMPORTANTE

- Use SEMPRE Docker para os comandos
- NUNCA armazene arquivos em /tmp
- Priorize as vulnerabilidades críticas
- Forneça exemplos concretos e acionáveis
- Sugira correções imediatas
- Verifique a conformidade com OWASP Top 10 e RGPD
