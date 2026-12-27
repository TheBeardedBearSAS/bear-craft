# Architecture React Native - Principes et Organisation

## Introduction

Ce document définit l'architecture recommandée pour les applications React Native avec TypeScript et Expo, basée sur les meilleures pratiques de l'industrie.

---

## Principes Architecturaux

### 1. Clean Architecture

L'application est organisée en **couches** avec des responsabilités claires:

```
┌─────────────────────────────────────┐
│      PRESENTATION LAYER             │  <- UI Components, Screens
├─────────────────────────────────────┤
│      APPLICATION LAYER              │  <- Hooks, State Management
├─────────────────────────────────────┤
│      DOMAIN LAYER                   │  <- Business Logic, Types
├─────────────────────────────────────┤
│      DATA LAYER                     │  <- API, Storage, Services
└─────────────────────────────────────┘
```

**Règles de dépendance**:
- Les couches supérieures peuvent dépendre des couches inférieures
- Les couches inférieures NE DOIVENT PAS dépendre des couches supérieures
- Chaque couche a une responsabilité unique et bien définie

### 2. Organisation par feature

Organisation par **fonctionnalité métier** plutôt que par type technique:

```typescript
// ✅ BON: Feature-based
features/
├── auth/
│   ├── screens/
│   ├── components/
│   ├── hooks/
│   └── types/
└── profile/
    ├── screens/
    ├── components/
    ├── hooks/
    └── types/

// ❌ MAUVAIS: Type-based
screens/
components/
hooks/
types/
```

### 3. Séparation des responsabilités

Chaque fichier, fonction, composant a **UNE seule responsabilité**:

```typescript
// ✅ BON: Séparation claire
// Button.tsx - Présentation
export const Button = ({ onPress, children }) => (
  <Pressable onPress={onPress}>{children}</Pressable>
);

// useLogin.ts - Logique
export const useLogin = () => {
  const login = (credentials) => { /* logic */ };
  return { login };
};

// ❌ MAUVAIS: Tout mélangé
export const LoginButton = () => {
  const [loading, setLoading] = useState(false);
  const handleLogin = async () => {
    setLoading(true);
    const response = await fetch('/api/login');
    // Logique + UI mélangées
  };
  return <Pressable onPress={handleLogin}>Login</Pressable>;
};
```

---

## Structure de Dossiers

### Vue d'Ensemble Complète

