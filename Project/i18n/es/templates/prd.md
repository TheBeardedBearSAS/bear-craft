# Documento de requisitos del producto (PRD)

## Información del documento

| Campo | Valor |
|-------|-------|
| **Nombre del producto** | {product_name} |
| **Versión** | {version} |
| **Fecha** | {date} |
| **Autor** | {author} |
| **Estado** | Borrador / En revisión / Aprobado |

---

## 1. Resumen ejecutivo

### 1.1 Propósito
Breve descripción de lo que este producto o funcionalidad pretende lograr.

### 1.2 Antecedentes
Contexto e historia que han llevado a esta iniciativa.

### 1.3 Alcance
Visión general de lo que se incluye y lo que se excluye.

---

## 2. Problem Statement

### 2.1 Situación actual
Describa el estado actual y sus limitaciones.

### 2.2 Puntos de dolor
| Punto de dolor | Impacto | Usuarios afectados |
|------------|--------|----------------|
| {pain_1} | Alto/Medio/Bajo | {users} |
| {pain_2} | Alto/Medio/Bajo | {users} |

### 2.3 Oportunidad
¿Qué oportunidad ofrece resolver este problema?

---

## 3. Goals & Success Metrics

### 3.1 Objetivos de negocio
- **Objetivo principal**: {goal}
- **Objetivos secundarios**: {goals}

### 3.2 Objetivos de usuario
- Como {persona}, quiero {goal} para {benefit}

### 3.3 Indicadores clave de rendimiento (KPI)

| KPI | Línea base actual | Meta | Plazo |
|-----|------------------|--------|----------|
| {metric_1} | {current} | {target} | {date} |
| {metric_2} | {current} | {target} | {date} |

### 3.4 Criterios de éxito
- [ ] Criterio 1
- [ ] Criterio 2
- [ ] Criterio 3

---

## 4. Target Users

### 4.1 Personas principales

#### Persona 1: {name}
- **Rol**: {role}
- **Datos demográficos**: {demographics}
- **Objetivos**: {goals}
- **Frustraciones**: {frustrations}
- **Soltura tecnológica**: Baja / Media / Alta

#### Persona 2: {name}
- **Rol**: {role}
- **Datos demográficos**: {demographics}
- **Objetivos**: {goals}
- **Frustraciones**: {frustrations}
- **Soltura tecnológica**: Baja / Media / Alta

### 4.2 Personas secundarias
Breve descripción de los tipos de usuarios secundarios.

### 4.3 Mapa del recorrido del usuario

```
[Conocimiento] → [Consideración] → [Decisión] → [Incorporación] → [Uso] → [Recomendación]
     ↓              ↓               ↓             ↓            ↓           ↓
  {touchpoint}  {touchpoint}   {touchpoint}  {touchpoint} {touchpoint} {touchpoint}
```

---

## 5. Requisitos funcionales

### 5.1 Imprescindibles (P0) - MVP
| ID | Requisito | Historia de usuario | Criterios de aceptación |
|----|-------------|------------|---------------------|
| FR-001 | {requirement} | Como {persona}, quiero... | Given/When/Then |
| FR-002 | {requirement} | Como {persona}, quiero... | Given/When/Then |

### 5.2 Recomendables (P1) - Post-MVP
| ID | Requisito | Historia de usuario | Criterios de aceptación |
|----|-------------|------------|---------------------|
| FR-010 | {requirement} | Como {persona}, quiero... | Given/When/Then |

### 5.3 Opcionales (P2) - Futuro
| ID | Requisito | Historia de usuario | Criterios de aceptación |
|----|-------------|------------|---------------------|
| FR-020 | {requirement} | Como {persona}, quiero... | Given/When/Then |

---

## 6. Requisitos no funcionales

### 6.1 Rendimiento
| Métrica | Requisito |
|--------|-------------|
| Tiempo de carga de la página | < 2 segundos |
| Tiempo de respuesta de la API | < 200ms (p95) |
| Usuarios concurrentes | 1000+ |
| Disponibilidad | 99.9% |

### 6.2 Seguridad
- [ ] Autenticación: {method}
- [ ] Autorización: {method}
- [ ] Cifrado de datos: en reposo y en tránsito
- [ ] Cumplimiento: RGPD, SOC2, etc.

### 6.3 Escalabilidad
- Capacidad de escalado horizontal
- Estrategia de sharding de la base de datos
- CDN para los recursos estáticos

### 6.4 Accesibilidad (WCAG)
- [ ] Conformidad con WCAG 2.1 nivel AA
- [ ] Compatibilidad con lectores de pantalla
- [ ] Navegación por teclado
- [ ] Ratios de contraste de color

