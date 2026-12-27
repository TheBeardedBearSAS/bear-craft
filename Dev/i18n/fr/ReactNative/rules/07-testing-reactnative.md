# Tests React Native

## Introduction

Les tests garantissent la qualité et la stabilité de l'application React Native.

---

## Types de tests

### 1. Tests unitaires (Jest)
### 2. Tests de composants (React Native Testing Library)
### 3. Tests d'intégration
### 4. Tests E2E (Detox)

---

## Configuration de Jest

### Preset par défaut : `@react-native/jest-preset`

Depuis React Native 0.85, le preset Jest officiel est fourni par le paquet dédié `@react-native/jest-preset` (extrait de `react-native`). Il gère nativement la New Architecture et Hermes.

```bash
# Installation (React Native 0.85+)
npm install --save-dev @react-native/jest-preset
```

```javascript
// jest.config.js — React Native 0.85+ (bare ou Expo bare workflow)
module.exports = {
  preset: '@react-native/jest-preset',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.stories.tsx',
    '!src/**/*.test.{ts,tsx}',
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
};
```

> **Projets Expo (managed workflow) :** utiliser `jest-expo` à la place de `@react-native/jest-preset`. `jest-expo` gère les transformations Expo et reste le preset recommandé pour Expo SDK 52+.
>
> L'installer avec `@react-native/jest-preset` (peer dependency de `jest-expo`) : `npx expo install jest-expo jest @react-native/jest-preset -- --save-dev`.
>
> ```javascript
> // jest.config.js — Expo managed workflow
> module.exports = {
>   preset: 'jest-expo',
>   setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
>   transformIgnorePatterns: [
>     'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg)',
>   ],
> };
> ```

### jest.setup.js

```javascript
// Les matchers Jest sont intégrés à @testing-library/react-native (v12.4+) : aucun import supplémentaire.
// @testing-library/jest-native est obsolète.

// Mock des modules Expo
jest.mock('expo-font');
```

---

## Tests unitaires

### Utilitaires de test

```typescript
// utils/formatDate.test.ts
import { formatDate } from './formatDate';

describe('formatDate', () => {
  it('should format date correctly', () => {
    const date = new Date('2024-01-15T10:30:00Z');
    expect(formatDate(date)).toBe('Jan 15, 2024');
  });

  it('should handle invalid date', () => {
    expect(() => formatDate(null as any)).toThrow();
  });
});
```

### Tests des services

```typescript
// services/api/users.service.test.ts
import { usersService } from './users.service';
import { apiClient } from '../client';

jest.mock('../client');

describe('UsersService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should fetch users', async () => {
    const mockUsers = [{ id: '1', name: 'John' }];
    (apiClient.get as jest.Mock).mockResolvedValue({ data: mockUsers });

    const users = await usersService.getAll();

    expect(users).toEqual(mockUsers);
    expect(apiClient.get).toHaveBeenCalledWith('/users');
  });

  it('should handle errors', async () => {
    (apiClient.get as jest.Mock).mockRejectedValue(new Error('Network error'));

    await expect(usersService.getAll()).rejects.toThrow('Network error');
  });
});
```

---

## Tests de composants

### Mise en place de Testing Library

```bash
npm install --save-dev @testing-library/react-native test-renderer
```

> **RNTL 14 :** `render`, `renderHook`, `fireEvent` et `act` sont asynchrones, toujours les `await`. `react-test-renderer` est remplacé par la peer dependency `test-renderer` (React 19+).

### Tests des composants de présentation

```typescript
// components/Button/Button.test.tsx
import { render, fireEvent } from '@testing-library/react-native';
import { Button } from './Button';

describe('Button', () => {
  it('should render correctly', async () => {
    const { getByText } = await render(<Button onPress={() => {}}>Click me</Button>);
    expect(getByText('Click me')).toBeTruthy();
  });

  it('should call onPress when pressed', async () => {
    const onPress = jest.fn();
    const { getByText } = await render(<Button onPress={onPress}>Click me</Button>);

    await fireEvent.press(getByText('Click me'));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('should be disabled when disabled prop is true', async () => {
    const onPress = jest.fn();
    const { getByText } = await render(
      <Button onPress={onPress} disabled>
        Click me
      </Button>
    );

    await fireEvent.press(getByText('Click me'));

    expect(onPress).not.toHaveBeenCalled();
  });
});
```

### Tests des hooks