```
my-app/
├── src/
│   ├── app/                         # Expo Router (App Router)
│   │   ├── (auth)/                  # Auth group (layout partagé)
│   │   │   ├── login.tsx
│   │   │   ├── register.tsx
│   │   │   └── _layout.tsx
│   │   ├── (tabs)/                  # Groupe des onglets (navigation)
│   │   │   ├── index.tsx            # Onglet Accueil
│   │   │   ├── profile.tsx          # Onglet Profil
│   │   │   ├── settings.tsx         # Onglet Réglages
│   │   │   └── _layout.tsx          # Layout des onglets
│   │   ├── article/
│   │   │   └── [id].tsx             # Route dynamique
│   │   ├── modal.tsx                # Écran modal
│   │   ├── _layout.tsx              # Layout racine
│   │   └── +not-found.tsx           # 404 screen
│   │
│   ├── components/                  # Composants réutilisables
│   │   ├── ui/                      # Composants UI de base
│   │   │   ├── Button/
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Button.styles.ts
│   │   │   │   ├── Button.test.tsx
│   │   │   │   └── index.ts
│   │   │   ├── Input/
│   │   │   ├── Card/
│   │   │   └── index.ts
│   │   ├── forms/                   # Composants formulaires
│   │   │   ├── LoginForm/
│   │   │   ├── ProfileForm/
│   │   │   └── index.ts
│   │   ├── layout/                  # Composants layout
│   │   │   ├── Container/
│   │   │   ├── SafeArea/
│   │   │   └── index.ts
│   │   └── shared/                  # Composants partagés
│   │       ├── Header/
│   │       ├── Footer/
│   │       └── index.ts
│   │
│   ├── features/                    # Features par domaine métier
│   │   ├── auth/
│   │   │   ├── components/          # Composants spécifiques auth
│   │   │   │   ├── SocialLoginButtons/
│   │   │   │   └── PasswordStrength/
│   │   │   ├── hooks/               # Hooks auth
│   │   │   │   ├── useAuth.ts
│   │   │   │   ├── useLogin.ts
│   │   │   │   └── useRegister.ts
│   │   │   ├── services/            # Services auth
│   │   │   │   ├── auth.service.ts
│   │   │   │   └── token.service.ts
│   │   │   ├── stores/              # State management auth
│   │   │   │   └── auth.store.ts
│   │   │   ├── types/               # Types auth
│   │   │   │   └── Auth.types.ts
│   │   │   └── utils/               # Utils auth
│   │   │       └── validation.ts
│   │   ├── profile/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── services/
│   │   │   └── types/
│   │   └── articles/
│   │       ├── components/
│   │       ├── hooks/
│   │       ├── services/
│   │       └── types/
│   │
│   ├── hooks/                       # Hooks globaux/partagés
│   │   ├── useAppState.ts           # État de l'application (premier plan/arrière-plan)
│   │   ├── useKeyboard.ts           # État du clavier
│   │   ├── useOrientation.ts        # Orientation de l'appareil
│   │   ├── useNetworkStatus.ts      # Connectivité réseau
│   │   └── index.ts
│   │
│   ├── services/                    # Services globaux
│   │   ├── api/                     # Services d'API
│   │   │   ├── client.ts            # Client d'API (Axios)
│   │   │   ├── interceptors.ts      # Intercepteurs de requêtes et réponses
│   │   │   ├── endpoints.ts         # Constantes des endpoints d'API
│   │   │   └── index.ts
│   │   ├── storage/                 # Services de stockage
│   │   │   ├── mmkv.storage.ts      # Stockage MMKV
│   │   │   ├── secure.storage.ts    # Stockage sécurisé
│   │   │   └── index.ts
│   │   ├── analytics/               # Service d'analytique
│   │   │   ├── analytics.service.ts
│   │   │   └── events.ts
│   │   ├── notifications/           # Service de notifications
│   │   │   └── push.service.ts
│   │   └── location/                # Service de localisation
│   │       └── location.service.ts
│   │
│   ├── stores/                      # State management global
│   │   ├── app.store.ts             # App global state
│   │   ├── theme.store.ts           # État du thème
│   │   └── index.ts
│   │
│   ├── navigation/                  # Configuration de la navigation
│   │   ├── types.ts                 # Types de navigation
│   │   ├── linking.ts               # Configuration du deep linking
│   │   └── index.ts
│   │
│   ├── utils/                       # Utilitaires
│   │   ├── date.utils.ts
│   │   ├── string.utils.ts
│   │   ├── number.utils.ts
│   │   ├── validation.utils.ts
│   │   └── index.ts
│   │
│   ├── constants/                   # Constantes
│   │   ├── app.constants.ts
│   │   ├── api.constants.ts
│   │   ├── storage.constants.ts
│   │   └── index.ts
│   │
│   ├── types/                       # Types globaux
│   │   ├── global.types.ts
│   │   ├── api.types.ts
│   │   ├── navigation.types.ts
│   │   └── index.ts
│   │
│   ├── config/                      # Configuration
│   │   ├── env.ts                   # Variables d'environnement
│   │   ├── app.config.ts            # Configuration de l'application
│   │   └── index.ts
│   │
│   ├── theme/                       # Thème
│   │   ├── colors.ts
│   │   ├── spacing.ts
│   │   ├── typography.ts
│   │   ├── shadows.ts
│   │   └── index.ts
│   │
│   └── assets/                      # Assets
│       ├── images/
│       ├── fonts/
│       ├── icons/
│       └── animations/
│
├── __tests__/                       # Tests
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── .expo/                           # Généré par Expo
├── .husky/                          # Hooks Git
├── node_modules/
├── app.json                         # Configuration de l'application Expo
├── babel.config.js
├── tsconfig.json
├── package.json
├── eslint.config.js
├── .prettierrc.js
├── .env.development
├── .env.production
└── README.md
```

---

