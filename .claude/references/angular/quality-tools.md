# Angular Quality Tools

**Version documentée :** Angular 22 (stable, sorti le 03/06/2026)

## Static Analysis

### TypeScript Strict Mode

Enable all strict options in `tsconfig.json`:

```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitThis": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "noPropertyAccessFromIndexSignature": true
  },
  "angularCompilerOptions": {
    "strictTemplates": true,
    "strictInjectionParameters": true,
    "strictInputAccessModifiers": true
  }
}
```

### Angular Compiler Checks

```json
{
  "angularCompilerOptions": {
    "strictTemplates": true,
    "strictInjectionParameters": true,
    "strictInputAccessModifiers": true,
    "extendedDiagnostics": {
      "checks": {
        "invalidBananaInBox": "error",
        "nullishCoalescingNotNullable": "warning",
        "textAttributeNotBinding": "error"
      }
    }
  }
}
```

## ESLint Configuration

### Installation

```bash
ng add angular-eslint
npm install -D @ngrx/eslint-plugin eslint-plugin-rxjs-x eslint-plugin-import-x
```

`eslint-plugin-rxjs` only supports ESLint 8 and `eslint-plugin-ngrx` is deprecated: use `eslint-plugin-rxjs-x` and `@ngrx/eslint-plugin`.

### Recommended Rules

```javascript
// eslint.config.js (ESLint 10)
// @ts-check
const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
const ngrx = require('@ngrx/eslint-plugin'); // only if the project uses NgRx
const rxjsX = require('eslint-plugin-rxjs-x').default;
const importX = require('eslint-plugin-import-x');

module.exports = defineConfig([
  {
    files: ['**/*.ts'],
    languageOptions: { parserOptions: { projectService: true } },
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      angular.configs.tsRecommended, // prefer-on-push, prefer-standalone, prefer-inject...
      ngrx.configs.signals,
      rxjsX.configs.recommended
    ],
    plugins: { 'import-x': importX },
    processor: angular.processInlineTemplates,
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/prefer-readonly': 'error',
      '@typescript-eslint/explicit-function-return-type': ['warn', {
        allowExpressions: true,
        allowTypedFunctionExpressions: true
      }],
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/await-thenable': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
      'import-x/order': ['error', {
        groups: ['builtin', 'external', 'internal', 'parent', 'sibling', 'type'],
        'newlines-between': 'always',
        alphabetize: { order: 'asc' }
      }]
    }
  },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {
      '@angular-eslint/template/button-has-type': 'error',
      '@angular-eslint/template/prefer-control-flow': 'error',
      '@angular-eslint/template/no-any': 'error',
      '@angular-eslint/template/no-duplicate-attributes': 'error',
      '@angular-eslint/template/no-interpolation-in-attributes': 'error'
    }
  }
]);
```

## Prettier Configuration

### Setup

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

## Stylelint for SCSS

### Setup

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
    "max-nesting-depth": 3,
    "selector-max-compound-selectors": 4,
    "declaration-block-no-duplicate-properties": true,
    "no-duplicate-selectors": true,
    "scss/at-rule-no-unknown": [true, {
      "ignoreAtRules": ["tailwind", "apply", "layer", "screen"]
    }]
  }
}
```

## Code Coverage

### Configuration

**vitest.config.ts** (AnalogJS setup; with `@angular/build:unit-test`, use `coverageThresholds` in `angular.json`) (for Vitest)
```typescript
export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov', 'json'],
      include: ['src/app/**/*.ts'],
      exclude: [
        'src/app/**/*.module.ts',
        'src/app/**/*.routes.ts',
        'src/app/**/*.spec.ts',
        'src/app/**/*.mock.ts',
        'src/main.ts',
        'src/polyfills.ts'
      ],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 75,
        statements: 80
      }
    }
  }
});
```

### Coverage Badges

```yaml
# .github/workflows/ci.yml
- name: Upload coverage to Codecov
  uses: codecov/codecov-action@v7
  with:
    files: ./coverage/lcov.info
    fail_ci_if_error: true