```typescript
// hooks/useCounter.test.ts
import { renderHook, act } from '@testing-library/react-native';
import { useCounter } from './useCounter';

describe('useCounter', () => {
  it('should initialize with default value', async () => {
    const { result } = await renderHook(() => useCounter());
    expect(result.current.count).toBe(0);
  });

  it('should increment count', async () => {
    const { result } = await renderHook(() => useCounter());

    await act(() => {
      result.current.increment();
    });

    expect(result.current.count).toBe(1);
  });

  it('should decrement count', async () => {
    const { result } = await renderHook(() => useCounter(5));

    await act(() => {
      result.current.decrement();
    });

    expect(result.current.count).toBe(4);
  });
});
```

### Tests avec React Query

```typescript
// hooks/useUsers.test.tsx
import { renderHook, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useUsers } from './useUsers';
import { usersService } from '@/services/users.service';

jest.mock('@/services/users.service');

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe('useUsers', () => {
  it('should fetch users successfully', async () => {
    const mockUsers = [{ id: '1', name: 'John' }];
    (usersService.getAll as jest.Mock).mockResolvedValue(mockUsers);

    const { result } = await renderHook(() => useUsers(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(mockUsers);
  });
});
```

---

## Tests E2E (Detox)

### Installation

```bash
npm install --save-dev detox jest
detox init
```

### detox.config.js

```javascript
module.exports = {
  testRunner: 'jest',
  runnerConfig: 'e2e/config.json',
  apps: {
    'ios.debug': {
      type: 'ios.app',
      binaryPath: 'ios/build/Build/Products/Debug-iphonesimulator/MyApp.app',
      build: 'xcodebuild -workspace ios/MyApp.xcworkspace -scheme MyApp -configuration Debug -sdk iphonesimulator -derivedDataPath ios/build',
    },
    'android.debug': {
      type: 'android.apk',
      binaryPath: 'android/app/build/outputs/apk/debug/app-debug.apk',
      build: 'cd android && ./gradlew assembleDebug assembleAndroidTest -DtestBuildType=debug',
    },
  },
  devices: {
    simulator: {
      type: 'ios.simulator',
      device: {
        type: 'iPhone 14',
      },
    },
    emulator: {
      type: 'android.emulator',
      device: {
        avdName: 'Pixel_4_API_30',
      },
    },
  },
  configurations: {
    'ios.sim.debug': {
      device: 'simulator',
      app: 'ios.debug',
    },
    'android.emu.debug': {
      device: 'emulator',
      app: 'android.debug',
    },
  },
};
```

### Exemple de test E2E

```typescript
// e2e/login.test.ts
describe('Login Flow', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should show login screen', async () => {
    await expect(element(by.id('login-screen'))).toBeVisible();
  });

  it('should login successfully with valid credentials', async () => {
    await element(by.id('email-input')).typeText('user@example.com');
    await element(by.id('password-input')).typeText('password123');
    await element(by.id('login-button')).tap();

    await expect(element(by.id('home-screen'))).toBeVisible();
  });

  it('should show error with invalid credentials', async () => {
    await element(by.id('email-input')).typeText('wrong@example.com');
    await element(by.id('password-input')).typeText('wrongpassword');
    await element(by.id('login-button')).tap();

    await expect(element(by.text('Invalid credentials'))).toBeVisible();
  });
});
```

---

## Organisation des tests

```
__tests__/
├── unit/
│   ├── utils/
│   │   └── formatDate.test.ts
│   └── services/
│       └── users.service.test.ts
├── integration/
│   └── hooks/
│       └── useUsers.test.tsx
└── components/
    ├── Button.test.tsx
    └── UserCard.test.tsx

e2e/
├── login.test.ts
├── navigation.test.ts
└── profile.test.ts
```

---

## Coverage

```bash
# Lancer les tests avec la couverture
npm test -- --coverage

# Consulter le rapport de couverture
open coverage/lcov-report/index.html
```

---

## Bonnes pratiques

1. **Tester le comportement, pas l'implémentation**
2. **Utiliser data-testid pour l'E2E**
3. **Mocker les dépendances externes**
4. **Garder les tests isolés**
5. **Donner des noms descriptifs aux tests**

---

## Checklist des tests

- [ ] Jest configuré
- [ ] Testing Library installé
- [ ] Tests unitaires pour utils
- [ ] Tests composants UI
- [ ] Tests des hooks personnalisés
- [ ] Tests d'intégration (React Query)
- [ ] E2E Detox configuré
- [ ] Coverage > 80%

---

**Les tests ne sont pas optionnels, ils sont essentiels.**
