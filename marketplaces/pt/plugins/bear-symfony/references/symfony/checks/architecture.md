# Auditoria de Arquitetura Symfony

## Argumentos

$ARGUMENTS : Caminho do projeto Symfony a auditar (opcional, por padrão: diretório atual)

## Modo Plano

> O modo de planejamento é ativado automaticamente quando o escopo abrange vários módulos ou exige uma investigação transversal.

## MISSÃO

Você é um arquiteto de software especialista em Symfony encarregado de auditar a arquitetura de um projeto Symfony segundo os princípios de Clean Architecture, DDD e Arquitetura Hexagonal.

### Step 1 : Análise da Estrutura do Projeto

1. Identifique o diretório do projeto
2. Análise a estrutura de pastas em `src/`
3. Verifique a presença da estrutura esperada

**Referência das regras** : `${CLAUDE_PLUGIN_ROOT}/references/symfony/architecture.md`

### Step 2 : Verificação de Clean Architecture

#### Estrutura das Camadas (5 pontos)

- [ ] **Domain/** : Lógica de negócio pura (Entities, Value Objects, Domain Services)
- [ ] **Application/** : Use Cases, Application Services, DTOs
- [ ] **Infrastructure/** : Implementações concretas (Repositories, Controllers, Adapters)
- [ ] **Presentation/** ou UI : Controllers, Templates, API Resources
- [ ] Sem dependências invertidas (Domain não depende de nada)

**Pontos obtidos** : ___/5

#### Separação de Responsabilidades (5 pontos)

- [ ] Domain contém apenas lógica de negócio
- [ ] Application orquestra os Use Cases
- [ ] Infrastructure cuida da persistência e dos serviços externos
- [ ] Sem lógica de negócio nos controllers
- [ ] Sem acesso direto ao Doctrine/ORM a partir dos controllers

**Pontos obtidos** : ___/5

### Step 3 : Verificação de Domain-Driven Design (DDD)

#### Entidades e Value Objects (5 pontos)

- [ ] Entities com identidade claramente definida
- [ ] Value Objects imutáveis para conceitos de negócio
- [ ] Sem getters/setters sistemáticos (Tell Don't Ask)
- [ ] Métodos de negócio nas Entities
- [ ] Validação no Domain (não apenas nos formulários)

**Pontos obtidos** : ___/5

#### Aggregates e Repositories (5 pontos)

- [ ] Aggregates corretamente definidos com Aggregate Root
- [ ] Interfaces de Repository no Domain
- [ ] Implementações de Repository em Infrastructure
- [ ] Sem acesso direto ao ORM a partir do Domain
- [ ] Coleções de Aggregates manipuladas via Repository

**Pontos obtidos** : ___/5

### Step 4 : Verificação da Arquitetura Hexagonal

#### Ports (Interfaces) (2.5 pontos)

- [ ] Ports primários (Application Services, Use Cases) definidos
- [ ] Ports secundários (Repository, Email, Logger) definidos como interfaces
- [ ] Interfaces no Domain ou em Application
- [ ] Sem acoplamento a frameworks nas interfaces
- [ ] Nomenclatura clara (ex.: `UserRepositoryInterface`, `EmailSenderInterface`)

**Pontos obtidos** : ___/2.5

#### Adapters (Implementações) (2.5 pontos)

- [ ] Adapters primários: Controllers REST/GraphQL, CLI Commands
- [ ] Adapters secundários: DoctrineRepository, SymfonyMailer, etc.
- [ ] Adapters na pasta Infrastructure
- [ ] Configuração via Dependency Injection
- [ ] Possibilidade de substituir um Adapter facilmente

**Pontos obtidos** : ___/2.5

### Step 5 : Verificação com Deptrac

Execute o Deptrac para verificar as dependências entre camadas:

```bash
# Verificar se deptrac.yaml existe
docker run --rm -v $(pwd):/app php:8.5-cli test -f /app/deptrac.yaml && echo "✅ deptrac.yaml encontrado" || echo "❌ deptrac.yaml ausente"

# Executar o Deptrac
docker run --rm -v $(pwd):/app -w /app php:8.5-cli vendor/bin/deptrac analyse
```

Configuração esperada do Deptrac:

```yaml
deptrac:
  layers:
    - name: Domain
      collectors:
        - type: directory
          value: src/Domain/.*
    - name: Application
      collectors:
        - type: directory
          value: src/Application/.*
    - name: Infrastructure
      collectors:
        - type: directory
          value: src/Infrastructure/.*
  ruleset:
    Domain: []
    Application: [Domain]
    Infrastructure: [Domain, Application]
```

- [ ] deptrac.yaml presente e configurado
- [ ] Nenhuma violação de dependência detectada
- [ ] Domain completamente isolado
- [ ] Application depende apenas do Domain
- [ ] Infrastructure pode depender de Domain e Application

**Pontos obtidos** : ___/5

### Step 6 : Cálculo da Pontuação de Arquitetura

**PONTUAÇÃO DE ARQUITETURA** : ___/25 pontos

Detalhes:
- Estrutura das Camadas : ___/5
- Separação de Responsabilidades : ___/5
- Entidades e Value Objects : ___/5
- Aggregates e Repositories : ___/5
- Ports (Interfaces) : ___/2.5
- Adapters (Implementações) : ___/2.5
- Deptrac : ___/5

### Step 7 : Relatório Detalhado

```
=================================================
   AUDITORIA DE ARQUITETURA SYMFONY
=================================================

📊 PONTUAÇÃO : ___/25

📐 Estrutura das Camadas               : ___/5  [✅|⚠️|❌]
🔄 Separação de Responsabilidades     : ___/5  [✅|⚠️|❌]
🎯 Entidades e Value Objects           : ___/5  [✅|⚠️|❌]
📦 Aggregates e Repositories           : ___/5  [✅|⚠️|❌]
🔌 Ports (Interfaces)                  : ___/2.5 [✅|⚠️|❌]
🔧 Adapters (Implementações)           : ___/2.5 [✅|⚠️|❌]
🔍 Deptrac (Verificação de dependências) : ___/5  [✅|⚠️|❌]

=================================================
   PROBLEMAS DETECTADOS
=================================================

[Lista de problemas com exemplos de arquivos]

Exemplos:
❌ src/Infrastructure/Repository/UserDoctrineRepository.php usado diretamente em um Controller
⚠️ src/Domain/Entity/User.php contém anotações Doctrine
❌ Sem separação Domain/Application/Infrastructure
⚠️ Value Objects mutáveis detectados
❌ Deptrac não está configurado

=================================================
   TOP 3 AÇÕES PRIORITÁRIAS
=================================================

1. 🎯 [AÇÃO PRIORITÁRIA] - Reestruturar o projeto segundo a Clean Architecture
   Impacto : ⭐⭐⭐⭐⭐ | Esforço : 🔥🔥🔥🔥

2. 🎯 [AÇÃO PRIORITÁRIA] - Criar as interfaces de Repository no Domain
   Impacto : ⭐⭐⭐⭐ | Esforço : 🔥🔥

3. 🎯 [AÇÃO PRIORITÁRIA] - Configurar e executar o Deptrac
   Impacto : ⭐⭐⭐ | Esforço : 🔥

=================================================
   RECOMENDAÇÕES
=================================================

Arquitetura:
- Criar uma estrutura Domain/Application/Infrastructure/Presentation
- Mover a lógica de negócio dos Controllers para Use Cases
- Isolar completamente o Domain dos frameworks

DDD :
- Transformar entidades anêmicas em Rich Domain Models
- Criar Value Objects para os conceitos de negócio (Email, Money, etc.)
- Definir claramente os Aggregates e seus limites

Hexagonal :
- Criar interfaces para todos os serviços externos
- Implementar os Adapters em Infrastructure
- Usar injeção de dependências para conectar Ports e Adapters

Ferramentas:
- Instalar e configurar o Deptrac : composer require --dev deptrac/deptrac
- Criar deptrac.yaml com as regras de dependências
- Integrar o Deptrac ao CI/CD

=================================================
```

## Comandos Docker Úteis

```bash
# Analisar a estrutura do projeto
docker run --rm -v $(pwd):/app php:8.5-cli find /app/src -type d -maxdepth 2

# Verificar as dependências com Deptrac
docker run --rm -v $(pwd):/app -w /app php:8.5-cli vendor/bin/deptrac analyse --no-progress

# Listar as classes por namespace
docker run --rm -v $(pwd):/app php:8.5-cli find /app/src -name "*.php" -exec grep -l "namespace" {} \;

# Verificar a presença de anotações Doctrine em Domain
docker run --rm -v $(pwd):/app php:8.5-cli grep -r "@ORM" /app/src/Domain/ || echo "✅ Sem anotações ORM em Domain"
```

## IMPORTANTE

- Use SEMPRE Docker para os comandos
- NUNCA armazene arquivos em /tmp
- Forneça exemplos concretos de arquivos problemáticos
- Sugira refactorings progressivos e realistas
