# Estándares de Codificación React TypeScript

## Modo Estricto de TypeScript

### Configuración de tsconfig.json

```json
{
  "compilerOptions": {
    // Opciones de Verificación de Tipos Estricta
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitThis": true,
    "alwaysStrict": true,

    // Verificaciones Adicionales
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": true,

    // Resolución de Módulos
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "esModuleInterop": true,

    // Emisión
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "removeComments": false,

    // React
    "jsx": "react-jsx",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "target": "ES2020",
    "module": "ESNext",

    // Rutas
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist", "build"]
}
```

### Reglas TypeScript Estrictas

#### 1. Tipos Explícitos

```typescript
// ❌ Mal - Tipo 'any' implícito
const handleClick = (event) => {
  console.log(event.target);
};

// ✅ Bien - Tipo explícito
const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
  console.log(event.currentTarget);
};

// ❌ Mal - Tipo de retorno implícito
function calculateTotal(items) {
  return items.reduce((sum, item) => sum + item.price, 0);
}

// ✅ Bien - Tipos explícitos
function calculateTotal(items: Product[]): number {
  return items.reduce((sum, item) => sum + item.price, 0);
}
```

#### 2. Seguridad de Nulos

```typescript
// ❌ Mal - Sin verificación de null
function getUserName(user: User) {
  return user.profile.name; // Error si profile es null
}

// ✅ Bien - Optional chaining
function getUserName(user: User): string {
  return user.profile?.name ?? 'Anónimo';
}

// ✅ Bien - Guard clause
function getUserName(user: User): string {
  if (!user.profile) {
    return 'Anónimo';
  }
  return user.profile.name;
}
```

#### 3. Tipos Union y Type Guards

```typescript
// Definir tipos union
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

// Uso
const renderState = (state: AsyncState) => {
  if (isSuccessState(state)) {
    return <div>{state.data.name}</div>; // TypeScript sabe que data existe
  }

  if (isErrorState(state)) {
    return <div>{state.error.message}</div>; // TypeScript sabe que error existe
  }

  return <Spinner />;
};
```

## Configuración de ESLint

> **⚠️ ESLint v10 (2026):** `.eslintrc.*` y `.eslintignore` se han **eliminado**: usar `eslint.config.mjs` (flat config).
>
> `eslint-plugin-react`, `eslint-plugin-jsx-a11y` y `eslint-plugin-import` no declaran ESLint 10 en sus peer dependencies (diciembre de 2026): usar `@eslint-react/eslint-plugin`, `eslint-plugin-jsx-a11y-x` y `eslint-plugin-import-x`. `typescript-eslint` exige TypeScript < 6.1: falla con TypeScript 7, mantener `typescript@~6.0`.

### Instalación

```bash
npm install -D eslint @eslint/js typescript@~6.0 typescript-eslint
npm install -D @eslint-react/eslint-plugin eslint-plugin-react-hooks eslint-plugin-react-refresh
npm install -D eslint-plugin-jsx-a11y-x eslint-plugin-import-x eslint-import-resolver-typescript
npm install -D eslint-config-prettier @tanstack/eslint-plugin-query
```

### eslint.config.mjs — Configuración Flat Config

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
      prettier // Siempre al final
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
    // Permitir exportaciones por defecto en páginas y archivos de configuración
    files: ['**/pages/**/*', '**/app/**/*', '**/*.config.*'],
    rules: { 'import-x/no-default-export': 'off' }
  }
);
```

## Configuración de Prettier

### Instalación

```bash
npm install -D prettier
```

### Configuración .prettierrc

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

## Convenciones de Nomenclatura

### 1. Archivos

```
✅ Componentes React: PascalCase
- UserProfile.tsx
- LoginForm.tsx
- DataTable.tsx

✅ Hooks: camelCase con prefijo 'use'
- useAuth.ts
- useLocalStorage.ts
- useDebounce.ts

✅ Utilidades: camelCase
- formatDate.ts
- validateEmail.ts
- calculateTotal.ts

✅ Constantes: UPPER_SNAKE_CASE
- API_ENDPOINTS.ts
- VALIDATION_RULES.ts
- ERROR_MESSAGES.ts

✅ Tipos: PascalCase con sufijo '.types'
- User.types.ts
- Product.types.ts
- api.types.ts

✅ Servicios: camelCase con sufijo '.service'
- auth.service.ts
- user.service.ts
- api.service.ts

✅ Tests: mismo nombre + '.test' o '.spec'
- UserProfile.test.tsx
- useAuth.test.ts
- formatDate.spec.ts
```

### 2. Variables y Funciones

```typescript
// ✅ Variables: camelCase
const userName = 'Juan';
const isAuthenticated = true;
const userProfile = { name: 'Juan' };

// ✅ Constantes: UPPER_SNAKE_CASE
const API_BASE_URL = 'https://api.ejemplo.com';
const MAX_RETRY_ATTEMPTS = 3;
const DEFAULT_PAGE_SIZE = 10;

