# React-Sicherheit

## Grundlegende Sicherheitsprinzipien

### Mehrschichtige Verteidigung

Setzen Sie mehrere Sicherheitsebenen ein:
1. Auf Client- UND Serverseite validieren
2. Benutzerdaten escapen
3. Überall HTTPS verwenden
4. CSP (Content Security Policy) einrichten
5. Berechtigungen einschränken
6. Sicherheitsereignisse protokollieren

## Schutz vor XSS (Cross-Site Scripting)

### React schützt standardmäßig

```typescript
// ✅ SICHER - React escapt Inhalte automatisch
const UserProfile: FC<{ name: string }> = ({ name }) => {
  return <div>{name}</div>;
  // Falls name = "<script>alert('xss')</script>"
  // zeigt React den Rohtext an, nicht das Skript
};

// ✅ SICHER - React escapt Attribute
const UserLink: FC<{ url: string }> = ({ url }) => {
  return <a href={url}>Link</a>;
  // React bereinigt bösartige URLs
};
```

### Gefahren von dangerouslySetInnerHTML

```typescript
// ❌ GEFÄHRLICH - NIEMALS mit Benutzerdaten verwenden
const UnsafeComponent: FC<{ html: string }> = ({ html }) => {
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
  // Enthält html ein bösartiges Skript, wird es ausgeführt!
};

// ✅ SICHER - HTML zuerst bereinigen
import DOMPurify from 'dompurify';

const SafeComponent: FC<{ html: string }> = ({ html }) => {
  const sanitizedHtml = DOMPurify.sanitize(html);

  return <div dangerouslySetInnerHTML={{ __html: sanitizedHtml }} />;
};
```

### Installation von DOMPurify

```bash
npm install dompurify
npm install -D @types/dompurify
```

### Konfiguration von DOMPurify

```typescript
// utils/sanitize.ts
import DOMPurify from 'dompurify';

/**
 * HTML bereinigen, um XSS-Angriffe zu verhindern
 */
export const sanitizeHtml = (dirty: string): string => {
  return DOMPurify.sanitize(dirty, {
    // Nur bestimmte Tags zulassen
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br'],

    // Nur bestimmte Attribute zulassen
    ALLOWED_ATTR: ['href', 'title'],

    // Für alle Links target="_blank" erzwingen
    ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto):|[^a-z]|[a-z+.-]+(?:[^a-z+.\-:]|$))/i
  });
};

// Usage
const SafeRichText: FC<{ content: string }> = ({ content }) => {
  const sanitized = sanitizeHtml(content);

  return <div dangerouslySetInnerHTML={{ __html: sanitized }} />;
};
```

### Benutzereingaben bereinigen

```typescript
// ❌ SCHLECHT - Using user input directly
const SearchResults: FC = () => {
  const [query] = useSearchParams();
  const searchTerm = query.get('q');

  return <h1>Results for: {searchTerm}</h1>;
  // Anfällig für XSS durch URL-Manipulation
};

// ✅ GUT - Validate and sanitize input
import { z } from 'zod';

const searchSchema = z.string().max(100).regex(/^[a-zA-Z0-9\s]+$/);

const SearchResults: FC = () => {
  const [query] = useSearchParams();
  const rawQuery = query.get('q') || '';

  // Mit Zod validieren
  const result = searchSchema.safeParse(rawQuery);

  if (!result.success) {
    return <div>Invalid search query</div>;
  }

  return <h1>Results for: {result.data}</h1>;
};
```

## CSRF-Schutz (Cross-Site Request Forgery)

### CSRF-Token in Anfragen

```typescript
// services/api.service.ts
import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true // Cookies mitsenden
});

// Interceptor, der das CSRF-Token ergänzt
apiClient.interceptors.request.use((config) => {
  // CSRF-Token aus Cookies oder Meta-Tag lesen
  const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

  if (csrfToken) {
    config.headers['X-CSRF-TOKEN'] = csrfToken;
  }

  return config;
});

export { apiClient };
```

### Double-Submit-Cookie-Muster

