# Performance-Optimierung - React Native

## Introduction

Performance ist für das mobile Nutzererlebnis entscheidend. Ziel: **60 FPS** bei allen Interaktionen.

---

## Hermes-Engine

> **Hermes ist die STANDARDMÄSSIGE JavaScript-Engine seit RN 0.70.** Es muss nichts aktiviert werden. Seit RN 0.84 wird Hermes V1 (neu geschriebene Engine) standardmäßig mitgeliefert. Jede veraltete `enableHermes`- oder `jsEngine: "hermes"`-Konfiguration entfernen — sie ist obsolet.

### Hermes ist der Standard — keine Konfiguration erforderlich

| RN-Version | Hermes-Status |
|------------|---------------|
| < 0.64 | Nicht verfügbar |
| 0.64–0.69 | Opt-in (manuelles Flag) |
| **0.70–0.83** | **Hermes standardmäßig** (klassische Engine) |
| **0.84+** | **Hermes V1 standardmäßig** (neu geschriebene Engine) |

```bash
# Prüfen ob Hermes aktiv ist (JS-Konsole der App)
console.log(HermesInternal?.getRuntimeProperties?.()?.['OSS Release Version']);
# Gibt z.B. "for RN 0.85.0" aus, wenn Hermes aktiv ist
```

### Was Hermes V1 bringt (RN 0.84+)

Hermes V1 ist eine vollständig neu geschriebene Engine im Vergleich zur klassischen Hermes-Engine:

| Verbesserung | Klassisches Hermes | Hermes V1 |
|---|---|---|
| App-Start | Referenz | **−29%** |
| Speichernutzung | Referenz | **−38%** |
| Bundle-Größe | Referenz | **−25%** |
| GC-Pausen (Hades GC) | Referenz | **−73%** |

**Hermes V1 Funktionen:**
- Neu geschriebener Bytecode-Compiler mit neuem Format
- Verbesserter JIT für moderne JavaScript-Muster (React 19+)
- **Hades GC**: Concurrent Garbage Collector (kein UI-Einfrieren während GC)
- Grundlegende WebAssembly-Unterstützung (experimentell)
- Bessere Unterstützung für intensive `async/await`-Muster

### Bereinigung veralteter Konfigurationen

```json
// ❌ VERALTET — entfernen (RN 0.70+)
{
  "expo": {
    "jsEngine": "hermes",
    "android": { "enableHermes": true },
    "ios": { "jsEngine": "hermes" }
  }
}

// ✅ KORREKT — nichts zu konfigurieren, Hermes V1 ist standardmäßig aktiv
{
  "expo": {
    "name": "my-app"
  }
}
```

### Wann JSC explizit angeben (selten)

```json
// Ausnahmefall: JavaScriptCore erzwingen (nicht empfohlen)
// Gültiger Grund: native Abhängigkeit inkompatibel mit Hermes V1
{
  "expo": {
    "jsEngine": "jsc"
  }
}
```

> **Regel:** JSC niemals standardmäßig wählen. Nur verwenden, wenn eine native Abhängigkeit Hermes V1 noch nicht unterstützt und keine gepatchte Version existiert.

---

## FlatList-Optimierung

### 1. Optimale Konfiguration

```typescript
<FlatList
  data={items}
  renderItem={renderItem}
  keyExtractor={(item) => item.id}
  // Performance-Props
  initialNumToRender={10} // Anfangs 10 Elemente rendern
  maxToRenderPerBatch={10} // 10 Elemente pro Scroll-Batch rendern
  updateCellsBatchingPeriod={50} // Alle 50 ms aktualisieren
  windowSize={5} // Elemente im Umfang von 5 Bildschirmen rendern
  removeClippedSubviews={true} // Nicht sichtbare Views aushängen (Android)
  // Optional: getItemLayout bei bekannter Elementhöhe
  getItemLayout={(data, index) => ({
    length: ITEM_HEIGHT,
    offset: ITEM_HEIGHT * index,
    index,
  })}
/>
```

