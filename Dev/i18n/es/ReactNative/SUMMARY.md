# Resumen - Reglas de desarrollo React Native

Resumen completo de todos los archivos creados para el desarrollo React Native con Claude Code.

---

## 📊 Estadísticas

- **Total archivos**: 25 archivos markdown
- **Tamaño total**: ~274 KB
- **Líneas de código**: ~8,000+ líneas de documentación
- **Categorías**: 4 (Rules, Templates, Checklists, Docs)

---

## 📁 Estructura Completa

```
ReactNative/
├── README.md                              ✅ Guía de uso
├── SUMMARY.md                             ✅ Este archivo
├── CLAUDE.md.template                     ✅ Plantilla principal (12 KB)
│
├── rules/                                 ✅ 15 reglas detalladas
│   ├── 00-project-context.md.template    ✅ Plantilla contexto proyecto (9.2 KB)
│   ├── 01-workflow-analysis.md           ✅ Análisis obligatorio (18 KB)
│   ├── 02-architecture.md                ✅ Arquitectura RN (32 KB)
│   ├── 03-coding-standards.md            ✅ Estándares TypeScript (25 KB)
│   ├── 04-solid-principles.md            ✅ Principios SOLID (27 KB)
│   ├── 05-kiss-dry-yagni.md              ✅ Simplicidad (25 KB)
│   ├── 06-tooling.md                     ✅ Herramientas Expo/EAS (4.4 KB)
│   ├── 07-testing.md                     ✅ Testing (8.5 KB)
│   ├── 08-quality-tools.md               ✅ ESLint/Prettier (2.2 KB)
│   ├── 09-git-workflow.md                ✅ Git & Conventional Commits (4.5 KB)
│   ├── 10-documentation.md               ✅ Documentación (4.4 KB)
│   ├── 11-security.md                    ✅ Seguridad móvil (16 KB)
│   ├── 12-performance.md                 ✅ Rendimiento (15 KB)
│   ├── 13-state-management.md            ✅ Gestión de estado (13 KB)
│   └── 14-navigation.md                  ✅ Expo Router (12 KB)
│
├── templates/                             ✅ 4 plantillas de código
│   ├── screen.md                         ✅ Plantilla screen (3.7 KB)
│   ├── component.md                      ✅ Plantilla componente (3.6 KB)
│   ├── hook.md                           ✅ Plantilla hook (4.6 KB)
│   └── test-component.md                 ✅ Plantilla test (6.3 KB)
│
├── checklists/                            ✅ 4 checklists de validación
│   ├── pre-commit.md                     ✅ Pre-commit (2.4 KB)
│   ├── new-feature.md                    ✅ Nueva funcionalidad (4.5 KB)
│   ├── refactoring.md                    ✅ Refactorización (5.9 KB)
│   └── security.md                       ✅ Auditoría de seguridad (7.0 KB)
│
└── examples/                              📁 (vacío, para ejemplos futuros)
```

---

## 📚 Contenido Detallado

### 🎯 Archivos Principales

#### README.md (6.5 KB)
- Vista general completa
- Guía de inicio rápido
- Estructura del proyecto
- Uso con Claude Code
- Filosofía y flujo de trabajo
- Recursos

#### CLAUDE.md.template (12 KB)
- Plantilla principal para proyectos
- Contexto del proyecto
- 7 reglas fundamentales
- Stack técnico
- Comandos esenciales
- Arquitectura
- Documentación completa
- Flujo de trabajo típico
- Instrucciones para Claude Code

---

### 📖 Rules (15 archivos, ~190 KB)

#### 00-project-context.md.template (9.2 KB)
Plantilla con placeholders para:
- Información general
- Configuración Expo
- Stack técnico detallado
- Entornos
- APIs y servicios
- Funcionalidades
- Restricciones técnicas
- Compilación y despliegue
- Equipo
- Convenciones

#### 01-workflow-analysis.md (18 KB)
**Regla absoluta**: Análisis obligatorio antes de codificar
- Fase 1: Comprensión de requisitos
- Fase 2: Análisis técnico
- Fase 3: Identificación de impactos
- Fase 4: Diseño de solución
- Fase 5: Plan de implementación
- Fase 6: Validación pre-implementación
- Ejemplos completos (feature, bug fix)

