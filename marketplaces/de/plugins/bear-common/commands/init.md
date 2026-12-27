---
description: "Bootstrap Bear-Craft in a new project, or analyze the codebase to set project context (--context)"
argument-hint: "[--context [--auto|--full]]"
---

# /init - Bootstrap Bear-Craft Structure

Initializes the Bear-Craft structure for a new project.

**$ARGUMENTS**

## Usage

| Mode / option | What it does | Replaces |
|---------------|------------------|----------|
| `/bear-common:init` | Bootstraps the Bear-Craft structure (technology, `.claude/`, `project-context.md`) | — |
| `/bear-common:init --context` | Analyzes the codebase and configures `.claude/rules/00-project-context.md` interactively | `/bear-common:init --context` |
| `/bear-common:init --context --auto` | Maximum detection, skips questions when a sensible default exists | `/bear-common:init --context --auto` |
| `/bear-common:init --context --full` | Full questionnaire (goals, technical debt, glossary) | `/bear-common:init --context --full` |

Without `--context`, follow the steps below. With `--context`, follow the "`--context` mode" section at the end of this document.

## Steps

### 1. Identify the Technology

Ask the user which technology to use:
- **C# / .NET** - Clean Architecture, CQRS, MediatR
- **Symfony / PHP** - Clean Architecture, DDD, Hexagonal
- **Flutter / Dart** - Clean Architecture, BLoC/Riverpod

### 2. Create the Structure

Depending on the chosen technology, create:

```
.claude/
├── CLAUDE.md               # Quick reference (copied from the template)
├── INDEX.md                # Full index
└── references/
    └── [technology]/       # Technology-specific references
        └── project-context.md  # Customized for the project
```

### 3. Customize project-context.md

Ask for the project information:
- Project name
- Short description
- Main entities
- External services
- Specific constraints

### 4. Templates by Technology

#### C# / .NET

```markdown
# Bear-Craft - {{PROJECT_NAME}}

**Stack**: .NET 10 LTS, C# 14, Clean Architecture, CQRS, MediatR, EF Core, xUnit

## Quick Reference

See `@.claude/INDEX.md` for condensed checklists and patterns.

## Full Documentation

For detailed rules: `@.claude/references/csharp/`

## Available Commands

- `/bear-csharp:check all` - Full compliance audit
- `/bear-csharp:check architecture` - Architecture validation
- `/bear-csharp:check code-quality` - Code quality analysis
- `/bear-csharp:check testing` - Test coverage analysis
- `/bear-csharp:check security` - Security audit (OWASP)
- `/bear-csharp:generate-feature` - Generate CQRS feature

## Docker Requirement

Always use Docker for commands to abstract from local environment.
```

#### Symfony / PHP

```markdown
# Bear-Craft - {{PROJECT_NAME}}

**Stack**: PHP 8.5, Symfony 8.1, Clean Architecture, DDD, Doctrine ORM

## Quick Reference

See `@.claude/references/symfony/CLAUDE.md` for quick patterns.

## Full Documentation

For detailed rules: `@.claude/references/symfony/`

## Key Files

- `architecture.md` - Clean Architecture DDD
- `quality-tools.md` - PHPStan 2.x, Rector 2.x, Deptrac v4
- `json-streamer.md` - JSON Streamer Component
- `object-mapper.md` - ObjectMapper Component

## Docker Requirement

Always use Docker for commands to abstract from local environment.
```

#### Flutter / Dart

```markdown
# Bear-Craft - {{PROJECT_NAME}}

**Stack**: Flutter 3.47+, Dart 3.13+, Clean Architecture, Riverpod/BLoC

## Quick Reference

See `@.claude/references/flutter/CLAUDE.md` for quick patterns.

## Full Documentation

For detailed rules: `@.claude/references/flutter/`

## Key Files

- `wasm.md` - WebAssembly compilation
- `mcp-integration.md` - Model Context Protocol
- `web-performance-2026.md` - Web optimization

## Docker Requirement

Use Docker for CI/CD. Local dev with flutter CLI.
```

### 5. Verification

After creation, display:
- Files created
- Recommended next steps
- Available commands

