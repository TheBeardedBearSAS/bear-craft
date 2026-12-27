# Padrões de Codificação React TypeScript

## Modo Estrito do TypeScript

### Configuração do tsconfig.json

```json
{
  "compilerOptions": {
    // Opções de Verificação de Tipo Estrita
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "strictBindCallApply": true,
    "strictPropertyInitialization": true,
    "noImplicitThis": true,
    "alwaysStrict": true,

    // Verificações Adicionais
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": true,

    // Resolução de Módulos
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "esModuleInterop": true,

    // Emissão
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "removeComments": false,

    // React
    "jsx": "react-jsx",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "target": "ES2020",
    "module": "ESNext",

    // Caminhos
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist", "build"]
}
```

### Regras TypeScript Estritas

#### 1. Tipos Explícitos

```typescript
// ❌ Ruim - Tipo 'any' implícito
const handleClick = (event) => {
  console.log(event.target);
};

// ✅ Bom - Tipo explícito
const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
  console.log(event.currentTarget);
};

// ❌ Ruim - Tipo de retorno implícito
function calculateTotal(items) {
  return items.reduce((sum, item) => sum + item.price, 0);
}

// ✅ Bom - Tipos explícitos
function calculateTotal(items: Product[]): number {
  return items.reduce((sum, item) => sum + item.price, 0);
}
```

#### 2. Segurança com Null

```typescript
// ❌ Ruim - Sem verificação de null
function getUserName(user: User) {
  return user.profile.name; // Erro se profile for null
}

// ✅ Bom - Encadeamento opcional
function getUserName(user: User): string {
  return user.profile?.name ?? 'Anônimo';
}

// ✅ Bom - Cláusula de guarda
function getUserName(user: User): string {
  if (!user.profile) {
    return 'Anônimo';
  }
  return user.profile.name;
}
```

#### 3. Tipos Union e Type Guards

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

## Configuração do ESLint

> **⚠️ ESLint v10 (2026):** `.eslintrc.*` e `.eslintignore` foram **removidos**: usar `eslint.config.mjs` (flat config).
>
> `eslint-plugin-react`, `eslint-plugin-jsx-a11y` e `eslint-plugin-import` não declaram ESLint 10 nas peer dependencies (dezembro de 2026): usar `@eslint-react/eslint-plugin`, `eslint-plugin-jsx-a11y-x` e `eslint-plugin-import-x`. `typescript-eslint` exige TypeScript < 6.1: falha com TypeScript 7, manter `typescript@~6.0`.

### Instalação

```bash
npm install -D eslint @eslint/js typescript@~6.0 typescript-eslint
npm install -D @eslint-react/eslint-plugin eslint-plugin-react-hooks eslint-plugin-react-refresh
npm install -D eslint-plugin-jsx-a11y-x eslint-plugin-import-x eslint-import-resolver-typescript
npm install -D eslint-config-prettier @tanstack/eslint-plugin-query
```

### eslint.config.mjs — Configuração Flat Config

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
      prettier // Sempre por último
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
    // Permitir exports default em páginas e arquivos de configuração
    files: ['**/pages/**/*', '**/app/**/*', '**/*.config.*'],
    rules: { 'import-x/no-default-export': 'off' }
  }
);
```

## Configuração do Prettier

### Instalação

```bash
npm install -D prettier
```

### Configuração do .prettierrc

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

## Convenções de Nomenclatura

### 1. Arquivos

```
✅ Componentes React: PascalCase
- UserProfile.tsx
- LoginForm.tsx
- DataTable.tsx

✅ Hooks: camelCase com prefixo 'use'
- useAuth.ts
- useLocalStorage.ts
- useDebounce.ts

✅ Utilitários: camelCase
- formatDate.ts
- validateEmail.ts
- calculateTotal.ts

✅ Constantes: UPPER_SNAKE_CASE
- API_ENDPOINTS.ts
- VALIDATION_RULES.ts
- ERROR_MESSAGES.ts

✅ Tipos: PascalCase com sufixo '.types'
- User.types.ts
- Product.types.ts
- api.types.ts

✅ Serviços: camelCase com sufixo '.service'
- auth.service.ts
- user.service.ts
- api.service.ts

