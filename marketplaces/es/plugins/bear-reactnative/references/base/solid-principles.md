# Principios SOLID

## Visión general

Los principios SOLID son **obligatorios** para todo el código del proyecto. Estos principios garantizan un código mantenible, testeable y evolutivo.

> **Nota:** Este documento presenta los principios generales. Consulta las reglas especificas de tu tecnología para ejemplos concretos.

---

## Tabla de contenidos

1. [SRP - Single Responsibility Principle](#srp---single-responsibility-principle)
2. [OCP - Open/Closed Principle](#ocp---openclosed-principle)
3. [LSP - Liskov Substitution Principle](#lsp---liskov-substitution-principle)
4. [ISP - Interface Segregation Principle](#isp---interface-segregation-principle)
5. [DIP - Dependency Inversión Principle](#dip---dependency-inversión-principle)
6. [Checklist de validación](#checklist-de-validación)

---

## SRP - Single Responsibility Principle

### Definición

**Una clase debe tener una sola razón para cambiar.**

Cada clase, método o modulo debe tener una responsabilidad única y bien definida.

### Signos de violación

- Clase con "and" u "or" en el nombre
- Método que hace varias cosas no relacionadas
- Clase difícil de nombrar claramente
- Tests complejos que requieren muchos mocks

### Aplicación

```
❌ MALO - Multiples responsabilidades
┌─────────────────────────────────────┐
│ OrderService                        │
├─────────────────────────────────────┤
│ - validateOrder()                   │
│ - calculatePrice()                  │
│ - saveToDatabase()                  │
│ - sendEmail()                       │
│ - generatePDF()                     │
└─────────────────────────────────────┘

✅ BUENO - Responsabilidades separadas
┌─────────────────┐  ┌─────────────────┐
│ OrderValidator  │  │ PricingService  │
├─────────────────┤  ├─────────────────┤
│ - validate()    │  │ - calculate()   │
└─────────────────┘  └─────────────────┘

┌─────────────────┐  ┌─────────────────┐
│ OrderRepository │  │ EmailNotifier   │
├─────────────────┤  ├─────────────────┤
│ - save()        │  │ - notify()      │
└─────────────────┘  └─────────────────┘
```

### Ventajas

- ✅ **Testeabilidad:** Cada clase puede probarse de forma aislada
- ✅ **Mantenibilidad:** Los cambios están localizados
- ✅ **Reutilizabilidad:** Los componentes son independientes
- ✅ **Legibilidad:** Cada clase tiene un objetivo claro

---

## OCP - Open/Closed Principle

### Definición

**Las entidades de software deben estar abiertas a la extensión pero cerradas a la modificación.**

Se debe poder agregar nuevas funcionalidades sin modificar el código existente.

### Signos de violación

- Switch/case sobre tipos para determinar el comportamiento
- Modificaciones frecuentes de una misma clase
- Agregar funcionalidad = modificación de código existente

### Aplicación

```
❌ MALO - Modificación del código existente
┌─────────────────────────────────────┐
│ DiscountCalculator                  │
├─────────────────────────────────────┤
│ calculate(type):                    │
│   if type == "family":              │
│     return basePrice * 0.9          │
│   if type == "student":             │
│     return basePrice * 0.8          │
│   // Para agregar "senior" →        │
│   // modificar esta clase           │
└─────────────────────────────────────┘

✅ BUENO - Extensión via interfaces
┌─────────────────────────────────────┐
│ <<interface>>                       │
│ DiscountPolicy                      │
├─────────────────────────────────────┤
│ + apply(price): Money               │
│ + isApplicable(order): boolean      │
└─────────────────────────────────────┘
         △
         │
    ┌────┴────┬────────────┐
    │         │            │
┌───┴───┐ ┌───┴───┐ ┌──────┴──────┐
│Family │ │Student│ │SeniorPolicy │
│Policy │ │Policy │ │(nueva)      │
└───────┘ └───────┘ └─────────────┘
```

### Patrón Strategy

Utiliza el patrón Strategy para permitir la extensión:

1. Definir una interfaz para el comportamiento variable
2. Implementar cada variante en una clase separada
3. Inyectar las implementaciones via configuración

### Ventajas

- ✅ **Extensión fácil:** Nuevas funcionalidades = nuevas clases
- ✅ **Estabilidad:** El código existente no se modifica
- ✅ **Tests:** Sin regresión en el código existente
- ✅ **Evolutividad:** Agregar funcionalidades sin riesgo

---

## LSP - Liskov Substitution Principle

### Definición

**Los objetos de una clase derivada deben poder reemplazar los objetos de la clase base sin alterar la coherencia del programa.**

Los subtipos deben ser sustituibles por sus tipos base.

### Signos de violación

- Subclase que lanza excepciones no documentadas
- Método que verifica el tipo concreto antes de actuar
- Override que cambia el comportamiento esperado
- Precondiciones reforzadas o postcondiciones debilitadas

### Reglas

1. **Precondiciones:** No reforzar (aceptar al menos lo mismo)
2. **Postcondiciones:** No debilitar (garantizar al menos lo mismo)
3. **Invariantes:** Mantener los invariantes del padre
4. **Restricción histórica:** No modificar el estado de manera incompatible

### Aplicación

```
❌ MALO - Violación del contrato
┌─────────────────────────────────────┐
│ class Rectangle                     │
├─────────────────────────────────────┤
│ - width, height                     │
│ + setWidth(w)                       │
│ + setHeight(h)                      │
│ + area() = width * height           │
└─────────────────────────────────────┘
         △
         │
┌─────────────────────────────────────┐
│ class Square extends Rectangle     │
├─────────────────────────────────────┤
│ + setWidth(w):                      │
│     this.width = w                  │
│     this.height = w  // ❌ Viola LSP│
└─────────────────────────────────────┘

✅ BUENO - Contratos respetados
┌─────────────────────────────────────┐
│ <<interface>> Shape                 │
├─────────────────────────────────────┤
│ + area(): number                    │
└─────────────────────────────────────┘
         △
    ┌────┴────┐
    │         │
┌───┴───┐ ┌───┴───┐
│Rect.  │ │Square │
│w*h    │ │side²  │
└───────┘ └───────┘
```

### Ventajas

- ✅ **Polimorfismo seguro:** Las sustituciones siempre funcionan
- ✅ **Contratos claros:** Interfaces bien documentadas
- ✅ **Previsibilidad:** Sin sorpresas con los subtipos
- ✅ **Testeabilidad:** Los mocks respetan los contratos

---

## ISP - Interface Segregation Principle

### Definición

**Los clientes no deben depender de interfaces que no utilizan.**

Es mejor tener varias interfaces especificas que una interfaz general.

### Signos de violación

- Interfaz con muchos métodos (> 5)
- Clases que implementan métodos vacíos
- Métodos que lanzan `NotImplementedException`
- Clientes que solo usan una parte de la interfaz

### Aplicación

```
❌ MALO - Interfaz demasiado amplia
┌─────────────────────────────────────┐
│ <<interface>>                       │
│ UserRepository                      │
├─────────────────────────────────────┤
│ + find(id)                          │
│ + findAll()                         │
│ + save(user)                        │
│ + delete(user)                      │
│ + findByEmail(email)                │
│ + findByRole(role)                  │
│ + countByMonth(month)               │
│ + exportToCsv()                     │
│ + importFromCsv()                   │
│ + syncWithLDAP()                    │
└─────────────────────────────────────┘

✅ BUENO - Interfaces segregadas
┌─────────────────┐  ┌─────────────────┐
│ UserFinder      │  │ UserPersister   │
├─────────────────┤  ├─────────────────┤
│ + find(id)      │  │ + save(user)    │
│ + findAll()     │  │ + delete(user)  │
└─────────────────┘  └─────────────────┘

┌─────────────────┐  ┌─────────────────┐
│ UserSearcher    │  │ UserExporter    │
├─────────────────┤  ├─────────────────┤
│ + byEmail()     │  │ + toCsv()       │
│ + byRole()      │  │ + fromCsv()     │
└─────────────────┘  └─────────────────┘
```

### Ventajas

- ✅ **Acoplamiento débil:** Los clientes dependen del mínimo necesario
- ✅ **Flexibilidad:** Implementaciones parciales posibles
- ✅ **Testeabilidad:** Mocks mas simples (menos métodos)
- ✅ **Evolutividad:** Agregar interfaces sin impactar lo existente

---

## DIP - Dependency Inversión Principle

### Definición

**Los módulos de alto nivel no deben depender de los módulos de bajo nivel. Ambos deben depender de abstracciones.**

**Las abstracciones no deben depender de los detalles. Los detalles deben depender de las abstracciones.**

### Signos de violación

- Instanciacion directa de dependencias (`new ConcreteClass()`)
- Import de clases de infraestructura en la capa de negocio
- Acoplamiento fuerte con un framework o una biblioteca
- Tests difíciles de escribir sin base de datos real

### Aplicación

```
❌ MALO - Dependencia de las implementaciones
┌─────────────────────────────────────┐
│ OrderService                        │
├─────────────────────────────────────┤
│ - MySQLOrderRepository              │
│ - SmtpMailer                        │
│ - StripePaymentGateway              │
└─────────────────────────────────────┘
     │
     ▼ Depende de
┌─────────────────────────────────────┐
│ Infraestructura concreta            │
└─────────────────────────────────────┘

✅ BUENO - Dependencia de las abstracciones
┌─────────────────────────────────────┐
│ OrderService (Application Layer)    │
├─────────────────────────────────────┤
│ - OrderRepositoryInterface          │
│ - MailerInterface                   │
│ - PaymentGatewayInterface           │
└─────────────────────────────────────┘
     │
     ▼ Depende de
┌─────────────────────────────────────┐
│ Interfaces (Domain Layer)           │
└─────────────────────────────────────┘
     △
     │ Implementado por
┌─────────────────────────────────────┐
│ MySQL, Smtp, Stripe (Infra Layer)   │
└─────────────────────────────────────┘
```

### Arquitectura en capas

```
┌─────────────────────────────────────────────┐
│         PRESENTACIÓN (UI/API)               │
│   Controllers, Commands, Forms              │
├─────────────────────────────────────────────┤
│         APLICACIÓN (Use Cases)              │
│   Servicios que orquestan la lógica         │
│               │                             │
│       Depende de (Interfaces)               │
├─────────────────────────────────────────────┤
│            DOMINIO (Business)               │
│   Entidades, Value Objects, Interfaces      │
│               △                             │
│       Implementado por (Inversión)          │
├─────────────────────────────────────────────┤
│       INFRAESTRUCTURA (Técnica)             │
│   Repositories, Mailers, Gateways           │
└─────────────────────────────────────────────┘

✅ Las capas superiores dependen de abstracciones
✅ Las capas inferiores implementan esas abstracciones
✅ La lógica de negocio esta aislada de los detalles técnicos
```

### Ventajas

- ✅ **Testeabilidad:** Mocks y stubs fáciles de crear
- ✅ **Flexibilidad:** Cambio de implementación sin impacto
- ✅ **Aislamiento:** La lógica de negocio no depende de la infraestructura
- ✅ **Reutilizabilidad:** Las abstracciones son reutilizables

---

## Arquitecturas pragmáticas (2026)

La Clean Architecture estricta sigue siendo válida, pero un **Modular Monolith** (un único despliegue, módulos desacoplados) combinado con **Vertical Slices por módulo** es una alternativa habitual: cada funcionalidad agrupa sus capas, lo que acota el contexto que debe leer un desarrollador o un agente de IA. SOLID se aplica dentro de cada slice.

---

## Checklist de validación

### Antes de cada commit

#### SRP
- [ ] Cada clase tiene una sola responsabilidad claramente definida
- [ ] Los métodos hacen una sola cosa (objetivo < 10, max 20 lineas)
- [ ] Sin métodos con "y" u "o" en el nombre

#### OCP
- [ ] Nuevas funcionalidades agregadas por extensión, no por modificación
- [ ] Uso de interfaces y patrones Strategy
- [ ] Sin switch/if sobre tipos para determinar el comportamiento

#### LSP
- [ ] Los subtipos respetan los contratos de sus padres
- [ ] Sin precondiciones reforzadas en las subclases
- [ ] Sin postcondiciones debilitadas en las subclases
- [ ] Sin excepciones nuevas no documentadas

#### ISP
- [ ] Las interfaces son pequeñas y focalizadas (heuristica interna: < 5 métodos)
- [ ] Los clientes solo dependen de los métodos que utilizan
- [ ] Sin métodos `throw NotImplementedException()`

#### DIP
- [ ] Los use cases dependen de interfaces, no de implementaciones
- [ ] Las interfaces están en el dominio, no en la infraestructura
- [ ] Inyección de dependencias via constructor

---

## Recursos

- **Libro:** *Clean Architecture* - Robert C. Martin
- **Article:** [The Relevance of SOLID — Robert C. Martin](https://blog.cleancoder.com/uncle-bob/2020/10/18/Solid-Relevance.html)

---

**Fecha de ultima actualización:** 2026-12
**Versión:** 1.1.0
**Autor:** The Bearded Bear
