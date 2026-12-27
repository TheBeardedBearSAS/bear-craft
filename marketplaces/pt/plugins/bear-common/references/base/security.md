# Segurança

## Visão Geral

A segurança e uma **prioridade absoluta**. Este documento apresenta os princípios gerais de segurança aplicáveis a qualquer projeto.

> **Nota:** Consulte as regras especificas da sua tecnologia para as implementações concretas.

**Referencias:**
- **OWASP Top 10:2025** (publicado novembro 2025)
- CWE Top 25
- SLSA 1.2

---

## Sumario

1. [OWASP Top 10:2025](#owasp-top-102025)
2. [Validação de entradas](#validação-de-entradas)
3. [Autenticação](#autenticação)
4. [Autorização](#autorização)
5. [Dados sensíveis](#dados-sensíveis)
6. [Headers de segurança](#headers-de-segurança)
7. [Supply Chain](#supply-chain)
8. [Logging e monitoring](#logging-e-monitoring)
9. [Segurança MCP & Plugins](#segurança-mcp--plugins)
10. [Checklist](#checklist)

---

## OWASP Top 10:2025

> **Fonte:** [OWASP Top 10:2025](https://owasp.org/Top10/2025/) — publicado novembro 2025.
> Principais mudanças vs 2021: SSRF consolidado em A01, Security Misconfiguration sobe para A02, Software Supply Chain Failures novo em A03 (absorve o antigo "Vulnerable and Outdated Components"), Software or Data Integrity Failures em A08, Mishandling of Exceptional Conditions novo em A10.

> **Listas relacionadas:** OWASP Top 10 for Agentic Applications 2026 (publicado em 2025-12-09) e OWASP Top 10 for LLM Applications 2026 ([genai.owasp.org](https://genai.owasp.org/home/resources/owasp-genai-llm-top-10-2026/)) para código de agentes IA/LLM; OWASP API Security Top 10:2023 para APIs ([api-security.owasp.org](https://api-security.owasp.org/)); OWASP ASVS 5.0.0 para requisitos de verificação.

### A01. Broken Access Control (inclui SSRF consolidado)

```
RISCO
- Acesso a recursos sem verificação
- URLs previsiveis (/admin, /user/123/edit)
- Manipulação de IDs nas URLs
- SSRF: URLs fornecidas pelo usuário nao validadas, acesso a recursos internos

PROTEÇÃO
- Verificar as permissões a CADA requisição
- Utilizar identificadores nao previsiveis (UUID)
- Deny by default
- SSRF: Whitelist de destinos autorizados, validação rigorosa das URLs
- Sem acesso a rede interna a partir dos inputs do usuário
```

### A02. Security Misconfiguration

```
RISCO
- Configurações padrão nao modificadas
- Funcionalidades desnecessárias ativadas
- Mensagens de erro detalhadas
- Permissões muito amplas

PROTEÇÃO
- Hardening das configurações
- Desativar o desnecessário
- Mensagens de erro genéricas em produção
- Principio do menor privilegio
```

### A03. Software Supply Chain Failures (novo em 2025)

```
RISCO
- Dependências com vulnerabilidades conhecidas
- Componentes sem procedência verificável
- CI/CD nao seguro
- Artefatos nao assinados

PROTEÇÃO
- SLSA 1.2 Build L1-L3 (procedência, assinada por uma plataforma hospedada, builds isolados)
- SBOM automático (SPDX 3 ou CycloneDX 1.7) em cada build
- Sigstore keyless signing (cosign) para artefatos e imagens
- Dependabot / Renovate com scan de CVE (Trivy, Grype)
- Versões fixadas em todas as dependências (sem "latest")
- Componentes desatualizados ou vulneráveis (antes A06:2021): inventario, atualizações regulares, `npm audit --omit=dev --audit-level=moderate`
```

### A04. Cryptographic Failures

```
RISCO
- Dados sensíveis em texto plano
- Algoritmos obsoletos (MD5, SHA1, bcrypt em novo código)
- Chaves no código fonte
- JWT sem algoritmo fixado no verificador (`alg` lido do token) ou HS256 com segredo fraco

PROTEÇÃO
- Criptografar dados sensíveis em repouso
- Utilizar TLS 1.3 em transito
- Hash de senhas: Argon2id (mínimo OWASP 19 MiB RAM, t=2, p=1; recomendação interna 128 MiB RAM, t≥3, p=1) — NUNCA MD5/SHA1 ; bcrypt apenas como alternativa legacy se Argon2id/scrypt nao estiverem disponíveis (work factor OWASP ≥ 10; ≥ 12 aqui)
- JWT: EdDSA (Ed25519) preferido > ES256 > RS256
- Segredos em um vault (nao no código)
```

### A05. Injection

```
RISCO
- SQL Injection
- Command Injection
- LDAP Injection

PROTEÇÃO
- Consultas parametrizadas (prepared statements)
- Validação e sanitização das entradas
- Principio do menor privilegio (DB)
- Escape das saídas
```

### A06. Insecure Design

```
RISCO
- Sem threat modeling
- Funcionalidades sensíveis nao protegidas
- Rate limiting ausente

PROTEÇÃO
- Threat modeling desde a concepção
- Security by design
- Defense in depth
- Rate limiting
```

### A07. Authentication Failures

```
RISCO
- Senhas fracas permitidas
- Sem MFA
- Sessões que nao expiram
- Credential stuffing possível

PROTEÇÃO
- Politica de senhas fortes (NIST 800-63B-4: ≥ 15 caracteres sozinha, ≥ 8 com MFA)
- MFA para acessos sensíveis
- Expiração de sessões
- Rate limiting no login
- Detecção de brute force
```

### A08. Software or Data Integrity Failures

```
RISCO
- Dependências nao verificadas
- CI/CD nao seguro
- Atualizações nao assinadas

PROTEÇÃO
- Verificação de assinaturas
- CI/CD seguro
- Verificações de integridade (checksums)
```

### A09. Security Logging and Alerting Failures

```
RISCO
- Sem logs de eventos de segurança
- Logs nao protegidos
- Sem alertas

PROTEÇÃO
- Registrar eventos de segurança em log
- Proteger os logs (acesso restrito)
- Alertas sobre anomalias
- Retenção apropriada
```

### A10. Mishandling of Exceptional Conditions (novo em 2025)

```
RISCO
- Stack traces expostos em produção
- Exceções nao tratadas que vazam dados internos
- Comportamento indefinido em inputs mal formados

PROTEÇÃO
- Registrar erros em log, nunca expor stack traces em produção
- Gestores de exceções globais (error boundaries)
- Mensagens de erro genéricas no lado do cliente
- Fail fast com erros de negocio claros
```

---

## Validação de entradas

### Regra de ouro

> **Nunca confiar nos dados do usuário.**
> Validar do lado do servidor, SEMPRE.

### Tipos de validação

| Tipo | Descrição | Exemplo |
|------|-----------|---------|
| **Whitelist** | Aceitar apenas o esperado | `status in ["pending", "done"]` |
| **Type checking** | Verificar o tipo | `typeof id === "number"` |
| **Format** | Verificar o formato | `email.matches(EMAIL_REGEX)` |
| **Range** | Verificar os limites | `1 <= page <= 100` |
| **Length** | Verificar o comprimento | `name.length <= 255` |

### Exemplos

```
// RUIM - Sem validação
function getUser(id):
  return db.query("SELECT * FROM users WHERE id = " + id)

// BOM - Validação + consulta parametrizada
function getUser(id):
  if not isValidUUID(id):
    throw InvalidInput("Invalid user ID")

  return db.query(
    "SELECT * FROM users WHERE id = ?",
    [id]
  )
```

### Sanitização vs Validação

```
Validação: Rejeitar dados inválidos
  -> "abc" como ID numerico -> ERRO

Sanitização: Limpar os dados
  -> "<script>" em um nome -> "script"

Preferir VALIDAÇÃO (rejeitar) a SANITIZAÇÃO (transformar)
```

---

## Autenticação

### Senhas

```
Regras OWASP 2026:
- Mínimo de 15 caracteres se a senha for o único fator (NIST SP 800-63B-4 SHALL), 8 se usada apenas dentro de um MFA; aceitar pelo menos 64 caracteres
- Sem regras de composição (NIST: SHALL NOT) — sem maiúsculas/dígitos/especiais obrigatórios
- Verificar contra uma blocklist de senhas comuns ou comprometidas (NIST SHALL)
- Hash com Argon2id (mínimo OWASP 19 MiB RAM, t=2, p=1; recomendação interna 128 MiB RAM, t≥3, p=1)
- NUNCA MD5/SHA1 ; bcrypt apenas como alternativa legacy se Argon2id/scrypt nao estiverem disponíveis (work factor OWASP ≥ 10; ≥ 12 aqui)
- Salt único por usuário (gerenciado pelo Argon2id)

// BOM
hash = argon2id.hash(password, memory=131072, iterations=3, parallelism=1)

// RUIM
hash = md5(password)
hash = sha1(password + "static_salt")
hash = bcrypt.hash(password, costFactor=12)  // Nao usar em novo código
```

Fontes: [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html), [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html)

### Sessões

```
Regras:
- Token aleatorio criptograficamente seguro
- Armazenamento do lado do servidor (nao em cookies)
- Expiração: 15-30 min de inatividade
- Renovação apos login
- Invalidação apos logout

Session config:
  cookie:
    httpOnly: true     # Nao acessível via JS
    secure: true       # Somente HTTPS
    sameSite: strict   # Proteção CSRF
```

### JWT (se utilizado)

```
Regras OWASP 2026:
- Algoritmo: EdDSA (Ed25519) preferido > ES256 > RS256
- NUNCA HS256 com segredo fraco
- Expiração curta (15 min)
- Refresh token longo (7 dias) armazenado de forma segura
- DPoP (RFC 9449) para tokens sensíveis
- Verificar assinatura e claims
- Nao armazenar dados sensíveis no payload

// RUIM
jwt.sign(payload, "secret123", { algorithm: "HS256" })

// BOM (jose; jsonwebtoken não suporta EdDSA/Ed25519)
// "Ed25519": identificador JOSE (RFC 9864, que torna "EdDSA" obsoleto)
await new SignJWT(payload)
  .setProtectedHeader({ alg: "Ed25519" })
  .setExpirationTime("15m")
  .sign(ed25519PrivateKey)
// Verificador: fixar o valor realmente emitido pelo emissor (muitas vezes ainda "EdDSA")
await jwtVerify(token, publicKey, { algorithms: ["Ed25519"] })
```

Fontes: [RFC 8725 JWT BCP](https://www.rfc-editor.org/rfc/rfc8725), [RFC 9449 DPoP](https://datatracker.ietf.org/doc/html/rfc9449)

### Multi-Factor Authentication (MFA)

```
Quando ativar MFA:
- Acesso admin
- Operações sensíveis (pagamento, exclusão)
- Mudança de senha
- Conexão a partir de novo dispositivo

Métodos (por nível de segurança):
- Hardware keys (FIDO2/WebAuthn) — o mais seguro
- TOTP (Google Authenticator, Authy)
- SMS/PSTN: autenticador «restricted» (NIST SP 800-63B-4), oferecer uma alternativa

Passkeys sincronizáveis: resistentes a phishing, mas limitadas a AAL2 (não permitidas em AAL3)
```

---

## Autorização

### Principio do menor privilegio

```
Regra: Conceder apenas as permissões NECESSÁRIAS.

RUIM
user.role = "admin"  # Acesso a tudo

BOM
user.permissions = ["read:users", "write:orders"]
```

### RBAC (Role-Based Access Control)

```
Papeis:
- admin: Todas as permissões
- manager: Gestão de usuários, leitura de relatórios
- user: Acesso aos seus próprios dados

Verificação:
function deleteUser(userId, currentUser):
  if not currentUser.hasPermission("delete:users"):
    throw Forbidden("Permission denied")

  // ... logica de exclusão
```

### Row-Level Security

```
Regra: Verificar que o usuário tem acesso AO recurso especifico.

// RUIM - Verifica apenas a autenticação
function getOrder(orderId):
  return db.find("orders", orderId)

// BOM - Verifica a propriedade
function getOrder(orderId, currentUser):
  order = db.find("orders", orderId)

  if order.userId != currentUser.id:
    throw Forbidden("Not your order")

  return order
```

---

## Dados sensíveis

### Classificação

| Categoria | Exemplos | Proteção |
|-----------|----------|----------|
| **Público** | Nome do produto | Nenhuma |
| **Interno** | Emails | Acesso restrito |
| **Confidencial** | Dados do cliente | Criptografia |
| **Secreto** | Senhas, chaves | Vault, hash Argon2id |

### Armazenamento

```
Senhas:
  -> Hash com Argon2id (mínimo OWASP 19 MiB RAM, t=2, p=1; recomendação interna 128 MiB RAM, t≥3, p=1)
  -> NUNCA em texto plano
  -> NUNCA MD5/SHA1 ; bcrypt apenas como alternativa legacy se Argon2id/scrypt nao estiverem disponíveis (work factor OWASP ≥ 10; ≥ 12 aqui)

Dados pessoais (LGPD):
  -> Criptografia em repouso (AES-256-GCM)
  -> Pseudonimizacao se possível
  -> Retenção limitada

Segredos (API keys, etc.):
  -> Variáveis de ambiente
  -> Vault (HashiCorp, AWS Secrets Manager)
  -> NUNCA no código fonte
```

### Transmissão

```
Regras:
- HTTPS obrigatório (TLS 1.3)
- Certificados validos
- HSTS ativado
- Sem dados sensíveis nas URLs

// RUIM
GET /api/users?password=secret123

// BOM
POST /api/auth
Body: { "password": "..." }
```

---

## Headers de segurança

### Headers obrigatórios 2026

```http
# Proteção XSS + CSP Level 3
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'
X-Content-Type-Options: nosniff

# Proteção clickjacking
X-Frame-Options: DENY

# HTTPS
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload

# Referrer
Referrer-Policy: strict-origin-when-cross-origin

# Permissões granulares
Permissions-Policy: geolocation=(), camera=(), microphone=()

# Cross-Origin Isolation (2026 — obrigatórios)
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
Cross-Origin-Resource-Policy: same-origin
```

Fontes: [OWASP Secure Headers Project](https://owasp.org/www-project-secure-headers/), [MDN HTTP headers](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers)

### Content-Security-Policy (CSP) Level 3

```http
# Restritivo (recomendado)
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

### Cross-Origin Headers (novos em 2026)

| Header | Valor recomendado | Proteção |
|--------|-------------------|----------|
| **COOP** | `same-origin` | Isola o contexto de navegação (Spectre) |
| **COEP** | `require-corp` | Ativa Cross-Origin Isolation |
| **CORP** | `same-origin` | Protege recursos contra inclusoes cross-origin |
| **Permissions-Policy** | Granular por feature | Controla o acesso as APIs do navegador |

---

## Supply Chain

> **Referencia:** [SLSA 1.2](https://slsa.dev/spec/v1.2/), [CycloneDX](https://cyclonedx.org/specification/overview/)

### SLSA 1.2 (Supply-chain Levels for Software Artifacts)

| Nível | Requisitos | Impacto |
|-------|------------|---------|
| **Nível 1** | Procedência do build documentada | Rastreabilidade básica |
| **Nível 2** | Plataforma de build hospedada, procedência assinada | Resistência a adulterações após o build |
| **Nível 3** | Builds isolados, chaves de assinatura inacessíveis às etapas de build | Resistência a adulterações durante o build |

### SBOM (Software Bill of Materials)

```
Gerar automaticamente em cada build:
- Formato SPDX 3 ou CycloneDX 1.7
- Listar todas as dependências diretas e transitivas
- Incluir versões, licenças, CVEs conhecidos
- Publicar no registro de artefatos

Ferramentas: syft, cdxgen, trivy --format cyclonedx
```

### Sigstore / cosign

```
Assinar artefatos e imagens Docker:
Assinar por digest, nunca por tag:
cosign sign --key cosign.key ghcr.io/org/image@sha256:<digest>
cosign verify --key cosign.pub ghcr.io/org/image@sha256:<digest>

Keyless (recomendado em CI/CD; GitHub Actions: permissão id-token: write):
cosign sign --yes ghcr.io/org/image@sha256:<digest>
cosign verify ghcr.io/org/image@sha256:<digest> \
  --certificate-identity=https://github.com/org/repo/.github/workflows/release.yml@refs/heads/main \
  --certificate-oidc-issuer=https://token.actions.githubusercontent.com
```

### Checklist Supply Chain

- [ ] SBOM gerado automaticamente (SPDX 3 ou CycloneDX 1.7)
- [ ] Artefatos assinados com Sigstore/cosign
- [ ] Procedência SLSA 1+ documentada
- [ ] Dependências com versões fixadas (hash ou versão exata)
- [ ] Scan CVE automatizado (Trivy, Grype) em cada build
- [ ] Dependabot / Renovate configurado
- [ ] Revisão de dependências antes do merge

---

## Logging e monitoring

### Eventos a registrar em log

```
REGISTRAR:
- Tentativas de conexão (sucesso/falha)
- Mudanças de permissões
- Acesso a dados sensíveis
- Erros de autorização
- Modificações de configuração
- Exportações de dados

NAO REGISTRAR:
- Senhas
- Tokens
- Dados pessoais completos
- Números de cartão de credito
- Stack traces completos em produção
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
Alertas críticos:
- 5+ falhas de login na mesma conta
- Acesso admin a partir de novo IP
- Modificação de permissões
- Erros 500 em serie
- Volume anormal de requisições
```

---

## Segurança MCP & Plugins

### Riscos de servidores MCP de terceiros

> **Alerta:** A Snyk (fevereiro de 2026) analisou 3.984 skills de agentes no ClawHub e confirmou [76 payloads maliciosos](https://snyk.io/blog/toxicskills-malicious-ai-agent-skills-clawhub/). Skills, plugins e servidores MCP de terceiros não verificados representam um risco significativo.

```
RISCOS:
- Injeção de comandos via parâmetros MCP
- Exfiltracao de dados (arquivos, segredos, contexto)
- Execução de código arbitrario na maquina host
- Escalada de privilégios via ferramentas expostas

PROTEÇÃO:
- Preferir escrever seus próprios servidores MCP
- Auditar o codigo-fonte antes de instalar um servidor de terceiros
- Limitar permissões (allowlist de ferramentas)
- Usar hook PreToolUse para bloquear padrões perigosos
```

### Checklist de verificação MCP/Plugin

Antes de instalar um servidor MCP de terceiros:

- [ ] Código-fonte disponível e auditável
- [ ] Autor/organizacao verificada
- [ ] Sem acesso de rede nao justificado
- [ ] Sem leitura de arquivos sensíveis (.env, segredos)
- [ ] Permissões mínimas (principio do menor privilegio)
- [ ] Versão fixada (nao `latest`)
- [ ] Changelog e histórico de segurança

### Hook PreToolUse para segurança

> **Boa prática:** Os hooks recebem o input da ferramenta como JSON no **stdin** — usar sempre `jq -r '.tool_input.<campo>'` (não `echo '$TOOL_INPUT'`) para ler valores de forma segura e evitar injeção shell.
> **Importante:** Usar `exit 2` (não `exit 1`) para bloquear efetivamente a chamada à ferramenta no Claude Code. `exit 1` apenas sinaliza um erro mas **não bloqueia** a execução.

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

| Mecanismo | Forca | Uso |
|-----------|-------|-----|
| **CLAUDE.md** | Sugestão | Diretrizes, convenções |
| **Rules** | Sugestão forte | Regras detalhadas |
| **Hooks** | Aplicação | Bloqueio efetivo, validação automática |

> **Regra:** CLAUDE.md = sugestões. Hooks = requisitos.
> Para restrições de segurança críticas, usar hooks, nao instruções textuais.

---

## Checklist

### Desenvolvimento

- [ ] Validação de entradas do lado do servidor
- [ ] Consultas parametrizadas (sem concatenação SQL)
- [ ] Escape das saídas (prevenção XSS)
- [ ] Senhas com hash usando **Argon2id** (mínimo OWASP 19 MiB, t=2, p=1; recomendação interna 128 MiB, t≥3, p=1)
- [ ] Sessões seguras (httpOnly, secure, sameSite)
- [ ] Verificação de permissões a cada requisição
- [ ] Segredos em variáveis de ambiente ou Vault
- [ ] Dependências auditadas (scan CVE)
- [ ] JWT com EdDSA ou ES256 (nunca HS256)
- [ ] DPoP (RFC 9449) para tokens sensíveis

### Configuração

- [ ] HTTPS ativado (TLS 1.3)
- [ ] Headers de segurança 2026 (CSP L3, HSTS, COOP, COEP, CORP, Permissions-Policy)
- [ ] Mensagens de erro genéricas em produção
- [ ] Modo debug desativado em produção
- [ ] Rate limiting ativado
- [ ] CORS configurado de forma restrita

### Supply Chain

- [ ] SBOM gerado (SPDX 3 ou CycloneDX 1.7)
- [ ] Artefatos assinados (Sigstore/cosign)
- [ ] Procedência SLSA 1+ documentada
- [ ] Dependências fixadas na versão exata

### Monitoring

- [ ] Logging de eventos de segurança
- [ ] Alertas sobre anomalias
- [ ] Auditoria regular de acessos
- [ ] Scan de vulnerabilidades periodico

### Conformidade (se aplicável)

- [ ] LGPD: Consentimento, direito ao esquecimento
- [ ] PCI-DSS: Dados de pagamento
- [ ] HIPAA: Dados de saúde
- [ ] SOC2: Controles de segurança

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

**Ultima atualização:** 2026-06
**Versão:** 1.2.0
**Autor:** The Bearded Bear
