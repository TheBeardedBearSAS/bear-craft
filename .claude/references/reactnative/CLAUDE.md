# React Native 0.88 - Quick Reference

## Versions Requises (2026)

| Composant | Version | Notes |
|-----------|---------|-------|
| React Native | 0.88 (bare et Expo SDK 58) | New Architecture activée par défaut |
| Expo SDK | 58 (embarque RN 0.88) | New Architecture on by default |
| Node.js | **26.x** (Active LTS) | RN 0.88 requiert Node 22.13+ (ou 24.3+, 26+) minimum |
| TypeScript | 5.x+ | Strict mode obligatoire |
| React Navigation | 7.x (7.5 courant ; v8 en alpha, à surveiller) | Via Expo Router ou standalone |
| Reanimated | 4 (`^4.0.0`) | `react-native-worklets` (version selon la matrice de compatibilité) + JSI |
| Gesture Handler | **3.0+** | Breaking changes vs 2.x — API Gesture.* |
| TanStack Query | 5.x | `gcTime` remplace `cacheTime` |
| Zustand | 5.x | `useShallow`, API création modifiée vs 4.x |

## Architecture Feature-Based

```
src/
├── app/              # Expo Router (file-based routing)
│   ├── (auth)/       # Auth group
│   ├── (tabs)/       # Main tabs group
│   └── _layout.tsx   # Root layout
├── components/       # ui/, forms/, shared/
├── features/         # Modules métier (auth, profile, settings...)
│   └── [feature]/
│       ├── components/
│       ├── hooks/
│       ├── store/
│       └── types/
├── hooks/            # Custom hooks globaux
├── services/         # API, storage
├── stores/           # Zustand stores globaux
├── navigation/       # Config navigation (si non-Expo)
├── theme/            # Colors, spacing, typography
└── types/            # Types globaux
```

## New Architecture (par défaut depuis RN 0.76, seule disponible depuis 0.82)

| Ancien (Paper / Bridge) | Nouveau (Fabric / TurboModules) |
|------------------------|---------------------------------|
| Bridge JSON asynchrone | JSI : appels synchrones JS ↔ C++ |
| `NativeModules` JSON | TurboModules : interfaces TypeSpec typées |
| UI Manager | Fabric : rendu concurrent C++ |
| Hermes optionnel | Hermes V1 par défaut |

Depuis RN 0.82, la New Architecture est la seule disponible : aucun flag à définir (`newArchEnabled=false` et `RCT_NEW_ARCH_ENABLED=0` sont ignorés).

> Expo SDK 52+ active la New Architecture par défaut — aucune config requise.

## Gesture Handler 3.0 — Breaking Changes

```bash
npm install react-native-gesture-handler@^3.0.0
```

```typescript
// ✅ RNGH 3.0 — GestureHandlerRootView obligatoire
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {/* ... */}
    </GestureHandlerRootView>
  );
}

// ✅ Nouvelle API Gesture (remplace PanGestureHandler/TapGestureHandler composants)
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

const tap = Gesture.Tap().onEnd(() => console.log('tapped'));
```

