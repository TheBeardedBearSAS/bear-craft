# Auditoría de seguridad

Realizar una auditoría de seguridad completa de la aplicación React.

## Qué hace este comando

1. **Análisis de seguridad**
   - Buscar vulnerabilidades XSS
   - Verificar la validación de entradas
   - Auditar las dependencias
   - Comprobar la implementación de la autenticación
   - Verificar la gestión de secretos
   - Comprobar las cabeceras CSP

2. **Herramientas utilizadas**
   - npm audit
   - Snyk
   - Plugins de seguridad de ESLint
   - OWASP ZAP (opcional)

3. **Informe generado**
   - Vulnerabilidades de seguridad
   - Niveles de severidad (crítica, alta, media, baja)
   - Pasos de remediación
   - Estado de conformidad

## Cómo usar

```bash
# Ejecutar la auditoría de seguridad
npm run security:check

# O las comprobaciones individuales
npm audit
npm run lint:security
```

## Modo Plan

> El modo plan se activa automáticamente cuando el alcance abarca varios módulos o requiere una investigación transversal.

## Verificaciones de seguridad

### 1. Prevención de XSS

```typescript
// ❌ PELIGROSO - No usar nunca con entradas del usuario
const UnsafeComponent = ({ html }: { html: string }) => {
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
};

// ✅ SEGURO - Sanear primero
import DOMPurify from 'dompurify';

const SafeComponent = ({ html }: { html: string }) => {
  const sanitized = DOMPurify.sanitize(html);
  return <div dangerouslySetInnerHTML={{ __html: sanitized }} />;
};

// ✅ SEGURO - React escapa por defecto
const SafeComponent = ({ text }: { text: string }) => {
  return <div>{text}</div>; // React escapa automáticamente
};
```

### 2. Validación de entradas

```typescript
// ❌ MAL - Sin validación
const handleSubmit = (email: string) => {
  sendEmail(email); // ¡Peligroso!
};

// ✅ BIEN - Validación con Zod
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

### 3. Autenticación

```typescript
// ❌ MAL - Token en localStorage (vulnerable a XSS)
localStorage.setItem('token', jwt);

// ✅ BIEN - Cookie HttpOnly (lado servidor)
// El servidor envía: Set-Cookie: token=xxx; HttpOnly; Secure; SameSite=Strict

// ✅ ACEPTABLE - Si hace falta almacenar en el cliente, cifrar
import CryptoJS from 'crypto-js';

const encryptedToken = CryptoJS.AES.encrypt(token, secretKey).toString();
sessionStorage.setItem('auth', encryptedToken);
```

### 4. Rutas protegidas

```typescript
// ✅ BIEN - Protección de rutas
export const ProtectedRoute: FC<{ children: ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};
```

### 5. Protección CSRF

```typescript
// ✅ BIEN - Token CSRF en las peticiones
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

## Seguridad de las dependencias

### NPM Audit

```bash
# Comprobar vulnerabilidades
npm audit

# Corrección automática (cuidado con los cambios incompatibles)
npm audit fix

# Comprobar sin corregir
npm audit --audit-level=moderate
```

### Snyk

```bash
# Instalar Snyk
npm install -g snyk

# Autenticarse
snyk auth

# Buscar vulnerabilidades
snyk test

# Monitorizar el proyecto
snyk monitor
```

### Mantener las dependencias actualizadas

```bash
# Comprobar paquetes desactualizados
npm outdated

# Actualizar de forma segura
npm update

# Comprobar actualizaciones mayores
npx npm-check-updates
```

## Cabeceras de seguridad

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

### Cabeceras de seguridad (Nginx)

```nginx
# nginx.conf
# X-XSS-Protection está obsoleto — basarse en CSP Level 3
add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; upgrade-insecure-requests;" always;
add_header X-Frame-Options "DENY" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Cross-Origin-Opener-Policy "same-origin" always;
add_header Cross-Origin-Embedder-Policy "require-corp" always;
add_header Cross-Origin-Resource-Policy "same-origin" always;
```

## Gestión de secretos

### Variables de entorno

```bash
# ❌ MAL - Secretos en el código
const API_KEY = '<YOUR_API_KEY>';

# ✅ BIEN - Variables de entorno
const API_KEY = import.meta.env.VITE_API_KEY;
```

### Gestión de archivos .env

```bash
# .gitignore
.env
.env.local
.env.*.local

# .env.example (hacer commit)
VITE_API_BASE_URL=http://localhost:8000
VITE_API_KEY=your-api-key-here

# .env (NO hacer commit)
VITE_API_BASE_URL=https://api.production.com
VITE_API_KEY=your-public-client-key
```

## Vulnerabilidades comunes

### 1. Redirecciones abiertas

```typescript
// ❌ VULNERABLE
const handleRedirect = () => {
  const url = new URLSearchParams(window.location.search).get('redirect');
  window.location.href = url; // ¡Peligroso!
};

// ✅ SEGURO - Validar la URL de redirección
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

### 2. Referencia directa insegura a objetos

```typescript
// ❌ VULNERABLE
const UserProfile = () => {
  const { userId } = useParams();
  const { data } = useQuery(['user', userId], () =>
    fetch(`/api/users/${userId}`).then(r => r.json())
  );
  // ¡Sin control de autorización!
};

// ✅ SEGURO - Autorización en el servidor
// El servidor debe verificar: «¿El usuario autenticado tiene acceso a este recurso?»
```

### 3. Inyección SQL (backend)

```typescript
// Frontend: en el backend, usar siempre consultas parametrizadas
// ✅ BIEN - Validación con Zod antes de enviar
const userSchema = z.object({
  email: z.email(),
  name: z.string().max(100).regex(/^[a-zA-Z\s]+$/),
});
```

## Reglas de seguridad de ESLint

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

## Checklist de seguridad

- [ ] Protección XSS implementada (DOMPurify para HTML)
- [ ] Validación de entradas en todos los formularios (Zod/Yup)
- [ ] Autenticación correctamente implementada
- [ ] Rutas protegidas configuradas
- [ ] Se usan tokens CSRF
- [ ] Secretos en variables de entorno
- [ ] Dependencias auditadas (npm audit/Snyk)
- [ ] Cabeceras de seguridad configuradas
- [ ] HTTPS obligatorio
- [ ] Cabeceras CSP definidas
- [ ] Sin secretos en el código
- [ ] Los enlaces externos usan `rel="noopener noreferrer"`
- [ ] Las subidas de archivos se validan
- [ ] Limitación de peticiones implementada
- [ ] Los logs no exponen datos sensibles

## Pruebas de seguridad

### Pruebas automatizadas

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

### Pruebas manuales

1. Probar vectores XSS en todas las entradas
2. Intentar acceder a rutas no autorizadas
3. Probar con tokens caducados o no válidos
4. Buscar datos sensibles en la consola y la pestaña de red
5. Verificar la redirección a HTTPS
6. Probar la protección CSRF

## Herramientas

- **npm audit**: escáner de vulnerabilidades integrado
- **Snyk**: monitorización continua de la seguridad
- **OWASP ZAP**: escáner de seguridad de aplicaciones web
- **DOMPurify**: saneamiento de HTML
- **helmet**: cabeceras de seguridad (servidor)
- **eslint-plugin-security**: linting de seguridad

## Recursos

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Buenas prácticas de seguridad en React](https://react.dev/learn/escape-hatches#security-pitfalls)
- [MDN Web Security](https://developer.mozilla.org/en-US/docs/Web/Security)
- [Snyk Advisor](https://snyk.io/advisor/)
