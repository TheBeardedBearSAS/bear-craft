---
description: Recorrido guiado e interactivo de 10 minutos para nuevos usuarios de Bear Craft
argument-hint: (sin argumentos)
allowed-tools: Read, Glob, Bash, Grep
---

# /getting-started - Tus primeros 10 minutos con Bear Craft

¡Te damos la bienvenida! Este asistente te ayuda a descubrir el valor de Bear Craft en menos de 10 minutos.

220 comandos pueden abrumar: busquemos los 3 que más importan para TU proyecto ahora mismo.

## Paso 1: detectar el stack de tu proyecto (30 segundos)

Analizando tu proyecto para identificar el stack tecnológico...

**Acciones:**
1. Buscar marcadores de tecnología en el directorio raíz:
   - `package.json` → JavaScript/TypeScript (React, Angular, Vue.js, React Native)
   - `composer.json` → PHP (Symfony, Laravel)
   - `pyproject.toml` o `requirements.txt` → Python
   - `pubspec.yaml` → Flutter/Dart
   - `*.csproj` o `*.sln` → C# / .NET
   - Paperclip es Node.js/TypeScript: no se detecta automáticamente; instálalo explícitamente con `--tech=paperclip`

2. En proyectos JavaScript/TypeScript, revisar las dependencias para determinar el framework:
   - Buscar `react`, `@angular/core`, `vue`, `react-native` en las dependencias de package.json

3. Si se encuentran varios archivos de tecnología:
   - Preguntar al usuario qué stack priorizar
   - Guardar el stack detectado

**Formato de salida:**

```
✓ Stack detectado: [Nombre de la tecnología]

Tu proyecto usa [Tecnología]. Bear Craft tiene comandos y agentes especializados para este stack.
```

## Paso 2: proponer 3 acciones de alto impacto (1 minuto)

Según el stack detectado, recomendar 3 comandos contextualizados que aporten valor inmediato.

### Correspondencia entre stack y comandos

**Symfony / PHP:**
- `/bear-symfony:check architecture` — Verificar el cumplimiento de Clean Architecture + DDD
- `/bear-symfony:check testing` — Analizar la cobertura y la calidad de los tests
- `/bear-symfony:check security` — Auditoría de seguridad OWASP Top 10:2025

**React:**
- `/bear-react:check code-quality` — TypeScript, ESLint, estándares de código
- `/bear-react:accessibility-check` — Auditoría de conformidad WCAG
- `/bear-react:bundle-analyze` — Identificar problemas de tamaño del bundle

**Python:**
- `/bear-python:check code-quality` — Ruff, type hints, PEP 8
- `/bear-python:check security` — Análisis de seguridad con Bandit
- `/bear-python:type-coverage` — Análisis de cobertura de tipos con MyPy/Pyright

**Flutter / Dart:**
- `/bear-flutter:check testing` — Cobertura de tests y golden tests
- `/bear-flutter:analyze-performance` — Análisis de reconstrucciones de widgets
- `/bear-flutter:golden-update` — Actualizar los tests de regresión visual

**Vue.js:**
- `/bear-vuejs:check code-quality` — Composition API, TypeScript, ESLint
- `/bear-vuejs:check architecture` — Validación de la estructura por funcionalidades
- `/bear-vuejs:check security` — Auditoría XSS, CSP, OWASP

**Laravel:**
- `/bear-laravel:check code-quality` — PER-CS 3.0, Pest 4/5, estándares de código
- `/bear-laravel:check testing` — Cobertura de tests con Pest
- `/bear-laravel:check security` — Auditoría OWASP, configuración de Sanctum

**Angular:**
- `/bear-angular:check code-quality` — Signals, componentes standalone, ESLint
- `/bear-angular:check architecture` — Estructura de módulos, grafo de dependencias
- `/bear-angular:check security` — Protección XSS, cabeceras de seguridad

**React Native:**
- `/bear-reactnative:check code-quality` — TypeScript, ESLint, patrones de código
- `/bear-reactnative:check architecture` — Estructura por funcionalidades, navegación
- `/bear-reactnative:app-size` — Análisis del tamaño del bundle

**C# / .NET:**
- `/bear-csharp:check architecture` — Validación de Clean Architecture + CQRS
- `/bear-csharp:check testing` — Cobertura y calidad con xUnit
- `/bear-csharp:check security` — Auditoría OWASP para .NET

