---
description: Generar una story de Storybook
---

# Generar una story de Storybook

Generar una story de Storybook para un componente React existente.

## Qué hace este comando

1. **Generación de la story**
   - Crear el archivo de story del componente
   - Generar todas las variantes del componente
   - Añadir controles interactivos (args)
   - Configurar los parámetros de la story
   - Añadir documentación

2. **Plantillas utilizadas**
   - Formato CSF 3.0 (Component Story Format)
   - Tipos TypeScript
   - Args y argTypes
   - Variantes de stories

3. **Archivo generado**
   ```
   src/components/ComponentName/
   └── ComponentName.stories.tsx
   ```

## Cómo usar

```bash
# Generar la story de un componente existente
npm run generate:story ComponentName

# Con una ruta personalizada
npm run generate:story features/users/components/UserCard
```

## Modo Plan

> **El modo plan es obligatorio.** Antes de ejecutar, Claude activa el modo plan para analizar el código afectado, proponer un plan de implementación y esperar tu validación antes de hacer cambios.

## Plantillas de stories

### 1. Story básica

```typescript
// Button.stories.tsx
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';

const meta: Meta<typeof Button> = {
  title: 'Components/Button',
  component: Button,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'danger'],
      description: 'Button variant style',
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Button size',
    },
    disabled: {
      control: 'boolean',
      description: 'Disable the button',
    },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

// Story por defecto
export const Default: Story = {
  args: {
    children: 'Button',
    variant: 'primary',
    size: 'md',
  },
};

// Todas las variantes
export const Primary: Story = {
  args: {
    children: 'Primary Button',
    variant: 'primary',
  },
};

export const Secondary: Story = {
  args: {
    children: 'Secondary Button',
    variant: 'secondary',
  },
};

export const Danger: Story = {
  args: {
    children: 'Danger Button',
    variant: 'danger',
  },
};

// Variantes de tamaño
export const Small: Story = {
  args: {
    children: 'Small Button',
    size: 'sm',
  },
};

export const Large: Story = {
  args: {
    children: 'Large Button',
    size: 'lg',
  },
};

// Variantes de estado
export const Disabled: Story = {
  args: {
    children: 'Disabled Button',
    disabled: true,
  },
};

export const Loading: Story = {
  args: {
    children: 'Loading Button',
    isLoading: true,
  },
};
```

### 2. Story de un componente de formulario

```typescript
// Input.stories.tsx
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Input } from './Input';

const meta: Meta<typeof Input> = {
  title: 'Forms/Input',
  component: Input,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
  argTypes: {
    type: {
      control: 'select',
      options: ['text', 'email', 'password', 'number'],
    },
    error: {
      control: 'text',
    },
  },
};

export default meta;
type Story = StoryObj<typeof Input>;

export const Default: Story = {
  args: {
    label: 'Email',
    placeholder: 'Enter your email',
  },
};

export const WithError: Story = {
  args: {
    label: 'Email',
    value: 'invalid-email',
    error: 'Invalid email format',
  },
};

export const Password: Story = {
  args: {
    label: 'Password',
    type: 'password',
    placeholder: 'Enter password',
  },
};

export const Disabled: Story = {
  args: {
    label: 'Email',
    disabled: true,
    value: 'disabled@example.com',
  },
};
```

### 3. Componente complejo con acciones

```typescript
// UserCard.stories.tsx
import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from 'storybook/actions';
import { UserCard } from './UserCard';

const meta: Meta<typeof UserCard> = {
  title: 'Features/UserCard',
  component: UserCard,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '400px' }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof UserCard>;

const mockUser = {
  id: '1',
  name: 'John Doe',
  email: 'john@example.com',
  avatar: 'https://i.pravatar.cc/150?img=1',
  role: 'admin' as const,
};

export const Default: Story = {
  args: {
    user: mockUser,
    onEdit: action('onEdit'),
    onDelete: action('onDelete'),
  },
};

export const WithoutAvatar: Story = {
  args: {
    user: { ...mockUser, avatar: undefined },
    onEdit: action('onEdit'),
    onDelete: action('onDelete'),
  },
};

export const Loading: Story = {
  args: {
    isLoading: true,
  },
};
```

### 4. Story con varias composiciones

```typescript
// Card.stories.tsx
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card } from './Card';

const meta: Meta<typeof Card> = {
  title: 'Components/Card',
  component: Card,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof Card>;

export const Default: Story = {
  args: {
    children: 'Card content',
  },
};

export const WithHeader: Story = {
  render: () => (
    <Card>
      <Card.Header>Card Title</Card.Header>
      <Card.Body>Card content goes here</Card.Body>
    </Card>
  ),
};

export const Complete: Story = {
  render: () => (
    <Card>
      <Card.Header>
        <h3>User Profile</h3>
      </Card.Header>
      <Card.Body>
        <p>Name: John Doe</p>
        <p>Email: john@example.com</p>
      </Card.Body>
      <Card.Footer>
        <button>Edit</button>
        <button>Delete</button>
      </Card.Footer>
    </Card>
  ),
};
```

### 5. Story con MSW (mock de API)

```typescript
// UserList.stories.tsx
import type { Meta, StoryObj } from '@storybook/react-vite';
import { http, HttpResponse } from 'msw';
import { UserList } from './UserList';

const meta: Meta<typeof UserList> = {
  title: 'Features/UserList',
  component: UserList,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof UserList>;

export const Default: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('/api/users', () => {
          return HttpResponse.json([
            { id: '1', name: 'John Doe', email: 'john@example.com' },
            { id: '2', name: 'Jane Smith', email: 'jane@example.com' },
          ]);
        }),
      ],
    },
  },
};

export const Empty: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('/api/users', () => {
          return HttpResponse.json([]);
        }),
      ],
    },
  },
};

export const Error: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('/api/users', () => {
          return new HttpResponse(null, { status: 500 });
        }),
      ],
    },
  },
};
```