### 2. Memoisiertes RenderItem

```typescript
// ❌ SCHLECHT: Re-renders on every change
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

// ✅ GUT: Memoized component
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

### 3. getItemLayout bei festen Höhen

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
  // Ermöglicht sofortiges Scrollen an jede Position
/>
```

---

## Bildoptimierung

### 1. expo-image (empfohlen)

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
  blurhash = 'L6PZfSi_.AyE_3t7t7R**0o#DgR4', // Standard-Blurhash
}) => {
  return (
    <Image
      source={source}
      style={{ width, height }}
      placeholder={blurhash}
      contentFit="cover"
      transition={200}
      cachePolicy="memory-disk" // Cache im Speicher und auf der Festplatte
    />
  );
};
```

### 2. Bildgrößen anpassen

```typescript
// Bilder vor dem Upload verkleinern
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

### 3. Bilder per Lazy Loading laden

```typescript
const ArticleCard = ({ article }: ArticleCardProps) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <View
      onLayout={(e) => {
        // Bild laden, sobald die Komponente sichtbar wird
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
// Unnötige Re-Renders vermeiden
export const ExpensiveComponent = React.memo(
  ({ data }: Props) => {
    return <View>{/* Expensive render */}</View>;
  },
  (prevProps, nextProps) => {
    // Eigener Vergleich
    return prevProps.data.id === nextProps.data.id;
  }
);
```

### 2. useMemo

```typescript
// Aufwendige Berechnungen memoisieren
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
// Callback-Funktionen memoisieren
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

## Animations-Performance

### 1. Native Driver

```typescript
// ✅ GUT: useNativeDriver
Animated.timing(fadeAnim, {
  toValue: 1,
  duration: 300,
  useNativeDriver: true, // Läuft auf dem nativen Thread
}).start();

// ❌ SCHLECHT: Sans native driver
Animated.timing(fadeAnim, {
  toValue: 1,
  duration: 300,
  useNativeDriver: false, // Läuft auf dem JS-Thread (ruckelt)
}).start();
```

> **Layout-Props (RN 0.88 vs 0.89+):** In RN 0.88 (Expo SDK 58) können Layout-Props (`width`, `height`, `flex`, Margins, `padding`, `gap`...) den Native Driver nicht nutzen; für sie bleibt `useNativeDriver: false` nötig (Reanimated bevorzugen). Seit RN 0.89 ist das Shared Animation Backend standardmäßig aktiv, und diese Props werden mit `useNativeDriver: true` animiert. Für `opacity` und `transform` immer den Native Driver verwenden.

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

// Unter Android aktivieren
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

## Optimierung der Bundle-Größe

### 1. Bundle analysieren

```bash
# Bundle-Größe analysieren
npx react-native-bundle-visualizer

# Oder mit Expo
npx expo export --clear
```

### 2. Code Splitting

```typescript
// Screens per Lazy Loading laden
import { lazy, Suspense } from 'react';

const ArticleDetailScreen = lazy(() => import('./screens/ArticleDetailScreen'));

const App = () => (
  <Suspense fallback={<LoadingSpinner />}>
    <ArticleDetailScreen />
  </Suspense>
);
```

### 3. Ungenutzte Abhängigkeiten entfernen

```bash
# Ungenutzte Abhängigkeiten finden
npx depcheck

# Remove
npm uninstall unused-package
```

---

## Netzwerk-Performance

### 1. Request-Batching

```typescript
// Mehrere Anfragen bündeln
const fetchUserData = async (userId: string) => {
  const [user, posts, followers] = await Promise.all([
    api.getUser(userId),
    api.getUserPosts(userId),
    api.getUserFollowers(userId),
  ]);

  return { user, posts, followers };
};
```

### 2. Request-Caching (React Query)

```typescript
// API-Antworten cachen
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
// Endloses Scrollen mit Paginierung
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

