# Qualitätswerkzeuge - ESLint, TypeScript, Prettier

## ESLint-Konfiguration

### eslint.config.js

ESLint 9 mit Flat Config: Das von `eslint-config-expo` genutzte `eslint-plugin-react` läuft noch nicht mit ESLint 10.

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

### Skripte in package.json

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

## Prettier-Konfiguration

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

### Vorteile des Strict Mode

- Fehler werden zur Kompilierzeit erkannt
- Bessere Autovervollständigung in der IDE
- Sichereres Refactoring
- Selbstdokumentierender Code

---

## Pre-commit Hooks

### Husky einrichten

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

## Checkliste Qualitätswerkzeuge

- [ ] ESLint konfiguriert und 0 errors
- [ ] Prettier-Autoformatierung aktiviert
- [ ] TypeScript Strict Mode
- [ ] Husky pre-commit hooks
- [ ] npm-Skripte für lint/format
- [ ] CI/CD prüft die Qualität

---

**Codequalität beginnt mit den richtigen Werkzeugen.**
