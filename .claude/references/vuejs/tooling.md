# Vue.js Tooling

## Migrations majeures

### Vue Router 4 → 5

Vue Router 5 n'introduit **aucun breaking change** pour qui vient de la v4 sans file-based routing : la mise à jour se fait sans modification de code (seule exception : le build iife n'inclut plus `@vue/devtools-api`). Les `onBeforeRouteLeave` / `onBeforeRouteUpdate` et `createRouter` / `createWebHistory` restent inchangés. Les utilisateurs d'`unplugin-vue-router` doivent changer leurs imports (voir plus bas). Les **data loaders** (expérimentaux) s'importent depuis `vue-router/experimental` (ex. `unplugin-vue-router/data-loaders/*` → `vue-router/experimental`). Source : https://router.vuejs.org/guide/migration/v4-to-v5.html


#### Vue Router 5 — File-Based Routing (nouveau)

Vue Router 5 introduit le **file-based routing** optionnel via le plugin `vue-router/vite`, inclus dans `vue-router` (`unplugin-vue-router` y a été fusionné : aucune dépendance à ajouter) :

```typescript
// vite.config.ts
import VueRouter from 'vue-router/vite';

export default defineConfig({
  plugins: [
    VueRouter({
      routesFolder: 'src/pages',  // Convention : src/pages → routes
    }),
    Vue(),
  ],
});
```

```
src/pages/
├── index.vue          → /
├── about.vue          → /about
├── users/
│   ├── index.vue      → /users
│   └── [id].vue       → /users/:id
└── [...404].vue       → /* (404)
```

```typescript
// main.ts — routes générées depuis src/pages
import { createRouter, createWebHistory } from 'vue-router';
import { routes } from 'vue-router/auto-routes';

const router = createRouter({ history: createWebHistory(), routes });
```

**Avantages :** routes type-safe (`useRoute()` retourne le type précis), zéro configuration manuelle, hot reload des routes. Compatible avec `definePage()` pour les meta-données.

Référence : https://router.vuejs.org/guide/migration/ | https://router.vuejs.org/file-based-routing/

### Vite 5 → 8

- **Vite 6 (Environment API)** : nouvelle API multi-environment (`createEnvironment`) pour orchestrer client, SSR et edge dans un seul `vite.config`. Optionnel et rétrocompatible.
- **Vite 8 (Rolldown bundler par défaut)** : Rolldown (port Rust de Rollup) remplace Rollup en bundler prod ; Oxc remplace esbuild pour la transformation. Build 3-5× plus rapide, sortie identique. `build.rollupOptions` est **déprécié** depuis Vite 8 : utiliser `build.rolldownOptions`.

Référence : https://vite.dev/blog/

## Build Tool: Vite

### Configuration

```typescript
// vite.config.ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [
    vue(),
    // Vue 3.4+ : defineModel et props destructuring stables, plus besoin de flag
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
  build: {
    target: 'esnext',
    sourcemap: true,
    // Vite 8 / Rolldown (default): object form of manualChunks removed — use codeSplitting.groups
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'vue-vendor', test: /node_modules\/(vue|pinia|vue-router)/ },
          ],
        },
      },
    },
  },
})
```

> **Vite 8 / Rolldown (défaut) :** la forme objet de `manualChunks` est **supprimée** (non supportée) ; la forme fonction est dépréciée. Utiliser `build.rolldownOptions.output.codeSplitting.groups`.
> **Vite 7 / Rolldown désactivé (legacy) :** utiliser `build.rollupOptions.output.manualChunks` — `// Only if Rolldown is explicitly disabled`.

### Environment Variables

```bash
# .env
VITE_APP_TITLE=My App
VITE_API_URL=http://localhost:8000

# .env.production
VITE_APP_TITLE=My App
VITE_API_URL=https://api.example.com
```

```typescript
// Usage in code
const apiUrl = import.meta.env.VITE_API_URL
const isDev = import.meta.env.DEV
const isProd = import.meta.env.PROD
```

