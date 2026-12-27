# Quality Tools - ESLint, TypeScript, Prettier

## ESLint Configuration

### eslint.config.js

ESLint 9 en « flat config » : `eslint-plugin-react`, utilisé par `eslint-config-expo`, ne fonctionne pas encore avec ESLint 10.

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

### package.json scripts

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

## Prettier Configuration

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

### Strict Mode Benefits

- Catch errors at compile time
- Better IDE autocomplete
- Safer refactoring
- Self-documenting code

---

## Pre-commit Hooks

### Husky Setup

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

## Checklist Quality Tools

- [ ] ESLint configuré et 0 errors
- [ ] Prettier auto-format activé
- [ ] TypeScript strict mode
- [ ] Husky pre-commit hooks
- [ ] Scripts npm pour lint/format
- [ ] CI/CD checks quality

---

**La qualité du code commence par les bons outils.**