## Détail des Couches

### 1. Couche présentation (UI)

#### A. App Router (Expo Router)

**Nouvelle architecture de routing basée sur le système de fichiers**:

```typescript
// src/app/_layout.tsx - Layout racine
import { Stack } from 'expo-router';
import { QueryClientProvider } from '@tanstack/react-query';

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
      </Stack>
    </QueryClientProvider>
  );
}

// src/app/(tabs)/_layout.tsx - Layout des onglets
import { Tabs } from 'expo-router';

export default function TabsLayout() {
  return (
    <Tabs>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <HomeIcon color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <ProfileIcon color={color} />,
        }}
      />
    </Tabs>
  );
}

// src/app/(tabs)/index.tsx - Écran d'accueil
export default function HomeScreen() {
  return <HomeView />;
}

// src/app/article/[id].tsx - Route dynamique
import { useLocalSearchParams } from 'expo-router';

export default function ArticleScreen() {
  const { id } = useLocalSearchParams();
  return <ArticleDetail id={id} />;
}
```

**Avantages Expo Router**:
- File-based routing (comme Next.js)
- Navigation typée
- Deep linking automatique
- Adapté au SEO (Expo Web)
- Layouts partagés
- Nested navigation simplifiée

#### B. Components

**Organisation hiérarchique**:

```typescript
// components/ui/Button/Button.tsx
import { Pressable, Text } from 'react-native';
import { styles } from './Button.styles';
import type { ButtonProps } from './Button.types';

export const Button = ({
  children,
  variant = 'primary',
  onPress,
  disabled,
}: ButtonProps) => {
  return (
    <Pressable
      style={[styles.button, styles[variant], disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled}
    >
      <Text style={styles.text}>{children}</Text>
    </Pressable>
  );
};

// components/ui/Button/Button.styles.ts
import { StyleSheet } from 'react-native';
import { theme } from '@/theme';

export const styles = StyleSheet.create({
  button: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
  },
  primary: {
    backgroundColor: theme.colors.primary,
  },
  secondary: {
    backgroundColor: theme.colors.secondary,
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    color: theme.colors.white,
    fontSize: theme.typography.fontSize.md,
    fontWeight: '600',
  },
});

// components/ui/Button/Button.types.ts
import type { PressableProps } from 'react-native';

export interface ButtonProps extends Omit<PressableProps, 'style'> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline';
  disabled?: boolean;
}

// components/ui/Button/index.ts
export { Button } from './Button';
export type { ButtonProps } from './Button.types';
```

**Types de composants**:

1. **Composants UI** (simples, présentationnels) :
   - Aucune logique métier
   - Pilotés par les props
   - Hautement réutilisables
   - Testables facilement

```typescript
// components/ui/Card/Card.tsx
interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
}

export const Card = ({ children, onPress }: CardProps) => (
  <Pressable onPress={onPress} style={styles.card}>
    {children}
  </Pressable>
);
```

2. **Smart Components** (conteneurs) :
   - Connectés au state
   - Gèrent la logique métier
   - Utilisent les hooks

```typescript
// features/articles/components/ArticleList/ArticleList.tsx
export const ArticleList = () => {
  const { data: articles, isLoading } = useArticles();

  if (isLoading) return <LoadingSpinner />;

  return (
    <FlatList
      data={articles}
      renderItem={({ item }) => <ArticleCard article={item} />}
      keyExtractor={(item) => item.id}
    />
  );
};
```

3. **Composants composés** (compound) :
   - Composants composés
   - API intuitive

```typescript
// components/ui/Form/Form.tsx
export const Form = ({ children, onSubmit }: FormProps) => (
  <View style={styles.form}>{children}</View>
);

Form.Field = ({ label, children }: FieldProps) => (
  <View style={styles.field}>
    <Text style={styles.label}>{label}</Text>
    {children}
  </View>
);

Form.Submit = ({ children, ...props }: SubmitProps) => (
  <Button {...props}>{children}</Button>
);

// Usage:
<Form onSubmit={handleSubmit}>
  <Form.Field label="Email">
    <Input name="email" />
  </Form.Field>
  <Form.Submit>Submit</Form.Submit>
</Form>
```