## Linting: ESLint

### Configuration

```bash
pnpm add -D eslint @eslint/js eslint-plugin-vue @vue/eslint-config-typescript typescript@~6.0
```

```javascript
// eslint.config.js (Flat config - ESLint 10)
import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import { withVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import { globalIgnores } from 'eslint/config'

export default withVueTs(
  globalIgnores(['dist/**', 'coverage/**', '**/*.d.ts']),
  js.configs.recommended,
  pluginVue.configs['flat/recommended'],
  vueTsConfigs.recommended,
  {
    files: ['**/*.{ts,tsx,vue}'],
    rules: {
      // Vue specific
      'vue/multi-word-component-names': 'error',
      'vue/component-api-style': ['error', ['script-setup']],
      'vue/define-macros-order': ['error', {
        order: ['defineProps', 'defineEmits', 'defineModel'],
      }],
      'vue/block-order': ['error', {
        order: ['script', 'template', 'style'],
      }],
      'vue/define-emits-declaration': ['error', 'type-based'],
      'vue/define-props-declaration': ['error', 'type-based'],
      'vue/no-deprecated-model-definition': 'error', // forbids the Vue 2 `model` option

      // TypeScript
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/no-unused-vars': ['error', {
        argsIgnorePattern: '^_'
      }],

      // General
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'no-debugger': 'warn',
    },
  },
)
```

> ESLint 9 est en fin de vie depuis le 6 août 2026 : utiliser ESLint 10 (flat config uniquement). `withVueTs` existe depuis `@vue/eslint-config-typescript` 14.9. `typescript-eslint` exige TypeScript < 6.1 : rester en TypeScript 6 même si TypeScript 7 est publié.

### Package.json Scripts

```json
{
  "scripts": {
    "lint": "eslint .",
    "lint:fix": "eslint . --fix"
  }
}
```

## Formatting: Prettier

### Configuration

```json
// .prettierrc
{
  "semi": false,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 100,
  "bracketSpacing": true,
  "arrowParens": "avoid",
  "endOfLine": "lf",
  "vueIndentScriptAndStyle": false,
  "singleAttributePerLine": true
}
```

```json
// .prettierignore
dist
node_modules
*.md
pnpm-lock.yaml
```

## Type Checking: vue-tsc

### Configuration

```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ESNext",
    "useDefineForClassFields": true,
    "module": "ESNext",
    "lib": ["ESNext", "DOM", "DOM.Iterable"],
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "preserve",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src/**/*.ts", "src/**/*.tsx", "src/**/*.vue"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

### Scripts

```json
{
  "scripts": {
    "type-check": "vue-tsc --noEmit",
    "type-check:watch": "vue-tsc --noEmit --watch"
  }
}
```

## IDE Configuration

### VS Code Extensions

```json
// .vscode/extensions.json
{
  "recommendations": [
    "Vue.volar",
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "bradlc.vscode-tailwindcss",
    "antfu.vite"
  ]
}
```

### VS Code Settings

```json
// .vscode/settings.json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "[vue]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  },
  "typescript.tsdk": "node_modules/typescript/lib"
}
```

## Package Manager: pnpm (Recommended)

### Configuration

```yaml
# pnpm-workspace.yaml
shamefullyHoist: true
strictPeerDependencies: false
autoInstallPeers: true
```

> Depuis pnpm 11, ces réglages sont ignorés dans `.npmrc` (réservé à l'authentification et au registre) : les placer dans `pnpm-workspace.yaml`. Source : https://pnpm.io/settings

### Common Commands

```bash
# Install dependencies
pnpm install

# Add dependency
pnpm add vue-router pinia

# Add dev dependency
pnpm add -D vitest @vue/test-utils

# Update dependencies
pnpm update