**PHP (sin framework):**
- `/bear-php:check code-quality` — PSR-12, PHPStan nivel 10
- `/bear-php:check testing` — Cobertura de tests con Pest 5
- `/bear-php:check security` — Buenas prácticas de seguridad

**Desconocido o multistack:**
- `/bear-gate:check commit` — Quality gates antes de cada commit
- `/bear-team:audit` — Auditoría completa del proyecto (arquitectura, seguridad, rendimiento)

### Formato de salida

```
ℹ Victorias rápidas recomendadas para [Tecnología]

Según tu stack, estos 3 comandos te darán información inmediata:

1. ✓ /[command-1] — [explicación del valor en 2 frases]
   ¿Por qué ahora? [1 frase sobre el beneficio en TTFV]

2. ✓ /[command-2] — [explicación del valor en 2 frases]
   ¿Por qué ahora? [1 frase sobre el beneficio en TTFV]

3. ✓ /[command-3] — [explicación del valor en 2 frases]
   ¿Por qué ahora? [1 frase sobre el beneficio en TTFV]

Elige uno para ejecutarlo (escribe el número 1-3), o sáltate este paso y explora los 220 comandos con /help
```

## Paso 3: ejecutar con comentarios pedagógicos (5 minutos)

Cuando el usuario elige una acción (1, 2 o 3):

### Antes de la ejecución

Explicar el comando en términos sencillos:

```
▶ Ejecutando /[selected-command]...

Este comando:
- [Qué hace técnicamente]
- [Qué información vas a obtener]
- [Cómo te ayuda a mejorar la calidad del código / la seguridad / la arquitectura]

Es tu primer resultado con Bear Craft: veamos qué encontramos.
```

### Durante la ejecución

Ejecutar el comando elegido con los argumentos adecuados (normalmente, el directorio actual).

### Después de la ejecución

Resumir los resultados en un lenguaje accesible:

```
✓ Análisis completado

Hallazgos principales:
- [Resumir los 3 hallazgos principales en lenguaje sencillo]
- [Traducir los problemas técnicos a acciones concretas]
- [Distinguir las victorias rápidas de las mejoras a largo plazo]

Puntuación: [X]/100 (si procede)

Qué significa:
[2-3 frases que expliquen la puntuación y los siguientes pasos en lenguaje claro]
```

## Paso 4: siguientes pasos (1 minuto)

Sugerir acciones concretas de seguimiento:

```
⚡ ¿Y ahora qué?

Elige tu camino:

A. Ejecutar otra comprobación
   ℹ /[remaining-command-1] — [descripción breve]
   ℹ /[remaining-command-2] — [descripción breve]

B. Corregir un hallazgo
   → Elige un problema del informe anterior
   → Pídeme: "Ayúdame a corregir [descripción del problema]"
   → Te guiaré con TDD (desarrollo guiado por tests)

C. Unirte a la comunidad
   → ¿Preguntas? Únete a nuestro Discord: https://discord.gg/bear-craft
   → Consulta las normas de la comunidad: @COMMUNITY.md

📚 Recursos:
- Guía completa de inicio rápido: @docs/QUICKSTART.md (sección "First 10 Minutes")
- Los 220 comandos: /help
- Guías específicas por tecnología: @.claude/references/[your-tech]/

✓ ¡Has completado tus primeros 10 minutos con Bear Craft!

Escribe /bear-workflow:init cuando quieras empezar una funcionalidad con el flujo BMAD completo.
```

## Ejemplo de recorrido

### El usuario escribe: `/getting-started`

**Salida del paso 1:**
```
Buscando marcadores de tecnología en el proyecto...

✓ Stack detectado: React

Tu proyecto usa React 19.x. Bear Craft tiene más de 15 comandos especializados para el desarrollo con React.
```

**Salida del paso 2:**
```
ℹ Victorias rápidas recomendadas para React

Según tu stack, estos 3 comandos te darán información inmediata:

1. ✓ /bear-react:check code-quality — Analiza los tipos TypeScript, la configuración de ESLint y los estándares de código
   ¿Por qué ahora? Detecta pronto los errores habituales y aplica las buenas prácticas en todo tu equipo.

2. ✓ /bear-react:accessibility-check — Audita la conformidad con WCAG 2.2 y la navegación por teclado
   ¿Por qué ahora? El 15 % de los usuarios necesita funciones de accesibilidad: detecta los problemas antes que ellos.

3. ✓ /bear-react:bundle-analyze — Identifica las dependencias grandes que inflan tu bundle
   ¿Por qué ahora? Cada 100 KB cuestan dinero a los usuarios y ralentizan la carga: aquí hay victorias rápidas.

Elige uno para ejecutarlo (escribe el número 1-3), o sáltate este paso y explora los 220 comandos con /help
```

