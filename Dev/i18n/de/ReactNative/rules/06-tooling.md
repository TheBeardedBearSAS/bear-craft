# Tooling React Native - Expo & EAS

## Einführung

Dieses Dokument behandelt die wesentlichen Werkzeuge für die React Native Entwicklung mit Expo.

---

## Systemvoraussetzungen

### Node.js >= 22.13 (erforderlich für RN 0.88)

React Native 0.88 erfordert **Node.js 22.13+** (oder 24.3+, 26+). Empfohlen: **Node.js 26** (Active LTS); 24 und 22 sind in Maintenance LTS.

```bash
# Version prüfen
node --version  # Muss >= 22.0.0 sein

# Installation via nvm (empfohlen)
nvm install 26
nvm use 26
nvm alias default 22
```

> Node-Versionen < 22 werden mit RN 0.88 nicht mehr unterstützt. Vor der Migration aktualisieren.

### React Native Gesture Handler 3.0.0 — Breaking Changes (inkompatible Änderungen)

RNGH 3.0.0 führt Breaking Changes mit RN 0.85 ein:

```typescript
// ✅ RNGH 3.0 — GestureHandlerRootView auf Root-Ebene erforderlich
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {/* ... */}
    </GestureHandlerRootView>
  );
}

// Breaking: alte Komponenten-API (PanGestureHandler, TapGestureHandler)
// → migrieren zu: Gesture.Pan(), Gesture.Tap() (neue Gesture-API)
```

