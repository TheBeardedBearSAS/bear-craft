# React TypeScript Coding Standards

## TypeScript Strict Mode

### tsconfig.json-Konfiguration

```json
{
  "compilerOptions": {
    // Strikte Typprüfungsoptionen
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitThis": true,
    "alwaysStrict": true,

    // Zusätzliche Prüfungen
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": true,

    // Modulauflösung
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "esModuleInterop": true,

    // Ausgabe
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "removeComments": false,

    // React
    "jsx": "react-jsx",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "target": "ES2020",
    "module": "ESNext",

    // Pfade
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist", "build"]
}
```

### Strikte TypeScript-Regeln

#### 1. Explizite Typen

```typescript
// ❌ Schlecht – Impliziter 'any'-Typ
const handleClick = (event) => {
  console.log(event.target);
};

// ✅ Gut – Expliziter Typ
const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
  console.log(event.currentTarget);
};

// ❌ Schlecht – Impliziter Rückgabetyp
function calculateTotal(items) {
  return items.reduce((sum, item) => sum + item.price, 0);
}

// ✅ Gut – Explizite Typen
function calculateTotal(items: Product[]): number {
  return items.reduce((sum, item) => sum + item.price, 0);
}
```

#### 2. Null-Sicherheit

```typescript
// ❌ Schlecht – Keine Null-Prüfung
function getUserName(user: User) {
  return user.profile.name; // Fehler wenn profile null ist
}

// ✅ Gut – Optionales Verketten
function getUserName(user: User): string {
  return user.profile?.name ?? 'Anonym';
}

// ✅ Gut – Guard-Klausel
function getUserName(user: User): string {
  if (!user.profile) {
    return 'Anonym';
  }
  return user.profile.name;
}
```

#### 3. Union-Typen und Type Guards

```typescript
// Union-Typen definieren
type Status = 'idle' | 'loading' | 'success' | 'error';

interface IdleState {
  status: 'idle';
}

interface LoadingState {
  status: 'loading';
}

interface SuccessState {
  status: 'success';
  data: User;
}

interface ErrorState {
  status: 'error';
  error: Error;
}

type AsyncState = IdleState | LoadingState | SuccessState | ErrorState;

// Type Guards
function isSuccessState(state: AsyncState): state is SuccessState {
  return state.status === 'success';
}

function isErrorState(state: AsyncState): state is ErrorState {
  return state.status === 'error';
}

// Verwendung
const renderState = (state: AsyncState) => {
  if (isSuccessState(state)) {
    return <div>{state.data.name}</div>; // TypeScript weiß, dass data existiert
  }

  if (isErrorState(state)) {
    return <div>{state.error.message}</div>; // TypeScript weiß, dass error existiert
  }

  return <Spinner />;
};
```

## ESLint-Konfiguration

> **⚠️ ESLint v10 (2026):** `.eslintrc.*` und `.eslintignore` sind **entfernt**: `eslint.config.mjs` (Flat Config) verwenden.
>
> `eslint-plugin-react`, `eslint-plugin-jsx-a11y` und `eslint-plugin-import` führen ESLint 10 nicht in ihren Peer Dependencies auf (Dezember 2026): `@eslint-react/eslint-plugin`, `eslint-plugin-jsx-a11y-x` und `eslint-plugin-import-x` verwenden. `typescript-eslint` verlangt TypeScript < 6.1: Mit TypeScript 7 schlägt es fehl, daher bei `typescript@~6.0` bleiben.

### Installation

```bash
npm install -D eslint @eslint/js typescript@~6.0 typescript-eslint
npm install -D @eslint-react/eslint-plugin eslint-plugin-react-hooks eslint-plugin-react-refresh
npm install -D eslint-plugin-jsx-a11y-x eslint-plugin-import-x eslint-import-resolver-typescript
npm install -D eslint-config-prettier @tanstack/eslint-plugin-query
```

### eslint.config.mjs — Flat-Config-Konfiguration

