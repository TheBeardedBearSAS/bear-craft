# Angular Security Best Practices

**Version documentée :** Angular 22 (stable, sorti le 03/06/2026)

## Overview

Angular fournit des fonctionnalités de sécurité intégrées pour protéger contre les vulnérabilités courantes. Ce guide couvre les best practices de sécurité pour les applications Angular.

## XSS (Cross-Site Scripting) Protection

### Built-in Sanitization

Angular automatically sanitizes values before inserting them into the DOM:

```typescript
// ✅ Safe - Angular sanitizes automatically
@Component({
  template: `
    <div [innerHTML]="userContent"></div>
    <a [href]="userLink">Link</a>
  `
})
export class SafeComponent {
  userContent = '<script>alert("xss")</script>'; // Sanitized
  userLink = 'javascript:alert("xss")';          // Sanitized
}
```

> **Security floor: Angular framework packages (`@angular/core`, `@angular/platform-server`…) >= 22.3.4** (21.2.28 on v21 LTS). 22.3.4 / 21.2.28 fix a high-severity SSR XSS in `@angular/platform-server` ([GHSA-c5gg-3qwv-2g5v](https://github.com/angular/angular/security/advisories/GHSA-c5gg-3qwv-2g5v)); [GHSA-8w5q-8rmj-hq8m](https://github.com/angular/angular/security/advisories/GHSA-8w5q-8rmj-hq8m) is fixed in 22.3.2 / 21.2.28. Angular 20 and older are end of support and will not be patched: upgrade. 22.3.2 also fixes an XSS via AngularJS double compilation in `@angular/upgrade`'s `downgradeComponent()` ([GHSA-xv7p-c2jx-4fj7](https://github.com/angular/angular/security/advisories/GHSA-xv7p-c2jx-4fj7)). For SSR, declare `security.allowedHosts` in `angular.json` (or `allowedHosts` in `AngularAppEngine` / `AngularNodeAppEngine`, or the `NG_ALLOWED_HOSTS` environment variable) so that Host header values are validated; patterns accept wildcards and, since 22.3.3, ports. 22.2.1 had already hardened the URL sanitizer (`data:`, `vbscript:`) and `resolveUrl` (`platform-server`, `//host` paths).

> **SSR with zone.js:** require `zone.js` >= 0.16.4 ([CVE-2026-155331](https://github.com/angular/angular/security/advisories/GHSA-2frp-8q8f-mmw7), medium: concurrent requests can share `AsyncLocalStorage` context). Zoneless apps are not affected.

### Security Contexts

Angular recognizes these security contexts:
- **HTML**: Used with `[innerHTML]`
- **Style**: Used with `[style]`
- **URL**: Used with `[href]`, `[src]`
- **Resource URL**: Used with `<iframe [src]>`, `<object [data]>`

### Bypassing Sanitization (Use with Caution)

Only bypass when you trust the source completely:

```typescript
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({...})
export class TrustedContentComponent {
  private sanitizer = inject(DomSanitizer);

  // Only for trusted content (e.g., from your own CMS)
  trustedHtml: SafeHtml;

  loadTrustedContent(html: string): void {
    // ⚠️ Only use for content you control
    this.trustedHtml = this.sanitizer.bypassSecurityTrustHtml(html);
  }
}
```

### Never Trust User Input

```typescript
// ❌ DANGEROUS - Never do this
@Component({
  template: `<div [innerHTML]="sanitizer.bypassSecurityTrustHtml(userInput)"></div>`
})
export class DangerousComponent {
  userInput: string; // From user - NEVER trust
}

// ✅ Safe - Let Angular sanitize
@Component({
  template: `<div [innerHTML]="userInput"></div>`
})
export class SafeComponent {
  userInput: string; // Automatically sanitized
}
```

## CSRF (Cross-Site Request Forgery) Protection

### HttpClient XSRF Module

```typescript
// app.config.ts
import { provideHttpClient, withXsrfConfiguration } from '@angular/common/http';

export const appConfig = {
  providers: [
    provideHttpClient(
      withXsrfConfiguration({
        cookieName: 'XSRF-TOKEN',      // Cookie name from server
        headerName: 'X-XSRF-TOKEN'     // Header name to send
      })
    )
  ]
};
```

### Server-Side Configuration

Ensure your backend:
1. Sets the XSRF cookie on authentication
2. Validates the token on state-changing requests (POST, PUT, DELETE)

```typescript
// Example Express.js middleware (csurf is archived: use csrf-csrf)
import cookieParser from 'cookie-parser';
import type { NextFunction, Request, Response } from 'express';
import session from 'express-session';
import { doubleCsrf } from 'csrf-csrf';

app.set('trust proxy', 1); // TLS terminated by the reverse proxy
app.use(express.json());
app.use(session({
  name: '__Host-session',
  secret: process.env['SESSION_SECRET']!,
  resave: false,
  saveUninitialized: true,
  rolling: true,
  cookie: { httpOnly: true, secure: true, sameSite: 'strict', path: '/', maxAge: 30 * 60 * 1000 }
}));
app.use(cookieParser());

const { doubleCsrfProtection, generateCsrfToken, invalidCsrfTokenError } = doubleCsrf({
  getSecret: () => process.env['CSRF_SECRET']!,
  getSessionIdentifier: req => req.session.id,
  getCsrfTokenFromRequest: req => req.headers['x-xsrf-token'] as string
});

// Readable cookie that Angular copies into the X-XSRF-TOKEN header
app.use((req, res, next) => {
  if (req.method === 'GET') {
    res.cookie('XSRF-TOKEN', generateCsrfToken(req, res), { sameSite: 'strict', secure: true });
  }
  next();
});
app.use(doubleCsrfProtection);
```

```typescript
// Login, session and logout (register after the CSRF middleware)
app.post('/api/auth/login', async (req, res, next) => {
  const user = await verifyCredentials(req.body.email, req.body.password); // verify the password with Argon2id
  if (!user) return void res.sendStatus(401);
  // new session id: prevents session fixation
  req.session.regenerate(error => {
    if (error) return next(error);
    req.session.user = user;
    // the CSRF token is bound to the session id
    res.cookie('XSRF-TOKEN', generateCsrfToken(req, res, { overwrite: true }), { sameSite: 'strict', secure: true });
    res.json(user);
  });
});

app.get('/api/auth/me', (req, res) => {
  if (!req.session.user) return void res.sendStatus(401);
  res.json(req.session.user);
});

app.post('/api/auth/logout', (req, res, next) => {
  req.session.destroy(error => {
    if (error) return next(error);
    res.clearCookie('__Host-session', { path: '/', secure: true }).sendStatus(204);
  });
});

// Expired session: the token no longer matches, answer 401 so the SPA goes to the login page
app.use((error: unknown, req: Request, res: Response, next: NextFunction) => {
  if (error === invalidCsrfTokenError && !req.session.user && req.path !== '/api/auth/login') {
    return void res.sendStatus(401);
  }
  next(error);
});
```

## Authentication Security

### Session Authentication (HttpOnly cookie)

Never put tokens in `localStorage` or `sessionStorage`: any XSS can read them. The server keeps the session in an `HttpOnly; Secure; SameSite=Strict` cookie that JavaScript cannot access; the browser sends it on same-origin requests (serve the API behind the same origin, e.g. a reverse proxy) and `HttpClient` adds the XSRF header.

```typescript
// auth.service.ts
import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, finalize, of, switchMap, tap } from 'rxjs';

export interface User {
  id: string;
  name: string;
  role: string;
}

// The server sets the cookie; the client only keeps the user profile, in memory
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly user = signal<User | null>(null);
  readonly currentUser = this.user.asReadonly();
  readonly isAuthenticated = computed(() => this.user() !== null);

  // GET first: it (re)issues the XSRF cookie for the current session (after logout or expiry)
  login(email: string, password: string) {
    return this.loadSession().pipe(
      switchMap(() => this.http.post<User>('/api/auth/login', { email, password })),
      tap(user => this.user.set(user))
    );
  }

  // Restores the state after a page reload (see app.config.ts)
  loadSession() {
    return this.http.get<User>('/api/auth/me').pipe(
      tap(user => this.user.set(user)),
      catchError(() => {
        this.clearSession();
        return of(null);
      })
    );
  }

  logout() {
    return this.http.post<void>('/api/auth/logout', {}).pipe(finalize(() => this.clearSession()));
  }

  clearSession(): void {
    this.user.set(null);
  }
}
```

```typescript
// app.config.ts, in providers
provideHttpClient(withInterceptors([authInterceptor])),
provideAppInitializer(() => inject(AuthService).loadSession())
```

If an OIDC flow forces the SPA to send a bearer token, keep the access token in memory only (a private signal, lost on reload), keep the refresh token in an `HttpOnly` cookie, and send the header only to your API origin. A Backend-For-Frontend that holds the tokens is preferable.

### Auth Interceptor (expired session)

```typescript
// auth.interceptor.ts
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { AuthService } from './auth.service';

// No Authorization header: the session cookie authenticates the request.
// For a cross-origin API, clone the request with { withCredentials: true }
// (CORS credentials required, and Angular adds no XSRF header cross-origin).
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !req.url.includes('/auth/')) {
        authService.clearSession();
        void router.navigate(['/auth/login']);
      }
      return throwError(() => error);
    })
  );
};
```

## Route Protection

### Auth Guard

```typescript
// auth.guard.ts
import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  // Store intended URL for redirect after login
  const currentUrl = router.routerState.snapshot.url;
  return router.createUrlTree(['/auth/login'], {
    queryParams: { returnUrl: currentUrl }
  });
};
```

### Role-Based Guard

```typescript
// role.guard.ts
export const roleGuard = (allowedRoles: string[]): CanActivateFn => {
  return () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    const user = authService.currentUser();

    if (!user) {
      return router.createUrlTree(['/auth/login']);
    }

    if (!allowedRoles.includes(user.role)) {
      return router.createUrlTree(['/unauthorized']);
    }

    return true;
  };
};

// Usage in routes
export const routes: Routes = [
  {
    path: 'admin',
    canActivate: [roleGuard(['admin'])],
    loadComponent: () => import('./admin/admin.component')
  }
];
```

## Content Security Policy (CSP)

### Recommended CSP Headers

Use a per-request nonce, without `'unsafe-inline'` or `'unsafe-eval'`. Set the same value in the header and on the root element (`<app-root ngCspNonce="CSP_NONCE">` in `src/index.html`); the CLI then adds it to the tags it generates.

```nginx
sub_filter_once off;
sub_filter CSP_NONCE $request_id;
add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'nonce-$request_id'; style-src 'self' 'nonce-$request_id'; img-src 'self' data: https:; connect-src 'self' https://api.example.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self';" always;
```

Do not cache `index.html` on a CDN with this approach: the nonce must be unique per request. When the nonce is only known at runtime, provide it with the `CSP_NONCE` injection token.

### autoCsp (static hosting)

Without a server that can generate nonces, let the CLI emit a hash-based `script-src` in a `<meta>` tag:

```json
// angular.json, build options
"security": { "autoCsp": true }
```

`autoCsp` covers scripts only (not `style-src`), and a `<meta>` policy ignores `frame-ancestors`: send that one as a header, and do not add a second `script-src` header, which would block the generated loader.

Source: https://angular.dev/best-practices/security

## Trusted Types (Angular 16+)

### Enable Trusted Types

```typescript
// polyfills.ts or main.ts
if (typeof window !== 'undefined' && window.trustedTypes) {
  // Angular creates its own policy
  console.log('Trusted Types supported');
}
```

### CSP for Trusted Types

```
Content-Security-Policy:
  require-trusted-types-for 'script';
  trusted-types angular angular#unsafe-bypass;
```

## Secure HTTP Headers

### Server Configuration

```nginx
# nginx.conf
# X-XSS-Protection est déprécié — s'appuyer sur CSP Level 3 ci-dessous
sub_filter_once off;
sub_filter CSP_NONCE $request_id;
add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'nonce-$request_id'; style-src 'self' 'nonce-$request_id'; frame-ancestors 'none'; upgrade-insecure-requests;" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "DENY" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "geolocation=(), microphone=(), camera=()" always;
add_header Cross-Origin-Opener-Policy "same-origin" always;
add_header Cross-Origin-Embedder-Policy "require-corp" always;
add_header Cross-Origin-Resource-Policy "same-origin" always;
```

## Sensitive Data Protection

### Environment Variables

```typescript
// environment.ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api',
  // ❌ Never store secrets in environment files
  // apiKey: 'secret-key'  // WRONG!
};

// ✅ Use backend proxy or secure vault
```

### Logging Security

```typescript
// ❌ Never log sensitive data
console.log('User password:', password);
console.log('Token:', authToken);

// ✅ Log safely
console.log('User logged in:', userId);
console.log('Request to:', endpoint);
```

## Input Validation

### Client-Side Validation

```typescript
// validators.ts
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// ✅ Custom validators
export const strongPasswordValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = control.value;

  if (!value) return null;

  const hasUpperCase = /[A-Z]/.test(value);
  const hasLowerCase = /[a-z]/.test(value);
  const hasNumeric = /[0-9]/.test(value);
  const hasSpecial = /[!@#$%^&*]/.test(value);
  const minLength = value.length >= 12;

  const valid = hasUpperCase && hasLowerCase && hasNumeric && hasSpecial && minLength;

  return valid ? null : { strongPassword: true };
};

// Usage
const form = new FormGroup({
  password: new FormControl('', [
    Validators.required,
    strongPasswordValidator
  ])
});
```

### Sanitize User Input

```typescript
// input-sanitizer.service.ts
@Injectable({ providedIn: 'root' })
export class InputSanitizerService {
  sanitizeString(input: string): string {
    return input
      .trim()
      .replace(/[<>]/g, '') // Remove angle brackets
      .substring(0, 1000);   // Limit length
  }

  sanitizeEmail(email: string): string {
    return email.toLowerCase().trim();
  }
}
```

## Dependency Security

### Regular Audits

```bash
# Check for vulnerabilities
npm audit

# Auto-fix where possible
npm audit fix

# Check for outdated packages
npm outdated

# Update Angular
ng update @angular/core @angular/cli
```

### Lock File

Always commit `package-lock.json`:

```bash
# Install exact versions
npm ci  # Instead of npm install in CI
```

## Security Checklist

### Application Security

- [ ] Angular sanitization not bypassed for user content
- [ ] CSRF protection enabled
- [ ] No token in localStorage/sessionStorage (HttpOnly, Secure, SameSite=Strict cookie)
- [ ] JWT token expiration checked
- [ ] Route guards implemented
- [ ] Role-based access control
- [ ] Input validation on client and server

### HTTP Security

- [ ] HTTPS only in production
- [ ] Security headers configured
- [ ] CSP headers set
- [ ] CORS properly configured
- [ ] API endpoints protected

### Code Security

- [ ] No secrets in source code
- [ ] No sensitive data in logs
- [ ] Dependencies regularly audited
- [ ] Angular and dependencies up to date
- [ ] Source maps disabled in production

### Infrastructure Security

- [ ] Trusted Types enabled (if supported)
- [ ] Subresource Integrity for external scripts
- [ ] Cookie security attributes (Secure, HttpOnly, SameSite)

## Security Testing

### Tools

- **OWASP ZAP**: Automated security scanning
- **Burp Suite**: Manual penetration testing
- **npm audit**: Dependency vulnerability scanning
- **Snyk**: Continuous security monitoring

### Automated Security Tests

```typescript
// security.spec.ts
describe('Security Tests', () => {
  it('should not expose sensitive data in errors', () => {
    const error = new Error('Database connection failed');
    const sanitized = errorHandler.sanitize(error);

    expect(sanitized.message).not.toContain('password');
    expect(sanitized.message).not.toContain('connection string');
  });

  it('should sanitize XSS attempts', () => {
    const malicious = '<script>alert("xss")</script>';
    const sanitized = sanitizer.sanitize(SecurityContext.HTML, malicious);

    expect(sanitized).not.toContain('<script>');
  });
});
```

## Resources

- [Angular Security Guide](https://angular.dev/best-practices/security)
- [OWASP Top 10](https://top10.owasp.org/)
- [OWASP Angular Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Angular_Security_Cheat_Sheet.html)
- [Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP)
