# Template: Screen-Komponente

## Name des Screens

`{{SCREEN_NAME}}Screen.tsx`

## Structure

```typescript
// app/{{ROUTE_PATH}}.tsx (oder screens/{{SCREEN_NAME}}Screen.tsx ohne Expo Router)
import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams } from 'expo-router';

// Komponenten importieren
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { ErrorMessage } from '@/components/shared/ErrorMessage';

// Hooks importieren
import { use{{FEATURE_NAME}} } from '@/hooks/use{{FEATURE_NAME}}';

// Typen importieren
import type { {{TYPE_NAME}} } from '@/types/{{TYPE_NAME}}.types';

// Styles importieren
import { styles } from './{{SCREEN_NAME}}Screen.styles';

/**
 * Screen {{SCREEN_NAME}}
 *
 * Beschreibung: {{DESCRIPTION}}
 *
 * @screen
 */
export default function {{SCREEN_NAME}}Screen() {
  // 1. Parameter (bei dynamischer Route)
  const params = useLocalSearchParams<{ id: string }>();

  // 2. State
  const [state, setState] = React.useState<StateType>(initialState);

  // 3. Hooks - Daten laden
  const { data, isLoading, error } = use{{FEATURE_NAME}}();

  // 4. Hooks - Effects
  React.useEffect(() => {
    // Seiteneffekte
  }, []);

  // 5. Handlers
  const handleAction = () => {
    // Aktion behandeln
  };

  // 6. Early Returns
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <LoadingSpinner />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <ErrorMessage error={error} />
      </SafeAreaView>
    );
  }

  // 7. Haupt-Render
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>{{TITLE}}</Text>
        </View>

        <View style={styles.body}>
          {/* Main content */}
        </View>

        <View style={styles.actions}>
          <Button onPress={handleAction}>Action</Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Optional: Screen-Optionen für Expo Router
export const options = {
  title: '{{SCREEN_TITLE}}',
  headerShown: true,
};
```

## Styles

```typescript
// {{SCREEN_NAME}}Screen.styles.ts
import { StyleSheet } from 'react-native';
import { theme } from '@/theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.white,
  },
  content: {
    padding: theme.spacing.md,
  },
  header: {
    marginBottom: theme.spacing.lg,
  },
  title: {
    fontSize: theme.typography.fontSize.xxl,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text.primary,
  },
  body: {
    flex: 1,
  },
  actions: {
    marginTop: theme.spacing.lg,
  },
});
```

## Test

```typescript
// __tests__/screens/{{SCREEN_NAME}}Screen.test.tsx
import { render, waitFor } from '@testing-library/react-native';
import {{SCREEN_NAME}}Screen from '../{{SCREEN_NAME}}Screen';

describe('{{SCREEN_NAME}}Screen', () => {
  it('renders correctly', async () => {
    const { getByText } = await render(<{{SCREEN_NAME}}Screen />);
    expect(getByText('{{TITLE}}')).toBeTruthy();
  });

  it('handles loading state', async () => {
    const { getByTestId } = await render(<{{SCREEN_NAME}}Screen />);
    expect(getByTestId('loading-spinner')).toBeTruthy();
  });

  it('handles error state', async () => {
    // Fehler mocken
    const { getByText } = await render(<{{SCREEN_NAME}}Screen />);
    await waitFor(() => {
      expect(getByText('Error')).toBeTruthy();
    });
  });
});
```