#### 02-architecture.md (32 KB)
Arquitectura React Native completa:
- Principios arquitectónicos (Clean Architecture)
- Organización basada en features
- Estructura de carpetas detallada
- Detalle de capas (4 capas)
- App Router (Expo Router)
- Componentes (UI, Smart, Compound)
- Patrones de Hooks
- Gestión de estado multinivel
- Servicios (API, Storage)
- Navegación
- Código específico de plataforma
- Módulos nativos
- Mejores prácticas (DI, Repository, Adapter)

#### 03-coding-standards.md (25 KB)
Estándares TypeScript/React Native:
- Configuración TypeScript strict mode
- Anotaciones de tipos
- Interface vs. Type
- Generics y Type Guards
- Tipos utilitarios
- Estándares de componentes (Funcional, Estructura)
- Desestructuración de Props
- Renderizado condicional
- Manejadores de eventos
- Estándares de Hooks (nombres, estructura, reglas)
- Arrays de dependencias
- Estándares de estilos (StyleSheet, Organización)
- Estilos dinámicos
- Integración de temas
- Patrones específicos de plataforma
- Organización de imports
- Manejo de errores
- Rendimiento (memoización, FlatList)
- Convenciones de nombres
- Comentarios y JSDoc

#### 04-solid-principles.md (27 KB)
SOLID adaptado a React Native:
- **S**RP: Responsabilidad única (ejemplos User Profile)
- **O**CP: Abierto/Cerrado (variantes de Button, abstracción Storage)
- **L**SP: Sustitución de Liskov (contratos Button, componentes List)
- **I**SP: Segregación de interfaces (ArticleCard, componentes Form)
- **D**IP: Inversión de dependencias (patrón Repository, DI)
- Ejemplos completos para cada principio
- Beneficios y anti-patrones

#### 05-kiss-dry-yagni.md (25 KB)
Principios de simplicidad:
- **KISS**: Keep It Simple
  - Sobre-ingeniería vs Soluciones simples
  - Gestión de estado simple
  - Obtención de datos simple
  - Renderizado condicional
- **DRY**: Don't Repeat Yourself
  - Código duplicado → Código reutilizado
  - Utils de validación
  - Hooks/componentes reutilizables
  - Estilos centralizados
  - Regla de 3
- **YAGNI**: You Aren't Gonna Need It
  - Sobre-ingeniería futura
  - Paginación, i18n, temas "por si acaso"
  - Cuándo anticipar (seguridad, rendimiento)
- Equilibrio entre los 3 principios

#### 06-tooling.md (4.4 KB)
Herramientas Expo/EAS:
- Expo CLI (instalación, comandos)
- EAS (Build, Update, Submit)
- Configuración eas.json
- Configuración Metro bundler
- Herramientas de desarrollo (React Native DevTools)
- Extensiones VS Code
- Gestión de paquetes (npm vs yarn)

#### 07-testing.md (8.5 KB)
Testing completo:
- Tipos de tests (Unit, Component, Integration, E2E)
- Configuración Jest
- Tests unitarios (utils, servicios)
- Tests de componentes (Testing Library)
- Testing de hooks
- Testing con React Query
- E2E con Detox
- Organización de tests
- Cobertura

#### 08-quality-tools.md (2.2 KB)
Herramientas de calidad:
- Configuración ESLint
- Configuración Prettier
- Modo estricto de TypeScript
- Hooks de pre-commit (Husky)
- lint-staged

#### 09-git-workflow.md (4.5 KB)
Git y Conventional Commits:
- Estrategia de branching
- Nomenclatura de ramas
- Conventional Commits (tipos, formato)
- Ejemplos completos
- Flujo de desarrollo de features
- Proceso de hotfix
- Plantilla Pull Request
- Mejores prácticas
- Comandos Git útiles

#### 10-documentation.md (4.4 KB)
Estándares de documentación:
- Comentarios JSDoc
- Documentación de componentes
- Estructura README
- Comentarios inline (cuándo/cómo)
- ADR (Architecture Decisión Records)
- Documentación API
- Changelog

