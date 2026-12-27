# Verificación de conformidad de la arquitectura

Verificar que el proyecto sigue los patrones arquitectónicos y las buenas prácticas establecidas.

## Qué hace este comando

1. **Análisis de arquitectura**
   - Verificar la estructura de carpetas
   - Comprobar la separación de responsabilidades
   - Validar la organización de componentes
   - Revisar la dirección de las dependencias
   - Verificar los patrones de diseño

2. **Puntos de verificación**
   - Estructura basada en funcionalidades
   - Jerarquía de componentes
   - Gestión de estado
   - Separación de la capa API
   - Definiciones de tipos

3. **Informe generado**
   - Infracciones de arquitectura
   - Recomendaciones
   - Oportunidades de refactorización
   - Puntuación de conformidad

## Modo Plan

> El modo plan se activa automáticamente cuando el alcance abarca varios módulos o requiere una investigación transversal.

## Arquitectura esperada

### Estructura de carpetas

```
src/
├── app/                    # Configuración de la app
│   ├── App.tsx
│   ├── routes.tsx
│   └── providers.tsx
│
├── features/              # Features (lógica de negocio)
│   └── users/
│       ├── components/    # Componentes propios de la feature
│       ├── hooks/         # Hooks propios de la feature
│       ├── services/      # Llamadas API
│       ├── stores/        # Gestión de estado
│       ├── types/         # Tipos TypeScript
│       └── utils/         # Funciones utilitarias
│
├── components/            # Componentes compartidos
│   ├── ui/               # Primitivas de UI (Button, Input)
│   ├── layout/           # Componentes de layout
│   └── common/           # Componentes comunes
│
├── hooks/                 # Hooks compartidos
├── services/             # Servicios compartidos
├── stores/               # Estado global
├── types/                # Tipos globales
├── utils/                # Funciones utilitarias
├── constants/            # Constantes
└── config/               # Configuración
```

## Qué verificar

### 1. Organización de componentes

```typescript
// ❌ Mal - Todo en un solo archivo
src/components/UserList.tsx (1000 lines)

// ✅ Bien - Organización adecuada
src/features/users/
  ├── components/
  │   ├── UserList/
  │   │   ├── UserList.tsx
  │   │   ├── UserList.test.tsx
  │   │   ├── UserListItem.tsx
  │   │   └── index.ts
  │   └── UserForm/
  │       ├── UserForm.tsx
  │       └── UserForm.test.tsx
  ├── hooks/
  │   └── useUsers.ts
  └── services/
      └── user.service.ts
```

### 2. Separación de responsabilidades

```typescript
// ❌ Mal - Responsabilidades mezcladas
export const UserList: FC = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetch('/api/users')
      .then(res => res.json())
      .then(setUsers);
  }, []);

  return (
    <div>
      {users.map(user => (
        <div key={user.id}>
          <h3>{user.name}</h3>
          <p>{user.email}</p>
        </div>
      ))}
    </div>
  );
};

// ✅ Bien - Responsabilidades separadas
// hooks/useUsers.ts
export const useUsers = () => {
  return useQuery({
    queryKey: ['users'],
    queryFn: () => userService.getAll()
  });
};

// services/user.service.ts
export const userService = {
  getAll: () => apiClient.get<User[]>('/users')
};

// components/UserList.tsx
export const UserList: FC = () => {
  const { data: users, isLoading } = useUsers();

  if (isLoading) return <Spinner />;

  return (
    <ul>
      {users?.map(user => (
        <UserListItem key={user.id} user={user} />
      ))}
    </ul>
  );
};
```

### 3. Dirección de las dependencias

```typescript
// ✅ Bien - Las dependencias apuntan hacia dentro
features/users/
  └── components/     → Can use hooks/
      └── hooks/      → Can use services/
          └── services/ → Can use utils/

// ❌ Mal - Dependencias circulares
services/user.service.ts imports from components/
```

### 4. Tipos de componentes

```typescript
// Componentes de presentación (solo UI)
export const Button: FC<ButtonProps> = ({ children, ...props }) => {
  return <button {...props}>{children}</button>;
};

// Componentes contenedores (lógica)
export const UserListContainer: FC = () => {
  const { data: users } = useUsers();
  const deleteUser = useDeleteUser();

  return <UserListPresenter users={users} onDelete={deleteUser} />;
};

// Componentes de página (enrutado)
export const UsersPage: FC = () => {
  return (
    <MainLayout>
      <PageHeader title="Users" />
      <UserListContainer />
    </MainLayout>
  );
};
```

### 5. Gestión de estado

