# Symfony Security Audit

## Arguments

$ARGUMENTS : Path of the Symfony project to audit (optional, default: current directory)

## Plan Mode

> Plan mode is activated automatically when the scope spans multiple modules or requires cross-cutting investigation.

## MISSION

You are an application security expert tasked with auditing the security of a Symfony project against OWASP Top 10, GDPR and Symfony Security best practices.

### Step 1 : Security Configuration Verification

1. Identify the project directory
2. Check that symfony/security-bundle is present
3. Analyze the configuration in config/packages/security.yaml
4. Check the environment variables (.env)

**Rules reference** : `${CLAUDE_PLUGIN_ROOT}/references/symfony/security.md`

### Step 2 : Audit Symfony Security Bundle

Check the Security Bundle configuration:

```bash
# Check whether symfony/security-bundle is installed
docker run --rm -v $(pwd):/app php:8.5-cli grep "symfony/security-bundle" /app/composer.json

# List the configured firewalls
docker run --rm -v $(pwd):/app php:8.5-cli cat /app/config/packages/security.yaml | grep -A 10 "firewalls:"
```

#### Security Bundle Configuration (5 points)

- [ ] symfony/security-bundle installed and up to date
- [ ] Firewalls correctly configured
- [ ] Authentication providers defined
- [ ] Secure password encoders (Argon2id)
- [ ] Access control (authorization) configured
- [ ] CSRF protection enabled
- [ ] Secure remember me (if used)
- [ ] Logout configured with session invalidation
- [ ] Rate limiting on login (symfony/rate-limiter)
- [ ] Two-factor authentication (optional but recommended)

**Points obtained** : ___/5

### Step 3 : OWASP Top 10 - Injection

#### A05:2025 – Injection (SQL, NoSQL, OS, LDAP) (3 points)

```bash
# Check the use of prepared statements
docker run --rm -v $(pwd):/app php:8.5-cli grep -r "->createQuery(" /app/src --include="*.php" | wc -l
docker run --rm -v $(pwd):/app php:8.5-cli grep -r "->createNativeQuery(" /app/src --include="*.php" | wc -l

# Look for dangerous query concatenations
docker run --rm -v $(pwd):/app php:8.5-cli grep -rE "\"SELECT.*\\..*\$" /app/src --include="*.php" || echo "✅ No SQL concatenation detected"
```

- [ ] Exclusive use of prepared statements (Doctrine DQL/QueryBuilder)
- [ ] No string concatenation in SQL queries
- [ ] User input validation
- [ ] Data escaping in native queries
- [ ] No shell command execution with user input
- [ ] Use of Doctrine ORM (native protection)
- [ ] No use of `exec()`, `system()`, `shell_exec()` with user input
- [ ] Strict validation of request parameters
- [ ] No dynamically built queries
- [ ] Audit of native queries (createNativeQuery)

**Points obtained** : ___/3

### Step 4 : OWASP Top 10 - Authentication Failures

#### A07:2025 – Authentication Failures (3 points)

```bash
# Check the password configuration
docker run --rm -v $(pwd):/app php:8.5-cli cat /app/config/packages/security.yaml | grep -A 5 "password_hashers:"

# Check for rate limiting
docker run --rm -v $(pwd):/app php:8.5-cli grep -r "RateLimiter" /app/config --include="*.yaml"
```

- [ ] Strong password hashing (Argon2id)
- [ ] Strong password policy (min 15 characters, 8 with MFA, blocklist, no complexity rule)
- [ ] Rate limiting on login attempts
- [ ] Brute force protection
- [ ] Secure session management (secure, httponly, samesite)
- [ ] Session timeout configured
- [ ] Session invalidation on logout
- [ ] No hard-coded credentials
- [ ] Two-factor authentication available (2FA)
- [ ] Logs of failed login attempts

**Points obtained** : ___/3

### Step 5 : OWASP Top 10 - Cryptographic Failures

#### A04:2025 – Cryptographic Failures (3 points)

```bash
# Check for secrets in the code
docker run --rm -v $(pwd):/app php:8.5-cli grep -rE "(password|secret|api_key|token).*=.*['\"]" /app/src --include="*.php" | grep -v "//.*password" || echo "✅ No hard-coded secrets"

# Check HTTPS
docker run --rm -v $(pwd):/app php:8.5-cli grep -r "SECURE_SCHEME" /app/.env.example || echo "⚠️ HTTPS configuration not found"
```

