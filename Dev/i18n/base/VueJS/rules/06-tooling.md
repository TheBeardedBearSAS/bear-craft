# Vue.js Tooling

## Major Migrations

### Vue Router 4 → 5

No breaking change without file-based routing: upgrade without code changes (only the IIFE build no longer bundles `@vue/devtools-api`). Users of `unplugin-vue-router` must change their imports: it was merged into `vue-router` (`vue-router/vite` plugin, see File-Based Routing below), and the experimental data loaders move to `vue-router/experimental`. Source: https://router.vuejs.org/guide/migration/v4-to-v5.html

### Vite 5 → 8

- Vite 6 adds the Environment API (client, SSR, edge in one config): optional.
- Vite 8 bundles with Rolldown and transforms with Oxc: `build.rollupOptions` is deprecated, use `build.rolldownOptions`; the object form of `manualChunks` is removed. Source: https://vite.dev/guide/migration

## Build Tool: Vite

### Configuration

```typescript
// vite.config.ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [
    vue(), // defineModel and props destructure are stable since 3.4 / 3.5: no flag needed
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

> **Vite 8 / Rolldown (default):** The object form of `manualChunks` is **removed** (not supported); the function form is deprecated. Use `build.rolldownOptions.output.codeSplitting.groups`.
> **Vite 7 / Rolldown disabled (legacy):** use `build.rollupOptions.output.manualChunks` — `// Only if Rolldown is explicitly disabled`.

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

> ESLint 9 reached end of life on 6 August 2026: use ESLint 10 (flat config only). `withVueTs` exists since `@vue/eslint-config-typescript` 14.9. `typescript-eslint` requires TypeScript < 6.1: stay on TypeScript 6 even though TypeScript 7 is released.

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

> Since pnpm 11, these settings are ignored in `.npmrc` (reserved for auth and registry): put them in `pnpm-workspace.yaml`. Source: https://pnpm.io/settings

### Common Commands

```bash
# Install dependencies
pnpm install

# Add dependency
pnpm add vue-router pinia @vue/devtools-api

# Add dev dependency
pnpm add -D vitest @vue/test-utils

# Update dependencies
pnpm update

# Run scripts
pnpm dev
pnpm build
pnpm test
```

## Vue Router 5 — File-Based Routing (optional)

Vue Router 5 introduces optional **file-based routing** via the `vue-router/vite` plugin, shipped with `vue-router` (`unplugin-vue-router` was merged into it: no extra dependency):

```typescript
// vite.config.ts
import VueRouter from 'vue-router/vite';

export default defineConfig({
  plugins: [
    VueRouter({ /* options */ }),
    Vue(),
  ],
});
```

```typescript
// src/main.ts — routes generated from src/pages
import { createRouter, createWebHistory } from 'vue-router';
import { routes } from 'vue-router/auto-routes';

const router = createRouter({ history: createWebHistory(), routes });
```

> Files in `src/pages/` are automatically mapped to routes. `routes` from `vue-router/auto-routes` replaces the manual route array.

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
