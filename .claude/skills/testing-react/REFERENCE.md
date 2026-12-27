# Stratégie de Tests React 19 + Compiler 1.0 — Référence Complète

**Versions :** React 19.3 | React Compiler 1.0 | Vitest 5 | Playwright

## Compatibilité React Compiler 1.0

**React Compiler 1.0** (auto-memoization) est compatible avec tous les outils de tests React :
- **Vitest** + **React Testing Library / vitest-browser-react (Browser Mode)** : aucun changement requis
- **Playwright** : aucun changement requis
- **MSW** : aucun changement requis

Les tests restent **comportementaux** (pas d'implémentation testée), donc l'optimisation automatique du compilateur est transparente.

**Note :** Ne pas tester les optimisations du compilateur (memoization). Tester uniquement le comportement visible (UI, interactions, états).

Source : [react.dev/blog/2025/10/07/react-compiler-1](https://react.dev/blog/2025/10/07/react-compiler-1)

## Configuration Vitest 5 Browser Mode

Prérequis : Node ^22.12, ^24 ou >= 26 ; Vite >= 6.4 ([guide de migration](https://vitest.dev/guide/migration)). Paquets : `vitest`, `@vitest/browser-playwright`, `playwright`, `vitest-browser-react`, puis `npx playwright install`.

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';

export default defineConfig({
  plugins: [react()],
  test: {
    browser: {
      enabled: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' }], // ou 'firefox', 'webkit'
    },
    globals: true,
  },
});
```

## Tests composants avec Vitest Browser Mode

```typescript
// Button.test.tsx
import { render } from 'vitest-browser-react';
import { Button } from './Button';

test('handles click events', async () => {
  const handleClick = vi.fn();
  const screen = await render(<Button onClick={handleClick}>Click me</Button>);

  await screen.getByText('Click me').click();

  expect(handleClick).toHaveBeenCalledOnce();
});
```

**Source :** [Vitest Browser Mode Guide](https://vitest.dev/guide/browser.html)

## Playwright Component Testing

Les paquets `@playwright/experimental-ct-*` ne sont plus mis à jour depuis Playwright 1.63 (dernière version publiée : 1.62.1) : seuls les projets qui en dépendent encore doivent rester en 1.62.x le temps de migrer ; les autres peuvent suivre la stable (1.66.x). Les tests composants sont des tests `@playwright/test` ordinaires, contre une page « galerie de stories » servie par votre serveur de dev (à mettre en place, voir la doc).

```tsx
// src/components/Counter.story.tsx
import { useState } from 'react';
import { Counter } from './Counter';

export const Default = () => {
  const [count, setCount] = useState(0);
  return <>
    <Counter onIncrement={() => setCount(c => c + 1)} />
    <form hidden><input data-testid='count' readOnly value={String(count)} /></form>
  </>;
};
```

```typescript
// tests/components/counter.spec.ts
import { test, expect } from '@playwright/test';

test('increments the count', async ({ mount }) => {
  const component = await mount('components/Counter/Default');
  await component.getByRole('button').click();
  await expect(component.getByTestId('count')).toHaveValue('1');
});
```

**Source :** [vitest-browser-react](https://github.com/vitest-community/vitest-browser-react), [Playwright Component Testing](https://playwright.dev/docs/test-components)

## Mutation Testing avec Stryker

Le runner Vitest de Stryker **ne supporte pas le Browser Mode** et ignore `coverageAnalysis` (toujours `perTest`). Lui donner une config Vitest sans navigateur (`vitest.stryker.config.ts`, environnement `node` ou `jsdom`).

```bash
# Installation
npm install -D @stryker-mutator/core @stryker-mutator/vitest-runner

# stryker.config.json
{
  "testRunner": "vitest",
  "vitest": { "configFile": "vitest.stryker.config.ts" },
  "mutate": ["src/**/*.ts", "src/**/*.tsx", "!src/**/*.{test,spec,story}.{ts,tsx}"],
  "thresholds": { "high": 90, "low": 80, "break": 80 }
}

# Exécution
npx stryker run
```

**Philosophie :** "Coverage = quantité de code testé. Mutation score = qualité des tests."

**Source :** [Stryker — Vitest runner](https://stryker-mutator.io/docs/stryker-js/vitest-runner/)

## React Server Components — Tests

Un Server Component async retourne des éléments React, pas du HTML. Hors navigateur (environnement `node`) :

```typescript
// ProductList.test.tsx (RSC)
import { test, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ProductList } from './ProductList';

test('renders product list server component', async () => {
  const html = renderToStaticMarkup(await ProductList({ category: 'books' }));

  expect(html).toContain('Books');
});
```

`renderToStaticMarkup` n'attend pas les composants suspendus (il rend le fallback) : pour des composants async imbriqués, tester en E2E.

## Vitest Projects — Monorepo

`workspace` a été renommé `projects` (Vitest 3.2) : un fichier `vitest.workspace.ts` séparé n'est plus supporté en 4.x, déclarer `projects` dans `vitest.config.ts`.

```typescript
// vitest.config.ts
import { configDefaults, defineConfig } from 'vitest/config';
import { playwright } from '@vitest/browser-playwright';

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unit',
          include: ['src/**/*.test.{ts,tsx}'],
          exclude: [...configDefaults.exclude, 'src/**/*.browser.test.{ts,tsx}'],
        },
      },
      {
        test: {
          name: 'browser',
          include: ['src/**/*.browser.test.{ts,tsx}'],
          browser: {
            enabled: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
```

**Source :** [Vitest Projects](https://vitest.dev/guide/projects), [Browser Mode](https://vitest.dev/guide/browser/)

## Property-based Testing

```typescript
// fast-check pour générer des cas de test
import * as fc from 'fast-check';

test('calculateTotal is always positive', () => {
  fc.assert(
    fc.property(fc.array(fc.nat()), (prices) => {
      const total = calculateTotal(prices);
      return total >= 0;
    })
  );
});
```

**Source :** [fast-check](https://fast-check.dev/)

---

Voir `@.claude/rules/07-testing.md` pour principes transverses.