## Usage Example

```
User: /init

Claude: Which technology do you want to set up?
- C# / .NET (Clean Architecture, CQRS)
- Symfony / PHP (DDD, Hexagonal)
- Flutter / Dart (BLoC/Riverpod)

User: Symfony

Claude: Great! A few questions:
1. Project name?
2. Short description?
3. Main business entities?

[... file creation ...]

Structure created successfully!
- .claude/CLAUDE.md
- .claude/references/symfony/project-context.md

Next steps:
1. Customize project-context.md with your entities
2. Read symfony/CLAUDE.md for the patterns
3. Run make quality to check the code
```

## `--context` mode — Project context

Configures `.claude/rules/00-project-context.md` by analyzing the codebase, then asking targeted questions.

### Phase 1: Automatic detection

Analyze:

- **Configuration**: `package.json`, `composer.json`, `pubspec.yaml`, `requirements.txt` / `pyproject.toml`, `Cargo.toml`, `go.mod` (name, dependencies, framework)
- **Environment**: `.env`, `.env.example`, `config/`, `docker-compose.yml` (database, services, Redis…)
- **Structure**: `src/`, `lib/`, `app/`, `tests/`, `spec/`, `docs/`, `specifications/`, `.github/`, `.gitlab-ci.yml`
- **Domain**: `src/Entity/`, `src/Domain/`, `lib/models/`, `lib/domain/`, `models/`, `schemas/`, `migrations/`

Display a summary table (project name, language, framework, database, tests, CI/CD), the detected structure, the documentation found, and the list of what was not detected (which will be asked).

### Phase 2: Interactive questions

Ask only for the information NOT detected in phase 1. In `--auto` mode, skip the questions for which a sensible default exists.

**Essential questions:**

1. **Application type** (if not detected): REST API, Web Application, Mobile App, CLI Tool, Library/Package, Monorepo
2. **Business domain**: E-commerce, SaaS Platform, FinTech, HealthTech, EdTech, Social/Community, Media/Content, IoT, other
3. **Target users** (2-3 personas): role and main goal of the primary user, then of the secondary one (optional)
4. **Compliance**: GDPR, HIPAA, PCI-DSS, SOC2, none

**Extended questions** (`--full` mode only):

5. **Goals**: short term (3-6 months) and medium term (6-12 months)
6. **Known issues / technical debt** to document
7. **Glossary**: key business terms to define

### Phase 3: Generate the context file

Create `.claude/rules/00-project-context.md` with the following sections (header: "Auto-generated by `/bear-common:init --context` on {DATE}"):

| Section | Content |
|---------|---------|
| Plan Mode | Recommendation to enable plan mode before generating artifacts |
| Overview | `{PROJECT_NAME}` is a {TYPE} application in the {DOMAIN} domain, description taken from the README or from the user |
| Technical Stack | Language, framework, database, cache, tests, CI/CD |
| Project Structure | Detected directory tree |
| Business Domain | Key concepts (detected entities), bounded contexts if DDD |
| Users & Personas | Goal, pain points and key workflows per persona |
| Constraints | Compliance, performance targets (page < 3 s, API < 200 ms, 99.9% availability), security requirements (OWASP Top 10, input validation, authentication) |
| Goals | Short and medium term (or placeholder) |
| Known Issues / Technical Debt | Known issues (or placeholder) |
| Glossary | Business terms (or examples) |

### Phase 4: Validation and next steps

Display a summary (file created, project, type, stack, domain, compliance, number of personas), then recommend:

1. Review the generated file and fill in the placeholder sections
2. Add detailed bounded contexts if DDD
3. Document the key business workflows
4. Run the specialized agents: `@database-architect` (schema), `@api-designer` (endpoints)

Offer to open the file for review.

### Modes

| Mode | Behavior |
|------|--------------|
| `--context` | Detection + essential questions (type, domain, users, compliance) |
| `--context --auto` | Maximum auto-detection, questions skipped if there is a sensible default |
| `--context --full` | All questions, including goals, issues and glossary |

```bash
/bear-common:init --context
/bear-common:init --context --auto
/bear-common:init --context --full
```
