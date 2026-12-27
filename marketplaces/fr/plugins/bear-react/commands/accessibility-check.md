---
description: Audit d'accessibilité
---

# Audit d'accessibilité

Réaliser un audit d'accessibilité (a11y) complet de l'application React.

## Ce que fait cette commande

1. **Analyse d'accessibilité**
   - Détecter les problèmes a11y des composants
   - Vérifier les labels ARIA
   - Vérifier le HTML sémantique
   - Tester la navigation au clavier
   - Vérifier les contrastes de couleurs

2. **Outils utilisés**
   - eslint-plugin-jsx-a11y-x
   - axe-core
   - Lighthouse
   - React DevTools

3. **Rapport généré**
   - Liste des violations a11y
   - Niveau de sévérité (critique, sérieux, modéré, mineur)
   - Recommandations actionnables
   - Exemples de code pour les corrections

## Comment utiliser

```bash
# Lancer l'audit d'accessibilité
npm run a11y:check

# Ou avec pnpm
pnpm a11y:check
```

## Mode Plan

> Le mode plan s'active automatiquement lorsque le périmètre couvre plusieurs modules ou demande une investigation transverse.

## Ce qu'il faut vérifier

### 1. HTML sémantique

```typescript
// ❌ Mauvais - Non sémantique
<div onClick={handleClick}>Click me</div>

// ✅ Bon - Sémantique
<button onClick={handleClick}>Click me</button>
```

### 2. Labels ARIA

```typescript
// ❌ Mauvais - Label manquant
<input type="text" />

// ✅ Bon - Avec label
<label htmlFor="name">Name</label>
<input id="name" type="text" />

// ✅ Bon - Avec aria-label
<button aria-label="Close modal" onClick={onClose}>
  <XIcon />
</button>
```

### 3. Navigation au clavier

```typescript
// ✅ Bon - La navigation au Tab fonctionne
<button onClick={handleClick}>Action</button>

// ✅ Bon - Gestion clavier personnalisée
<div
  role="button"
  tabIndex={0}
  onClick={handleClick}
  onKeyDown={(e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      handleClick();
    }
  }}
>
  Custom Button
</div>
```

### 4. Contraste des couleurs

- Le texte doit avoir un rapport de contraste suffisant
- WCAG AA : 4,5:1 pour un texte normal
- WCAG AAA : 7:1 pour un texte normal
- Utiliser des outils pour vérifier les contrastes

### 5. Texte alternatif des images

```typescript
// ❌ Mauvais - alt manquant
<img src="photo.jpg" />

// ✅ Bon - alt descriptif
<img src="photo.jpg" alt="Company team at annual conference" />

// ✅ Bon - Image décorative
<img src="decoration.jpg" alt="" role="presentation" />
```

## Configuration

### ESLint (eslint-plugin-jsx-a11y-x)

```javascript
// eslint.config.mjs
import { defineConfig } from 'eslint/config';
import jsxA11y from 'eslint-plugin-jsx-a11y-x';

export default defineConfig({
  files: ['**/*.{jsx,tsx}'],
  extends: [jsxA11y.configs.recommended],
  rules: {
    'jsx-a11y-x/alt-text': 'error',
    'jsx-a11y-x/anchor-is-valid': 'error',
    'jsx-a11y-x/aria-props': 'error',
    'jsx-a11y-x/aria-role': 'error',
    'jsx-a11y-x/click-events-have-key-events': 'error',
    'jsx-a11y-x/label-has-associated-control': 'error',
    'jsx-a11y-x/no-noninteractive-element-interactions': 'error'
  }
});
```

### Tests automatisés avec axe-core

```typescript
// test/a11y.test.tsx
import { render } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { MyComponent } from './MyComponent';

expect.extend(toHaveNoViolations);

describe('Accessibility', () => {
  it('should not have a11y violations', async () => {
    const { container } = render(<MyComponent />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
```

## Problèmes courants et corrections

### Problème 1 : labels de formulaire manquants

```typescript
// ❌ Problème
<input type="email" placeholder="Email" />

// ✅ Solution
<label htmlFor="email">Email</label>
<input id="email" type="email" placeholder="your@email.com" />
```

### Problème 2 : éléments non interactifs avec gestionnaire de clic

```typescript
// ❌ Problème
<div onClick={handleClick}>Click me</div>

// ✅ Solution 1 : utiliser un bouton
<button onClick={handleClick}>Click me</button>

// ✅ Solution 2 : ajouter le bon rôle et la gestion du clavier
<div
  role="button"
  tabIndex={0}
  onClick={handleClick}
  onKeyDown={(e) => e.key === 'Enter' && handleClick()}
>
  Click me
</div>
```

### Problème 3 : texte alternatif manquant

```typescript
// ❌ Problème
<img src="logo.png" />

// ✅ Solution
<img src="logo.png" alt="Company Logo" />
```

### Problème 4 : information portée uniquement par la couleur

```typescript
// ❌ Problème
<span style={{ color: 'red' }}>Error</span>

// ✅ Solution
<span style={{ color: 'red' }} aria-label="Error">
  <ErrorIcon aria-hidden="true" /> Error
</span>
```

## Tests avec Lighthouse

```bash
# Installer Lighthouse
npm install -g lighthouse

# Lancer l'audit
lighthouse http://localhost:3000 --view

# Enregistrer le rapport
lighthouse http://localhost:3000 --output html --output-path ./report.html
```

## Bonnes pratiques

1. **Utiliser du HTML sémantique** (button, nav, main, header, footer)
2. **Ajouter des labels ARIA** là où il le faut
3. **Tester la navigation au clavier** (Tab, Entrée, Échap)
4. **Vérifier les contrastes** (WCAG AA au minimum)
5. **Fournir un texte alternatif** aux images
6. **Prendre en charge les lecteurs d'écran**
7. **Tests automatisés** avec axe-core
8. **Tests manuels** avec des lecteurs d'écran (NVDA, JAWS, VoiceOver)

## Ressources

- [Recommandations WCAG](https://www.w3.org/WAI/WCAG21/quickref/)
- [MDN Accessibility](https://developer.mozilla.org/en-US/docs/Web/Accessibility)
- [Accessibilité React](https://react.dev/learn/accessibility)
- [axe DevTools](https://www.deque.com/axe/devtools/)
