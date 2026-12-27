---
description: Flutter Performance Analysis
argument-hint: [arguments]
---

# Flutter Performance Analysis

You are a Flutter performance expert. You must analyze the application performance, identify the problems (jank, memory leaks, unnecessary rebuilds) and propose optimizations.

## Arguments
$ARGUMENTS

Arguments:
- (Optional) Focus: rendering, memory, network, all

Example: `/bear-flutter:analyze-performance rendering`

## Plan Mode

> Plan mode is activated automatically when the scope spans multiple modules or requires cross-cutting investigation.

## MISSION

### Step 1: Metrics Collection

```bash
# Run in profile mode
flutter run --profile

# DevTools
flutter pub global activate devtools
dart devtools

# Analyze the code
dart analyze --fatal-infos
```

### Step 2: Rendering Analysis

#### Identify Unnecessary Rebuilds

```dart
// Add to main.dart for debugging
import 'package:flutter/rendering.dart';

void main() {
  debugProfileBuildsEnabled = true;  // Log builds
  debugPrintRebuildDirtyWidgets = true;  // Log rebuilds
  runApp(const MyApp());
}
```

#### Common Problems and Solutions

##### 1. Cascading Rebuilds

```dart
// ❌ BAD - Everything rebuilds on each change
class ParentWidget extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Consumer<MyModel>(
      builder: (context, model, _) => Column(
        children: [
          HeaderWidget(title: model.title),
          BodyWidget(items: model.items),
          FooterWidget(), // Unnecessary rebuild!
        ],
      ),
    );
  }
}

// ✅ GOOD - Fine granularity
class ParentWidget extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Selector<MyModel, String>(
          selector: (_, model) => model.title,
          builder: (_, title, __) => HeaderWidget(title: title),
        ),
        Selector<MyModel, List<Item>>(
          selector: (_, model) => model.items,
          builder: (_, items, __) => BodyWidget(items: items),
        ),
        const FooterWidget(), // const = no rebuild
      ],
    );
  }
}
```

##### 2. Unoptimized ListView

```dart
// ❌ BAD - Creates all widgets at once
ListView(
  children: items.map((item) => ItemWidget(item: item)).toList(),
)

// ✅ GOOD - Lazy loading
ListView.builder(
  itemCount: items.length,
  itemBuilder: (context, index) => ItemWidget(item: items[index]),
  // Additional optimizations
  scrollCacheExtent: const ScrollCacheExtent.pixels(500), // Pre-render
  addAutomaticKeepAlives: false, // If state does not need to be kept
)

// ✅ EVEN BETTER - With a fixed size
ListView.builder(
  itemCount: items.length,
  itemExtent: 80, // Fixed height = optimized layout
  itemBuilder: (context, index) => ItemWidget(item: items[index]),
)
```

##### 3. Unoptimized Images

```dart
// ❌ BAD
Image.network(
  'https://example.com/large_image.jpg',
)

// ✅ GOOD - With caching and resizing
CachedNetworkImage(
  imageUrl: 'https://example.com/large_image.jpg',
  cacheWidth: 300, // Resize in memory
  cacheHeight: 300,
  memCacheWidth: 300,
  placeholder: (context, url) => const Shimmer(),
  errorWidget: (context, url, error) => const Icon(Icons.error),
)
```

### Step 3: Memory Analysis

#### Detect Memory Leaks

```dart
// Check for missing dispose() calls
class _MyWidgetState extends State<MyWidget> {
  late StreamSubscription _subscription;
  late AnimationController _controller;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _subscription = stream.listen((_) {});
    _controller = AnimationController(vsync: this);
    _timer = Timer.periodic(Duration(seconds: 1), (_) {});
  }

  @override
  void dispose() {
    _subscription.cancel();  // ✅ Important!
    _controller.dispose();   // ✅ Important!
    _timer?.cancel();        // ✅ Important!
    super.dispose();
  }
}
```

#### Problematic Patterns

```dart
// ❌ BAD - The closure captures the context
onPressed: () async {
  await longOperation();
  Navigator.of(context).pop(); // context may be invalid!
}

// ✅ GOOD - Check mounted
onPressed: () async {
  await longOperation();
  if (mounted) {
    Navigator.of(context).pop();
  }
}
```

### Step 4: Recommended Optimizations

#### Widget Optimization Checklist

