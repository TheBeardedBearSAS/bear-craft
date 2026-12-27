# Optimización de Rendimiento - React Native

## Introducción

El rendimiento es crítico para la experiencia del usuario móvil. Objetivo: **60 FPS** en todas las interacciones.

---

## Motor Hermes

> **Hermes es el motor JavaScript POR DEFECTO desde RN 0.70.** No hay nada que activar. Desde RN 0.84, Hermes V1 (motor reescrito) se incluye por defecto. Eliminar cualquier configuración `enableHermes` o `jsEngine: "hermes"` heredada — está obsoleta.

### Hermes es el predeterminado — no se requiere configuración

| Versión RN | Estado de Hermes |
|------------|-----------------|
| < 0.64 | No disponible |
| 0.64–0.69 | Opt-in (flag manual) |
| **0.70–0.83** | **Hermes por defecto** (motor clásico) |
| **0.84+** | **Hermes V1 por defecto** (motor reescrito) |

```bash
# Verificar que Hermes está activo (consola JS de la app)
console.log(HermesInternal?.getRuntimeProperties?.()?.['OSS Release Version']);
# Muestra ej: "for RN 0.85.0" si Hermes está activo
```

### Qué aporta Hermes V1 (RN 0.84+)

Hermes V1 es un motor completamente reescrito respecto al Hermes clásico:

| Mejora | Hermes clásico | Hermes V1 |
|---|---|---|
| Inicio de app | referencia | **−29%** |
| Uso de memoria | referencia | **−38%** |
| Tamaño del bundle | referencia | **−25%** |
| Pausas GC (Hades GC) | referencia | **−73%** |

**Características de Hermes V1:**
- Compilador bytecode reescrito con nuevo formato
- JIT mejorado para patrones JavaScript modernos (React 19+)
- **Hades GC**: recolector de basura concurrente (sin congelamiento de UI durante GC)
- Soporte básico de WebAssembly (experimental)
- Mejor soporte para patrones `async/await` intensivos

### Limpieza de configuraciones obsoletas

```json
// ❌ OBSOLETO — eliminar esto (RN 0.70+)
{
  "expo": {
    "jsEngine": "hermes",
    "android": { "enableHermes": true },
    "ios": { "jsEngine": "hermes" }
  }
}

// ✅ CORRECTO — nada que configurar, Hermes V1 está activo por defecto
{
  "expo": {
    "name": "my-app"
  }
}
```

### Cuándo especificar JSC explícitamente (raro)

```json
// Caso excepcional: forzar JavaScriptCore (no recomendado)
// Razón válida: dependencia nativa incompatible con Hermes V1
{
  "expo": {
    "jsEngine": "jsc"
  }
}
```

> **Regla:** nunca elegir JSC por defecto. Usar solo si una dependencia nativa no soporta aún Hermes V1 y no existe versión parcheada.

---

## Optimización de FlatList

### 1. Configuración Óptima

```typescript
<FlatList
  data={items}
  renderItem={renderItem}
  keyExtractor={(item) => item.id}
  // Props de rendimiento
  initialNumToRender={10} // Renderizar 10 elementos al inicio
  maxToRenderPerBatch={10} // Renderizar 10 elementos por lote de desplazamiento
  updateCellsBatchingPeriod={50} // Actualizar cada 50 ms
  windowSize={5} // Renderizar el equivalente a 5 pantallas de elementos
  removeClippedSubviews={true} // Desmontar las vistas fuera de pantalla (Android)
  // Opcional: getItemLayout si se conoce la altura de los elementos
  getItemLayout={(data, index) => ({
    length: ITEM_HEIGHT,
    offset: ITEM_HEIGHT * index,
    index,
  })}
/>
```

### 2. RenderItem Memoizado

```typescript
// ❌ MAL: Vuelve a renderizar en cada cambio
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

// ✅ BIEN: Componente memoizado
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

### 3. getItemLayout para Alturas Fijas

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
  // Permite desplazarse al instante a cualquier posición
/>
```

---

## Optimización de Imágenes

### 1. expo-image (Recomendado)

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
  blurhash = 'L6PZfSi_.AyE_3t7t7R**0o#DgR4', // Blurhash por defecto
}) => {
  return (
    <Image
      source={source}
      style={{ width, height }}
      placeholder={blurhash}
      contentFit="cover"
      transition={200}
      cachePolicy="memory-disk" // Caché en memoria y en disco
    />
  );
};
```

### 2. Redimensionamiento de Imágenes

```typescript
// Redimensionar las imágenes antes de subirlas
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

### 3. Carga Perezosa de Imágenes

```typescript
const ArticleCard = ({ article }: ArticleCardProps) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <View
      onLayout={(e) => {
        // Cargar la imagen cuando el componente sea visible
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

## Memoización

### 1. React.memo

```typescript
// Evitar renderizados innecesarios
export const ExpensiveComponent = React.memo(
  ({ data }: Props) => {
    return <View>{/* Expensive render */}</View>;
  },
  (prevProps, nextProps) => {
    // Comparación personalizada
    return prevProps.data.id === nextProps.data.id;
  }
);
```

### 2. useMemo

```typescript
// Memoizar los cálculos costosos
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
// Memoizar las funciones callback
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

## Rendimiento de Animaciones

### 1. Native Driver

```typescript
// ✅ GOOD: useNativeDriver
Animated.timing(fadeAnim, {
  toValue: 1,
  duration: 300,
  useNativeDriver: true, // Se ejecuta en el hilo nativo
}).start();

// ❌ MAL: Sin native driver
Animated.timing(fadeAnim, {
  toValue: 1,
  duration: 300,
  useNativeDriver: false, // Se ejecuta en el hilo JS (a tirones)
}).start();
```