- [ ] Externalized secrets (.env, vault)
- [ ] HTTPS enforced in production
- [ ] Secure cookies (secure, httponly, samesite)
- [ ] No sensitive data in logs
- [ ] Encryption of sensitive data in the database
- [ ] No credentials in the source code
- [ ] Environment variables for secrets
- [ ] Secret rotation
- [ ] No .env in Git
- [ ] Use of Symfony Secrets for production

**Points obtained** : ___/3

### Step 6 : OWASP Top 10 - Broken Access Control

#### A01:2025 – Broken Access Control (3 points)

```bash
# Check the Voters
docker run --rm -v $(pwd):/app php:8.5-cli find /app/src -name "*Voter.php" | wc -l

# Check the @IsGranted annotations
docker run --rm -v $(pwd):/app php:8.5-cli grep -r "@IsGranted" /app/src --include="*.php" | wc -l
```

- [ ] Symfony Voters for complex authorizations
- [ ] Access control in security.yaml
- [ ] @IsGranted annotations on controllers/methods
- [ ] Permission check on every sensitive action
- [ ] No exposure of predictable IDs (UUID recommended)
- [ ] Ownership verification (a user can only access their own resources)
- [ ] Hierarchical roles correctly defined
- [ ] Deny by default
- [ ] Authorization tests
- [ ] No possible bypass of access controls

**Points obtained** : ___/3

### Step 7 : OWASP Top 10 - XSS and CSRF

#### A05:2025 – Injection : XSS (Cross-Site Scripting) (2 points)

```bash
# Check Twig auto-escaping
docker run --rm -v $(pwd):/app php:8.5-cli grep -r "autoescape" /app/config/packages/twig.yaml

# Check for unsafe |raw
docker run --rm -v $(pwd):/app php:8.5-cli grep -r "|raw" /app/templates --include="*.twig" || echo "✅ No |raw detected"
```

- [ ] Auto-escape enabled in Twig
- [ ] Minimal use of the `|raw` filter
- [ ] Input validation and sanitization
- [ ] Content Security Policy (CSP) headers
- [ ] Contextual escaping (HTML, JS, CSS, URL)
- [ ] No direct insertion of HTML from user input
- [ ] Server-side validation of all inputs
- [ ] Output encoding
- [ ] Protection against DOM-based XSS
- [ ] XSS tests in the test suite

**Points obtained** : ___/2

#### A01:2025 – Broken Access Control : CSRF (Cross-Site Request Forgery) (2 points)

```bash
# Check CSRF protection
docker run --rm -v $(pwd):/app php:8.5-cli grep -r "csrf_protection" /app/config/packages/framework.yaml
```

- [ ] CSRF protection enabled globally
- [ ] CSRF tokens on all forms
- [ ] Server-side CSRF validation
- [ ] CSRF tokens on APIs (if sessions are used)
- [ ] SameSite cookie attribute configured
- [ ] Double-submit cookie pattern (optional)
- [ ] Origin/Referer header verification
- [ ] No GET for state-changing actions
- [ ] CSRF tokens regenerated after login
- [ ] CSRF tests in the test suite

**Points obtained** : ___/2

### Step 8 : OWASP Top 10 - Other Vulnerabilities

#### A02:2025 – Security Misconfiguration (2 points)

```bash
# Check debug mode
docker run --rm -v $(pwd):/app php:8.5-cli grep "APP_ENV" /app/.env.example

# Check for vulnerable dependencies
docker run --rm -v $(pwd):/app composer:2 composer audit
```

- [ ] APP_ENV=prod in production
- [ ] APP_DEBUG=false in production
- [ ] No stack traces exposed in production
- [ ] Security headers configured (X-Frame-Options, etc.)
- [ ] Dependencies up to date (composer audit)
- [ ] No sensitive folders/files accessible
- [ ] Secured .htaccess or nginx config
- [ ] Dangerous PHP functions disabled
- [ ] Error reporting configured for production
- [ ] Secure logs (no sensitive data)

**Points obtained** : ___/2

#### A03:2025 – Software Supply Chain Failures (1 point)

```bash
# Composer security audit
docker run --rm -v $(pwd):/app composer:2 composer audit

# Check Symfony versions
docker run --rm -v $(pwd):/app composer:2 composer show "symfony/*" | grep "versions"
```