```javascript
// eslint.config.mjs (Flat Config, ESLint 10)
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';
import eslintReact from '@eslint-react/eslint-plugin';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import jsxA11y from 'eslint-plugin-jsx-a11y-x';
import importX from 'eslint-plugin-import-x';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import tanstackQuery from '@tanstack/eslint-plugin-query';
import prettier from 'eslint-config-prettier';

export default defineConfig(
  globalIgnores(['dist', 'node_modules', 'coverage']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommendedTypeChecked,
      eslintReact.configs['recommended-type-checked'],
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
      jsxA11y.configs.recommended,
      importX.flatConfigs.recommended,
      importX.flatConfigs.typescript,
      tanstackQuery.configs['flat/recommended'],
      prettier // Immer zuletzt
    ],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname
      }
    },
    settings: {
      'import-x/resolver-next': [createTypeScriptImportResolver({ project: './tsconfig.json' })]
    },
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/prefer-nullish-coalescing': 'error',
      '@typescript-eslint/prefer-optional-chain': 'error',
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/await-thenable': 'error',
      'import-x/no-duplicates': 'error',
      'import-x/no-cycle': 'error',
      'import-x/newline-after-import': 'error',
      'import-x/no-default-export': 'warn',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'prefer-const': 'error',
      eqeqeq: ['error', 'always']
    }
  },
  {
    // Default-Exporte für Seiten und Konfigurationsdateien erlauben
    files: ['**/pages/**/*', '**/app/**/*', '**/*.config.*'],
    rules: { 'import-x/no-default-export': 'off' }
  }
);
```

## Prettier-Konfiguration

### Installation

```bash
npm install -D prettier
```

### .prettierrc-Konfiguration

```json
{
  "printWidth": 90,
  "tabWidth": 2,
  "useTabs": false,
  "semi": true,
  "singleQuote": true,
  "quoteProps": "as-needed",
  "jsxSingleQuote": false,
  "trailingComma": "none",
  "bracketSpacing": true,
  "bracketSameLine": false,
  "arrowParens": "avoid",
  "endOfLine": "lf",
  "plugins": ["prettier-plugin-tailwindcss"]
}
```

### .prettierignore

```
node_modules
dist
build
.next
coverage
*.min.js
*.min.css
package-lock.json
yarn.lock
pnpm-lock.yaml
```

## Namenskonventionen

### 1. Dateien

```
✅ React-Komponenten: PascalCase
- UserProfile.tsx
- LoginForm.tsx
- DataTable.tsx

✅ Hooks: camelCase mit 'use'-Präfix
- useAuth.ts
- useLocalStorage.ts
- useDebounce.ts

✅ Hilfsfunktionen: camelCase
- formatDate.ts
- validateEmail.ts
- calculateTotal.ts

✅ Konstanten: UPPER_SNAKE_CASE
- API_ENDPOINTS.ts
- VALIDATION_RULES.ts
- ERROR_MESSAGES.ts

✅ Typen: PascalCase mit '.types'-Suffix
- User.types.ts
- Product.types.ts
- api.types.ts

✅ Services: camelCase mit '.service'-Suffix
- auth.service.ts
- user.service.ts
- api.service.ts

✅ Tests: gleicher Name + '.test' oder '.spec'
- UserProfile.test.tsx
- useAuth.test.ts
- formatDate.spec.ts
```

### 2. Variablen und Funktionen

```typescript
// ✅ Variablen: camelCase
const userName = 'John';
const isAuthenticated = true;
const userProfile = { name: 'John' };

// ✅ Konstanten: UPPER_SNAKE_CASE
const API_BASE_URL = 'https://api.example.com';
const MAX_RETRY_ATTEMPTS = 3;
const DEFAULT_PAGE_SIZE = 10;

// ✅ Funktionen: camelCase, Aktionsverb
function getUserById(id: string): User {}
function calculateTotal(items: Product[]): number {}
function validateEmail(email: string): boolean {}

// ✅ Handler: 'handle'-Präfix
const handleClick = () => {};
const handleSubmit = (e: FormEvent) => {};
const handleChange = (value: string) => {};

// ✅ Boolesche Werte: 'is'-, 'has'-, 'should'-, 'can'-Präfix
const isLoading = false;
const hasError = false;
const shouldRender = true;
const canEdit = false;
```

### 3. Komponenten

