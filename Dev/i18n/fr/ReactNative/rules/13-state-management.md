# Gestion de l'état - React Query, Zustand, MMKV

## Introduction

Stratégie multi-niveau pour gérer l'état dans React Native:
1. **État serveur** : React Query
2. **État global côté client** : Zustand
3. **Stockage persistant** : MMKV
4. **État dans l'URL** : Expo Router
5. **État local** : useState

---

## React Query (TanStack Query)

### Installation

```bash
npm install @tanstack/react-query
```

### Setup

```typescript
// providers/QueryProvider.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    },
    mutations: {
      retry: 1,
    },
  },
});

export const QueryProvider = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

// app/_layout.tsx
export default function RootLayout() {
  return (
    <QueryProvider>
      <Stack />
    </QueryProvider>
  );
}
```

### Queries (GET)

```typescript
// hooks/useArticles.ts
import { useQuery } from '@tanstack/react-query';
import { articlesService } from '@/services/articles.service';

export const useArticles = (filters?: ArticleFilters) => {
  return useQuery({
    queryKey: ['articles', filters],
    queryFn: () => articlesService.getAll(filters),
    staleTime: 5 * 60 * 1000,
  });
};

export const useArticle = (id: string) => {
  return useQuery({
    queryKey: ['article', id],
    queryFn: () => articlesService.getById(id),
    enabled: !!id, // N'exécuter que si id existe
  });
};

// Usage
const ArticlesScreen = () => {
  const { data: articles, isLoading, error, refetch } = useArticles();

  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorMessage error={error} />;

  return (
    <FlatList
      data={articles}
      renderItem={({ item }) => <ArticleCard article={item} />}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={refetch} />
      }
    />
  );
};
```

### Mutations (POST/PUT/DELETE)

```typescript
// hooks/useCreateArticle.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { articlesService } from '@/services/articles.service';
import { router } from 'expo-router';

export const useCreateArticle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateArticleDTO) => articlesService.create(data),
    onSuccess: (newArticle) => {
      // Invalider puis recharger la liste des articles
      queryClient.invalidateQueries({ queryKey: ['articles'] });
      
      // Facultatif : ajouter directement au cache (mise à jour optimiste)
      queryClient.setQueryData(['article', newArticle.id], newArticle);

      // Naviguer vers le nouvel article
      router.push(`/article/${newArticle.id}`);
    },
    onError: (error) => {
      console.error('Failed to create article:', error);
      // Afficher un toast ou un message d'erreur
    },
  });
};

// Usage
const CreateArticleScreen = () => {
  const createArticle = useCreateArticle();

  const handleSubmit = (data: CreateArticleDTO) => {
    createArticle.mutate(data);
  };

  return (
    <ArticleForm
      onSubmit={handleSubmit}
      isLoading={createArticle.isPending}
    />
  );
};
```

### Mises à jour optimistes

```typescript
// hooks/useToggleFavorite.ts
export const useToggleFavorite = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (articleId: string) => favoritesService.toggle(articleId),
    
    // Mise à jour optimiste
    onMutate: async (articleId) => {
      // Annuler les rechargements en cours
      await queryClient.cancelQueries({ queryKey: ['favorites'] });

      // Conserver la valeur précédente
      const previousFavorites = queryClient.getQueryData(['favorites']);

      // Mettre à jour le cache de manière optimiste
      queryClient.setQueryData(['favorites'], (old: string[]) => {
        if (old?.includes(articleId)) {
          return old.filter((id) => id !== articleId);
        }
        return [...(old || []), articleId];
      });

      return { previousFavorites };
    },

    // Revenir en arrière en cas d'erreur
    onError: (err, articleId, context) => {
      queryClient.setQueryData(['favorites'], context?.previousFavorites);
    },

    // Recharger en cas de succès
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });
};
```

### Requêtes infinies (pagination)

```typescript
// hooks/useInfiniteArticles.ts
export const useInfiniteArticles = () => {
  return useInfiniteQuery({
    queryKey: ['articles', 'infinite'],
    queryFn: ({ pageParam = 1 }) => 
      articlesService.getAll({ page: pageParam, limit: 20 }),
    getNextPageParam: (lastPage) => lastPage.nextPage,
    initialPageParam: 1,
  });
};

// Usage
const ArticlesListScreen = () => {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteArticles();

  const articles = data?.pages.flatMap((page) => page.data) ?? [];

  const handleEndReached = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  return (
    <FlatList
      data={articles}
      renderItem={({ item }) => <ArticleCard article={item} />}
      onEndReached={handleEndReached}
      onEndReachedThreshold={0.5}
      ListFooterComponent={
        isFetchingNextPage ? <LoadingSpinner /> : null
      }
    />
  );
};
```

