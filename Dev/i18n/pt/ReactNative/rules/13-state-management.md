# Gerenciamento de estado - React Query, Zustand, MMKV

## Introdução

Estratégia em vários níveis para gerenciar o estado no React Native:
1. **Estado do servidor**: React Query
2. **Estado global do cliente**: Zustand
3. **Armazenamento persistente**: MMKV
4. **Estado da URL**: Expo Router
5. **Estado local**: useState

---

## React Query (TanStack Query)

### Instalação

```bash
npm install @tanstack/react-query
```

### Configuração

```typescript
// providers/QueryProvider.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactNode } from 'react';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutos
      gcTime: 10 * 60 * 1000, // 10 minutos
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
    enabled: !!id, // Executar apenas se o id existir
  });
};

// Uso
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
      // Invalidar e recarregar a lista de artigos
      queryClient.invalidateQueries({ queryKey: ['articles'] });
      
      // Opcionalmente: adicionar direto ao cache (atualização otimista)
      queryClient.setQueryData(['article', newArticle.id], newArticle);

      // Navegar até o novo artigo
      router.push(`/article/${newArticle.id}`);
    },
    onError: (error) => {
      console.error('Failed to create article:', error);
      // Exibir um toast ou uma mensagem de erro
    },
  });
};

// Uso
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

### Atualizações otimistas

```typescript
// hooks/useToggleFavorite.ts
export const useToggleFavorite = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (articleId: string) => favoritesService.toggle(articleId),
    
    // Atualização otimista
    onMutate: async (articleId) => {
      // Cancelar os refetches em andamento
      await queryClient.cancelQueries({ queryKey: ['favorites'] });

      // Salvar o valor anterior
      const previousFavorites = queryClient.getQueryData(['favorites']);

      // Atualizar o cache de forma otimista
      queryClient.setQueryData(['favorites'], (old: string[]) => {
        if (old?.includes(articleId)) {
          return old.filter((id) => id !== articleId);
        }
        return [...(old || []), articleId];
      });

      return { previousFavorites };
    },

    // Reverter em caso de erro
    onError: (err, articleId, context) => {
      queryClient.setQueryData(['favorites'], context?.previousFavorites);
    },

    // Recarregar em caso de sucesso
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
    },
  });
};
```

### Consultas infinitas (paginação)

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

// Uso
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

## Zustand (estado global)

### Instalação

```bash
npm install zustand
```

### Store básica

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

// Uso — seletores individuais (primitivos): useShallow não é necessário
const SettingsScreen = () => {
  const isDark = useThemeStore((state) => state.isDark);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  return (
    <Switch value={isDark} onValueChange={toggleTheme} />
  );
};
```

### Store persistente (MMKV)

```typescript
// stores/auth.store.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { createMMKV } from 'react-native-mmkv';

const storage = createMMKV();

// Adaptador MMKV para o Zustand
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

### Valores calculados (seletores)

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

// Seletores
export const useCartTotal = () => {
  return useCartStore((state) => 
    state.items.reduce((sum, item) => sum + item.price, 0)
  );
};

export const useCartItemCount = () => {
  return useCartStore((state) => state.items.length);
};

// Uso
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

### useShallow — vários campos sem re-renderizações desnecessárias

Quando um seletor retorna um **objeto ou array**, uma nova referência é criada a cada chamada, o que dispara uma re-renderização mesmo sem mudança de valores. Use `useShallow` de `zustand/shallow` para uma comparação superficial.

```typescript
import { useShallow } from 'zustand/shallow';

// ❌ Ruim: retorna um novo objeto a cada render → re-renderiza a cada atualização da store
const { nuts, honey } = useBearStore((state) => ({ nuts: state.nuts, honey: state.honey }));

// ✅ Boa opção 1: useShallow — comparação superficial do objeto retornado
const { nuts, honey } = useBearStore(
  useShallow((state) => ({ nuts: state.nuts, honey: state.honey }))
);