---

### 2. Couche application (logique)

#### A. Custom Hooks

**Encapsulent la logique réutilisable**:

```typescript
// hooks/useAuth.ts
import { useAuthStore } from '@/features/auth/stores/auth.store';
import { authService } from '@/features/auth/services/auth.service';

export const useAuth = () => {
  const { user, setUser, clearUser } = useAuthStore();

  const login = async (credentials: Credentials) => {
    const response = await authService.login(credentials);
    setUser(response.user);
    return response;
  };

  const logout = async () => {
    await authService.logout();
    clearUser();
  };

  const isAuthenticated = !!user;

  return {
    user,
    login,
    logout,
    isAuthenticated,
  };
};

// Usage dans un composant:
const LoginScreen = () => {
  const { login, isAuthenticated } = useAuth();
  const { mutate, isLoading } = useMutation({
    mutationFn: login,
  });

  if (isAuthenticated) {
    return <Redirect href="/(tabs)" />;
  }

  return <LoginForm onSubmit={mutate} isLoading={isLoading} />;
};
```

**Patterns de hooks courants**:

```typescript
// 1. Hook de récupération de données
export const useArticles = (filters?: ArticleFilters) => {
  return useQuery({
    queryKey: ['articles', filters],
    queryFn: () => articlesService.getAll(filters),
  });
};

// 2. Hook de mutation
export const useCreateArticle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: articlesService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['articles'] });
    },
  });
};

// 3. Hook propre à la plateforme
export const usePlatform = () => {
  const isIOS = Platform.OS === 'ios';
  const isAndroid = Platform.OS === 'android';
  const isWeb = Platform.OS === 'web';

  return { isIOS, isAndroid, isWeb };
};

// 4. Hook d'informations sur l'appareil
export const useDeviceInfo = () => {
  const { width, height } = useWindowDimensions();
  const isTablet = width > 768;
  const isLandscape = width > height;

  return { width, height, isTablet, isLandscape };
};

// 5. Hook du clavier
export const useKeyboard = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const showListener = Keyboard.addListener('keyboardDidShow', (e) => {
      setIsVisible(true);
      setKeyboardHeight(e.endCoordinates.height);
    });

    const hideListener = Keyboard.addListener('keyboardDidHide', () => {
      setIsVisible(false);
      setKeyboardHeight(0);
    });

    return () => {
      showListener.remove();
      hideListener.remove();
    };
  }, []);

  return { isVisible, keyboardHeight };
};
```

#### B. State Management

**Architecture multi-niveau**:

```typescript
// 1. État local (useState, useReducer)
// Pour state isolé à un composant
const [count, setCount] = useState(0);

// 2. État dans l'URL (Expo Router)
// Pour state synchronisé avec l'URL
const { id, filter } = useLocalSearchParams<{ id: string; filter: string }>();

// 3. État serveur (React Query)
// Pour données serveur avec cache
const { data } = useQuery({
  queryKey: ['user', userId],
  queryFn: () => fetchUser(userId),
});

// 4. État global (Zustand)
// Pour state global client-side
// stores/theme.store.ts
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createMMKVStorage } from '@/services/storage/mmkv.storage';

interface ThemeState {
  isDark: boolean;
  toggleTheme: () => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      isDark: false,
      toggleTheme: () => set((state) => ({ isDark: !state.isDark })),
    }),
    {
      name: 'theme',
      storage: createJSONStorage(createMMKVStorage),
    }
  )
);

// 5. État persistant (MMKV)
// Pour storage performant
// services/storage/mmkv.storage.ts
import { createMMKV } from 'react-native-mmkv';

const storage = createMMKV();

export const mmkvStorage = {
  setItem: (key: string, value: string) => {
    storage.set(key, value);
  },
  getItem: (key: string) => {
    return storage.getString(key) ?? null;
  },
  removeItem: (key: string) => {
    storage.remove(key);
  },
};

export const createMMKVStorage = () => ({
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
});
```

---

### 3. Couche domaine (logique métier)

#### Types et interfaces

**Organisation des types**:

