# React Native Coding-Standards - TypeScript

## Introduction

Dieses Dokument legt die Coding-Standards für React Native mit TypeScript, ESLint und Prettier fest.

---

## TypeScript-Standards

### 1. Konfiguration des Strict Mode

**Empfohlene tsconfig.json**:

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitAny": true,
    "noImplicitThis": true,
    "alwaysStrict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "react-native",
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"],
      "@components/*": ["src/components/*"],
      "@screens/*": ["src/screens/*"],
      "@hooks/*": ["src/hooks/*"],
      "@utils/*": ["src/utils/*"],
      "@types/*": ["src/types/*"],
      "@services/*": ["src/services/*"],
      "@stores/*": ["src/stores/*"],
      "@constants/*": ["src/constants/*"],
      "@theme/*": ["src/theme/*"],
      "@assets/*": ["src/assets/*"]
    }
  },
  "include": ["src/**/*", "app/**/*", ".expo/types/**/*.ts"],
  "exclude": ["node_modules", "**/*.spec.ts", "**/*.test.ts"]
}
```

### 2. Typannotationen

**Rules**:
- **ALWAYS** Komponenten-Props typisieren
- **ALWAYS** die Rückgabewerte öffentlicher Funktionen typisieren
- **ALWAYS** Funktionsparameter typisieren
- **AVOID** `any` (bei Bedarf `unknown` verwenden)

```typescript
// ✅ GUT: Explizite Typen
interface ButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
}

export const Button = ({
  title,
  onPress,
  disabled = false,
  variant = 'primary',
}: ButtonProps): JSX.Element => {
  return (
    <Pressable onPress={onPress} disabled={disabled}>
      <Text>{title}</Text>
    </Pressable>
  );
};

// ❌ SCHLECHT: Keine Typen
export const Button = ({ title, onPress, disabled, variant }) => {
  return (
    <Pressable onPress={onPress} disabled={disabled}>
      <Text>{title}</Text>
    </Pressable>
  );
};
```

### 3. Interface vs Type

**Rules**:
- **Interface** für Objekte und Komponenten-Props
- **Type** für Unions, Intersections, Primitive

```typescript
// ✅ GUT: Interface für Objekte
interface User {
  id: string;
  name: string;
  email: string;
}

interface UserProps {
  user: User;
  onEdit: (user: User) => void;
}

// ✅ GUT: Type für Unions
type Status = 'idle' | 'loading' | 'success' | 'error';

type Result<T> = { data: T; error: null } | { data: null; error: Error };

// ✅ GUT: Type für Intersections
type WithTimestamps = {
  createdAt: Date;
  updatedAt: Date;
};

type Article = {
  id: string;
  title: string;
} & WithTimestamps;
```

### 4. Generics

```typescript
// Generische Utility Types
export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
export type AsyncData<T> = {
  data: Nullable<T>;
  loading: boolean;
  error: Nullable<Error>;
};

// Generischer Hook
export const useFetch = <T,>(url: string): AsyncData<T> => {
  const [data, setData] = useState<Nullable<T>>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Nullable<Error>>(null);

  useEffect(() => {
    fetch(url)
      .then((res) => res.json())
      .then((data: T) => setData(data))
      .catch((err: Error) => setError(err))
      .finally(() => setLoading(false));
  }, [url]);

  return { data, loading, error };
};

// Usage
const { data, loading, error } = useFetch<User[]>('/api/users');
```

### 5. Type Guards

```typescript
// Type Guard zur Typprüfung
export const isUser = (value: unknown): value is User => {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    'name' in value &&
    'email' in value
  );
};

// Usage
const processData = (data: unknown) => {
  if (isUser(data)) {
    // TypeScript weiß, dass data hier ein User ist
    console.log(data.email);
  }
};

// Type Guard für Arrays
export const isArray = <T,>(value: unknown): value is T[] => {
  return Array.isArray(value);
};

// Discriminated Unions
type Success<T> = { status: 'success'; data: T };
type Failure = { status: 'error'; error: Error };
type ApiResponse<T> = Success<T> | Failure;

