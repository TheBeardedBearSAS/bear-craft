# React Native Architektur – Prinzipien und Aufbau

## Einleitung

Dieses Dokument beschreibt die empfohlene Architektur für React-Native-Anwendungen mit TypeScript und Expo, gestützt auf die Best Practices der Branche.

---

## Architekturprinzipien

### 1. Clean Architecture

Die Anwendung ist in **Schichten** mit klaren Verantwortlichkeiten organisiert:

```
┌─────────────────────────────────────┐
│      PRESENTATION LAYER             │  <- UI-Komponenten, Screens
├─────────────────────────────────────┤
│      APPLICATION LAYER              │  <- Hooks, State Management
├─────────────────────────────────────┤
│      DOMAIN LAYER                   │  <- Geschäftslogik, Typen
├─────────────────────────────────────┤
│      DATA LAYER                     │  <- API, Storage, Services
└─────────────────────────────────────┘
```

**Abhängigkeitsregeln**:
- Obere Schichten dürfen von unteren Schichten abhängen
- Untere Schichten DÜRFEN NICHT von oberen Schichten abhängen
- Jede Schicht hat eine einzige, klar umrissene Verantwortlichkeit

### 2. Feature-basierte Organisation

Organisation nach **fachlichem Feature** statt nach technischem Typ:

```typescript
// ✅ GUT: Feature-based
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

// ❌ SCHLECHT: Type-based
screens/
components/
hooks/
types/
```

### 3. Trennung der Verantwortlichkeiten

Jede Datei, Funktion und Komponente hat **EINE Verantwortlichkeit**:

```typescript
// ✅ GUT: Klare Trennung
// Button.tsx - Darstellung
export const Button = ({ onPress, children }) => (
  <Pressable onPress={onPress}>{children}</Pressable>
);

// useLogin.ts - Logik
export const useLogin = () => {
  const login = (credentials) => { /* logic */ };
  return { login };
};

// ❌ SCHLECHT: Alles vermischt
export const LoginButton = () => {
  const [loading, setLoading] = useState(false);
  const handleLogin = async () => {
    setLoading(true);
    const response = await fetch('/api/login');
    // Logik und UI vermischt
  };
  return <Pressable onPress={handleLogin}>Login</Pressable>;
};
```

---

## Ordnerstruktur

### Gesamtübersicht