```typescript
// types/User.types.ts
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserDTO {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface UpdateUserDTO extends Partial<CreateUserDTO> {
  avatar?: string;
}

// types/Article.types.ts
export interface Article {
  id: string;
  title: string;
  content: string;
  author: User;
  tags: string[];
  publishedAt: Date;
  updatedAt: Date;
}

export interface ArticleFilters {
  tag?: string;
  authorId?: string;
  search?: string;
  page?: number;
  limit?: number;
}

// types/api.types.ts
export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface ApiError {
  message: string;
  code: string;
  status: number;
  errors?: Record<string, string[]>;
}
```

---

### 4. Couche données

#### A. Services d'API

**Organisation des services API**:

```typescript
// services/api/client.ts
import axios from 'axios';
import { setupInterceptors } from './interceptors';
import { ENV } from '@/config/env';

export const apiClient = axios.create({
  baseURL: ENV.API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

setupInterceptors(apiClient);

export default apiClient;

// services/api/interceptors.ts
import type { AxiosInstance } from 'axios';
import { router } from 'expo-router';
import { tokenService } from '@/features/auth/services/token.service';

export const setupInterceptors = (instance: AxiosInstance) => {
  // Intercepteur de requêtes
  instance.interceptors.request.use(
    async (config) => {
      const token = await tokenService.getAccessToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  // Intercepteur de réponses
  instance.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;

      // Logique de renouvellement du token
      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;

        try {
          const newToken = await tokenService.refreshToken();
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return instance(originalRequest);
        } catch (refreshError) {
          // Redirection vers la connexion
          router.replace('/(auth)/login');
          return Promise.reject(refreshError);
        }
      }

      return Promise.reject(error);
    }
  );
};

// features/articles/services/articles.service.ts
import { apiClient } from '@/services/api/client';
import type { Article, ArticleFilters, CreateArticleDTO } from '../types/Article.types';
import type { PaginatedResponse } from '@/types/api.types';

class ArticlesService {
  private readonly endpoint = '/articles';

  async getAll(filters?: ArticleFilters): Promise<PaginatedResponse<Article>> {
    const { data } = await apiClient.get(this.endpoint, { params: filters });
    return data;
  }

  async getById(id: string): Promise<Article> {
    const { data } = await apiClient.get(`${this.endpoint}/${id}`);
    return data;
  }

  async create(dto: CreateArticleDTO): Promise<Article> {
    const { data } = await apiClient.post(this.endpoint, dto);
    return data;
  }

  async update(id: string, dto: Partial<CreateArticleDTO>): Promise<Article> {
    const { data } = await apiClient.patch(`${this.endpoint}/${id}`, dto);
    return data;
  }

  async delete(id: string): Promise<void> {
    await apiClient.delete(`${this.endpoint}/${id}`);
  }
}

export const articlesService = new ArticlesService();
```

#### B. Services de stockage

```typescript
// services/storage/secure.storage.ts
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

class SecureStorage {
  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
      // Repli pour le web
      localStorage.setItem(key, value);
      return;
    }
    await SecureStore.setItemAsync(key, value);
  }

  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      return localStorage.getItem(key);
    }
    return await SecureStore.getItemAsync(key);
  }

  async removeItem(key: string): Promise<void> {
    if (Platform.OS === 'web') {
      localStorage.removeItem(key);
      return;
    }
    await SecureStore.deleteItemAsync(key);
  }
}

export const secureStorage = new SecureStorage();
```

---

## Architecture de la navigation

### Patterns Expo Router

```typescript
// 1. Groupes de routes (layouts partagés)
app/
├── (auth)/
│   ├── _layout.tsx          # Layout d'authentification
│   ├── login.tsx
│   └── register.tsx
└── (tabs)/
    ├── _layout.tsx          # Layout des onglets
    ├── index.tsx
    └── profile.tsx

// 2. Routes dynamiques
app/
└── article/
    └── [id].tsx             # /article/123

// 3. Routes attrape-tout (catch-all)
app/
└── blog/
    └── [...slug].tsx        # /blog/2024/01/article

// 4. Routes modales
app/
├── _layout.tsx
└── modal.tsx                # Présenté en modale

// Types de navigation
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

type RootStackParamList = {
  '(tabs)': undefined;
  '(auth)': undefined;
  'article/[id]': { id: string };
  modal: { title: string };
};

type ArticleScreenProps = NativeStackScreenProps<RootStackParamList, 'article/[id]'>;

// Navigation typée
import { router } from 'expo-router';

router.push({ pathname: '/article/[id]', params: { id: '123' } });
router.back();
router.replace('/login');
```