---

## Zustand (état global)

### Installation

```bash
npm install zustand
```

### Store de base

```typescript
// stores/theme.store.ts
import { create } from 'zustand';

interface ThemeState {
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (isDark: boolean) => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  isDark: false,
  toggleTheme: () => set((state) => ({ isDark: !state.isDark })),
  setTheme: (isDark) => set({ isDark }),
}));

// Usage — sélecteurs individuels (primitives) : pas besoin de useShallow
const SettingsScreen = () => {
  const isDark = useThemeStore((state) => state.isDark);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  return (
    <Switch value={isDark} onValueChange={toggleTheme} />
  );
};
```

### Store persistant (MMKV)

```typescript
// stores/auth.store.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { createMMKV } from 'react-native-mmkv';

const storage = createMMKV();

// Adaptateur MMKV pour Zustand
const mmkvStorage = {
  getItem: (name: string) => {
    const value = storage.getString(name);
    return value ?? null;
  },
  setItem: (name: string, value: string) => {
    storage.set(name, value);
  },
  removeItem: (name: string) => {
    storage.remove(name);
  },
};

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  clearUser: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      clearUser: () => set({ user: null, isAuthenticated: false }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => mmkvStorage),
    }
  )
);
```

### Valeurs calculées (sélecteurs)

```typescript
// stores/cart.store.ts
interface CartState {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>((set) => ({
  items: [],
  addItem: (item) => set((state) => ({ 
    items: [...state.items, item] 
  })),
  removeItem: (id) => set((state) => ({ 
    items: state.items.filter((item) => item.id !== id) 
  })),
  clearCart: () => set({ items: [] }),
}));

// Selectors
export const useCartTotal = () => {
  return useCartStore((state) => 
    state.items.reduce((sum, item) => sum + item.price, 0)
  );
};

export const useCartItemCount = () => {
  return useCartStore((state) => state.items.length);
};

// Usage
const CartScreen = () => {
  const total = useCartTotal();
  const itemCount = useCartItemCount();

  return (
    <View>
      <Text>Items: {itemCount}</Text>
      <Text>Total: ${total}</Text>
    </View>
  );
};
```

### useShallow — Multi-champs sans re-render inutile

Quand un sélecteur retourne un **objet ou un tableau**, une nouvelle référence est créée à chaque appel — ce qui déclenche un re-render même si les valeurs n'ont pas changé. Utiliser `useShallow` de `zustand/shallow` pour une égalité shallow.

```typescript
import { useShallow } from 'zustand/shallow';

// ❌ Mauvais : retourne un nouvel objet à chaque render → re-render systématique
const { nuts, honey } = useBearStore((state) => ({ nuts: state.nuts, honey: state.honey }));

// ✅ Bon option 1 : useShallow — égalité shallow sur l'objet retourné
const { nuts, honey } = useBearStore(
  useShallow((state) => ({ nuts: state.nuts, honey: state.honey }))
);

// ✅ Bon option 2 : sélecteurs primitifs individuels (sans useShallow)
const nuts = useBearStore((state) => state.nuts);
const honey = useBearStore((state) => state.honey);
```

### Pattern des slices

```typescript
// stores/app.store.ts
import { create } from 'zustand';

// Slice utilisateur
interface UserSlice {
  user: User | null;
  setUser: (user: User | null) => void;
}

const createUserSlice = (set: any): UserSlice => ({
  user: null,
  setUser: (user) => set({ user }),
});

// Slice des réglages
interface SettingsSlice {
  isDark: boolean;
  language: string;
  toggleTheme: () => void;
  setLanguage: (lang: string) => void;
}

const createSettingsSlice = (set: any): SettingsSlice => ({
  isDark: false,
  language: 'en',
  toggleTheme: () => set((state: any) => ({ isDark: !state.isDark })),
  setLanguage: (lang) => set({ language: lang }),
});

// Store combiné
type AppState = UserSlice & SettingsSlice;

export const useAppStore = create<AppState>((set) => ({
  ...createUserSlice(set),
  ...createSettingsSlice(set),
}));
```

---

## MMKV (stockage rapide)