```
my-app/
├── src/
│   ├── app/                         # Expo Router (App Router)
│   │   ├── (auth)/                  # Auth-Gruppe (gemeinsames Layout)
│   │   │   ├── login.tsx
│   │   │   ├── register.tsx
│   │   │   └── _layout.tsx
│   │   ├── (tabs)/                  # Tabs-Gruppe (Tab-Navigation)
│   │   │   ├── index.tsx            # Home-Tab
│   │   │   ├── profile.tsx          # Profil-Tab
│   │   │   ├── settings.tsx         # Einstellungs-Tab
│   │   │   └── _layout.tsx          # Tabs-Layout
│   │   ├── article/
│   │   │   └── [id].tsx             # Dynamische Route
│   │   ├── modal.tsx                # Modaler Screen
│   │   ├── _layout.tsx              # Root-Layout
│   │   └── +not-found.tsx           # 404-Screen
│   │
│   ├── components/                  # Wiederverwendbare Komponenten
│   │   ├── ui/                      # UI-Basiskomponenten
│   │   │   ├── Button/
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Button.styles.ts
│   │   │   │   ├── Button.test.tsx
│   │   │   │   └── index.ts
│   │   │   ├── Input/
│   │   │   ├── Card/
│   │   │   └── index.ts
│   │   ├── forms/                   # Formularkomponenten
│   │   │   ├── LoginForm/
│   │   │   ├── ProfileForm/
│   │   │   └── index.ts
│   │   ├── layout/                  # Layout-Komponenten
│   │   │   ├── Container/
│   │   │   ├── SafeArea/
│   │   │   └── index.ts
│   │   └── shared/                  # Gemeinsam genutzte Komponenten
│   │       ├── Header/
│   │       ├── Footer/
│   │       └── index.ts
│   │
│   ├── features/                    # Features nach Fachbereich
│   │   ├── auth/
│   │   │   ├── components/          # Auth-spezifische Komponenten
│   │   │   │   ├── SocialLoginButtons/
│   │   │   │   └── PasswordStrength/
│   │   │   ├── hooks/               # Auth-Hooks
│   │   │   │   ├── useAuth.ts
│   │   │   │   ├── useLogin.ts
│   │   │   │   └── useRegister.ts
│   │   │   ├── services/            # Auth-Services
│   │   │   │   ├── auth.service.ts
│   │   │   │   └── token.service.ts
│   │   │   ├── stores/              # Verwaltung des Auth-States
│   │   │   │   └── auth.store.ts
│   │   │   ├── types/               # Auth-Typen
│   │   │   │   └── Auth.types.ts
│   │   │   └── utils/               # Auth-Utilities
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
│   ├── hooks/                       # Globale/gemeinsame Hooks
│   │   ├── useAppState.ts           # App-Status (Vordergrund/Hintergrund)
│   │   ├── useKeyboard.ts           # Tastaturstatus
│   │   ├── useOrientation.ts        # Geräteausrichtung
│   │   ├── useNetworkStatus.ts      # Netzwerkverbindung
│   │   └── index.ts
│   │
│   ├── services/                    # Globale Services
│   │   ├── api/                     # API-Services
│   │   │   ├── client.ts            # API-Client (Axios)
│   │   │   ├── interceptors.ts      # Request-/Response-Interceptors
│   │   │   ├── endpoints.ts         # Konstanten der API-Endpunkte
│   │   │   └── index.ts
│   │   ├── storage/                 # Storage-Services
│   │   │   ├── mmkv.storage.ts      # MMKV-Speicher
│   │   │   ├── secure.storage.ts    # Sicherer Speicher
│   │   │   └── index.ts
│   │   ├── analytics/               # Analytics-Service
│   │   │   ├── analytics.service.ts
│   │   │   └── events.ts
│   │   ├── notifications/           # Benachrichtigungs-Service
│   │   │   └── push.service.ts
│   │   └── location/                # Standort-Service
│   │       └── location.service.ts
│   │
│   ├── stores/                      # Globales State Management
│   │   ├── app.store.ts             # Globaler App-State
│   │   ├── theme.store.ts           # Theme-State
│   │   └── index.ts
│   │
│   ├── navigation/                  # Navigationskonfiguration
│   │   ├── types.ts                 # Navigationstypen
│   │   ├── linking.ts               # Deep-Linking-Konfiguration
│   │   └── index.ts
│   │
│   ├── utils/                       # Hilfsfunktionen
│   │   ├── date.utils.ts
│   │   ├── string.utils.ts
│   │   ├── number.utils.ts
│   │   ├── validation.utils.ts
│   │   └── index.ts
│   │
│   ├── constants/                   # Konstanten
│   │   ├── app.constants.ts
│   │   ├── api.constants.ts
│   │   ├── storage.constants.ts
│   │   └── index.ts
│   │
│   ├── types/                       # Globale Typen
│   │   ├── global.types.ts
│   │   ├── api.types.ts
│   │   ├── navigation.types.ts
│   │   └── index.ts
│   │
│   ├── config/                      # Konfiguration
│   │   ├── env.ts                   # Umgebungsvariablen
│   │   ├── app.config.ts            # App-Konfiguration
│   │   └── index.ts
│   │
│   ├── theme/                       # Theme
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
├── .expo/                           # Von Expo generiert
├── .husky/                          # Git-Hooks
├── node_modules/
├── app.json                         # Expo-App-Konfiguration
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

## Details zu den Schichten

### 1. Präsentationsschicht (UI)

#### A. App Router (Expo Router)

**Neue dateibasierte Routing-Architektur**:

```typescript
// src/app/_layout.tsx - Root-Layout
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

// src/app/(tabs)/_layout.tsx - Tabs-Layout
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

// src/app/(tabs)/index.tsx - Home-Screen
export default function HomeScreen() {
  return <HomeView />;
}

// src/app/article/[id].tsx - Dynamische Route
import { useLocalSearchParams } from 'expo-router';

export default function ArticleScreen() {
  const { id } = useLocalSearchParams();
  return <ArticleDetail id={id} />;
}
```

**Vorteile von Expo Router**:
- Dateibasiertes Routing (wie Next.js)
- Typsichere Navigation
- Automatisches Deep Linking
- SEO-freundlich (Expo Web)
- Gemeinsame Layouts
- Vereinfachte verschachtelte Navigation

#### B. Komponenten

**Hierarchische Organisation**:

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

**Komponententypen**:

1. **UI-Komponenten** (einfach/präsentational):
   - Keine Geschäftslogik
   - Über Props gesteuert
   - Hochgradig wiederverwendbar
   - Leicht testbar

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

2. **Smart Components** (Container):
   - Mit dem State verbunden
   - Enthalten die Geschäftslogik
   - Verwenden Hooks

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

3. **Compound Components**:
   - Zusammengesetzte Komponenten
   - Intuitive API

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

// Verwendung:
<Form onSubmit={handleSubmit}>
  <Form.Field label="Email">
    <Input name="email" />
  </Form.Field>
  <Form.Submit>Submit</Form.Submit>
</Form>
```