**Source :** [RNGH 3.0 Migration Guide](https://docs.swmansion.com/react-native-gesture-handler/docs/fundamentals/migrating-from-2.x/)

## Navigation — Expo Router vs React Navigation 7

| Scénario | Solution |
|----------|----------|
| Projet Expo (recommandé) | **Expo Router** — file-based, type-safe, deep linking auto |
| Projet bare sans Expo | **React Navigation 7** standalone (`@react-navigation/native`) |
| Migration Expo → Expo Router | Expo Router 58.x (versionné avec le SDK Expo) |

```typescript
// React Navigation 7 — setup bare (non-Expo)
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={HomeScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
```

## Reanimated 4 + Bridgeless Mode

Reanimated 4 (`^4.0.0`) utilise **`react-native-worklets`** — animations sur le UI thread via JSI, zéro Bridge, 60 fps garanti.

```typescript
const animatedStyle = useAnimatedStyle(() => {
  'worklet';
  return { transform: [{ translateX: offset.value }] };
});
```

**New Architecture (obligatoire depuis RN 0.82) :** le legacy bridge a disparu (JSI only). Il n'y a plus de clé `bridgelessEnabled` à activer dans `gradle.properties` : ne pas en ajouter.

## RN 0.88 et Expo SDK 58

> **Expo SDK 58 embarque RN 0.88** (0.88.2, dernier patch 0.88 ; le `latest` npm est 0.89.1, hors SDK 58). Ne pas mélanger : un projet Expo suit la version RN de son SDK.

| Sujet | Bonne pratique |
|-------|----------------|
| Expo Router | le cœur de navigation a été refondu (état de navigation déterministe, l'essentiel de l'API React Navigation forkée supprimé). Si vous avez un navigateur custom ou des imports depuis `expo-router/react-navigation`, certaines API ont été déplacées ou retirées : suivre le guide de migration SDK 57 vers 58. `withLayoutContext` est déprécié au profit de `integrateWithRouter` |
| Expo Router web | `web.output` vaut `"server"` par défaut s'il n'est pas défini (définir `"static"` et activer l'option `apiRoutes` du config plugin pour conserver le comportement du SDK 57) ; les routes asynchrones sont activées par défaut sur le web (`asyncRoutes: { web: false }` pour les désactiver) ; les safe areas web utilisent désormais le CSS `env(safe-area-inset-*)` à la place de `react-native-safe-area-context` |
| iOS (prebuild) | `npx expo prebuild` génère désormais `SceneDelegate.swift` et une entrée `UIApplicationSceneManifest` dans `Info.plist` ; la `UIWindow` est créée par le scene delegate et non plus dans `didFinishLaunchingWithOptions`. Un `AppDelegate.swift` personnalisé qui crée la fenêtre doit être migré (guide : https://expo.fyi/ios-scene-lifecycle) |
| Android (R8) | R8 est activé par défaut en build release (`android.enableMinifyInReleaseBuilds=true`) ; les bibliothèques qui s'appuient sur la réflexion peuvent nécessiter des règles keep ProGuard ; désactivation via `android.enableMinifyInReleaseBuilds=false` avec `expo-build-properties` |
| Node.js | 22.13+ (branche 22), 24.3+ (branche 24) ou 26+ ; les versions impaires (23, 25) ne sont pas supportées |
| Nouveautés RN 0.88 | dispatch d'événements web par défaut ; `fontVariationSettings` (polices variables) sur `Text` et `TextInput` ; support du cycle de vie SceneDelegate sur iOS ; support d'`ArrayBuffer` dans les TurboModules Java ; support expérimental de Swift Package Manager ; React 19.3.0 et Metro 0.87. Aucun breaking change côté utilisateur |
| TypeScript strict | l'opt-out via `tsconfig.json` sera retiré après RN 0.89 |
| Reanimated | Reanimated 4.7.x supporte RN 0.86-0.88 (avec `react-native-worklets` 0.13.x), 4.8.x et 4.9.x supportent RN 0.87-0.89 (worklets 0.14.x et 0.15.x) ; matrice : docs.swmansion.com/react-native-reanimated/docs/guides/compatibility). Expo SDK 58 embarque Reanimated 4.7.1 et `expo-router` ~58.1.2 (`bundledNativeModules.json` d'`expo@58.1.5`) |
| Worklets bundle mode | Le bundle mode de Worklets est expérimental et non supporté : **ne pas l'utiliser en production** |
| `expo-file-system` | SDK 58 : `File.write()` est désormais asynchrone (à `await`) ; `File.writeSync()` conserve l'ancien comportement |
| Builds | Préférer les **development builds** à Expo Go dès que l'on vise les stores |
| `expo prebuild` | `expo prebuild` nettoie et régénère `android/` et `ios/` par défaut (`--no-clean` pour les conserver) |
| Navigation | React Navigation 8 est en alpha : à surveiller, rester sur 7.x en production |

**Breaking changes RN 0.87 (toujours applicables) :** API TypeScript stricte par défaut (imports profonds `react-native/Libraries/*` interdits, opt-out retiré après 0.89) ; `InteractionManager` retiré (utiliser `requestIdleCallback`) ; `ImageBackground` déprécié (`View` + `Image` absolu) ; props `Modal.animated` et `StatusBar` `backgroundColor`/`translucent` retirées ; Node 22.13+, Kotlin 2.0+ ; AGP 9 supporté (`android.builtInKotlin=false` et `android.newDsl=false` pour garder l'ancien comportement) ; Swift Package Manager iOS expérimental (opt-in, CocoaPods reste le défaut).

**Sources :** [RN 0.88](https://reactnative.dev/blog/2026/10/16/react-native-0.88), [Expo SDK 58](https://expo.dev/changelog/sdk-58), [RN 0.87](https://reactnative.dev/blog/2026/08/11/react-native-0.87)

## RN 0.89 (Expo SDK 59 bêta)

> **Rester en RN 0.88 tant qu'Expo SDK 59 n'est pas stable** : le SDK 58 embarque 0.88, le SDK 59 bêta (2026-12-16) embarque 0.89.1. Les points ci-dessous ne concernent que les projets RN nus ou déjà passés en 0.89.

| Sujet | Bonne pratique |
|-------|----------------|
| Swift Package Manager | par défaut pour les nouveaux projets : `init` exécute `react-native spm add --deintegrate` et ne lance plus `pod install` (expérimental depuis 0.87). Depuis 0.88 : ajouter `@react-native/community-cli-plugin` aux `devDependencies` (même version que `react-native`), lancer `react-native spm update`, puis nettoyer le dossier de build Xcode une fois (sinon « failed to emit precompiled module ») |
| Animated | le Shared Animation Backend (introduit en 0.85) est activé par défaut : les props de layout (dimensions, position, flex, marges, padding, border width, gap) s'animent avec `useNativeDriver: true` ; avant 0.89 elles exigeaient `useNativeDriver: false`. Vérifier les animations après la mise à jour ; les bibliothèques qui référencent encore `RCTNativeAnimatedModule` sur iOS doivent migrer |
| Hooks et globals | hook `useAppState` ; `structuredClone` et `DOMException` globaux |
| Breaking changes | Android : `targetSdk` 37, Kotlin 2.3.21 (API Kotlin 2.1 minimum pour le plugin Gradle) ; `TextInput` `blurOnSubmit` (→ `submitBehavior`), `View` `hasTVPreferredFocus` et `@react-native/assets-registry` retirés ; iOS : `RCTNativeAnimatedModule` et `bridgelessEnabled` retirés ; `@react-native/community-cli-plugin` à déclarer dans `devDependencies` ; Metro 0.88 change la résolution d'`exports` |

**Source :** [RN 0.89](https://reactnative.dev/blog/2026/12/09/react-native-0.89)