**Quelle:** [RNGH 3.0 Migrationsleitfaden](https://docs.swmansion.com/react-native-gesture-handler/docs/fundamentals/migrating-from-2.x/)

---

## Expo CLI

### Installation

```bash
# Keine globale Installation (expo-cli ist veraltet): npx verwenden
npx expo
```

### Wichtige Befehle

```bash
# Neues Projekt erstellen
npx create-expo-app my-app --template
npx create-expo-app my-app --template blank-typescript

# Dev-Server starten
npx expo start
npx expo start --clear  # Cache leeren
npx expo start --tunnel # Via Tunnel freigeben (LAN)

# Auf bestimmter Plattform ausführen
npx expo start --ios
npx expo start --android
npx expo start --web

# Prebuild (native Ordner generieren)
npx expo prebuild
npx expo prebuild --clean

# Pakete installieren
npx expo install expo-camera
npx expo install --fix  # Versionsinkonsistenzen beheben

# Doctor (Setup prüfen)
npx expo-doctor

# Projekt aktualisieren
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
# Konfigurieren
eas build:configure

# iOS Build
eas build --platform ios
eas build --platform ios --profile preview

# Android Build
eas build --platform android
eas build --platform android --profile preview

# Beide Plattformen
eas build --platform all

# Lokaler Build
eas build --platform ios --local
```

### eas.json Konfiguration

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
# Konfigurieren
eas update:configure

# Update veröffentlichen
eas update --branch production --message "Bug fixes"

# Updates anzeigen
eas update:list
```

---

## Metro Bundler

### metro.config.js

```javascript
// Mehr erfahren: https://docs.expo.dev/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Unterstützung für zusätzliche Dateitypen hinzufügen
config.resolver.assetExts.push(
  'db',
  'mp3',
  'ttf',
  'obj',
  'png',
  'jpg'
);

// Unterstützung für .cjs-Dateien hinzufügen
config.resolver.sourceExts.push('cjs');

module.exports = config;
```

### Cache leeren

```bash
# Metro-Cache leeren
npx expo start --clear

# Oder manuell
rm -rf node_modules/.cache
```

---

## Metro TLS (0.85+ / 0.85+)

Seit RN 0.85 akzeptiert Metro ein `server.tls`-Objekt in `metro.config.js` und ermöglicht damit HTTPS und WSS (sicheres WebSocket für Fast Refresh) während der lokalen Entwicklung.

### Anwendungsfälle

| Fall | Warum Metro TLS |
|------|----------------|
| HTTPS Deep Links | `applinks:` und Universal Links ohne Remote-Server testen |
| APIs mit sicherem Ursprung | Manche APIs lehnen non-HTTPS-Ursprünge ab (CSP, striktes CORS) |
| Unternehmensnetzwerke | Proxys, die unverschlüsselten HTTP-Verkehr blockieren |
| Service Workers / PWA Web | HTTPS auch in der Entwicklung erforderlich |

### Konfiguration

```javascript
// metro.config.js (bare RN 0.85+ / 0.85+)
const { getDefaultConfig } = require('@react-native/metro-config');
const fs = require('fs');

const config = getDefaultConfig(__dirname);

// TLS für Metro Dev Server aktivieren
config.server = {
  ...config.server,
  tls: {
    // Generieren mit: mkcert localhost 127.0.0.1
    key: fs.readFileSync('./certs/localhost-key.pem'),
    cert: fs.readFileSync('./certs/localhost.pem'),
  },
};

module.exports = config;
```

### Lokal vertrauenswürdiges Zertifikat erstellen

```bash
# mkcert installieren (macOS)
brew install mkcert
mkcert -install  # Lokale CA im System-Keystore installieren

# Zertifikat generieren
mkdir -p certs
mkcert -key-file certs/localhost-key.pem -cert-file certs/localhost.pem localhost 127.0.0.1

# .gitignore: Zertifikate niemals ins Repository einchecken
echo "certs/" >> .gitignore
```

### Metro mit HTTPS starten

```bash
# Bare RN
npx react-native start

# Expo (übergibt metro.config.js automatisch)
npx expo start
```

> **Hinweis:** Die `server.tls`-Konfiguration ist sowohl für bare RN (`@react-native/metro-config`) als auch für Expo (`expo/metro-config`) verfügbar — Metro liest denselben `server.tls`-Schlüssel in beiden Fällen.

---

## Entwicklungswerkzeuge

### React Native Debugger

```bash
# Installieren
brew install --cask react-native-debugger

# Oder von GitHub herunterladen
# https://github.com/jhen0409/react-native-debugger
```

### React Native DevTools (stabil seit RN 0.76, Standard seit RN 0.85+)

Flipper ist seit React Native 0.73 veraltet. Der offizielle Ersatz sind die **React Native DevTools**, nativ in Metro integriert. DevTools ist seit RN 0.76 stabil und seit RN 0.85 der Standard-Debugger — kein CLI-Flag erforderlich.

```bash
# Metro normal starten — DevTools öffnet sich über das Dev-Menü oder durch Drücken von `j`
npx react-native start

# Aus der App über das Dev-Menü öffnen
# iOS: Cmd+D (Simulator) oder Gerät schütteln
# Android: Cmd+M (Emulator) oder Gerät schütteln
# Im Menü "Open DevTools" auswählen

# Oder `j` im Metro-Terminal drücken, um DevTools direkt zu öffnen
```

#### React Native DevTools 0.85+ — Funktionen

| Werkzeug | Beschreibung |
|---------|--------------|
| **Network Inspector** | HTTP/WebSocket-Anfragen inspizieren — ersetzt das Flipper Network Plugin |
| **React Component Inspector** | Komponentenbaum, Props, State — integrierte React DevTools |
| **Hermes CDP Debugger** | Breakpoints, Einzelschrittausführung, Watch-Ausdrücke via Chrome DevTools Protocol |
| **Console & Profiler** | Logs, JS-Thread-Profiling, Flamegraphs |
| **Source maps** | TypeScript-Quellcode navigieren (Hermes + Sourcemaps) |

> **Historischer Hinweis:** Flipper (`brew install --cask flipper`) funktionierte mit Versionen < 0.73. Es wird für die Neue Architektur nicht mehr gewartet und darf bei RN 0.73+ nicht verwendet werden.

### VS Code Erweiterungen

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

## Paketverwaltung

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

# npm für Expo-Projekte bevorzugen (bessere Kompatibilität)
```

### Versionsverwaltung

```bash
# Veraltete Pakete prüfen
npm outdated

# Pakete aktualisieren
npx expo install --fix

# Einzelnes Paket aktualisieren
npx expo install expo-camera@latest
```

---

## Tooling-Checkliste

- [ ] Node.js >= 22.13 installiert
- [ ] Expo CLI installiert
- [ ] EAS CLI konfiguriert
- [ ] Metro-Konfiguration optimiert
- [ ] Debugger konfiguriert (React Native DevTools — Standard seit RN 0.85+, kein Flag erforderlich, `j` in Metro drücken oder Dev-Menü nutzen)
- [ ] Metro TLS konfiguriert, wenn lokales HTTPS erforderlich (Deep Links, sichere Ursprünge)
- [ ] VS Code-Erweiterungen installiert
- [ ] Einheitlicher Package Manager (npm)
- [ ] npm-Skripte konfiguriert

## React Native 0.88 und Expo SDK 58

**Expo SDK 58 liefert RN 0.88** (0.88.2, letzter 0.88-Patch; npm-`latest` ist 0.89.1, nicht für SDK 58). Ein Expo-Projekt folgt der RN-Version seines SDK.

- Expo Router (SDK 58): Der Navigationskern wurde überarbeitet (deterministischer Navigationszustand, der größte Teil der geforkten React-Navigation-API entfernt). Bei einem eigenen Navigator oder Imports aus `expo-router/react-navigation` wurden einige APIs verschoben oder entfernt: dem Migrationsleitfaden SDK 57 auf 58 folgen. `withLayoutContext` ist zugunsten von `integrateWithRouter` veraltet
- Expo Router Web: `web.output` ist standardmäßig `"server"`, wenn nicht gesetzt (`"static"` setzen und die Option `apiRoutes` des Config-Plugins aktivieren, um das Verhalten von SDK 57 beizubehalten); asynchrone Routen sind im Web standardmäßig aktiviert (`asyncRoutes: { web: false }` zum Deaktivieren); Web-Safe-Areas verwenden jetzt das CSS `env(safe-area-inset-*)` statt `react-native-safe-area-context`
- iOS: `npx expo prebuild` erzeugt jetzt `SceneDelegate.swift` und einen `UIApplicationSceneManifest`-Eintrag in `Info.plist`; das `UIWindow` wird vom Scene Delegate statt in `didFinishLaunchingWithOptions` erstellt. Ein angepasstes `AppDelegate.swift`, das das Fenster erstellt, muss migriert werden (Leitfaden: https://expo.fyi/ios-scene-lifecycle)
- Android: R8 ist in Release-Builds standardmäßig aktiviert (`android.enableMinifyInReleaseBuilds=true`); Bibliotheken, die auf Reflection beruhen, benötigen ggf. ProGuard-Keep-Regeln; Deaktivierung über `android.enableMinifyInReleaseBuilds=false` mit `expo-build-properties`
- Node.js: 22.13+ (Linie 22), 24.3+ (Linie 24) oder 26+; ungerade Versionen (23, 25) werden nicht unterstützt
- Highlights von RN 0.88: webbasiertes Event-Dispatching standardmäßig; `fontVariationSettings` (variable Schriften) für `Text` und `TextInput`; SceneDelegate-Lifecycle-Unterstützung unter iOS; `ArrayBuffer`-Unterstützung in Java-TurboModules; experimentelle Swift-Package-Manager-Unterstützung; React 19.3.0 und Metro 0.87. Keine Breaking Changes für Nutzer
- Die strikte TypeScript-API ist in SDK 58 der Standard: Das Opt-out in `tsconfig.json` wird nach RN 0.89 entfernt
- Reanimated 4.7.x unterstützt RN 0.86-0.88 (mit `react-native-worklets` 0.13.x); Expo SDK 58 enthält Reanimated 4.7.1 und `expo-router` ~58.1.2
- `expo-file-system` (SDK 58): `File.write()` ist jetzt asynchron (liefert ein Promise, mit `await` aufrufen); `File.writeSync()` behält das bisherige Verhalten
- Der Worklets-Bundle-Modus ist experimentell und nicht unterstützt: **nicht in Produktion verwenden**
- **Development Builds** gegenüber Expo Go bevorzugen, wenn die Stores angepeilt werden
- `expo prebuild` bereinigt und regeneriert `android/` und `ios/` standardmäßig (`--no-clean`, um sie zu behalten)
- React Navigation 8 ist in Alpha: beobachten, in Produktion bei 7.x bleiben

**Breaking Changes RN 0.87 (weiterhin gültig):** strikte TypeScript-API standardmäßig (Deep Imports von `react-native/Libraries/*` verboten, Opt-out wird nach 0.89 entfernt); `InteractionManager` entfernt (`requestIdleCallback` verwenden); `ImageBackground` veraltet (absolutes `Image` in einer `View`); Props `Modal.animated` und `StatusBar` `backgroundColor`/`translucent` entfernt; Node 22.13+, Kotlin 2.0+; AGP 9 unterstützt (`android.builtInKotlin=false` und `android.newDsl=false` behalten das alte Verhalten); experimenteller Swift Package Manager unter iOS als Opt-in (CocoaPods bleibt Standard).

**Quellen:** [RN 0.88](https://reactnative.dev/blog/2026/10/16/react-native-0.88), [Expo SDK 58](https://expo.dev/changelog/sdk-58), [RN 0.87](https://reactnative.dev/blog/2026/08/11/react-native-0.87)

## React Native 0.89 (Expo SDK 59 Beta)

> **Bei RN 0.88 bleiben, bis Expo SDK 59 stabil ist**: SDK 58 enthält 0.88, SDK 59 Beta (2026-12-16) enthält 0.89.1. Die folgenden Punkte betreffen nur reine RN-Projekte oder Projekte, die bereits auf 0.89 sind.

- Swift Package Manager ist der Standard für neue Projekte: `init` führt `react-native spm add --deintegrate` aus und startet kein `pod install` mehr (experimentell seit 0.87). Ab 0.88: `@react-native/community-cli-plugin` in die `devDependencies` aufnehmen (gleiche Version wie `react-native`), `react-native spm update` ausführen und den Xcode-Build-Ordner einmal bereinigen (sonst kann der erste Build mit "failed to emit precompiled module" scheitern)
- Shared Animation Backend standardmäßig aktiv (eingeführt in 0.85): Layout-Props werden mit dem Native Driver animiert (`useNativeDriver: true`); vor 0.89 erforderten sie `useNativeDriver: false`. Animationen nach dem Update prüfen; Bibliotheken, die unter iOS noch `RCTNativeAnimatedModule` referenzieren, müssen migrieren
- Hook `useAppState`; `structuredClone` und `DOMException` als Globals; die Abschnitte "Breaking Changes" der offiziellen Ankündigung nennen die minimale Toolchain und die API-Änderungen
- Breaking Changes: Android `targetSdk` 37, gebündeltes Kotlin 2.3.21 (Gradle-Plugin verlangt mindestens Kotlin-API 2.1); `TextInput` `blurOnSubmit` (stattdessen `submitBehavior`), `View` `hasTVPreferredFocus` und `@react-native/assets-registry` entfernt; `RCTNativeAnimatedModule` und `bridgelessEnabled` unter iOS entfernt; `@react-native/community-cli-plugin` muss in `devDependencies` stehen; Metro 0.88 ändert die Auflösung von `exports`

**Quelle:** [RN 0.89](https://reactnative.dev/blog/2026/12/09/react-native-0.89)