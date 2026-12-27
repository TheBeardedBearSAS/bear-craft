# Werkzeuge für Codequalität

## ESLint - Linting für JavaScript/TypeScript

### Vollständige Installation

```bash
npm install -D eslint @eslint/js typescript@~6.0 typescript-eslint
npm install -D @eslint-react/eslint-plugin eslint-plugin-react-hooks eslint-plugin-react-refresh
npm install -D eslint-plugin-jsx-a11y-x eslint-plugin-import-x eslint-import-resolver-typescript
npm install -D eslint-config-prettier @tanstack/eslint-plugin-query
```

> **⚠️ ESLint v10 (2026):** `.eslintrc.*` und `.eslintignore` sind **entfernt**: `eslint.config.mjs` (Flat Config) verwenden.
>
> `eslint-plugin-react`, `eslint-plugin-jsx-a11y` und `eslint-plugin-import` führen ESLint 10 nicht in ihren Peer Dependencies auf (Dezember 2026): `@eslint-react/eslint-plugin`, `eslint-plugin-jsx-a11y-x` und `eslint-plugin-import-x` verwenden. `typescript-eslint` verlangt TypeScript < 6.1: Mit TypeScript 7 schlägt es fehl, daher bei `typescript@~6.0` bleiben.

### eslint.config.mjs — Flat-Config-Konfiguration

```javascript
// eslint.config.mjs (Flat Config, ESLint 10)
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';
import eslintReact from '@eslint-react/eslint-plugin';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import jsxA11y from 'eslint-plugin-jsx-a11y-x';
import importX from 'eslint-plugin-import-x';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import tanstackQuery from '@tanstack/eslint-plugin-query';
import prettier from 'eslint-config-prettier';

export default defineConfig(
  globalIgnores(['dist', 'node_modules', 'coverage']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommendedTypeChecked,
      eslintReact.configs['recommended-type-checked'],
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
      jsxA11y.configs.recommended,
      importX.flatConfigs.recommended,
      importX.flatConfigs.typescript,
      tanstackQuery.configs['flat/recommended'],
      prettier // Immer zuletzt
    ],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname
      }
    },
    settings: {
      'import-x/resolver-next': [createTypeScriptImportResolver({ project: './tsconfig.json' })]
    },
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/prefer-nullish-coalescing': 'error',
      '@typescript-eslint/prefer-optional-chain': 'error',
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/await-thenable': 'error',
      'import-x/no-duplicates': 'error',
      'import-x/no-cycle': 'error',
      'import-x/newline-after-import': 'error',
      'import-x/no-default-export': 'warn',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'prefer-const': 'error',
      eqeqeq: ['error', 'always']
    }
  },
  {
    // Default-Exporte für Seiten und Konfigurationsdateien erlauben
    files: ['**/pages/**/*', '**/app/**/*', '**/*.config.*'],
    rules: { 'import-x/no-default-export': 'off' }
  }
);
```

## Prettier - Code-Formatierung

### Installation

```bash
npm install -D prettier prettier-plugin-tailwindcss
```

### Konfiguration .prettierrc

```json
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "useTabs": false,
  "printWidth": 90,
  "trailingComma": "none",
  "bracketSpacing": true,
  "bracketSameLine": false,
  "arrowParens": "avoid",
  "endOfLine": "lf",
  "quoteProps": "as-needed",
  "jsxSingleQuote": false,
  "proseWrap": "preserve",
  "htmlWhitespaceSensitivity": "css",
  "plugins": ["prettier-plugin-tailwindcss"]
}
```

### .prettierignore

```
node_modules
dist
build
.next
coverage
*.min.js
*.min.css
package-lock.json
pnpm-lock.yaml
yarn.lock
public
```

## Strikte TypeScript-Konfiguration

### tsconfig.json

```json
{
  "compilerOptions": {
    // ========== Strikte Typprüfung ==========
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitThis": true,
    "alwaysStrict": true,

    // ========== Zusätzliche Prüfungen ==========
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": true,
    "allowUnusedLabels": false,
    "allowUnreachableCode": false,

    // ========== Modulauflösung ==========
    "target": "ES2020",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,

    // ========== Emit ==========
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "removeComments": false,
    "noEmit": true,
    "jsx": "react-jsx",

    // ========== Interop-Vorgaben ==========
    "allowSyntheticDefaultImports": true,
    "verbatimModuleSyntax": false,

    // ========== Paths ==========
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"],
      "@/components/*": ["./src/components/*"],
      "@/features/*": ["./src/features/*"],
      "@/hooks/*": ["./src/hooks/*"],
      "@/utils/*": ["./src/utils/*"],
      "@/types/*": ["./src/types/*"],
      "@/services/*": ["./src/services/*"],
      "@/config/*": ["./src/config/*"]
    },

    // ========== Advanced ==========
    "skipLibCheck": true,
    "incremental": true
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist", "build", "**/*.spec.ts", "**/*.test.ts"]
}
```

