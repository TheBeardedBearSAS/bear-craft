# Flutter State Management (2026)

**Versions :** Riverpod 3.0 | BLoC v9 | Provider 6.x

## Pattern Selection

```
┌──────────────────────────────────────────────────────────┐
│             DECISION TREE                                │
├──────────────────────────────────────────────────────────┤
│                                                          │
│ Local + simple state?                                    │
│  ├─ YES → StatefulWidget or ValueNotifier                │
│  └─ NO ↓                                                 │
│                                                          │
│ State shared between few widgets?                        │
│  ├─ YES → Provider or InheritedWidget                    │
│  └─ NO ↓                                                 │
│                                                          │
│ Complex business logic + testability?                    │
│  ├─ YES → BLoC or Riverpod                               │
│  └─ NO → Provider                                        │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

---

## StatefulWidget (Local State)

```dart
// For simple and local state
class CounterWidget extends StatefulWidget {
  const CounterWidget({super.key});

  @override
  State<CounterWidget> createState() => _CounterWidgetState();
}

class _CounterWidgetState extends State<CounterWidget> {
  int _counter = 0;

  void _increment() {
    setState(() {
      _counter++;
    });
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Text('Count: $_counter'),
        ElevatedButton(
          onPressed: _increment,
          child: const Text('+'),
        ),
      ],
    );
  }
}
```

---

## ValueNotifier

```dart
// Simple but shared state
class CounterNotifier extends ValueNotifier<int> {
  CounterNotifier() : super(0);

  void increment() {
    value++;
  }

  void decrement() {
    value--;
  }
}

// Usage
class CounterPage extends StatelessWidget {
  final counterNotifier = CounterNotifier();

  @override
  Widget build(BuildContext context) {
    return ValueListenableBuilder<int>(
      valueListenable: counterNotifier,
      builder: (context, count, child) {
        return Column(
          children: [
            Text('$count'),
            ElevatedButton(
              onPressed: counterNotifier.increment,
              child: const Text('+'),
            ),
          ],
        );
      },
    );
  }
}
```

---

## Provider

```dart
// pubspec.yaml
dependencies:
  provider: ^6.1.0

// Model
class Counter extends ChangeNotifier {
  int _count = 0;

  int get count => _count;

  void increment() {
    _count++;
    notifyListeners();
  }

  void decrement() {
    _count--;
    notifyListeners();
  }
}

// App setup
void main() {
  runApp(
    ChangeNotifierProvider(
      create: (_) => Counter(),
      child: MyApp(),
    ),
  );
}

// Usage
class CounterPage extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Consumer<Counter>(
          builder: (context, counter, child) {
            return Text('${counter.count}');
          },
        ),
        ElevatedButton(
          onPressed: () => context.read<Counter>().increment(),
          child: const Text('+'),
        ),
      ],
    );
  }
}

// Or with Selector for optimization
Selector<Counter, int>(
  selector: (context, counter) => counter.count,
  builder: (context, count, child) {
    return Text('$count');
  },
)
```

---

## Riverpod 3.0 (Recommended)

```dart
// pubspec.yaml
dependencies:
  flutter_riverpod: ^3.5.0
  riverpod_annotation: ^4.0.8

dev_dependencies:
  build_runner: ^2.4.0
  riverpod_generator: ^4.0.10

// Provider
// Riverpod 3 : StateProvider / StateNotifierProvider sont « legacy » → import 'package:flutter_riverpod/legacy.dart';
final counterProvider = StateProvider<int>((ref) => 0);

// App setup
void main() {
  runApp(
    const ProviderScope(
      child: MyApp(),
    ),
  );
}

// Usage
class CounterPage extends ConsumerWidget {
  const CounterPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final count = ref.watch(counterProvider);

    return Column(
      children: [
        Text('$count'),
        ElevatedButton(
          onPressed: () => ref.read(counterProvider.notifier).state++,
          child: const Text('+'),
        ),
      ],
    );
  }
}

// Riverpod 3.0 Mutations API pour opérations async
// Expérimentale : l'API peut casser sans version majeure (https://riverpod.dev/docs/concepts2/mutations)
// Les Mutations sont des objets top-level, pas des méthodes sur state
final updateOrderMutation = Mutation<Order>();

@riverpod
class OrderNotifier extends _$OrderNotifier {
  @override
  FutureOr<Order?> build(String id) => _fetchOrder(id);
  
  Future<Order> _fetchOrder(String id) async {
    // Fetch logic
    return Order(id: id);
  }
}

// Déclencher depuis l'UI avec Mutation.run()
// updateOrderMutation.run(ref, (tsx) async {
//   final repo = tsx.get(orderRepositoryProvider);
//   return await repo.update(order);
// });

// Observer l'état de la mutation (MutationIdle/MutationPending/MutationSuccess/MutationError)
// ref.watch(updateOrderMutation)

// Usage classique du provider
ref.watch(orderNotifierProvider('123')).when(
  data: (order) => Text(order?.name ?? ''),
  loading: () => CircularProgressIndicator(),
  error: (err, stack) => Text('Error: $err'),
);
```
**Sources :** [Riverpod — What's New](https://riverpod.dev/docs/whats_new) | [pub.dev/packages/flutter_riverpod](https://pub.dev/packages/flutter_riverpod)

---

## BLoC v9 Pattern (Recommended for complex apps)

```dart
// pubspec.yaml
dependencies:
  flutter_bloc: ^9.0.0

