# React TypeScript Coding Standards

## TypeScript Strict Mode

### tsconfig.json Configuration

```json
{
  "compilerOptions": {
    // Strict Type-Checking Options
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitThis": true,
    "alwaysStrict": true,

    // Additional Checks
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": true,

    // Module Resolution
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "esModuleInterop": true,

    // Emit
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "removeComments": false,

    // React
    "jsx": "react-jsx",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "target": "ES2020",
    "module": "ESNext",

    // Paths
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist", "build"]
}
```

### Strict TypeScript Rules

#### 1. Explicit Types

```typescript
// ❌ Bad - Implicit 'any' type
const handleClick = (event) => {
  console.log(event.target);
};

// ✅ Good - Explicit type
const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
  console.log(event.currentTarget);
};

// ❌ Bad - Implicit return type
function calculateTotal(items) {
  return items.reduce((sum, item) => sum + item.price, 0);
}

// ✅ Good - Explicit types
function calculateTotal(items: Product[]): number {
  return items.reduce((sum, item) => sum + item.price, 0);
}
```

#### 2. Null Safety

```typescript
// ❌ Bad - No null check
function getUserName(user: User) {
  return user.profile.name; // Error if profile is null
}

// ✅ Good - Optional chaining
function getUserName(user: User): string {
  return user.profile?.name ?? 'Anonymous';
}

// ✅ Good - Guard clause
function getUserName(user: User): string {
  if (!user.profile) {
    return 'Anonymous';
  }
  return user.profile.name;
}
```

#### 3. Union Types and Type Guards

```typescript
// Define union types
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

// Type guards
function isSuccessState(state: AsyncState): state is SuccessState {
  return state.status === 'success';
}

function isErrorState(state: AsyncState): state is ErrorState {
  return state.status === 'error';
}

// Usage
const renderState = (state: AsyncState) => {
  if (isSuccessState(state)) {
    return <div>{state.data.name}</div>; // TypeScript knows data exists
  }

  if (isErrorState(state)) {
    return <div>{state.error.message}</div>; // TypeScript knows error exists
  }

  return <Spinner />;
};
```

## ESLint Configuration

> **⚠️ ESLint v10 (2026):** `.eslintrc.*` and `.eslintignore` are **removed**: use `eslint.config.mjs` (flat config).
>
> `eslint-plugin-react`, `eslint-plugin-jsx-a11y` and `eslint-plugin-import` do not declare ESLint 10 in their peer dependencies (December 2026): use `@eslint-react/eslint-plugin`, `eslint-plugin-jsx-a11y-x` and `eslint-plugin-import-x`. `typescript-eslint` requires TypeScript < 6.1: with TypeScript 7 it fails, so keep `typescript@~6.0`.

### Installation

```bash
npm install -D eslint @eslint/js typescript@~6.0 typescript-eslint
npm install -D @eslint-react/eslint-plugin eslint-plugin-react-hooks eslint-plugin-react-refresh
npm install -D eslint-plugin-jsx-a11y-x eslint-plugin-import-x eslint-import-resolver-typescript
npm install -D eslint-config-prettier @tanstack/eslint-plugin-query
```

### eslint.config.mjs — Flat Config

```javascript
// eslint.config.mjs (flat config, ESLint 10)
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
      prettier // Always last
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
    // Allow default exports for pages and config files
    files: ['**/pages/**/*', '**/app/**/*', '**/*.config.*'],
    rules: { 'import-x/no-default-export': 'off' }
  }
);
```

## Prettier Configuration

### Installation

```bash
npm install -D prettier
```

### .prettierrc Configuration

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

## Naming Conventions

### 1. Files

```
✅ React Components: PascalCase
- UserProfile.tsx
- LoginForm.tsx
- DataTable.tsx

✅ Hooks: camelCase with 'use' prefix
- useAuth.ts
- useLocalStorage.ts
- useDebounce.ts

✅ Utilities: camelCase
- formatDate.ts
- validateEmail.ts
- calculateTotal.ts

✅ Constants: UPPER_SNAKE_CASE
- API_ENDPOINTS.ts
- VALIDATION_RULES.ts
- ERROR_MESSAGES.ts

✅ Types: PascalCase with '.types' suffix
- User.types.ts
- Product.types.ts
- api.types.ts

✅ Services: camelCase with '.service' suffix
- auth.service.ts
- user.service.ts
- api.service.ts

✅ Tests: same name + '.test' or '.spec'
- UserProfile.test.tsx
- useAuth.test.ts
- formatDate.spec.ts
```

