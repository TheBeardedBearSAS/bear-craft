---
description: Générer un hook personnalisé
---

# Générer un hook personnalisé

Générer un nouveau hook React personnalisé avec TypeScript et tests.

## Ce que fait cette commande

1. **Génération du hook**
   - Créer le fichier du hook
   - Générer les types TypeScript
   - Créer le fichier de test
   - Ajouter des exemples d'utilisation en commentaires

2. **Gabarits utilisés**
   - Fonction de hook personnalisé
   - Définitions de types
   - Structure de test avec renderHook
   - Documentation JSDoc

3. **Fichiers générés**
   ```
   src/hooks/
   ├── useHookName.ts
   └── useHookName.test.ts
   ```

## Comment utiliser

```bash
# Générer un hook
npm run generate:hook useHookName

# Avec un chemin personnalisé
npm run generate:hook features/users/hooks/useUserData

# Hook propre à une feature
npm run generate:hook features/auth/hooks/useLogin
```

## Mode Plan

> **Le mode plan est obligatoire.** Avant d'exécuter, Claude active le mode plan pour analyser le code impacté, proposer un plan d'implémentation et attendre votre validation avant toute modification.

## Gabarits de hooks

### 1. Hook d'état simple

```typescript
// useCounter.ts
import { useState, useCallback } from 'react';

export interface UseCounterOptions {
  initialValue?: number;
  min?: number;
  max?: number;
}

export interface UseCounterReturn {
  count: number;
  increment: () => void;
  decrement: () => void;
  reset: () => void;
  setCount: (value: number) => void;
}

/**
 * Hook gérant l'état d'un compteur
 *
 * @param options - Options de configuration
 * @returns État du compteur et méthodes
 *
 * @example
 * const { count, increment, decrement } = useCounter({ initialValue: 0 });
 */
export const useCounter = (
  options: UseCounterOptions = {}
): UseCounterReturn => {
  const { initialValue = 0, min, max } = options;
  const [count, setCount] = useState(initialValue);

  const increment = useCallback(() => {
    setCount((prev) => {
      const next = prev + 1;
      return max !== undefined ? Math.min(next, max) : next;
    });
  }, [max]);

  const decrement = useCallback(() => {
    setCount((prev) => {
      const next = prev - 1;
      return min !== undefined ? Math.max(next, min) : next;
    });
  }, [min]);

  const reset = useCallback(() => {
    setCount(initialValue);
  }, [initialValue]);

  return {
    count,
    increment,
    decrement,
    reset,
    setCount
  };
};
```

### 2. Hook de récupération de données

```typescript
// useUser.ts
import { useQuery } from '@tanstack/react-query';
import { userService } from '@/services/user.service';
import type { User } from '@/types/user.types';

export interface UseUserOptions {
  enabled?: boolean;
  refetchInterval?: number;
}

export interface UseUserReturn {
  user: User | undefined;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

/**
 * Hook qui récupère les données d'un utilisateur
 *
 * @param userId - Identifiant de l'utilisateur à récupérer
 * @param options - Options de la requête
 * @returns Données de l'utilisateur et état de la requête
 *
 * @example
 * const { user, isLoading } = useUser('123');
 */
export const useUser = (
  userId: string,
  options: UseUserOptions = {}
): UseUserReturn => {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => userService.getById(userId),
    enabled: options.enabled !== false,
    refetchInterval: options.refetchInterval
  });

  return {
    user: data,
    isLoading,
    error: error as Error | null,
    refetch
  };
};
```

### 3. Hook localStorage

```typescript
// useLocalStorage.ts
import { useState, useEffect } from 'react';

export interface UseLocalStorageOptions<T> {
  serializer?: (value: T) => string;
  deserializer?: (value: string) => T;
}

/**
 * Hook synchronisant un état avec localStorage
 *
 * @param key - Clé localStorage
 * @param initialValue - Valeur initiale si la clé n'existe pas
 * @param options - Options de sérialisation
 * @returns Valeur de l'état et fonction de mise à jour
 *
 * @example
 * const [theme, setTheme] = useLocalStorage('theme', 'light');
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  options: UseLocalStorageOptions<T> = {}
): [T, (value: T | ((val: T) => T)) => void] {
  const {
    serializer = JSON.stringify,
    deserializer = JSON.parse
  } = options;

  // Lire la valeur initiale dans localStorage ou utiliser initialValue
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? deserializer(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // Mettre à jour localStorage quand la valeur change
  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, serializer(valueToStore));
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  };

  return [storedValue, setValue];
}
```

### 4. Hook de formulaire

```typescript
// useForm.ts
import { useState, useCallback, FormEvent } from 'react';

export interface UseFormOptions<T> {
  initialValues: T;
  onSubmit: (values: T) => void | Promise<void>;
  validate?: (values: T) => Partial<Record<keyof T, string>>;
}

export interface UseFormReturn<T> {
  values: T;
  errors: Partial<Record<keyof T, string>>;
  isSubmitting: boolean;
  handleChange: (name: keyof T, value: unknown) => void;
  handleSubmit: (e: FormEvent) => Promise<void>;
  reset: () => void;
}

/**
 * Hook gérant l'état et la validation d'un formulaire
 *
 * @param options - Configuration du formulaire
 * @returns État du formulaire et gestionnaires
 *
 * @example
 * const form = useForm({
 *   initialValues: { email: '', password: '' },
 *   onSubmit: async (values) => { ... },
 *   validate: (values) => { ... }
 * });
 */
export function useForm<T extends Record<string, unknown>>(
  options: UseFormOptions<T>
): UseFormReturn<T> {
  const { initialValues, onSubmit, validate } = options;

  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = useCallback((name: keyof T, value: unknown) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    // Effacer l'erreur de ce champ
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  }, []);

  const handleSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      setIsSubmitting(true);

      // Valider
      if (validate) {
        const validationErrors = validate(values);
        if (Object.keys(validationErrors).length > 0) {
          setErrors(validationErrors);
          setIsSubmitting(false);
          return;
        }
      }

      try {
        await onSubmit(values);
      } catch (error) {
        console.error('Form submission error:', error);
      } finally {
        setIsSubmitting(false);
      }
    },
    [values, validate, onSubmit]
  );

  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setIsSubmitting(false);
  }, [initialValues]);

  return {
    values,
    errors,
    isSubmitting,
    handleChange,
    handleSubmit,
    reset
  };
}
```

