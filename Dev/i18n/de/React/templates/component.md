# Template: Funktionale React-Komponente

## Grundstruktur

```typescript
// ComponentName.tsx
import { FC } from 'react';
import { cn } from '@/utils/classnames';

/**
 * Beschreibung und Zweck der Komponente.
 *
 * @component
 * @example
 * ```tsx
 * <ComponentName
 *   prop1="value"
 *   prop2={42}
 *   onAction={handleAction}
 * />
 * ```
 */

interface ComponentNameProps {
  /**
   * Beschreibung der Prop
   */
  prop1: string;

  /**
   * Beschreibung der Prop
   * @default 0
   */
  prop2?: number;

  /**
   * Callback bei Ausführung der Aktion
   */
  onAction?: () => void;

  /**
   * Zusätzliche CSS-Klassen
   */
  className?: string;
}

export const ComponentName: FC<ComponentNameProps> = ({
  prop1,
  prop2 = 0,
  onAction,
  className
}) => {
  // Lokaler State bei Bedarf
  // const [state, setState] = useState();

  // Custom Hooks bei Bedarf
  // const { data } = useCustomHook();

  // Handlers
  const handleClick = () => {
    onAction?.();
  };

  return (
    <div className={cn('base-classes', className)}>
      <h2>{prop1}</h2>
      <button onClick={handleClick}>Action</button>
    </div>
  );
};

// Typ zur Wiederverwendung exportieren
export type { ComponentNameProps };
```

## Mit Varianten (class-variance-authority)

```typescript
import { FC } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/classnames';

const componentVariants = cva('base-classes', {
  variants: {
    variant: {
      default: 'variant-default-classes',
      primary: 'variant-primary-classes',
      secondary: 'variant-secondary-classes'
    },
    size: {
      sm: 'size-sm-classes',
      md: 'size-md-classes',
      lg: 'size-lg-classes'
    }
  },
  defaultVariants: {
    variant: 'default',
    size: 'md'
  }
});

interface ComponentNameProps
  extends VariantProps<typeof componentVariants> {
  children: React.ReactNode;
  className?: string;
}

export const ComponentName: FC<ComponentNameProps> = ({
  variant,
  size,
  children,
  className
}) => {
  return (
    <div className={componentVariants({ variant, size, className })}>
      {children}
    </div>
  );
};
```

## Mit `ref` als Prop (React 19)

```typescript
import { ButtonHTMLAttributes, Ref } from 'react';
import { cn } from '@/utils/classnames';

interface ComponentNameProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  ref?: Ref<HTMLButtonElement>;
}

export const ComponentName = ({
  variant = 'primary',
  className,
  children,
  ref,
  ...props
}: ComponentNameProps) => {
  return (
    <button
      ref={ref}
      className={cn('base-classes', `variant-${variant}`, className)}
      {...props}
    >
      {children}
    </button>
  );
};
```

## Container/Presenter-Muster

```typescript
// ComponentNameContainer.tsx (Smart Component)
import { FC } from 'react';
import { useCustomLogic } from './hooks/useCustomLogic';
import { ComponentNamePresenter } from './ComponentNamePresenter';

export const ComponentNameContainer: FC = () => {
  const {
    data,
    isLoading,
    error,
    handleAction
  } = useCustomLogic();

  if (isLoading) return <Spinner />;
  if (error) return <Error message={error.message} />;

  return (
    <ComponentNamePresenter
      data={data}
      onAction={handleAction}
    />
  );
};

// ComponentNamePresenter.tsx (Präsentationskomponente)
import { FC } from 'react';
import type { Data } from './types';

interface ComponentNamePresenterProps {
  data: Data;
  onAction: () => void;
}

export const ComponentNamePresenter: FC<ComponentNamePresenterProps> = ({
  data,
  onAction
}) => {
  return (
    <div>
      <h2>{data.title}</h2>
      <button onClick={onAction}>Action</button>
    </div>
  );
};
```

## Zugehörige Tests

```typescript
// ComponentName.test.tsx
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { ComponentName } from './ComponentName';

describe('ComponentName', () => {
  it('should render correctly', () => {
    render(<ComponentName prop1="test" />);

    expect(screen.getByText('test')).toBeInTheDocument();
  });

  it('should call onAction when button clicked', async () => {
    const handleAction = vi.fn();
    const user = userEvent.setup();

    render(<ComponentName prop1="test" onAction={handleAction} />);

    await user.click(screen.getByRole('button'));

    expect(handleAction).toHaveBeenCalledTimes(1);
  });
});
```

## Storybook

```typescript
// ComponentName.stories.tsx
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ComponentName } from './ComponentName';

const meta = {
  title: 'Components/ComponentName',
  component: ComponentName,
  parameters: {
    layout: 'centered'
  },
  tags: ['autodocs']
} satisfies Meta<typeof ComponentName>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    prop1: 'Default value',
    prop2: 42
  }
};

export const WithAction: Story = {
  args: {
    prop1: 'With action',
    onAction: () => alert('Action clicked')
  }
};
```

## Index-Datei

```typescript
// index.ts
export { ComponentName } from './ComponentName';
export type { ComponentNameProps } from './ComponentName';
```

## Vollständige Organisation

```
ComponentName/
├── ComponentName.tsx          # Hauptkomponente
├── ComponentName.test.tsx     # Tests
├── ComponentName.stories.tsx  # Storybook
├── hooks/                     # Lokale Hooks (bei Bedarf)
│   └── useCustomLogic.ts
├── components/                # Unterkomponenten (bei Bedarf)
│   └── SubComponent.tsx
└── index.ts                   # Exports
```