### 6.5 Internacionalización
- [ ] Soporte multilingüe: {languages}
- [ ] Soporte RTL: Sí/No
- [ ] Localización de moneda y fechas

---

## 7. Scope & Constraints

### 7.1 Dentro del alcance
- Funcionalidad A
- Funcionalidad B
- Integración con X

### 7.2 Fuera del alcance
- Funcionalidad C (aplazada a la fase 2)
- Migración del sistema heredado
- Aplicaciones móviles nativas

### 7.3 Restricciones
| Tipo | Restricción | Impacto |
|------|------------|--------|
| Técnica | {constraint} | {impact} |
| De negocio | {constraint} | {impact} |
| De recursos | {constraint} | {impact} |
| De plazos | {constraint} | {impact} |

### 7.4 Assumptions
- Supuesto 1
- Supuesto 2
- Supuesto 3

### 7.5 Dependencias
| Dependencia | Tipo | Responsable | Estado |
|------------|------|-------|--------|
| {dependency} | Interna/Externa | {team} | En plazo/En riesgo |

---

## 8. Cronograma e hitos

### 8.1 Cronograma general

```
Fase 1: Descubrimiento y plan    [Semana 1-2]  ████░░░░░░░░
Fase 2: Diseño y arquitectura    [Semana 3-4]  ░░░░████░░░░
Fase 3: Sprint de desarrollo 1   [Semana 5-6]  ░░░░░░░░████
Fase 4: Sprint de desarrollo 2   [Semana 7-8]  ░░░░░░░░░░░░
Fase 5: Pruebas y QA             [Semana 9]    ░░░░░░░░░░░░
Fase 6: Lanzamiento y control    [Semana 10]   ░░░░░░░░░░░░
```

### 8.2 Hitos

| Hito | Descripción | Fecha objetivo | Responsable |
|-----------|-------------|-------------|-------|
| M1 | PRD aprobado | {date} | Producto |
| M2 | Especificación técnica completa | {date} | Ingeniería |
| M3 | MVP listo | {date} | Ingeniería |
| M4 | Lanzamiento beta | {date} | Producto |
| M5 | Versión general (GA) | {date} | Producto |

---

## 9. Risks & Mitigations

| ID | Riesgo | Impacto | Probabilidad | Estrategia de mitigación | Responsable |
|----|------|--------|-------------|---------------------|-------|
| R1 | {risk} | Alto | Media | {mitigation} | {owner} |
| R2 | {risk} | Medio | Baja | {mitigation} | {owner} |
| R3 | {risk} | Bajo | Alta | {mitigation} | {owner} |

---

## 10. Trazabilidad de requisitos

### 10.1 Identificadores de requisitos

Cada requisito funcional de la sección 5 usa un ID FR-xxx único. Estos ID son el principal punto de anclaje de la trazabilidad entre historias de usuario, código y tests.

| ID FR | Requisito | Prioridad | Historias | Estado |
|-------|-------------|----------|---------|--------|
| FR-001 | {requirement} | P0/P1/P2 | US-{xxx} | Borrador / Cubierto / Verificado |

### 10.2 Resumen de cobertura

| Métrica | Cantidad | Porcentaje |
|--------|-------|------------|
| Requisitos totales | {n} | 100% |
| Cubiertos por historias | {n} | {%} |
| Cubiertos por código | {n} | {%} |
| Cubiertos por tests | {n} | {%} |

> Ejecute `/bear-project:trace --gaps` para generar un informe de cobertura actualizado.
> Ejecute `/bear-project:trace` para ver la matriz de trazabilidad bidireccional completa.

---

## 11. Partes interesadas y aprobación

### 11.1 Partes interesadas

| Nombre | Rol | Responsabilidad |
|------|------|----------------|
| {name} | Product Owner | Aprobación final |
| {name} | Tech Lead | Viabilidad técnica |
| {name} | Responsable de diseño | Aprobación de UX |
| {name} | Responsable de QA | Visto bueno de calidad |

### 11.2 Firma de aprobación

| Rol | Nombre | Fecha | Firma |
|------|------|------|-----------|
| Product Owner | | | |
| Responsable de ingeniería | | | |
| Responsable de diseño | | | |

---

## 12. Anexos

### 12.1 Glosario
| Término | Definición |
|------|------------|
| {term} | {definition} |

### 12.2 Referencias
- [Enlace a un documento relacionado]
- [Enlace a la investigación]
- [Enlace al análisis de la competencia]

### 12.3 Historial de revisiones
| Versión | Fecha | Autor | Cambios |
|---------|------|--------|---------|
| 0.1 | {date} | {author} | Borrador inicial |
| 1.0 | {date} | {author} | Versión aprobada |
