# Ferramentas de qualidade - ESLint, TypeScript, Prettier

## Configuração ESLint

### eslint.config.js

ESLint 9 com «flat config»: o `eslint-plugin-react`, usado pelo `eslint-config-expo`, ainda não funciona com o ESLint 10.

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

### Scripts package.json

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

## Configuração Prettier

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

### Benefícios do Strict Mode

- Capturar erros em tempo de compilação
- Melhor autocomplete da IDE
- Refatoração mais segura
- Código auto-documentado

---

## Pre-commit Hooks

### Configuração Husky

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

## Checklist de ferramentas de qualidade

- [ ] ESLint configurado e 0 erros
- [ ] Prettier auto-format ativado
- [ ] Modo strict do TypeScript
- [ ] Husky pre-commit hooks
- [ ] Scripts npm para lint/format
- [ ] O CI/CD verifica a qualidade

---

**A qualidade do código começa com as ferramentas certas.**