---

### 2. Anwendungsschicht (Logik)

#### A. Custom Hooks

**Wiederverwendbare Logik kapseln**:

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

// Verwendung in der Komponente:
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

**Gängige Hook-Muster**:

```typescript
// 1. Hook zum Laden von Daten
export const useArticles = (filters?: ArticleFilters) => {
  return useQuery({
    queryKey: ['articles', filters],
    queryFn: () => articlesService.getAll(filters),
  });
};

// 2. Mutations-Hook
export const useCreateArticle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: articlesService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['articles'] });
    },
  });
};

// 3. Plattformspezifischer Hook
export const usePlatform = () => {
  const isIOS = Platform.OS === 'ios';
  const isAndroid = Platform.OS === 'android';
  const isWeb = Platform.OS === 'web';

  return { isIOS, isAndroid, isWeb };
};

// 4. Hook für Geräteinformationen
export const useDeviceInfo = () => {
  const { width, height } = useWindowDimensions();
  const isTablet = width > 768;
  const isLandscape = width > height;

  return { width, height, isTablet, isLandscape };
};

// 5. Tastatur-Hook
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

**Mehrstufige Architektur**:

```typescript
// 1. Lokaler State (useState, useReducer)
// Für State, der auf eine Komponente beschränkt ist
const [count, setCount] = useState(0);

// 2. URL-State (Expo Router)
// Für State, der mit der URL synchronisiert ist
const { id, filter } = useLocalSearchParams<{ id: string; filter: string }>();

// 3. Server State (React Query)
// Für Serverdaten mit Cache
const { data } = useQuery({
  queryKey: ['user', userId],
  queryFn: () => fetchUser(userId),
});

// 4. Globaler State (Zustand)
// Für globalen clientseitigen State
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

// 5. Persistenter State (MMKV)
// Für performante Speicherung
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

### 3. Domänenschicht (Geschäftslogik)

#### Typen und Interfaces

**Organisation der Typen**:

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

### 4. Datenschicht

#### A. API-Services

