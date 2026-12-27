# Checklist de desarrollo de una nueva funcionalidad - React

## Antes de empezar

- [ ] La funcionalidad se ha comentado y validado con el equipo
- [ ] Las especificaciones técnicas están claras
- [ ] Las historias de usuario están redactadas y aceptadas
- [ ] Las maquetas están disponibles (si procede)
- [ ] Los contratos de API están definidos (si procede)

## Desarrollo

### Arquitectura

- [ ] La estructura de componentes está planificada
- [ ] El flujo de datos está definido (props, state, context)
- [ ] La solución de gestión de estado está elegida (si es necesaria)
- [ ] La estructura de carpetas respeta la arquitectura del proyecto

### Código

- [ ] El componente respeta los principios SOLID
- [ ] El componente está dividido en componentes más pequeños (si es necesario)
- [ ] Las props están bien tipadas (TypeScript)
- [ ] La lógica de negocio está separada de la presentación
- [ ] Se crean hooks personalizados para la lógica reutilizable
- [ ] El código está bien formateado (Prettier)
- [ ] El código pasa el linting sin errores (ESLint)

### Gestión de estado

- [ ] La elección entre estado local y global está justificada
- [ ] El estado está normalizado (sin duplicaciones)
- [ ] Las actualizaciones de estado son inmutables
- [ ] Los efectos secundarios se gestionan correctamente (useEffect)

### Rendimiento

- [ ] Los componentes se memorizan si es necesario (React.memo, useMemo, useCallback)
- [ ] Los cálculos pesados están optimizados
- [ ] Hay lazy loading para los componentes grandes
- [ ] Las imágenes están optimizadas
- [ ] Las llamadas API usan debounce/throttle si es necesario

### Accesibilidad

- [ ] Se usa HTML semántico
- [ ] Hay etiquetas ARIA donde hacen falta
- [ ] La navegación por teclado funciona
- [ ] El contraste de colores es suficiente
- [ ] Probado con lector de pantalla (si es posible)

### Tests

- [ ] Los tests unitarios están escritos (componentes, hooks)
- [ ] La cobertura de tests es suficiente (>80 %)
- [ ] Los casos límite están probados
- [ ] Los tests de integración están escritos (si es necesario)
- [ ] Hay tests E2E para los flujos críticos

### Seguridad

- [ ] Las entradas del usuario se validan y sanean
- [ ] No hay secretos en el código
- [ ] Se han revisado las vulnerabilidades XSS
- [ ] La protección CSRF está implementada (si procede)

### Documentación

- [ ] El componente está documentado (JSDoc/TSDoc)
- [ ] Las props están documentadas
- [ ] Hay ejemplos de uso
- [ ] El README está actualizado (si es necesario)
- [ ] La story de Storybook está creada (si procede)

## Antes de hacer commit

- [ ] Pasan todos los tests (`npm test`)
- [ ] TypeScript compila sin errores (`npm run type-check`)
- [ ] El código está formateado (`npm run format`)
- [ ] No hay errores de linting (`npm run lint`)
- [ ] No queda ningún console.log ni debugger
- [ ] El build funciona (`npm run build`)
- [ ] Los cambios se han probado en local
- [ ] El mensaje de commit es claro y sigue las convenciones

## Revisión de código

- [ ] La PR tiene una descripción clara
- [ ] Se adjuntan capturas/GIF (si cambia la UI)
- [ ] Se referencia el ticket relacionado
- [ ] Los revisores están asignados
- [ ] El pipeline de CI/CD pasa
- [ ] Al menos un revisor ha aprobado los cambios

## Después del merge

- [ ] Funcionalidad desplegada en staging
- [ ] Funcionalidad probada en staging
- [ ] Funcionalidad validada por el Product Owner
- [ ] Funcionalidad desplegada en producción
- [ ] Monitorización de producción revisada
- [ ] Documentación actualizada (si es necesario)

## Notas

- Esta checklist es una guía: adáptala a tu proyecto
- Puede que algunos puntos no apliquen a todas las funcionalidades
- Usa tu criterio para decidir qué es importante