---

## Code propre à chaque plateforme

### Organisation du Code Platform-Specific

```typescript
// Méthode 1 : Platform.select
import { Platform, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    ...Platform.select({
      ios: {
        paddingTop: 20,
      },
      android: {
        paddingTop: 0,
      },
      default: {
        paddingTop: 10,
      },
    }),
  },
});

// Méthode 2 : extensions de fichiers
// Button.ios.tsx
export const Button = () => <IOSButton />;

// Button.android.tsx
export const Button = () => <AndroidButton />;

// Button.tsx (fallback)
export const Button = () => <DefaultButton />;

// Méthode 3 : test de la plateforme
if (Platform.OS === 'ios') {
  // Spécifique à iOS
} else if (Platform.OS === 'android') {
  // Spécifique à Android
}

// Méthode 4 : version de la plateforme
if (Platform.OS === 'android' && Platform.Version >= 23) {
  // Android API 23+
}
```

---

## Organisation des modules natifs

```typescript
// src/modules/
├── camera/
│   ├── NativeCameraModule.ts    # Spec Codegen (TurboModule)
│   ├── CameraModule.ios.ts      # Implémentation iOS
│   └── CameraModule.android.ts  # Implémentation Android
└── biometrics/
    ├── BiometricsModule.ts
    ├── BiometricsModule.ios.ts
    └── BiometricsModule.android.ts

// Exemple de wrapper
// modules/camera/NativeCameraModule.ts (spec Codegen)
import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

export interface Spec extends TurboModule {
  takePicture(): Promise<string>;
  hasPermission(): Promise<boolean>;
  requestPermission(): Promise<boolean>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('CameraModule');

// Usage
import CameraModule from '@/modules/camera/NativeCameraModule';

const takePicture = async () => {
  const hasPermission = await CameraModule.hasPermission();
  if (!hasPermission) {
    const granted = await CameraModule.requestPermission();
    if (!granted) return;
  }
  const photoUri = await CameraModule.takePicture();
  return photoUri;
};
```

---

## Best Practices Architecture

### 1. Injection de dépendances

```typescript
// ✅ BON: Injection de dépendances
interface StorageService {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
}

class UserRepository {
  constructor(private storage: StorageService) {}

  async getUser(): Promise<User | null> {
    const data = await this.storage.get('user');
    return data ? JSON.parse(data) : null;
  }
}

// Usage
const repository = new UserRepository(mmkvStorage);

// ❌ MAUVAIS: Dépendance hard-coded
class UserRepository {
  async getUser() {
    const data = await mmkvStorage.get('user'); // Couplage fort
    return data ? JSON.parse(data) : null;
  }
}
```

### 2. Pattern Repository

```typescript
// features/articles/repositories/articles.repository.ts
import { articlesService } from '../services/articles.service';
import { articlesStorage } from '../services/articles.storage';

class ArticlesRepository {
  async getArticles(filters?: ArticleFilters): Promise<Article[]> {
    try {
      // Essayer d'abord l'API
      const articles = await articlesService.getAll(filters);
      // Mettre en cache localement
      await articlesStorage.saveArticles(articles.data);
      return articles.data;
    } catch (error) {
      // Repli sur le stockage local
      return await articlesStorage.getArticles();
    }
  }

  async getArticleById(id: string): Promise<Article | null> {
    // Essayer d'abord le cache
    const cached = await articlesStorage.getArticleById(id);
    if (cached) return cached;

    // Récupérer depuis l'API
    const article = await articlesService.getById(id);
    await articlesStorage.saveArticle(article);
    return article;
  }
}

export const articlesRepository = new ArticlesRepository();
```

### 3. Pattern Adapter

