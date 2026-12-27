# Optimisation des performances - React Native

## Introduction

Les performances sont critiques pour l'expérience utilisateur mobile. Target: **60 FPS** sur toutes les interactions.

---

## Moteur Hermes

> **Hermes est le moteur JavaScript PAR DÉFAUT depuis RN 0.70.** Il n'y a rien à activer. Depuis RN 0.84, c'est Hermes V1 (moteur réécrit) qui est livré par défaut. Supprimer toute configuration `enableHermes` ou `jsEngine: "hermes"` héritée — elle est obsolète.

### Hermes est le défaut — aucune configuration requise

| Version RN | Statut Hermes |
|------------|---------------|
| < 0.64 | Non disponible |
| 0.64–0.69 | Opt-in (flag manuel) |
| **0.70–0.83** | **Hermes par défaut** (moteur classique) |
| **0.84+** | **Hermes V1 par défaut** (moteur réécrit) |

```bash
# Vérifier que Hermes est actif (JS console de l'app)
console.log(HermesInternal?.getRuntimeProperties?.()?.['OSS Release Version']);
# Affiche ex: "for RN 0.85.0" si Hermes est actif
```

### Ce que Hermes V1 apporte (RN 0.84+)

Hermes V1 est un moteur entièrement réécrit par rapport à Hermes classique :

| Amélioration | Hermes classique | Hermes V1 |
|---|---|---|
| Démarrage app | référence | **−29%** |
| Utilisation mémoire | référence | **−38%** |
| Taille du bundle | référence | **−25%** |
| Pauses GC (Hades GC) | référence | **−73%** |

**Fonctionnalités de Hermes V1 :**
- Compilateur bytecode réécrit avec nouveau format
- JIT amélioré pour les patterns JavaScript modernes (React 19+)
- **Hades GC** : garbage collector concurrent (pas de gel UI pendant le GC)
- WebAssembly basique (expérimental)
- Meilleur support des patterns `async/await` intensifs

### Nettoyage des configurations obsolètes

```json
// ❌ OBSOLÈTE — à supprimer (RN 0.70+)
{
  "expo": {
    "jsEngine": "hermes",
    "android": { "enableHermes": true },
    "ios": { "jsEngine": "hermes" }
  }
}

// ✅ CORRECT — rien à configurer, Hermes V1 est actif par défaut
{
  "expo": {
    "name": "my-app"
  }
}
```

### Quand spécifier JSC explicitement (rare)

```json
// Cas exceptionnel : forcer JavaScriptCore (déconseillé)
// Raison valide : dépendance native incompatible avec Hermes V1
{
  "expo": {
    "jsEngine": "jsc"
  }
}
```

> **Règle :** ne jamais choisir JSC par défaut. Utiliser uniquement si une dépendance native ne supporte pas encore Hermes V1 et qu'il n'existe pas de version patchée.

---

## Optimisation de FlatList

### 1. Configuration optimale

```typescript
<FlatList
  data={items}
  renderItem={renderItem}
  keyExtractor={(item) => item.id}
  // Props de performance
  initialNumToRender={10} // Rendre 10 éléments au départ
  maxToRenderPerBatch={10} // Rendre 10 éléments par lot de défilement
  updateCellsBatchingPeriod={50} // Mise à jour toutes les 50 ms
  windowSize={5} // Rendre l'équivalent de 5 écrans d'éléments
  removeClippedSubviews={true} // Démonter les vues hors écran (Android)
  // Facultatif : getItemLayout quand la hauteur des éléments est connue
  getItemLayout={(data, index) => ({
    length: ITEM_HEIGHT,
    offset: ITEM_HEIGHT * index,
    index,
  })}
/>
```

### 2. RenderItem mémoïsé

```typescript
// ❌ MAUVAIS : Re-renders on every change
const ArticlesList = () => {
  const { data: articles } = useArticles();

  return (
    <FlatList
      data={articles}
      renderItem={({ item }) => (
        <View>
          <Text>{item.title}</Text>
          <Button onPress={() => navigate(item.id)}>View</Button>
        </View>
      )}
    />
  );
};

// ✅ BON: Memoized component
const ArticleCard = React.memo(({ article, onPress }: ArticleCardProps) => {
  return (
    <Pressable onPress={onPress}>
      <Text>{article.title}</Text>
    </Pressable>
  );
});

const ArticlesList = () => {
  const { data: articles } = useArticles();
  const navigation = useNavigation();

  const handlePress = useCallback(
    (id: string) => {
      navigation.navigate('ArticleDetail', { id });
    },
    [navigation]
  );

  const renderItem = useCallback(
    ({ item }: { item: Article }) => (
      <ArticleCard article={item} onPress={() => handlePress(item.id)} />
    ),
    [handlePress]
  );

  return (
    <FlatList
      data={articles}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
    />
  );
};
```