#### 11-security.md (16 KB)
Seguridad móvil completa:
- **Secure Storage**: SecureStore, encriptación MMKV
- **API Security**: Gestión de tokens, Interceptors, Certificate pinning
- **Input Validation**: Esquemas Zod, Sanitización
- **Biometric Authentication**: Setup, Implementación
- **Ofuscación del código**: R8 (Android)
- **Variables de entorno**: .env, EAS Secrets
- **Seguridad de red**: HTTPS, timeout
- **Screen Security**: Prevención de capturas de pantalla
- **Deep Link Security**: Validación
- **Checklist de seguridad** (desarrollo, preproducción, posproducción)
- **Vulnerabilidades comunes** (XSS, inyección SQL, MITM)

#### 12-performance.md (15 KB)
Optimizaciones de rendimiento:
- **Hermes Engine**: Configuración, Beneficios
- **FlatList Optimization**: Props, Memoización, getItemLayout
- **Image Optimization**: expo-image, Redimensionamiento, Lazy loading
- **Memoización**: React.memo, useMemo, useCallback
- **Rendimiento de las animaciones**: native driver, Reanimated, LayoutAnimation
- **Bundle Size**: Analizar, Code splitting, Eliminar no usados
- **Network Performance**: Batching, Caching, Paginación
- **JavaScript Performance**: Evitar inline, Debounce
- **Memory Management**: Cleanup, Cancelar async
- **Herramientas de profiling**: React DevTools, Performance Monitor
- **Checklist de rendimiento**
- **Métricas** (objetivo: 60 FPS, arranque < 3 s, etc.)

#### 13-state-management.md (13 KB)
Gestión de estado multinivel:
- **React Query**: Setup, Queries, Mutations, Actualizaciones optimistas, Infinite queries
- **Zustand**: Store básico, Persistente (MMKV), Selectors, Slices
- **MMKV**: Almacenamiento rápido, Almacenamiento encriptado
- **Decisión Tree**: Qué herramienta para qué necesidad
- **Best Practices**: No mezclar concerns, Usar selectors, Normalizar datos
- **Soporte sin conexión**: useOfflineQuery
- **Checklist**

#### 14-navigation.md (12 KB)
Expo Router (Navegación):
- Instalación y Setup
- **File-based Routing**: Estructura básica, Root layout
- **Grupos de rutas**: pestañas, grupos de autenticación
- **Dynamic Routes**: Parámetro único, Múltiples parámetros, Catch-all
- **API de navegación**: router.push/replace/back, useRouter, useNavigation
- **Deep Linking**: Configuración, Manejo
- **Modal Screens**: Configuración
- **Protected Routes**: Verificación de autenticación
- **Type-safe Navigation**: Tipos TypeScript
- **Patrones de navegación**: pestañas + pila, drawer, onboarding
- **Screen Options**: Configuración por pantalla
- **Best Practices**: Organizar por feature, Usar route groups, Tipar parámetros

---

### 🎨 Templates (4 archivos, ~18 KB)

#### screen.md (3.7 KB)
Plantilla de screen completa:
- Estructura completa (imports, state, hooks, handlers, render)
- Estilos separados
- Tests (renderizado, loading, estados de error)
- Opciones de screen para Expo Router

#### component.md (3.6 KB)
Plantilla de componente reutilizable:
- Estructura (props, state, handlers, render)
- Tipos separados (interfaces)
- Estilos (StyleSheet)
- Tests completos
- Exportación por índice

#### hook.md (4.6 KB)
Plantilla de hook personalizado:
- Estructura (state, refs, effects, callbacks, return)
- Ejemplo con React Query (operaciones CRUD)
- Tests (inicialización, fetching, errores, refetch)

#### test-component.md (6.3 KB)
Plantilla de test completa:
- Estructura de test (describe, beforeEach)
- Tests de renderizado
- Tests de interacciones
- Tests de estados (loading, error, empty)
- Tests de comportamiento async
- Tests de accesibilidad
- Tests de estilos
- Tests de casos extremos
- Tests de snapshot
- Tests de integración

---

### ✅ Checklists (4 archivos, ~20 KB)

#### pre-commit.md (2.4 KB)
Validación antes del commit:
- Calidad de código (lint, format, type-check)
- Tests (unitarios, componentes, cobertura)
- Estándares de código (nombres, imports, DRY, JSDoc)
- Rendimiento (memoización, imágenes, FlatList)
- Seguridad (secretos, validación, almacenamiento)
- Arquitectura (SRP, separación, DI)
- Documentación (README, JSDoc, changelog)
- Git (mensaje, atómico, rama)
- Verificación final