```typescript
// Pour adapter des APIs externes
interface ArticleDTO {
  id: number;
  post_title: string;
  post_content: string;
  author_name: string;
}

interface Article {
  id: string;
  title: string;
  content: string;
  author: string;
}

class ArticleAdapter {
  static toArticle(dto: ArticleDTO): Article {
    return {
      id: String(dto.id),
      title: dto.post_title,
      content: dto.post_content,
      author: dto.author_name,
    };
  }

  static toDTO(article: Article): ArticleDTO {
    return {
      id: Number(article.id),
      post_title: article.title,
      post_content: article.content,
      author_name: article.author,
    };
  }
}
```

---

## Exemples Complets

### Exemple Feature Complète: Articles

```typescript
// 1. Types
// features/articles/types/Article.types.ts
export interface Article {
  id: string;
  title: string;
  content: string;
  authorId: string;
  tags: string[];
  publishedAt: Date;
}

// 2. Service API
// features/articles/services/articles.service.ts
class ArticlesService {
  async getAll(): Promise<Article[]> {
    const { data } = await apiClient.get('/articles');
    return data;
  }
}
export const articlesService = new ArticlesService();

// 3. Service de stockage
// features/articles/services/articles.storage.ts
class ArticlesStorage {
  async saveArticles(articles: Article[]): Promise<void> {
    await mmkvStorage.setItem('articles', JSON.stringify(articles));
  }

  async getArticles(): Promise<Article[]> {
    const data = await mmkvStorage.getItem('articles');
    return data ? JSON.parse(data) : [];
  }
}
export const articlesStorage = new ArticlesStorage();

// 4. Repository
// features/articles/repositories/articles.repository.ts
class ArticlesRepository {
  async getArticles(): Promise<Article[]> {
    try {
      const articles = await articlesService.getAll();
      await articlesStorage.saveArticles(articles);
      return articles;
    } catch {
      return await articlesStorage.getArticles();
    }
  }
}
export const articlesRepository = new ArticlesRepository();

// 5. Hook
// features/articles/hooks/useArticles.ts
export const useArticles = () => {
  return useQuery({
    queryKey: ['articles'],
    queryFn: () => articlesRepository.getArticles(),
  });
};

// 6. Component
// features/articles/components/ArticleCard/ArticleCard.tsx
interface ArticleCardProps {
  article: Article;
}

export const ArticleCard = ({ article }: ArticleCardProps) => {
  return (
    <Card onPress={() => router.push(`/article/${article.id}`)}>
      <Text style={styles.title}>{article.title}</Text>
      <Text style={styles.content}>{article.content}</Text>
    </Card>
  );
};

// 7. Screen
// app/(tabs)/articles.tsx
export default function ArticlesScreen() {
  const { data: articles, isLoading } = useArticles();

  if (isLoading) return <LoadingSpinner />;

  return (
    <FlatList
      data={articles}
      renderItem={({ item }) => <ArticleCard article={item} />}
      keyExtractor={(item) => item.id}
    />
  );
}
```

---

## Checklist Architecture

**Avant d'implémenter une feature**:

- [ ] Feature folder créé dans features/
- [ ] Types définis dans types/
- [ ] Service API créé dans services/
- [ ] Storage service si nécessaire
- [ ] Repository si logique complexe
- [ ] Hook custom créé dans hooks/
- [ ] Components UI dans components/
- [ ] Screen dans app/
- [ ] Navigation configurée
- [ ] Tests unitaires
- [ ] Documentation

---

**L'architecture est la fondation de la maintenabilité. Investissez du temps dès le début.**

---

## Activation de la New Architecture (Expo SDK 52+)

| Type de projet | Activation |
|--------------|-----------|
| **Nouveau projet (Expo SDK 52+)** | New Architecture **activée** par défaut. |
| **Projet existant (bare RN 0.88)** | La New Architecture est la seule depuis RN 0.82 : `newArchEnabled=false` / `RCT_NEW_ARCH_ENABLED=0` sont ignorés. |

> Expo SDK 52+ est livré avec la New Architecture activée par défaut. `npx create-expo-app` génère des projets où JSI, TurboModules et Fabric sont actifs d'emblée.
