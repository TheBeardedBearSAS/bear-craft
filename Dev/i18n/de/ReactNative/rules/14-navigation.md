# Navigation - Expo Router

## Introduction

Expo Router ist das empfohlene Navigationssystem für Expo und basiert auf dateibasiertem Routing (wie Next.js).

> **Expo SDK 58:** Der Kern von Expo Router wurde überarbeitet. Bei eigenen Navigatoren oder Imports aus `expo-router/react-navigation` wurden einige APIs verschoben oder entfernt (Migrationsleitfaden SDK 57 auf 58); `withLayoutContext` ist zugunsten von `integrateWithRouter` veraltet. Quelle: [Expo SDK 58](https://expo.dev/changelog/sdk-58).

---

## Installation und Einrichtung

### Installation

```bash
npx create-expo-app my-app --template blank-typescript
cd my-app
npx expo install expo-router react-native-safe-area-context react-native-screens expo-linking expo-constants expo-status-bar
```

### Configuration

```json
// package.json
{
  "main": "expo-router/entry"
}
```

```json
// app.json
{
  "expo": {
    "scheme": "myapp",
    "plugins": ["expo-router"]
  }
}
```

---

## Dateibasiertes Routing

### Grundstruktur

```
app/
├── _layout.tsx              # Root-Layout
├── index.tsx                # Startbildschirm (/)
├── about.tsx                # Info-Bildschirm (/about)
├── profile.tsx              # Profilbildschirm (/profile)
└── article/
    └── [id].tsx            # Dynamische Route (/article/123)
```

### Root-Layout

```typescript
// app/_layout.tsx
import { Stack } from 'expo-router';
import { QueryProvider } from '@/providers/QueryProvider';

export default function RootLayout() {
  return (
    <QueryProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen 
          name="modal" 
          options={{ 
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }} 
        />
      </Stack>
    </QueryProvider>
  );
}
```

---

## Routengruppen

### Tab-Navigation

```
app/
├── _layout.tsx
└── (tabs)/
    ├── _layout.tsx          # Tabs-Layout
    ├── index.tsx            # Home-Tab
    ├── explore.tsx          # Entdecken-Tab
    └── profile.tsx          # Profil-Tab
```

```typescript
// app/(tabs)/_layout.tsx
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#007AFF',
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="compass" size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color as string} />
          ),
        }}
      />
    </Tabs>
  );
}
```

### Auth-Gruppe

```
app/
├── _layout.tsx
├── (tabs)/
└── (auth)/
    ├── _layout.tsx          # Auth-Layout
    ├── login.tsx            # /login
    └── register.tsx         # /register
```

```typescript
// app/(auth)/_layout.tsx
import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerBackTitle: 'Back',
      }}
    >
      <Stack.Screen 
        name="login" 
        options={{ title: 'Login' }} 
      />
      <Stack.Screen 
        name="register" 
        options={{ title: 'Register' }} 
      />
    </Stack>
  );
}
```

---

## Dynamische Routen

### Ein einzelner Parameter

```typescript
// app/article/[id].tsx
import { useLocalSearchParams } from 'expo-router';

export default function ArticleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const { data: article } = useArticle(id);

  return (
    <View>
      <Text>{article?.title}</Text>
    </View>
  );
}

// Navigieren: router.push('/article/123')
// URL: /article/123
```

### Mehrere Parameter

```typescript
// app/user/[userId]/post/[postId].tsx
import { useLocalSearchParams } from 'expo-router';

export default function PostScreen() {
  const { userId, postId } = useLocalSearchParams<{
    userId: string;
    postId: string;
  }>();

  return <Text>User {userId}, Post {postId}</Text>;
}

// Navigieren: router.push('/user/42/post/100')
// URL: /user/42/post/100
```

### Catch-all-Routen

```typescript
// app/blog/[...slug].tsx
import { useLocalSearchParams } from 'expo-router';

export default function BlogScreen() {
  const { slug } = useLocalSearchParams<{ slug: string[] }>();

  // slug = ['2024', '01', 'my-article']
  const path = slug.join('/');

  return <Text>{path}</Text>;
}

// Navigieren: router.push('/blog/2024/01/my-article')
// URL: /blog/2024/01/my-article
```

---

## Navigations-API

### Programmatische Navigation

```typescript
import { router } from 'expo-router';

// Push (auf den Stack legen)
router.push('/article/123');

// Replace (aktuellen Screen ersetzen)
router.replace('/login');

// Zurückgehen
router.back();

// Kann man zurückgehen?
if (router.canGoBack()) {
  router.back();
} else {
  router.replace('/');
}

// Mit Parametern navigieren
router.push({
  pathname: '/article/[id]',
  params: { id: '123', source: 'home' },
});

// Query params
router.push('/search?q=react&category=tech');
```

### useRouter-Hook

```typescript
import { useRouter } from 'expo-router';

const MyComponent = () => {
  const router = useRouter();

  const handleNavigate = () => {
    router.push('/profile');
  };

  return <Button onPress={handleNavigate}>Profile</Button>;
};
```

### useNavigation-Hook

```typescript
import { useNavigation } from 'expo-router';

const MyComponent = () => {
  const navigation = useNavigation();

  useEffect(() => {
    navigation.setOptions({
      title: 'Custom Title',
      headerRight: () => <Button title="Save" />,
    });
  }, [navigation]);

  return <View />;
};
```

---

## Deep Linking

### Configuration

```json
// app.json
{
  "expo": {
    "scheme": "myapp",
    "ios": {
      "bundleIdentifier": "com.myapp",
      "associatedDomains": ["applinks:myapp.com"]
    },
    "android": {
      "package": "com.myapp",
      "intentFilters": [
        {
          "action": "VIEW",
          "autoVerify": true,
          "data": [
            {
              "scheme": "https",
              "host": "myapp.com"
            }
          ],
          "category": ["BROWSABLE", "DEFAULT"]
        }
      ]
    }
  }
}
```

### Deep Links verarbeiten

```typescript
// app/article/[id].tsx
import { useLocalSearchParams, useGlobalSearchParams } from 'expo-router';

export default function ArticleScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const globalParams = useGlobalSearchParams();

  // Beides funktioniert:
  // myapp://article/123
  // https://myapp.com/article/123

  return <Text>Article {params.id}</Text>;
}
```

---

## Modale Screens

```typescript
// app/_layout.tsx
<Stack>
  <Stack.Screen name="index" />
  <Stack.Screen 
    name="modal" 
    options={{ 
      presentation: 'modal',
      animation: 'slide_from_bottom',
      headerShown: true,
      headerTitle: 'Modal',
    }} 
  />
</Stack>

// app/modal.tsx
export default function ModalScreen() {
  return (
    <View>
      <Text>I'm a modal</Text>
      <Button onPress={() => router.back()}>Close</Button>
    </View>
  );
}

// Modal öffnen
router.push('/modal');
```

---

## Geschützte Routen

```typescript
// app/_layout.tsx
import { Redirect, Stack } from 'expo-router';
import { useAuthStore } from '@/stores/auth.store';

export default function RootLayout() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  // Zum Login weiterleiten, falls nicht angemeldet
  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}

// Oder Schutz pro Screen
// app/profile.tsx
export default function ProfileScreen() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  return <View>{/* Profile content */}</View>;
}
```

---

## Typsichere Navigation

```typescript
// types/navigation.types.ts
export type RootStackParamList = {
  '(tabs)': undefined;
  '(auth)': undefined;
  'article/[id]': { id: string };
  'user/[userId]/post/[postId]': { userId: string; postId: string };
  modal: { title: string };
};

// Usage
import { router } from 'expo-router';

// Typsichere Navigation
const navigateToArticle = (id: string) => {
  router.push({
    pathname: '/article/[id]',
    params: { id },
  });
};
```

---

## Navigationsmuster

### 1. Bottom Tabs mit Stack

```
app/
├── _layout.tsx
└── (tabs)/
    ├── _layout.tsx
    ├── home/
    │   ├── _layout.tsx
    │   ├── index.tsx        # Home-Liste
    │   └── [id].tsx         # Home-Detail
    └── profile/
        ├── _layout.tsx
        ├── index.tsx        # Profile
        └── settings.tsx     # Settings
```

### 2. Drawer-Navigation

```typescript
// expo-router mit dem Drawer von react-navigation verwenden
import { Drawer } from 'expo-router/drawer';

export default function DrawerLayout() {
  return (
    <Drawer>
      <Drawer.Screen name="home" options={{ title: 'Home' }} />
      <Drawer.Screen name="settings" options={{ title: 'Settings' }} />
    </Drawer>
  );
}
```

### 3. Onboarding-Ablauf

```
app/
├── _layout.tsx
└── (onboarding)/
    ├── _layout.tsx
    ├── step1.tsx
    ├── step2.tsx
    └── step3.tsx
```

---

## Screen-Optionen

```typescript
// Optionen pro Screen
export default function ArticleScreen() {
  return <View />;
}

// Optionen exportieren
export const options = {
  title: 'Article',
  headerShown: true,
  headerRight: () => <ShareButton />,
  headerBackTitle: 'Back',
};

// Oder useNavigation verwenden
const ArticleScreen = () => {
  const navigation = useNavigation();

  useEffect(() => {
    navigation.setOptions({
      title: 'Dynamic Title',
      headerStyle: { backgroundColor: '#007AFF' },
      headerTintColor: '#fff',
    });
  }, [navigation]);

  return <View />;
};
```

---

## Best Practices

### 1. Nach Feature organisieren

```
app/
├── (tabs)/
│   ├── home/
│   │   ├── index.tsx
│   │   └── [id].tsx
│   ├── articles/
│   │   ├── index.tsx
│   │   └── [id].tsx
│   └── profile/
│       ├── index.tsx
│       └── settings.tsx
```

### 2. Routengruppen verwenden

```
app/
├── (public)/        # Öffentliche Routen
├── (protected)/     # Geschützte Routen
└── (modal)/         # Modale Screens
```

### 3. Alle Parameter typisieren

```typescript
const { id } = useLocalSearchParams<{ id: string }>();
```

---

## React Navigation 7 (bare RN)

> Dieser Abschnitt behandelt Projekte **ohne Expo Router**: bare React Native (RN CLI) oder Expo-Projekte, die manuelle Navigation gewählt haben. Expo Router bleibt für neue Expo-Projekte empfohlen. React Navigation 7 ist die Standardbibliothek für bare RN Navigation.

### Installation (bare RN)

```bash
# Core-Abhängigkeiten
npm install @react-navigation/native react-native-screens react-native-safe-area-context

# Navigatoren
npm install @react-navigation/native-stack          # Native Stack (empfohlen)
npm install @react-navigation/bottom-tabs           # Bottom Tabs
npm install @react-navigation/drawer                # Drawer
npm install react-native-gesture-handler react-native-reanimated  # für Drawer erforderlich

# iOS
cd ios && pod install
```

### Stack Navigator (nativ)

```typescript
// navigation/AppNavigator.tsx
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeScreen } from '../screens/HomeScreen';
import { DetailScreen } from '../screens/DetailScreen';

export type RootStackParamList = {
  Home: undefined;
  Detail: { id: string; title: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: { backgroundColor: '#007AFF' },
          headerTintColor: '#fff',
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Startseite' }} />
        <Stack.Screen
          name="Detail"
          component={DetailScreen}
          options={({ route }) => ({ title: route.params.title })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
```

### Von einem Screen navigieren

```typescript
// screens/HomeScreen.tsx
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  return (
    <View>
      <Button
        title="Detail anzeigen"
        onPress={() =>
          navigation.navigate('Detail', { id: '42', title: 'Mein Artikel' })
        }
      />
    </View>
  );
}
```

### Bottom Tab Navigator

```typescript
// navigation/TabNavigator.tsx
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from '@react-native-vector-icons/ionicons';

export type TabParamList = {
  Home: undefined;
  Search: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<TabParamList>();

export function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, React.ComponentProps<typeof Ionicons>['name']> = {
            Home: 'home',
            Search: 'search',
            Profile: 'person',
          };
          return <Ionicons name={icons[route.name]} size={size} color={color as string} />;
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Search" component={SearchScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
```

### Drawer Navigator

```typescript
// navigation/DrawerNavigator.tsx
import { createDrawerNavigator } from '@react-navigation/drawer';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

const Drawer = createDrawerNavigator();

export function DrawerNavigator() {
  return (
    // GestureHandlerRootView ist für den Drawer erforderlich
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Drawer.Navigator
        initialRouteName="Home"
        screenOptions={{
          drawerStyle: { backgroundColor: '#f9f9f9', width: 240 },
          drawerActiveTintColor: '#007AFF',
        }}
      >
        <Drawer.Screen name="Home" component={HomeScreen} options={{ title: 'Startseite' }} />
        <Drawer.Screen name="Settings" component={SettingsScreen} options={{ title: 'Einstellungen' }} />
      </Drawer.Navigator>
    </GestureHandlerRootView>
  );
}
```

### Stack + verschachtelte Tabs (häufiges Muster)

```typescript
const RootStack = createNativeStackNavigator();

export function RootNavigator() {
  return (
    <NavigationContainer>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        <RootStack.Screen name="MainTabs" component={TabNavigator} />
        <RootStack.Screen
          name="Detail"
          component={DetailScreen}
          options={{ headerShown: true, presentation: 'modal' }}
        />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
```

### Neuerungen in React Navigation 7

| Feature | Beschreibung |
|---------|-------------|
| **Static API** | Deklarative Navigator-Konfiguration (Alternative zu JSX-Navigatoren) |
| **Verbessertes TypeScript** | Automatische Typinferenz durch `createStaticNavigation` |
| **Native Bottom Tabs** | Natives TabView/BottomNavigationView-Wrapping (weniger Bridge-Overhead) |
| **Vereinfachte Hooks** | `useNavigation`, `useRoute`, `useFocusEffect` — stabile, schlanke API |

---

## Navigations-Checkliste

- [ ] Expo Router konfiguriert (Expo-Projekte)
- [ ] React Navigation 7 installiert (bare RN Projekte)
- [ ] Dateibasiertes Routing verwendet (Expo Router)
- [ ] Route-Gruppen organisiert
- [ ] Deep Linking konfiguriert
- [ ] Geschützte Routen implementiert
- [ ] Navigationstypen definiert (`RootStackParamList`)
- [ ] Modal-Screens konfiguriert
- [ ] Tab-Navigation
- [ ] Zurück-Navigation behandelt
- [ ] `GestureHandlerRootView` im Root, wenn Drawer verwendet wird

---

**Expo Router: Einfach, leistungsstark, typsicher.**
