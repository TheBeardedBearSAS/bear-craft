---
description: Analyse de la taille du bundle
---

# Analyse de la taille du bundle

Analyser le bundle de production pour identifier les pistes d'optimisation.

## Ce que fait cette commande

1. **Analyse du bundle**
   - Visualiser la composition du bundle
   - Identifier les grosses dépendances
   - Détecter le code dupliqué
   - Vérifier le code splitting
   - Analyser la taille des chunks

2. **Outils utilisés**
   - rollup-plugin-visualizer (Vite)
   - webpack-bundle-analyzer (Webpack)
   - source-map-explorer

3. **Rapport généré**
   - Treemap interactive
   - Répartition de la taille par module
   - Tailles compressées (gzip)
   - Recommandations d'optimisation

## Comment utiliser

```bash
# Analyser le bundle
npm run build:analyze

# Ou avec pnpm
pnpm build:analyze
```

## Mode Plan

> Le mode plan s'active automatiquement lorsque le périmètre couvre plusieurs modules ou demande une investigation transverse.

## Configuration

### Vite (rollup-plugin-visualizer)

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  plugins: [
    react(),
    visualizer({
      filename: './dist/stats.html',
      open: true,
      gzipSize: true,
      brotliSize: true,
      template: 'treemap' // ou 'sunburst', 'network'
    })
  ],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'react-vendor', test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/, priority: 3 },
            { name: 'query-vendor', test: /node_modules[\\/]@tanstack[\\/]/, priority: 2 },
            { name: 'form-vendor', test: /node_modules[\\/](react-hook-form|zod)[\\/]/, priority: 1 }
          ]
        }
      }
    }
  }
});
```

### Webpack (webpack-bundle-analyzer)

```typescript
// webpack.config.js
const BundleAnalyzerPlugin = require('webpack-bundle-analyzer').BundleAnalyzerPlugin;

module.exports = {
  plugins: [
    new BundleAnalyzerPlugin({
      analyzerMode: 'static',
      reportFilename: 'bundle-report.html',
      openAnalyzer: true
    })
  ]
};
```

## Ce qu'il faut vérifier

### 1. Grosses dépendances

```typescript
// ❌ Mauvais - Import de toute la bibliothèque
import _ from 'lodash';
import moment from 'moment';

// ✅ Bon - Import du strict nécessaire
import debounce from 'lodash/debounce';
import { format } from 'date-fns';
```

### 2. Code dupliqué

```typescript
// ❌ Mauvais - Dupliqué dans plusieurs chunks
// Vérifier si le même code apparaît dans plusieurs bundles

// ✅ Bon - Extraire dans un chunk partagé
// vite.config.ts
build: {
  rolldownOptions: {
    output: {
      codeSplitting: {
        groups: [
          { name: 'shared', test: /src[\\/]utils[\\/]common/, priority: 1 }
        ]
      }
    }
  }
}
```

### 3. Code splitting

```typescript
// ❌ Mauvais - Tout charger d'un coup
import { HeavyComponent } from './HeavyComponent';

// ✅ Bon - Chargement différé
const HeavyComponent = lazy(() => import('./HeavyComponent'));

<Suspense fallback={<Loading />}>
  <HeavyComponent />
</Suspense>
```

### 4. Tree shaking

```typescript
// ❌ Mauvais - Empêche le tree shaking
import * as Utils from './utils';

// ✅ Bon - Permet le tree shaking
import { formatDate, validateEmail } from './utils';
```

## Stratégies d'optimisation

### 1. Chargement différé des routes

```typescript
// App.tsx
import { lazy, Suspense } from 'react';

const HomePage = lazy(() => import('./pages/HomePage'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Settings = lazy(() => import('./pages/Settings'));

function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Suspense>
  );
}
```

### 2. Imports dynamiques

```typescript
// Charger la bibliothèque lourde seulement au besoin
const loadChart = async () => {
  const Chart = await import('chart.js');
  return Chart;
};

function ChartComponent() {
  useEffect(() => {
    loadChart().then((Chart) => {
      // Utiliser Chart.js
    });
  }, []);
}
```

### 3. Remplacer les bibliothèques lourdes

```bash
# Remplacer moment.js (290KB) par date-fns (13KB)
npm uninstall moment
npm install date-fns

# Remplacer lodash (71KB) par lodash-es (compatible tree shaking)
npm uninstall lodash
npm install lodash-es
```

### 4. Supprimer le code inutilisé

```bash
# Trouver les exports inutilisés
npx ts-prune

# Supprimer les dépendances inutilisées
npx depcheck
```

## Objectifs de taille

### Tailles de bundle recommandées

- **Bundle initial** : < 200KB (gzip)
- **JavaScript total** : < 500KB (gzip)
- **Chunks individuels** : < 100KB chacun
- **Plus gros chunk** : < 200KB

### Configuration des budgets

```typescript
// vite.config.ts
export default defineConfig({
  build: {
    chunkSizeWarningLimit: 500, // KB
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor', test: /node_modules/, priority: 1 }
          ]
        }
      }
    }
  }
});
```

## Budget de performance (Lighthouse)

```json
// budget.json
[
  {
    "resourceSizes": [
      {
        "resourceType": "script",
        "budget": 200
      },
      {
        "resourceType": "total",
        "budget": 500
      }
    ]
  }
]
```

## Surveillance continue

### Intégration CI/CD

```yaml
# .github/workflows/bundle-size.yml
name: Bundle Size Check

on: [pull_request]

jobs:
  check-size:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
      - run: npm ci
      - run: npm run build
      - uses: andresz1/size-limit-action@v1
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
```

## Problèmes courants

### Problème 1 : bundle vendor volumineux

**Solution** : séparer le code vendor
```typescript
// vite.config.ts: build.rolldownOptions.output
codeSplitting: {
  groups: [
    { name: 'react-vendor', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 3 },
    { name: 'router-vendor', test: /node_modules[\\/](react-router)[\\/]/, priority: 2 },
    { name: 'query-vendor', test: /node_modules[\\/]@tanstack[\\/]/, priority: 1 }
  ]
}
```

### Problème 2 : dépendances dupliquées

**Solution** : vérifier et dédupliquer
```bash
npm dedupe
# ou
pnpm dedupe
```

### Problème 3 : CSS inutilisé

**Solution** : PurgeCSS
```bash
npm install -D @fullhuman/postcss-purgecss
```

## Outils

- [rollup-plugin-visualizer](https://github.com/btd/rollup-plugin-visualizer)
- [webpack-bundle-analyzer](https://github.com/webpack-contrib/webpack-bundle-analyzer)
- [source-map-explorer](https://github.com/danvk/source-map-explorer)
- [bundlephobia](https://bundlephobia.com/)
- [Package Phobia](https://packagephobia.com/)

## Bonnes pratiques

1. **Analyser régulièrement** après l'ajout de dépendances
2. **Fixer des budgets de taille** et les faire respecter en CI
3. **Charger en différé** le code non critique
4. **Appliquer le tree shaking** de manière agressive
5. **Surveiller** la taille du bundle dans le temps
6. **Découper le code** intelligemment
7. **Choisir des alternatives** légères
8. **Supprimer les dépendances** inutilisées