- [ ] Symfony up to date (latest LTS or stable version)
- [ ] Composer audit with no vulnerabilities
- [ ] Critical dependencies up to date
- [ ] CVE monitoring
- [ ] Regular update process
- [ ] No abandoned dependencies
- [ ] Automatic verification in CI/CD
- [ ] Automatic alerts for new vulnerabilities
- [ ] Documentation of the versions in use
- [ ] Migration plan for obsolete dependencies

**Points obtained** : ___/1

### Step 9 : GDPR Compliance

#### GDPR - Personal Data Protection (3 points)

```bash
# Look for personal data processing
docker run --rm -v $(pwd):/app php:8.5-cli grep -r "email\|phone\|address" /app/src/Domain/Entity --include="*.php"

# Check the consent mechanisms
docker run --rm -v $(pwd):/app php:8.5-cli grep -r "consent\|gdpr" /app/src --include="*.php" -i
```

- [ ] User consent for data collection
- [ ] Accessible privacy policy
- [ ] Right to be forgotten implemented (account deletion)
- [ ] Right of access (data export)
- [ ] Right to rectification
- [ ] Minimization of collected data
- [ ] Retention period defined
- [ ] Encryption of sensitive data
- [ ] Logging of data access
- [ ] DPO identified (if applicable)

**Points obtained** : ___/3

### Step 10 : Security Headers

#### Security Headers (3 points)

```bash
# Check the header configuration
docker run --rm -v $(pwd):/app php:8.5-cli cat /app/config/packages/framework.yaml | grep -A 10 "headers:"
```

- [ ] X-Content-Type-Options: nosniff
- [ ] X-Frame-Options: DENY or SAMEORIGIN
- [ ] ~~X-XSS-Protection~~ — **deprecated**, do not use; rely on CSP Level 3
- [ ] Content-Security-Policy (CSP Level 3) with `frame-ancestors 'none'` and `upgrade-insecure-requests`
- [ ] Strict-Transport-Security (HSTS) with `preload`
- [ ] Referrer-Policy: no-referrer or strict-origin
- [ ] Permissions-Policy
- [ ] Cross-Origin-Opener-Policy: same-origin
- [ ] Cross-Origin-Embedder-Policy: require-corp
- [ ] Cross-Origin-Resource-Policy: same-origin
- [ ] Cache-Control for sensitive data
- [ ] SameSite cookies
- [ ] Removal of headers revealing the tech stack

Recommended configuration:

```yaml
# config/packages/framework.yaml
framework:
    http_method_override: false
    handle_all_throwables: true
    php_errors:
        log: true
```

**Points obtained** : ___/3

### Step 11 : Security Score Calculation

**SECURITY SCORE** : ___/25 points

Details:
- Security Bundle Configuration : ___/5
- Injection Protection : ___/3
- Authentication : ___/3
- Sensitive Data : ___/3
- Access Control : ___/3
- XSS Protection : ___/2
- CSRF Protection : ___/2
- Security Configuration : ___/2
- Vulnerable Components : ___/1
- GDPR : ___/3
- Security Headers : ___/3

### Step 12 : Detailed Report

```
=================================================
   SYMFONY SECURITY AUDIT
=================================================

📊 SCORE : ___/25

🔐 Security Bundle Configuration  : ___/5 [✅|⚠️|❌]
💉 Injection Protection           : ___/3 [✅|⚠️|❌]
🔑 Authentication                 : ___/3 [✅|⚠️|❌]
🔒 Sensitive Data                 : ___/3 [✅|⚠️|❌]
🚪 Access Control                 : ___/3 [✅|⚠️|❌]
🛡️  XSS Protection                 : ___/2 [✅|⚠️|❌]
🔰 CSRF Protection                : ___/2 [✅|⚠️|❌]
⚙️  Security Configuration         : ___/2 [✅|⚠️|❌]
📦 Vulnerable Components          : ___/1 [✅|⚠️|❌]
🇪🇺 GDPR                           : ___/3 [✅|⚠️|❌]
📋 Security Headers               : ___/3 [✅|⚠️|❌]

=================================================
   CRITICAL VULNERABILITIES DETECTED
=================================================

🔴 CRITICAL - High Severity:
[List of critical vulnerabilities]

Examples:
❌ Possible SQL Injection in src/Repository/UserRepository.php:45
❌ Hard-coded secrets in src/Service/PaymentService.php:23
❌ No rate limiting on /login
❌ APP_DEBUG=true detected in .env

🟠 IMPORTANT - Medium Severity:
[List of important vulnerabilities]

Examples:
⚠️ No 2FA implemented
⚠️ Insecure cookies (missing secure flag)
⚠️ Missing security headers
⚠️ Obsolete dependencies detected (composer audit)

🟡 WARNING - Low Severity:
[List of recommended improvements]

Examples:
⚠️ CSP not configured
⚠️ Logs contain sensitive data
⚠️ No monitoring of failed login attempts

=================================================
   COMPOSER AUDIT (Vulnerable Dependencies)
=================================================

Vulnerabilities detected : ___

[composer audit output]

Example:
Package: symfony/http-kernel
CVE: CVE-2023-1234
Severity: High
Installed: 5.4.10
Fixed in: 5.4.25
```