### 5. Hook media query

```typescript
// useMediaQuery.ts
import { useState, useEffect } from 'react';

/**
 * Hook qui suit le résultat d'une media query
 *
 * @param query - La media query
 * @returns Indique si la media query correspond
 *
 * @example
 * const isMobile = useMediaQuery('(max-width: 768px)');
 */
export const useMediaQuery = (query: string): boolean => {
  const [matches, setMatches] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia(query).matches;
    }
    return false;
  });

  useEffect(() => {
    const mediaQuery = window.matchMedia(query);

    const handleChange = (event: MediaQueryListEvent) => {
      setMatches(event.matches);
    };

    // Définir la valeur initiale
    setMatches(mediaQuery.matches);

    // Écouter les changements
    mediaQuery.addEventListener('change', handleChange);

    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, [query]);

  return matches;
};
```

## Gabarit de test

```typescript
// useCounter.test.ts
import { renderHook, act } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { useCounter } from './useCounter';

describe('useCounter', () => {
  it('should initialize with default value', () => {
    const { result } = renderHook(() => useCounter());

    expect(result.current.count).toBe(0);
  });

  it('should initialize with custom value', () => {
    const { result } = renderHook(() => useCounter({ initialValue: 10 }));

    expect(result.current.count).toBe(10);
  });

  it('should increment count', () => {
    const { result } = renderHook(() => useCounter());

    act(() => {
      result.current.increment();
    });

    expect(result.current.count).toBe(1);
  });

  it('should decrement count', () => {
    const { result } = renderHook(() => useCounter({ initialValue: 5 }));

    act(() => {
      result.current.decrement();
    });

    expect(result.current.count).toBe(4);
  });

  it('should reset to initial value', () => {
    const { result } = renderHook(() => useCounter({ initialValue: 0 }));

    act(() => {
      result.current.increment();
      result.current.increment();
      result.current.reset();
    });

    expect(result.current.count).toBe(0);
  });

  it('should respect max value', () => {
    const { result } = renderHook(() => useCounter({ initialValue: 9, max: 10 }));

    act(() => {
      result.current.increment();
      result.current.increment(); // Ne doit pas dépasser le max
    });

    expect(result.current.count).toBe(10);
  });

  it('should respect min value', () => {
    const { result } = renderHook(() => useCounter({ initialValue: 1, min: 0 }));

    act(() => {
      result.current.decrement();
      result.current.decrement(); // Ne doit pas descendre sous le min
    });

    expect(result.current.count).toBe(0);
  });
});
```

## Patterns de hooks

### Composition

```typescript
// useAuth.ts
export const useAuth = () => {
  const user = useUser();
  const permissions = usePermissions(user?.id);
  const logout = useLogout();

  return {
    user,
    permissions,
    logout,
    isAuthenticated: !!user
  };
};
```

### Injection de dépendances

```typescript
// useRepository.ts
export const useUserRepository = () => {
  const apiClient = useApiClient();

  return useMemo(
    () => createUserRepository(apiClient),
    [apiClient]
  );
};
```

### Gestionnaires d'événements

```typescript
// useClickOutside.ts
export const useClickOutside = (
  ref: RefObject<HTMLElement>,
  handler: () => void
) => {
  useEffect(() => {
    const listener = (event: MouseEvent | TouchEvent) => {
      if (!ref.current || ref.current.contains(event.target as Node)) {
        return;
      }
      handler();
    };

    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);

    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [ref, handler]);
};
```

## Script générateur

```typescript
// scripts/generate-hook.ts
import fs from 'fs/promises';
import path from 'path';

async function generateHook(name: string, hookPath = 'src/hooks') {
  const fileName = name.startsWith('use') ? name : `use${name}`;
  const dir = path.join(hookPath);

  await fs.mkdir(dir, { recursive: true });

  // Générer le fichier du hook
  await fs.writeFile(
    path.join(dir, `${fileName}.ts`),
    getHookTemplate(fileName)
  );

  // Générer le fichier de test
  await fs.writeFile(
    path.join(dir, `${fileName}.test.ts`),
    getTestTemplate(fileName)
  );

  console.log(`✅ Hook ${fileName} created at ${dir}`);
}

// Exécution
const [,, name] = process.argv;
generateHook(name);
```

## Bonnes pratiques

1. **Nommage** : toujours commencer par le préfixe `use`
2. **Responsabilité unique** : un hook, un objectif
3. **Dépendances** : lister toutes les dépendances dans useEffect/useCallback
4. **TypeScript** : typer strictement les valeurs de retour et les paramètres
5. **Documentation** : commentaires JSDoc avec exemples
6. **Tests** : tester tous les cas d'usage et les cas limites
7. **Mémoïsation** : utiliser useMemo/useCallback à bon escient
8. **Gestion des erreurs** : gérer les erreurs proprement

## Ressources

- [Documentation des hooks React](https://react.dev/reference/react)
- [Guide des hooks personnalisés](https://react.dev/learn/reusing-logic-with-custom-hooks)
- [Testing Library Hooks](https://react-hooks-testing-library.com/)
- [usehooks.com](https://usehooks.com/)
