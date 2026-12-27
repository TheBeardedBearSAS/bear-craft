---
description: Générer un composant React
---

# Générer un composant React

Générer un nouveau composant React avec TypeScript, tests et base de styles.

## Ce que fait cette commande

1. **Génération du composant**
   - Créer le fichier du composant
   - Générer les interfaces TypeScript
   - Créer le fichier de test
   - Créer le fichier de style (CSS Module ou styled-components)
   - Créer la story Storybook (facultatif)
   - Créer le barrel export index.ts

2. **Gabarits utilisés**
   - Composant fonctionnel avec TypeScript
   - Interface des props
   - Structure de tests de base
   - Base de styles

3. **Fichiers générés**
   ```
   src/components/ComponentName/
   ├── ComponentName.tsx
   ├── ComponentName.test.tsx
   ├── ComponentName.module.css
   ├── ComponentName.stories.tsx (optional)
   └── index.ts
   ```

## Comment utiliser

```bash
# Générer un composant
npm run generate:component ComponentName

# Avec un chemin personnalisé
npm run generate:component features/users/components/UserCard

# Avec des options
npm run generate:component ComponentName --story --styled
```

## Mode Plan

> **Le mode plan est obligatoire.** Avant d'exécuter, Claude active le mode plan pour analyser le code impacté, proposer un plan d'implémentation et attendre votre validation avant toute modification.

## Gabarits de composants

### 1. Composant de base

```typescript
// ComponentName.tsx
import { FC } from 'react';
import styles from './ComponentName.module.css';

export interface ComponentNameProps {
  /**
   * Description de la prop
   */
  children?: React.ReactNode;
  className?: string;
}

/**
 * Description du composant ComponentName
 *
 * @component
 * @example
 * <ComponentName>Content</ComponentName>
 */
export const ComponentName: FC<ComponentNameProps> = ({
  children,
  className
}) => {
  return (
    <div className={`${styles.container} ${className || ''}`}>
      {children}
    </div>
  );
};
```

### 2. Avec état

```typescript
// ComponentName.tsx
import { FC, useState } from 'react';
import styles from './ComponentName.module.css';

export interface ComponentNameProps {
  initialValue?: string;
  onChange?: (value: string) => void;
}

export const ComponentName: FC<ComponentNameProps> = ({
  initialValue = '',
  onChange
}) => {
  const [value, setValue] = useState(initialValue);

  const handleChange = (newValue: string) => {
    setValue(newValue);
    onChange?.(newValue);
  };

  return (
    <div className={styles.container}>
      <input
        value={value}
        onChange={(e) => handleChange(e.target.value)}
      />
    </div>
  );
};
```

### 3. Compound component

```typescript
// Card.tsx
import { FC, ReactNode } from 'react';
import styles from './Card.module.css';

interface CardProps {
  children: ReactNode;
  className?: string;
}

interface CardHeaderProps {
  children: ReactNode;
  className?: string;
}

interface CardBodyProps {
  children: ReactNode;
  className?: string;
}

interface CardFooterProps {
  children: ReactNode;
  className?: string;
}

export const Card: FC<CardProps> & {
  Header: FC<CardHeaderProps>;
  Body: FC<CardBodyProps>;
  Footer: FC<CardFooterProps>;
} = ({ children, className }) => {
  return (
    <div className={`${styles.card} ${className || ''}`}>
      {children}
    </div>
  );
};

Card.Header = ({ children, className }) => {
  return (
    <div className={`${styles.header} ${className || ''}`}>
      {children}
    </div>
  );
};

Card.Body = ({ children, className }) => {
  return (
    <div className={`${styles.body} ${className || ''}`}>
      {children}
    </div>
  );
};

Card.Footer = ({ children, className }) => {
  return (
    <div className={`${styles.footer} ${className || ''}`}>
      {children}
    </div>
  );
};

// Utilisation
<Card>
  <Card.Header>Title</Card.Header>
  <Card.Body>Content</Card.Body>
  <Card.Footer>Actions</Card.Footer>
</Card>
```

## Gabarit de test

```typescript
// ComponentName.test.tsx
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { ComponentName } from './ComponentName';

describe('ComponentName', () => {
  it('should render children', () => {
    render(<ComponentName>Test Content</ComponentName>);

    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('should apply custom className', () => {
    const { container } = render(
      <ComponentName className="custom">Content</ComponentName>
    );

    expect(container.firstChild).toHaveClass('custom');
  });

  it('should handle interactions', async () => {
    const handleClick = vi.fn();
    const user = userEvent.setup();

    render(<ComponentName onClick={handleClick}>Click me</ComponentName>);

    await user.click(screen.getByText('Click me'));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
```

## Gabarits de styles

### CSS Modules

```css
/* ComponentName.module.css */
.container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1rem;
}

.header {
  font-size: 1.5rem;
  font-weight: bold;
}

.body {
  flex: 1;
}

.footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}
```

### Tailwind CSS