// ✅ Boa opção 2: seletores primitivos individuais (useShallow desnecessário)
const nuts = useBearStore((state) => state.nuts);
const honey = useBearStore((state) => state.honey);
```

> **Regra:** para 1 ou 2 campos primitivos, prefira seletores individuais. Para 3 campos ou mais, ou um objeto estruturado, use `useShallow`.

### Padrão Slices

```typescript
// stores/app.store.ts
import { create } from 'zustand';

// Slice de usuário
interface UserSlice {
  user: User | null;
  setUser: (user: User | null) => void;
}

const createUserSlice = (set: any): UserSlice => ({
  user: null,
  setUser: (user) => set({ user }),
});

// Slice de configurações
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

// Store combinada
type AppState = UserSlice & SettingsSlice;

export const useAppStore = create<AppState>((set) => ({
  ...createUserSlice(set),
  ...createSettingsSlice(set),
}));
```

---

## MMKV (armazenamento rápido)

### Instalação

```bash
npm install react-native-mmkv react-native-nitro-modules
```

### Uso básico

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

// Objeto (JSON)
storage.set('user', JSON.stringify({ name: 'John', age: 30 }));
const user = JSON.parse(storage.getString('user') || '{}');

// Excluir
storage.remove('username');

// Limpar tudo
storage.clearAll();

// Verificar se a chave existe
const exists = storage.contains('username');

// Obter todas as chaves
const keys = storage.getAllKeys();
```

### Armazenamento criptografado

```typescript
import { createMMKV } from 'react-native-mmkv';

export const secureStorage = createMMKV({
  id: 'secure-storage',
  encryptionKey: 'your-encryption-key', // Guardar a chave no Keychain/Keystore
});

// Usar como um MMKV comum
secureStorage.set('token', accessToken);
```

---

## Árvore de decisão do gerenciamento de estado

```
Dados vêm do servidor? 
  → SIM → React Query

Estado global do cliente?
  → SIM → Zustand
    → Precisa de persistência? → Zustand + MMKV

Estado na URL (filtros, abas)?
  → SIM → parâmetros do Expo Router

Estado local do componente?
  → SIM → useState

Estado de formulário?
  → SIM → React Hook Form
```

---

## Boas práticas

### 1. Não misture responsabilidades

```typescript
// ❌ RUIM: dados do servidor no Zustand
const useArticlesStore = create((set) => ({
  articles: [],
  fetchArticles: async () => {
    const data = await api.getArticles();
    set({ articles: data });
  },
}));

// ✅ BOM: dados do servidor no React Query
export const useArticles = () => {
  return useQuery({
    queryKey: ['articles'],
    queryFn: () => api.getArticles(),
  });
};
```

### 2. Use seletores

```typescript
// ❌ RUIM: assinar a store inteira
const Component = () => {
  const store = useCartStore(); // Re-renderiza a QUALQUER mudança da store
  return <Text>{store.items.length}</Text>;
};

// ✅ BOM: assinar um valor específico
const Component = () => {
  const itemCount = useCartStore((state) => state.items.length);
  return <Text>{itemCount}</Text>;
};
```

### 3. Normalize os dados do servidor

```typescript
// ❌ RUIM: dados duplicados
const articles = [
  { id: 1, title: 'A', author: { id: 1, name: 'John' } },
  { id: 2, title: 'B', author: { id: 1, name: 'John' } }, // Duplicado!
];

// ✅ BOM: normalizado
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

## Suporte offline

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
        // Cache para uso offline
        await storage.set(cacheKey, JSON.stringify(data));
        return data;
      } else {
        // Carregar do cache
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

## Checklist de gerenciamento de estado

- [ ] React Query para o estado do servidor
- [ ] Zustand para o estado global do cliente
- [ ] MMKV para persistência rápida
- [ ] SecureStore para dados sensíveis
- [ ] useState para o estado local
- [ ] Seletores para otimização
- [ ] Suporte offline onde necessário
- [ ] DevTools configuradas

---

**Escolha a ferramenta certa para cada tarefa: estado do servidor ≠ estado do cliente.**
