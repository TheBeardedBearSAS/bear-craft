# Checklist pre-commit - React

## Validación rápida antes de cada commit

### Calidad del código

- [ ] El código está formateado (`npm run format` o `pnpm format`)
- [ ] No hay errores de linting (`npm run lint`)
- [ ] TypeScript compila sin errores (`npm run type-check`)
- [ ] No hay imports ni variables sin usar
- [ ] No hay sentencias `console.log` ni `debugger`

### Tests

- [ ] Pasan todos los tests (`npm test`)
- [ ] Se han añadido tests para las nuevas funcionalidades
- [ ] Los tests modificados reflejan los cambios
- [ ] La cobertura se mantiene o mejora

### Build

- [ ] La aplicación se construye correctamente (`npm run build`)
- [ ] No hay avisos en el build
- [ ] El tamaño del bundle es aceptable

### Seguridad

- [ ] No hay secretos ni claves de API en el código
- [ ] No hay datos sensibles en los comentarios
- [ ] Las entradas del usuario se validan

### Documentación

- [ ] Los comentarios del código son claros y útiles
- [ ] Las props están documentadas (JSDoc/TSDoc)
- [ ] README actualizado si es necesario
- [ ] CHANGELOG actualizado si procede

### Git

- [ ] El mensaje de commit es claro y sigue las convenciones
- [ ] La rama está al día con main/develop
- [ ] No se incluyen archivos innecesarios
- [ ] Se respeta el .gitignore

## Validación automatizada (Husky + Lint-staged)

### Ejemplo de configuración

```json
// .husky/pre-commit : npx lint-staged
// package.json
{
  "lint-staged": {
    "*.{ts,tsx}": [
      "eslint --fix",
      "prettier --write",
      "vitest related --run"
    ],
    "*.{json,md}": [
      "prettier --write"
    ]
  }
}
```

## Comandos rápidos

```bash
# Validación completa
npm run quality    # lint + comprobación de tipos + tests

# Corrección rápida
npm run lint:fix   # Corregir automáticamente los errores de lint
npm run format     # Formatear todos los archivos

# Verificar el build
npm run build      # Build de producción
```

## Problemas comunes

### Formato

```bash
# Formatear todos los archivos
npm run format

# Comprobar el formato sin modificar
npm run format:check
```

### Linting

```bash
# Corregir errores automáticamente
npm run lint:fix

# Comprobar un archivo concreto
eslint src/components/MyComponent.tsx
```

### TypeScript

```bash
# Comprobar los tipos
npm run type-check

# Modo observación
tsc --noEmit --watch
```

### Tests

```bash
# Ejecutar todos los tests
npm test

# Ejecutar un test concreto
npm test -- Button.test.tsx

# Actualizar los snapshots
npm test -- -u
```

## Antes de hacer push

- [ ] Todos los commits siguen las convenciones
- [ ] La rama está rebasada sobre main/develop
- [ ] Los conflictos están resueltos
- [ ] El pipeline de CI/CD pasará

## Notas

- Configura hooks pre-commit con Husky para la validación automática
- Usa lint-staged para revisar solo los archivos modificados
- Mantén commits pequeños y enfocados
- Escribe mensajes de commit claros
