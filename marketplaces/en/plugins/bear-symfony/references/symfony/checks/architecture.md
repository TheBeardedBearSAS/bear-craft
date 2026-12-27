# Symfony Architecture Audit

## Arguments

$ARGUMENTS : Path of the Symfony project to audit (optional, default: current directory)

## Plan Mode

> Plan mode is activated automatically when the scope spans multiple modules or requires cross-cutting investigation.

## MISSION

You are an expert Symfony software architect tasked with auditing the architecture of a Symfony project against the principles of Clean Architecture, DDD and Hexagonal Architecture.

### Step 1 : Project Structure Analysis

1. Identify the project directory
2. Analyze the folder structure in `src/`
3. Check that the expected structure is present

**Rules reference** : `${CLAUDE_PLUGIN_ROOT}/references/symfony/architecture.md`

### Step 2 : Clean Architecture Verification

#### Layer Structure (5 points)

- [ ] **Domain/** : Pure business logic (Entities, Value Objects, Domain Services)
- [ ] **Application/** : Use Cases, Application Services, DTOs
- [ ] **Infrastructure/** : Concrete implementations (Repositories, Controllers, Adapters)
- [ ] **Presentation/** or UI : Controllers, Templates, API Resources
- [ ] No inverted dependencies (Domain depends on nothing)

**Points obtained** : ___/5

#### Separation of Responsibilities (5 points)

- [ ] Domain contains only business logic
- [ ] Application orchestrates the Use Cases
- [ ] Infrastructure handles persistence and external services
- [ ] No business logic in controllers
- [ ] No direct access to Doctrine/ORM from controllers

**Points obtained** : ___/5

### Step 3 : Domain-Driven Design (DDD) Verification

#### Entities and Value Objects (5 points)

- [ ] Entities with a clearly defined identity
- [ ] Immutable Value Objects for business concepts
- [ ] No systematic getters/setters (Tell Don't Ask)
- [ ] Business methods in the Entities
- [ ] Validation in the Domain (not only in forms)

**Points obtained** : ___/5

#### Aggregates and Repositories (5 points)

- [ ] Aggregates correctly defined with an Aggregate Root
- [ ] Repository interfaces in the Domain
- [ ] Repository implementations in Infrastructure
- [ ] No direct access to the ORM from the Domain
- [ ] Aggregate collections handled through a Repository

**Points obtained** : ___/5

### Step 4 : Hexagonal Architecture Verification

#### Ports (Interfaces) (2.5 points)

- [ ] Primary ports (Application Services, Use Cases) defined
- [ ] Secondary ports (Repository, Email, Logger) defined as interfaces
- [ ] Interfaces in the Domain or Application
- [ ] No framework coupling in the interfaces
- [ ] Clear naming (e.g. `UserRepositoryInterface`, `EmailSenderInterface`)

**Points obtained** : ___/2.5

#### Adapters (Implementations) (2.5 points)

- [ ] Primary adapters: REST/GraphQL Controllers, CLI Commands
- [ ] Secondary adapters: DoctrineRepository, SymfonyMailer, etc.
- [ ] Adapters in the Infrastructure folder
- [ ] Configuration via Dependency Injection
- [ ] Ability to replace an Adapter easily

**Points obtained** : ___/2.5

### Step 5 : Verification with Deptrac

Run Deptrac to check the dependencies between layers:

```bash
# Check whether deptrac.yaml exists
docker run --rm -v $(pwd):/app php:8.5-cli test -f /app/deptrac.yaml && echo "✅ deptrac.yaml found" || echo "❌ deptrac.yaml missing"

# Run Deptrac
docker run --rm -v $(pwd):/app -w /app php:8.5-cli vendor/bin/deptrac analyse
```

Expected Deptrac configuration:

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

- [ ] deptrac.yaml present and configured
- [ ] No dependency violation detected
- [ ] Domain completely isolated
- [ ] Application depends only on the Domain
- [ ] Infrastructure may depend on Domain and Application

**Points obtained** : ___/5

### Step 6 : Architecture Score Calculation

**ARCHITECTURE SCORE** : ___/25 points

Details:
- Layer Structure : ___/5
- Separation of Responsibilities : ___/5
- Entities and Value Objects : ___/5
- Aggregates and Repositories : ___/5
- Ports (Interfaces) : ___/2.5
- Adapters (Implementations) : ___/2.5
- Deptrac : ___/5

### Step 7 : Detailed Report

```
=================================================
   SYMFONY ARCHITECTURE AUDIT
=================================================

📊 SCORE : ___/25

📐 Layer Structure                     : ___/5  [✅|⚠️|❌]
🔄 Separation of Responsibilities     : ___/5  [✅|⚠️|❌]
🎯 Entities and Value Objects          : ___/5  [✅|⚠️|❌]
📦 Aggregates and Repositories         : ___/5  [✅|⚠️|❌]
🔌 Ports (Interfaces)                 : ___/2.5 [✅|⚠️|❌]
🔧 Adapters (Implementations)          : ___/2.5 [✅|⚠️|❌]
🔍 Deptrac (Dependency check)          : ___/5  [✅|⚠️|❌]

=================================================
   ISSUES DETECTED
=================================================

[List of issues with file examples]

Examples:
❌ src/Infrastructure/Repository/UserDoctrineRepository.php used directly in a Controller
⚠️ src/Domain/Entity/User.php contains Doctrine annotations
❌ No Domain/Application/Infrastructure separation
⚠️ Mutable Value Objects detected
❌ Deptrac is not configured

=================================================
   TOP 3 PRIORITY ACTIONS
=================================================

1. 🎯 [PRIORITY ACTION] - Restructure the project following Clean Architecture
   Impact : ⭐⭐⭐⭐⭐ | Effort : 🔥🔥🔥🔥

2. 🎯 [PRIORITY ACTION] - Create the Repository interfaces in Domain
   Impact : ⭐⭐⭐⭐ | Effort : 🔥🔥

3. 🎯 [PRIORITY ACTION] - Configure and run Deptrac
   Impact : ⭐⭐⭐ | Effort : 🔥

=================================================
   RECOMMENDATIONS
=================================================

Architecture:
- Create a Domain/Application/Infrastructure/Presentation structure
- Move business logic from Controllers into Use Cases
- Completely isolate the Domain from frameworks

DDD :
- Turn anemic entities into Rich Domain Models
- Create Value Objects for business concepts (Email, Money, etc.)
- Clearly define the Aggregates and their boundaries

Hexagonal :
- Create interfaces for all external services
- Implement the Adapters in Infrastructure
- Use dependency injection to connect Ports and Adapters

Tools:
- Install and configure Deptrac : composer require --dev deptrac/deptrac
- Create deptrac.yaml with the dependency rules
- Integrate Deptrac into CI/CD

=================================================
```

## Useful Docker Commands

```bash
# Analyze the project structure
docker run --rm -v $(pwd):/app php:8.5-cli find /app/src -type d -maxdepth 2

# Check dependencies with Deptrac
docker run --rm -v $(pwd):/app -w /app php:8.5-cli vendor/bin/deptrac analyse --no-progress

# List classes by namespace
docker run --rm -v $(pwd):/app php:8.5-cli find /app/src -name "*.php" -exec grep -l "namespace" {} \;

# Check for Doctrine annotations in Domain
docker run --rm -v $(pwd):/app php:8.5-cli grep -r "@ORM" /app/src/Domain/ || echo "✅ No ORM annotations in Domain"
```

## IMPORTANT

- ALWAYS use Docker for commands
- NEVER store files in /tmp
- Provide concrete examples of problematic files
- Suggest progressive and realistic refactorings