**Organisation der API-Services**:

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
  // Request-Interceptor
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

  // Response-Interceptor
  instance.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;

      // Logik zur Token-Erneuerung
      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;

        try {
          const newToken = await tokenService.refreshToken();
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return instance(originalRequest);
        } catch (refreshError) {
          // Weiterleitung zum Login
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

#### B. Storage-Services

```typescript
// services/storage/secure.storage.ts
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

class SecureStorage {
  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
      // Fallback für Web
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

## Navigationsarchitektur

### Muster für Expo Router

```typescript
// 1. Gruppenrouten (gemeinsame Layouts)
app/
├── (auth)/
│   ├── _layout.tsx          # Auth-Layout
│   ├── login.tsx
│   └── register.tsx
└── (tabs)/
    ├── _layout.tsx          # Tabs-Layout
    ├── index.tsx
    └── profile.tsx

// 2. Dynamische Routen
app/
└── article/
    └── [id].tsx             # /article/123

// 3. Catch-all-Routen
app/
└── blog/
    └── [...slug].tsx        # /blog/2024/01/article

// 4. Modale Routen
app/
├── _layout.tsx
└── modal.tsx                # Wird als Modal dargestellt

// Navigationstypen
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

type RootStackParamList = {
  '(tabs)': undefined;
  '(auth)': undefined;
  'article/[id]': { id: string };
  modal: { title: string };
};

type ArticleScreenProps = NativeStackScreenProps<RootStackParamList, 'article/[id]'>;

// Typsichere Navigation
import { router } from 'expo-router';

router.push({ pathname: '/article/[id]', params: { id: '123' } });
router.back();
router.replace('/login');
```

---

## Plattformspezifischer Code

### Organisation des plattformspezifischen Codes

```typescript
// Methode 1: Platform.select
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

// Methode 2: Dateiendungen
// Button.ios.tsx
export const Button = () => <IOSButton />;

// Button.android.tsx
export const Button = () => <AndroidButton />;

// Button.tsx (fallback)
export const Button = () => <DefaultButton />;

// Methode 3: Plattformprüfung
if (Platform.OS === 'ios') {
  // iOS-spezifisch
} else if (Platform.OS === 'android') {
  // Android-spezifisch
}

// Methode 4: Plattformversion
if (Platform.OS === 'android' && Platform.Version >= 23) {
  // Android API 23+
}
```

---

## Organisation nativer Module

```typescript
// src/modules/
├── camera/
│   ├── NativeCameraModule.ts    # Codegen-Spec (TurboModule)
│   ├── CameraModule.ios.ts      # iOS-Implementierung
│   └── CameraModule.android.ts  # Android-Implementierung
└── biometrics/
    ├── BiometricsModule.ts
    ├── BiometricsModule.ios.ts
    └── BiometricsModule.android.ts

// Beispiel-Wrapper
// modules/camera/NativeCameraModule.ts (Codegen-Spec)
import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

export interface Spec extends TurboModule {
  takePicture(): Promise<string>;
  hasPermission(): Promise<boolean>;
  requestPermission(): Promise<boolean>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('CameraModule');

// Verwendung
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

## Best Practices der Architektur

### 1. Dependency Injection

```typescript
// ✅ GUT: Dependency Injection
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

// Verwendung
const repository = new UserRepository(mmkvStorage);

// ❌ SCHLECHT: Fest verdrahtete Abhängigkeit
class UserRepository {
  async getUser() {
    const data = await mmkvStorage.get('user'); // Enge Kopplung
    return data ? JSON.parse(data) : null;
  }
}
```

### 2. Repository-Muster

```typescript
// features/articles/repositories/articles.repository.ts
import { articlesService } from '../services/articles.service';
import { articlesStorage } from '../services/articles.storage';

class ArticlesRepository {
  async getArticles(filters?: ArticleFilters): Promise<Article[]> {
    try {
      // Zuerst die API versuchen
      const articles = await articlesService.getAll(filters);
      // Lokal zwischenspeichern
      await articlesStorage.saveArticles(articles.data);
      return articles.data;
    } catch (error) {
      // Fallback auf den lokalen Speicher
      return await articlesStorage.getArticles();
    }
  }

  async getArticleById(id: string): Promise<Article | null> {
    // Zuerst den Cache versuchen
    const cached = await articlesStorage.getArticleById(id);
    if (cached) return cached;

    // Von der API laden
    const article = await articlesService.getById(id);
    await articlesStorage.saveArticle(article);
    return article;
  }
}

export const articlesRepository = new ArticlesRepository();
```

### 3. Adapter-Muster

```typescript
// Zum Anpassen externer APIs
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

## Vollständige Beispiele

### Vollständiges Feature-Beispiel: Artikel

```typescript
// 1. Typen
// features/articles/types/Article.types.ts
export interface Article {
  id: string;
  title: string;
  content: string;
  authorId: string;
  tags: string[];
  publishedAt: Date;
}

// 2. API-Service
// features/articles/services/articles.service.ts
class ArticlesService {
  async getAll(): Promise<Article[]> {
    const { data } = await apiClient.get('/articles');
    return data;
  }
}
export const articlesService = new ArticlesService();

// 3. Storage-Service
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

// 6. Komponente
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

## Architektur-Checkliste

**Vor der Umsetzung eines Features**:

- [ ] Feature-Ordner in features/ angelegt
- [ ] Typen in types/ definiert
- [ ] API-Service in services/ erstellt
- [ ] Storage-Service bei Bedarf
- [ ] Repository bei komplexer Logik
- [ ] Custom Hook in hooks/ erstellt
- [ ] UI-Komponenten in components/
- [ ] Screen in app/
- [ ] Navigation konfiguriert
- [ ] Unit-Tests
- [ ] Dokumentation

---

**Die Architektur ist das Fundament der Wartbarkeit. Investieren Sie von Anfang an Zeit.**

---

## Aktivierung der New Architecture (Expo SDK 52+)

| Projekttyp | Aktivierung |
|--------------|-----------|
| **Neues Projekt (Expo SDK 52+)** | New Architecture standardmäßig **aktiviert**. |
| **Bestehendes Projekt (bare RN 0.88)** | Seit RN 0.82 gibt es nur noch die New Architecture: `newArchEnabled=false` / `RCT_NEW_ARCH_ENABLED=0` werden ignoriert. |

> Expo SDK 52+ wird mit standardmäßig aktivierter New Architecture ausgeliefert. `npx create-expo-app` erzeugt Projekte, in denen JSI, TurboModules und Fabric von Haus aus aktiv sind.
