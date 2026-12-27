# Herramientas de Calidad - ESLint, TypeScript, Prettier

## Configuración ESLint

### eslint.config.js

ESLint 9 con «flat config»: `eslint-plugin-react`, usado por `eslint-config-expo`, aún no funciona con ESLint 10.

```bash
npm install --save-dev eslint@^9 eslint-config-expo@~58.0.0 eslint-config-prettier prettier
```

```javascript
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier/flat');

module.exports = defineConfig([
  expoConfig,
  prettierConfig,
  { ignores: ['dist/*'] },
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'warn',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },
]);
```

### Scripts de package.json

```json
{
  "scripts": {
    "lint": "eslint .",
    "lint:fix": "eslint . --fix",
    "type-check": "tsc --noEmit",
    "format": "prettier --write \"**/*.{js,jsx,ts,tsx,json,md}\"",
    "format:check": "prettier --check \"**/*.{js,jsx,ts,tsx,json,md}\""
  }
}
```

---

## Configuración Prettier

### .prettierrc.js

```javascript
module.exports = {
  semi: true,
  trailingComma: 'es5',
  singleQuote: true,
  printWidth: 100,
  tabWidth: 2,
  arrowParens: 'always',
};
```

---

## TypeScript

### Beneficios del Modo Estricto

- Detectar errores en tiempo de compilación
- Mejor autocompletado del IDE
- Refactorización más segura
- Código auto-documentado

---

## Pre-commit Hooks

### Configuración Husky

```bash
npm install --save-dev husky lint-staged
npx husky init
```

### .husky/pre-commit

```bash
npx lint-staged
```

### package.json

```json
{
  "lint-staged": {
    "*.{js,jsx,ts,tsx}": [
      "eslint --fix",
      "prettier --write"
    ],
    "*.{json,md}": [
      "prettier --write"
    ]
  }
}
```

---

## Checklist Herramientas de Calidad

- [ ] ESLint configurado y 0 errores
- [ ] Prettier auto-format activado
- [ ] TypeScript modo estricto
- [ ] Husky pre-commit hooks
- [ ] Scripts npm para lint/format
- [ ] CI/CD verifica calidad

---

**La calidad del código comienza con las herramientas adecuadas.**
