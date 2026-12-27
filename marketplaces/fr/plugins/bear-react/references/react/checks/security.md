# Audit de sécurité

Réaliser un audit de sécurité complet de l'application React.

## Ce que fait cette commande

1. **Analyse de sécurité**
   - Rechercher les vulnérabilités XSS
   - Vérifier la validation des saisies
   - Auditer les dépendances
   - Vérifier l'implémentation de l'authentification
   - Vérifier la gestion des secrets
   - Vérifier les en-têtes CSP

2. **Outils utilisés**
   - npm audit
   - Snyk
   - Plugins de sécurité ESLint
   - OWASP ZAP (facultatif)

3. **Rapport généré**
   - Vulnérabilités de sécurité
   - Niveaux de sévérité (critique, élevé, moyen, faible)
   - Étapes de remédiation
   - État de conformité

## Comment utiliser

```bash
# Lancer l'audit de sécurité
npm run security:check

# Ou les vérifications individuelles
npm audit
npm run lint:security
```

## Mode Plan

> Le mode plan s'active automatiquement lorsque le périmètre couvre plusieurs modules ou demande une investigation transverse.

## Vérifications de sécurité

### 1. Prévention XSS

```typescript
// ❌ DANGEREUX - Ne jamais utiliser avec une saisie utilisateur
const UnsafeComponent = ({ html }: { html: string }) => {
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
};

// ✅ SÛR - Assainir d'abord
import DOMPurify from 'dompurify';

const SafeComponent = ({ html }: { html: string }) => {
  const sanitized = DOMPurify.sanitize(html);
  return <div dangerouslySetInnerHTML={{ __html: sanitized }} />;
};

// ✅ SÛR - React échappe par défaut
const SafeComponent = ({ text }: { text: string }) => {
  return <div>{text}</div>; // React échappe automatiquement
};
```

### 2. Validation des saisies

```typescript
// ❌ MAUVAIS - Aucune validation
const handleSubmit = (email: string) => {
  sendEmail(email); // Dangereux !
};

// ✅ BON - Validation avec Zod
import { z } from 'zod';

const emailSchema = z.email().max(255);

const handleSubmit = (email: string) => {
  const result = emailSchema.safeParse(email);
  if (!result.success) {
    throw new Error('Invalid email');
  }
  sendEmail(result.data);
};
```

### 3. Authentification

```typescript
// ❌ MAUVAIS - Jeton dans localStorage (vulnérable au XSS)
localStorage.setItem('token', jwt);

// ✅ BON - Cookie HttpOnly (côté serveur)
// Le serveur envoie : Set-Cookie: token=xxx; HttpOnly; Secure; SameSite=Strict

// ✅ ACCEPTABLE - Si un stockage côté client est nécessaire, chiffrer
import CryptoJS from 'crypto-js';

const encryptedToken = CryptoJS.AES.encrypt(token, secretKey).toString();
sessionStorage.setItem('auth', encryptedToken);
```

### 4. Routes protégées

```typescript
// ✅ BON - Protection des routes
export const ProtectedRoute: FC<{ children: ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};
```

### 5. Protection CSRF

```typescript
// ✅ BON - Jeton CSRF dans les requêtes
import axios from 'axios';

const apiClient = axios.create({
  baseURL: process.env.VITE_API_URL,
  withCredentials: true
});

apiClient.interceptors.request.use((config) => {
  const csrfToken = document
    .querySelector('meta[name="csrf-token"]')
    ?.getAttribute('content');

  if (csrfToken) {
    config.headers['X-CSRF-TOKEN'] = csrfToken;
  }

  return config;
});
```

## Sécurité des dépendances

### NPM Audit

```bash
# Vérifier les vulnérabilités
npm audit

# Correction automatique (attention aux changements cassants)
npm audit fix

# Vérifier sans corriger
npm audit --audit-level=moderate
```

### Snyk

```bash
# Installer Snyk
npm install -g snyk

# S'authentifier
snyk auth

# Rechercher les vulnérabilités
snyk test

# Surveiller le projet
snyk monitor
```

### Maintenir les dépendances à jour

```bash
# Vérifier les paquets obsolètes
npm outdated

# Mettre à jour sans risque
npm update

# Vérifier les mises à jour majeures
npx npm-check-updates
```

## En-têtes de sécurité

### Content Security Policy

```typescript
// vite.config.ts
export default defineConfig({
  server: {
    headers: {
      'Content-Security-Policy': [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: https:",
        "font-src 'self'",
        "connect-src 'self' https://api.example.com",
        "frame-ancestors 'none'",
      ].join('; '),
    },
  },
});
```

### En-têtes de sécurité (Nginx)

```nginx
# nginx.conf
# X-XSS-Protection est obsolète — s'appuyer sur CSP Level 3
add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; upgrade-insecure-requests;" always;
add_header X-Frame-Options "DENY" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Cross-Origin-Opener-Policy "same-origin" always;
add_header Cross-Origin-Embedder-Policy "require-corp" always;
add_header Cross-Origin-Resource-Policy "same-origin" always;
```

## Gestion des secrets

### Variables d'environnement

```bash
# ❌ MAUVAIS - Secrets dans le code
const API_KEY = '<YOUR_API_KEY>';

# ✅ BON - Variables d'environnement
const API_KEY = import.meta.env.VITE_API_KEY;
```

