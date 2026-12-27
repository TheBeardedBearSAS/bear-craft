# Reglas de desarrollo React Native para Claude Code

Reglas de desarrollo completas para React Native (TypeScript + Expo) destinadas a Claude Code.

---

## 📁 Estructura

```
ReactNative/
├── README.md                           # Este archivo
├── CLAUDE.md.template                  # Template principal para proyectos
├── rules/                              # Reglas detalladas (15 archivos)
│   ├── 00-project-context.md.template
│   ├── 01-workflow-analysis.md
│   ├── 02-architecture.md
│   ├── 03-coding-standards.md
│   ├── 04-solid-principles.md
│   ├── 05-kiss-dry-yagni.md
│   ├── 06-tooling.md
│   ├── 07-testing.md
│   ├── 08-quality-tools.md
│   ├── 09-git-workflow.md
│   ├── 10-documentation.md
│   ├── 11-security.md
│   ├── 12-performance.md
│   ├── 13-state-management.md
│   └── 14-navigation.md
├── templates/                          # Templates de código
│   ├── screen.md
│   ├── component.md
│   ├── hook.md
│   └── test-component.md
└── checklists/                         # Checklists de validación
    ├── pre-commit.md
    ├── new-feature.md
    ├── refactoring.md
    └── security.md
```

---

## 🚀 Inicio rápido

### Para un Nuevo Proyecto

1. **Copiar el template**:
   ```bash
   cp CLAUDE.md.template /path/to/your/project/.claude/CLAUDE.md
   ```

2. **Personalizar**:
   - Reemplazar `{{PROJECT_NAME}}` por el nombre del proyecto
   - Reemplazar `{{TECH_STACK}}` por el stack tecnológico
   - Completar la información específica

3. **Copiar las reglas** (opcional pero recomendado):
   ```bash
   cp -r rules/ /path/to/your/project/.claude/rules/
   cp -r templates/ /path/to/your/project/.claude/templates/
   cp -r checklists/ /path/to/your/project/.claude/checklists/
   ```

### Para un Proyecto Existente

1. **Adaptar progresivamente**:
   - Comenzar por CLAUDE.md
   - Añadir las reglas prioritarias
   - Integrar los checklists
   - Adoptar los templates

---

## 📚 Documentación

### Reglas por Categoría

#### Fundamentos
- **00-project-context**: Template de contexto del proyecto
- **01-workflow-analysis**: Proceso de análisis obligatorio
- **02-architecture**: Arquitectura React Native/Expo
- **03-coding-standards**: Estándares TypeScript/React Native

#### Principios de Diseño
- **04-solid-principles**: SOLID adaptado a React Native
- **05-kiss-dry-yagni**: Principios de simplicidad

#### Herramientas y Calidad
- **06-tooling**: Expo CLI, EAS, Metro
- **07-testing**: Jest, Testing Library, Detox
- **08-quality-tools**: ESLint, Prettier, TypeScript
- **09-git-workflow**: Git & Conventional Commits
- **10-documentation**: Estándares de documentación

#### Producción
- **11-security**: Seguridad móvil (SecureStore, etc.)
- **12-performance**: Optimizaciones (Hermes, FlatList, etc.)
- **13-state-management**: React Query, Zustand, MMKV
- **14-navigation**: Expo Router

---

## 🎯 Reglas Fundamentales

### REGLA #1: ANÁLISIS OBLIGATORIO
**Antes de cualquier código, análisis completo.**

Ver: [rules/01-workflow-analysis.md](./rules/01-workflow-analysis.md)

### REGLA #2: ARCHITECTURE FIRST
**Respetar la arquitectura establecida.**

Ver: [rules/02-architecture.md](./rules/02-architecture.md)

### REGLA #3: ESTÁNDARES DE CÓDIGO
**TypeScript estricto, ESLint, Prettier.**

Ver: [rules/03-coding-standards.md](./rules/03-coding-standards.md)

### REGLA #4: PRINCIPIOS SOLID
**Aplicar SOLID, KISS, DRY, YAGNI.**

Ver: [rules/04-solid-principles.md](./rules/04-solid-principles.md)

### REGLA #5: TESTS OBLIGATORIOS
**Coverage > 80%.**

Ver: [rules/07-testing.md](./rules/07-testing.md)

### REGLA #6: SEGURIDAD
**Seguridad desde el diseño.**

Ver: [rules/11-security.md](./rules/11-security.md)

### REGLA #7: RENDIMIENTO
**Objetivo: 60 FPS.**

Ver: [rules/12-performance.md](./rules/12-performance.md)

---

## 📋 Templates

### Componente de pantalla
Template completo para crear una nueva pantalla con Expo Router.

Ver: [templates/screen.md](./templates/screen.md)

### Componente reutilizable
Template para componente reutilizable con tipos, estilos, tests.

Ver: [templates/component.md](./templates/component.md)

### Hook personalizado
Template para custom hook con React Query o lógica personalizada.

Ver: [templates/hook.md](./templates/hook.md)

### Test de componente
Template completo de tests para componentes.

Ver: [templates/test-component.md](./templates/test-component.md)

---

## ✅ Checklists

### Antes del commit
Validación antes de cada commit.

Ver: [checklists/pre-commit.md](./checklists/pre-commit.md)

**Puntos clave**:
- Lint del código (0 errores)
- Tests pasan
- Coverage mantenido
- Rendimiento correcto
- Comprobación de seguridad

