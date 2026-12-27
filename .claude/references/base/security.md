# Sécurité

## Vue d'ensemble

La sécurité est une **priorité absolue**. Ce document présente les principes généraux de sécurité applicables a tout projet.

> **Note:** Consultez les règles spécifiques a votre technologie pour les implementations concretes.

**Références:**
- **OWASP Top 10:2025** (publie novembre 2025)
- CWE Top 25
- SLSA 1.2

---

## Table des matières

1. [OWASP Top 10:2025](#owasp-top-102025)
2. [Validation des entrees](#validation-des-entrees)
3. [Authentification](#authentification)
4. [Autorisation](#autorisation)
5. [Données sensibles](#données-sensibles)
6. [Headers de sécurité](#headers-de-sécurité)
7. [Supply Chain](#supply-chain)
8. [Logging et monitoring](#logging-et-monitoring)
9. [Sécurité MCP & Plugins](#sécurité-mcp--plugins)
10. [Checklist](#checklist)

---

## OWASP Top 10:2025

> **Source:** [OWASP Top 10:2025](https://owasp.org/Top10/2025/) — publie novembre 2025.
> Changements majeurs vs 2021 : SSRF consolidé dans A01, Security Misconfiguration remonte en A02, Software Supply Chain Failures nouveau en A03 (absorbe l'ancien « Vulnerable and Outdated Components »), Software or Data Integrity Failures en A08, Mishandling of Exceptional Conditions nouveau en A10.

> **Listes connexes :** OWASP Top 10 for Agentic Applications 2026 (publié le 2025-12-09) et OWASP Top 10 for LLM Applications 2026 ([genai.owasp.org](https://genai.owasp.org/home/resources/owasp-genai-llm-top-10-2026/), v1.0, 2026-08-03) pour le code d'agents IA/LLM ; OWASP API Security Top 10:2023 pour les API ([api-security.owasp.org](https://api-security.owasp.org/)) ; OWASP ASVS 5.0.0 pour les exigences de vérification. **OWASP Agentic Skills Top 10 (AST10)** : projet OWASP Incubator (version 1.0-2026, https://owasp.org/www-project-agentic-skills-top-10/) qui recense les 10 risques majeurs des *skills* d'agents IA (couche d'exécution derrière MCP), mappés sur le modèle MAESTRO de la CSA — à consulter avant d'installer un skill tiers.

### A01. Broken Access Control (inclut SSRF consolide)

```
RISQUE
- Accès a des ressources sans vérification
- URLs prédictibles (/admin, /user/123/edit)
- Manipulation d'IDs dans les URLs
- SSRF : URLs fournies par l'utilisateur non validées, accès a des ressources internes

PROTECTION
- Vérifier les permissions a CHAQUE requête
- Utiliser des identifiants non prédictibles (UUID)
- Deny by default
- SSRF : Whitelist des destinations autorisées, validation stricte des URLs
- Pas d'accès réseau interne depuis les inputs utilisateur
```

### A02. Security Misconfiguration

```
RISQUE
- Configs par défaut non modifiées
- Fonctionnalités inutiles activées
- Messages d'erreur verbeux
- Permissions trop larges

PROTECTION
- Hardening des configurations
- Désactiver le non nécessaire
- Messages d'erreur génériques en prod
- Principe du moindre privilege
```

### A03. Software Supply Chain Failures (nouveau 2025)

```
RISQUE
- Dépendances avec vulnérabilités connues
- Composants sans provenance verifiable
- CI/CD non sécurisé
- Artefacts non signes

PROTECTION
- SLSA 1.2 Build L1-L3 (provenance, signée par une plateforme hébergée, builds isolés)
- SBOM automatique (SPDX 3 ou CycloneDX 1.7) a chaque build
- Sigstore keyless signing (cosign) pour artefacts et images
- Dependabot / Renovate avec scan CVE (Trivy, Grype)
- Version pinée sur toutes les dépendances (pas de "latest")
- Composants vulnérables ou obsolètes (ex-A06:2021) : inventaire, mises à jour régulières, `npm audit --omit=dev --audit-level=moderate`
```

### A04. Cryptographic Failures

```
RISQUE
- Données sensibles en clair
- Algorithmes obsoletes (MD5, SHA1, bcrypt en nouveau code)
- Clés dans le code source
- JWT sans algorithme fixé côté vérifieur (`alg` lu dans le token) ou HS256 avec secret faible

PROTECTION
- Chiffrer les données sensibles au repos
- Utiliser TLS 1.3 en transit
- Hachage mots de passe : Argon2id (minimum OWASP 19 MiB RAM, t=2, p=1; recommandation interne 128 MiB RAM, t≥3, p=1) — JAMAIS MD5/SHA1 ; bcrypt uniquement en repli legacy si Argon2id/scrypt sont indisponibles (work factor OWASP ≥ 10 ; ≥ 12 ici)
- JWT : EdDSA (Ed25519) prioritaire > ES256 > RS256
- Secrets dans un vault (pas dans le code)
```

### A05. Injection

```
RISQUE
- SQL Injection
- Command Injection
- LDAP Injection

PROTECTION
- Requêtes paramétrées (prepared statements)
- Validation et sanitization des entrees
- Principe du moindre privilege (DB)
- Escape des outputs
```

### A06. Insecure Design

```
RISQUE
- Pas de threat modeling
- Fonctionnalités sensibles non protegees
- Rate limiting absent

PROTECTION
- Threat modeling des la conception
- Security by design
- Defense in depth
- Rate limiting
```

### A07. Authentication Failures

```
RISQUE
- Mots de passe faibles autorises
- Pas de MFA
- Sessions qui n'expirent pas
- Credential stuffing possible

PROTECTION
- Politique de mots de passe forts (min 15 caractères en facteur unique, 8 avec MFA, sans règles de composition — NIST SP 800-63B-4)
- MFA pour accès sensibles
- Expiration des sessions
- Rate limiting sur login
- Détection de brute force
```

### A08. Software or Data Integrity Failures

```
RISQUE
- Dépendances non vérifiées
- CI/CD non sécurisé
- Updates non signes

PROTECTION
- Vérification des signatures
- CI/CD sécurisé
- Integrity checks (checksums)
```

### A09. Security Logging and Alerting Failures

```
RISQUE
- Pas de logs des événements sécurité
- Logs non proteges
- Pas d'alerting

PROTECTION
- Logger les événements de sécurité
- Protéger les logs (accès restreint)
- Alerting sur anomalies
- Retention appropriée
```

### A10. Mishandling of Exceptional Conditions (nouveau 2025)

```
RISQUE
- Stack traces exposées en production
- Exceptions non gérées qui leakent des données internes
- Comportement undefined sur inputs mal formes

PROTECTION
- Logger les erreurs, ne jamais exposer la stack trace en prod
- Gestionnaires d'exceptions globaux (error boundaries)
- Messages d'erreur génériques cote client
- Fail fast avec des erreurs métier claires
```

---

## Validation des entrees

### Règle d'or

> **Ne jamais faire confiance aux données utilisateur.**
> Valider cote serveur, TOUJOURS.

### Types de validation

| Type | Description | Exemple |
|------|-------------|---------|
| **Whitelist** | Accepter uniquement ce qui est attendu | `status in ["pending", "done"]` |
| **Type checking** | Vérifier le type | `typeof id === "number"` |
| **Format** | Vérifier le format | `email.matches(EMAIL_REGEX)` |
| **Range** | Vérifier les bornes | `1 <= page <= 100` |
| **Length** | Vérifier la longueur | `name.length <= 255` |

### Exemples

```
// MAUVAIS - Pas de validation
function getUser(id):
  return db.query("SELECT * FROM users WHERE id = " + id)

// BON - Validation + requête paramétrée
function getUser(id):
  if not isValidUUID(id):
    throw InvalidInput("Invalid user ID")

  return db.query(
    "SELECT * FROM users WHERE id = ?",
    [id]
  )
```

### Sanitization vs Validation

```
Validation: Rejeter les données invalides
  -> "abc" comme ID numérique -> ERREUR

Sanitization: Nettoyer les données
  -> "<script>" dans un nom -> "script"

Préférer VALIDATION (rejeter) a SANITIZATION (transformer)
```

---

## Authentification

### Mots de passe

```
Règles NIST SP 800-63B-4 (2025) + OWASP Authentication Cheat Sheet:
- Minimum 15 caractères si mot de passe seul facteur (NIST SP 800-63B-4 SHALL) ; 8 s'il n'est utilise qu'au sein d'un MFA ; accepter au moins 64 caractères (SHOULD)
- PAS de règles de complexité obligatoires — NIST 800-63B-4 les interdit (SHALL NOT ; elles produisent 'P@ssw0rd!' plutôt que des phrases fortes)
- Autoriser tous les caractères imprimables (ASCII + Unicode), encourager les passphrases
- Pas de rotation periodique sauf compromission suspectee (NIST SHALL NOT)
- Comparer le mot de passe a une blocklist de mots de passe courants/compromis (NIST SHALL ; ex. Have I Been Pwned k-anonymity)
- Hash avec Argon2id (minimum OWASP 19 MiB RAM, t=2, p=1; recommandation interne 128 MiB RAM, t≥3, p=1 ; t=4 en haute sécurité = choix interne)
- Salt unique par utilisateur (gere par Argon2id)

// BON
hash = argon2id.hash(password, memory=131072, iterations=3, parallelism=1)

// BRISES — jamais (collisions / preimage)
hash = md5(password)
hash = sha1(password + "static_salt")

// LEGACY — acceptable uniquement si Argon2id/scrypt indisponibles (bcrypt n'est PAS casse)
hash = bcrypt.hash(password, costFactor=12)  // work factor OWASP >= 10 ; interne >= 12 ; entrée max 72 octets
```

Sources : [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html), [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)

### Sessions

```
Règles:
- Token aléatoire cryptographiquement sur
- Stockage cote serveur (pas dans cookies)
- Expiration: 15-30 min d'inactivité
- Renouvellement après login
- Invalidation après logout

Session config:
  cookie:
    httpOnly: true     # Pas accessible en JS
    secure: true       # HTTPS uniquement
    sameSite: strict   # Protection CSRF
```

### JWT (si utilise)

```
Règles OWASP 2026:
- Algorithme : EdDSA (Ed25519) prioritaire > ES256 > RS256
- JAMAIS HS256 avec secret faible
- Expiration courte (15 min)
- Refresh token long (7 jours) stocke sécurisé
- DPoP (RFC 9449) pour tokens sensibles
- Vérifier signature et claims
- Ne pas stocker de données sensibles dans le payload

// MAUVAIS (secret faible, HS256 partage)
jwt.sign(payload, "secret123", { algorithm: "HS256" })

// ACCEPTABLE si l'IdP l'impose (Entra ID, Google, Auth0) — non deprecie, mais préférer EdDSA/ES256
jwt.sign(payload, privateKey, { algorithm: "RS256" })

// BON (jose; jsonwebtoken ne gère pas EdDSA/Ed25519)
// "Ed25519" : identifiant JOSE (RFC 9864, qui déprécie "EdDSA")
await new SignJWT(payload)
  .setProtectedHeader({ alg: "Ed25519" })
  .setExpirationTime("15m")
  .sign(ed25519PrivateKey)
// Vérifieur : épingler la valeur réellement émise par l'émetteur (souvent encore "EdDSA")
await jwtVerify(token, publicKey, { algorithms: ["Ed25519"] })
```

Sources : [RFC 8725 JWT BCP](https://www.rfc-editor.org/rfc/rfc8725), [RFC 9449 DPoP](https://datatracker.ietf.org/doc/html/rfc9449)

### Multi-Factor Authentication (MFA)

```
Quand activer MFA:
- Accès admin
- Operations sensibles (paiement, suppression)
- Changement de mot de passe
- Connexion depuis nouvel appareil

Méthodes (ordre de sécurité):
- Hardware keys (FIDO2/WebAuthn) — le plus sur
- TOTP (Google Authenticator, Authy)
- SMS/PSTN : authentificateur « restricted » (NIST SP 800-63B-4), proposer une alternative

Passkeys synchronisables : résistantes au phishing, mais limitées à AAL2 (interdites en AAL3)
```

---

## Autorisation

### Principe du moindre privilege

```
Règle: Accorder uniquement les permissions NÉCESSAIRES.

MAUVAIS
user.role = "admin"  # Accès a tout

BON
user.permissions = ["read:users", "write:orders"]
```

### RBAC (Role-Based Access Control)

```
Roles:
- admin: Toutes permissions
- manager: Gestion utilisateurs, lecture rapports
- user: Accès a ses propres données

Vérification:
function deleteUser(userId, currentUser):
  if not currentUser.hasPermission("delete:users"):
    throw Forbidden("Permission denied")

  // ... delete logic
```

### Row-Level Security

```
Règle: Vérifier que l'utilisateur a accès a LA ressource spécifique.

// MAUVAIS - Verifie seulement l'authentification
function getOrder(orderId):
  return db.find("orders", orderId)

// BON - Verifie l'appartenance
function getOrder(orderId, currentUser):
  order = db.find("orders", orderId)

  if order.userId != currentUser.id:
    throw Forbidden("Not your order")

  return order
```

---

## Données sensibles

### Classification

| Catégorie | Exemples | Protection |
|-----------|----------|------------|
| **Public** | Nom produit | Aucune |
| **Interne** | Emails | Accès restreint |
| **Confidentiel** | Données client | Chiffrement |
| **Secret** | Mots de passe, clés | Vault, hash Argon2id |

### Stockage

```
Mots de passe:
  -> Hash avec Argon2id (minimum OWASP 19 MiB RAM, t=2, p=1; recommandation interne 128 MiB RAM, t≥3, p=1)
  -> JAMAIS en clair
  -> JAMAIS MD5/SHA1 ; bcrypt uniquement en repli legacy si Argon2id/scrypt sont indisponibles (work factor OWASP ≥ 10 ; ≥ 12 ici)

Données personnelles (RGPD):
  -> Chiffrement au repos (AES-256-GCM)
  -> Pseudonymisation si possible
  -> Retention limitée

Secrets (API keys, etc.):
  -> Variables d'environnement
  -> Vault (HashiCorp, AWS Secrets Manager)
  -> JAMAIS dans le code source
```

### Transmission

```
Règles:
- HTTPS obligatoire (TLS 1.3)
- Certificats valides
- HSTS active
- Pas de données sensibles dans URLs

// MAUVAIS
GET /api/users?password=secret123

// BON
POST /api/auth
Body: { "password": "..." }
```

---

## Headers de sécurité

### Headers obligatoires 2026

```http
# Protection XSS + CSP Level 3
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'
X-Content-Type-Options: nosniff

# Protection clickjacking
X-Frame-Options: DENY

# HTTPS
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload

# Referrer
Referrer-Policy: strict-origin-when-cross-origin

# Permissions granulaires
Permissions-Policy: geolocation=(), camera=(), microphone=()

# Cross-Origin Isolation (2026 — obligatoires)
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
Cross-Origin-Resource-Policy: same-origin
```

Sources : [OWASP Secure Headers Project](https://owasp.org/www-project-secure-headers/), [MDN HTTP headers](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers)

### Content-Security-Policy (CSP) Level 3

```http
# Restrictif (recommande)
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

### Cross-Origin Headers (nouveaux en 2026)

| Header | Valeur recommandée | Protection |
|--------|-------------------|------------|
| **COOP** | `same-origin` | Isole le contexte de navigation (Spectre) |
| **COEP** | `require-corp` | Active Cross-Origin Isolation |
| **CORP** | `same-origin` | Protege les ressources contre les inclusions cross-origin |
| **Permissions-Policy** | Granulaire par feature | Controle l'accès aux APIs du navigateur |

---

## Supply Chain

> **Référence :** [SLSA 1.2](https://slsa.dev/spec/v1.2/), [CycloneDX](https://cyclonedx.org/specification/overview/)

### SLSA 1.2 (Supply-chain Levels for Software Artifacts)

| Niveau | Exigences | Impact |
|--------|-----------|--------|
| **Niveau 1** | Provenance documentée du build | Traçabilité basique |
| **Niveau 2** | Plateforme de build hébergée, provenance signée | Résistance aux altérations après le build |
| **Niveau 3** | Builds isolés, clés de signature inaccessibles aux étapes de build | Résistance aux altérations pendant le build |

**Source Track (SLSA 1.2, statut Approved) :** la 1.2 ajoute au Build Track un Source Track (https://slsa.dev/spec/v1.2/source-requirements) avec 4 niveaux : L1 versionné, L2 historique et provenance, L3 contrôles techniques continus, L4 revue à deux personnes ; il s'accompagne de Source Vérification Summary Attestations.

### SBOM (Software Bill of Materials)

```
Générer automatiquement a chaque build :
- Format SPDX 3 ou CycloneDX 1.7
- Liste toutes les dépendances directes et transitives
- Inclure les versions, licences, CVE connus
- Publier dans le registre artefact

Outils : syft, cdxgen, trivy --format cyclonedx
```

### Sigstore / cosign

```
Signer les artefacts et images Docker :
Signer par digest, jamais par tag :
cosign sign --key cosign.key ghcr.io/org/image@sha256:<digest>
cosign verify --key cosign.pub ghcr.io/org/image@sha256:<digest>

Keyless (recommandé en CI/CD ; GitHub Actions : permission id-token: write) :
cosign sign --yes ghcr.io/org/image@sha256:<digest>
cosign verify ghcr.io/org/image@sha256:<digest> \
  --certificate-identity=https://github.com/org/repo/.github/workflows/release.yml@refs/heads/main \
  --certificate-oidc-issuer=https://token.actions.githubusercontent.com
```

### Checklist Supply Chain

- [ ] SBOM genere automatiquement (SPDX 3 ou CycloneDX 1.7)
- [ ] Artefacts signes avec Sigstore/cosign
- [ ] Provenance SLSA 1+ documentée
- [ ] Dépendances avec versions pinnes (hash ou version exacte)
- [ ] Scan CVE automatise (Trivy, Grype) sur chaque build
- [ ] Dependabot / Renovate configure
- [ ] Revue des dépendances avant merge

---

## Logging et monitoring

### Événements a logger

```
A LOGGER:
- Tentatives de connexion (succes/echec)
- Changements de permissions
- Accès a données sensibles
- Erreurs d'autorisation
- Modifications de configuration
- Exports de données

A NE PAS LOGGER:
- Mots de passe
- Tokens
- Données personnelles completes
- Numéros de carte bancaire
- Stack traces completes en prod
```

### Format de log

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

### Alerting

```
Alertes critiques:
- 5+ échecs de login sur même compte
- Accès admin depuis nouvelle IP
- Modification de permissions
- Erreurs 500 en série
- Volume anormal de requêtes
```

---

## Sécurité MCP & Plugins

### Risques des serveurs MCP tiers

> **Alerte:** Snyk (février 2026) a analysé 3 984 skills d'agents sur ClawHub et confirmé [76 payloads malveillants](https://snyk.io/blog/toxicskills-malicious-ai-agent-skills-clawhub/). Les skills, plugins et serveurs MCP tiers non vérifiés représentent un risque significatif.

```
RISQUES:
- Injection de commandes via les parametres MCP
- Exfiltration de données (fichiers, secrets, contexte)
- Execution de code arbitraire sur la machine hôte
- Escalade de privileges via les outils exposes

PROTECTION:
- Préférer écrire ses propres serveurs MCP
- Auditer le code source avant d'installer un serveur tiers
- Limiter les permissions (tools allowlist)
- Utiliser le hook PreToolUse pour bloquer les patterns dangereux
```

### Checklist de vetting MCP/Plugin

Avant d'installer un serveur MCP tiers:

- [ ] Code source disponible et auditable
- [ ] Auteur/organisation vérifiée
- [ ] Pas d'accès réseau non justifie
- [ ] Pas de lecture de fichiers sensibles (.env, secrets)
- [ ] Permissions minimales (principle of least privilege)
- [ ] Version pinée (pas de `latest`)
- [ ] Changelog et historique de sécurité

### Hook PreToolUse pour la sécurité

Utiliser les hooks Claude Code pour bloquer les patterns dangereux:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "INPUT=$(jq -r '.tool_input.command // empty'); if printf '%s' \"$INPUT\" | grep -qE '(curl|wget).*\\.(sh|py|rb)'; then printf 'BLOCKED: suspicious download\\n' >&2; exit 2; fi; exit 0"
          }
        ]
      }
    ]
  }
}
```

> **Anti-pattern à éviter :** `echo '$TOOL_INPUT' | jq ...` — `$TOOL_INPUT` n'est PAS une variable d'environnement shell. Claude Code passe le payload du hook sur **stdin** en JSON. Lire avec `jq` depuis stdin (sans argument de fichier). Voir `Dev/i18n/base/Common/hooks/templates/examples/` pour des exemples corrects.

### Vulnérabilités connues (CVE)

> Cette liste ne couvre que Claude Code. Pour les CVE de frameworks (ex. React2Shell, CVE-2025-55182), voir `skills/security-react`.

| CVE | Sévérité | Version corrigée | Impact |
|-----|----------|-----------------|--------|
| CVE-2025-59536 | 8.7/10 CVSS | v1.0.111 | Execution de commandes avant le dialogue de confiance au démarrage (GHSA-4fgq-fpq9-mr3g) |
| CVE-2026-21852 | 5.3/10 CVSS | v2.0.65 | Fuite de données via la configuration d'environnement du dépôt lue avant confirmation de confiance (GHSA-jh7p-qr78-84p7) |
| N/A | High | v2.1.101 | Command injection via POSIX `which` fallback |
| CVE-2026-40068 | High | v2.1.84 | Contournement du dialogue de confiance via usurpation de git worktree (GHSA-q5hj-mxqh-vv77) |
| CVE-2026-46406 | Medium | v2.1.128 | Fichier temporaire non sécurisé de `/copy` : divulgation de réponses et écriture de fichier via symlink (GHSA-4vp2-6q8c-pvq2) |
| CVE-2026-103435 | High | v2.1.129 | Écriture arbitraire de fichier via suivi de symlink, TOCTOU (GHSA-5j29-h97v-84ch) |
| CVE-2026-55607 | High | v2.1.163 | Evasion du sandbox via confusion de chemin git worktree (GHSA-7835-87q9-rgvv) |
| CVE-2026-54316 | Medium | v2.1.163 | Exfiltration de données hors bande via un domaine HuggingFace pré-approuvé dans WebFetch (GHSA-fg94-h982-f3mm) |
| CVE-2026-86063 | High | v2.1.179 | Contournement du pin SHA des plugins → installation de code attaquant (GHSA-pq7j-f95f-qfcv) |
| CVE-2026-88968 | High | v2.1.251 | TOCTOU de l'outil Edit (GHSA-5xjx-9qx6-jcrv) |
| CVE-2026-103012 | Low | v2.1.260 | Managed settings non appliques avec une cle API stockée (GHSA-gfvf-j8jh-jxxw) |

> **Recommandation:** Toujours utiliser Claude Code v2.1.352+ (plancher sécurité, voir `.claude/COMPATIBILITY.md`) lorsque des serveurs MCP ou plugins sont utilises avec des hooks.

### CLAUDE.md vs Hooks

| Mécanisme | Force | Usage |
|-----------|-------|-------|
| **CLAUDE.md** | Suggestion | Guidelines, conventions |
| **Rules** | Suggestion forte | Règles détaillées |
| **Hooks** | Enforcement | Blocage effectif, validation automatique |

> **Règle:** CLAUDE.md = suggestions. Hooks = requirements.
> Pour les contraintes de sécurité critiques, utiliser des hooks, pas des instructions textuelles.

---

## Checklist

### Développement

- [ ] Validation des entrees cote serveur
- [ ] Requêtes paramétrées (pas de concatenation SQL)
- [ ] Escape des outputs (prevention XSS)
- [ ] Mots de passe hashes avec **Argon2id** (minimum OWASP 19 MiB, t=2, p=1; recommandation interne 128 MiB, t≥3, p=1)
- [ ] Sessions sécurisées (httpOnly, secure, sameSite)
- [ ] Vérification des permissions a chaque requête
- [ ] Secrets dans variables d'environnement ou Vault
- [ ] Dépendances auditées (scan CVE)
- [ ] JWT avec EdDSA ou ES256 (jamais HS256)
- [ ] DPoP (RFC 9449) pour tokens sensibles

### Configuration

- [ ] HTTPS active (TLS 1.3)
- [ ] Headers de sécurité 2026 (CSP L3, HSTS, COOP, COEP, CORP, Permissions-Policy)
- [ ] Messages d'erreur génériques en prod
- [ ] Debug mode desactive en prod
- [ ] Rate limiting active
- [ ] CORS configure strictement

### Supply Chain

- [ ] SBOM genere (SPDX 3 ou CycloneDX 1.7)
- [ ] Artefacts signes (Sigstore/cosign)
- [ ] Provenance SLSA 1+ documentée
- [ ] Dépendances pinnes sur version exacte

### Monitoring

- [ ] Logging des événements de sécurité
- [ ] Alerting sur anomalies
- [ ] Audit régulier des accès
- [ ] Scan de vulnérabilités periodique

### Compliance (si applicable)

- [ ] RGPD: Consentement, droit a l'oubli
- [ ] PCI-DSS: Données de paiement
- [ ] HIPAA: Données de santé
- [ ] SOC2: Contrôles de sécurité

---

## Ressources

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

**Date de dernière mise a jour:** 2026-06
**Version:** 1.3.0
**Auteur:** The Bearded Bear