```

## Bundle Analysis

### esbuild Bundle Analyzer

```bash
ng build --stats-json
# Upload dist/my-app/browser-stats.json to https://esbuild.github.io/analyze/
```

### Source Map Explorer

```bash
npm install -D source-map-explorer
```

```json
{
  "scripts": {
    "build:sourcemap": "ng build --source-map",
    "explore": "source-map-explorer 'dist/my-app/browser/main-*.js' --no-border-checks"
  }
}
```

### Budget Configuration

```json
// angular.json
{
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
        },
        {
          "type": "anyScript",
          "maximumWarning": "100kb",
          "maximumError": "200kb"
        }
      ]
    }
  }
}
```

## Pre-commit Hooks

### Husky + lint-staged

```bash
npm install -D husky lint-staged
npx husky init
```

**.husky/pre-commit**
```bash
npx lint-staged
```

**lint-staged.config.js**
```javascript
export default {
  '*.{ts,html}': ['eslint --fix', 'prettier --write'],
  '*.scss': ['stylelint --fix', 'prettier --write'],
  '*.{json,md}': 'prettier --write'
};
```

### Commitlint

```bash
npm install -D @commitlint/cli @commitlint/config-conventional
```

**commitlint.config.js**
```javascript
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [2, 'always', [
      'feat', 'fix', 'docs', 'style', 'refactor',
      'perf', 'test', 'build', 'ci', 'chore', 'revert'
    ]],
    'scope-enum': [1, 'always', [
      'core', 'shared', 'auth', 'users', 'dashboard', 'config'
    ]],
    'subject-case': [2, 'always', 'lower-case'],
    'subject-max-length': [2, 'always', 72]
  }
};
```

**.husky/commit-msg**
```bash
npx --no -- commitlint --edit "$1"
```

## CI/CD Integration

### GitHub Actions

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  quality:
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

      - name: Type check
        run: npx tsc --noEmit

      - name: Lint
        run: npm run lint

      - name: Stylelint
        run: npm run lint:styles

      - name: Unit tests
        run: npm run test:ci

      - name: Build
        run: npm run build:prod

      - name: Upload coverage
        uses: codecov/codecov-action@v7
        with:
          files: ./coverage/lcov.info

  e2e:
    runs-on: ubuntu-latest
    needs: quality
    steps:
      - uses: actions/checkout@v7

      - name: Setup Node.js
        uses: actions/setup-node@v7
        with:
          node-version: '22'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Playwright install
        run: npx playwright install --with-deps chromium

      - name: Playwright run
        run: npm run e2e
```

## Security Scanning

### npm audit

```json
{
  "scripts": {
    "security": "npm audit --omit=dev --audit-level=moderate",
    "security:fix": "npm audit fix"
  }
}
```

### OWASP Dependency Check

```yaml
# .github/workflows/security.yml
- name: OWASP Dependency Check
  uses: dependency-check/Dependency-Check_Action@main
  with:
    project: 'my-angular-app'
    path: '.'
    format: 'HTML'
```

## Quality Metrics Dashboard

### SonarQube Integration

**sonar-project.properties**
```properties
sonar.projectKey=my-angular-app
sonar.projectName=My Angular App
sonar.sources=src
sonar.tests=src
sonar.test.inclusions=**/*.spec.ts
sonar.exclusions=**/node_modules/**,**/*.spec.ts
sonar.typescript.lcov.reportPaths=coverage/lcov.info
sonar.javascript.lcov.reportPaths=coverage/lcov.info
```

## NPM Scripts Summary

```json
{
  "scripts": {
    "start": "ng serve",
    "build": "ng build",
    "build:prod": "ng build --configuration=production",
    "build:stats": "ng build --stats-json",

    "test": "ng test",
    "test:ci": "ng test --no-watch --coverage",
    "test:watch": "ng test --watch",
    "e2e": "playwright test",
    "e2e:ui": "playwright test --ui",

    "lint": "ng lint",
    "lint:fix": "ng lint --fix",
    "lint:styles": "stylelint 'src/**/*.scss'",
    "lint:styles:fix": "stylelint 'src/**/*.scss' --fix",

    "format": "prettier --write 'src/**/*.{ts,html,scss,json}'",
    "format:check": "prettier --check 'src/**/*.{ts,html,scss,json}'",

    "type-check": "tsc --noEmit",

    "explore": "source-map-explorer 'dist/my-app/browser/main-*.js' --no-border-checks",

    "security": "npm audit --omit=dev --audit-level=moderate",

    "quality": "npm run lint && npm run lint:styles && npm run type-check && npm run test:ci",
    "prepare": "husky"
  }
}
```

## Quality Checklist

- [ ] TypeScript strict mode enabled
- [ ] Angular strict templates enabled
- [ ] ESLint configured with Angular rules
- [ ] Prettier configured
- [ ] Stylelint configured for SCSS
- [ ] Test coverage > 80%
- [ ] Bundle budgets configured
- [ ] Pre-commit hooks (Husky + lint-staged)
- [ ] Commit message validation (Commitlint)
- [ ] CI/CD pipeline configured
- [ ] Security scanning enabled
- [ ] Code coverage reporting