```typescript
// ✅ Komponenten: PascalCase
export const UserProfile: FC<UserProfileProps> = (props) => {};

// ✅ Props-Interface: Komponentenname + 'Props'
interface UserProfileProps {
  userId: string;
  onUpdate?: (user: User) => void;
}

// ✅ Hooks: camelCase mit 'use'-Präfix
export const useUserProfile = (userId: string) => {};

// ✅ Typen: PascalCase
type User = {
  id: string;
  name: string;
};

// ✅ Interfaces: PascalCase (optionales 'I'-Präfix)
interface IUser {
  id: string;
  name: string;
}

// ✅ Enums: PascalCase
enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
  GUEST = 'guest'
}
```

## Komponentenmuster

### 1. Funktionale Komponente mit TypeScript

```typescript
import { FC } from 'react';

// Props-Interface
interface ButtonProps {
  variant?: 'primary' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}

// Funktionale Komponente mit FC
export const Button: FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  disabled = false,
  onClick,
  children
}) => {
  return (
    <button
      className={`btn btn-${variant} btn-${size}`}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
};

// Export mit displayName zum Debuggen
Button.displayName = 'Button';
```

### 2. React.memo für Performance

```typescript
import { FC, memo } from 'react';

interface UserCardProps {
  user: User;
  onSelect: (userId: string) => void;
}

// Memoisierte Komponente
export const UserCard: FC<UserCardProps> = memo(({ user, onSelect }) => {
  return (
    <div onClick={() => onSelect(user.id)}>
      <h3>{user.name}</h3>
      <p>{user.email}</p>
    </div>
  );
});

UserCard.displayName = 'UserCard';

// Mit benutzerdefiniertem Vergleich
export const UserCardCustom: FC<UserCardProps> = memo(
  ({ user, onSelect }) => {
    return (
      <div onClick={() => onSelect(user.id)}>
        <h3>{user.name}</h3>
      </div>
    );
  },
  (prevProps, nextProps) => {
    // true zurückgeben, wenn Props gleich sind (kein Re-Render)
    return prevProps.user.id === nextProps.user.id;
  }
);
```

### 3. `ref` als Prop (React 19+; `forwardRef` ist Legacy)