## Husky - Git Hooks

### Installation

```bash
npm install -D husky lint-staged
npx husky init
```

### Konfiguration .husky/pre-commit

```bash
npx lint-staged
```

### Konfiguration .husky/pre-push

```bash
npm run type-check
npm run test:run
```

### Konfiguration .husky/commit-msg

```bash
npx --no -- commitlint --edit "$1"
```

## Lint-Staged

### Konfiguration .lintstagedrc.cjs

```javascript
module.exports = {
  '*.{ts,tsx}': [
    'eslint --fix',
    'prettier --write',
    () => 'tsc --noEmit' // Typprüfung
  ],
  '*.{json,css,md}': ['prettier --write'],
  '*.{test,spec}.{ts,tsx}': ['vitest run --related']
};
```

## Commitlint - Conventional Commits

### Installation

```bash
npm install -D @commitlint/cli @commitlint/config-conventional
```

### Konfiguration commitlint.config.cjs

```javascript
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      [
        'feat', // Neue Funktion
        'fix', // Fehlerbehebung
        'docs', // Documentation
        'style', // Formatierung, fehlende Semikolons usw.
        'refactor', // Code-Refactoring
        'perf', // Performance-Verbesserung
        'test', // Tests hinzufügen
        'build', // Build-Änderungen
        'ci', // CI-Änderungen
        'chore', // Sonstige Änderungen
        'revert' // Vorherigen Commit zurücknehmen
      ]
    ],
    'type-case': [2, 'always', 'lower-case'],
    'type-empty': [2, 'never'],
    'scope-case': [2, 'always', 'lower-case'],
    'subject-empty': [2, 'never'],
    'subject-full-stop': [2, 'never', '.'],
    'header-max-length': [2, 'always', 100],
    'body-leading-blank': [2, 'always'],
    'footer-leading-blank': [2, 'always']
  }
};
```

### Beispiele für gültige Commits

```bash
feat: add user authentication
feat(auth): implement JWT token validation
fix: resolve memory leak in UserList component
fix(api): handle 404 errors gracefully
docs: update README with installation steps
docs(contributing): add code review guidelines
style: format code with prettier
refactor: extract validation logic to separate hook
perf: optimize bundle size with code splitting
test: add unit tests for useAuth hook
build: upgrade react to v18
ci: add GitHub Actions workflow
chore: update dependencies
revert: revert "feat: add user authentication"
```

## SonarQube / SonarLint

### Konfiguration sonar-project.properties

```properties
# Projektinformationen
sonar.projectKey=my-react-app
sonar.projectName=My React App
sonar.projectVersion=1.0

# Quellcode
sonar.sources=src
sonar.tests=src
sonar.test.inclusions=**/*.test.ts,**/*.test.tsx,**/*.spec.ts,**/*.spec.tsx
sonar.exclusions=**/node_modules/**,**/dist/**,**/build/**,**/coverage/**

# TypeScript
sonar.typescript.lcov.reportPaths=coverage/lcov.info

# Testabdeckung
sonar.coverage.exclusions=**/*.test.ts,**/*.test.tsx,**/*.spec.ts,**/*.spec.tsx,**/*.config.ts,**/test/**

# Code-Duplikate
sonar.cpd.exclusions=**/*.test.ts,**/*.test.tsx

# Encoding
sonar.sourceEncoding=UTF-8
```

## EditorConfig - Einheitlichkeit über alle IDEs

### .editorconfig

```ini
# EditorConfig ist großartig: https://EditorConfig.org

root = true

[*]
charset = utf-8
end_of_line = lf
insert_final_newline = true
trim_trailing_whitespace = true
indent_style = space
indent_size = 2

[*.{ts,tsx,js,jsx,json}]
indent_size = 2

[*.md]
trim_trailing_whitespace = false

[Makefile]
indent_style = tab
```

## VS-Code-Konfiguration

### .vscode/settings.json