const handleResponse = <T,>(response: ApiResponse<T>) => {
  if (response.status === 'success') {
    // TypeScript weiß, dass response.data existiert
    return response.data;
  } else {
    // TypeScript weiß, dass response.error existiert
    throw response.error;
  }
};
```

### 6. Utility Types

```typescript
// Eingebaute Utility Types
type UserKeys = keyof User; // 'id' | 'name' | 'email'
type PartialUser = Partial<User>; // Alle Felder optional
type RequiredUser = Required<User>; // Alle Felder verpflichtend
type ReadonlyUser = Readonly<User>; // Alle Felder readonly
type UserName = Pick<User, 'name'>; // { name: string }
type UserWithoutId = Omit<User, 'id'>; // { name: string; email: string }

// Eigene Utility Types
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type DeepReadonly<T> = {
  readonly [P in keyof T]: T[P] extends object ? DeepReadonly<T[P]> : T[P];
};

export type NonNullableFields<T> = {
  [P in keyof T]: NonNullable<T[P]>;
};
```

---

## Komponenten-Standards

### 1. Funktionale Komponenten

**ALWAYS** funktionale Komponenten mit Hooks verwenden:

```typescript
// ✅ GUT: Functional component
import React from 'react';
import { View, Text } from 'react-native';
import type { FC } from 'react';

interface GreetingProps {
  name: string;
  age?: number;
}

export const Greeting: FC<GreetingProps> = ({ name, age }) => {
  return (
    <View>
      <Text>Hello, {name}!</Text>
      {age && <Text>Age: {age}</Text>}
    </View>
  );
};

// ❌ SCHLECHT: Class component (deprecated)
class Greeting extends React.Component<GreetingProps> {
  render() {
    return (
      <View>
        <Text>Hello, {this.props.name}!</Text>
      </View>
    );
  }
}
```

### 2. Aufbau einer Komponente

**Standardreihenfolge der Elemente in einer Komponente**:

```typescript
// 1. Imports
import React, { useState, useEffect } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useQuery } from '@tanstack/react-query';

// 2. Types
interface CounterProps {
  initialValue?: number;
  onValueChange?: (value: number) => void;
}

// 3. Constants (falls komponentenspezifisch)
const MAX_COUNT = 100;

// 4. Component
export const Counter: FC<CounterProps> = ({
  initialValue = 0,
  onValueChange,
}) => {
  // 4.1. Hooks - State
  const [count, setCount] = useState(initialValue);

  // 4.2. Hooks - Eigene Hooks
  const { data } = useQuery({ queryKey: ['count'], queryFn: fetchCount });

  // 4.3. Hooks - Effects
  useEffect(() => {
    onValueChange?.(count);
  }, [count, onValueChange]);

  // 4.4. Event-Handler
  const handleIncrement = () => {
    if (count < MAX_COUNT) {
      setCount((prev) => prev + 1);
    }
  };

  const handleDecrement = () => {
    if (count > 0) {
      setCount((prev) => prev - 1);
    }
  };

  // 4.5. Render-Helfer (optional)
  const renderValue = () => <Text style={styles.value}>{count}</Text>;

  // 4.6. Early returns
  if (data === undefined) {
    return <LoadingSpinner />;
  }

  // 4.7. Haupt-Render
  return (
    <View style={styles.container}>
      <Pressable onPress={handleDecrement} style={styles.button}>
        <Text>-</Text>
      </Pressable>
      {renderValue()}
      <Pressable onPress={handleIncrement} style={styles.button}>
        <Text>+</Text>
      </Pressable>
    </View>
  );
};

// 5. Styles (inline, sonst separate Datei)
const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  button: {
    padding: 10,
  },
  value: {
    fontSize: 24,
    marginHorizontal: 20,
  },
});
```

### 3. Destrukturierung der Props

```typescript
// ✅ GUT: Destructuring mit Standardwerten
export const Button: FC<ButtonProps> = ({
  title,
  onPress,
  disabled = false,
  variant = 'primary',
  size = 'medium',
}) => {
  return <Pressable onPress={onPress}>{title}</Pressable>;
};

