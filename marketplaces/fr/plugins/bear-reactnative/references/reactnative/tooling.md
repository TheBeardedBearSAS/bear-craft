# Tooling React Native - Expo & EAS

## Introduction

Ce document couvre les outils essentiels pour le développement React Native avec Expo.

---

## Prérequis Système

### Node.js >= 22.13 (obligatoire pour RN 0.88)

React Native 0.88 requiert **Node.js 22.13+** (ou 24.3+, 26+). Version recommandée : **Node.js 26** (Active LTS) ; 24 et 22 sont en Maintenance LTS.

```bash
# Vérifier la version
node --version  # Doit être >= 22.0.0

# Installer via nvm (recommandé)
nvm install 26
nvm use 26
nvm alias default 22
```

> Les versions Node < 22 ne sont plus supportées avec RN 0.88. Mettre à jour avant de migrer.

### React Native Gesture Handler 3.0.0 — Changements Breaking

RNGH 3.0.0 introduit des changements de rupture avec RN 0.85 :

```typescript
// ✅ RNGH 3.0 — GestureHandlerRootView obligatoire au niveau racine
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {/* ... */}
    </GestureHandlerRootView>
  );
}

// Breaking : ancienne API composants (PanGestureHandler, TapGestureHandler)
// → migrer vers : Gesture.Pan(), Gesture.Tap() (nouvelle API Gesture)
```