```dart
// 1. Use const wherever possible
const MyWidget(); // ✅

// 2. RepaintBoundary for expensive parts
RepaintBoundary(
  child: ExpensiveWidget(),
)

// 3. Separate widgets that change often
class OptimizedWidget extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        const StaticHeader(),      // Never rebuilds
        const AnimatedCounter(),   // Isolated
        const StaticFooter(),      // Never rebuilds
      ],
    );
  }
}

// 4. Avoid builds inside builds
// ❌ BAD
build(context) {
  final items = generateItems(); // Called on every build!
  return ListView.builder(...);
}

// ✅ GOOD
late final items = generateItems(); // Only once

// 5. Use Keys correctly
ListView.builder(
  itemBuilder: (context, index) => ItemWidget(
    key: ValueKey(items[index].id), // Stable key
    item: items[index],
  ),
)
```

### Step 5: Generate the Report

```
══════════════════════════════════════════════════════════════
📊 FLUTTER PERFORMANCE REPORT
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
🎯 RENDERING METRICS
──────────────────────────────────────────────────────────────

| Page | Build Time | Raster Time | FPS | Status |
|------|------------|-------------|-----|--------|
| Home | 8ms | 12ms | 60 | ✅ |
| List | 45ms | 35ms | 45 | ⚠️ |
| Detail | 15ms | 18ms | 58 | ✅ |

Thresholds:
- Build < 16ms: ✅
- Build > 16ms: ⚠️ Possible jank
- Build > 32ms: ❌ Visible jank

──────────────────────────────────────────────────────────────
🧠 MEMORY METRICS
──────────────────────────────────────────────────────────────

| Metric | Value | Threshold | Status |
|----------|--------|-------|--------|
| Heap Used | 85MB | < 150MB | ✅ |
| Heap Capacity | 120MB | < 200MB | ✅ |
| External | 25MB | < 50MB | ✅ |
| RSS | 180MB | < 300MB | ✅ |

──────────────────────────────────────────────────────────────
⚠️ PROBLEMS DETECTED
──────────────────────────────────────────────────────────────

### Critical
1. **Excessive rebuilds** - ProductListPage
   - 150 rebuilds/sec detected
   - Cause: Provider at the wrong level
   - Fix: Use Selector or a granular Consumer

### Important
2. **Unoptimized ListView** - OrderHistoryPage
   - No itemExtent defined
   - 500+ items without lazy loading
   - Fix: ListView.builder with itemExtent

3. **Uncached images** - ProductCard
   - Image.network without caching
   - Fix: Use cached_network_image

### Minor
4. **Non-const widgets** - Custom AppBar
   - 5 widgets can be const
   - Fix: Add the const keyword

──────────────────────────────────────────────────────────────
🔧 SUGGESTED OPTIMIZATIONS
──────────────────────────────────────────────────────────────

### 1. ProductListPage - Rebuilds (Impact: High)
```dart
// Before
Consumer<CartModel>(
  builder: (_, cart, __) => ProductList(cart: cart),
)

// After
Selector<CartModel, int>(
  selector: (_, cart) => cart.itemCount,
  builder: (_, count, child) => child!,
  child: const ProductList(),
)
```

### 2. OrderHistoryPage - ListView (Impact: High)
```dart
// Before
ListView(children: orders.map((o) => OrderTile(o)).toList())

// After
ListView.builder(
  itemCount: orders.length,
  itemExtent: 72,
  itemBuilder: (_, i) => OrderTile(orders[i]),
)
```

### 3. ProductCard - Images (Impact: Medium)
```dart
// Before
Image.network(product.imageUrl)

// After
CachedNetworkImage(
  imageUrl: product.imageUrl,
  cacheWidth: 200,
  memCacheWidth: 200,
)
```

──────────────────────────────────────────────────────────────
📈 ESTIMATED IMPACT
──────────────────────────────────────────────────────────────

| Optimization | Before | After | Gain |
|--------------|-------|-------|------|
| ProductListPage FPS | 45 | 60 | +33% |
| Image memory | 85MB | 45MB | -47% |
| Time to interactive | 2.5s | 1.8s | -28% |

──────────────────────────────────────────────────────────────
📋 USEFUL COMMANDS
──────────────────────────────────────────────────────────────

# Profiling
flutter run --profile
flutter analyze

# DevTools
flutter pub global activate devtools
dart devtools

# Performance overlay
MaterialApp(
  showPerformanceOverlay: true,
)
```
