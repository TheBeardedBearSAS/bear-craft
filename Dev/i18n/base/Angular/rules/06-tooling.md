# Angular Tooling and CLI

## Angular CLI

### Installation

```bash
npm install -g @angular/cli
```

### Common Commands

```bash
# Project
ng new my-app --standalone --style=scss --routing
ng serve --open
ng build --configuration=production

# Generate
ng generate component features/users/components/user-list
ng generate service core/services/auth
ng generate guard core/guards/auth --functional
ng generate interceptor core/interceptors/auth --functional
ng generate pipe shared/pipes/date-format --standalone
ng generate directive shared/directives/highlight --standalone

# Shortcuts
ng g c features/users/components/user-list
ng g s core/services/auth
ng g guard core/guards/auth --functional

# Testing
ng test
ng test --no-watch --coverage
ng e2e

# Linting
ng lint
ng lint --fix

# Update
ng update
ng update @angular/core @angular/cli
```

### angular.json Configuration

```json
{
  "projects": {
    "my-app": {
      "architect": {
        "build": {
          "options": {
            "outputPath": "dist/my-app",
            "index": "src/index.html",
            "browser": "src/main.ts",
            "tsConfig": "tsconfig.app.json",
            "inlineStyleLanguage": "scss",
            "assets": ["src/favicon.ico", "src/assets"],
            "styles": ["src/styles.scss"],
            "scripts": []
          },
          "configurations": {
            "production": {
              "budgets": [
                {
                  "type": "initial",
                  "maximumWarning": "500kb",
                  "maximumError": "1mb"
                },
                {
                  "type": "anyComponentStyle",
                  "maximumWarning": "2kb",
                  "maximumError": "4kb"
                }
              ],
              "outputHashing": "all",
              "optimization": true,
              "sourceMap": false
            },
            "development": {
              "optimization": false,
              "sourceMap": true
            }
          }
        },
        "serve": {
          "options": {
            "port": 4200,
            "open": true
          }
        }
      }
    }
  }
}
```

## Formatting and Linting

### Prettier Configuration

```bash
npm install -D prettier prettier-plugin-organize-imports
```

**.prettierrc**
```json
{
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false,
  "semi": true,
  "singleQuote": true,
  "trailingComma": "none",
  "bracketSpacing": true,
  "arrowParens": "avoid",
  "endOfLine": "lf",
  "htmlWhitespaceSensitivity": "ignore",
  "plugins": ["prettier-plugin-organize-imports"]
}
```

**.prettierignore**
```
node_modules
dist
coverage
.angular
*.min.js
*.min.css
package-lock.json
```

### ESLint Configuration

```bash
ng add angular-eslint
```

This installs ESLint 10 and generates a flat `eslint.config.js` with the recommended TypeScript, template and accessibility rules; `ng lint` runs it. Full project configuration (RxJS, NgRx): see the coding standards. `eslint-plugin-rxjs` only supports ESLint 8 and `eslint-plugin-ngrx` is deprecated: use `eslint-plugin-rxjs-x` and `@ngrx/eslint-plugin`.

### Stylelint Configuration

```bash
npm install -D stylelint stylelint-config-standard-scss stylelint-order
```

**.stylelintrc.json**
```json
{
  "extends": ["stylelint-config-standard-scss"],
  "plugins": ["stylelint-order"],
  "rules": {
    "order/properties-alphabetical-order": true,
    "selector-class-pattern": "^[a-z][a-z0-9]*(-[a-z0-9]+)*$",
    "scss/at-rule-no-unknown": [true, {
      "ignoreAtRules": ["tailwind", "apply", "layer"]
    }]
  }
}
```

## Testing Tools

### Vitest with `@angular/build:unit-test` (CLI default)

`ng new` configures this builder; it needs `vitest` and `jsdom` only, and `@vitest/coverage-v8` for coverage.