# Run scripts
pnpm dev
pnpm build
pnpm test
```

## Project Scripts

### Recommended package.json

```json
{
  "name": "vue-project",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "run-p type-check \"build-only {@}\" --",
    "build-only": "vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:unit": "vitest --run",
    "test:coverage": "vitest --coverage",
    "test:e2e": "playwright test",
    "type-check": "vue-tsc --noEmit -p tsconfig.json --composite false",
    "lint": "eslint .",
    "lint:fix": "eslint . --fix",
    "format": "prettier --write src/",
    "format:check": "prettier --check src/",
    "prepare": "husky"
  },
  "dependencies": {
    "vue": "^3.5.0",
    "vue-router": "^5.0.0",
    "pinia": "^4.0.0",
    "@vue/devtools-api": "^8.0.0"
  },
  "devDependencies": {
    "@eslint/js": "^10.0.0",
    "@playwright/test": "^1.65.0",
    "@types/node": "^22.12.0",
    "@vitejs/plugin-vue": "^6.0.0",
    "@vitest/coverage-v8": "^5.1.0",
    "@vue/eslint-config-typescript": "^14.9.0",
    "@vue/test-utils": "^2.6.0",
    "eslint": "^10.0.0",
    "eslint-plugin-vue": "^10.0.0",
    "husky": "^9.0.0",
    "jsdom": "^31.0.0",
    "lint-staged": "^17.0.0",
    "npm-run-all2": "^9.0.0",
    "prettier": "^3.0.0",
    "typescript": "~6.0.0",
    "vite": "^8.3.7",
    "vitest": "^5.1.0",
    "vue-tsc": "^3.4.0"
  }
}
```

## Git Hooks: Husky + lint-staged

### Setup

```bash
pnpm add -D husky lint-staged
pnpm exec husky init
```
> **Husky >=9** is assumed (default when installing without a pinned version). `husky install` was removed in v9 — use `husky init` for first-time setup and `"prepare": "husky"` in package.json.

### Configuration

```json
// package.json
{
  "lint-staged": {
    "*.{js,jsx,ts,tsx,vue}": [
      "eslint --fix",
      "prettier --write"
    ],
    "*.{css,scss,md,json}": [
      "prettier --write"
    ]
  }
}
```

```bash
# .husky/pre-commit  (Husky v9 — no wrapper sourcing needed)
pnpm lint-staged
```

```bash
# .husky/pre-push  (Husky v9 — no wrapper sourcing needed)
pnpm type-check
pnpm test:unit
```

## Volar Configuration

### Explicit Component Types

```typescript
// env.d.ts
/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}
```

## DevTools

### Vue DevTools (Browser Extension)

- Inspect component hierarchy
- Edit component state
- Track Pinia stores
- Monitor router navigation
- Timeline for events and performance

### Vite Plugin for DevTools

```typescript
// vite.config.ts
import VueDevTools from 'vite-plugin-vue-devtools'

export default defineConfig({
  plugins: [
    vue(),
    VueDevTools(),
  ],
})
```

---

## Claude Code LSP Plugin

The LSP plugin gives Claude structural code understanding via the Language Server Protocol: automatic diagnostics after each edit, go-to-definition, find references, and type information on hover.

### Capabilities

| Capability | Description |
|------------|-------------|
| **Automatic diagnostics** | TypeScript errors and warnings detected after each modification |
| **Go to Definition** | Navigate to the exact definition of a symbol |
| **Find References** | All usages of a symbol across the project |
| **Hover** | Type information and documentation |
| **Workspace Symbols** | Search symbols across the entire project |
| **Call Hierarchy** | Trace incoming/outgoing calls |

### Installation

```bash
# 1. Install the language server
npm install -g @vtsls/language-server typescript

# 2. Install the Claude Code plugin (official marketplace)
/plugins install typescript-lsp@claude-plugins-official
```

### Benefits for Vue.js

- Real-time TypeScript diagnostics in `.vue` SFC files
- Navigation through Composition API composables and Pinia stores
- Template type checking with Vue language features
- Accurate prop and emit type inference
