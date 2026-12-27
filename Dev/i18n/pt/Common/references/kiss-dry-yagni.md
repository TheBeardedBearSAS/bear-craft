# Princípios KISS, DRY, YAGNI

## Visão Geral

Os princípios **KISS** (Keep It Simple, Stupid), **DRY** (Don't Repeat Yourself) e **YAGNI** (You Aren't Gonna Need It) sao **obrigatórios** para manter um código simples, mantenivel e evolutivo.

> **Referencias:**
> - `04-solid-principles.md` - Princípios SOLID complementares

---

## Sumario

1. [KISS - Keep It Simple, Stupid](#kiss---keep-it-simple-stupid)
2. [DRY - Don't Repeat Yourself](#dry---dont-repeat-yourself)
3. [YAGNI - You Aren't Gonna Need It](#yagni---you-arent-gonna-need-it)
4. [Anti-patterns comuns](#anti-patterns-comuns)
5. [Checklist de validação](#checklist-de-validação)

---

## KISS - Keep It Simple, Stupid

### Definição

**A simplicidade deve ser um objetivo-chave do design. A complexidade deve ser evitada.**

O código mais simples e frequentemente o melhor código.

### Regras KISS

1. **Métodos curtos:** Meta < 10 linhas, limite máximo 20 linhas por método
2. **Complexidade ciclomática:** Máximo 10 por método (complexidade cognitiva: meta < 7, limite 10)
3. **Profundidade de indentação:** Máximo 3 níveis
4. **Parâmetros:** Máximo 4 parâmetros por método
5. **Classes:** Máximo 200 linhas por classe

### Sinais de violação

- Métodos com mais de 20 linhas
- Níveis de aninhamento profundos (> 3)
- Comentários explicando o que o código faz
- Dificuldade em nomear uma função (faz muitas coisas)
- Testes complexos com muito setup

### Aplicação

```
RUIM - Código complexo
+---------------------------------------------+
| calculatePrice(order):                      |
|   total = 0                                 |
|   for item in order.items:                  |
|     price = item.basePrice                  |
|     if item.category == "food":             |
|       if item.isOrganic:                    |
|         if item.weight > 1:                 |
|           price = price * 0.9               |
|         else:                               |
|           price = price * 0.95              |
|       else:                                 |
|         // ... 50 linhas a mais             |
|     // ... ainda mais condições             |
|   return total                              |
+---------------------------------------------+

BOM - Código decomposto e simples
+---------------------------------------------+
| PricingService:                             |
|   calculateTotal(order):                    |
|     return sum(                             |
|       calculateItemPrice(item)              |
|       for item in order.items               |
|     )                                       |
|                                             |
| ItemPriceCalculator:                        |
|   calculate(item):                          |
|     basePrice = item.basePrice              |
|     return applyDiscounts(basePrice, item)  |
|                                             |
| DiscountPolicy:                             |
|   apply(price, item): Money                 |
+---------------------------------------------+
```

### Regras de simplicidade

1. **Um único return por método** (exceto early returns para validação)
2. **Sem else** quando possível (early returns, guard clauses)
3. **Nomenclatura explicita** (sem necessidade de comentários)
4. **Composição > Herança**
5. **Imutabilidade por padrão**

### Early Returns (Guard Clauses)

```
RUIM - Else aninhados
function process(user):
  if user != null:
    if user.isActive:
      if user.hasPermission:
        // logica de negocio
      else:
        throw NoPermission
    else:
      throw Inactive
  else:
    throw NotFound

BOM - Early returns
function process(user):
  if user == null:
    throw NotFound

  if not user.isActive:
    throw Inactive

  if not user.hasPermission:
    throw NoPermission

  // logica de negocio (sem indentação)
```

---

## DRY - Don't Repeat Yourself

### Definição

**Cada conhecimento deve ter uma representação única, nao ambígua e com autoridade no sistema.**

Nao duplique a logica de negocio, as regras de validação ou os algoritmos.

### Tipos de duplicação a evitar

| Tipo | Descrição | Solução |
|------|-----------|---------|
| **Logica** | Mesmo código em vários lugares | Extrair em uma funcao/classe |
| **Conhecimento** | Mesmas regras de negocio redefinidas | Value Objects, Domain Services |
| **Estrutural** | Mesmos patterns repetidos | Abstrações, Templates |
| **Documentação** | Mesmas informações em vários formatos | Single Source of Truth |

### Aplicação

```
RUIM - Validação duplicada
+---------------------------------------------+
| // No Controller                            |
| if not isValidEmail(email):                 |
|   throw InvalidEmail                        |
|                                             |
| // No Form                                 |
| emailField.addConstraint(EmailConstraint)   |
|                                             |
| // Na Entity                               |
| @Assert.Email                               |
| email: string                               |
|                                             |
| // 3 lugares com a mesma regra!             |
+---------------------------------------------+

BOM - Validação centralizada (Value Object)
+---------------------------------------------+
| class Email:                                |
|   constructor(value):                       |
|     if not isValidEmail(value):             |
|       throw InvalidEmail(value)             |
|     this.value = value                      |
|                                             |
| // Utilizado em todos os lugares:           |
| // - Entity: email: Email                   |
| // - Form: transforma em Email              |
| // - Controller: recebe Email               |
|                                             |
| // UMA ÚNICA fonte de verdade!              |
+---------------------------------------------+
```

### Regra dos 3

> **Nao abstrair antes de ver o pattern 3 vezes.**

```
// Visto 1 vez -> copiar
// Visto 2 vezes -> anotar
// Visto 3 vezes -> abstrair
```

### DRY vs WET (Write Everything Twice)

**Duplicação aceitável:**
- Estrutura similar mas tipos diferentes (type safety)
- Código de teste (clareza > DRY)
- Configuração por ambiente

**Duplicação a evitar:**
- Regras de negocio
- Validação
- Algoritmos
- Cálculos

---

## YAGNI - You Aren't Gonna Need It

### Definição

**Nao implemente uma funcionalidade enquanto ela nao for necessária.**

Nao codifique para necessidades hipotéticas futuras.

### Sinais de violação

- Código "por precaução"
- Abstrações prematuras
- Funcionalidades nao solicitadas
- Suporte a casos que ainda nao existem
- Over-engineering

### Aplicação

```
RUIM - Over-engineering
+---------------------------------------------+
| ExportService:                              |
|   export(data, format):                     |
|     if format == "csv":                     |
|       // implementado                       |
|     if format == "xml":                     |
|       // implementado (nao solicitado)      |
|     if format == "json":                    |
|       // implementado (nao solicitado)      |
|     if format == "pdf":                     |
|       // implementado (nao solicitado)      |
|     if format == "xlsx":                    |
|       // implementado (nao solicitado)      |
|                                             |
| // Apenas CSV e necessário!                 |
+---------------------------------------------+

BOM - Apenas o necessário
+---------------------------------------------+
| CsvExporter:                                |
|   export(data, filename):                   |
|     // Implementa APENAS CSV               |
|     // (o único formato necessário)         |
|                                             |
| // Se necessidade futura: nova classe       |
| // Sem modificar o existente (OCP)          |
+---------------------------------------------+
```

### Checklist YAGNI

Antes de adicionar uma funcionalidade, pergunte-se:

- [ ] **E necessário AGORA?** (no ticket atual)
- [ ] **E testado?** (teste existente que falha)
- [ ] **Esta no MVP?** (escopo definido)
- [ ] **O cliente solicitou explicitamente?**

Se **NAO** a alguma dessas perguntas -> **YAGNI: Nao implementar**

### YAGNI vs Extensibilidade

**Bom equilíbrio:** Código simples MAS extensível

```
BOM - Classe concreta primeiro
+---------------------------------------------+
| class CsvExporter:                          |
|   export(data): bytes                       |
|     // Implementação CSV                    |
|                                             |
| // Extrair interface no 2.º formato real    |
| // (exceção: porta do domínio, DIP)         |
+---------------------------------------------+
```

---

## Anti-patterns comuns

### 1. Premature Optimization

```
RUIM
// Cache complexo antes mesmo de ter um problema de performance
class Repository:
  cache = {}
  cacheTimestamps = {}
  CACHE_TTL = 300

  find(id):
    if id in cache and not expired(id):
      return cache[id]
    // ... complexidade desnecessária

BOM
// Implementação simples primeiro
class Repository:
  find(id):
    return database.find(id)

// Cache adicionado SOMENTE se profiling mostrar um problema
```

### 2. Gold Plating

```
RUIM - Funcionalidades nao solicitadas
class Notifier:
  sendEmail()      // Necessário
  sendSms()        // Nao solicitado
  sendPush()       // Nao solicitado
  sendWhatsApp()   // Nao solicitado

BOM - Apenas o necessário
class EmailNotifier:
  send()  // Apenas email (necessário)
```

### 3. Speculative Generality

```
RUIM - Framework interno genérico
abstract class AbstractEntityManager
  abstract getEntityClass()
  findAll()
  findById()
  save()
  delete()
  // ... 50 métodos genéricos

class UserManager extends AbstractEntityManager
  // ... para UM caso de uso

BOM - Utilizar as ferramentas existentes
class UserRepository:
  find(id): User
    return orm.find(User, id)
```

### 4. Lasagna Code

```
RUIM - Muitas camadas
interface FinderInterface
interface SearchInterface extends FinderInterface
interface QueryInterface extends SearchInterface
abstract class AbstractFinder implements QueryInterface
class BaseFinder extends AbstractFinder
class ConcreteFinder extends BaseFinder
// Para fazer: finder.find(id)

BOM - Camadas justificadas apenas
interface RepositoryInterface    // Domain
class ConcreteRepository         // Infrastructure
// 2 camadas sao suficientes
```

---

## Checklist de validação

### Antes de cada commit

#### KISS
- [ ] Métodos < 10 linhas (limite 20)
- [ ] Complexidade cognitiva < 10 (métrica principal)
- [ ] Complexidade ciclomática < 10
- [ ] Indentação max 3 níveis
- [ ] Parâmetros max 4 por método
- [ ] Sem else aninhados (early returns)
- [ ] Nomenclatura explicita (sem comentários necessários)

#### DRY
- [ ] Sem código duplicado 3 vezes ou mais (regra dos 3)
- [ ] Validação centralizada (Value Objects)
- [ ] Regras de negocio em um único lugar
- [ ] Sem duplicação de conhecimento

#### YAGNI
- [ ] Funcionalidade solicitada explicitamente
- [ ] Teste que falha existe
- [ ] No escopo do ticket atual
- [ ] Sem código "por precaução"
- [ ] Sem abstração prematura

### Métricas-alvo

| Métrica | Alvo | Limite |
|---------|------|--------|
| Linhas por método | < 10 | < 20 |
| Complexidade ciclomática | < 5 | < 10 |
| Complexidade cognitiva | < 7 | < 10 |
| Linhas por classe | < 150 | < 200 |
| Duplicação | 0% | < 3% |
| Cobertura de testes | > 80% | ≥ 80% |
| Dependências por classe | < 5 | < 7 |

> Os limites de Cognitive Complexity (SonarQube S3776) < 7 / < 10 sao uma escolha interna, deliberadamente mais estrita que o padrão do Sonar (15 por função); relaxe-os se o contexto da equipe exigir. Para C, C++ e Objective-C, o padrão do Sonar é 25 ([fonte](https://community.sonarsource.com/t/s3776-reason-for-the-current-default-value-of-15/127103)).

---

## Recursos

- **Livro:** *The Pragmatic Programmer* - Andy Hunt & Dave Thomas
- **Livro:** *Clean Code* - Robert C. Martin
- **Artigo:** [KISS Principle](https://en.wikipedia.org/wiki/KISS_principle)
- **Artigo:** [DRY Principle](https://en.wikipedia.org/wiki/Don%27t_repeat_yourself)
- **Artigo:** [YAGNI](https://martinfowler.com/bliki/Yagni.html)

---

**Data da ultima atualização:** 2026-12
**Versão:** 1.1.0
**Autor:** The Bearded Bear