In React 19 ist `ref` eine gewöhnliche Prop und `forwardRef` nicht mehr nötig (Legacy, nur noch für die Kompatibilität mit React 17/18). Quelle: [react.dev/reference/react/forwardRef](https://react.dev/reference/react/forwardRef).

```typescript
import { InputHTMLAttributes, Ref } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  ref?: Ref<HTMLInputElement>;
}

// Komponente mit `ref` als Prop (React 19)
export const Input = ({ label, error, ref, ...props }: InputProps) => {
  return (
    <div>
      {label && <label>{label}</label>}
      <input ref={ref} {...props} />
      {error && <span>{error}</span>}
    </div>
  );
};

// Verwendung
const MyForm = () => {
  const inputRef = useRef<HTMLInputElement>(null);

  const focusInput = () => {
    inputRef.current?.focus();
  };

  return <Input ref={inputRef} label="Name" />;
};
```

### 4. Compound Components

```typescript
import { createContext, useContext, useState, type ReactNode } from 'react';

// Context zum Teilen des Zustands
interface TabsContextValue {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const TabsContext = createContext<TabsContextValue | undefined>(undefined);

const useTabs = () => {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error('Tabs components must be used within Tabs');
  }
  return context;
};

// Unterkomponenten
const TabList = ({ children }: { children: ReactNode }) => (
  <div role="tablist">{children}</div>
);

const Tab = ({ value, children }: { value: string; children: ReactNode }) => {
  const { activeTab, setActiveTab } = useTabs();

  return (
    <button role="tab" aria-selected={activeTab === value} onClick={() => setActiveTab(value)}>
      {children}
    </button>
  );
};

const TabPanel = ({ value, children }: { value: string; children: ReactNode }) => {
  const { activeTab } = useTabs();

  if (activeTab !== value) return null;

  return <div role="tabpanel">{children}</div>;
};

// Elternkomponente
const TabsRoot = ({ defaultTab, children }: { defaultTab: string; children: ReactNode }) => {
  const [activeTab, setActiveTab] = useState(defaultTab);

  return (
    <TabsContext value={{ activeTab, setActiveTab }}>
      {children}
    </TabsContext>
  );
};

// Unterkomponenten anhängen
export const Tabs = Object.assign(TabsRoot, { List: TabList, Tab, Panel: TabPanel });

// Verwendung
const App = () => (
  <Tabs defaultTab="tab1">
    <Tabs.List>
      <Tabs.Tab value="tab1">Tab 1</Tabs.Tab>
      <Tabs.Tab value="tab2">Tab 2</Tabs.Tab>
    </Tabs.List>
    <Tabs.Panel value="tab1">Content 1</Tabs.Panel>
    <Tabs.Panel value="tab2">Content 2</Tabs.Panel>
  </Tabs>
);
```

### 5. Render-Props-Pattern

```typescript
import type { ReactNode } from 'react';

interface DataRendererProps<T> {
  data: T[];
  isLoading: boolean;
  render: (data: T[]) => ReactNode;
  renderLoading?: () => ReactNode;
}

export function DataRenderer<T>({ data, isLoading, render, renderLoading }: DataRendererProps<T>) {
  if (isLoading) {
    return <>{renderLoading?.() ?? <Spinner />}</>;
  }

  return <>{render(data)}</>;
}

// Verwendung
const App = () => {
  const { data = [], isLoading } = useUsers();

  return (
    <DataRenderer
      data={data}
      isLoading={isLoading}
      render={users => (
        <ul>
          {users.map(user => (
            <li key={user.id}>{user.name}</li>
          ))}
        </ul>
      )}
      renderLoading={() => <div>Loading users...</div>}
    />
  );
};
```

## Umgang mit Props

### 1. Props destrukturieren

```typescript
// ✅ Gut - Destrukturierung in den Parametern
export const Button = ({ variant = 'primary', size = 'md', children, ...rest }: ButtonProps) => {
  return <button className={`btn-${variant} btn-${size}`} {...rest}>{children}</button>;
};

// ❌ Schlecht - Zugriff über props.
export const LegacyButton = (props: ButtonProps) => {
  return <button className={`btn-${props.variant}`}>{props.children}</button>;
};
```

### 2. Rest-Props

```typescript
import type { ButtonHTMLAttributes } from 'react';

// Die nativen HTML-Props erweitern
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
}

export const Button = ({ variant = 'primary', children, ...rest }: ButtonProps) => {
  return <button className={`btn-${variant}`} {...rest}>{children}</button>;
};

// Verwendung - alle Standard-HTML-Attribute funktionieren
const SubmitButton = () => (
  <Button variant="primary" type="submit" disabled aria-label="Submit">
    Submit
  </Button>
);
```

### 3. Erforderliche und optionale Props

```typescript
// Optionale Props erhalten '?'
interface UserProfileProps {
  userId: string;                   // Erforderlich
  showEmail?: boolean;              // Optional
  onUpdate?: (user: User) => void;  // Optional
  className?: string;               // Optional
}

// Mit Standardwerten
export const UserProfile = ({ userId, showEmail = false, onUpdate, className = '' }: UserProfileProps) => {
  // ...
};
```

## Dateistruktur von Komponenten

### Einfache Komponente

```
Button/
├── Button.tsx          # Hauptkomponente
├── Button.test.tsx     # Tests
├── Button.stories.tsx  # Storybook
└── index.ts            # Exporte
```

```typescript
// Button.tsx
import { FC, ButtonHTMLAttributes } from 'react';
import { cn } from '@/utils/classnames';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
}

export const Button: FC<ButtonProps> = ({ variant = 'primary', ...props }) => {
  return <button className={cn('btn', `btn-${variant}`)} {...props} />;
};
```

```typescript
// index.ts
export { Button } from './Button';
export type { ButtonProps } from './Button';
```

### Komplexe Komponente

```
DataTable/
├── DataTable.tsx              # Hauptkomponente
├── DataTable.test.tsx         # Tests
├── DataTable.stories.tsx      # Storybook
├── DataTable.types.ts         # Typen
├── components/                # Unterkomponenten
│   ├── TableHeader.tsx
│   ├── TableRow.tsx
│   └── TablePagination.tsx
├── hooks/                     # Lokale Hooks
│   ├── useTableSort.ts
│   └── useTablePagination.ts
└── index.ts                   # Exporte
```

## JSDoc/TSDoc-Dokumentation

### Komponenten dokumentieren

```typescript
/**
 * Benutzerdefinierter Button mit verschiedenen visuellen Varianten.
 *
 * @remarks
 * Diese Komponente erweitert die nativen HTMLButtonElement-Props,
 * sodass alle Standard-HTML-Attribute verwendet werden können.
 *
 * @example
 * ```tsx
 * // Primärer Button
 * <Button variant="primary" onClick={handleClick}>
 *   Klick mich
 * </Button>
 *
 * // Deaktivierter Button
 * <Button variant="secondary" disabled>
 *   Deaktiviert
 * </Button>
 * ```
 */
export const Button: FC<ButtonProps> = ({ variant, children, ...rest }) => {
  return <button className={`btn-${variant}`} {...rest}>{children}</button>;
};
```

### Hooks dokumentieren

```typescript
/**
 * Eigener Hook zur Verwaltung der Benutzerauthentifizierung.
 *
 * @returns Objekt mit Authentifizierungszustand und Methoden
 *
 * @example
 * ```tsx
 * const { user, login, logout, isAuthenticated } = useAuth();
 *
 * const handleLogin = async () => {
 *   await login({ email, password });
 * };
 * ```
 *
 * @throws {AuthError} Wenn die Anmeldedaten ungültig sind
 */
export const useAuth = (): UseAuthReturn => {
  // Implementierung
};
```

### Typen dokumentieren

```typescript
/**
 * Repräsentiert einen Benutzer des Systems.
 */
export interface User {
  /** Eindeutige Benutzerkennung */
  id: string;

  /** Vollständiger Name des Benutzers */
  name: string;

  /** E-Mail-Adresse (muss eindeutig sein) */
  email: string;

  /** Rolle des Benutzers im System */
  role: UserRole;

  /**
   * Erstellungsdatum des Kontos
   * @format ISO 8601
   */
  createdAt: string;
}
```

## Allgemeine bewährte Praktiken

### 1. Eine Komponente = Eine Datei

```typescript
// ❌ Schlecht – Mehrere Komponenten in einer Datei
export const Button = () => {};
export const Input = () => {};
export const Form = () => {};

// ✅ Gut – Eine Komponente pro Datei
// Button.tsx
export const Button = () => {};

// Input.tsx
export const Input = () => {};
```

### 2. Any vermeiden

```typescript
// ❌ Schlecht
const handleData = (data: any) => {
  console.log(data.name);
};

// ✅ Gut
interface Data {
  name: string;
}

const handleData = (data: Data) => {
  console.log(data.name);
};

// ✅ Gut – Falls wirklich nötig, dokumentieren
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const handleUnknown = (data: any) => {
  // Grund für die Verwendung von any...
};
```

### 3. Benannte Exporte vs. Default

```typescript
// ✅ Benannte Exporte bevorzugen
export const Button = () => {};
export const Input = () => {};

// ❌ Default-Exporte vermeiden (außer bei Seiten/Routen)
export default Button;
```

### 4. Gruppierte und geordnete Imports

```typescript
// 1. React und externe Bibliotheken
import { FC, useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

// 2. Absolute interne Imports
import { Button } from '@/components/atoms/Button';
import { useAuth } from '@/hooks/useAuth';

// 3. Relative Imports
import { UserCard } from './UserCard';

// 4. Typen
import type { User } from '@/types/user.types';

// 5. Stile und Assets
import './styles.css';
```

## NPM-Skripte

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "eslint . --report-unused-disable-directives --max-warnings 0",
    "lint:fix": "eslint . --fix",
    "format": "prettier --write \"src/**/*.{ts,tsx,json,css,md}\"",
    "format:check": "prettier --check \"src/**/*.{ts,tsx,json,css,md}\"",
    "type-check": "tsc --noEmit",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest --coverage"
  }
}
```

## Fazit

Coding Standards gewährleisten:

1. ✅ Code-Konsistenz im gesamten Team
2. ✅ Bessere Wartbarkeit
3. ✅ Weniger Fehler
4. ✅ Einfachere Code-Reviews
5. ✅ Schnelleres Onboarding für neue Entwickler

**Goldene Regel**: Code sollte so geschrieben werden, dass er von Menschen gelesen werden kann – nicht nur von Maschinen ausgeführt.