### 2. Variables and Functions

```typescript
// ✅ Variables: camelCase
const userName = 'John';
const isAuthenticated = true;
const userProfile = { name: 'John' };

// ✅ Constants: UPPER_SNAKE_CASE
const API_BASE_URL = 'https://api.example.com';
const MAX_RETRY_ATTEMPTS = 3;
const DEFAULT_PAGE_SIZE = 10;

// ✅ Functions: camelCase, action verb
function getUserById(id: string): User {}
function calculateTotal(items: Product[]): number {}
function validateEmail(email: string): boolean {}

// ✅ Handlers: 'handle' prefix
const handleClick = () => {};
const handleSubmit = (e: FormEvent) => {};
const handleChange = (value: string) => {};

// ✅ Booleans: 'is', 'has', 'should', 'can' prefix
const isLoading = false;
const hasError = false;
const shouldRender = true;
const canEdit = false;
```

### 3. Components

```typescript
// ✅ Components: PascalCase
export const UserProfile: FC<UserProfileProps> = (props) => {};

// ✅ Props interface: component name + 'Props'
interface UserProfileProps {
  userId: string;
  onUpdate?: (user: User) => void;
}

// ✅ Hooks: camelCase with 'use' prefix
export const useUserProfile = (userId: string) => {};

// ✅ Types: PascalCase
type User = {
  id: string;
  name: string;
};

// ✅ Interfaces: PascalCase (optional 'I' prefix)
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

## Component Patterns

### 1. Functional Component with TypeScript

```typescript
import { FC } from 'react';

// Props interface
interface ButtonProps {
  variant?: 'primary' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}

// Functional component with FC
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

// Export with displayName for debugging
Button.displayName = 'Button';
```

### 2. React.memo for Performance

```typescript
import { FC, memo } from 'react';

interface UserCardProps {
  user: User;
  onSelect: (userId: string) => void;
}

// Memoized component
export const UserCard: FC<UserCardProps> = memo(({ user, onSelect }) => {
  return (
    <div onClick={() => onSelect(user.id)}>
      <h3>{user.name}</h3>
      <p>{user.email}</p>
    </div>
  );
});

UserCard.displayName = 'UserCard';

// With custom comparison
export const UserCardCustom: FC<UserCardProps> = memo(
  ({ user, onSelect }) => {
    return (
      <div onClick={() => onSelect(user.id)}>
        <h3>{user.name}</h3>
      </div>
    );
  },
  (prevProps, nextProps) => {
    // Return true if props are equal (no re-render)
    return prevProps.user.id === nextProps.user.id;
  }
);
```

### 3. `ref` as a prop (React 19+; `forwardRef` is legacy)

In React 19, `ref` is a regular prop and `forwardRef` is no longer necessary (legacy, kept only for React 17/18 compatibility). Source: [react.dev/reference/react/forwardRef](https://react.dev/reference/react/forwardRef).

```typescript
import { InputHTMLAttributes, Ref } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  ref?: Ref<HTMLInputElement>;
}

// Component with `ref` as a prop (React 19)
export const Input = ({ label, error, ref, ...props }: InputProps) => {
  return (
    <div>
      {label && <label>{label}</label>}
      <input ref={ref} {...props} />
      {error && <span>{error}</span>}
    </div>
  );
};

// Usage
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

// Context to share the state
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

// Sub-components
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

// Parent component
const TabsRoot = ({ defaultTab, children }: { defaultTab: string; children: ReactNode }) => {
  const [activeTab, setActiveTab] = useState(defaultTab);

  return (
    <TabsContext value={{ activeTab, setActiveTab }}>
      {children}
    </TabsContext>
  );
};

// Attach the sub-components
export const Tabs = Object.assign(TabsRoot, { List: TabList, Tab, Panel: TabPanel });

// Usage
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

### 5. Render Props Pattern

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

// Usage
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

## Props Management

### 1. Props Destructuring

```typescript
// ✅ Good - Destructuring in the parameters
export const Button = ({ variant = 'primary', size = 'md', children, ...rest }: ButtonProps) => {
  return <button className={`btn-${variant} btn-${size}`} {...rest}>{children}</button>;
};

// ❌ Bad - Access through props.
export const LegacyButton = (props: ButtonProps) => {
  return <button className={`btn-${props.variant}`}>{props.children}</button>;
};
```

### 2. Rest Props