// ✅ Funciones: camelCase, verbo de acción
function getUserById(id: string): User {}
function calculateTotal(items: Product[]): number {}
function validateEmail(email: string): boolean {}

// ✅ Handlers: prefijo 'handle'
const handleClick = () => {};
const handleSubmit = (e: FormEvent) => {};
const handleChange = (value: string) => {};

// ✅ Booleanos: prefijo 'is', 'has', 'should', 'can'
const isLoading = false;
const hasError = false;
const shouldRender = true;
const canEdit = false;
```

### 3. Componentes

```typescript
// ✅ Componentes: PascalCase
export const UserProfile: FC<UserProfileProps> = (props) => {};

// ✅ Props interface: nombre del componente + 'Props'
interface UserProfileProps {
  userId: string;
  onUpdate?: (user: User) => void;
}

// ✅ Hooks: camelCase con prefijo 'use'
export const useUserProfile = (userId: string) => {};

// ✅ Types: PascalCase
type User = {
  id: string;
  name: string;
};

// ✅ Interfaces: PascalCase (prefijo 'I' opcional)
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

## Patrones de Componentes

### 1. Componente Funcional con TypeScript

```typescript
import { FC } from 'react';

// Interface de props
interface ButtonProps {
  variant?: 'primary' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}

// Componente funcional con FC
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

// Exportar con displayName para debugging
Button.displayName = 'Button';
```

### 2. React.memo para Rendimiento

```typescript
import { FC, memo } from 'react';

interface UserCardProps {
  user: User;
  onSelect: (userId: string) => void;
}

// Componente memoizado
export const UserCard: FC<UserCardProps> = memo(({ user, onSelect }) => {
  return (
    <div onClick={() => onSelect(user.id)}>
      <h3>{user.name}</h3>
      <p>{user.email}</p>
    </div>
  );
});

UserCard.displayName = 'UserCard';

// Con comparación personalizada
export const UserCardCustom: FC<UserCardProps> = memo(
  ({ user, onSelect }) => {
    return (
      <div onClick={() => onSelect(user.id)}>
        <h3>{user.name}</h3>
      </div>
    );
  },
  (prevProps, nextProps) => {
    // Devolver true si los props son iguales (sin re-render)
    return prevProps.user.id === nextProps.user.id;
  }
);
```

### 3. `ref` como prop (React 19+; `forwardRef` es legacy)

En React 19, `ref` es una prop normal y `forwardRef` ya no es necesario (legacy, conservado solo por compatibilidad con React 17/18). Fuente: [react.dev/reference/react/forwardRef](https://react.dev/reference/react/forwardRef).

```typescript
import { InputHTMLAttributes, Ref } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  ref?: Ref<HTMLInputElement>;
}

// Componente con `ref` como prop (React 19)
export const Input = ({ label, error, ref, ...props }: InputProps) => {
  return (
    <div>
      {label && <label>{label}</label>}
      <input ref={ref} {...props} />
      {error && <span>{error}</span>}
    </div>
  );
};

// Uso
const MyForm = () => {
  const inputRef = useRef<HTMLInputElement>(null);

  const focusInput = () => {
    inputRef.current?.focus();
  };

  return <Input ref={inputRef} label="Nombre" />;
};
```

### 4. Componentes compuestos (Compound Components)

```typescript
import { createContext, useContext, useState, type ReactNode } from 'react';

// Contexto para compartir el estado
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

// Subcomponentes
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

// Componente padre
const TabsRoot = ({ defaultTab, children }: { defaultTab: string; children: ReactNode }) => {
  const [activeTab, setActiveTab] = useState(defaultTab);

  return (
    <TabsContext value={{ activeTab, setActiveTab }}>
      {children}
    </TabsContext>
  );
};

// Asociar los subcomponentes
export const Tabs = Object.assign(TabsRoot, { List: TabList, Tab, Panel: TabPanel });

// Uso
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

### 5. Patrón Render Props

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

// Uso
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

## Gestión de las props

### 1. Desestructuración de props

```typescript
// ✅ Bien - Desestructuración en los parámetros
export const Button = ({ variant = 'primary', size = 'md', children, ...rest }: ButtonProps) => {
  return <button className={`btn-${variant} btn-${size}`} {...rest}>{children}</button>;
};

// ❌ Mal - Acceso mediante props.
export const LegacyButton = (props: ButtonProps) => {
  return <button className={`btn-${props.variant}`}>{props.children}</button>;
};
```

### 2. Rest props

```typescript
import type { ButtonHTMLAttributes } from 'react';

// Extender las props HTML nativas
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
}

export const Button = ({ variant = 'primary', children, ...rest }: ButtonProps) => {
  return <button className={`btn-${variant}`} {...rest}>{children}</button>;
};