```typescript
// utils/csrf.ts
import Cookies from 'js-cookie';

/**
 * Ein CSRF-Token erzeugen und speichern
 */
export const generateCsrfToken = (): string => {
  const token = crypto.randomUUID();
  Cookies.set('XSRF-TOKEN', token, {
    secure: true,
    sameSite: 'strict'
  });
  return token;
};

/**
 * Das CSRF-Token abrufen
 */
export const getCsrfToken = (): string | undefined => {
  return Cookies.get('XSRF-TOKEN');
};

// Verwendung in einem Formular
const LoginForm: FC = () => {
  const handleSubmit = async (data: LoginData) => {
    const csrfToken = getCsrfToken();

    await fetch('/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-TOKEN': csrfToken || ''
      },
      body: JSON.stringify(data)
    });
  };

  return <form onSubmit={handleSubmit}>{/* ... */}</form>;
};
```

## Authentifizierung und Autorisierung

### Sichere Speicherung von Tokens

```typescript
// ❌ SCHLECHT - localStorage ist anfällig für XSS
localStorage.setItem('token', jwtToken);

// ❌ SCHLECHT - sessionStorage too
sessionStorage.setItem('token', jwtToken);

// ✅ GUT - HttpOnly Cookie (managed by server)
// Der Server setzt das Cookie:
// Set-Cookie: auth_token=xxx; HttpOnly; Secure; SameSite=Strict

// ✅ AKZEPTABEL - Bei clientseitiger Speicherung verschlüsseln
import CryptoJS from 'crypto-js';

const encryptToken = (token: string, secretKey: string): string => {
  return CryptoJS.AES.encrypt(token, secretKey).toString();
};

const decryptToken = (encryptedToken: string, secretKey: string): string => {
  const bytes = CryptoJS.AES.decrypt(encryptedToken, secretKey);
  return bytes.toString(CryptoJS.enc.Utf8);
};

// Verschlüsseltes Token speichern
const secretKey = import.meta.env.VITE_ENCRYPTION_KEY;
const encryptedToken = encryptToken(jwtToken, secretKey);
sessionStorage.setItem('auth', encryptedToken);
```

### Geschützte Routen

```typescript
// components/ProtectedRoute.tsx
import { FC, ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useAuth } from '@/hooks/useAuth';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: string[];
}

export const ProtectedRoute: FC<ProtectedRouteProps> = ({
  children,
  requiredRole
}) => {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    // Zum Login weiterleiten und die Zielroute merken
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Rollen prüfen, falls angegeben
  if (requiredRole && user) {
    const hasRequiredRole = requiredRole.includes(user.role);

    if (!hasRequiredRole) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return <>{children}</>;
};

// Verwendung im Routing
const App = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />

    <Route
      path="/dashboard"
      element={
        <ProtectedRoute>
          <DashboardPage />
        </ProtectedRoute>
      }
    />

    <Route
      path="/admin"
      element={
        <ProtectedRoute requiredRole={['admin']}>
          <AdminPage />
        </ProtectedRoute>
      }
    />
  </Routes>
);
```

### Validierung des JWT-Tokens

```typescript
// utils/jwt.ts
import { jwtDecode } from 'jwt-decode';

interface JWTPayload {
  sub: string;
  exp: number;
  iat: number;
  role: string;
}

/**
 * Prüfen, ob ein JWT abgelaufen ist
 */
export const isTokenExpired = (token: string): boolean => {
  try {
    const decoded = jwtDecode<JWTPayload>(token);
    const currentTime = Date.now() / 1000;

    return decoded.exp < currentTime;
  } catch {
    return true;
  }
};

/**
 * Daten aus dem JWT lesen
 */
export const getTokenData = (token: string): JWTPayload | null => {
  try {
    return jwtDecode<JWTPayload>(token);
  } catch {
    return null;
  }
};

// Usage
const useAuth = () => {
  const token = getAuthToken();

  if (!token || isTokenExpired(token)) {
    // Token abgelaufen: Refresh anfordern oder abmelden
    refreshToken();
  }

  const tokenData = getTokenData(token);

  return {
    user: tokenData,
    isAuthenticated: !!tokenData
  };
};
```

## Validierung und Bereinigung der Eingaben

### Validierung mit Zod