```typescript
import type { ButtonHTMLAttributes } from 'react';

// Extend the native HTML props
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
}

export const Button = ({ variant = 'primary', children, ...rest }: ButtonProps) => {
  return <button className={`btn-${variant}`} {...rest}>{children}</button>;
};

// Usage - every standard HTML attribute works
const SubmitButton = () => (
  <Button variant="primary" type="submit" disabled aria-label="Submit">
    Submit
  </Button>
);
```

### 3. Required vs Optional Props

```typescript
// Optional props use '?'
interface UserProfileProps {
  userId: string;                   // Required
  showEmail?: boolean;              // Optional
  onUpdate?: (user: User) => void;  // Optional
  className?: string;               // Optional
}

// With default values
export const UserProfile = ({ userId, showEmail = false, onUpdate, className = '' }: UserProfileProps) => {
  // ...
};
```

## Component File Structure

### Simple Component

```
Button/
├── Button.tsx          # Main component
├── Button.test.tsx     # Tests
├── Button.stories.tsx  # Storybook
└── index.ts            # Exports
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

### Complex Component

```
DataTable/
├── DataTable.tsx              # Main component
├── DataTable.test.tsx         # Tests
├── DataTable.stories.tsx      # Storybook
├── DataTable.types.ts         # Types
├── components/                # Sub-components
│   ├── TableHeader.tsx
│   ├── TableRow.tsx
│   └── TablePagination.tsx
├── hooks/                     # Local hooks
│   ├── useTableSort.ts
│   └── useTablePagination.ts
└── index.ts                   # Exports
```

## JSDoc/TSDoc Documentation

### Documenting Components

```typescript
/**
 * Custom button with different visual variants.
 *
 * @remarks
 * This component extends the native HTMLButtonElement props,
 * allowing the use of all standard HTML attributes.
 *
 * @example
 * ```tsx
 * // Primary button
 * <Button variant="primary" onClick={handleClick}>
 *   Click me
 * </Button>
 *
 * // Disabled button
 * <Button variant="secondary" disabled>
 *   Disabled
 * </Button>
 * ```
 */
export const Button: FC<ButtonProps> = ({ variant, children, ...rest }) => {
  return <button className={`btn-${variant}`} {...rest}>{children}</button>;
};
```

### Documenting Hooks

```typescript
/**
 * Custom hook to manage user authentication.
 *
 * @returns Object holding the authentication state and methods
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
 * @throws {AuthError} If the credentials are invalid
 */
export const useAuth = (): UseAuthReturn => {
  // Implementation
};
```

### Documenting Types

```typescript
/**
 * Represents a user of the system.
 */
export interface User {
  /** Unique user identifier */
  id: string;

  /** Full name of the user */
  name: string;

  /** Email address (must be unique) */
  email: string;

  /** Role of the user in the system */
  role: UserRole;

  /**
   * Account creation date
   * @format ISO 8601
   */
  createdAt: string;
}
```

## General Best Practices

### 1. One Component = One File

```typescript
// ❌ Bad - Multiple components in one file
export const Button = () => {};
export const Input = () => {};
export const Form = () => {};

// ✅ Good - One component per file
// Button.tsx
export const Button = () => {};

// Input.tsx
export const Input = () => {};
```

### 2. Avoid Any

```typescript
// ❌ Bad
const handleData = (data: any) => {
  console.log(data.name);
};

// ✅ Good
interface Data {
  name: string;
}

const handleData = (data: Data) => {
  console.log(data.name);
};

// ✅ Good - If really necessary, document it
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const handleUnknown = (data: any) => {
  // Reason for using any...
};
```

### 3. Named Exports vs Default

```typescript
// ✅ Prefer named exports
export const Button = () => {};
export const Input = () => {};

// ❌ Avoid default exports (except for pages/routes)
export default Button;
```

### 4. Grouped and Ordered Imports

```typescript
// 1. React and external libraries
import { FC, useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

// 2. Absolute internal imports
import { Button } from '@/components/atoms/Button';
import { useAuth } from '@/hooks/useAuth';

// 3. Relative imports
import { UserCard } from './UserCard';

// 4. Types
import type { User } from '@/types/user.types';

// 5. Styles and assets
import './styles.css';
```

## NPM Scripts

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

## Conclusion

Coding standards ensure:

1. ✅ Code consistency across the team
2. ✅ Better maintainability
3. ✅ Bug reduction
4. ✅ Easier code reviews
5. ✅ Faster onboarding for new developers

**Golden rule**: Code should be written to be read by humans, not just executed by machines.