```json
// angular.json, architect
"test": {
  "builder": "@angular/build:unit-test",
  "options": {
    "coverageThresholds": { "lines": 80, "functions": 80, "branches": 75, "statements": 80 }
  }
}
```

```bash
npm install -D @vitest/coverage-v8
ng test --no-watch --coverage
```

### Vitest through AnalogJS (alternative, when you need a `vite.config.ts`)

```bash
npm install -D vitest @analogjs/vitest-angular jsdom @vitest/coverage-v8
```

**vite.config.ts**
```typescript
import { defineConfig } from 'vite';
import angular from '@analogjs/vite-plugin-angular';

export default defineConfig({
  plugins: [angular()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['src/test-setup.ts'],
    include: ['src/**/*.spec.ts']
  }
});
```

**src/test-setup.ts**
```typescript
// Angular 22 — zoneless (do NOT import setup-zone: it re-introduces Zone.js and masks
// signal timing bugs in tests. setup-zone is ONLY for zone-based apps.)
import { setupTestBed } from '@analogjs/vitest-angular/setup-testbed';
setupTestBed({ zoneless: true });
```

> **Important:** Never use `import '@analogjs/vitest-angular/setup-zone'` in an Angular 21+
> zoneless project. It re-activates Zone.js in tests and makes change-detection behavior
> inconsistent with the real app.

### Jest (Alternative)

```bash
npm install -D jest @types/jest jest-preset-angular jest-environment-jsdom
```

**setup-jest.ts**
```typescript
import { setupZonelessTestEnv } from 'jest-preset-angular/setup-env/zoneless';

setupZonelessTestEnv();
```

**jest.config.js**
```javascript
module.exports = {
  preset: 'jest-preset-angular',
  setupFilesAfterEnv: ['<rootDir>/setup-jest.ts'],
  testPathIgnorePatterns: ['<rootDir>/node_modules/', '<rootDir>/dist/'],
  coverageDirectory: 'coverage',
  coverageReporters: ['html', 'lcov', 'text'],
  collectCoverageFrom: [
    'src/app/**/*.ts',
    '!src/app/**/*.module.ts',
    '!src/app/**/*.routes.ts',
    '!src/main.ts'
  ]
};
```

### Playwright for E2E (bear-craft standard)

> **bear-craft standard:** Playwright is the required E2E tool for all JS/TS projects.
> Cypress remains compatible for legacy projects but should not be used for new Angular projects.

```bash
npm install -D @playwright/test
npx playwright install chromium
```

**playwright.config.ts**
```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 2 : 0,
  reporter: 'html',
  webServer: {
    command: 'ng serve',
    url: 'http://localhost:4200',
    reuseExistingServer: !process.env['CI'],
  },
  use: {
    baseURL: 'http://localhost:4200',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
```

## State Management

### NgRx

```bash
npm install @ngrx/store @ngrx/effects @ngrx/store-devtools
ng add @ngrx/store
ng add @ngrx/effects
ng add @ngrx/store-devtools
```

### NgRx Signals (Angular 17+)

```bash
npm install @ngrx/signals
```

```typescript
import { computed } from '@angular/core';
import { signalStore, withState, withComputed, withMethods, patchState } from '@ngrx/signals';

type UsersState = {
  users: User[];
  loading: boolean;
  error: string | null;
};

const initialState: UsersState = {
  users: [],
  loading: false,
  error: null
};

export const UsersStore = signalStore(
  withState(initialState),
  withComputed(({ users }) => ({
    usersCount: computed(() => users().length)
  })),
  withMethods((store) => ({
    loadUsers: async () => {
      patchState(store, { loading: true });
      // Load users...
      patchState(store, { users: [], loading: false });
    }
  }))
);
```

## HTTP Client

### Configuration

```typescript
// app.config.ts
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';

export const appConfig = {
  providers: [
    provideHttpClient(
      withInterceptors([authInterceptor, errorInterceptor])
    )
  ]
};
```

