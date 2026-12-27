# Flutter Performance

## const-Widgets

```dart
// ✅ GUT - const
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

// ❌ SCHLECHT - ohne const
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

## ListView-Optimierung

```dart
// ✅ GUT - ListView.builder (Lazy Loading)
ListView.builder(
  itemCount: items.length,
  itemBuilder: (context, index) {
    return ItemWidget(items[index]);
  },
)

// ❌ SCHLECHT - ListView mit children (alle werden sofort erzeugt)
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
      // Weitere laden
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
  memCacheWidth: 400, // Im Speicher skalieren
  maxWidthDiskCache: 400,
)

// Lazy Loading mit Sichtbarkeitserkennung
dependencies:
  visibility_detector: ^0.4.0

VisibilityDetector(
  key: Key('image-$index'),
  onVisibilityChanged: (info) {
    if (info.visibleFraction > 0.1) {
      // Bild laden
    }
  },
  child: CachedNetworkImage(imageUrl: url),
)
```

---

## Unnötige Rebuilds vermeiden

```dart
// ✅ GUT - Getrennte Widgets
class MyPage extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        const StaticHeader(), // const - wird nie neu gebaut
        DynamicContent(), // Wird bei Bedarf neu gebaut
      ],
    );
  }
}

// ✅ GUT - RepaintBoundary
RepaintBoundary(
  child: ComplexWidget(),
)

// ✅ GUT - AutomaticKeepAliveClientMixin für TabBar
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

## Profiling mit DevTools

```bash
# 1. App im Profile-Modus starten
flutter run --profile

# 2. DevTools öffnen
# Im Terminal 'v' drücken

# 3. Tab Performance
# - Diagramm zum Frame-Rendering
# - Timeline
# - CPU-Profiler
# - Speicher-Profiler
```

### Performance analysieren

```dart
// Timeline-Ereignisse
import 'dart:developer';

Timeline.startSync('expensive_operation');
expensiveOperation();
Timeline.finishSync();

// Performance-Overlay
MaterialApp(
  showPerformanceOverlay: true,
  // ...
)
```

---

## Lazy Loading und Code Splitting

```dart
// Verzögertes Laden
import 'package:myapp/heavy_feature.dart' deferred as heavy;

// Bei Bedarf laden
await heavy.loadLibrary();
heavy.showFeature();
```

---

## Performance-Checkliste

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

*Performance-Optimierung verbessert das Nutzererlebnis.*