```typescript
import { z } from 'zod';

// Sichere Validierungsschemas
export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email('Invalid email format').max(255, 'Email too long'));

// NIST SP 800-63B-4: mindestens 15 Zeichen, wenn das Passwort der einzige Faktor ist (8 mit MFA),
// keine Kompositionsregeln; häufige oder kompromittierte Passwörter ablehnen
const blockedPasswords = new Set(['passwordpassword', '123456789012345']);

export const passwordSchema = z
  .string()
  .min(15, 'Password must be at least 15 characters')
  .max(128, 'Password too long')
  .refine((value) => !blockedPasswords.has(value.toLowerCase()), 'Password is too common');

export const usernameSchema = z
  .string()
  .trim()
  .min(3, 'Username must be at least 3 characters')
  .max(20, 'Username too long')
  .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores');

export const urlSchema = z.url({ protocol: /^https?$/, error: 'Invalid URL' });

// Schema des Registrierungsformulars
export const registerSchema = z
  .object({
    username: usernameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string()
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword']
  });

// Verwendung in einer Komponente
const RegisterForm: FC = () => {
  const form = useForm({
    resolver: zodResolver(registerSchema)
  });

  const onSubmit = async (data: z.infer<typeof registerSchema>) => {
    // data ist validiert und sicher
    await registerUser(data);
  };

  return <form onSubmit={form.handleSubmit(onSubmit)}>{/* ... */}</form>;
};
```

### URL-Bereinigung

```typescript
// utils/url.ts

/**
 * Eine URL bereinigen und validieren, um Angriffe zu verhindern
 */
export const sanitizeUrl = (url: string): string | null => {
  try {
    const parsed = new URL(url);

    // Nur http und https zulassen
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return null;
    }

    // Lokale IPs blockieren
    const hostname = parsed.hostname;
    if (
      hostname === 'localhost' ||
      hostname.startsWith('127.') ||
      hostname.startsWith('192.168.') ||
      hostname.startsWith('10.')
    ) {
      return null;
    }

    return parsed.toString();
  } catch {
    return null;
  }
};

// Usage
const ExternalLink: FC<{ href: string; children: ReactNode }> = ({
  href,
  children
}) => {
  const safeUrl = sanitizeUrl(href);

  if (!safeUrl) {
    return <span>{children}</span>;
  }

  return (
    <a
      href={safeUrl}
      target="_blank"
      rel="noopener noreferrer" // Wichtig für die Sicherheit!
    >
      {children}
    </a>
  );
};
```

## Content Security Policy (CSP)

### Konfiguration der CSP-Header

```typescript
// vite.config.ts
export default defineConfig({
  server: {
    headers: {
      'Content-Security-Policy': [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' 'unsafe-eval'", // unsafe-* in Produktion vermeiden
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: https:",
        "font-src 'self' data:",
        "connect-src 'self' https://api.example.com",
        "frame-ancestors 'none'",
        "base-uri 'self'",
        "form-action 'self'"
      ].join('; ')
    }
  }
});
```

### CSP für die Produktion (Nginx)

```nginx
# nginx.conf
# X-XSS-Protection ist veraltet — stattdessen CSP Level 3 verwenden
add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: https:; font-src 'self'; connect-src 'self' https://api.example.com; frame-ancestors 'none'; upgrade-insecure-requests;" always;
add_header X-Frame-Options "DENY" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "geolocation=(), microphone=(), camera=()" always;
add_header Cross-Origin-Opener-Policy "same-origin" always;
add_header Cross-Origin-Embedder-Policy "require-corp" always;
add_header Cross-Origin-Resource-Policy "same-origin" always;
```

## Sicherheit der Abhängigkeiten

### Regelmäßige Audits

```bash
# Schwachstellen prüfen
npm audit

# Audit mit automatischen Korrekturen
npm audit fix

# Audit mit Major-Korrekturen (Vorsicht!)
npm audit fix --force

# pnpm verwenden (sicherer)
pnpm audit
```

### Konfiguration von Dependabot

```yaml
# .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: 'npm'
    directory: '/'
    schedule:
      interval: 'weekly'
    open-pull-requests-limit: 10
    reviewers:
      - 'your-username'
    commit-message:
      prefix: 'chore(deps)'
    labels:
      - 'dependencies'
      - 'security'
```

