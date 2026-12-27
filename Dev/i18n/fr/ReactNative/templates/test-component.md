# Template : test de composant

## Structure du test

```typescript
// components/{{CATEGORY}}/{{COMPONENT_NAME}}/{{COMPONENT_NAME}}.test.tsx
import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { {{COMPONENT_NAME}} } from './{{COMPONENT_NAME}}';
import type { {{COMPONENT_NAME}}Props } from './{{COMPONENT_NAME}}.types';

// Mocker les dépendances si nécessaire
jest.mock('@/services/api', () => ({
  api: {
    getData: jest.fn(),
  },
}));

describe('{{COMPONENT_NAME}}', () => {
  // Props par défaut
  const defaultProps: {{COMPONENT_NAME}}Props = {
    prop1: 'test value',
    onAction: jest.fn(),
  };

  // Fonction d'aide pour rendre le composant
  const renderComponent = (props: Partial<{{COMPONENT_NAME}}Props> = {}) => {
    return render(<{{COMPONENT_NAME}} {...defaultProps} {...props} />);
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('renders correctly', async () => {
      const { getByText } = await renderComponent();
      expect(getByText('test value')).toBeTruthy();
    });

    it('renders with custom props', async () => {
      const { getByText } = await renderComponent({ prop1: 'custom value' });
      expect(getByText('custom value')).toBeTruthy();
    });

    it('renders children', async () => {
      const { getByText } = await render(
        <{{COMPONENT_NAME}} {...defaultProps}>
          <Text>Child content</Text>
        </{{COMPONENT_NAME}}>
      );
      expect(getByText('Child content')).toBeTruthy();
    });
  });

  describe('Interactions', () => {
    it('calls onAction when pressed', async () => {
      const onAction = jest.fn();
      const { getByText } = await renderComponent({ onAction });

      await fireEvent.press(getByText('test value'));

      expect(onAction).toHaveBeenCalledTimes(1);
    });

    it('does not call onAction when disabled', async () => {
      const onAction = jest.fn();
      const { getByText } = await renderComponent({ onAction, disabled: true });

      await fireEvent.press(getByText('test value'));

      expect(onAction).not.toHaveBeenCalled();
    });
  });

  describe('States', () => {
    it('shows loading state', async () => {
      const { getByTestId } = await renderComponent({ isLoading: true });
      expect(getByTestId('loading-spinner')).toBeTruthy();
    });

    it('shows error state', async () => {
      const error = new Error('Test error');
      const { getByText } = await renderComponent({ error });
      expect(getByText('Test error')).toBeTruthy();
    });

    it('shows empty state', async () => {
      const { getByText } = await renderComponent({ data: [] });
      expect(getByText('No data available')).toBeTruthy();
    });
  });

  describe('Async Behavior', () => {
    it('loads data asynchronously', async () => {
      const { getByText, queryByTestId } = await renderComponent();

      // En chargement au départ
      expect(queryByTestId('loading-spinner')).toBeTruthy();

      // Attendre le chargement des données
      await waitFor(() => {
        expect(getByText('Loaded data')).toBeTruthy();
      });

      // L'indicateur de chargement doit avoir disparu
      expect(queryByTestId('loading-spinner')).toBeNull();
    });

    it('handles async errors', async () => {
      // Mocker l'API pour lever une erreur
      const { getByText } = await renderComponent();

      await waitFor(() => {
        expect(getByText('Error occurred')).toBeTruthy();
      });
    });
  });

  describe('Accessibility', () => {
    it('has correct accessibility labels', async () => {
      const { getByLabelText } = await renderComponent();
      expect(getByLabelText('{{COMPONENT_NAME}}')).toBeTruthy();
    });

    it('is accessible', async () => {
      const { getByRole } = await renderComponent();
      expect(getByRole('button')).toBeTruthy();
    });
  });

  describe('Styling', () => {
    it('applies custom style', async () => {
      const customStyle = { backgroundColor: 'red' };
      const { getByTestId } = await renderComponent({ style: customStyle });

      const component = getByTestId('{{COMPONENT_NAME}}');
      expect(component.props.style).toContainEqual(customStyle);
    });
  });

  describe('Edge Cases', () => {
    it('handles null data', async () => {
      const { getByText } = await renderComponent({ data: null });
      expect(getByText('No data')).toBeTruthy();
    });

    it('handles undefined props', async () => {
      const { getByText } = await renderComponent({ prop1: undefined });
      expect(getByText('Default value')).toBeTruthy();
    });

    it('handles very long strings', async () => {
      const longString = 'a'.repeat(1000);
      const { getByText } = await renderComponent({ prop1: longString });
      expect(getByText(longString)).toBeTruthy();
    });
  });
});
```

## Test de snapshot

```typescript
// components/{{CATEGORY}}/{{COMPONENT_NAME}}/{{COMPONENT_NAME}}.snapshot.test.tsx
import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { {{COMPONENT_NAME}} } from './{{COMPONENT_NAME}}';

describe('{{COMPONENT_NAME}} Snapshots', () => {
  it('matches snapshot', async () => {
    await render(
      <{{COMPONENT_NAME}} prop1="test" onAction={() => {}} />
    );
    expect(screen.toJSON()).toMatchSnapshot();
  });

  it('matches snapshot with children', async () => {
    await render(
      <{{COMPONENT_NAME}} prop1="test" onAction={() => {}}>
        <Text>Child</Text>
      </{{COMPONENT_NAME}}>
    );
    expect(screen.toJSON()).toMatchSnapshot();
  });
});
```

## Test d'intégration

```typescript
// __tests__/integration/{{COMPONENT_NAME}}.integration.test.tsx
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { {{COMPONENT_NAME}} } from '@/components/{{CATEGORY}}/{{COMPONENT_NAME}}';

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe('{{COMPONENT_NAME}} Integration', () => {
  it('integrates with API', async () => {
    const { getByText } = await render(
      <{{COMPONENT_NAME}} prop1="test" onAction={() => {}} />,
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(getByText('Data loaded')).toBeTruthy();
    });
  });
});
```