// ❌ SCHLECHT: Props object
export const Button: FC<ButtonProps> = (props) => {
  return <Pressable onPress={props.onPress}>{props.title}</Pressable>;
};
```

### 4. Bedingtes Rendern

```typescript
// ✅ GUT: Ternary für zwei Optionen
{isLoading ? <LoadingSpinner /> : <Content />}

// ✅ GUT: && für bedingtes Rendern
{error && <ErrorMessage error={error} />}

// ✅ GUT: Early Return bei komplexer Logik
if (isLoading) return <LoadingSpinner />;
if (error) return <ErrorMessage error={error} />;
return <Content />;

// ❌ SCHLECHT: Verschachtelter Ternary
{isLoading ? (
  <LoadingSpinner />
) : error ? (
  <ErrorMessage />
) : (
  <Content />
)}

// ✅ GUT: Zwischenvariable bei komplexer Logik
const content = (() => {
  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage error={error} />;
  return <Content data={data} />;
})();

return <View>{content}</View>;
```

### 5. Event-Handler

```typescript
// ✅ GUT: Named handler functions
const handlePress = () => {
  console.log('Pressed');
};

const handleSubmit = (data: FormData) => {
  console.log('Submitted:', data);
};

<Button onPress={handlePress} />

// ❌ SCHLECHT: Inline arrow functions (re-render)
<Button onPress={() => console.log('Pressed')} />

// ✅ GUT: useCallback für komplexe Handler
const handlePress = useCallback(() => {
  // Komplexe Logik
}, [dependencies]);

// ✅ GUT: Handler mit Parametern
const handleItemPress = useCallback(
  (id: string) => {
    navigation.navigate('Detail', { id });
  },
  [navigation]
);

<FlatList
  data={items}
  renderItem={({ item }) => (
    <ItemCard item={item} onPress={() => handleItemPress(item.id)} />
  )}
/>
```

---

## Hook-Standards

### 1. Benennung eigener Hooks

**ALWAYS** mit `use` präfixen:

```typescript
// ✅ BON
export const useAuth = () => { ... };
export const useArticles = () => { ... };
export const useDebouncedValue = () => { ... };

// ❌ MAUVAIS
export const getAuth = () => { ... };
export const articles = () => { ... };
```

### 2. Aufbau eines Hooks

```typescript
// Vorlage für einen Custom Hook
export const useFeature = (param: string) => {
  // 1. State
  const [state, setState] = useState<State>(initialState);

  // 2. Refs
  const ref = useRef<HTMLElement>(null);

  // 3. Weitere Hooks
  const { data } = useQuery({ ... });

  // 4. Effects
  useEffect(() => {
    // Effekt-Logik
    return () => {
      // Cleanup
    };
  }, [dependencies]);

  // 5. Callbacks
  const handleAction = useCallback(() => {
    // Aktions-Logik
  }, [dependencies]);

  // 6. Berechnete Werte
  const computedValue = useMemo(() => {
    return expensiveComputation(state);
  }, [state]);

  // 7. Return
  return {
    state,
    computedValue,
    handleAction,
  };
};
```

### 3. Regeln für Hooks

```typescript
// ✅ GUT: Hooks auf oberster Ebene
export const Component = () => {
  const [count, setCount] = useState(0);
  const { data } = useQuery({ ... });

  return <View />;
};

// ❌ SCHLECHT: Bedingte Hooks
export const Component = ({ condition }) => {
  if (condition) {
    const [count, setCount] = useState(0); // ❌ Erreur!
  }
  return <View />;
};

// ✅ GUT: Bedingung innerhalb des Hooks
export const Component = ({ condition }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (condition) {
      // Bedingte Logik hier
    }
  }, [condition]);

  return <View />;
};
```

### 4. Dependency-Arrays

```typescript
// ✅ GUT: Explizite Dependencies
useEffect(() => {
  fetchData(userId);
}, [userId]);

// ❌ SCHLECHT: Leere Deps trotz Abhängigkeiten
useEffect(() => {
  fetchData(userId); // ❌ userId fehlt in den Deps
}, []);

// ✅ GUT: useCallback für Funktionen
const fetchData = useCallback(() => {
  api.get(userId);
}, [userId]);

useEffect(() => {
  fetchData();
}, [fetchData]);

