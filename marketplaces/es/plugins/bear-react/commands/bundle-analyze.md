---
description: Análisis del tamaño del bundle
---

# Análisis del tamaño del bundle

Analizar el bundle de producción para identificar oportunidades de optimización.

## Qué hace este comando

1. **Análisis del bundle**
   - Visualizar la composición del bundle
   - Identificar dependencias grandes
   - Detectar código duplicado
   - Revisar el code splitting
   - Analizar el tamaño de los chunks

2. **Herramientas utilizadas**
   - rollup-plugin-visualizer (Vite)
   - webpack-bundle-analyzer (Webpack)
   - source-map-explorer

3. **Informe generado**
   - Treemap interactivo
   - Desglose de tamaño por módulo
   - Tamaños comprimidos (gzip)
   - Recomendaciones de optimización

## Cómo usar

```bash
# Analizar el bundle
npm run build:analyze

# O con pnpm
pnpm build:analyze
```

## Modo Plan

> El modo plan se activa automáticamente cuando el alcance abarca varios módulos o requiere una investigación transversal.

## Configuración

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
      template: 'treemap' // o 'sunburst', 'network'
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

## Qué verificar

### 1. Dependencias grandes

```typescript
// ❌ Mal - Importar la biblioteca entera
import _ from 'lodash';
import moment from 'moment';

// ✅ Bien - Importar solo lo necesario
import debounce from 'lodash/debounce';
import { format } from 'date-fns';
```

### 2. Código duplicado

```typescript
// ❌ Mal - Duplicado en varios chunks
// Comprobar si el mismo código aparece en varios bundles

// ✅ Bien - Extraer a un chunk compartido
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
// ❌ Mal - Cargar todo a la vez
import { HeavyComponent } from './HeavyComponent';

// ✅ Bien - Carga diferida
const HeavyComponent = lazy(() => import('./HeavyComponent'));

<Suspense fallback={<Loading />}>
  <HeavyComponent />
</Suspense>
```

### 4. Tree shaking

```typescript
// ❌ Mal - Impide el tree shaking
import * as Utils from './utils';

// ✅ Bien - Permite el tree shaking
import { formatDate, validateEmail } from './utils';
```

## Estrategias de optimización

### 1. Carga diferida de rutas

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

### 2. Imports dinámicos

```typescript
// Cargar la biblioteca pesada solo cuando haga falta
const loadChart = async () => {
  const Chart = await import('chart.js');
  return Chart;
};

function ChartComponent() {
  useEffect(() => {
    loadChart().then((Chart) => {
      // Usar Chart.js
    });
  }, []);
}
```

### 3. Sustituir bibliotecas pesadas

```bash
# Sustituir moment.js (290KB) por date-fns (13KB)
npm uninstall moment
npm install date-fns

# Sustituir lodash (71KB) por lodash-es (compatible con tree shaking)
npm uninstall lodash
npm install lodash-es
```

### 4. Eliminar código sin usar

```bash
# Buscar exports sin usar
npx ts-prune

# Eliminar dependencias sin usar
npx depcheck
```

## Objetivos de tamaño

### Tamaños de bundle recomendados

- **Bundle inicial**: < 200KB (gzip)
- **JavaScript total**: < 500KB (gzip)
- **Chunks individuales**: < 100KB cada uno
- **Chunk más grande**: < 200KB

### Configuración de presupuestos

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

## Presupuesto de rendimiento (Lighthouse)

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

## Monitorización continua

### Integración CI/CD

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

## Problemas comunes

### Problema 1: bundle vendor grande

**Solución**: separar el código vendor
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

### Problema 2: dependencias duplicadas

**Solución**: comprobar y deduplicar
```bash
npm dedupe
# o
pnpm dedupe
```

### Problema 3: CSS sin usar

**Solución**: PurgeCSS
```bash
npm install -D @fullhuman/postcss-purgecss
```

## Herramientas

- [rollup-plugin-visualizer](https://github.com/btd/rollup-plugin-visualizer)
- [webpack-bundle-analyzer](https://github.com/webpack-contrib/webpack-bundle-analyzer)
- [source-map-explorer](https://github.com/danvk/source-map-explorer)
- [bundlephobia](https://bundlephobia.com/)
- [Package Phobia](https://packagephobia.com/)

## Mejores prácticas

1. **Analizar con regularidad** después de añadir dependencias
2. **Fijar presupuestos de tamaño** y hacerlos cumplir en CI
3. **Cargar en diferido** el código no crítico
4. **Aplicar tree shaking** de forma agresiva
5. **Monitorizar** el tamaño del bundle en el tiempo
6. **Dividir el código** con criterio
7. **Elegir alternativas** ligeras
8. **Eliminar dependencias** sin usar