**Source :** [Guide de migration RNGH 3.0](https://docs.swmansion.com/react-native-gesture-handler/docs/fundamentals/migrating-from-2.x/)

---

## Expo CLI

### Installation

```bash
# Pas d'installation globale (expo-cli est déprécié) : utiliser npx
npx expo
```

### Commandes essentielles

```bash
# Créer nouveau projet
npx create-expo-app my-app --template
npx create-expo-app my-app --template blank-typescript

# Démarrer dev server
npx expo start
npx expo start --clear  # Vider le cache
npx expo start --tunnel # Exposer via un tunnel (LAN)

# Lancer sur une plateforme donnée
npx expo start --ios
npx expo start --android
npx expo start --web

# Prebuild (générer les dossiers natifs)
npx expo prebuild
npx expo prebuild --clean

# Installer des paquets
npx expo install expo-camera
npx expo install --fix  # Corriger les versions incompatibles

# Doctor (vérifier l'installation)
npx expo-doctor

# Mettre à niveau le projet
npx expo install expo@latest
npx expo install --fix
```

---

## EAS (Expo Application Services)

### Installation

```bash
npm install -g eas-cli
eas login
```

### EAS Build

```bash
# Configure
eas build:configure

# Build iOS
eas build --platform ios
eas build --platform ios --profile preview

# Build Android
eas build --platform android
eas build --platform android --profile preview

# Construire les deux
eas build --platform all

# Build local
eas build --platform ios --local
```

### Configuration d'eas.json

```json
{
  "cli": {
    "version": ">= 5.9.1"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "ios": {
        "simulator": true
      },
      "android": {
        "buildType": "apk"
      }
    },
    "preview": {
      "distribution": "internal",
      "ios": {
        "simulator": false
      },
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "ios": {
        "resourceClass": "m1-medium"
      },
      "android": {
        "buildType": "aab"
      }
    }
  },
  "submit": {
    "production": {
      "ios": {
        "appleId": "your-apple-id@example.com",
        "ascAppId": "1234567890",
        "appleTeamId": "ABCD1234"
      },
      "android": {
        "serviceAccountKeyPath": "./service-account.json",
        "track": "internal"
      }
    }
  }
}
```

### EAS Update

```bash
# Configure
eas update:configure

# Publier une mise à jour
eas update --branch production --message "Bug fixes"

# Consulter les mises à jour
eas update:list
```

---

## Metro Bundler

### metro.config.js

```javascript
// En savoir plus : https://docs.expo.dev/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Prendre en charge d'autres types de fichiers
config.resolver.assetExts.push(
  'db',
  'mp3',
  'ttf',
  'obj',
  'png',
  'jpg'
);

// Prendre en charge les fichiers .cjs
config.resolver.sourceExts.push('cjs');

module.exports = config;
```

### Vider le Cache

```bash
# Vider le cache Metro
npx expo start --clear

# Ou manuellement
rm -rf node_modules/.cache
```

---

## Metro TLS (0.85+ / 0.85+)

Depuis RN 0.85, Metro accepte un objet `server.tls` dans `metro.config.js`, activant HTTPS et WSS (WebSocket sécurisé pour Fast Refresh) pendant le développement local.

### Cas d'usage

| Cas | Pourquoi Metro TLS |
|-----|--------------------|
| Deep links HTTPS | Tester `applinks:` et Universal Links sans serveur distant |
| APIs à origine sécurisée | Certaines APIs refusent les origines non-HTTPS (CSP, CORS strict) |
| Réseaux d'entreprise | Proxys qui bloquent le trafic HTTP non chiffré |
| Service Workers / PWA web | Requiert HTTPS même en développement |

### Configuration

```javascript
// metro.config.js (bare RN 0.85+ / 0.85+)
const { getDefaultConfig } = require('@react-native/metro-config');
const fs = require('fs');

const config = getDefaultConfig(__dirname);

// Activer TLS pour Metro dev server
config.server = {
  ...config.server,
  tls: {
    // Générer avec : mkcert localhost 127.0.0.1
    key: fs.readFileSync('./certs/localhost-key.pem'),
    cert: fs.readFileSync('./certs/localhost.pem'),
  },
};

module.exports = config;
```

### Générer un certificat local de confiance

```bash
# Installer mkcert (macOS)
brew install mkcert
mkcert -install  # Installe la CA locale dans le keystore système

# Générer le certificat
mkdir -p certs
mkcert -key-file certs/localhost-key.pem -cert-file certs/localhost.pem localhost 127.0.0.1

# .gitignore : ne jamais commiter les certificats
echo "certs/" >> .gitignore
```

### Démarrer Metro en HTTPS

```bash
# Bare RN
npx react-native start

# Expo (passe la config metro.config.js automatiquement)
npx expo start
```

> **Note :** La configuration `server.tls` est disponible aussi bien pour bare RN (`@react-native/metro-config`) que pour Expo (`expo/metro-config`) — Metro lit la même clé `server.tls` dans les deux cas.

---

## Outils de Développement

### React Native Debugger

```bash
# Install
brew install --cask react-native-debugger

# Ou télécharger depuis GitHub
# https://github.com/jhen0409/react-native-debugger
```

### React Native DevTools (stable depuis RN 0.76, défaut depuis RN 0.85+)

Flipper est déprécié depuis React Native 0.73. Le remplacement officiel est **React Native DevTools**, intégré nativement dans Metro. DevTools est stable depuis RN 0.76 et est le débogueur par défaut depuis RN 0.85 — aucun flag CLI n'est requis.

```bash
# Démarrer Metro normalement — DevTools s'ouvre via le menu dev ou en appuyant sur `j`
npx react-native start

# Ouvrir depuis l'app via le menu dev
# iOS : Cmd+D (simulateur) ou secouer l'appareil
# Android : Cmd+M (émulateur) ou secouer l'appareil
# Sélectionner "Open DevTools" dans le menu

# Ou appuyer sur `j` dans le terminal Metro pour ouvrir DevTools directement
```

#### Fonctionnalités React Native DevTools 0.85+

| Outil | Description |
|-------|-------------|
| **Network Inspector** | Inspecter les requêtes HTTP/WebSocket — remplace le plugin Flipper Network |
| **React Component Inspector** | Arbre de composants, props, state — React DevTools intégré |
| **Hermes CDP Debugger** | Points d'arrêt, exécution pas à pas, expressions de surveillance via Chrome DevTools Protocol |
| **Console & Profiler** | Logs, profilage du thread JS, flamegraphs |
| **Source maps** | Naviguer dans le code source TypeScript (Hermes + sourcemaps) |

> **Note historique :** Flipper (`brew install --cask flipper`) fonctionnait avec les versions < 0.73. Il n'est plus maintenu pour la Nouvelle Architecture et ne doit pas être utilisé sur RN 0.73+.

### Extensions VS Code

```json
{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "dsznajder.es7-react-js-snippets",
    "expo.vscode-expo-tools",
    "bradlc.vscode-tailwindcss",
    "prisma.prisma",
    "gruntfuggly.todo-tree"
  ]
}
```

---

## Gestion des paquets

### npm vs yarn

```bash
# npm
npm install
npm install package-name
npm install --save-dev package-name
npm run script-name

# yarn
yarn
yarn add package-name
yarn add -D package-name
yarn script-name

# Préférer npm pour les projets Expo (meilleure compatibilité)
```

### Gestion des versions

```bash
# Vérifier les paquets obsolètes
npm outdated

# Mettre à jour les paquets
npx expo install --fix

# Mettre à jour un paquet précis
npx expo install expo-camera@latest
```

---

## Checklist du tooling

- [ ] Node.js >= 22.13 installé
- [ ] Expo CLI installé
- [ ] EAS CLI configuré
- [ ] Metro config optimisé
- [ ] Débogueur configuré (React Native DevTools — défaut depuis RN 0.85+, aucun flag requis, appuyer sur `j` dans Metro ou menu dev)
- [ ] Metro TLS configuré si HTTPS local requis (deep links, origines sécurisées)
- [ ] VS Code extensions installées
- [ ] Package manager cohérent (npm)
- [ ] Scripts npm configurés

## React Native 0.88 et Expo SDK 58

**Expo SDK 58 embarque RN 0.88** (0.88.2, dernier patch 0.88 ; le `latest` npm est 0.89.1, hors SDK 58). Un projet Expo suit la version RN de son SDK.

- Expo Router (SDK 58) : le cœur de navigation a été refondu (état de navigation déterministe, l'essentiel de l'API React Navigation forkée supprimé). Si vous avez un navigateur custom ou des imports depuis `expo-router/react-navigation`, certaines API ont été déplacées ou retirées : suivre le guide de migration SDK 57 vers 58. `withLayoutContext` est déprécié au profit de `integrateWithRouter`
- Expo Router web : `web.output` vaut `"server"` par défaut s'il n'est pas défini (définir `"static"` et activer l'option `apiRoutes` du config plugin pour conserver le comportement du SDK 57) ; les routes asynchrones sont activées par défaut sur le web (`asyncRoutes: { web: false }` pour les désactiver) ; les safe areas web utilisent désormais le CSS `env(safe-area-inset-*)` à la place de `react-native-safe-area-context`
- iOS : `npx expo prebuild` génère désormais `SceneDelegate.swift` et une entrée `UIApplicationSceneManifest` dans `Info.plist` ; la `UIWindow` est créée par le scene delegate et non plus dans `didFinishLaunchingWithOptions`. Un `AppDelegate.swift` personnalisé qui crée la fenêtre doit être migré (guide : https://expo.fyi/ios-scene-lifecycle)
- Android : R8 est activé par défaut en build release (`android.enableMinifyInReleaseBuilds=true`) ; les bibliothèques qui s'appuient sur la réflexion peuvent nécessiter des règles keep ProGuard ; désactivation via `android.enableMinifyInReleaseBuilds=false` avec `expo-build-properties`
- Node.js : 22.13+ (branche 22), 24.3+ (branche 24) ou 26+ ; les versions impaires (23, 25) ne sont pas supportées
- Points clés RN 0.88 : dispatch d'événements web par défaut ; `fontVariationSettings` (polices variables) sur `Text` et `TextInput` ; support du cycle de vie SceneDelegate sur iOS ; support d'`ArrayBuffer` dans les TurboModules Java ; support expérimental de Swift Package Manager ; React 19.3.0 et Metro 0.87. Aucun breaking change côté utilisateur
- L'API TypeScript stricte est le défaut du SDK 58 : l'opt-out via `tsconfig.json` sera retiré après RN 0.89
- Reanimated 4.7.x supporte RN 0.86-0.88 (avec `react-native-worklets` 0.13.x) ; Expo SDK 58 embarque Reanimated 4.7.1 et `expo-router` ~58.1.2
- `expo-file-system` (SDK 58) : `File.write()` est désormais asynchrone (retourne une promesse, à `await`) ; `File.writeSync()` conserve l'ancien comportement
- Le bundle mode de Worklets est expérimental et non supporté : **ne pas l'utiliser en production**
- Préférer les **development builds** à Expo Go dès que l'on vise les stores
- `expo prebuild` nettoie et régénère `android/` et `ios/` par défaut (`--no-clean` pour les conserver)
- React Navigation 8 est en alpha : à surveiller, rester sur 7.x en production

**Breaking changes RN 0.87 (toujours applicables) :** API TypeScript stricte par défaut (imports profonds `react-native/Libraries/*` interdits, opt-out retiré après 0.89) ; `InteractionManager` retiré (utiliser `requestIdleCallback`) ; `ImageBackground` déprécié (`Image` absolu dans une `View`) ; props `Modal.animated` et `StatusBar` `backgroundColor`/`translucent` retirées ; Node 22.13+, Kotlin 2.0+ ; AGP 9 supporté (`android.builtInKotlin=false` et `android.newDsl=false` conservent l'ancien comportement) ; Swift Package Manager iOS expérimental en opt-in (CocoaPods reste le défaut).

**Sources :** [RN 0.88](https://reactnative.dev/blog/2026/10/16/react-native-0.88), [Expo SDK 58](https://expo.dev/changelog/sdk-58), [RN 0.87](https://reactnative.dev/blog/2026/08/11/react-native-0.87)

## React Native 0.89 (Expo SDK 59 bêta)

> **Rester en RN 0.88 tant qu'Expo SDK 59 n'est pas stable** : le SDK 58 embarque 0.88, le SDK 59 bêta (2026-12-16) embarque 0.89.1. Les points ci-dessous ne concernent que les projets RN nus ou déjà passés en 0.89.

- Swift Package Manager est le défaut des nouveaux projets : `init` exécute `react-native spm add --deintegrate` et ne lance plus `pod install` (expérimental depuis 0.87). Depuis 0.88 : ajouter `@react-native/community-cli-plugin` aux `devDependencies` (même version que `react-native`), lancer `react-native spm update`, puis nettoyer le dossier de build Xcode une fois (sinon « failed to emit precompiled module »)
- Shared Animation Backend activé par défaut (introduit en 0.85) : les props de layout s'animent avec le native driver (`useNativeDriver: true`) ; avant 0.89 elles exigeaient `useNativeDriver: false`. Vérifier les animations après la mise à jour ; les bibliothèques qui référencent encore `RCTNativeAnimatedModule` sur iOS doivent migrer
- Hook `useAppState` ; `structuredClone` et `DOMException` globaux ; voir les sections « Breaking Changes » de l'annonce officielle pour la toolchain minimale et les changements d'API
- Breaking changes : Android `targetSdk` 37, Kotlin 2.3.21 embarqué (API Kotlin 2.1 minimum pour le plugin Gradle) ; `TextInput` `blurOnSubmit` (utiliser `submitBehavior`), `View` `hasTVPreferredFocus` et `@react-native/assets-registry` retirés ; `RCTNativeAnimatedModule` et `bridgelessEnabled` retirés sur iOS ; `@react-native/community-cli-plugin` à déclarer dans `devDependencies` ; Metro 0.88 change la résolution d'`exports`

**Source :** [RN 0.89](https://reactnative.dev/blog/2026/12/09/react-native-0.89)