**El usuario escribe: 1**

**Salida del paso 3 (antes):**
```
▶ Ejecutando /bear-react:check code-quality...

Este comando:
- Analizará tus componentes según las buenas prácticas de TypeScript
- Comprobará la configuración de ESLint y sus infracciones
- Verificará las reglas de los Hooks de React y los patrones de componentes

Es tu primer resultado con Bear Craft: veamos qué encontramos.
```

**[El comando se ejecuta]**

**Salida del paso 3 (después):**
```
✓ Análisis completado

Hallazgos principales:
- 23 componentes sin definición de tipos de props (se arregla rápido con interfaces)
- ESLint configurado, pero 47 avisos ignorados con // eslint-disable
- 12 % de uso del tipo 'any' (el objetivo es <5 %)

Puntuación: 68/100

Qué significa:
Tu configuración de TypeScript es sólida, pero hay que afinarla. Empieza por los 23 tipos de props que faltan (victorias fáciles) y después aborda los avisos de ESLint. El uso de 'any' no es crítico, pero reducirlo mejora la seguridad de tipos.
```

**Salida del paso 4:**
```
⚡ ¿Y ahora qué?

Elige tu camino:

A. Ejecutar otra comprobación
   ℹ /bear-react:accessibility-check — Auditoría de conformidad WCAG
   ℹ /bear-react:bundle-analyze — Análisis del tamaño del bundle

B. Corregir un hallazgo
   → Elige un problema del informe anterior
   → Pídeme: "Ayúdame a corregir los tipos de props que faltan en UserProfile.tsx"
   → Te guiaré con TDD (desarrollo guiado por tests)

C. Unirte a la comunidad
   → ¿Preguntas? Únete a nuestro Discord: https://discord.gg/bear-craft
   → Consulta las normas de la comunidad: @COMMUNITY.md

📚 Recursos:
- Guía completa de inicio rápido: @docs/QUICKSTART.md (sección "First 10 Minutes")
- Los 220 comandos: /help
- Guías específicas de React: @.claude/references/react/

✓ ¡Has completado tus primeros 10 minutos con Bear Craft!

Escribe /bear-workflow:init cuando quieras empezar una funcionalidad con el flujo BMAD completo.
```

## Notas de implementación

### Lógica de detección de tecnologías

Usar la herramienta Bash para comprobar los archivos:

```bash
# Comprobar package.json
test -f package.json && echo "node"

# Comprobar composer.json
test -f composer.json && echo "php"

# Comprobar pyproject.toml o requirements.txt
(test -f pyproject.toml || test -f requirements.txt) && echo "python"

# Y así sucesivamente...
```

Para JavaScript/TypeScript, analizar package.json:

```bash
# Comprobar React
grep -q '"react"' package.json && echo "react"

# Comprobar Angular
grep -q '"@angular/core"' package.json && echo "angular"

# Comprobar Vue
grep -q '"vue"' package.json && echo "vuejs"

# Comprobar React Native
grep -q '"react-native"' package.json && echo "reactnative"
```

### Interacción con el usuario

El asistente debe:
1. ✅ Ser conversacional y acogedor
2. ✅ Usar símbolos (✓, ℹ, ⚠, ✗) para mayor claridad visual
3. ✅ Mantener cada paso por debajo de 3 minutos
4. ✅ Explicar los conceptos técnicos en lenguaje sencillo
5. ✅ Ofrecer acciones siguientes claras
6. ✅ Enlazar recursos para profundizar

### Accesibilidad

Seguir los estándares de accesibilidad P1-06:
- ✓ Usar símbolos claros con etiquetas de texto
- ✓ Sin indicadores basados solo en el color
- ✅ Explicaciones en lenguaje claro
- ✅ Navegación clara entre pasos

## Criterios de éxito

El usuario debe:
- ✓ Entender qué hace Bear Craft (en menos de 2 minutos)
- ✓ Obtener valor de su primer comando (en menos de 5 minutos)
- ✓ Saber qué hacer a continuación (caminos A/B/C claros)
- ✓ Sentirse con confianza para seguir explorando

Tiempo hasta el primer valor (TTFV): **< 10 minutos en total**

> ¿No sabes qué camino seguir? Consulta la página de decisión: https://github.com/TheBeardedBearSAS/bear-craft/blob/main/docs/guides/es/11-which-path.md