```typescript
// ComponentName.tsx
import { FC } from 'react';
import { cn } from '@/utils/cn';

export interface ComponentNameProps {
  children?: React.ReactNode;
  variant?: 'default' | 'primary' | 'secondary';
  className?: string;
}

export const ComponentName: FC<ComponentNameProps> = ({
  children,
  variant = 'default',
  className
}) => {
  return (
    <div
      className={cn(
        'flex flex-col gap-4 p-4 rounded-lg',
        {
          'bg-white': variant === 'default',
          'bg-blue-500 text-white': variant === 'primary',
          'bg-gray-200': variant === 'secondary'
        },
        className
      )}
    >
      {children}
    </div>
  );
};
```

## Gabarit Storybook

```typescript
// ComponentName.stories.tsx
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ComponentName } from './ComponentName';

const meta: Meta<typeof ComponentName> = {
  title: 'Components/ComponentName',
  component: ComponentName,
  parameters: {
    layout: 'centered'
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'primary', 'secondary']
    }
  }
};

export default meta;
type Story = StoryObj<typeof ComponentName>;

export const Default: Story = {
  args: {
    children: 'Component Content'
  }
};

export const Primary: Story = {
  args: {
    variant: 'primary',
    children: 'Primary Component'
  }
};

export const Secondary: Story = {
  args: {
    variant: 'secondary',
    children: 'Secondary Component'
  }
};
```

## Barrel export (index)

```typescript
// index.ts
export { ComponentName } from './ComponentName';
export type { ComponentNameProps } from './ComponentName';
```

## Script générateur

```typescript
// scripts/generate-component.ts
import fs from 'fs/promises';
import path from 'path';

interface GenerateComponentOptions {
  name: string;
  path?: string;
  withStory?: boolean;
  withStyled?: boolean;
}

async function generateComponent(options: GenerateComponentOptions) {
  const { name, path: componentPath = 'src/components' } = options;
  const dir = path.join(componentPath, name);

  // Créer le dossier
  await fs.mkdir(dir, { recursive: true });

  // Générer le fichier du composant
  await fs.writeFile(
    path.join(dir, `${name}.tsx`),
    getComponentTemplate(name)
  );

  // Générer le fichier de test
  await fs.writeFile(
    path.join(dir, `${name}.test.tsx`),
    getTestTemplate(name)
  );

  // Générer le fichier de style
  await fs.writeFile(
    path.join(dir, `${name}.module.css`),
    getStyleTemplate()
  );

  // Générer le fichier index
  await fs.writeFile(
    path.join(dir, 'index.ts'),
    getIndexTemplate(name)
  );

  // Générer la story si demandé
  if (options.withStory) {
    await fs.writeFile(
      path.join(dir, `${name}.stories.tsx`),
      getStoryTemplate(name)
    );
  }

  console.log(`✅ Component ${name} created at ${dir}`);
}

// Exécution
const [,, name, ...args] = process.argv;
const options = {
  name,
  withStory: args.includes('--story'),
  withStyled: args.includes('--styled')
};

generateComponent(options);
```

## Exemples d'utilisation

### Composant simple

```bash
npm run generate:component Button
```

Génère :
```
src/components/Button/
├── Button.tsx
├── Button.test.tsx
├── Button.module.css
└── index.ts
```

### Composant de feature avec story

```bash
npm run generate:component features/users/components/UserCard --story
```

Génère :
```
src/features/users/components/UserCard/
├── UserCard.tsx
├── UserCard.test.tsx
├── UserCard.module.css
├── UserCard.stories.tsx
└── index.ts
```

## Bonnes pratiques

1. **PascalCase** pour les noms de composants
2. **Colocation** des fichiers liés
3. Interfaces **TypeScript** pour les props
4. Commentaires **JSDoc** pour la documentation
5. **Exports par défaut** à éviter (préférer les exports nommés)
6. **Interface des props** exportée séparément
7. **Fichier de test** à côté du composant
8. **Barrel exports** pour des imports propres

## Patterns de composants

### Composant de présentation

```typescript
// UI pure, sans logique
export const UserCard: FC<UserCardProps> = ({ user }) => {
  return (
    <div>
      <h3>{user.name}</h3>
      <p>{user.email}</p>
    </div>
  );
};
```

### Composant conteneur

```typescript
// Logique et récupération des données
export const UserCardContainer: FC<{ userId: string }> = ({ userId }) => {
  const { data: user, isLoading } = useUser(userId);

  if (isLoading) return <Spinner />;
  if (!user) return <NotFound />;

  return <UserCard user={user} />;
};
```

### Higher-Order Component (HOC)

```typescript
// Patron d'enveloppe
export const withAuth = <P extends object>(
  Component: ComponentType<P>
) => {
  return (props: P) => {
    const { isAuthenticated } = useAuth();

    if (!isAuthenticated) {
      return <Navigate to="/login" />;
    }

    return <Component {...props} />;
  };
};
```

## Outils

- Plop.js pour des générateurs avancés
- Yeoman pour le scaffolding
- Scripts Node.js sur mesure
- Snippets VS Code

## Ressources

- [Patterns de composants React](https://react.dev/learn/your-first-component)
- [TypeScript avec React](https://react-typescript-cheatsheet.netlify.app/)
- [Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
