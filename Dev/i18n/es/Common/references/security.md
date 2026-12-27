# Seguridad

## Visión general

La seguridad es una **prioridad absoluta**. Este documento presenta los principios generales de seguridad aplicables a todo proyecto.

> **Nota:** Consulta las reglas especificas de tu tecnología para las implementaciones concretas.

**Referencias:**
- **OWASP Top 10:2025** (publicado noviembre 2025)
- CWE Top 25
- SLSA 1.2

---

## Tabla de contenidos

1. [OWASP Top 10:2025](#owasp-top-102025)
2. [Validación de entradas](#validación-de-entradas)
3. [Autenticación](#autenticación)
4. [Autorización](#autorización)
5. [Datos sensibles](#datos-sensibles)
6. [Headers de seguridad](#headers-de-seguridad)
7. [Supply Chain](#supply-chain)
8. [Logging y monitoring](#logging-y-monitoring)
9. [Seguridad MCP & Plugins](#seguridad-mcp--plugins)
10. [Checklist](#checklist)

---

## OWASP Top 10:2025

> **Fuente:** [OWASP Top 10:2025](https://owasp.org/Top10/2025/) — publicado noviembre 2025.
> Cambios principales vs 2021: SSRF consolidado en A01, Security Misconfiguration sube a A02, Software Supply Chain Failures nuevo en A03 (absorbe el antiguo "Vulnerable and Outdated Components"), Software or Data Integrity Failures en A08, Mishandling of Exceptional Conditions nuevo en A10.

> **Listas relacionadas:** OWASP Top 10 for Agentic Applications 2026 (publicado el 2025-12-09) y OWASP Top 10 for LLM Applications 2026 ([genai.owasp.org](https://genai.owasp.org/home/resources/owasp-genai-llm-top-10-2026/)) para código de agentes IA/LLM; OWASP API Security Top 10:2023 para APIs ([api-security.owasp.org](https://api-security.owasp.org/)); OWASP ASVS 5.0.0 para los requisitos de verificación.

### A01. Broken Access Control (incluye SSRF consolidado)

```
❌ RIESGO
- Acceso a recursos sin verificación
- URLs predecibles (/admin, /user/123/edit)
- Manipulación de IDs en las URLs
- SSRF: URLs proporcionadas por el usuario no validadas, acceso a recursos internos

✅ PROTECCIÓN
- Verificar los permisos en CADA petición
- Usar identificadores no predecibles (UUID)
- Deny by default
- SSRF: Whitelist de destinos autorizados, validación estricta de URLs
- Sin acceso a red interna desde los inputs del usuario
```

### A02. Security Misconfiguration

```
❌ RIESGO
- Configuraciones por defecto no modificadas
- Funcionalidades innecesarias activadas
- Mensajes de error verbosos
- Permisos demasiado amplios

✅ PROTECCIÓN
- Hardening de las configuraciones
- Desactivar lo no necesario
- Mensajes de error genéricos en prod
- Principio de mínimo privilegio
```

### A03. Software Supply Chain Failures (nuevo en 2025)

```
❌ RIESGO
- Dependencias con vulnerabilidades conocidas
- Componentes sin procedencia verificable
- CI/CD no securizado
- Artefactos no firmados

✅ PROTECCIÓN
- SLSA 1.2 Build L1-L3 (procedencia, firmada por una plataforma alojada, builds aislados)
- SBOM automático (SPDX 3 o CycloneDX 1.7) en cada build
- Sigstore keyless signing (cosign) para artefactos e imágenes
- Dependabot / Renovate con escaneo de CVE (Trivy, Grype)
- Versión fijada en todas las dependencias (no "latest")
- Componentes obsoletos o vulnerables (antes A06:2021): inventario, actualizaciones regulares, `npm audit --omit=dev --audit-level=moderate`
```

### A04. Cryptographic Failures

```
❌ RIESGO
- Datos sensibles en texto plano
- Algoritmos obsoletos (MD5, SHA1, bcrypt en nuevo código)
- Claves en el código fuente
- JWT sin algoritmo fijado en el verificador (`alg` leído del token) o HS256 con secreto débil

✅ PROTECCIÓN
- Cifrar los datos sensibles en reposo
- Usar TLS 1.3 en transito
- Hash de contraseñas: Argon2id (mínimo OWASP 19 MiB RAM, t=2, p=1; recomendación interna 128 MiB RAM, t≥3, p=1) — NUNCA MD5/SHA1 ; bcrypt solo como alternativa legacy si Argon2id/scrypt no están disponibles (work factor OWASP ≥ 10; ≥ 12 aquí)
- JWT: EdDSA (Ed25519) preferido > ES256 > RS256
- Secretos en un vault (no en el código)
```

### A05. Injection

```
❌ RIESGO
- SQL Injection
- Command Injection
- LDAP Injection

✅ PROTECCIÓN
- Consultas parametrizadas (prepared statements)
- Validación y sanitización de entradas
- Principio de mínimo privilegio (DB)
- Escape de outputs
```

### A06. Insecure Design

```
❌ RIESGO
- Sin threat modeling
- Funcionalidades sensibles sin protección
- Rate limiting ausente

✅ PROTECCIÓN
- Threat modeling desde el diseño
- Security by design
- Defense in depth
- Rate limiting
```

### A07. Authentication Failures

```
❌ RIESGO
- Contraseñas debiles autorizadas
- Sin MFA
- Sesiones que no expiran
- Credential stuffing posible

✅ PROTECCIÓN
- Política de contraseñas fuertes (NIST 800-63B-4: ≥ 15 caracteres solo, ≥ 8 con MFA)
- MFA para accesos sensibles
- Expiración de sesiones
- Rate limiting en login
- Detección de fuerza bruta
```

### A08. Software or Data Integrity Failures

```
❌ RIESGO
- Dependencias no verificadas
- CI/CD no securizado
- Updates no firmados

✅ PROTECCIÓN
- Verificación de firmas
- CI/CD securizado
- Integrity checks (checksums)
```

### A09. Security Logging and Alerting Failures

```
❌ RIESGO
- Sin logs de eventos de seguridad
- Logs no protegidos
- Sin alertas

✅ PROTECCIÓN
- Loguear los eventos de seguridad
- Proteger los logs (acceso restringido)
- Alertas sobre anomalías
- Retención apropiada
```

### A10. Mishandling of Exceptional Conditions (nuevo en 2025)

```
❌ RIESGO
- Stack traces expuestos en producción
- Excepciones no gestionadas que filtran datos internos
- Comportamiento indefinido en inputs mal formados

✅ PROTECCIÓN
- Registrar errores, nunca exponer stack traces en prod
- Gestores de excepciones globales (error boundaries)
- Mensajes de error genéricos en el cliente
- Fail fast con errores de negocio claros
```

---

## Validación de entradas

### Regla de oro

> **Nunca confiar en los datos del usuario.**
> Validar del lado del servidor, SIEMPRE.

### Tipos de validación

| Tipo | Descripción | Ejemplo |
|------|-------------|---------|
| **Whitelist** | Aceptar unicamente lo esperado | `status in ["pending", "done"]` |
| **Type checking** | Verificar el tipo | `typeof id === "number"` |
| **Formato** | Verificar el formato | `email.matches(EMAIL_REGEX)` |
| **Rango** | Verificar los limites | `1 <= page <= 100` |
| **Longitud** | Verificar la longitud | `name.length <= 255` |

### Ejemplos

```
// ❌ MALO - Sin validación
function getUser(id):
  return db.query("SELECT * FROM users WHERE id = " + id)

// ✅ BUENO - Validación + consulta parametrizada
function getUser(id):
  if not isValidUUID(id):
    throw InvalidInput("Invalid user ID")

  return db.query(
    "SELECT * FROM users WHERE id = ?",
    [id]
  )
```

### Sanitización vs Validación

```
Validación: Rechazar los datos inválidos
  → "abc" como ID numerico → ERROR

Sanitización: Limpiar los datos
  → "<script>" en un nombre → "script"

Preferir VALIDACIÓN (rechazar) a SANITIZACIÓN (transformar)
```

---

## Autenticación

### Contraseñas

```
Reglas OWASP 2026:
- Mínimo 15 caracteres si la contraseña es el único factor (NIST SP 800-63B-4 SHALL), 8 si solo se usa dentro de un MFA; aceptar al menos 64 caracteres
- Sin reglas de composición (NIST: SHALL NOT) — sin mayúsculas/dígitos/especiales obligatorios
- Comprobar contra una blocklist de contraseñas comunes o comprometidas (NIST SHALL)
- Hash con Argon2id (mínimo OWASP 19 MiB RAM, t=2, p=1; recomendación interna 128 MiB RAM, t≥3, p=1)
- NUNCA MD5/SHA1 ; bcrypt solo como alternativa legacy si Argon2id/scrypt no están disponibles (work factor OWASP ≥ 10; ≥ 12 aquí)
- Salt único por usuario (gestionado por Argon2id)

// ✅ BUENO
hash = argon2id.hash(password, memory=131072, iterations=3, parallelism=1)

// ❌ MALO
hash = md5(password)
hash = sha1(password + "static_salt")
hash = bcrypt.hash(password, costFactor=12)  // No usar en nuevo código
```

Fuentes: [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html), [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html)

### Sesiones

```
Reglas:
- Token aleatorio criptograficamente seguro
- Almacenamiento del lado del servidor (no en cookies)
- Expiración: 15-30 min de inactividad
- Renovación después del login
- Invalidación después del logout

Session config:
  cookie:
    httpOnly: true     # No accesible en JS
    secure: true       # Solo HTTPS
    sameSite: strict   # Protección CSRF
```

### JWT (si se usa)

```
Reglas OWASP 2026:
- Algoritmo: EdDSA (Ed25519) preferido > ES256 > RS256
- NUNCA HS256 con secreto débil
- Expiración corta (15 min)
- Refresh token largo (7 días) almacenado de forma segura
- DPoP (RFC 9449) para tokens sensibles
- Verificar firma y claims
- No almacenar datos sensibles en el payload

// ❌ MALO
jwt.sign(payload, "secret123", { algorithm: "HS256" })

// BIEN (jose; jsonwebtoken no admite EdDSA/Ed25519)
// "Ed25519": identificador JOSE (RFC 9864, que declara obsoleto "EdDSA")
await new SignJWT(payload)
  .setProtectedHeader({ alg: "Ed25519" })
  .setExpirationTime("15m")
  .sign(ed25519PrivateKey)
// Verificador: fijar el valor que el emisor envía realmente (a menudo aún "EdDSA")
await jwtVerify(token, publicKey, { algorithms: ["Ed25519"] })
```

Fuentes: [RFC 8725 JWT BCP](https://www.rfc-editor.org/rfc/rfc8725), [RFC 9449 DPoP](https://datatracker.ietf.org/doc/html/rfc9449)

### Multi-Factor Authentication (MFA)

```
Cuando activar MFA:
- Acceso admin
- Operaciones sensibles (pago, eliminación)
- Cambio de contraseña
- Conexión desde nuevo dispositivo

Métodos (por nivel de seguridad):
- Hardware keys (FIDO2/WebAuthn) — el mas seguro
- TOTP (Google Authenticator, Authy)
- SMS/PSTN: autenticador «restricted» (NIST SP 800-63B-4), ofrecer una alternativa

Passkeys sincronizables: resistentes al phishing, pero limitadas a AAL2 (no permitidas en AAL3)
```

---

## Autorización

### Principio de mínimo privilegio

```
Regla: Otorgar unicamente los permisos NECESARIOS.

❌ MALO
user.role = "admin"  # Acceso a todo

✅ BUENO
user.permissions = ["read:users", "write:orders"]
```

### RBAC (Role-Based Access Control)

```
Roles:
- admin: Todos los permisos
- manager: Gestión de usuarios, lectura de reportes
- user: Acceso a sus propios datos

Verificación:
function deleteUser(userId, currentUser):
  if not currentUser.hasPermission("delete:users"):
    throw Forbidden("Permission denied")

  // ... lógica de eliminación
```

### Row-Level Security

```
Regla: Verificar que el usuario tiene acceso AL recurso especifico.

// ❌ MALO - Verifica solo la autenticación
function getOrder(orderId):
  return db.find("orders", orderId)

// ✅ BUENO - Verifica la pertenencia
function getOrder(orderId, currentUser):
  order = db.find("orders", orderId)

  if order.userId != currentUser.id:
    throw Forbidden("Not your order")

  return order
```

---

## Datos sensibles

### Clasificación

| Categoría | Ejemplos | Protección |
|-----------|----------|------------|
| **Público** | Nombre del producto | Ninguna |
| **Interno** | Emails | Acceso restringido |
| **Confidencial** | Datos de clientes | Cifrado |
| **Secreto** | Contraseñas, claves | Vault, hash Argon2id |

### Almacenamiento

```
Contraseñas:
  → Hash con Argon2id (mínimo OWASP 19 MiB RAM, t=2, p=1; recomendación interna 128 MiB RAM, t≥3, p=1)
  → NUNCA en texto plano
  → NUNCA MD5/SHA1 ; bcrypt solo como alternativa legacy si Argon2id/scrypt no están disponibles (work factor OWASP ≥ 10; ≥ 12 aquí)

Datos personales (RGPD):
  → Cifrado en reposo (AES-256-GCM)
  → Pseudonimizacion si es posible
  → Retención limitada

Secretos (API keys, etc.):
  → Variables de entorno
  → Vault (HashiCorp, AWS Secrets Manager)
  → NUNCA en el código fuente
```

### Transmisión

```
Reglas:
- HTTPS obligatorio (TLS 1.3)
- Certificados validos
- HSTS activado
- Sin datos sensibles en URLs

// ❌ MALO
GET /api/users?password=secret123

// ✅ BUENO
POST /api/auth
Body: { "password": "..." }
```

---

## Headers de seguridad

### Headers obligatorios 2026

```http
# Protección XSS + CSP Level 3
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'
X-Content-Type-Options: nosniff

# Protección clickjacking
X-Frame-Options: DENY

# HTTPS
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload

# Referrer
Referrer-Policy: strict-origin-when-cross-origin

# Permisos granulares
Permissions-Policy: geolocation=(), camera=(), microphone=()

# Cross-Origin Isolation (2026 — obligatorios)
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
Cross-Origin-Resource-Policy: same-origin
```

Fuentes: [OWASP Secure Headers Project](https://owasp.org/www-project-secure-headers/), [MDN HTTP headers](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers)

### Content-Security-Policy (CSP) Level 3

```http
# Restrictivo (recomendado)
Content-Security-Policy:
  default-src 'self';
  script-src 'self';
  style-src 'self';
  img-src 'self' data:;
  font-src 'self';
  connect-src 'self' api.example.com;
  frame-ancestors 'none';
  upgrade-insecure-requests;
```

### Cross-Origin Headers (nuevos en 2026)

| Header | Valor recomendado | Protección |
|--------|-------------------|------------|
| **COOP** | `same-origin` | Aisla el contexto de navegación (Spectre) |
| **COEP** | `require-corp` | Activa Cross-Origin Isolation |
| **CORP** | `same-origin` | Protege los recursos contra inclusiones cross-origin |
| **Permissions-Policy** | Granular por feature | Controla el acceso a las APIs del navegador |

---

## Supply Chain

> **Referencia:** [SLSA 1.2](https://slsa.dev/spec/v1.2/), [CycloneDX](https://cyclonedx.org/specification/overview/)

### SLSA 1.2 (Supply-chain Levels for Software Artifacts)

| Nivel | Requisitos | Impacto |
|-------|------------|---------|
| **Nivel 1** | Procedencia del build documentada | Trazabilidad básica |
| **Nivel 2** | Plataforma de build alojada, procedencia firmada | Resistencia a alteraciones después del build |
| **Nivel 3** | Builds aislados, claves de firma inaccesibles para los pasos de build | Resistencia a alteraciones durante el build |

### SBOM (Software Bill of Materials)

```
Generar automáticamente en cada build:
- Formato SPDX 3 o CycloneDX 1.7
- Listar todas las dependencias directas y transitivas
- Incluir versiones, licencias, CVEs conocidos
- Publicar en el registro de artefactos

Herramientas: syft, cdxgen, trivy --format cyclonedx
```

### Sigstore / cosign

```
Firmar artefactos e imágenes Docker:
Firmar por digest, nunca por tag:
cosign sign --key cosign.key ghcr.io/org/image@sha256:<digest>
cosign verify --key cosign.pub ghcr.io/org/image@sha256:<digest>

Keyless (recomendado en CI/CD; GitHub Actions: permiso id-token: write):
cosign sign --yes ghcr.io/org/image@sha256:<digest>
cosign verify ghcr.io/org/image@sha256:<digest> \
  --certificate-identity=https://github.com/org/repo/.github/workflows/release.yml@refs/heads/main \
  --certificate-oidc-issuer=https://token.actions.githubusercontent.com
```

### Checklist Supply Chain

- [ ] SBOM generado automáticamente (SPDX 3 o CycloneDX 1.7)
- [ ] Artefactos firmados con Sigstore/cosign
- [ ] Procedencia SLSA 1+ documentada
- [ ] Dependencias con versiones fijadas (hash o versión exacta)
- [ ] Escaneo CVE automatizado (Trivy, Grype) en cada build
- [ ] Dependabot / Renovate configurado
- [ ] Revisión de dependencias antes del merge

---

## Logging y monitoring

### Eventos a loguear

```
✅ A LOGUEAR:
- Intentos de conexión (exito/fallo)
- Cambios de permisos
- Acceso a datos sensibles
- Errores de autorización
- Modificaciones de configuración
- Exportaciones de datos

❌ NO LOGUEAR:
- Contraseñas
- Tokens
- Datos personales completos
- Números de tarjeta bancaria
- Stack traces completos en prod
```

### Formato de log

```json
{
  "timestamp": "2025-01-15T10:30:00Z",
  "level": "WARN",
  "event": "login_failed",
  "user_id": "user_123",
  "ip": "192.168.1.100",
  "user_agent": "Mozilla/5.0...",
  "details": {
    "reason": "invalid_password",
    "attempts": 3
  }
}
```

### Alertas

```
Alertas críticas:
- 5+ fallos de login en la misma cuenta
- Acceso admin desde nueva IP
- Modificación de permisos
- Errores 500 en serie
- Volumen anormal de peticiones
```

---

## Seguridad MCP & Plugins

### Riesgos de servidores MCP de terceros

> **Alerta:** Snyk (febrero de 2026) analizó 3.984 skills de agentes en ClawHub y confirmó [76 payloads maliciosos](https://snyk.io/blog/toxicskills-malicious-ai-agent-skills-clawhub/). Las skills, los plugins y los servidores MCP de terceros no verificados representan un riesgo significativo.

```
RIESGOS:
- Inyección de comandos via parámetros MCP
- Exfiltracion de datos (archivos, secretos, contexto)
- Ejecución de código arbitrario en la maquina host
- Escalada de privilegios via herramientas expuestas

PROTECCIÓN:
- Preferir escribir propios servidores MCP
- Auditar el código fuente antes de instalar un servidor de terceros
- Limitar permisos (allowlist de herramientas)
- Usar hook PreToolUse para bloquear patrones peligrosos
```

### Checklist de verificación MCP/Plugin

Antes de instalar un servidor MCP de terceros:

- [ ] Código fuente disponible y auditable
- [ ] Autor/organizacion verificada
- [ ] Sin acceso de red no justificado
- [ ] Sin lectura de archivos sensibles (.env, secretos)
- [ ] Permisos mínimos (principio de menor privilegio)
- [ ] Versión fijada (no `latest`)
- [ ] Changelog e historial de seguridad

### Hook PreToolUse para seguridad

> **Buena práctica:** Los hooks reciben el input de la herramienta como JSON en **stdin** — usar siempre `jq -r '.tool_input.<campo>'` (no `echo '$TOOL_INPUT'`) para leer valores de forma segura y evitar inyección shell.
> **Importante:** Usar `exit 2` (no `exit 1`) para bloquear realmente la llamada a la herramienta en Claude Code. `exit 1` solo señala un error pero **no bloquea** la ejecución.

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "INPUT=$(jq -r '.tool_input.command // empty'); printf '%s' \"$INPUT\" | grep -qE '(curl|wget).*\\.(sh|py|rb)' && echo 'BLOCKED: suspicious download' >&2 && exit 2 || exit 0"
          }
        ]
      }
    ]
  }
}
```

### CLAUDE.md vs Hooks

| Mecanismo | Fuerza | Uso |
|-----------|--------|-----|
| **CLAUDE.md** | Sugerencia | Directrices, convenciones |
| **Rules** | Sugerencia fuerte | Reglas detalladas |
| **Hooks** | Aplicación | Bloqueo efectivo, validación automática |

> **Regla:** CLAUDE.md = sugerencias. Hooks = requisitos.
> Para las restricciones de seguridad críticas, usar hooks, no instrucciones textuales.

---

## Checklist

### Desarrollo

- [ ] Validación de entradas del lado del servidor
- [ ] Consultas parametrizadas (sin concatenación SQL)
- [ ] Escape de outputs (prevención XSS)
- [ ] Contraseñas hasheadas con **Argon2id** (mínimo OWASP 19 MiB, t=2, p=1; recomendación interna 128 MiB, t≥3, p=1)
- [ ] Sesiones seguras (httpOnly, secure, sameSite)
- [ ] Verificación de permisos en cada petición
- [ ] Secretos en variables de entorno o Vault
- [ ] Dependencias auditadas (escaneo CVE)
- [ ] JWT con EdDSA o ES256 (nunca HS256)
- [ ] DPoP (RFC 9449) para tokens sensibles

### Configuración

- [ ] HTTPS activado (TLS 1.3)
- [ ] Headers de seguridad 2026 (CSP L3, HSTS, COOP, COEP, CORP, Permissions-Policy)
- [ ] Mensajes de error genéricos en prod
- [ ] Modo debug desactivado en prod
- [ ] Rate limiting activado
- [ ] CORS configurado estrictamente

### Supply Chain

- [ ] SBOM generado (SPDX 3 o CycloneDX 1.7)
- [ ] Artefactos firmados (Sigstore/cosign)
- [ ] Procedencia SLSA 1+ documentada
- [ ] Dependencias fijadas en versión exacta

### Monitoring

- [ ] Logging de eventos de seguridad
- [ ] Alertas sobre anomalías
- [ ] Auditoria regular de accesos
- [ ] Escaneo de vulnerabilidades periodico

### Compliance (si aplica)

- [ ] RGPD: Consentimiento, derecho al olvido
- [ ] PCI-DSS: Datos de pago
- [ ] HIPAA: Datos de salud
- [ ] SOC2: Controles de seguridad

---

## Recursos

- **OWASP Top 10:2025:** [owasp.org/Top10/2025/](https://owasp.org/Top10/2025/)
- **OWASP Cheat Sheets:** [cheatsheetseries.owasp.org](https://cheatsheetseries.owasp.org/)
- **CWE Top 25:** [cwe.mitre.org/top25](https://cwe.mitre.org/top25/)
- **NIST SP 800-63B-4:** [pages.nist.gov](https://pages.nist.gov/800-63-4/sp800-63b.html)
- **OWASP Password Storage Cheat Sheet:** [cheatsheetseries.owasp.org](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- **RFC 9449 DPoP:** [datatracker.ietf.org](https://datatracker.ietf.org/doc/html/rfc9449)
- **RFC 8725 JWT BCP:** [rfc-editor.org](https://www.rfc-editor.org/rfc/rfc8725)
- **OWASP Secure Headers:** [owasp.org](https://owasp.org/www-project-secure-headers/)
- **SLSA 1.2 / CycloneDX:** [slsa.dev](https://slsa.dev/spec/v1.2/), [cyclonedx.org](https://cyclonedx.org/specification/overview/)

---

**Ultima actualización:** 2026-06
**Versión:** 1.2.0
**Autor:** The Bearded Bear
