---
name: testing-reactnative
description: Testing React Native 0.88+. Use when writing tests, reviewing test coverage, or setting up testing.
context: fork
---

# Testing React Native 0.88+

Ce skill fournit les bonnes pratiques de test pour React Native 0.88+ avec la New Architecture.

## Principes clés

- **React Native Testing Library (RNTL 14)** : tester le comportement utilisateur, pas l'implémentation
- **RNTL 14 est asynchrone** : `await` sur `render`, `fireEvent`, `renderHook`, `act`, `rerender` et `unmount`
- **Jest** : runner de tests avec mocks natifs ; depuis RN 0.85, `preset: '@react-native/jest-preset'` (paquet à installer en devDependency, `preset: 'react-native'` échoue)
- **Prérequis RNTL 14** : React >= 19, `test-renderer` 1.x (remplace `react-test-renderer`), Node ^22.13 ou >= 24
- **Maestro** (flows YAML, 2.x) ou **Detox** : tests E2E pour flows critiques. Detox n'annonce officiellement que RN 0.77 à 0.84 ([README](https://github.com/wix/Detox)) : avec RN 0.88, préférer Maestro ou valider Detox sur le projet
- **Couverture >= 80%** pour la logique métier

## Spécificités React Native 0.88+

- **TurboModules** : mocker les modules natifs JSI synchrones (pas de bridge)
- **Fabric** : tester les composants natifs avec la nouvelle architecture de rendu
- **Reanimated 4.x** : tester les animations avec `useAnimatedStyle` et worklets

## Références

**Sources :** [RN Testing Library](https://callstack.github.io/react-native-testing-library/), [Maestro](https://docs.maestro.dev/), [Detox](https://wix.github.io/Detox/)