## Configuración de stories

### Parámetros globales

```typescript
// .storybook/preview.ts
import type { Preview } from '@storybook/react-vite';
import '../src/index.css';

const preview: Preview = {
  parameters: {
    actions: { argTypesRegex: '^on[A-Z].*' },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
    backgrounds: {
      options: {
        light: { name: 'light', value: '#ffffff' },
        dark: { name: 'dark', value: '#1a1a1a' }
      }
    },
  },
  initialGlobals: { backgrounds: { value: 'light' } }
};

export default preview;
```

### Decoradores

```tsx
import type { Decorator } from '@storybook/react-vite';

// Decorador global
export const decorators: Decorator[] = [
  (Story) => (
    <div style={{ padding: '3rem' }}>
      <Story />
    </div>
  ),
];

// Decorador específico de la story
export const WithPadding: Story = {
  decorators: [
    (Story) => (
      <div style={{ padding: '2rem', backgroundColor: '#f0f0f0' }}>
        <Story />
      </div>
    ),
  ],
  args: {
    children: 'Padded content',
  },
};
```

## Controles interactivos

### Configuración de ArgTypes

```typescript
const meta: Meta<typeof Component> = {
  argTypes: {
    // Select
    variant: {
      control: 'select',
      options: ['primary', 'secondary'],
      description: 'Component variant',
      table: {
        defaultValue: { summary: 'primary' },
      },
    },

    // Radio
    size: {
      control: 'radio',
      options: ['sm', 'md', 'lg'],
    },

    // Boolean
    disabled: {
      control: 'boolean',
    },

    // Number
    count: {
      control: { type: 'number', min: 0, max: 100, step: 1 },
    },

    // Range
    opacity: {
      control: { type: 'range', min: 0, max: 1, step: 0.1 },
    },

    // Color
    color: {
      control: 'color',
    },

    // Date
    date: {
      control: 'date',
    },

    // Text
    label: {
      control: 'text',
    },

    // Object
    user: {
      control: 'object',
    },

    // Función (control desactivado)
    onClick: {
      action: 'clicked',
      table: {
        category: 'Events',
      },
    },
  },
};
```

## Documentación

### Documentación MDX

````mdx
<!-- Button.mdx -->
import { Canvas, Meta, Story } from '@storybook/addon-docs/blocks';
import * as ButtonStories from './Button.stories';

<Meta of={ButtonStories} />

# Button

Button component with multiple variants and sizes.

## Uso

```tsx
import { Button } from '@/components/Button';

<Button variant="primary" onClick={handleClick}>
  Click me
</Button>
```

## Variants

<Canvas of={ButtonStories.Primary} />
<Canvas of={ButtonStories.Secondary} />
<Canvas of={ButtonStories.Danger} />

## Sizes

<Canvas of={ButtonStories.Small} />
<Canvas of={ButtonStories.Large} />
````

## Mejores prácticas

1. **Nombres de stories**: nombres descriptivos (Default, Primary, WithError)
2. **Args**: proporcionar valores por defecto sensatos
3. **ArgTypes**: documentar todas las props
4. **Actions**: usarlas para los manejadores de eventos
5. **Decoradores**: añadir contexto cuando haga falta
6. **MSW**: simular las llamadas API
7. **Accesibilidad**: probar con el addon a11y
8. **Documentación**: añadir MDX para componentes complejos
9. **Variantes**: cubrir todos los estados visuales
10. **Casos límite**: incluir estados de error, carga y vacío

## Pruebas con Storybook

### Pruebas de interacción

```typescript
// Button.stories.tsx
import { expect, userEvent, within } from 'storybook/test';

export const ClickTest: Story = {
  args: {
    children: 'Click me',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button');

    await userEvent.click(button);
    await expect(button).toHaveAttribute('aria-pressed', 'true');
  },
};
```

### Pruebas visuales

```typescript
// Configurar Chromatic
export const parameters = {
  chromatic: {
    viewports: [320, 768, 1200],
    delay: 300,
  },
};
```

## Script generador

```typescript
// scripts/generate-story.ts
import fs from 'fs/promises';
import path from 'path';

async function generateStory(componentName: string, componentPath: string) {
  const storyPath = path.join(componentPath, `${componentName}.stories.tsx`);

  await fs.writeFile(storyPath, getStoryTemplate(componentName));

  console.log(`✅ Story created: ${storyPath}`);
}

// Ejecutar
const [,, name, pathArg] = process.argv;
generateStory(name, pathArg || `src/components/${name}`);
```

## Addons de Storybook

Addons esenciales que instalar:

```bash
npm install -D @storybook/addon-docs
npm install -D @storybook/addon-a11y
npm install -D msw-storybook-addon
```

> `msw-storybook-addon` 3.x requiere `msw` ^2 (dependencia peer, diciembre de 2026): con este addon, mantén el proyecto en MSW 2.

## Recursos

- [Documentación de Storybook](https://storybook.js.org/docs/react/get-started/introduction)
- [CSF 3.0](https://storybook.js.org/docs/react/api/csf)
- [Pruebas de interacción](https://storybook.js.org/docs/react/writing-tests/interaction-testing)
- [Addon MSW](https://storybook.js.org/addons/msw-storybook-addon)