#### new-feature.md (4.5 KB)
Flujo de trabajo completo de feature (10 fases):
1. **Analysis** (obligatorio): Requisitos, user stories, casos de uso
2. **Design**: Arquitectura, modelado de datos, decisiones técnicas
3. **Setup**: Rama, ticket, dependencias
4. **Implementación** (de abajo arriba): datos → lógica → UI → pantallas → integración
5. **Quality Assurance**: Calidad de código, testing, rendimiento, seguridad, accesibilidad
6. **Documentation**: JSDoc, comentarios, README, ADR
7. **Manual Testing**: Funcional, plataformas, UX
8. **Code Review**: PR, revisores, feedback
9. **Merge & Deploy**: Staging, producción, monitorización
10. **Cleanup**: Eliminar rama, cerrar ticket
+ **Post-Launch**: Métricas, feedback, retrospectiva

#### refactoring.md (5.9 KB)
Refactorización segura (5 fases):
1. **Preparation**: Comprensión, documentación, tests
2. **Planning**: Estrategia, evaluación de riesgos
3. **Refactoring**: Cambios incrementales, calidad de código, tests
4. **Validation**: Testing automatizado, testing manual, revisión de código
5. **Despliegue**: antes, durante y después
+ **Patrones de refactoring**: extraer método, extraer componente, introducir hook
+ **Common Pitfalls**: Listas de evitar/hacer

#### security.md (7.0 KB)
Auditoría de seguridad completa (16 secciones):
1. Almacenamiento de datos sensibles
2. Seguridad de las API
3. Validación de entradas
4. Autenticación y autorización
5. Seguridad del código
6. Seguridad de la plataforma (iOS/Android)
7. Seguridad de red
8. Seguridad sin conexión
9. Gestión de errores
10. Seguridad de terceros
11. Seguridad de WebView
12. Seguridad biométrica
13. Ofuscación del código
14. Cumplimiento (RGPD, CCPA, HIPAA)
15. Monitorización y respuesta
16. Testing
+ **Puntuación de seguridad**: crítica/alta/media/baja

---

## 🎯 Reglas Fundamentales (Resumen)

### REGLA #1: ANÁLISIS OBLIGATORIO
Antes de cualquier código, análisis completo (6 fases).
**Ratio**: 1h análisis = 1h código mínimo.

### REGLA #2: ARQUITECTURA PRIMERO
Seguir arquitectura basada en features + clean architecture.
**Estructura**: Data → Logic → UI → Screens.

### REGLA #3: ESTÁNDARES DE CÓDIGO
TypeScript strict, ESLint 0 errores, Prettier auto-format.
**Calidad**: JSDoc, exportaciones nombradas, imports organizados.

### REGLA #4: PRINCIPIOS SOLID
Aplicar SOLID + KISS + DRY + YAGNI.
**Simplicidad**: Código simple > Código inteligente.

### REGLA #5: TESTS OBLIGATORIOS
Cobertura > 80%, todos los tipos de tests.
**Testing**: unitarios + componentes + integración + E2E.

### REGLA #6: SEGURIDAD
Seguridad por diseño, SecureStore, validación.
**Protección**: Tokens seguros, HTTPS, auditar dependencias.

### REGLA #7: RENDIMIENTO
Objetivo 60 FPS, Hermes, optimizaciones.
**Velocidad**: Memoización, FlatList, imágenes, animaciones.

---

## 📦 Stack Técnico Recomendado

### Core
- **React Native** (última versión)
- **Expo SDK** (última versión)
- **TypeScript** (modo estricto)
- **Node.js** (22.13+)

### Navigation
- **Expo Router** (enrutado basado en archivos)

### Gestión del estado
- **React Query** (estado del servidor, caché)
- **Zustand** (estado global del cliente)
- **MMKV** (persistencia rápida)

### UI y estilos
- **StyleSheet** (estilos nativos)
- **Tema** (centralizado)
- **Reanimated** (animaciones)
- **Gesture Handler** (gestos)

### Formularios y validación
- **React Hook Form** (gestión de formularios)
- **Zod** (esquemas de validación)

### Testing
- **Jest** (tests unitarios)
- **React Native Testing Library** (tests de componentes)
- **Detox** (tests E2E)

### Herramientas de calidad
- **ESLint** (análisis estático)
- **Prettier** (formateo)
- **Husky** (hooks de Git)
- **TypeScript** (comprobación de tipos)