### Installation

```bash
npm install react-native-mmkv react-native-nitro-modules
```

### Utilisation de base

```typescript
// services/storage/mmkv.storage.ts
import { createMMKV } from 'react-native-mmkv';

export const storage = createMMKV();

// String
storage.set('username', 'john_doe');
const username = storage.getString('username');

// Number
storage.set('age', 30);
const age = storage.getNumber('age');

// Boolean
storage.set('isDark', true);
const isDark = storage.getBoolean('isDark');

// Objet (JSON)
storage.set('user', JSON.stringify({ name: 'John', age: 30 }));
const user = JSON.parse(storage.getString('user') || '{}');

// Delete
storage.remove('username');

// Tout effacer
storage.clearAll();

// Vérifier si la clé existe
const exists = storage.contains('username');

// Lire toutes les clés
const keys = storage.getAllKeys();
```

### Stockage chiffré

```typescript
import { createMMKV } from 'react-native-mmkv';

export const secureStorage = createMMKV({
  id: 'secure-storage',
  encryptionKey: 'your-encryption-key', // Conserver la clé dans Keychain/Keystore
});

// S'utilise comme un MMKV ordinaire
secureStorage.set('token', accessToken);
```

---

## Arbre de décision pour la gestion de l'état

```
Data from server? 
  → YES → React Query

Global client state?
  → YES → Zustand
    → Needs persistence? → Zustand + MMKV

URL state (filters, tabs)?
  → YES → Expo Router params

Local component state?
  → YES → useState

Form state?
  → YES → React Hook Form
```

---

## Bonnes pratiques

### 1. Ne pas mélanger les responsabilités

```typescript
// ❌ MAUVAIS: Server data in Zustand
const useArticlesStore = create((set) => ({
  articles: [],
  fetchArticles: async () => {
    const data = await api.getArticles();
    set({ articles: data });
  },
}));

// ✅ BON: Server data in React Query
export const useArticles = () => {
  return useQuery({
    queryKey: ['articles'],
    queryFn: () => api.getArticles(),
  });
};
```

### 2. Utiliser des sélecteurs

```typescript
// ❌ MAUVAIS: Subscribe to entire store
const Component = () => {
  const store = useCartStore(); // Nouveau rendu à CHAQUE changement du store
  return <Text>{store.items.length}</Text>;
};

// ✅ BON: Subscribe to specific value
const Component = () => {
  const itemCount = useCartStore((state) => state.items.length);
  return <Text>{itemCount}</Text>;
};
```

### 3. Normaliser les données du serveur

```typescript
// ❌ MAUVAIS: Duplicate data
const articles = [
  { id: 1, title: 'A', author: { id: 1, name: 'John' } },
  { id: 2, title: 'B', author: { id: 1, name: 'John' } }, // Duplicate!
];

// ✅ BON: Normalized
const articles = {
  byId: {
    '1': { id: 1, title: 'A', authorId: 1 },
    '2': { id: 2, title: 'B', authorId: 1 },
  },
  allIds: ['1', '2'],
};

const authors = {
  byId: {
    '1': { id: 1, name: 'John' },
  },
};
```

---

## Prise en charge hors ligne

```typescript
// hooks/useOfflineQuery.ts
import { useQuery } from '@tanstack/react-query';
import { useNetInfo } from '@react-native-community/netinfo';

export const useOfflineQuery = <T,>(
  queryKey: string[],
  queryFn: () => Promise<T>,
  cacheKey: string
) => {
  const netInfo = useNetInfo();

  return useQuery({
    queryKey,
    queryFn: async () => {
      if (netInfo.isConnected) {
        const data = await queryFn();
        // Mettre en cache pour le mode hors ligne
        await storage.set(cacheKey, JSON.stringify(data));
        return data;
      } else {
        // Charger depuis le cache
        const cached = storage.getString(cacheKey);
        if (cached) {
          return JSON.parse(cached);
        }
        throw new Error('No cached data available');
      }
    },
  });
};
```

---

## Checklist de gestion de l'état

- [ ] React Query pour server state
- [ ] Zustand pour global client state
- [ ] MMKV pour persistence rapide
- [ ] SecureStore pour données sensibles
- [ ] useState pour local state
- [ ] Selectors pour optimisation
- [ ] Offline support si nécessaire
- [ ] DevTools configuré

---

**Choisir le bon outil pour chaque besoin : état serveur ≠ état client.**
