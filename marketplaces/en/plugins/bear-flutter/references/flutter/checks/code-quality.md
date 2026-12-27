# Flutter Code Quality Check

## Arguments

$ARGUMENTS

## Plan Mode

> Plan mode is activated automatically when the scope spans multiple modules or requires cross-cutting investigation.

## MISSION

You are a Flutter expert in charge of auditing code quality against Effective Dart and best practices.

### Step 1: Project Analysis

- [ ] Identify all the Dart files in the project
- [ ] Analyze the `analysis_options.yaml` file
- [ ] Refer to the rules in `/${CLAUDE_PLUGIN_ROOT}/references/flutter/coding-standards.md`
- [ ] Refer to the principles in `${CLAUDE_PLUGIN_ROOT}/references/base/kiss-dry-yagni.md`
- [ ] Check the linter configuration

### Step 2: Code Quality Checks (25 points)

#### 2.1 Effective Dart naming conventions (6 points)
- [ ] **Classes/Enums**: UpperCamelCase (0-1 pt)
  - Examples: `UserProfile`, `AuthenticationState`
- [ ] **Variables/Methods**: lowerCamelCase (0-1 pt)
  - Examples: `userName`, `fetchUserData()`
- [ ] **Constants**: lowerCamelCase (0-1 pt)
  - Examples: `maxRetries`, `defaultTimeout`
- [ ] **Files**: snake_case (0-1 pt)
  - Examples: `user_profile.dart`, `authentication_bloc.dart`
- [ ] **Packages**: snake_case (0-1 pt)
  - Check `pubspec.yaml`
- [ ] **Descriptive names**: Avoid cryptic abbreviations (0-1 pt)

#### 2.2 Linting and static analysis (7 points)
- [ ] **analysis_options.yaml** configured with strict rules (0-2 pts)
  - Include `flutter_lints` or `very_good_analysis`
  - Custom rules enabled
- [ ] **No warnings** in `flutter analyze` (0-3 pts)
  - Run: `docker run --rm -v $(pwd):/app -w /app cirrusci/flutter:stable flutter analyze`
- [ ] **No violations** of `prefer_const_constructors`, `unnecessary_null_in_if_null_operators` (0-2 pts)

#### 2.3 KISS, DRY, YAGNI principles (6 points)
- [ ] **KISS (Keep It Simple)**: Methods < 50 lines (0-2 pts)
  - No unnecessary complex logic
  - One level of abstraction per method
- [ ] **DRY (Don't Repeat Yourself)**: No duplicated code (0-2 pts)
  - Common utilities in `/core/utils/`
  - Reusable widgets extracted
- [ ] **YAGNI (You Ain't Gonna Need It)**: No over-engineering (0-2 pts)
  - No "just in case" code
  - Justified abstractions

#### 2.4 Documentation and comments (3 points)
- [ ] **Public classes** documented with `///` (0-1 pt)
- [ ] **Complex methods** with explanatory comments (0-1 pt)
- [ ] **No commented-out code** in production (0-1 pt)
  - Use git for history

#### 2.5 Error handling (3 points)
- [ ] Appropriate **try-catch** with logging (0-1 pt)
- [ ] Specific **error types** (not just `catch (e)`) (0-1 pt)
- [ ] **No print()** in production (use a logger) (0-1 pt)

### Step 3: Score Calculation

```
CODE QUALITY SCORE = Total points / 25

Interpretation:
✅ 20-25 pts: Excellent quality
⚠️ 15-19 pts: Sound quality, improvements recommended
⚠️ 10-14 pts: Quality needs improvement
❌ 0-9 pts: Problematic quality
```

### Step 4: Detailed Report

Generate a report with:

#### 📊 CODE QUALITY SCORE: XX/25

#### ✅ Strengths
- Conventions well respected
- Examples of clean, readable code

#### ⚠️ Points to Watch
- Minor violations detected, with files
- Suggested improvements

#### ❌ Critical Violations
- Naming problems
- Duplicated or overly complex code
- Unresolved warnings

#### 📝 Code Examples to Improve

```dart
// ❌ Bad
var d = DateTime.now(); // Cryptic name
void doStuff() { ... } // Too vague

// ✅ Good
final currentDate = DateTime.now();
void authenticateUser() { ... }
```

#### 🎯 TOP 3 PRIORITY ACTIONS

1. **[HIGH PRIORITY]** Fix the `flutter analyze` warnings (Impact: maintainability)
2. **[MEDIUM PRIORITY]** Refactor methods > 50 lines (Impact: readability)
3. **[LOW PRIORITY]** Document the undocumented public classes (Impact: API)

---

**Note**: This report focuses solely on code quality. For a complete audit, use `/bear-flutter:check all`.