## Forms

### Signal Forms (stable, Angular 22)

No provider is needed: import `FormField` (the `[formField]` directive) in the component. The API lives in `@angular/forms/signals` (public API since 22.0.0).

```typescript
import { Component, signal } from '@angular/core';
import { email, form, FormField, required } from '@angular/forms/signals';

interface LoginData {
  email: string;
  password: string;
}

@Component({
  selector: 'app-login',
  imports: [FormField],
  template: `
    <form (submit)="onSubmit($event)">
      <input type="email" [formField]="loginForm.email" />
      <input type="password" [formField]="loginForm.password" />
      <button type="submit">Log in</button>
    </form>
  `
})
export class LoginComponent {
  loginModel = signal<LoginData>({ email: '', password: '' });

  loginForm = form(this.loginModel, (schemaPath) => {
    required(schemaPath.email, { message: 'Email is required' });
    email(schemaPath.email, { message: 'Enter a valid email address' });
    required(schemaPath.password, { message: 'Password is required' });
  });

  onSubmit(event: Event): void {
    event.preventDefault();
    console.log(this.loginModel());
  }
}
```

Source: https://angular.dev/essentials/signal-forms

> For template-driven forms, import `FormsModule` in the component; for Reactive Forms, import `ReactiveFormsModule`.

### Typed Reactive Forms (existing applications)

Reactive Forms remain supported (interop through `SignalFormControl`); prefer Signal Forms for new code.

```typescript
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';

interface UserForm {
  name: FormControl<string>;
  email: FormControl<string>;
  age: FormControl<number | null>;
}

@Component({
  imports: [ReactiveFormsModule],
  // ...
})
export class UserFormComponent {
  private fb = inject(FormBuilder);

  form = this.fb.group<UserForm>({
    name: this.fb.control('', { nonNullable: true, validators: [Validators.required] }),
    email: this.fb.control('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    age: this.fb.control(null)
  });
}
```

## Build and Bundle Analysis

### esbuild Bundle Analyzer

```bash
ng build --stats-json
# Upload dist/my-app/browser-stats.json to https://esbuild.github.io/analyze/
```

### Source Map Explorer

```bash
npm install -D source-map-explorer
ng build --source-map
npx source-map-explorer 'dist/my-app/browser/main-*.js' --no-border-checks
```

## Dev Tools

### Angular DevTools

Install the browser extension:
- [Chrome](https://chrome.google.com/webstore/detail/angular-devtools)
- [Firefox](https://addons.mozilla.org/firefox/addon/angular-devtools/)

### VS Code Extensions

Recommended extensions:

```json
// .vscode/extensions.json
{
  "recommendations": [
    "angular.ng-template",
    "bradlc.vscode-tailwindcss",
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "streetsidesoftware.code-spell-checker",
    "nrwl.angular-console"
  ]
}
```

### VS Code Settings

```json
// .vscode/settings.json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true,
    "source.organizeImports": true
  },
  "[html]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "typescript.preferences.importModuleSpecifier": "non-relative",
  "angular.enable-strict-mode-prompt": false
}
```

## CI/CD Integration

### GitHub Actions

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7

      - name: Setup Node.js
        uses: actions/setup-node@v7
        with:
          node-version: '22'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Lint
        run: npm run lint

      - name: Test
        run: npm run test:ci

      - name: Build
        run: npm run build:prod

      - name: Upload coverage
        uses: codecov/codecov-action@v7
        with:
          files: ./coverage/lcov.info
```

## Summary

Essential Angular tooling:

| Tool | Purpose |
|------|---------|
| Angular CLI | Project management |
| ESLint + Angular ESLint | Code linting |
| Prettier | Code formatting |
| Vitest/Jest | Unit testing |
| Playwright | E2E testing |
| NgRx/Signals | State management |
| esbuild Bundle Analyzer | Bundle analysis |
| Angular DevTools | Debugging |
