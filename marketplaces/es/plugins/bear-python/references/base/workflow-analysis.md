# Workflow de Análisis Obligatorio

## Principio Fundamental

**ANTES de cualquier modificación de código (feature, bugfix, refactoring), una fase de análisis profundo es OBLIGATORIA.**

Esta regla es CRÍTICA y NO NEGOCIABLE. Evita:
- Las regresiones
- Los efectos secundarios inesperados
- La deuda técnica
- Los bugs en producción

---

## Proceso en 4 Pasos

### Paso 1: Comprender la Solicitud

**Preguntas a hacerse:**
1. Cual es el objetivo preciso?
2. Cuales son los criterios de aceptación?
3. Existen restricciones (rendimiento, seguridad, conformidad)?
4. Cual es el impacto para el usuario?

**Acciones:**
- Reformular la solicitud para validación
- Identificar los use cases involucrados
- Verificar la alineación con los objetivos de negocio

### Paso 2: Analizar el Código Existente

**Archivos a leer OBLIGATORIAMENTE:**
1. Los archivos directamente afectados por la modificación
2. Los archivos dependientes (que utilizan el código modificado)
3. Los tests existentes (para comprender el comportamiento esperado)
4. Las migraciones de esquema (si hay impacto en la base de datos)

**Puntos de vigilancia:**
- Hay tests que van a fallar?
- Hay otros módulos que dependen de este código?
- El código respeta la arquitectura del proyecto?
- Hay datos sensibles?

### Paso 3: Documentar el Análisis

**Contenido obligatorio:**

1. **Objetivo**: Descripción clara de la modificación
2. **Archivos impactados**: Lista exhaustiva con justificación
3. **Impactos**:
   - Breaking changes: si/no
   - Migración DB necesaria: si/no
   - Impacto en rendimiento: si/no
   - Datos sensibles: si/no
4. **Riesgos**: Lista + mitigaciones
5. **Enfoque**: Estrategia de implementación (TDD, refactoring progresivo, etc.)
6. **Tests TDD**: Lista de tests a escribir ANTES de la implementación

**Ejemplo:**

```markdown
## Análisis: Adición de una funcionalidad de notificación

### Objetivo
Enviar una notificación por email al crear un pedido.

### Archivos impactados
- OrderService (agregar dispatch event)
- NotificationListener (nuevo)
- EmailService (uso existente)
- Tests unitarios para el listener

### Impactos
- Breaking change: NO
- Migración DB: NO
- Rendimiento: Bajo (async recomendado)
- Datos sensibles: Email del usuario (ya gestionado)

### Riesgos
1. Sobrecarga de emails -> Mitigación: cola async
2. Email en spam -> Mitigación: configuración DKIM/SPF

### Enfoque
1. TDD: escribir tests del listener
2. Implementar el listener
3. Despachar el evento desde OrderService
4. Probar integración

### Tests TDD
1. test_should_send_email_on_order_created()
2. test_should_not_send_if_user_opted_out()
3. test_should_handle_email_failure_gracefully()
```

### Paso 4: Validación

**Criterios de decisión:**

| Impacto | Acción |
|---------|--------|
| **Bajo** (1 archivo, sin breaking change, < 1h) | Proceder directamente |
| **Medio** (2-5 archivos, migración DB, < 4h) | Validar con el usuario |
| **Alto** (> 5 archivos, breaking changes, refactoring arq.) | Planificación detallada + validación obligatoria |

**Preguntas de validación:**
- El enfoque respeta la arquitectura del proyecto?
- Los tests TDD son suficientes?
- Existe una alternativa mas simple (KISS)?
- Los riesgos son aceptables?

---

## Anti-Patterns a Evitar

### No codificar sin leer el código existente

```
// MALO: modificación sin comprender el impacto
function updateOrder(order) {
  order.status = "confirmed"  // Impacto en otros módulos?
}
```

### No ignorar las dependencias

```
// MALO: modificación sin verificar quien usa este método
function getPrice() {
  return this.price * 0.8  // Quien llama a getPrice()?
}
```

### No olvidar los tests

```
// MALO: sin verificación de los tests existentes
// Si modifico User, que tests van a fallar?
```

### No ignorar la seguridad

```
// MALO: agregar un campo sensible sin protección
class User {
  socialSecurityNumber: string  // Datos sensibles!
}
```

---

## Checklist Rápido

Antes de cualquier modificación:

- [ ] He leído y comprendido la solicitud
- [ ] He leído los archivos involucrados
- [ ] He identificado las dependencias
- [ ] He documentado el análisis
- [ ] He evaluado los riesgos
- [ ] He definido los tests TDD
- [ ] He validado el enfoque (si impacto medio/alto)
- [ ] He verificado la conformidad de arquitectura + SOLID
- [ ] He verificado la seguridad si hay datos sensibles

---

## Workflow Visual

```
┌─────────────────────────────────────────────────────────────┐
│                    SOLICITUD RECIBIDA                         │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│             PASO 1: COMPRENDER                               │
│  - Objetivo preciso?                                         │
│  - Criterios de aceptación?                                  │
│  - Restricciones?                                            │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│             PASO 2: ANALIZAR                                 │
│  - Leer los archivos involucrados                            │
│  - Identificar las dependencias                              │
│  - Verificar los tests existentes                            │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│             PASO 3: DOCUMENTAR                               │
│  - Archivos impactados                                       │
│  - Riesgos + mitigaciones                                    │
│  - Tests TDD a escribir                                      │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│             PASO 4: VALIDAR                                  │
│  - Impacto bajo -> Proceder                                  │
│  - Impacto medio/alto -> Solicitar validación                │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                    IMPLEMENTAR                               │
│  1. Escribir los tests (RED)                                 │
│  2. Implementar el código (GREEN)                            │
│  3. Refactorizar (REFACTOR)                                  │
└─────────────────────────────────────────────────────────────┘
```

---

## Templates Asociados

- `analysis.md` - Template de análisis detallado (solo stack Symfony)
- `${CLAUDE_PLUGIN_ROOT}/checklists/new-feature.md` - Checklist nueva feature
- `.claude/checklists/refactoring.md` - Checklist refactoring

---

**Fecha de ultima actualización:** 2025-01
**Versión:** 1.0.0
**Autor:** The Bearded Bear