### Gestion des fichiers .env

```bash
# .gitignore
.env
.env.local
.env.*.local

# .env.example (à commiter)
VITE_API_BASE_URL=http://localhost:8000
VITE_API_KEY=your-api-key-here

# .env (NE PAS commiter)
VITE_API_BASE_URL=https://api.production.com
VITE_API_KEY=your-public-client-key
```

## Vulnérabilités courantes

### 1. Redirections ouvertes

```typescript
// ❌ VULNÉRABLE
const handleRedirect = () => {
  const url = new URLSearchParams(window.location.search).get('redirect');
  window.location.href = url; // Dangereux !
};

// ✅ SÛR - Valider l'URL de redirection
const ALLOWED_DOMAINS = ['example.com', 'app.example.com'];

const handleRedirect = () => {
  const url = new URLSearchParams(window.location.search).get('redirect');

  try {
    const parsed = new URL(url);
    if (!ALLOWED_DOMAINS.includes(parsed.hostname)) {
      throw new Error('Invalid redirect domain');
    }
    window.location.href = url;
  } catch {
    window.location.href = '/';
  }
};
```

### 2. Référence directe non sécurisée à un objet

```typescript
// ❌ VULNÉRABLE
const UserProfile = () => {
  const { userId } = useParams();
  const { data } = useQuery(['user', userId], () =>
    fetch(`/api/users/${userId}`).then(r => r.json())
  );
  // Aucun contrôle d'autorisation !
};

// ✅ SÛR - Autorisation côté serveur
// Le serveur doit vérifier : « L'utilisateur authentifié a-t-il accès à cette ressource ? »
```

### 3. Injection SQL (backend)

```typescript
// Frontend : côté backend, toujours utiliser des requêtes paramétrées
// ✅ BON - Validation Zod avant envoi
const userSchema = z.object({
  email: z.email(),
  name: z.string().max(100).regex(/^[a-zA-Z\s]+$/),
});
```

## Règles ESLint de sécurité

```javascript
// eslint.config.mjs
import { defineConfig } from 'eslint/config';
import security from 'eslint-plugin-security';

export default defineConfig(security.configs.recommended, {
  rules: {
    'security/detect-object-injection': 'warn',
    'security/detect-non-literal-regexp': 'warn',
    'security/detect-unsafe-regex': 'error',
    'security/detect-buffer-noassert': 'error',
    'security/detect-child-process': 'error',
    'security/detect-disable-mustache-escape': 'error',
    'security/detect-eval-with-expression': 'error',
    'security/detect-no-csrf-before-method-override': 'error',
    'security/detect-non-literal-fs-filename': 'error',
    'security/detect-non-literal-require': 'error',
    'security/detect-possible-timing-attacks': 'error',
    'security/detect-pseudoRandomBytes': 'error'
  }
});
```

## Checklist de sécurité

- [ ] Protection XSS en place (DOMPurify pour le HTML)
- [ ] Validation des saisies sur tous les formulaires (Zod/Yup)
- [ ] Authentification correctement implémentée
- [ ] Routes protégées configurées
- [ ] Jetons CSRF utilisés
- [ ] Secrets dans des variables d'environnement
- [ ] Dépendances auditées (npm audit/Snyk)
- [ ] En-têtes de sécurité configurés
- [ ] HTTPS imposé
- [ ] En-têtes CSP définis
- [ ] Aucun secret en dur
- [ ] Les liens externes utilisent `rel="noopener noreferrer"`
- [ ] Les téléversements de fichiers sont validés
- [ ] Limitation de débit en place
- [ ] Les journaux n'exposent aucune donnée sensible

## Tests de sécurité

### Tests automatisés

```typescript
// security.test.ts
describe('Security', () => {
  it('should sanitize HTML input', () => {
    const malicious = '<script>alert("xss")</script>';
    const sanitized = DOMPurify.sanitize(malicious);
    expect(sanitized).not.toContain('<script>');
  });

  it('should validate email format', () => {
    const result = emailSchema.safeParse('invalid-email');
    expect(result.success).toBe(false);
  });

  it('should protect routes', () => {
    render(<ProtectedRoute><AdminPage /></ProtectedRoute>);
    expect(screen.queryByText('Admin')).not.toBeInTheDocument();
  });
});
```

### Tests manuels

1. Tester des vecteurs XSS dans toutes les saisies
2. Tenter d'accéder à des routes non autorisées
3. Tester avec des jetons expirés ou invalides
4. Rechercher des données sensibles dans la console et l'onglet réseau
5. Vérifier la redirection HTTPS
6. Tester la protection CSRF

## Outils

- **npm audit** : scanner de vulnérabilités intégré
- **Snyk** : surveillance continue de la sécurité
- **OWASP ZAP** : scanner de sécurité d'applications web
- **DOMPurify** : assainissement du HTML
- **helmet** : en-têtes de sécurité (serveur)
- **eslint-plugin-security** : linting de sécurité

## Ressources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Bonnes pratiques de sécurité React](https://react.dev/learn/escape-hatches#security-pitfalls)
- [MDN Web Security](https://developer.mozilla.org/en-US/docs/Web/Security)
- [Snyk Advisor](https://snyk.io/advisor/)