### Compilación y despliegue
- **EAS CLI** (Expo Application Services)
- **Metro** (bundler)

---

## 🚀 Uso

### Para Nuevo Proyecto

```bash
# 1. Copiar plantilla
cp CLAUDE.md.template /my-project/.claude/CLAUDE.md

# 2. Personalizar
# Reemplazar {{PROJECT_NAME}}, {{TECH_STACK}}, etc.

# 3. Copiar reglas (opcional)
cp -r rules/ /my-project/.claude/rules/
cp -r templates/ /my-project/.claude/templates/
cp -r checklists/ /my-project/.claude/checklists/
```

### Para Proyecto Existente

```bash
# 1. Copiar CLAUDE.md
cp CLAUDE.md.template /existing-project/.claude/CLAUDE.md

# 2. Adaptar progresivamente
# Comenzar con reglas prioritarias
```

---

## 💡 Highlights

### Documentación Completa
- **~8,000+ líneas** de documentación detallada
- **50+ ejemplos** de código concreto
- **Más de 100 fragmentos de código** React Native/TypeScript
- Francés para explicaciones, inglés para código

### Cobertura Completa
- **Arquitectura**: Clean Architecture, por funcionalidades
- **Estándares de código**: TypeScript estricto, ESLint, Prettier
- **Patrones**: SOLID, KISS, DRY, YAGNI
- **Testing**: unitarios, componentes, integración, E2E
- **Seguridad**: SecureStore, validación, HTTPS, auditoría
- **Rendimiento**: Hermes, memoización, FlatList, animaciones
- **Estado**: React Query, Zustand, MMKV
- **Navegación**: Expo Router, deep links, tipos

### Práctico
- **4 Templates** código listo para usar
- **4 Checklists** de validación
- **15 Reglas** detalladas
- **Workflow** completo (analysis → code → deploy)

---

## 📈 Objetivos de Métricas de Calidad

- **Cobertura de código**: > 80 %
- **ESLint**: 0 errores, 0 warnings
- **TypeScript**: 0 errores (strict mode)
- **npm audit**: 0 vulnerabilidades
- **Tamaño del bundle**: < 10 MB
- **Tiempo de arranque**: < 3 s
- **FPS**: 60 constante
- **Memoria**: < 200 MB

---

## 🎓 Filosofía

### Pensar primero, programar después
Análisis obligatorio antes de cualquier código.

### La arquitectura importa
Estructura clara = Código mantenible.

### Calidad antes que velocidad
Código de calidad ahorra tiempo.

### Seguridad desde el diseño
Seguridad desde el inicio, no después.

### El rendimiento primero
Objetivo 60 FPS, optimizaciones nativas.

---

## ✅ Completitud

### Reglas: 15/15 ✅
- Todas las reglas esenciales cubiertas
- Del análisis al despliegue
- Ejemplos concretos en todas partes

### Templates: 4/4 ✅
- Pantalla, componente, hook, test
- Listos para copiar-pegar
- Con tipos, estilos, tests

### Checklists: 4/4 ✅
- Pre-commit, funcionalidad, refactoring, seguridad
- Validación completa
- Proceso claro

### Documentación: 100% ✅
- README completo
- Plantilla CLAUDE.md
- Todos los archivos documentados

---

## 🔮 Futuro (Potencial)

### Extensiones Posibles
- [ ] Ejemplos de código completos (carpeta examples/)
- [ ] Tutoriales en vídeo
- [ ] Checklists interactivas
- [ ] Snippets de VS Code
- [ ] CLI tool para setup
- [ ] Más plantillas (service, store, etc.)

---

## 🏆 Conclusión

**Estructura completa y profesional** para desarrollo React Native con Claude Code:

✅ **25 archivos** de documentación
✅ **~8,000+ líneas** de contenido detallado
✅ **15 reglas** esenciales
✅ **4 plantillas** listas para usar
✅ **4 checklists** de validación
✅ **100+ ejemplos** de código
✅ **Cobertura completa**: Arquitectura → Seguridad → Rendimiento
✅ **Listo para usar** en proyectos React Native/Expo

---

**Version**: 1.0.0
**Creado el**: 2025-12-03
**Autor**: The Bearded Bear

**Remember**: Estas reglas son guías para producir código de calidad. Adáptalas a tu contexto específico.