### 3. getItemLayout pour les hauteurs fixes

```typescript
const ITEM_HEIGHT = 100;

const getItemLayout = (data: any, index: number) => ({
  length: ITEM_HEIGHT,
  offset: ITEM_HEIGHT * index,
  index,
});

<FlatList
  data={items}
  renderItem={renderItem}
  getItemLayout={getItemLayout}
  // Permet de défiler instantanément vers n'importe quelle position
/>
```

---

## Optimisation des images

### 1. expo-image (Recommandé)

```bash
npx expo install expo-image
```

```typescript
// components/OptimizedImage.tsx
import { Image } from 'expo-image';

interface OptimizedImageProps {
  source: { uri: string };
  width?: number;
  height?: number;
  blurhash?: string;
}

export const OptimizedImage: FC<OptimizedImageProps> = ({
  source,
  width,
  height,
  blurhash = 'L6PZfSi_.AyE_3t7t7R**0o#DgR4', // Blurhash par défaut
}) => {
  return (
    <Image
      source={source}
      style={{ width, height }}
      placeholder={blurhash}
      contentFit="cover"
      transition={200}
      cachePolicy="memory-disk" // Cache en mémoire et sur disque
    />
  );
};
```

### 2. Redimensionnement des images

```typescript
// Redimensionner les images avant l'envoi
import * as ImageManipulator from 'expo-image-manipulator';

const resizeImage = async (uri: string, maxWidth: number = 1024) => {
  const manipResult = await ImageManipulator.manipulateAsync(
    uri,
    [{ resize: { width: maxWidth } }],
    { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
  );

  return manipResult.uri;
};

// Usage
const handleImagePick = async () => {
  const result = await ImagePicker.launchImageLibraryAsync();
  if (!result.canceled) {
    const resizedUri = await resizeImage(result.assets[0].uri);
    uploadImage(resizedUri);
  }
};
```

### 3. Chargement différé des images

```typescript
const ArticleCard = ({ article }: ArticleCardProps) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <View
      onLayout={(e) => {
        // Charger l'image quand le composant devient visible
        setIsVisible(true);
      }}
    >
      {isVisible ? (
        <Image source={{ uri: article.imageUrl }} />
      ) : (
        <View style={{ height: 200, backgroundColor: '#f0f0f0' }} />
      )}
    </View>
  );
};
```

---

## Memoization

### 1. React.memo

```typescript
// Éviter les re-rendus inutiles
export const ExpensiveComponent = React.memo(
  ({ data }: Props) => {
    return <View>{/* Expensive render */}</View>;
  },
  (prevProps, nextProps) => {
    // Comparaison personnalisée
    return prevProps.data.id === nextProps.data.id;
  }
);
```

### 2. useMemo

```typescript
// Mémoïser les calculs coûteux
const FilteredArticles = ({ articles, filter }: Props) => {
  const filteredArticles = useMemo(() => {
    return articles.filter((article) =>
      article.title.toLowerCase().includes(filter.toLowerCase())
    );
  }, [articles, filter]);

  return <ArticlesList articles={filteredArticles} />;
};
```

### 3. useCallback

```typescript
// Mémoïser les fonctions de rappel
const ArticlesList = ({ articles }: Props) => {
  const navigation = useNavigation();

  const handlePress = useCallback(
    (id: string) => {
      navigation.navigate('ArticleDetail', { id });
    },
    [navigation]
  );

  return (
    <FlatList
      data={articles}
      renderItem={({ item }) => (
        <ArticleCard article={item} onPress={() => handlePress(item.id)} />
      )}
    />
  );
};
```

---

## Performances des animations

### 1. Native Driver

```typescript
// ✅ BON: useNativeDriver
Animated.timing(fadeAnim, {
  toValue: 1,
  duration: 300,
  useNativeDriver: true, // S'exécute sur le thread natif
}).start();

// ❌ MAUVAIS : Sans native driver
Animated.timing(fadeAnim, {
  toValue: 1,
  duration: 300,
  useNativeDriver: false, // S'exécute sur le thread JS (saccadé)
}).start();
```