```json
{
  // ========== Editor ==========
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit",
    "source.organizeImports": "explicit"
  },
  "editor.tabSize": 2,
  "editor.insertSpaces": true,
  "editor.detectIndentation": false,

  // ========== TypeScript ==========
  "typescript.tsdk": "node_modules/typescript/lib",
  "typescript.enablePromptUseWorkspaceTsdk": true,
  "typescript.preferences.importModuleSpecifier": "non-relative",

  // ========== ESLint ==========
  "eslint.validate": [
    "javascript",
    "javascriptreact",
    "typescript",
    "typescriptreact"
  ],
  "eslint.workingDirectories": ["./"],

  // ========== Files ==========
  "files.eol": "\n",
  "files.trimTrailingWhitespace": true,
  "files.insertFinalNewline": true,
  "files.exclude": {
    "**/.git": true,
    "**/.DS_Store": true,
    "**/node_modules": true,
    "**/dist": true,
    "**/build": true,
    "**/.next": true
  },

  // ========== Search ==========
  "search.exclude": {
    "**/node_modules": true,
    "**/dist": true,
    "**/build": true,
    "**/.next": true,
    "**/coverage": true,
    "**/package-lock.json": true,
    "**/pnpm-lock.yaml": true
  },

  // ========== Spezifische Erweiterungen ==========
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[typescriptreact]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[json]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[markdown]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode",
    "editor.wordWrap": "on"
  }
}
```

### .vscode/extensions.json

```json
{
  "recommendations": [
    "esbenp.prettier-vscode",
    "dbaeumer.vscode-eslint",
    "bradlc.vscode-tailwindcss",
    "usernamehw.errorlens",
    "streetsidesoftware.code-spell-checker",
    "ms-playwright.playwright",
    "orta.vscode-jest",
    "ZixuanChen.vitest-explorer",
    "mikestead.dotenv",
    "christian-kohler.path-intellisense",
    "dsznajder.es7-react-js-snippets"
  ]
}
```

## Skripte der package.json

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",

    "lint": "eslint . --max-warnings 0",
    "lint:fix": "eslint . --fix",

    "format": "prettier --write \"src/**/*.{ts,tsx,json,css,md}\"",
    "format:check": "prettier --check \"src/**/*.{ts,tsx,json,css,md}\"",

    "type-check": "tsc --noEmit",

    "test": "vitest",
    "test:run": "vitest run",
    "test:coverage": "vitest --coverage",

    "quality": "npm run lint && npm run type-check && npm run test:run",

    "prepare": "husky",

    "pre-commit": "lint-staged"
  }
}
```

## CI/CD-Pipeline - GitHub Actions

### .github/workflows/ci.yml

```yaml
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

      - name: Install pnpm
        uses: pnpm/action-setup@v6
        with:
          version: 12

      - name: Setup Node.js
        uses: actions/setup-node@v7
        with:
          node-version: '24'
          cache: 'pnpm'

      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      - name: Lint
        run: pnpm run lint

      - name: Type check
        run: pnpm run type-check

      - name: Format check
        run: pnpm run format:check

      - name: Test
        run: pnpm run test:run

      - name: Test coverage
        run: pnpm run test:coverage

      - name: Upload coverage
        uses: codecov/codecov-action@v7
        with:
          files: ./coverage/lcov.info

      - name: Build
        run: pnpm run build

      - name: E2E tests
        run: pnpm run test:e2e
```

## Qualitäts-Checkliste

### Vor jedem Commit

- [ ] Code mit Prettier formatiert
- [ ] Keine ESLint-Fehler
- [ ] Keine TypeScript-Fehler
- [ ] Tests laufen durch
- [ ] Commit-Nachricht folgt Conventional Commits

### Vor jedem Push

- [ ] Alle Tests laufen durch
- [ ] Ausreichende Abdeckung
- [ ] Build erfolgreich
- [ ] Keine ESLint-Warnungen

### Vor dem Mergen des Pull Requests

- [ ] Code-Review durchgeführt
- [ ] E2E-Tests laufen durch
- [ ] Dokumentation aktualisiert
- [ ] Kein toter Code
- [ ] Performance überprüft

## Qualitätsmetriken

### Goals

- **Testabdeckung**: > 80 %
- **TypeScript Strict**: 100 %
- **ESLint-Warnungen**: 0
- **Build-Größe**: < 500kb (initial)
- **Performance**: Lighthouse > 90

## Conclusion

Qualitätswerkzeuge ermöglichen:

1. ✅ **Konsistenz**: Einheitlicher Code im ganzen Team
2. ✅ **Qualität**: Frühe Fehlererkennung
3. ✅ **Wartbarkeit**: Leicht zu wartender Code
4. ✅ **Produktivität**: Automatisierung wiederkehrender Aufgaben
5. ✅ **Sicherheit**: Mit gutem Gefühl deployen

**Goldene Regel**: Codequalität muss automatisiert und nicht verhandelbar sein.
