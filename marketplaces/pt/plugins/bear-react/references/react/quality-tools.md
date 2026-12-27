# Ferramentas de Qualidade de Código

## ESLint - Linting JavaScript/TypeScript

### Instalação Completa

```bash
npm install -D eslint @eslint/js typescript@~6.0 typescript-eslint
npm install -D @eslint-react/eslint-plugin eslint-plugin-react-hooks eslint-plugin-react-refresh
npm install -D eslint-plugin-jsx-a11y-x eslint-plugin-import-x eslint-import-resolver-typescript
npm install -D eslint-config-prettier @tanstack/eslint-plugin-query
```

> **⚠️ ESLint v10 (2026):** `.eslintrc.*` e `.eslintignore` foram **removidos**: usar `eslint.config.mjs` (flat config).
>
> `eslint-plugin-react`, `eslint-plugin-jsx-a11y` e `eslint-plugin-import` não declaram ESLint 10 nas peer dependencies (dezembro de 2026): usar `@eslint-react/eslint-plugin`, `eslint-plugin-jsx-a11y-x` e `eslint-plugin-import-x`. `typescript-eslint` exige TypeScript < 6.1: falha com TypeScript 7, manter `typescript@~6.0`.

### eslint.config.mjs — Configuração Flat Config

```javascript
// eslint.config.mjs (configuração «flat», ESLint 10)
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
      prettier // Sempre por último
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
    // Permitir exports default em páginas e arquivos de configuração
    files: ['**/pages/**/*', '**/app/**/*', '**/*.config.*'],
    rules: { 'import-x/no-default-export': 'off' }
  }
);
```

## Prettier - Formatação de Código

### Instalação

```bash
npm install -D prettier prettier-plugin-tailwindcss
```

### Configuração .prettierrc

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

## Configuração Rigorosa do TypeScript

### tsconfig.json

```json
{
  "compilerOptions": {
    // ========== Verificacao Rigorosa de Tipos ==========
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitThis": true,
    "alwaysStrict": true,

    // ========== Verificacoes Adicionais ==========
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": true,
    "allowUnusedLabels": false,
    "allowUnreachableCode": false,

    // ========== Resolucao de Modulos ==========
    "target": "ES2020",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,

    // ========== Emissao ==========
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "removeComments": false,
    "noEmit": true,
    "jsx": "react-jsx",

    // ========== Restricoes de Interoperabilidade ==========
    "allowSyntheticDefaultImports": true,
    "verbatimModuleSyntax": false,

    // ========== Caminhos ==========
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

    // ========== Avancado ==========
    "skipLibCheck": true,
    "incremental": true
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist", "build", "**/*.spec.ts", "**/*.test.ts"]
}
```

## Husky - Git Hooks

### Instalação

```bash
npm install -D husky lint-staged
npx husky init
```

### Configuração .husky/pre-commit

```bash
npx lint-staged
```

### Configuração .husky/pre-push

```bash
npm run type-check
npm run test:run
```

### Configuração .husky/commit-msg

```bash
npx --no -- commitlint --edit "$1"
```

## Lint-Staged

### Configuração .lintstagedrc.cjs

```javascript
module.exports = {
  '*.{ts,tsx}': [
    'eslint --fix',
    'prettier --write',
    () => 'tsc --noEmit' // Verificação de tipos
  ],
  '*.{json,css,md}': ['prettier --write'],
  '*.{test,spec}.{ts,tsx}': ['vitest run --related']
};
```

## Commitlint - Conventional Commits

### Instalação

```bash
npm install -D @commitlint/cli @commitlint/config-conventional
```

### Configuração commitlint.config.cjs