> **Props de layout (RN 0.88 vs 0.89+) :** en RN 0.88 (Expo SDK 58), les props de layout (`width`, `height`, `flex`, marges, `padding`, `gap`...) ne peuvent pas utiliser le native driver : `useNativeDriver: false` reste nécessaire pour elles (préférer Reanimated). Depuis RN 0.89, le Shared Animation Backend est activé par défaut et ces props s'animent avec `useNativeDriver: true`. Pour `opacity` et `transform`, toujours utiliser le native driver.

### 2. React Native Reanimated

```bash
npx expo install react-native-reanimated react-native-worklets
```

```typescript
// components/AnimatedBox.tsx
import { Button, StyleSheet, View } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';

export const AnimatedBox = () => {
  const offset = useSharedValue(0);

  const animatedStyles = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: withSpring(offset.value * 255) }],
    };
  });

  const handlePress = () => {
    offset.value = offset.value === 0 ? 1 : 0;
  };

  return (
    <View>
      <Animated.View style={[styles.box, animatedStyles]} />
      <Button title="Move" onPress={handlePress} />
    </View>
  );
};

const styles = StyleSheet.create({
  box: { width: 100, height: 100, backgroundColor: 'tomato' },
});
```

### 3. LayoutAnimation

```typescript
import { LayoutAnimation, Platform, UIManager } from 'react-native';

// Activer sur Android
if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

const MyComponent = () => {
  const [expanded, setExpanded] = useState(false);

  const toggleExpand = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded(!expanded);
  };

  return (
    <View>
      <Pressable onPress={toggleExpand}>
        <Text>Toggle</Text>
      </Pressable>
      {expanded && <View style={styles.content}>{/* Content */}</View>}
    </View>
  );
};
```

---

## Optimisation de la taille du bundle

### 1. Analyser le bundle

```bash
# Analyser la taille du bundle
npx react-native-bundle-visualizer

# Ou avec Expo
npx expo export --clear
```

### 2. Découpage du code

```typescript
// Charger les écrans à la demande
import { lazy, Suspense } from 'react';

const ArticleDetailScreen = lazy(() => import('./screens/ArticleDetailScreen'));

const App = () => (
  <Suspense fallback={<LoadingSpinner />}>
    <ArticleDetailScreen />
  </Suspense>
);
```

### 3. Supprimer les dépendances inutilisées

```bash
# Trouver les dépendances inutilisées
npx depcheck

# Remove
npm uninstall unused-package
```

---

## Performances réseau

### 1. Regroupement des requêtes

```typescript
// Regrouper plusieurs requêtes
const fetchUserData = async (userId: string) => {
  const [user, posts, followers] = await Promise.all([
    api.getUser(userId),
    api.getUserPosts(userId),
    api.getUserFollowers(userId),
  ]);

  return { user, posts, followers };
};
```

### 2. Mise en cache des requêtes (React Query)

```typescript
// Mettre en cache les réponses d'API
export const useArticles = () => {
  return useQuery({
    queryKey: ['articles'],
    queryFn: () => api.getArticles(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};
```

### 3. Pagination

```typescript
// Défilement infini avec pagination
export const useInfiniteArticles = () => {
  return useInfiniteQuery({
    queryKey: ['articles'],
    queryFn: ({ pageParam = 1 }) => api.getArticles({ page: pageParam }),
    getNextPageParam: (lastPage) => lastPage.nextPage,
    initialPageParam: 1,
  });
};

const ArticlesList = () => {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteArticles();

  const handleEndReached = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const articles = data?.pages.flatMap((page) => page.articles) ?? [];

  return (
    <FlatList
      data={articles}
      renderItem={renderItem}
      onEndReached={handleEndReached}
      onEndReachedThreshold={0.5}
    />
  );
};
```

---

## Performances JavaScript

### 1. Éviter les fonctions inline

```typescript
// ❌ MAUVAIS : Crée une nouvelle fonction à chaque rendu
<Button onPress={() => console.log('Pressed')}>Press</Button>

// ✅ BON: Function reference
const handlePress = () => console.log('Pressed');
<Button onPress={handlePress}>Press</Button>

// ✅ BON: useCallback for dependencies
const handlePress = useCallback(() => {
  console.log('Pressed', someValue);
}, [someValue]);
<Button onPress={handlePress}>Press</Button>
```

### 2. Éviter les styles inline

```typescript
// ❌ MAUVAIS : Crée un nouvel objet à chaque rendu
<View style={{ flex: 1, padding: 16 }}>

// ✅ BON: StyleSheet
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
});
<View style={styles.container}>
```