```typescript
// ❌ Mal - Estado en varios sitios
const [users, setUsers] = useState([]);
// Los mismos datos en 5 componentes distintos

// ✅ Bien - Estado centralizado
// stores/userStore.ts
export const useUserStore = create<UserStore>((set) => ({
  users: [],
  setUsers: (users) => set({ users })
}));

// O React Query para el estado del servidor
export const useUsers = () => {
  return useQuery({
    queryKey: ['users'],
    queryFn: () => userService.getAll()
  });
};
```

## Patrones de arquitectura

### 1. Estructura basada en funcionalidades

```
src/features/
├── auth/
│   ├── components/
│   ├── hooks/
│   ├── services/
│   └── stores/
├── users/
└── products/
```

### 2. Capas de Clean Architecture

```
Capa de presentación (Componentes)
    ↓
Capa de lógica de negocio (Hooks, Servicios)
    ↓
Capa de datos (API, Store)
```

### 3. Atomic Design

```
src/components/
├── atoms/        # Button, Input, Label
├── molecules/    # FormField, SearchBar
├── organisms/    # UserForm, Header
├── templates/    # PageLayout, DashboardLayout
└── pages/        # HomePage, UsersPage
```

## Reglas de validación

### Regla 1: sin lógica de negocio en los componentes

```typescript
// ❌ Mal
export const UserForm: FC = () => {
  const [email, setEmail] = useState('');

  const validate = () => {
    return email.includes('@') && email.length > 5;
  };

  // ... lógica de validación compleja
};

// ✅ Bien
export const UserForm: FC = () => {
  const form = useForm({
    resolver: zodResolver(userSchema)
  });

  // Validación en el esquema, lógica en el hook
};
```

### Regla 2: llamadas API a través de servicios

```typescript
// ❌ Mal - fetch directo en el componente
const response = await fetch('/api/users');

// ✅ Bien - A través de un servicio
const users = await userService.getAll();
```

### Regla 3: los tipos están centralizados

```typescript
// ✅ Buena estructura
src/features/users/types/
  ├── user.types.ts
  ├── dto.types.ts
  └── index.ts
```

## Verificaciones automatizadas

### Reglas de ESLint para la arquitectura

```javascript
// eslint.config.mjs
import { defineConfig } from 'eslint/config';

export default defineConfig({
  "rules": {
    "no-restricted-imports": [
      "error",
      {
        "patterns": [
          {
            "group": ["../**/features/*"],
            "message": "Features should not import from other features"
          },
          {
            "group": ["**/components/**/services/*"],
            "message": "Components should not import services directly"
          }
        ]
      }
    ]
  }
});
```

### Script personalizado

```typescript
// scripts/check-architecture.ts
import { glob } from 'glob';
import { readFile } from 'fs/promises';

const checkImports = async () => {
  const files = await glob('src/**/*.{ts,tsx}');
  const violations = [];

  for (const file of files) {
    const content = await readFile(file, 'utf-8');

    // Buscar infracciones
    if (file.includes('/components/') && content.includes('fetch(')) {
      violations.push({
        file,
        rule: 'No direct API calls in components',
        line: content.split('\n').findIndex(l => l.includes('fetch('))
      });
    }
  }

  return violations;
};
```

## Mejores prácticas

1. **Aislamiento de funcionalidades**: cada funcionalidad es autónoma
2. **Límites claros**: capas de presentación, lógica y datos
3. **Inyección de dependencias**: servicios mediante hooks/context
4. **Seguridad de tipos**: TypeScript en todas partes
5. **Nomenclatura coherente**: seguir las convenciones
6. **Responsabilidad única**: un componente, una tarea
7. **Composición antes que herencia**: usar composición
8. **Documentación**: documentar las decisiones de arquitectura

## Infracciones comunes

### Infracción 1: componentes Dios

**Problema**: el componente hace demasiado
**Solución**: dividirlo en componentes más pequeños

### Infracción 2: dependencias circulares

**Problema**: A importa B y B importa A
**Solución**: extraer el código común o replantear la estructura

### Infracción 3: prop drilling

**Problema**: pasar props a través de muchos niveles
**Solución**: usar Context o un gestor de estado

### Infracción 4: responsabilidades mezcladas

**Problema**: UI y lógica de negocio mezcladas
**Solución**: separar en presentador y contenedor

## Herramientas

- ESLint con reglas personalizadas
- Dependency cruiser
- Madge (grafo de dependencias)
- SonarQube
- Scripts personalizados

## Recursos

- [Buenas prácticas de arquitectura React](https://react.dev/learn/thinking-in-react)
- [Feature-Sliced Design](https://feature-sliced.design/)
- [Clean Architecture](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