✅ Testes: mesmo nome + '.test' ou '.spec'
- UserProfile.test.tsx
- useAuth.test.ts
- formatDate.spec.ts
```

### 2. Variáveis e Funções

```typescript
// ✅ Variáveis: camelCase
const userName = 'João';
const isAuthenticated = true;
const userProfile = { name: 'João' };

// ✅ Constantes: UPPER_SNAKE_CASE
const API_BASE_URL = 'https://api.example.com';
const MAX_RETRY_ATTEMPTS = 3;
const DEFAULT_PAGE_SIZE = 10;

// ✅ Funções: camelCase, verbo de ação
function getUserById(id: string): User {}
function calculateTotal(items: Product[]): number {}
function validateEmail(email: string): boolean {}

// ✅ Handlers: prefixo 'handle'
const handleClick = () => {};
const handleSubmit = (e: FormEvent) => {};
const handleChange = (value: string) => {};

// ✅ Booleanos: prefixo 'is', 'has', 'should', 'can'
const isLoading = false;
const hasError = false;
const shouldRender = true;
const canEdit = false;
```

### 3. Componentes

```typescript
// ✅ Componentes: PascalCase
export const UserProfile: FC<UserProfileProps> = (props) => {};

// ✅ Interface de props: nome do componente + 'Props'
interface UserProfileProps {
  userId: string;
  onUpdate?: (user: User) => void;
}

// ✅ Hooks: camelCase com prefixo 'use'
export const useUserProfile = (userId: string) => {};

// ✅ Tipos: PascalCase
type User = {
  id: string;
  name: string;
};

// ✅ Interfaces: PascalCase (prefixo 'I' opcional)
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

## Padrões de Componentes

### 1. Componente Funcional com TypeScript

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

// Componente funcional com FC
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

// Exportar com displayName para depuração
Button.displayName = 'Button';
```

### 2. React.memo para Performance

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

// Com comparação personalizada
export const UserCardCustom: FC<UserCardProps> = memo(
  ({ user, onSelect }) => {
    return (
      <div onClick={() => onSelect(user.id)}>
        <h3>{user.name}</h3>
      </div>
    );
  },
  (prevProps, nextProps) => {
    // Retornar true se as props forem iguais (sem re-renderização)
    return prevProps.user.id === nextProps.user.id;
  }
);
```

### 3. `ref` como prop (React 19+; `forwardRef` é legacy)

No React 19, `ref` é uma prop comum e o `forwardRef` não é mais necessário (legacy, mantido apenas para compatibilidade com React 17/18). Fonte: [react.dev/reference/react/forwardRef](https://react.dev/reference/react/forwardRef).

```typescript
import { InputHTMLAttributes, Ref } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  ref?: Ref<HTMLInputElement>;
}

// Componente com `ref` como prop (React 19)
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

  return <Input ref={inputRef} label="Nome" />;
};
```

### 4. Componentes compostos (Compound Components)

```typescript
import { createContext, useContext, useState, type ReactNode } from 'react';

// Contexto para compartilhar o estado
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

// Componente pai
const TabsRoot = ({ defaultTab, children }: { defaultTab: string; children: ReactNode }) => {
  const [activeTab, setActiveTab] = useState(defaultTab);

  return (
    <TabsContext value={{ activeTab, setActiveTab }}>
      {children}
    </TabsContext>
  );
};

// Anexar os subcomponentes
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

### 5. Padrão Render Props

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

## Gestão de props

### 1. Desestruturação de props

```typescript
// ✅ Bom - Desestruturação nos parâmetros
export const Button = ({ variant = 'primary', size = 'md', children, ...rest }: ButtonProps) => {
  return <button className={`btn-${variant} btn-${size}`} {...rest}>{children}</button>;
};

// ❌ Ruim - Acesso via props.
export const LegacyButton = (props: ButtonProps) => {
  return <button className={`btn-${props.variant}`}>{props.children}</button>;
};
```

### 2. Rest props

```typescript
import type { ButtonHTMLAttributes } from 'react';

// Estender as props HTML nativas
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
}

export const Button = ({ variant = 'primary', children, ...rest }: ButtonProps) => {
  return <button className={`btn-${variant}`} {...rest}>{children}</button>;
};

