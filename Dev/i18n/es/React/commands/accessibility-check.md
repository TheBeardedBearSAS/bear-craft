---
description: Auditoría de accesibilidad
---

# Auditoría de accesibilidad

Realizar una auditoría de accesibilidad (a11y) completa de la aplicación React.

## Qué hace este comando

1. **Análisis de accesibilidad**
   - Detectar problemas a11y en los componentes
   - Revisar las etiquetas ARIA
   - Verificar el HTML semántico
   - Probar la navegación por teclado
   - Comprobar los contrastes de color

2. **Herramientas utilizadas**
   - eslint-plugin-jsx-a11y-x
   - axe-core
   - Lighthouse
   - React DevTools

3. **Informe generado**
   - Lista de infracciones a11y
   - Nivel de severidad (crítica, seria, moderada, menor)
   - Recomendaciones accionables
   - Ejemplos de código para las correcciones

## Cómo usar

```bash
# Ejecutar la auditoría de accesibilidad
npm run a11y:check

# O con pnpm
pnpm a11y:check
```

## Modo Plan

> El modo plan se activa automáticamente cuando el alcance abarca varios módulos o requiere una investigación transversal.

## Qué verificar

### 1. HTML semántico

```typescript
// ❌ Mal - No semántico
<div onClick={handleClick}>Click me</div>

// ✅ Bien - Semántico
<button onClick={handleClick}>Click me</button>
```

### 2. Etiquetas ARIA

```typescript
// ❌ Mal - Falta la etiqueta
<input type="text" />

// ✅ Bien - Con etiqueta
<label htmlFor="name">Name</label>
<input id="name" type="text" />

// ✅ Bien - Con aria-label
<button aria-label="Close modal" onClick={onClose}>
  <XIcon />
</button>
```

### 3. Navegación por teclado

```typescript
// ✅ Bien - La navegación con Tab funciona
<button onClick={handleClick}>Action</button>

// ✅ Bien - Gestión de teclado personalizada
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

### 4. Contraste de color

- El texto debe tener una relación de contraste suficiente
- WCAG AA: 4,5:1 para texto normal
- WCAG AAA: 7:1 para texto normal
- Usar herramientas para verificar los contrastes

### 5. Texto alternativo en las imágenes

```typescript
// ❌ Mal - Falta alt
<img src="photo.jpg" />

// ✅ Bien - alt descriptivo
<img src="photo.jpg" alt="Company team at annual conference" />

// ✅ Bien - Imagen decorativa
<img src="decoration.jpg" alt="" role="presentation" />
```

## Configuración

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

### Pruebas automatizadas con axe-core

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

## Problemas comunes y soluciones

### Problema 1: etiquetas de formulario ausentes

```typescript
// ❌ Problema
<input type="email" placeholder="Email" />

// ✅ Solución
<label htmlFor="email">Email</label>
<input id="email" type="email" placeholder="your@email.com" />
```

### Problema 2: elementos no interactivos con manejador de clic

```typescript
// ❌ Problema
<div onClick={handleClick}>Click me</div>

// ✅ Solución 1: usar un botón
<button onClick={handleClick}>Click me</button>

// ✅ Solución 2: añadir el rol adecuado y soporte de teclado
<div
  role="button"
  tabIndex={0}
  onClick={handleClick}
  onKeyDown={(e) => e.key === 'Enter' && handleClick()}
>
  Click me
</div>
```

### Problema 3: falta de texto alternativo

```typescript
// ❌ Problema
<img src="logo.png" />

// ✅ Solución
<img src="logo.png" alt="Company Logo" />
```

### Problema 4: información transmitida solo mediante color

```typescript
// ❌ Problema
<span style={{ color: 'red' }}>Error</span>

// ✅ Solución
<span style={{ color: 'red' }} aria-label="Error">
  <ErrorIcon aria-hidden="true" /> Error
</span>
```

## Pruebas con Lighthouse

```bash
# Instalar Lighthouse
npm install -g lighthouse

# Ejecutar la auditoría
lighthouse http://localhost:3000 --view

# Guardar el informe
lighthouse http://localhost:3000 --output html --output-path ./report.html
```

## Mejores prácticas

1. **Usar HTML semántico** (button, nav, main, header, footer)
2. **Añadir etiquetas ARIA** donde haga falta
3. **Probar la navegación por teclado** (Tab, Intro, Escape)
4. **Comprobar los contrastes** (WCAG AA como mínimo)
5. **Proporcionar texto alternativo** a las imágenes
6. **Dar soporte a lectores de pantalla**
7. **Pruebas automatizadas** con axe-core
8. **Pruebas manuales** con lectores de pantalla (NVDA, JAWS, VoiceOver)

## Recursos

- [Pautas WCAG](https://www.w3.org/WAI/WCAG21/quickref/)
- [MDN Accessibility](https://developer.mozilla.org/en-US/docs/Web/Accessibility)
- [Accesibilidad en React](https://react.dev/learn/accessibility)
- [axe DevTools](https://www.deque.com/axe/devtools/)