### Nueva funcionalidad
Workflow completo para nueva funcionalidad.

Ver: [checklists/new-feature.md](./checklists/new-feature.md)

**Fases**:
1. Analysis
2. Design
3. Setup
4. Implementación (de abajo arriba)
5. Aseguramiento de la calidad
6. Documentation
7. Pruebas manuales
8. Revisión de código
9. Fusión y despliegue
10. Cleanup

### Refactoring
Proceso seguro de refactoring.

Ver: [checklists/refactoring.md](./checklists/refactoring.md)

**Enfoque**:
- Tests antes
- Commits pequeños
- Tests continuamente
- Comportamiento preservado

### Auditoría de seguridad
Auditoría de seguridad completa.

Ver: [checklists/security.md](./checklists/security.md)

**Áreas**:
- Almacenamiento de datos sensibles
- Seguridad de las API
- Validación de entradas
- Authentication
- Dependencies

---

## 🛠 Stack Recomendado

### Core
- React Native
- Expo SDK
- TypeScript
- Node.js

### Navigation
- **Expo Router** (enrutado basado en archivos)

### Gestión del estado
- **React Query** (estado del servidor)
- **Zustand** (estado global del cliente)
- **MMKV** (persistencia)

### UI
- StyleSheet (nativo)
- Reanimated (animaciones)
- Gesture Handler

### Formularios y validación
- React Hook Form
- Zod

### Testing
- Jest
- React Native Testing Library
- Detox (E2E)

### Tools
- ESLint
- Prettier
- Husky
- EAS CLI

---

## 📖 Uso con Claude Code

### Configuración Global

Añadir en `~/.claude/CLAUDE.md`:

```markdown
# Proyectos React Native

Para proyectos React Native, seguir las reglas:
/path/to/ReactNative/CLAUDE.md.template

Ver documentación completa:
/path/to/ReactNative/
```

### Configuración Por Proyecto

En el proyecto React Native:

```
my-react-native-app/
├── .claude/
│   ├── CLAUDE.md           # Copiado de CLAUDE.md.template
│   ├── rules/              # (opcional) Copiado de rules/
│   ├── templates/          # (opcional) Copiado de templates/
│   └── checklists/         # (opcional) Copiado de checklists/
├── src/
├── app/
└── package.json
```

Claude Code leerá automáticamente `.claude/CLAUDE.md`.

---

## 🎓 Filosofía

### Análisis Primero
**Pensar primero, programar después**

Siempre comenzar por:
1. Comprender la necesidad
2. Analizar lo existente
3. Diseñar la solución
4. LUEGO codificar

### La arquitectura importa
**Estructura clara = Código mantenible**

- Organización por funcionalidad
- Separación de responsabilidades
- Capas de Clean Architecture

### Calidad antes que velocidad
**Un código de calidad ahorra tiempo**

- Tests desde el principio
- Code review sistemático
- Estándares estrictos
- Refactoring continuo

### Seguridad desde el diseño
**La seguridad no es una opción**

- Tokens en SecureStore
- Validación de entradas
- Solo HTTPS
- Auditoría de dependencias

### El rendimiento primero
**Objetivo: 60 FPS**

- Motor Hermes
- Optimizaciones (memo, FlatList)
- Imágenes optimizadas
- Animaciones con native driver

---

## 🔄 Workflow Típico

### Desarrollo de funcionalidades

```
Requisito recibido
    ↓
ANÁLISIS (obligatorio)
    ↓
Design & Planning
    ↓
Setup (branch, ticket)
    ↓
Implementation (bottom-up)
    ├── 1. Types
    ├── 2. Services
    ├── 3. Hooks
    ├── 4. Components
    ├── 5. Screens
    └── 6. Integration
    ↓
Tests
    ↓
Quality Check
    ↓
Documentation
    ↓
Code Review
    ↓
Merge & Deploy
    ↓
Monitor
```

---

## 📊 Métricas de Calidad

### Objetivos

- **Cobertura de código**: > 80 %
- **ESLint**: 0 errores, 0 advertencias
- **TypeScript**: 0 errores (modo estricto)
- **npm audit**: 0 vulnerabilidades
- **Tamaño del bundle**: < 10 MB
- **Tiempo de arranque**: < 3 s
- **FPS**: 60 constante

---

## 🤝 Contributing

Para mejorar estas reglas:

1. Fork / Clone
2. Crear branch (`feature/improvement`)
3. Modificar las reglas
4. Probar con un proyecto real
5. Documentar los cambios
6. Pull Request

---

## 📄 License

MIT

---

## 👥 Autores

- **Creador**: The Bearded Bear
- **Contribuidores**: Ver CONTRIBUTORS.md

---

## 🔗 Recursos

### Documentación Oficial
- [Expo Docs](https://docs.expo.dev)
- [React Native Docs](https://reactnative.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

### Guías
- [React Query Docs](https://tanstack.com/query)
- [Zustand Docs](https://github.com/pmndrs/zustand)
- [Expo Router Docs](https://docs.expo.dev/router/introduction/)

### Buenas prácticas
- [OWASP Mobile Security](https://owasp.org/www-project-mobile-security/)
- [React Native Performance](https://reactnative.dev/docs/performance)

---

**Version**: 1.0.0
**Última actualización**: 2025-12-03

**Remember**: Estas reglas son guías, no dogmas. Adáptalas a tu contexto.