### 3. Temporiser (debounce) les opérations lourdes

```typescript
// hooks/useDebounce.ts
import { useEffect, useState } from 'react';

export const useDebounce = <T,>(value: T, delay: number = 500): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

// Utilisation : recherche avec debounce
const SearchScreen = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebounce(searchQuery, 500);

  const { data: results } = useQuery({
    queryKey: ['search', debouncedQuery],
    queryFn: () => api.search(debouncedQuery),
    enabled: debouncedQuery.length > 2,
  });

  return (
    <View>
      <TextInput
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Search..."
      />
      <ResultsList results={results} />
    </View>
  );
};
```

---

## Gestion de la mémoire

### 1. Nettoyer les effets

```typescript
useEffect(() => {
  const subscription = api.subscribe();

  // Nettoyage au démontage
  return () => {
    subscription.unsubscribe();
  };
}, []);
```

### 2. Annuler les opérations asynchrones

```typescript
useEffect(() => {
  let cancelled = false;

  const fetchData = async () => {
    const data = await api.getData();
    if (!cancelled) {
      setData(data);
    }
  };

  fetchData();

  return () => {
    cancelled = true; // Empêcher la mise à jour d'un composant démonté
  };
}, []);
```

### 3. Éviter les fuites de mémoire

```typescript
// ❌ MAUVAIS : Memory leak
useEffect(() => {
  setInterval(() => {
    console.log('Running');
  }, 1000);
}, []); // Jamais nettoyé !

// ✅ BON: Cleanup interval
useEffect(() => {
  const interval = setInterval(() => {
    console.log('Running');
  }, 1000);

  return () => {
    clearInterval(interval);
  };
}, []);
```

---

## Outils de profiling

### 1. React DevTools Profiler

```typescript
// Envelopper le composant dans Profiler
import { Profiler } from 'react';

const onRenderCallback = (
  id: string,
  phase: 'mount' | 'update' | 'nested-update',
  actualDuration: number
) => {
  console.log(`${id} (${phase}): ${actualDuration}ms`);
};

<Profiler id="ArticlesList" onRender={onRenderCallback}>
  <ArticlesList />
</Profiler>
```

### 2. Moniteur de performance

```typescript
// Activer le moniteur de performance en développement
import { Platform } from 'react-native';

if (__DEV__ && Platform.OS !== 'web') {
  const DevMenu = require('react-native-dev-menu');
  DevMenu.addItem('Toggle Perf Monitor', () => {
    // Afficher les FPS, la RAM et le CPU
  });
}
```

---

## Checklist de performance

### Images
- [ ] expo-image utilisé
- [ ] Images redimensionnées
- [ ] Placeholders blurhash
- [ ] Lazy loading implémenté

### Lists
- [ ] FlatList optimisé (windowSize, etc.)
- [ ] getItemLayout si la hauteur est fixe
- [ ] renderItem mémoïsé
- [ ] Pagination pour grandes listes

### Animations
- [ ] useNativeDriver: true
- [ ] Reanimated pour animations complexes
- [ ] LayoutAnimation pour layout changes

### Code
- [ ] React.memo pour composants coûteux
- [ ] useMemo pour calculs coûteux
- [ ] useCallback pour fonctions
- [ ] Pas de fonctions ni de styles inline
- [ ] Debounce pour inputs

### Network
- [ ] React Query avec cache
- [ ] Regroupement des requêtes
- [ ] Pagination
- [ ] Logique de nouvelle tentative

### Bundle
- [ ] Hermes V1 actif par défaut (RN 0.84+) — aucune config requise
- [ ] Pas de flag `enableHermes` ou `jsEngine: "hermes"` obsolète
- [ ] Découpage du code
- [ ] Dependencies minimales
- [ ] Bundle < 10MB

---

## Métriques de performance

### Objectifs chiffrés

- **Startup time**: < 3s
- **FPS** : 60 FPS constants
- **Memory**: < 200MB
- **Bundle size**: < 10MB (JS)
- **API response**: < 500ms

### Monitoring

```typescript
// Mesurer le temps de chargement des écrans
const StartupTime = () => {
  useEffect(() => {
    const startTime = performance.now();

    return () => {
      const endTime = performance.now();
      console.log(`Screen load time: ${endTime - startTime}ms`);
    };
  }, []);
};
```

---

**La performance est une fonctionnalité. Optimiser tôt, optimiser souvent.**