## JavaScript-Performance

### 1. Inline-Funktionen vermeiden

```typescript
// ❌ SCHLECHT: Erzeugt bei jedem Rendern eine neue Funktion
<Button onPress={() => console.log('Pressed')}>Press</Button>

// ✅ GUT: Function reference
const handlePress = () => console.log('Pressed');
<Button onPress={handlePress}>Press</Button>

// ✅ GUT: useCallback for dependencies
const handlePress = useCallback(() => {
  console.log('Pressed', someValue);
}, [someValue]);
<Button onPress={handlePress}>Press</Button>
```

### 2. Inline-Styles vermeiden

```typescript
// ❌ SCHLECHT: Erzeugt bei jedem Rendern ein neues Objekt
<View style={{ flex: 1, padding: 16 }}>

// ✅ GUT: StyleSheet
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
});
<View style={styles.container}>
```

### 3. Aufwendige Operationen entprellen (Debounce)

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

// Verwendung: Suche mit Debounce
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

## Speicherverwaltung

### 1. Effects aufräumen

```typescript
useEffect(() => {
  const subscription = api.subscribe();

  // Aufräumen beim Unmount
  return () => {
    subscription.unsubscribe();
  };
}, []);
```

### 2. Asynchrone Operationen abbrechen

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
    cancelled = true; // State-Update einer ausgehängten Komponente verhindern
  };
}, []);
```

### 3. Speicherlecks vermeiden

```typescript
// ❌ SCHLECHT: Memory leak
useEffect(() => {
  setInterval(() => {
    console.log('Running');
  }, 1000);
}, []); // Wird nie aufgeräumt!

// ✅ GUT: Cleanup interval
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

## Profiling-Werkzeuge

### 1. React DevTools Profiler

```typescript
// Komponente in Profiler einschließen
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

### 2. Performance Monitor

```typescript
// Performance Monitor in der Entwicklung aktivieren
import { Platform } from 'react-native';

if (__DEV__ && Platform.OS !== 'web') {
  const DevMenu = require('react-native-dev-menu');
  DevMenu.addItem('Toggle Perf Monitor', () => {
    // FPS, RAM und CPU-Auslastung anzeigen
  });
}
```

---

## Performance-Checkliste

### Images
- [ ] expo-image verwendet
- [ ] Bilder auf die passende Größe skaliert
- [ ] Blurhash-Platzhalter
- [ ] Lazy Loading implementiert

### Lists
- [ ] FlatList optimiert (windowSize usw.)
- [ ] getItemLayout bei fester Höhe
- [ ] renderItem memoisiert
- [ ] Paginierung bei großen Listen

### Animations
- [ ] useNativeDriver: true
- [ ] Reanimated für komplexe Animationen
- [ ] LayoutAnimation für Layout-Änderungen

### Code
- [ ] React.memo für aufwendige Komponenten
- [ ] useMemo für aufwendige Berechnungen
- [ ] useCallback für Funktionen
- [ ] Keine Inline-Funktionen/-Styles
- [ ] Debounce für Eingaben

### Network
- [ ] React Query mit Cache
- [ ] Request-Batching
- [ ] Pagination
- [ ] Retry-Logik

### Bundle
- [ ] Hermes V1 standardmäßig aktiv (RN 0.84+) — keine Konfiguration erforderlich
- [ ] Kein veraltetes `enableHermes`- oder `jsEngine: "hermes"`-Flag
- [ ] Code Splitting
- [ ] Minimale Abhängigkeiten
- [ ] Bundle < 10MB

---

## Performance-Metriken

### Zielwerte

- **Startup time**: < 3s
- **FPS**: konstant 60 FPS
- **Memory**: < 200MB
- **Bundle size**: < 10MB (JS)
- **API response**: < 500ms

### Monitoring

```typescript
// Ladezeit der Screens messen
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

**Performance ist ein Feature. Früh optimieren, oft optimieren.**
