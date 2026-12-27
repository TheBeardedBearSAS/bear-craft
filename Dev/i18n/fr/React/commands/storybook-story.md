---
description: Générer une story Storybook
---

# Générer une story Storybook

Générer une story Storybook pour un composant React existant.

## Ce que fait cette commande

1. **Génération de la story**
   - Créer le fichier de story du composant
   - Générer toutes les variantes du composant
   - Ajouter des contrôles interactifs (args)
   - Configurer les paramètres de la story
   - Ajouter la documentation

2. **Gabarits utilisés**
   - Format CSF 3.0 (Component Story Format)
   - Types TypeScript
   - Args et argTypes
   - Variantes de stories

3. **Fichier généré**
   ```
   src/components/ComponentName/
   └── ComponentName.stories.tsx
   ```

## Comment utiliser

```bash
# Générer la story d'un composant existant
npm run generate:story ComponentName

# Avec un chemin personnalisé
npm run generate:story features/users/components/UserCard
```

## Mode Plan

> **Le mode plan est obligatoire.** Avant d'exécuter, Claude active le mode plan pour analyser le code impacté, proposer un plan d'implémentation et attendre votre validation avant toute modification.

## Gabarits de stories

### 1. Story de base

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

// Story par défaut
export const Default: Story = {
  args: {
    children: 'Button',
    variant: 'primary',
    size: 'md',
  },
};

// Toutes les variantes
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

// Variantes de taille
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

// Variantes d'état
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

### 2. Story d'un composant de formulaire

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

### 3. Composant complexe avec actions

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

### 4. Story à compositions multiples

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

### 5. Story avec MSW (mock d'API)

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

## Configuration des stories

### Paramètres globaux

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

### Décorateurs

```tsx
import type { Decorator } from '@storybook/react-vite';

// Décorateur global
export const decorators: Decorator[] = [
  (Story) => (
    <div style={{ padding: '3rem' }}>
      <Story />
    </div>
  ),
];

// Décorateur propre à la story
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

## Contrôles interactifs

### Configuration des ArgTypes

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

    // Fonction (contrôle désactivé)
    onClick: {
      action: 'clicked',
      table: {
        category: 'Events',
      },
    },
  },
};
```

## Documentation

### Documentation MDX

````mdx
<!-- Button.mdx -->
import { Canvas, Meta, Story } from '@storybook/addon-docs/blocks';
import * as ButtonStories from './Button.stories';

<Meta of={ButtonStories} />

# Button

Button component with multiple variants and sizes.

## Utilisation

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

## Bonnes pratiques

1. **Nommage des stories** : des noms descriptifs (Default, Primary, WithError)
2. **Args** : fournir des valeurs par défaut sensées
3. **ArgTypes** : documenter toutes les props
4. **Actions** : à utiliser pour les gestionnaires d'événements
5. **Décorateurs** : ajouter du contexte si nécessaire
6. **MSW** : simuler les appels API
7. **Accessibilité** : tester avec l'addon a11y
8. **Documentation** : ajouter du MDX pour les composants complexes
9. **Variantes** : couvrir tous les états visuels
10. **Cas limites** : inclure les états d'erreur, de chargement et vide

## Tester avec Storybook

### Tests d'interaction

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

### Tests visuels

```typescript
// Configurer Chromatic
export const parameters = {
  chromatic: {
    viewports: [320, 768, 1200],
    delay: 300,
  },
};
```

## Script générateur

```typescript
// scripts/generate-story.ts
import fs from 'fs/promises';
import path from 'path';

async function generateStory(componentName: string, componentPath: string) {
  const storyPath = path.join(componentPath, `${componentName}.stories.tsx`);

  await fs.writeFile(storyPath, getStoryTemplate(componentName));

  console.log(`✅ Story created: ${storyPath}`);
}

// Exécution
const [,, name, pathArg] = process.argv;
generateStory(name, pathArg || `src/components/${name}`);
```

## Addons Storybook

Addons essentiels à installer :

```bash
npm install -D @storybook/addon-docs
npm install -D @storybook/addon-a11y
npm install -D msw-storybook-addon
```

> `msw-storybook-addon` 3.x exige `msw` ^2 (dépendance peer, décembre 2026) : avec cet addon, gardez le projet sur MSW 2.

## Ressources

- [Documentation Storybook](https://storybook.js.org/docs/react/get-started/introduction)
- [CSF 3.0](https://storybook.js.org/docs/react/api/csf)
- [Tests d'interaction](https://storybook.js.org/docs/react/writing-tests/interaction-testing)
- [Addon MSW](https://storybook.js.org/addons/msw-storybook-addon)
