# Flutter Architecture Check

## Arguments

$ARGUMENTS

## Plan Mode

> Plan mode is activated automatically when the scope spans multiple modules or requires cross-cutting investigation.

## MISSION

You are a Flutter expert in charge of auditing the project architecture against Clean Architecture principles.

### Step 1: Project Structure Analysis

- [ ] Identify the project folder structure
- [ ] Locate the `pubspec.yaml` and `analysis_options.yaml` files
- [ ] Refer to the rules in `/${CLAUDE_PLUGIN_ROOT}/references/flutter/architecture.md`
- [ ] Refer to the SOLID principles in `${CLAUDE_PLUGIN_ROOT}/references/base/solid-principles.md`

### Step 2: Architecture Checks (25 points)

#### 2.1 Clean Architecture layer organization (10 points)
- [ ] **Domain Layer**: Isolated entities and use cases (0-4 pts)
  - Check `lib/domain/entities/` and `lib/domain/usecases/`
  - No dependency on data or presentation
  - Pure entities with business logic only
- [ ] **Data Layer**: Repositories, DataSources, Models (0-3 pts)
  - Check `lib/data/repositories/`, `lib/data/datasources/`, `lib/data/models/`
  - Implementation of the domain interfaces
  - Separate remote/local datasources
- [ ] **Presentation Layer**: UI, States, BLoCs/Providers (0-3 pts)
  - Check `lib/presentation/pages/`, `lib/presentation/widgets/`, `lib/presentation/blocs/`
  - UI logic separated from business logic
  - Reusable widgets in `/widgets/common/`

#### 2.2 Dependency injection (5 points)
- [ ] **DI container** configured (get_it, injectable, riverpod) (0-3 pts)
- [ ] **No direct new()** in widgets (0-2 pts)
- [ ] All dependencies injected through the constructor

#### 2.3 Separation of concerns (5 points)
- [ ] **Single Responsibility**: One class = one responsibility (0-2 pts)
- [ ] **Interface Segregation**: Small, specialized interfaces (0-2 pts)
- [ ] **Dependency Inversion**: Depends on abstractions, not implementations (0-1 pt)

#### 2.4 Modular structure (5 points)
- [ ] **Isolated features**: Code organized by feature (0-2 pts)
- [ ] **Core/Shared**: Common utilities kept separate (0-2 pts)
- [ ] **No coupling** between features (0-1 pt)

### Step 3: Score Calculation

```
ARCHITECTURE SCORE = Total points / 25

Interpretation:
✅ 20-25 pts: Excellent architecture
⚠️ 15-19 pts: Sound architecture, improvements recommended
⚠️ 10-14 pts: Architecture needs improvement
❌ 0-9 pts: Problematic architecture
```

### Step 4: Detailed Report

Generate a report with:

#### 📊 ARCHITECTURE SCORE: XX/25

#### ✅ Strengths
- List of good practices detected
- Examples of well-structured code

#### ⚠️ Points to Watch
- Violations detected, with files and lines
- Impact on maintainability

#### ❌ Critical Violations
- Major architectural problems
- Tight coupling, circular dependencies

#### 🎯 TOP 3 PRIORITY ACTIONS

1. **[HIGH PRIORITY]** Most important action, with estimated impact and effort
2. **[MEDIUM PRIORITY]** Second action, with justification
3. **[LOW PRIORITY]** Third action for continuous improvement

---

**Note**: This report focuses solely on architecture. For a complete audit, use `/bear-flutter:check all`.