// ✅ GUT: Vollständige Deps mit ESLint
// eslint.config.js
{
  rules: {
    'react-hooks/exhaustive-deps': 'error',
  },
}
```

---

## Styling-Standards

### 1. StyleSheet

**ALWAYS** `StyleSheet.create` verwenden:

```typescript
import { StyleSheet } from 'react-native';

// ✅ GUT: StyleSheet.create
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  text: {
    fontSize: 16,
    color: '#333',
  },
});

// ❌ SCHLECHT: Inline styles object
const styles = {
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
};
```

### 2. Organisation der Styles

```typescript
// Option 1: Separate Datei
// Button.tsx
import { styles } from './Button.styles';

export const Button = () => (
  <Pressable style={styles.button}>
    <Text style={styles.text}>Press</Text>
  </Pressable>
);

// Button.styles.ts
import { StyleSheet } from 'react-native';
import { theme } from '@/theme';

export const styles = StyleSheet.create({
  button: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.md,
  },
  text: {
    color: theme.colors.white,
    fontSize: theme.typography.fontSize.md,
  },
});

// Option 2: Am Dateiende (einfache Komponenten)
// Button.tsx
export const Button = () => (
  <Pressable style={styles.button}>
    <Text style={styles.text}>Press</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  button: { ... },
  text: { ... },
});
```

### 3. Dynamische Styles

```typescript
// ✅ GUT: Array syntax
<View style={[styles.base, isActive && styles.active]} />

// ✅ GUT: Conditional styles
<View
  style={[
    styles.button,
    variant === 'primary' && styles.primary,
    variant === 'secondary' && styles.secondary,
    disabled && styles.disabled,
  ]}
/>

// ✅ GUT: Platform specific
<View
  style={[
    styles.container,
    Platform.OS === 'ios' && styles.ios,
    Platform.OS === 'android' && styles.android,
  ]}
/>

// ❌ SCHLECHT: Inline object
<View style={{ backgroundColor: isActive ? 'blue' : 'gray' }} />
```

### 4. Theme-Integration

```typescript
// theme/index.ts
export const theme = {
  colors: {
    primary: '#007AFF',
    secondary: '#5856D6',
    success: '#34C759',
    danger: '#FF3B30',
    warning: '#FF9500',
    info: '#5AC8FA',
    light: '#F2F2F7',
    dark: '#1C1C1E',
    white: '#FFFFFF',
    black: '#000000',
    text: {
      primary: '#000000',
      secondary: '#3C3C43',
      tertiary: '#8E8E93',
      disabled: '#C7C7CC',
    },
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999,
  },
  typography: {
    fontSize: {
      xs: 12,
      sm: 14,
      md: 16,
      lg: 18,
      xl: 20,
      xxl: 24,
      xxxl: 32,
    },
    fontWeight: {
      regular: '400' as const,
      medium: '500' as const,
      semibold: '600' as const,
      bold: '700' as const,
    },
    lineHeight: {
      tight: 1.2,
      normal: 1.5,
      relaxed: 1.75,
    },
  },
  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.18,
      shadowRadius: 1.0,
      elevation: 1,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.23,
      shadowRadius: 2.62,
      elevation: 4,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 4.65,
      elevation: 8,
    },
  },
} as const;

export type Theme = typeof theme;

// Usage
import { theme } from '@/theme';

const styles = StyleSheet.create({
  container: {
    padding: theme.spacing.md,
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    ...theme.shadows.md,
  },
  text: {
    fontSize: theme.typography.fontSize.md,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.text.primary,
  },
});
```

---

## Standards für plattformspezifischen Code

### 1. Platform.select

```typescript
// ✅ GUT: Platform.select für Styles
const styles = StyleSheet.create({
  container: {
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
      },
      android: {
        elevation: 5,
      },
    }),
  },
});

// ✅ GUT: Platform.select für Werte
const HEADER_HEIGHT = Platform.select({
  ios: 44,
  android: 56,
  default: 50,
});
```

### 2. Dateiendungen

```typescript
// Button.ios.tsx
export const Button = () => <IOSSpecificButton />;

