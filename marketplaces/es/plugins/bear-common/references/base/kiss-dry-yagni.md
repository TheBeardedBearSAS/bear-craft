# Principios KISS, DRY, YAGNI

## Visión general

Los principios **KISS** (Keep It Simple, Stupid), **DRY** (Don't Repeat Yourself) y **YAGNI** (You Aren't Gonna Need It) son **obligatorios** para mantener un código simple, mantenible y evolutivo.

> **Referencias:**
> - `04-solid-principles.md` - Principios SOLID complementarios

---

## Tabla de contenidos

1. [KISS - Keep It Simple, Stupid](#kiss---keep-it-simple-stupid)
2. [DRY - Don't Repeat Yourself](#dry---dont-repeat-yourself)
3. [YAGNI - You Aren't Gonna Need It](#yagni---you-arent-gonna-need-it)
4. [Anti-patterns comunes](#anti-patterns-comunes)
5. [Checklist de validación](#checklist-de-validación)

---

## KISS - Keep It Simple, Stupid

### Definición

**La simplicidad debe ser un objetivo clave del diseño. La complejidad debe evitarse.**

El código mas simple es a menudo el mejor código.

### Reglas KISS

1. **Métodos cortos:** Objetivo < 10 lineas, limite máximo 20 lineas por método
2. **Complejidad ciclomática:** Máximo 10 por método (complejidad cognitiva: objetivo < 7, límite 10)
3. **Profundidad de indentacion:** Máximo 3 niveles
4. **Parámetros:** Máximo 4 parámetros por método
5. **Clases:** Máximo 200 lineas por clase

### Signos de violación

- Métodos de mas de 20 lineas
- Niveles de anidamiento profundos (> 3)
- Comentarios explicando lo que hace el código
- Dificultad para nombrar una función (hace demasiadas cosas)
- Tests complejos con mucho setup

### Aplicación

```
❌ MALO - Código complejo
┌─────────────────────────────────────────────┐
│ calculatePrice(order):                      │
│   total = 0                                 │
│   for item in order.items:                  │
│     price = item.basePrice                  │
│     if item.category == "food":             │
│       if item.isOrganic:                    │
│         if item.weight > 1:                 │
│           price = price * 0.9               │
│         else:                               │
│           price = price * 0.95              │
│       else:                                 │
│         // ... 50 lineas mas                │
│     // ... aun mas condiciones              │
│   return total                              │
└─────────────────────────────────────────────┘

✅ BUENO - Código descompuesto y simple
┌─────────────────────────────────────────────┐
│ PricingService:                             │
│   calculateTotal(order):                    │
│     return sum(                             │
│       calculateItemPrice(item)              │
│       for item in order.items               │
│     )                                       │
│                                             │
│ ItemPriceCalculator:                        │
│   calculate(item):                          │
│     basePrice = item.basePrice              │
│     return applyDiscounts(basePrice, item)  │
│                                             │
│ DiscountPolicy:                             │
│   apply(price, item): Money                 │
└─────────────────────────────────────────────┘
```

### Reglas de simplicidad

1. **Un solo return por método** (excepto early returns para validación)
2. **Sin else** cuando sea posible (early returns, guard clauses)
3. **Nombrado explicito** (sin necesidad de comentarios)
4. **Composición > Herencia**
5. **Inmutabilidad por defecto**

### Early Returns (Guard Clauses)

```
❌ MALO - Else anidados
function process(user):
  if user != null:
    if user.isActive:
      if user.hasPermission:
        // lógica de negocio
      else:
        throw NoPermission
    else:
      throw Inactive
  else:
    throw NotFound

✅ BUENO - Early returns
function process(user):
  if user == null:
    throw NotFound

  if not user.isActive:
    throw Inactive

  if not user.hasPermission:
    throw NoPermission

  // lógica de negocio (sin indentacion)
```

---

## DRY - Don't Repeat Yourself

### Definición

**Cada conocimiento debe tener una representación única, no ambigua y con autoridad en el sistema.**

No dupliques la lógica de negocio, las reglas de validación ni los algoritmos.

### Tipos de duplicación a evitar

| Tipo | Descripción | Solución |
|------|-------------|----------|
| **Lógica** | Mismo código en varios lugares | Extraer en una funcion/clase |
| **Conocimiento** | Mismas reglas de negocio redefinidas | Value Objects, Domain Services |
| **Estructural** | Mismos patrones repetidos | Abstracciones, Templates |
| **Documentación** | Misma info en varios formatos | Single Source of Truth |

### Aplicación

```
❌ MALO - Validación duplicada
┌─────────────────────────────────────────────┐
│ // En el Controller                         │
│ if not isValidEmail(email):                 │
│   throw InvalidEmail                        │
│                                             │
│ // En el Form                               │
│ emailField.addConstraint(EmailConstraint)   │
│                                             │
│ // En la Entity                             │
│ @Assert.Email                               │
│ email: string                               │
│                                             │
│ // 3 lugares con la misma regla!            │
└─────────────────────────────────────────────┘

✅ BUENO - Validación centralizada (Value Object)
┌─────────────────────────────────────────────┐
│ class Email:                                │
│   constructor(value):                       │
│     if not isValidEmail(value):             │
│       throw InvalidEmail(value)             │
│     this.value = value                      │
│                                             │
│ // Usado en todas partes:                   │
│ // - Entity: email: Email                   │
│ // - Form: transforma en Email              │
│ // - Controller: recibe Email               │
│                                             │
│ // UNA SOLA fuente de verdad!               │
└─────────────────────────────────────────────┘
```

### Regla de 3

> **No abstraer antes de haber visto el patrón 3 veces.**

```
// Visto 1 vez → copiar
// Visto 2 veces → anotar
// Visto 3 veces → abstraer
```

### DRY vs WET (Write Everything Twice)

**Duplicación aceptable:**
- Estructura similar pero tipos diferentes (type safety)
- Código de test (claridad > DRY)
- Configuración por entorno

**Duplicación a evitar:**
- Reglas de negocio
- Validación
- Algoritmos
- Cálculos

---

## YAGNI - You Aren't Gonna Need It

### Definición

**No implementes una funcionalidad hasta que sea necesaria.**

No codifiques para necesidades hipotéticas futuras.

### Signos de violación

- Código "por si acaso"
- Abstracciones prematuras
- Funcionalidades no solicitadas
- Soporte de casos que aun no existen
- Over-engineering

### Aplicación

```
❌ MALO - Over-engineering
┌─────────────────────────────────────────────┐
│ ExportService:                              │
│   export(data, format):                     │
│     if format == "csv":                     │
│       // implementado                       │
│     if format == "xml":                     │
│       // implementado (no solicitado)       │
│     if format == "json":                    │
│       // implementado (no solicitado)       │
│     if format == "pdf":                     │
│       // implementado (no solicitado)       │
│     if format == "xlsx":                    │
│       // implementado (no solicitado)       │
│                                             │
│ // Solo CSV es requerido!                   │
└─────────────────────────────────────────────┘

✅ BUENO - Solo lo necesario
┌─────────────────────────────────────────────┐
│ CsvExporter:                                │
│   export(data, filename):                   │
│     // Implementa UNICAMENTE CSV            │
│     // (el único formato requerido)         │
│                                             │
│ // Si se necesita en el futuro: nueva clase │
│ // Sin modificar lo existente (OCP)         │
└─────────────────────────────────────────────┘
```

### Checklist YAGNI

Antes de agregar una funcionalidad, pregúntate:

- [ ] **Es requerido AHORA?** (en el ticket actual)
- [ ] **Tiene test?** (test existente que falla)
- [ ] **Esta en el MVP?** (scope definido)
- [ ] **El cliente lo ha solicitado explícitamente?**

Si **NO** a alguna de estas preguntas → **YAGNI: No implementar**

### YAGNI vs Extensibilidad

**Buen equilibrio:** Código simple PERO extensible

```
✅ Primero una clase concreta
┌─────────────────────────────────────────────┐
│ class CsvExporter:                          │
│   export(data): bytes                       │
│     // Implementación CSV                   │
│                                             │
│ // Extraer interfaz con el 2.º formato      │
│ // (excepción: puerto del dominio, DIP)     │
└─────────────────────────────────────────────┘
```

---

## Anti-patterns comunes

### 1. Premature Optimization

```
❌ MALO
// Cache complejo antes de tener un problema de rendimiento
class Repository:
  cache = {}
  cacheTimestamps = {}
  CACHE_TTL = 300

  find(id):
    if id in cache and not expired(id):
      return cache[id]
    // ... complejidad innecesaria

✅ BUENO
// Implementación simple primero
class Repository:
  find(id):
    return database.find(id)

// Cache agregado SOLO si el profiling muestra un problema
```

### 2. Gold Plating

```
❌ MALO - Funcionalidades no solicitadas
class Notifier:
  sendEmail()      // ✅ Requerido
  sendSms()        // ❌ No solicitado
  sendPush()       // ❌ No solicitado
  sendWhatsApp()   // ❌ No solicitado

✅ BUENO - Solo lo necesario
class EmailNotifier:
  send()  // ✅ Unicamente email (requerido)
```

### 3. Speculative Generality

```
❌ MALO - Framework interno genérico
abstract class AbstractEntityManager
  abstract getEntityClass()
  findAll()
  findById()
  save()
  delete()
  // ... 50 métodos genéricos

class UserManager extends AbstractEntityManager
  // ... para UN caso de uso

✅ BUENO - Usar las herramientas existentes
class UserRepository:
  find(id): User
    return orm.find(User, id)
```

### 4. Lasagna Code

```
❌ MALO - Demasiadas capas
interface FinderInterface
interface SearchInterface extends FinderInterface
interface QueryInterface extends SearchInterface
abstract class AbstractFinder implements QueryInterface
class BaseFinder extends AbstractFinder
class ConcreteFinder extends BaseFinder
// Para hacer: finder.find(id)

✅ BUENO - Solo capas justificadas
interface RepositoryInterface    // Domain
class ConcreteRepository         // Infrastructure
// 2 capas son suficientes
```

---

## Checklist de validación

### Antes de cada commit

#### KISS
- [ ] Métodos < 10 lineas (limite 20)
- [ ] Complejidad cognitiva < 10 (métrica principal)
- [ ] Complejidad ciclomática < 10
- [ ] Indentacion max 3 niveles
- [ ] Parámetros max 4 por método
- [ ] Sin else anidados (early returns)
- [ ] Nombrado explicito (sin comentarios necesarios)

#### DRY
- [ ] Sin código duplicado 3 veces o más (regla de 3)
- [ ] Validación centralizada (Value Objects)
- [ ] Reglas de negocio en un solo lugar
- [ ] Sin duplicación de conocimiento

#### YAGNI
- [ ] Funcionalidad solicitada explícitamente
- [ ] Test que falla existe
- [ ] Dentro del scope del ticket actual
- [ ] Sin código "por si acaso"
- [ ] Sin abstracción prematura

### Métricas objetivo

| Métrica | Objetivo | Limite |
|---------|----------|--------|
| Lineas por método | < 10 | < 20 |
| Complejidad ciclomática | < 5 | < 10 |
| Complejidad cognitiva | < 7 | < 10 |
| Lineas por clase | < 150 | < 200 |
| Duplicación | 0% | < 3% |
| Cobertura de tests | > 80% | ≥ 80% |
| Dependencias por clase | < 5 | < 7 |

> Los umbrales de Cognitive Complexity (SonarQube S3776) < 7 / < 10 son una elección interna, deliberadamente mas estricta que el valor por defecto de Sonar (15 por función); relajarlos si el contexto del equipo lo requiere. Para C, C++ y Objective-C, el valor por defecto de Sonar es 25 ([fuente](https://community.sonarsource.com/t/s3776-reason-for-the-current-default-value-of-15/127103)).

---

## Recursos

- **Libro:** *The Pragmatic Programmer* - Andy Hunt & Dave Thomas
- **Libro:** *Clean Code* - Robert C. Martin
- **Articulo:** [KISS Principle](https://en.wikipedia.org/wiki/KISS_principle)
- **Articulo:** [DRY Principle](https://en.wikipedia.org/wiki/Don%27t_repeat_yourself)
- **Articulo:** [YAGNI](https://martinfowler.com/bliki/Yagni.html)

---

**Fecha de ultima actualización:** 2026-12
**Versión:** 1.1.0
**Autor:** The Bearded Bear