// Uso - todos los atributos HTML estándar funcionan
const SubmitButton = () => (
  <Button variant="primary" type="submit" disabled aria-label="Submit">
    Submit
  </Button>
);
```

### 3. Props obligatorias u opcionales

```typescript
// Las props opcionales llevan '?'
interface UserProfileProps {
  userId: string;                   // Obligatoria
  showEmail?: boolean;              // Opcional
  onUpdate?: (user: User) => void;  // Opcional
  className?: string;               // Opcional
}

// Con valores por defecto
export const UserProfile = ({ userId, showEmail = false, onUpdate, className = '' }: UserProfileProps) => {
  // ...
};
```

## Estructura de Archivos de Componentes

### Componente Simple

```
Button/
├── Button.tsx          # Componente principal
├── Button.test.tsx     # Tests
├── Button.stories.tsx  # Storybook
└── index.ts            # Exportaciones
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

### Componente complejo

```
DataTable/
├── DataTable.tsx              # Componente principal
├── DataTable.test.tsx         # Tests
├── DataTable.stories.tsx      # Storybook
├── DataTable.types.ts         # Tipos
├── components/                # Subcomponentes
│   ├── TableHeader.tsx
│   ├── TableRow.tsx
│   └── TablePagination.tsx
├── hooks/                     # Hooks locales
│   ├── useTableSort.ts
│   └── useTablePagination.ts
└── index.ts                   # Exportaciones
```

## Documentación JSDoc/TSDoc

### Documentar Componentes

```typescript
/**
 * Botón personalizado con diferentes variantes visuales.
 *
 * @remarks
 * Este componente extiende los props nativos de HTMLButtonElement,
 * permitiendo el uso de todos los atributos HTML estándar.
 *
 * @example
 * ```tsx
 * // Botón primario
 * <Button variant="primary" onClick={handleClick}>
 *   Haz clic
 * </Button>
 *
 * // Botón deshabilitado
 * <Button variant="secondary" disabled>
 *   Deshabilitado
 * </Button>
 * ```
 */
export const Button: FC<ButtonProps> = ({ variant, children, ...rest }) => {
  return <button className={`btn-${variant}`} {...rest}>{children}</button>;
};
```

### Documentar hooks

```typescript
/**
 * Hook personalizado para gestionar la autenticación del usuario.
 *
 * @returns Objeto con el estado de autenticación y los métodos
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
 * @throws {AuthError} Si las credenciales no son válidas
 */
export const useAuth = (): UseAuthReturn => {
  // Implementación
};
```

### Documentar tipos

```typescript
/**
 * Representa un usuario del sistema.
 */
export interface User {
  /** Identificador único del usuario */
  id: string;

  /** Nombre completo del usuario */
  name: string;

  /** Dirección de correo (debe ser única) */
  email: string;

  /** Rol del usuario en el sistema */
  role: UserRole;

  /**
   * Fecha de creación de la cuenta
   * @format ISO 8601
   */
  createdAt: string;
}
```

## Mejores Prácticas Generales

### 1. Un Componente = Un Archivo

```typescript
// ❌ Mal - Múltiples componentes en un archivo
export const Button = () => {};
export const Input = () => {};
export const Form = () => {};

// ✅ Bien - Un componente por archivo
// Button.tsx
export const Button = () => {};

// Input.tsx
export const Input = () => {};
```

### 2. Evitar Any

```typescript
// ❌ Mal
const handleData = (data: any) => {
  console.log(data.name);
};

// ✅ Bien
interface Data {
  name: string;
}

const handleData = (data: Data) => {
  console.log(data.name);
};

// ✅ Bien - Si realmente es necesario, documentarlo
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const handleUnknown = (data: any) => {
  // Razón para usar any...
};
```

### 3. Exportaciones con Nombre vs Por Defecto

```typescript
// ✅ Preferir exportaciones con nombre
export const Button = () => {};
export const Input = () => {};

// ❌ Evitar exportaciones por defecto (excepto para páginas/rutas)
export default Button;
```

### 4. Importaciones Agrupadas y Ordenadas

```typescript
// 1. React y librerías externas
import { FC, useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

// 2. Importaciones internas absolutas
import { Button } from '@/components/atoms/Button';
import { useAuth } from '@/hooks/useAuth';

// 3. Importaciones relativas
import { UserCard } from './UserCard';

// 4. Tipos
import type { User } from '@/types/user.types';

// 5. Estilos y assets
import './styles.css';
```

## Scripts NPM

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

## Conclusión

Los estándares de codificación aseguran:

1. ✅ Consistencia del código en todo el equipo
2. ✅ Mejor mantenibilidad
3. ✅ Reducción de bugs
4. ✅ Revisiones de código más fáciles
5. ✅ Incorporación más rápida de nuevos desarrolladores

**Regla de oro**: El código debe escribirse para ser leído por humanos, no solo ejecutado por máquinas.
