# Plantilla de Pull Request

## Descripción

<!-- Describe brevemente los cambios realizados -->

## Tipo de cambio

- [ ] 🐛 Corrección de error (cambio compatible que corrige un problema)
- [ ] ✨ Nueva funcionalidad (cambio compatible que añade funcionalidad)
- [ ] 💥 Breaking change (corrección o funcionalidad que haría que lo existente deje de funcionar como se espera)
- [ ] 📝 Documentación (solo actualización de documentación)
- [ ] 🔧 Configuración (cambios de configuración, CI/CD)
- [ ] ♻️ Refactorización (cambio de código que no añade funcionalidad ni corrige errores)
- [ ] 🎨 Estilo (formato, espacios, etc. - sin cambios de código)
- [ ] ⚡ Rendimiento (cambio que mejora el rendimiento)
- [ ] 🧪 Tests (añadir o modificar tests)

## Tickets relacionados

<!-- Enlaces a las issues/tickets asociados -->
- Closes #
- Relates to #

## Cambios realizados

<!-- Lista de los cambios principales -->
-
-
-

## Capturas de pantalla / vídeos

<!-- Si procede, añade capturas de pantalla o vídeos -->

| Antes | Después |
|-------|---------|
|       |         |

## Checklist

### Calidad del código
- [ ] Mi código sigue las convenciones del proyecto
- [ ] He revisado yo mismo mi código
- [ ] He comentado mi código, sobre todo en las partes difíciles de entender
- [ ] Mis cambios no generan nuevas advertencias

### Tests
- [ ] He añadido tests que demuestran que mi corrección es efectiva o que mi funcionalidad funciona
- [ ] Los tests unitarios existentes pasan en local
- [ ] Los tests de integración pasan

### Documentación
- [ ] He actualizado la documentación si es necesario
- [ ] He actualizado el CHANGELOG si procede

### Seguridad
- [ ] He comprobado que no se introducen vulnerabilidades de seguridad
- [ ] No se exponen datos sensibles en los logs ni en el código

### Rendimiento
- [ ] He valorado el impacto en el rendimiento
- [ ] No se introducen consultas N+1
- [ ] No se introducen fugas de memoria

## Cómo probar

<!-- Instrucciones para probar los cambios -->
1.
2.
3.

## Notas para los revisores

<!-- Información importante para la revisión -->

## Checklist del revisor

- [ ] El código es legible y está bien estructurado
- [ ] La lógica de negocio es correcta
- [ ] Se gestionan los casos límite
- [ ] Los tests son pertinentes
- [ ] No hay código duplicado innecesario
- [ ] Los mensajes de error son claros