// Uso - todos os atributos HTML padrão funcionam
const SubmitButton = () => (
  <Button variant="primary" type="submit" disabled aria-label="Submit">
    Submit
  </Button>
);
```

### 3. Props obrigatórias ou opcionais

```typescript
// Props opcionais usam '?'
interface UserProfileProps {
  userId: string;                   // Obrigatória
  showEmail?: boolean;              // Opcional
  onUpdate?: (user: User) => void;  // Opcional
  className?: string;               // Opcional
}

// Com valores padrão
export const UserProfile = ({ userId, showEmail = false, onUpdate, className = '' }: UserProfileProps) => {
  // ...
};
```

## Estrutura de Arquivo de Componente

### Componente Simples

```
Button/
├── Button.tsx          # Componente principal
├── Button.test.tsx     # Testes
├── Button.stories.tsx  # Storybook
└── index.ts            # Exportações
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

### Componente complexo

```
DataTable/
├── DataTable.tsx              # Componente principal
├── DataTable.test.tsx         # Testes
├── DataTable.stories.tsx      # Storybook
├── DataTable.types.ts         # Tipos
├── components/                # Subcomponentes
│   ├── TableHeader.tsx
│   ├── TableRow.tsx
│   └── TablePagination.tsx
├── hooks/                     # Hooks locais
│   ├── useTableSort.ts
│   └── useTablePagination.ts
└── index.ts                   # Exportações
```

## Documentação JSDoc/TSDoc

### Documentando Componentes

```typescript
/**
 * Botão personalizado com diferentes variantes visuais.
 *
 * @remarks
 * Este componente estende as props nativas do HTMLButtonElement,
 * permitindo o uso de todos os atributos HTML padrão.
 *
 * @example
 * ```tsx
 * // Botão primário
 * <Button variant="primary" onClick={handleClick}>
 *   Clique em mim
 * </Button>
 *
 * // Botão desabilitado
 * <Button variant="secondary" disabled>
 *   Desabilitado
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
 * Hook personalizado para gerenciar a autenticação do usuário.
 *
 * @returns Objeto com o estado de autenticação e os métodos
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
 * @throws {AuthError} Se as credenciais forem inválidas
 */
export const useAuth = (): UseAuthReturn => {
  // Implementação
};
```

### Documentar tipos

```typescript
/**
 * Representa um usuário do sistema.
 */
export interface User {
  /** Identificador único do usuário */
  id: string;

  /** Nome completo do usuário */
  name: string;

  /** Endereço de e-mail (deve ser único) */
  email: string;

  /** Papel do usuário no sistema */
  role: UserRole;

  /**
   * Data de criação da conta
   * @format ISO 8601
   */
  createdAt: string;
}
```

## Melhores Práticas Gerais

### 1. Um Componente = Um Arquivo

```typescript
// ❌ Ruim - Múltiplos componentes em um arquivo
export const Button = () => {};
export const Input = () => {};
export const Form = () => {};

// ✅ Bom - Um componente por arquivo
// Button.tsx
export const Button = () => {};

// Input.tsx
export const Input = () => {};
```

### 2. Evitar Any

```typescript
// ❌ Ruim
const handleData = (data: any) => {
  console.log(data.name);
};

// ✅ Bom
interface Data {
  name: string;
}

const handleData = (data: Data) => {
  console.log(data.name);
};

// ✅ Bom - Se realmente necessário, documente
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const handleUnknown = (data: any) => {
  // Razão para usar any...
};
```

### 3. Exportações Nomeadas vs Default

```typescript
// ✅ Preferir exportações nomeadas
export const Button = () => {};
export const Input = () => {};

// ❌ Evitar exportações default (exceto para páginas/rotas)
export default Button;
```

### 4. Imports Agrupados e Ordenados

```typescript
// 1. React e bibliotecas externas
import { FC, useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

// 2. Imports internos absolutos
import { Button } from '@/components/atoms/Button';
import { useAuth } from '@/hooks/useAuth';

// 3. Imports relativos
import { UserCard } from './UserCard';

// 4. Tipos
import type { User } from '@/types/user.types';

// 5. Estilos e assets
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

## Conclusão

Os padrões de codificação garantem:

1. ✅ Consistência do código em toda a equipe
2. ✅ Melhor manutenibilidade
3. ✅ Redução de bugs
4. ✅ Revisões de código mais fáceis
5. ✅ Integração mais rápida de novos desenvolvedores

**Regra de ouro**: O código deve ser escrito para ser lido por humanos, não apenas executado por máquinas.