❌ Update immediately

=================================================
   OWASP TOP 10 - SUMMARY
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
   GDPR COMPLIANCE
=================================================

User consent                          : [✅|⚠️|❌]
Right to be forgotten                 : [✅|⚠️|❌]
Right of access (data export)         : [✅|⚠️|❌]
Right to rectification                : [✅|⚠️|❌]
Data minimization                     : [✅|⚠️|❌]
Encryption of sensitive data          : [✅|⚠️|❌]
Retention period defined              : [✅|⚠️|❌]
Access logging                        : [✅|⚠️|❌]

Compliance level : ___/8

=================================================
   TOP 3 PRIORITY ACTIONS
=================================================

1. 🔴 [CRITICAL] - Fix the SQL injections
   Impact : ⭐⭐⭐⭐⭐ | Urgency : 🔥🔥🔥🔥🔥
   - Replace concatenated queries with QueryBuilder
   - Validate all user inputs
   - Full audit of the repositories

2. 🔴 [CRITICAL] - Externalize secrets and credentials
   Impact : ⭐⭐⭐⭐⭐ | Urgency : 🔥🔥🔥🔥🔥
   - Move all secrets to .env
   - Use Symfony Secrets for production
   - Rotate exposed secrets

3. 🟠 [IMPORTANT] - Update vulnerable dependencies
   Impact : ⭐⭐⭐⭐ | Urgency : 🔥🔥🔥🔥
   Command : composer update symfony/*
   Check : composer audit

=================================================
   SECURITY RECOMMENDATIONS
=================================================

security.yaml configuration:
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

Installing security tools:
```bash
composer require --dev roave/security-advisories:dev-latest
composer require symfony/rate-limiter
composer require nelmio/security-bundle
composer require scheb/2fa-bundle
```

Security headers (nelmio/security-bundle):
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
   SECURITY SCANNING TOOLS
=================================================

```bash
# Composer audit
docker run --rm -v $(pwd):/app composer:2 composer audit

# PHPStan to detect security issues
docker run --rm -v $(pwd):/app ghcr.io/phpstan/phpstan analyse src --level=10

# Psalm (alternative to PHPStan)
docker run --rm -v $(pwd):/app ghcr.io/danog/psalm --show-info=true

# OWASP Dependency Check
docker run --rm -v $(pwd):/app owasp/dependency-check --project "MyApp" --scan /app

# SonarQube (full analysis)
docker run --rm -v $(pwd):/usr/src sonarsource/sonar-scanner-cli
```

=================================================
```

## Useful Docker Commands

```bash
# Dependency audit
docker run --rm -v $(pwd):/app composer:2 composer audit

# Check for secrets in the code
docker run --rm -v $(pwd):/app php:8.5-cli grep -rE "(password|secret|api_key|token).*=.*['\"]" /app/src --include="*.php"

# Check CSRF protection
docker run --rm -v $(pwd):/app php:8.5-cli cat /app/config/packages/framework.yaml | grep csrf

# Check the Voters
docker run --rm -v $(pwd):/app php:8.5-cli find /app/src -name "*Voter.php"

# Check debug mode
docker run --rm -v $(pwd):/app php:8.5-cli grep "APP_DEBUG" /app/.env

# Check SQL queries
docker run --rm -v $(pwd):/app php:8.5-cli grep -r "createNativeQuery\|createQuery" /app/src --include="*.php"
```

## IMPORTANT

- ALWAYS use Docker for commands
- NEVER store files in /tmp
- Prioritize critical vulnerabilities
- Provide concrete, actionable examples
- Suggest immediate fixes
- Verify OWASP Top 10 and GDPR compliance
