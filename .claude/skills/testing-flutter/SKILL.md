---
name: testing-flutter
description: Testing Flutter 3.50 / BLoC v9 / Riverpod 3 - Stratégie Complète. Use when writing tests, reviewing test coverage, or setting up testing.
context: fork
---

# Testing Flutter 3.50+ - Stratégie Complète

**Versions :** Flutter 3.50+ | Dart 3.14+ | BLoC v9 | Riverpod 3.0

## Patterns de test 2026

### BLoC v9 Tests avec bloc_test

```dart
// pubspec.yaml
dev_dependencies:
  bloc_test: ^10.0.0
  mocktail: ^1.0.0

// Test avec emit.isDone checks (BLoC v9)
blocTest<UserBloc, UserState>(
  'emits [loading, loaded] when FetchUser is added',
  build: () {
    when(() => mockUseCase.call('123'))
        .thenAnswer((_) async => User(id: '123', name: 'Alice'));
    return UserBloc(getUserUseCase: mockUseCase);
  },
  act: (bloc) => bloc.add(const FetchUser('123')),
  expect: () => [
    const UserState(status: UserStatus.loading),
    const UserState(status: UserStatus.loaded, user: User(id: '123', name: 'Alice')),
  ],
  verify: (bloc) {
    // Vérifier que le bloc respecte isDone (v9)
    verify(() => mockUseCase.call('123')).called(1);
  },
);
```

### Riverpod 3.0 Notifier Tests

L'API Mutations de Riverpod est expérimentale (rupture possible sans version majeure) ; l'exemple teste un Notifier classique.

```dart
test('Notifier method updates state correctly', () async {
  // dispose automatique ; retry (actif par défaut en 3.0) désactivé
  final container = ProviderContainer.test(retry: (_, _) => null);
  
  // Initial state : listen garde un provider autoDispose en vie,
  // et il faut attendre .future avant de lire la valeur
  container.listen(orderNotifierProvider('123'), (_, _) {});
  final initial = await container.read(orderNotifierProvider('123').future);
  expect(initial.id, '123');
  final notifier = container.read(orderNotifierProvider('123').notifier);
  
  // Action
  await notifier.updateOrder(Order(id: '123', name: 'Updated'));
  
  // Vérifier l'état après l'action
  expect(
    container.read(orderNotifierProvider('123')).value?.name,
    'Updated',
  );
});
```

**Source :** [Riverpod — What's new](https://riverpod.dev/docs/whats_new), [Tester les providers](https://riverpod.dev/docs/how_to/testing)

---

This skill provides guidelines and best practices.

See ../../references/flutter/testing.md for detailed documentation.