// Events
abstract class CounterEvent {}
class Increment extends CounterEvent {}
class Decrement extends CounterEvent {}

// States
class CounterState {
  final int count;
  const CounterState(this.count);
}

// BLoC v9: mounted safety checks
class CounterBloc extends Bloc<CounterEvent, CounterState> {
  CounterBloc() : super(const CounterState(0)) {
    on<Increment>((event, emit) {
      if (emit.isDone) return;  // BLoC v9: safety check (Emitter.isDone)
      emit(CounterState(state.count + 1));
    });

    on<Decrement>((event, emit) {
      if (emit.isDone) return;  // BLoC v9: safety check (Emitter.isDone)
      emit(CounterState(state.count - 1));
    });
  }
}

// App setup
void main() {
  runApp(
    BlocProvider(
      create: (_) => CounterBloc(),
      child: MyApp(),
    ),
  );
}

// Usage
class CounterPage extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return BlocBuilder<CounterBloc, CounterState>(
      builder: (context, state) {
        return Column(
          children: [
            Text('${state.count}'),
            ElevatedButton(
              onPressed: () => context.read<CounterBloc>().add(Increment()),
              child: const Text('+'),
            ),
          ],
        );
      },
    );
  }
}
```

### BLoC v9 vs Cubit 2026

| Critère | Cubit | BLoC |
|---------|-------|------|
| **Complexité** | Simple (fonctions directes) | Événements explicites |
| **Use case** | Toggle, forms, local state | Complex flows, debounce, transformers |
| **Testabilité** | Haute | Très haute (event-driven) |
| **Mounted checks** | `isClosed` (Cubit method) | `emit.isDone` (Emitter) |

```dart
// Cubit 2026: plus simple pour états simples
class CounterCubit extends Cubit<int> {
  CounterCubit() : super(0);

  void increment() {
    if (isClosed) return;  // v9 safety (isClosed on BlocBase)
    emit(state + 1);
  }
}
```

---

## Comparison

| Pattern | Complexity | Testability | Boilerplate | Use Case |
|---------|-----------|-------------|-------------|----------|
| StatefulWidget | Low | Low | Minimal | Simple local state |
| ValueNotifier | Low | Medium | Minimal | Simple shared state |
| Provider | Medium | Medium | Low | Medium apps |
| Riverpod | Medium | High | Low | Medium/Large apps |
| BLoC | High | Very High | High | Complex apps |

---

## Best Practices

### BLoC

```dart
// ✅ GOOD - Separate Events/States
abstract class AuthEvent {}
class LoginRequested extends AuthEvent {
  final String email, password;
  LoginRequested(this.email, this.password);
}

abstract class AuthState {}
class AuthInitial extends AuthState {}
class AuthLoading extends AuthState {}
class AuthAuthenticated extends AuthState {
  final User user;
  AuthAuthenticated(this.user);
}
class AuthError extends AuthState {
  final String message;
  AuthError(this.message);
}

// ✅ GOOD - Use Cases in BLoC
class AuthBloc extends Bloc<AuthEvent, AuthState> {
  final LoginUseCase _loginUseCase;

  AuthBloc(this._loginUseCase) : super(AuthInitial()) {
    on<LoginRequested>(_onLoginRequested);
  }

  Future<void> _onLoginRequested(
    LoginRequested event,
    Emitter<AuthState> emit,
  ) async {
    emit(AuthLoading());

    final result = await _loginUseCase(
      email: event.email,
      password: event.password,
    );

    result.fold(
      (failure) => emit(AuthError(failure.message)),
      (user) => emit(AuthAuthenticated(user)),
    );
  }
}
```

### Riverpod

```dart
// ✅ GOOD - FutureProvider for async
final userProvider = FutureProvider<User>((ref) async {
  final repo = ref.read(userRepositoryProvider);
  return await repo.getCurrentUser();
});

// Usage
ref.watch(userProvider).when(
  data: (user) => Text(user.name),
  loading: () => CircularProgressIndicator(),
  error: (err, stack) => Text('Error: $err'),
);

// ✅ GOOD - Provider family for parameters
final productProvider = FutureProvider.family<Product, String>(
  (ref, id) async {
    final repo = ref.read(productRepositoryProvider);
    return await repo.getProduct(id);
  },
);

// Usage
ref.watch(productProvider('123'));
```

---

## Recommendations 2026

```
SIMPLE APP (< 10 screens):
✅ Provider ou Riverpod 3.0

MEDIUM APP (10-50 screens):
✅ Riverpod 3.0 (Mutations API expérimentale pour async)

COMPLEX APP (> 50 screens):
✅ BLoC v9 + Clean Architecture

EXPERIENCED TEAM:
✅ BLoC v9 + Riverpod 3.0 (BLoC pour logique, Riverpod pour DI)

BEGINNER TEAM:
✅ Riverpod 3.0 seul (Mutations API expérimentale simplifie async)
```

---

**Sources :** [Riverpod — What's New](https://riverpod.dev/docs/whats_new) | [pub.dev/packages/flutter_riverpod](https://pub.dev/packages/flutter_riverpod) | BLoC v9 Changelog

*Le choix du state management dépend de la complexité et de l'équipe.*