### Snyk-Integration

```bash
# Snyk CLI installieren
npm install -g snyk

# Authenticate
snyk auth

# Schwachstellen scannen
snyk test

# Projekt überwachen
snyk monitor
```

### React Server Components — Advisories vom Oktober 2026 (CVE-2026-126187, CVE-2026-130165)

- **CVE-2026-126187** (kritisch, CVSS 9.5): Remote Code Execution über manipulierte Payloads, in seltenen Fällen, bei Frameworks mit React Server Components.
- **CVE-2026-130165** (hoch): Denial of Service über manipulierte HTTP-Anfragen an Server-Function-Endpoints.
- Mindestens erforderliche Versionen von `react-server-dom-webpack`, `-parcel`, `-turbopack`: **19.0.9, 19.1.10, 19.2.9, 19.3.1**. Die React2Shell-Korrekturen unten reichen **nicht** aus.

Quellen: [GHSA-xqc2-xf4c-x3h3](https://github.com/facebook/react/security/advisories/GHSA-xqc2-xf4c-x3h3), [GHSA-h3gv-c5rc-p453](https://github.com/facebook/react/security/advisories/GHSA-h3gv-c5rc-p453)

### React Server Components — React2Shell (CVE-2025-55182)

- **CVSS 10.0**: Remote Code Execution ohne Authentifizierung über eine manipulierte HTTP-Anfrage an einen Server-Function-Endpoint; Apps mit React Server Components sind auch ohne Server Functions betroffen.
- Betroffen: `react-server-dom-webpack`, `-parcel`, `-turbopack` 19.0, 19.1.0, 19.1.1, 19.2.0. Behoben in: 19.0.1, 19.1.2, 19.2.1.
- Folgeschwachstellen (CVE-2025-55183, CVE-2025-55184, CVE-2025-67779, CVE-2026-23864: DoS / Quellcode-Offenlegung): immer das neueste Patch-Release verwenden.
- Auch die Frameworks aktualisieren, die diese Pakete bündeln (Next.js, React Router, Waku, `@parcel/rsc`, `@vitejs/plugin-rsc`, rwsdk).

Quelle: [React advisory](https://react.dev/blog/2025/12/03/critical-security-vulnerability-in-react-server-components)

## Verwaltung von Secrets

### Umgebungsvariablen

```typescript
// ❌ SCHLECHT - NEVER commit secrets
const API_KEY = '<YOUR_API_KEY>'; // DANGER!

// VITE_*-Werte landen im Client-Bundle: nur öffentliche Werte, niemals Secrets
// ✅ GUT - Use environment variables
const API_KEY = import.meta.env.VITE_API_KEY;

// Vorhandensein der Secrets beim Start prüfen
if (!API_KEY) {
  throw new Error('VITE_API_KEY is required');
}
```

### .env.example

```env
# .env.example (diese Datei committen)
VITE_API_BASE_URL=http://localhost:8000
VITE_API_KEY=your-api-key-here
VITE_AUTH_DOMAIN=auth.example.com
```

### .env (NIEMALS committen)

```env
# .env (in .gitignore eintragen)
VITE_API_BASE_URL=https://api.production.com
VITE_API_KEY=your-public-client-key
VITE_AUTH_DOMAIN=auth.production.com
```

### .gitignore

```gitignore
# Secrets
.env
.env.local
.env.*.local
.env.production

# .env.example nicht ignorieren!
!.env.example
```

## Clientseitiges Rate Limiting

```typescript
// utils/rateLimit.ts
interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
}

class RateLimiter {
  private requests: number[] = [];

  constructor(private config: RateLimitConfig) {}

  canMakeRequest(): boolean {
    const now = Date.now();
    const windowStart = now - this.config.windowMs;

    // Alte Anfragen entfernen
    this.requests = this.requests.filter((time) => time > windowStart);

    // Limit prüfen
    if (this.requests.length >= this.config.maxRequests) {
      return false;
    }

    this.requests.push(now);
    return true;
  }

  getRemainingTime(): number {
    if (this.requests.length === 0) return 0;

    const oldestRequest = Math.min(...this.requests);
    const windowEnd = oldestRequest + this.config.windowMs;
    const remaining = windowEnd - Date.now();

    return Math.max(0, remaining);
  }
}

// Usage
const loginRateLimiter = new RateLimiter({
  maxRequests: 5, // 5 attempts
  windowMs: 15 * 60 * 1000 // 15 minutes
});

const LoginForm: FC = () => {
  const handleSubmit = async (data: LoginData) => {
    if (!loginRateLimiter.canMakeRequest()) {
      const waitTime = Math.ceil(loginRateLimiter.getRemainingTime() / 1000);
      toast.error(`Too many attempts. Wait ${waitTime} seconds.`);
      return;
    }

    await login(data);
  };

  return <form onSubmit={handleSubmit}>{/* ... */}</form>;
};
```

## Sicheres Logging und Monitoring

```typescript
// utils/secureLogger.ts

interface LogEntry {
  level: 'info' | 'warn' | 'error';
  message: string;
  timestamp: Date;
  userId?: string;
  metadata?: Record<string, unknown>;
}

class SecureLogger {
  private sensitiveFields = ['password', 'token', 'secret', 'apiKey'];

  /**
   * Sensible Felder vor dem Loggen entfernen
   */
  private sanitize(data: unknown): unknown {
    if (typeof data !== 'object' || data === null) {
      return data;
    }

    if (Array.isArray(data)) {
      return data.map((item) => this.sanitize(item));
    }

    const sanitized: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(data)) {
      if (this.sensitiveFields.some((field) => key.toLowerCase().includes(field))) {
        sanitized[key] = '[REDACTED]';
      } else {
        sanitized[key] = this.sanitize(value);
      }
    }

    return sanitized;
  }

  log(entry: Omit<LogEntry, 'timestamp'>): void {
    const sanitizedEntry = {
      ...entry,
      timestamp: new Date(),
      metadata: entry.metadata ? this.sanitize(entry.metadata) : undefined
    };

    // An den Logging-Dienst senden (Sentry, LogRocket usw.)
    console.log(sanitizedEntry);
  }

  error(message: string, error: Error, metadata?: Record<string, unknown>): void {
    this.log({
      level: 'error',
      message,
      metadata: {
        ...metadata,
        errorMessage: error.message,
        errorStack: error.stack
      }
    });
  }
}

export const logger = new SecureLogger();

// Usage
const handleLogin = async (credentials: LoginCredentials) => {
  try {
    const result = await loginUser(credentials);

    logger.log({
      level: 'info',
      message: 'User logged in successfully',
      userId: result.user.id
      // password wird NICHT geloggt!
    });

    return result;
  } catch (error) {
    logger.error('Login failed', error as Error, {
      email: credentials.email
      // password wird NICHT geloggt!
    });

    throw error;
  }
};
```

## Sicherheits-Checkliste

### Vor jedem Release

- [ ] Abhängigkeiten prüfen (`npm audit`)
- [ ] Keine fest codierten Secrets
- [ ] CSP-Header konfiguriert
- [ ] HTTPS überall aktiviert
- [ ] Eingabevalidierung auf Client UND Server
- [ ] XSS-Schutz (DOMPurify bei HTML)
- [ ] CSRF-Schutz aktiviert
- [ ] Rate Limiting implementiert
- [ ] Sichere Logs (keine sensiblen Daten)
- [ ] Geschützte Routen konfiguriert
- [ ] Sichere Token-Speicherung
- [ ] URLs bereinigt
- [ ] `rel="noopener noreferrer"` bei externen Links

## Conclusion

Sicherheit in React erfordert:

1. ✅ **Validierung**: Auf Client- UND Serverseite
2. ✅ **Bereinigung**: Alle Benutzerdaten säubern
3. ✅ **Schutz**: XSS, CSRF, Injection
4. ✅ **Authentifizierung**: Sichere Tokens, geschützte Routen
5. ✅ **Monitoring**: Sichere Logs, regelmäßige Audits

**Goldene Regel**: Vertrauen Sie Benutzerdaten NIEMALS. Immer validieren, bereinigen und absichern.