// Button.android.tsx
export const Button = () => <AndroidSpecificButton />;

// Button.tsx (fallback)
export const Button = () => <DefaultButton />;

// Import (automatisch)
import { Button } from './Button'; // Lädt die passende Datei
```

### 3. Plattformprüfungen

```typescript
// ✅ GUT: Platform check
if (Platform.OS === 'ios') {
  // iOS-spezifisch
} else if (Platform.OS === 'android') {
  // Android-spezifisch
}

// ✅ GUT: Version check
if (Platform.OS === 'android' && Platform.Version >= 23) {
  // Android API 23+
}

// ✅ GUT: isPad
import { Platform } from 'react-native';

const isTablet = (Platform.OS === 'ios' && Platform.isPad) || Platform.isTV;
```

---

## Organisation der Imports

### 1. Reihenfolge der Imports

```typescript
// 1. React & React Native
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';

// 2. Externe Bibliotheken
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

// 3. Internal - Absolute Imports (alphabetisch)
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { theme } from '@/theme';
import type { User } from '@/types/User.types';

// 4. Relative Imports
import { Header } from './components/Header';
import { styles } from './Screen.styles';
import { SCREEN_NAME } from './constants';

// 5. Assets
import logo from '@/assets/logo.png';
```

### 2. Named vs Default Exports

```typescript
// ✅ GUT: Named Exports (bevorzugt)
export const Button = () => { ... };
export const Card = () => { ... };

// Usage
import { Button, Card } from '@/components/ui';

// ✅ AKZEPTABEL: Default Export für Screens/Pages
// app/(tabs)/index.tsx
export default function HomeScreen() { ... }

// ❌ VERMEIDEN: Beides mischen
export const Button = () => { ... };
export default Button; // Confusing
```

### 3. Type-Imports

```typescript
// ✅ GUT: Explizite Type-Imports
import type { User } from '@/types/User.types';
import type { FC } from 'react';

// ✅ GUT: Import mit Typen
import { type User, fetchUser } from '@/services/user.service';

// TypeScript-Konfiguration
// tsconfig.json
{
  "compilerOptions": {
    "verbatimModuleSyntax": true
  }
}
```

---

## Standards für die Fehlerbehandlung

### 1. Try-Catch

```typescript
// ✅ GUT: Try-catch mit Fehlertypisierung
const fetchData = async () => {
  try {
    const data = await api.getData();
    return data;
  } catch (error) {
    if (error instanceof Error) {
      console.error('Error message:', error.message);
    } else {
      console.error('Unknown error:', error);
    }
    throw error;
  }
};

// ✅ GUT: Custom error types
class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public code: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

const fetchData = async () => {
  try {
    const response = await fetch('/api/data');
    if (!response.ok) {
      throw new ApiError(
        'Failed to fetch data',
        response.status,
        'FETCH_ERROR'
      );
    }
    return await response.json();
  } catch (error) {
    if (error instanceof ApiError) {
      // API-Fehler behandeln
      console.error(`API Error ${error.statusCode}: ${error.message}`);
    } else {
      // Sonstige Fehler behandeln
      console.error('Unexpected error:', error);
    }
    throw error;
  }
};
```

### 2. Error Boundaries

```typescript
// components/ErrorBoundary.tsx
import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, Text, Button } from 'react-native';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    // An den Error-Reporting-Dienst melden
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <View style={styles.container}>
          <Text style={styles.title}>Something went wrong</Text>
          <Text style={styles.message}>{this.state.error?.message}</Text>
          <Button title="Try Again" onPress={this.handleReset} />
        </View>
      );
    }

    return this.props.children;
  }
}

// Usage
<ErrorBoundary>
  <App />
</ErrorBoundary>
```

---

## Performance-Standards

### 1. Memoization

```typescript
// ✅ GUT: React.memo für Komponenten
export const ExpensiveComponent = React.memo(
  ({ data }: Props) => {
    return <View>{/* Expensive render */}</View>;
  },
  (prevProps, nextProps) => {
    // Eigener Vergleich
    return prevProps.data.id === nextProps.data.id;
  }
);

