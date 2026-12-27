# {BUG_ID}: [BUG] {TITULO}

## Metadata

- **ID**: {BUG_ID}
- **Tipo**: bug
- **Fuente**: Recette {SESSION_ID}
- **Error fuente**: {ERROR_ID}
- **Severidad**: {critical|high|medium|low}
- **Sprint**: {SPRINT}
- **Estado**: backlog
- **Fecha**: {DATE}

## Descripción del Bug

**Comportamiento actual**: {descripcion refinada del comportamiento observado}

**Comportamiento esperado**: {descripcion del comportamiento correcto esperado}

## Pasos de Reproducción

1. {paso 1}
2. {paso 2}
3. {paso 3}

## Causa Raíz

{analisis de la causa raíz identificada durante el refinamiento}

## Criterios de Aceptación

### AC-1: El bug ya no se reproduce

```gherkin
GIVEN {contexto}
WHEN {accion que desencadenaba el bug}
THEN {comportamiento correcto}
```

### AC-2: Test de regresión pasa

```gherkin
GIVEN la correccion esta en su lugar
WHEN la suite de regresion se ejecuta
THEN todos los tests pasan
```

## Archivos Afectados

- {archivo 1}
- {archivo 2}

## Capturas de Pantalla

<!-- Capturas de pantalla de la sesión recette si disponibles -->
<!-- Ruta: .recette/sessions/{SESSION_ID}/screenshots/ -->

## Definition of Done

- [ ] Test RED escrito (reproduce el bug)
- [ ] Corrección GREEN aplicada
- [ ] Refactoring realizado
- [ ] Tests de regresión generados
- [ ] Registro de regresión actualizado
- [ ] Todos los tests pasan
