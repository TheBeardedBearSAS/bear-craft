# Princípios SOLID

## Visão Geral

Os princípios SOLID sao **obrigatórios** para todo o código do projeto. Esses princípios garantem um código mantenivel, testável e evolutivo.

> **Nota:** Este documento apresenta os princípios gerais. Consulte as regras especificas da sua tecnologia para exemplos concretos.

---

## Sumario

1. [SRP - Single Responsibility Principle](#srp---single-responsibility-principle)
2. [OCP - Open/Closed Principle](#ocp---openclosed-principle)
3. [LSP - Liskov Substitution Principle](#lsp---liskov-substitution-principle)
4. [ISP - Interface Segregation Principle](#isp---interface-segregation-principle)
5. [DIP - Dependency Inversion Principle](#dip---dependency-inversion-principle)
6. [Checklist de validação](#checklist-de-validação)

---

## SRP - Single Responsibility Principle

### Definição

**Uma classe deve ter apenas uma única razão para mudar.**

Cada classe, método ou modulo deve ter uma responsabilidade única e bem definida.

### Sinais de violação

- Classe com "and" ou "or" no nome
- Método que faz varias coisas nao relacionadas
- Classe difícil de nomear claramente
- Testes complexos necessitando muitos mocks

### Aplicação

```
RUIM - Múltiplas responsabilidades
+-------------------------------------+
| OrderService                        |
+-------------------------------------+
| - validateOrder()                   |
| - calculatePrice()                  |
| - saveToDatabase()                  |
| - sendEmail()                       |
| - generatePDF()                     |
+-------------------------------------+

BOM - Responsabilidades separadas
+-----------------+  +-----------------+
| OrderValidator  |  | PricingService  |
+-----------------+  +-----------------+
| - validate()    |  | - calculate()   |
+-----------------+  +-----------------+

+-----------------+  +-----------------+
| OrderRepository |  | EmailNotifier   |
+-----------------+  +-----------------+
| - save()        |  | - notify()      |
+-----------------+  +-----------------+
```

### Vantagens

- **Testabilidade:** Cada classe pode ser testada isoladamente
- **Manutenção:** As mudanças sao localizadas
- **Reutilização:** Os componentes sao independentes
- **Legibilidade:** Cada classe tem um objetivo claro

---

## OCP - Open/Closed Principle

### Definição

**As entidades de software devem ser abertas para extensão mas fechadas para modificação.**

Deve ser possível adicionar novas funcionalidades sem modificar o código existente.

### Sinais de violação

- Switch/case sobre tipos para determinar o comportamento
- Modificações frequentes de uma mesma classe
- Adição de funcionalidade = modificação de código existente

### Aplicação

```
RUIM - Modificação do código existente
+-------------------------------------+
| DiscountCalculator                  |
+-------------------------------------+
| calculate(type):                    |
|   if type == "family":              |
|     return basePrice * 0.9          |
|   if type == "student":             |
|     return basePrice * 0.8          |
|   // Para adicionar "senior" ->     |
|   // modificar esta classe          |
+-------------------------------------+

BOM - Extensão via interfaces
+-------------------------------------+
| <<interface>>                       |
| DiscountPolicy                      |
+-------------------------------------+
| + apply(price): Money               |
| + isApplicable(order): boolean      |
+-------------------------------------+
         ^
         |
    +----+----+------------+
    |         |            |
+-------+ +-------+ +-------------+
|Family | |Student| |SeniorPolicy |
|Policy | |Policy | |(nova)       |
+-------+ +-------+ +-------------+
```

### Pattern Strategy

Utilize o pattern Strategy para permitir a extensão:

1. Definir uma interface para o comportamento variável
2. Implementar cada variante em uma classe separada
3. Injetar as implementações via configuração

### Vantagens

- **Extensão fácil:** Novas funcionalidades = novas classes
- **Estabilidade:** O código existente nao e modificado
- **Testes:** Sem regressão no código existente
- **Evolução:** Adição de funcionalidades sem risco

---

## LSP - Liskov Substitution Principle

### Definição

**Os objetos de uma classe derivada devem poder substituir os objetos da classe base sem alterar a coerência do programa.**

Os subtipos devem ser substituíveis pelos seus tipos base.

### Sinais de violação

- Subclasse que lança exceções nao documentadas
- Método que verifica o tipo concreto antes de agir
- Override que muda o comportamento esperado
- Precondições reforçadas ou poscondicoes enfraquecidas

### Regras

1. **Precondições:** Nao reforçar (aceitar ao menos o mesmo)
2. **Poscondicoes:** Nao enfraquecer (garantir ao menos o mesmo)
3. **Invariantes:** Manter os invariantes do pai
4. **Restrição histórica:** Nao modificar o estado de maneira incompatível

### Aplicação

```
RUIM - Violação do contrato
+-------------------------------------+
| class Rectangle                     |
+-------------------------------------+
| - width, height                     |
| + setWidth(w)                       |
| + setHeight(h)                      |
| + area() = width * height           |
+-------------------------------------+
         ^
         |
+-------------------------------------+
| class Square extends Rectangle     |
+-------------------------------------+
| + setWidth(w):                      |
|     this.width = w                  |
|     this.height = w  // Viola LSP   |
+-------------------------------------+

BOM - Contratos respeitados
+-------------------------------------+
| <<interface>> Shape                 |
+-------------------------------------+
| + area(): number                    |
+-------------------------------------+
         ^
    +----+----+
    |         |
+-------+ +-------+
|Rect.  | |Square |
|w*h    | |side^2 |
+-------+ +-------+
```

### Vantagens

- **Polimorfismo seguro:** As substituições sempre funcionam
- **Contratos claros:** Interfaces bem documentadas
- **Previsibilidade:** Sem surpresas com os subtipos
- **Testabilidade:** Os mocks respeitam os contratos

---

## ISP - Interface Segregation Principle

### Definição

**Os clientes nao devem depender de interfaces que nao utilizam.**

E melhor ter varias interfaces especificas do que uma interface geral.

### Sinais de violação

- Interface com muitos métodos (> 5)
- Classes que implementam métodos vazios
- Métodos que lançam `NotImplementedException`
- Clientes que utilizam apenas parte da interface

### Aplicação

```
RUIM - Interface muito ampla
+-------------------------------------+
| <<interface>>                       |
| UserRepository                      |
+-------------------------------------+
| + find(id)                          |
| + findAll()                         |
| + save(user)                        |
| + delete(user)                      |
| + findByEmail(email)                |
| + findByRole(role)                  |
| + countByMonth(month)               |
| + exportToCsv()                     |
| + importFromCsv()                   |
| + syncWithLDAP()                    |
+-------------------------------------+

BOM - Interfaces segregadas
+-----------------+  +-----------------+
| UserFinder      |  | UserPersister   |
+-----------------+  +-----------------+
| + find(id)      |  | + save(user)    |
| + findAll()     |  | + delete(user)  |
+-----------------+  +-----------------+

+-----------------+  +-----------------+
| UserSearcher    |  | UserExporter    |
+-----------------+  +-----------------+
| + byEmail()     |  | + toCsv()       |
| + byRole()      |  | + fromCsv()     |
+-----------------+  +-----------------+
```

### Vantagens

- **Acoplamento fraco:** Os clientes dependem do mínimo necessário
- **Flexibilidade:** Implementações parciais possíveis
- **Testabilidade:** Mocks mais simples (menos métodos)
- **Evolução:** Adição de interfaces sem impactar o existente

---

## DIP - Dependency Inversion Principle

### Definição

**Os módulos de alto nível nao devem depender dos módulos de baixo nível. Ambos devem depender de abstrações.**

**As abstrações nao devem depender dos detalhes. Os detalhes devem depender das abstrações.**

### Sinais de violação

- Instanciação direta de dependências (`new ConcreteClass()`)
- Import de classes de infraestrutura na camada de negocio
- Acoplamento forte com um framework ou uma biblioteca
- Testes difíceis de escrever sem banco de dados real

### Aplicação

```
RUIM - Dependência das implementações
+-------------------------------------+
| OrderService                        |
+-------------------------------------+
| - MySQLOrderRepository              |
| - SmtpMailer                        |
| - StripePaymentGateway              |
+-------------------------------------+
     |
     v Depende de
+-------------------------------------+
| Infraestrutura concreta             |
+-------------------------------------+

BOM - Dependência das abstrações
+-------------------------------------+
| OrderService (Application Layer)    |
+-------------------------------------+
| - OrderRepositoryInterface          |
| - MailerInterface                   |
| - PaymentGatewayInterface           |
+-------------------------------------+
     |
     v Depende de
+-------------------------------------+
| Interfaces (Domain Layer)           |
+-------------------------------------+
     ^
     | Implementado por
+-------------------------------------+
| MySQL, Smtp, Stripe (Infra Layer)   |
+-------------------------------------+
```

### Arquitetura em camadas

```
+---------------------------------------------+
|         APRESENTAÇÃO (UI/API)               |
|   Controllers, Commands, Forms              |
+---------------------------------------------+
|         APLICAÇÃO (Use Cases)               |
|   Serviços que orquestram a logica          |
|               |                             |
|       Depende de (Interfaces)               |
+---------------------------------------------+
|            DOMÍNIO (Business)               |
|   Entidades, Value Objects, Interfaces      |
|               ^                             |
|       Implementado por (Inversão)           |
+---------------------------------------------+
|       INFRAESTRUTURA (Técnica)              |
|   Repositories, Mailers, Gateways           |
+---------------------------------------------+

As camadas superiores dependem de abstrações
As camadas inferiores implementam essas abstrações
A logica de negocio e isolada dos detalhes técnicos
```

### Vantagens

- **Testabilidade:** Mocks e stubs fáceis de criar
- **Flexibilidade:** Mudança de implementação sem impacto
- **Isolamento:** A logica de negocio nao depende da infraestrutura
- **Reutilização:** As abstrações sao reutilizáveis

---

## Arquiteturas pragmáticas (2026)

A Clean Architecture estrita continua válida, mas um **Modular Monolith** (uma única implantação, módulos desacoplados) combinado com **Vertical Slices por módulo** é uma alternativa comum: cada funcionalidade agrupa suas camadas, o que delimita o contexto que um desenvolvedor ou um agente de IA precisa ler. SOLID se aplica dentro de cada slice.

---

## Checklist de validação

### Antes de cada commit

#### SRP
- [ ] Cada classe tem uma única responsabilidade claramente definida
- [ ] Os métodos fazem uma única coisa (meta < 10, max 20 linhas)
- [ ] Sem métodos com "e" ou "ou" no nome

#### OCP
- [ ] Novas funcionalidades adicionadas por extensão, nao modificação
- [ ] Utilização de interfaces e patterns Strategy
- [ ] Sem switch/if sobre tipos para determinar o comportamento

#### LSP
- [ ] Os subtipos respeitam os contratos dos seus pais
- [ ] Sem precondições reforçadas nas subclasses
- [ ] Sem poscondicoes enfraquecidas nas subclasses
- [ ] Sem exceções novas nao documentadas

#### ISP
- [ ] As interfaces sao pequenas e focadas (heurística interna: < 5 métodos)
- [ ] Os clientes dependem apenas dos métodos que utilizam
- [ ] Sem métodos `throw NotImplementedException()`

#### DIP
- [ ] Os use cases dependem de interfaces, nao de implementações
- [ ] As interfaces estão no domínio, nao na infraestrutura
- [ ] Injeção de dependências via construtor

---

## Recursos

- **Livro:** *Clean Architecture* - Robert C. Martin
- **Article:** [The Relevance of SOLID — Robert C. Martin](https://blog.cleancoder.com/uncle-bob/2020/10/18/Solid-Relevance.html)

---

**Data da ultima atualização:** 2026-12
**Versão:** 1.1.0
**Autor:** The Bearded Bear