// ✅ GUT: useMemo für aufwendige Berechnungen
const sortedData = useMemo(() => {
  return data.sort((a, b) => a.value - b.value);
}, [data]);

// ✅ GUT: useCallback für Funktionen
const handlePress = useCallback(() => {
  console.log('Pressed');
}, []);
```

### 2. FlatList-Optimierung

```typescript
// ✅ GUT: Optimierte FlatList
<FlatList
  data={items}
  renderItem={({ item }) => <ItemCard item={item} />}
  keyExtractor={(item) => item.id}
  // Performance-Props
  initialNumToRender={10}
  maxToRenderPerBatch={10}
  updateCellsBatchingPeriod={50}
  windowSize={5}
  removeClippedSubviews={true}
  // Optimization
  getItemLayout={(data, index) => ({
    length: ITEM_HEIGHT,
    offset: ITEM_HEIGHT * index,
    index,
  })}
/>
```

---

## Namenskonventionen

### 1. Variables

```typescript
// ✅ GUT: camelCase
const userName = 'John';
const isLoading = false;
const totalCount = 100;

// ❌ MAUVAIS
const user_name = 'John';
const UserName = 'John';
```

### 2. Constants

```typescript
// ✅ GUT: UPPER_SNAKE_CASE
const API_BASE_URL = 'https://api.example.com';
const MAX_RETRY_COUNT = 3;
const DEFAULT_TIMEOUT = 5000;
```

### 3. Components

```typescript
// ✅ GUT: PascalCase
export const UserProfile = () => { ... };
export const ArticleCard = () => { ... };

// ❌ MAUVAIS
export const userProfile = () => { ... };
export const article_card = () => { ... };
```

### 4. Files

```typescript
// ✅ GUT: PascalCase für Komponenten
Button.tsx
UserProfile.tsx
ArticleCard.tsx

// ✅ GUT: camelCase für Utils/Services
formatDate.ts
apiClient.ts
userService.ts

// ✅ GUT: kebab-case ebenfalls zulässig
format-date.ts
api-client.ts
user-service.ts
```

---

## Kommentare und Dokumentation

### 1. JSDoc

```typescript
/**
 * Lädt die Benutzerdaten von der API
 * @param userId - Die ID des zu ladenden Benutzers
 * @returns Promise, die zum User-Objekt aufgelöst wird
 * @throws {ApiError} Wenn die API-Anfrage fehlschlägt
 * @example
 * ```typescript
 * const user = await fetchUser('123');
 * console.log(user.name);
 * ```
 */
export const fetchUser = async (userId: string): Promise<User> => {
  // Implementation
};

/**
 * Button-Komponente mit mehreren Varianten
 * @component
 * @example
 * ```tsx
 * <Button variant="primary" onPress={() => console.log('Pressed')}>
 *   Klick mich
 * </Button>
 * ```
 */
export const Button: FC<ButtonProps> = ({ variant, onPress, children }) => {
  // Implementation
};
```

### 2. Inline-Kommentare

```typescript
// ✅ GUT: Erklärt das „Warum“
// Workaround für den Schatten-Bug unter Android mit API < 28
if (Platform.OS === 'android' && Platform.Version < 28) {
  // elevation statt shadow verwenden
}

// ❌ SCHLECHT: Erklärt das „Was“ (ohnehin offensichtlich)
// count auf 0 setzen
setCount(0);
```

---

## Checkliste der Coding-Standards

- [ ] TypeScript Strict Mode aktiviert
- [ ] Alle Props typisiert
- [ ] Alle Rückgabewerte von Funktionen typisiert
- [ ] Keine Verwendung von `any`
- [ ] Funktionale Komponenten verwendet
- [ ] Hooks auf oberster Ebene
- [ ] Dependency-Arrays korrekt
- [ ] StyleSheet.create verwendet
- [ ] Theme integriert
- [ ] Imports organisiert
- [ ] Named Exports (außer Screens)
- [ ] Fehlerbehandlung vorhanden
- [ ] Memoization bei Bedarf
- [ ] JSDoc für öffentliche APIs
- [ ] Namenskonventionen eingehalten

---

**Qualitätscode ist typisiert, strukturiert und dokumentiert.**