> **Props de layout (RN 0.88 vs 0.89+):** en RN 0.88 (Expo SDK 58), las props de layout (`width`, `height`, `flex`, márgenes, `padding`, `gap`...) no pueden usar el native driver, así que `useNativeDriver: false` sigue siendo necesario para ellas (preferir Reanimated). Desde RN 0.89, el Shared Animation Backend está activado por defecto y esas props se animan con `useNativeDriver: true`. Para `opacity` y `transform`, usar siempre el native driver.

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

// Activar en Android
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

## Optimización del Tamaño del Bundle

### 1. Analizar Bundle

```bash
# Analizar el tamaño del bundle
npx react-native-bundle-visualizer

# O con Expo
npx expo export --clear
```

### 2. División de Código

```typescript
// Cargar las pantallas bajo demanda
import { lazy, Suspense } from 'react';

const ArticleDetailScreen = lazy(() => import('./screens/ArticleDetailScreen'));

const App = () => (
  <Suspense fallback={<LoadingSpinner />}>
    <ArticleDetailScreen />
  </Suspense>
);
```

### 3. Eliminar Dependencias No Utilizadas

```bash
# Buscar dependencias sin usar
npx depcheck

# Remove
npm uninstall unused-package
```

---

## Rendimiento de Red

### 1. Agrupación de Peticiones

```typescript
// Agrupar varias peticiones
const fetchUserData = async (userId: string) => {
  const [user, posts, followers] = await Promise.all([
    api.getUser(userId),
    api.getUserPosts(userId),
    api.getUserFollowers(userId),
  ]);

  return { user, posts, followers };
};
```

### 2. Caché de Peticiones (React Query)

```typescript
// Cachear las respuestas de la API
export const useArticles = () => {
  return useQuery({
    queryKey: ['articles'],
    queryFn: () => api.getArticles(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};
```

### 3. Paginación

```typescript
// Scroll infinito con paginación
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

## Rendimiento de JavaScript

### 1. Evitar Funciones Inline

```typescript
// ❌ MAL: Crea una función nueva en cada renderizado
<Button onPress={() => console.log('Pressed')}>Press</Button>

// ✅ BIEN: Referencia a la función
const handlePress = () => console.log('Pressed');
<Button onPress={handlePress}>Press</Button>

// ✅ BIEN: useCallback para las dependencias
const handlePress = useCallback(() => {
  console.log('Pressed', someValue);
}, [someValue]);
<Button onPress={handlePress}>Press</Button>
```

### 2. Evitar Estilos Inline

```typescript
// ❌ MAL: Crea un objeto nuevo en cada renderizado
<View style={{ flex: 1, padding: 16 }}>

// ✅ GOOD: StyleSheet
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
});
<View style={styles.container}>
```

### 3. Debounce para Operaciones Pesadas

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

// Uso: búsqueda con debounce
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

## Gestión de Memoria

### 1. Limpieza de Efectos

```typescript
useEffect(() => {
  const subscription = api.subscribe();

  // Limpieza al desmontar
  return () => {
    subscription.unsubscribe();
  };
}, []);
```

### 2. Cancelar Operaciones Asíncronas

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
    cancelled = true; // Evitar actualizar el estado de un componente desmontado
  };
}, []);
```

### 3. Evitar Fugas de Memoria

```typescript
// ❌ MAL: Fuga de memoria
useEffect(() => {
  setInterval(() => {
    console.log('Running');
  }, 1000);
}, []); // ¡Nunca se limpia!

// ✅ BIEN: Limpiar el intervalo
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

## Herramientas de Profiling

### 1. React DevTools Profiler

```typescript
// Envolver el componente en Profiler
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

### 2. Monitor de Rendimiento

```typescript
// Activar el monitor de rendimiento en desarrollo
import { Platform } from 'react-native';

if (__DEV__ && Platform.OS !== 'web') {
  const DevMenu = require('react-native-dev-menu');
  DevMenu.addItem('Toggle Perf Monitor', () => {
    // Mostrar FPS, RAM y uso de CPU
  });
}
```

---

## Checklist de Rendimiento

### Imágenes
- [ ] expo-image utilizado
- [ ] Imágenes redimensionadas
- [ ] Placeholders con blurhash
- [ ] Lazy loading implementado

### Listas
- [ ] FlatList optimizado (windowSize, etc.)
- [ ] getItemLayout si altura fija
- [ ] renderItem memoizado
- [ ] Paginación para listas grandes

### Animaciones
- [ ] useNativeDriver: true
- [ ] Reanimated para animaciones complejas
- [ ] LayoutAnimation para cambios de layout

### Código
- [ ] React.memo para componentes costosos
- [ ] useMemo para cálculos costosos
- [ ] useCallback para funciones
- [ ] Sin funciones/estilos inline
- [ ] Debounce para inputs

### Red
- [ ] React Query con caché
- [ ] Agrupación de peticiones
- [ ] Paginación
- [ ] Lógica de reintentos

### Bundle
- [ ] Hermes V1 activo por defecto (RN 0.84+) — no se requiere configuración
- [ ] Sin flag obsoleto `enableHermes` o `jsEngine: "hermes"`
- [ ] División de código
- [ ] Dependencias mínimas
- [ ] Bundle < 10MB

---

## Métricas de Rendimiento

### Métricas Objetivo

- **Startup time**: < 3s
- **FPS**: 60 FPS constante
- **Memory**: < 200MB
- **Bundle size**: < 10MB (JS)
- **API response**: < 500ms

### Monitoreo

```typescript
// Medir el tiempo de carga de las pantallas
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

**El rendimiento es una característica. Optimiza temprano, optimiza a menudo.**
