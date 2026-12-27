# Flutter Testing Check

## Arguments

$ARGUMENTS

## Plan Mode

> Plan mode is activated automatically when the scope spans multiple modules or requires cross-cutting investigation.

## MISSION

You are a Flutter expert in charge of auditing the project's testing strategy and coverage.

### Step 1: Test Configuration Analysis

- [ ] Locate the `/test/` folder and its structure
- [ ] Check the test dependencies in `pubspec.yaml` (flutter_test, mockito, bloc_test)
- [ ] Refer to the rules in `${CLAUDE_PLUGIN_ROOT}/references/base/testing.md`
- [ ] Refer to the tools in `/${CLAUDE_PLUGIN_ROOT}/references/flutter/quality-tools.md`
- [ ] Check the coverage configuration

### Step 2: Testing Checks (25 points)

#### 2.1 Test coverage (8 points)
- [ ] **Unit tests** present for business logic (0-3 pts)
  - Domain layer: Entities, UseCases
  - Data layer: Repositories, Models
  - At least 70% coverage on domain
- [ ] **Widget tests** for UI components (0-3 pts)
  - At least the critical widgets tested
  - User interaction tests (tap, scroll, input)
- [ ] **Overall coverage** measured and > 60% (0-2 pts)
  - Run: `docker run --rm -v $(pwd):/app -w /app cirrusci/flutter:stable flutter test --coverage`
  - Analyze `coverage/lcov.info`

#### 2.2 Test quality (7 points)
- [ ] **AAA pattern** (Arrange-Act-Assert) followed (0-2 pts)
  - Structured, readable tests
  - One test = one behavior
- [ ] **Isolated tests** with mocks/stubs (0-2 pts)
  - Use of mockito or mocktail
  - No external dependencies (API, DB) in tests
- [ ] **Descriptive tests** with explicit names (0-2 pts)
  - Format: `test('should return user when authentication succeeds')`
- [ ] **No flaky tests** (unstable) (0-1 pt)

#### 2.3 Test types (6 points)
- [ ] **Unit tests**: Pure logic (0-2 pts)
  - UseCases, Validators, Utils
  - Fast tests (< 100ms per test)
- [ ] **Widget tests**: UI and interactions (0-2 pts)
  - `testWidgets()` for components
  - Pumping and simulated events
- [ ] **Golden tests**: Visual regression tests (0-1 pt)
  - Snapshots of critical widgets
- [ ] **Integration tests**: Complete flows (0-1 pt)
  - End-to-end tests for critical user stories

#### 2.4 Mocks and fixtures (4 points)
- [ ] **Clean mocks** generated with mockito/mocktail (0-2 pts)
  - `*.mocks.dart` files up to date
  - Command: `dart run build_runner build`
- [ ] **Organized fixtures/test data** (0-2 pts)
  - `/test/fixtures/` folder with JSON and test data
  - Reusable across tests

### Step 3: Running the Tests

```bash
# Run the tests with coverage
docker run --rm -v $(pwd):/app -w /app cirrusci/flutter:stable sh -c "
  flutter test --coverage && \
  flutter test --reporter expanded
"
```

Analyze the results:
- [ ] Total number of tests
- [ ] Passed/failed tests
- [ ] Coverage per file

### Step 4: Score Calculation

```
TESTING SCORE = Total points / 25

Interpretation:
✅ 20-25 pts: Excellent coverage
⚠️ 15-19 pts: Sound coverage, to be completed
⚠️ 10-14 pts: Insufficient coverage
❌ 0-9 pts: Missing or inadequate tests
```

### Step 5: Detailed Report

Generate a report with:

#### 📊 TESTING SCORE: XX/25

#### ✅ Strengths
- Types of tests present
- Good coverage detected
- Examples of well-written tests

#### ⚠️ Points to Watch
- Files without tests
- Coverage < 60%
- Missing tests on critical features

#### ❌ Critical Violations
- No tests at all
- Flaky tests detected
- No mocks, external dependencies

#### 📈 Coverage Statistics

```
Domain Layer: XX% (target: 70%)
Data Layer: XX% (target: 60%)
Presentation Layer: XX% (target: 50%)
TOTAL: XX% (target: 60%)
```

#### 💡 Priority Files to Test

1. `/lib/domain/usecases/authenticate_user.dart` - Critical logic
2. `/lib/presentation/pages/home_page.dart` - Main UI
3. `/lib/data/repositories/user_repository_impl.dart` - Data access

#### 🎯 TOP 3 PRIORITY ACTIONS

1. **[HIGH PRIORITY]** Add unit tests for the critical UseCases (Impact: reliability)
2. **[MEDIUM PRIORITY]** Raise coverage to at least 60% (Impact: confidence)
3. **[LOW PRIORITY]** Add golden tests for reusable widgets (Impact: UI regression)

---

**Note**: This report focuses solely on testing. For a complete audit, use `/bear-flutter:check all`.
