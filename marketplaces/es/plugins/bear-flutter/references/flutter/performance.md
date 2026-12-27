# Rendimiento Flutter

## Widgets const

```dart
// ✅ BIEN - const
class MyWidget extends StatelessWidget {
  const MyWidget({super.key});

  @override
  Widget build(BuildContext context) {
    return const Column(
      children: [
        Text('Hello'),
        SizedBox(height: 16),
        Icon(Icons.home),
      ],
    );
  }
}

// ❌ MAL - sin const
class MyWidget extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Text('Hello'),
        SizedBox(height: 16),
        Icon(Icons.home),
      ],
    );
  }
}
```

---

## Optimización de ListView

```dart
// ✅ BIEN - ListView.builder (lazy loading)
ListView.builder(
  itemCount: items.length,
  itemBuilder: (context, index) {
    return ItemWidget(items[index]);
  },
)

// ❌ MAL - ListView con children (se crean todos a la vez)
ListView(
  children: items.map((item) => ItemWidget(item)).toList(),
)

// Pagination
class ProductListPage extends StatefulWidget {
  @override
  State<ProductListPage> createState() => _ProductListPageState();
}

class _ProductListPageState extends State<ProductListPage> {
  final ScrollController _scrollController = ScrollController();

  @override
  void initState() {
    super.initState();
    _scrollController.addListener(_onScroll);
  }

  void _onScroll() {
    if (_scrollController.position.pixels >=
        _scrollController.position.maxScrollExtent * 0.9) {
      // Cargar más
      context.read<ProductBloc>().add(LoadMore());
    }
  }

  @override
  Widget build(BuildContext context) {
    return ListView.builder(
      controller: _scrollController,
      itemCount: items.length,
      itemBuilder: (context, index) => ProductCard(items[index]),
    );
  }
}
```

---

## Images

```dart
// Caching
dependencies:
  cached_network_image: ^4.1.2

CachedNetworkImage(
  imageUrl: url,
  placeholder: (context, url) => CircularProgressIndicator(),
  errorWidget: (context, url, error) => Icon(Icons.error),
  memCacheWidth: 400, // Redimensionar en memoria
  maxWidthDiskCache: 400,
)

// Lazy loading con detector de visibilidad
dependencies:
  visibility_detector: ^0.4.0

VisibilityDetector(
  key: Key('image-$index'),
  onVisibilityChanged: (info) {
    if (info.visibleFraction > 0.1) {
      // Cargar la imagen
    }
  },
  child: CachedNetworkImage(imageUrl: url),
)
```

---

## Evitar reconstrucciones

```dart
// ✅ BIEN - Widgets separados
class MyPage extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        const StaticHeader(), // const - nunca se reconstruye
        DynamicContent(), // Se reconstruye cuando es necesario
      ],
    );
  }
}

// ✅ BIEN - RepaintBoundary
RepaintBoundary(
  child: ComplexWidget(),
)

// ✅ BIEN - AutomaticKeepAliveClientMixin para TabBar
class MyTab extends StatefulWidget {
  @override
  State<MyTab> createState() => _MyTabState();
}

class _MyTabState extends State<MyTab>
    with AutomaticKeepAliveClientMixin {
  @override
  bool get wantKeepAlive => true;

  @override
  Widget build(BuildContext context) {
    super.build(context); // Important!
    return ExpensiveWidget();
  }
}
```

---

## Profiling con DevTools

```bash
# 1. Ejecutar la app en modo profile
flutter run --profile

# 2. Abrir DevTools
# Pulsar 'v' en el terminal

# 3. Pestaña Performance
# - Gráfico de renderizado de frames
# - Timeline
# - Perfilador de CPU
# - Perfilador de memoria
```

### Analizar el rendimiento

```dart
// Eventos de la timeline
import 'dart:developer';

Timeline.startSync('expensive_operation');
expensiveOperation();
Timeline.finishSync();

// Overlay de rendimiento
MaterialApp(
  showPerformanceOverlay: true,
  // ...
)
```

---

## Lazy loading y code splitting

```dart
// Carga diferida
import 'package:myapp/heavy_feature.dart' deferred as heavy;

// Cargar cuando se necesite
await heavy.loadLibrary();
heavy.showFeature();
```

---

## Checklist de Rendimiento

```
□ const widgets everywhere possible
□ ListView.builder for lists
□ Image caching enabled
□ Lazy loading of images
□ Avoid unnecessary rebuilds
□ RepaintBoundary for complex widgets
□ Code splitting for heavy features
□ Profile mode tested
□ Frame rate > 60 FPS
□ Startup time < 2s
```

---

*Optimizar el rendimiento mejora la experiencia del usuario.*