```javascript
module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'type-enum': [
      2,
      'always',
      [
        'feat', // Nova funcionalidade
        'fix', // Correção de bug
        'docs', // Documentação
        'style', // Formatação, ponto e virgula faltando, etc
        'refactor', // Refatoração de código
        'perf', // Melhoria de performance
        'test', // Adição de testes
        'build', // Mudanças no build
        'ci', // Mudanças no CI
        'chore', // Outras mudanças
        'revert' // Reverter commit anterior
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

### Exemplos de Commits Validos

```bash
feat: adicionar autenticacao de usuario
feat(auth): implementar validacao de token JWT
fix: resolver vazamento de memoria no componente UserList
fix(api): tratar erros 404 graciosamente
docs: atualizar README com passos de instalacao
docs(contributing): adicionar diretrizes de revisao de codigo
style: formatar codigo com prettier
refactor: extrair logica de validacao para hook separado
perf: otimizar tamanho do bundle com code splitting
test: adicionar testes unitarios para hook useAuth
build: atualizar react para v18
ci: adicionar workflow do GitHub Actions
chore: atualizar dependencias
revert: reverter "feat: adicionar autenticacao de usuario"
```

## SonarQube / SonarLint

### Configuração sonar-project.properties

```properties
# Informações do Projeto
sonar.projectKey=meu-app-react
sonar.projectName=Meu App React
sonar.projectVersion=1.0

# Código Fonte
sonar.sources=src
sonar.tests=src
sonar.test.inclusions=**/*.test.ts,**/*.test.tsx,**/*.spec.ts,**/*.spec.tsx
sonar.exclusions=**/node_modules/**,**/dist/**,**/build/**,**/coverage/**

# TypeScript
sonar.typescript.lcov.reportPaths=coverage/lcov.info

# Cobertura de Código
sonar.coverage.exclusions=**/*.test.ts,**/*.test.tsx,**/*.spec.ts,**/*.spec.tsx,**/*.config.ts,**/test/**

# Duplicação de Código
sonar.cpd.exclusions=**/*.test.ts,**/*.test.tsx

# Codificação
sonar.sourceEncoding=UTF-8
```

## EditorConfig - Consistência entre IDEs

### .editorconfig

```ini
# EditorConfig e incrivel: https://EditorConfig.org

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

## Configuração do VS Code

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

  // ========== Arquivos ==========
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

  // ========== Pesquisa ==========
  "search.exclude": {
    "**/node_modules": true,
    "**/dist": true,
    "**/build": true,
    "**/.next": true,
    "**/coverage": true,
    "**/package-lock.json": true,
    "**/pnpm-lock.yaml": true
  },

  // ========== Extensoes especificas ==========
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

## Scripts do Package.json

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

## Pipeline CI/CD - GitHub Actions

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

      - name: Instalar pnpm
        uses: pnpm/action-setup@v6
        with:
          version: 12

      - name: Configurar Node.js
        uses: actions/setup-node@v7
        with:
          node-version: '24'
          cache: 'pnpm'

      - name: Instalar dependencias
        run: pnpm install --frozen-lockfile

      - name: Lint
        run: pnpm run lint

      - name: Verificar tipos
        run: pnpm run type-check

      - name: Verificar formatacao
        run: pnpm run format:check

      - name: Testes
        run: pnpm run test:run

      - name: Cobertura de testes
        run: pnpm run test:coverage

      - name: Upload de cobertura
        uses: codecov/codecov-action@v7
        with:
          files: ./coverage/lcov.info

      - name: Build
        run: pnpm run build

      - name: Testes E2E
        run: pnpm run test:e2e
```

## Checklist de Qualidade

### Antes de Cada Commit

- [ ] Código formatado com Prettier
- [ ] Sem erros de ESLint
- [ ] Sem erros de TypeScript
- [ ] Testes passando
- [ ] Mensagem de commit segue Conventional Commits

### Antes de Cada Push

- [ ] Todos os testes passando
- [ ] Cobertura suficiente
- [ ] Build bem-sucedido
- [ ] Sem warnings de ESLint

### Antes de Merge de Pull Request

- [ ] Código revisado
- [ ] Testes E2E passando
- [ ] Documentação atualizada
- [ ] Sem código morto
- [ ] Performance verificada

## Métricas de Qualidade

### Objetivos

- **Cobertura de Testes**: > 80%
- **TypeScript estrito**: 100%
- **Warnings de ESLint**: 0
- **Tamanho do Build**: < 500kb (inicial)
- **Desempenho**: Lighthouse > 90

## Conclusão

As ferramentas de qualidade permitem:

1. ✅ **Consistência**: Código uniforme em toda a equipe
2. ✅ **Qualidade**: Detecção precoce de erros
3. ✅ **Manutenção**: Código fácil de manter
4. ✅ **Produtividade**: Automação de tarefas repetitivas
5. ✅ **Confiança**: Deploy com confiança

**Regra de ouro**: A qualidade do código deve ser automatizada e inegociável.
