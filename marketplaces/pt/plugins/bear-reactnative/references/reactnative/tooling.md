# Tooling React Native - Expo & EAS

## Introdução

Este documento cobre as ferramentas essenciais para o desenvolvimento React Native com Expo.

---

## Requisitos do Sistema

### Node.js >= 22.13 (obrigatório para RN 0.88)

React Native 0.88 requer **Node.js 22.13+** (ou 24.3+, 26+). Versão recomendada: **Node.js 26** (Active LTS); 24 e 22 estão em Maintenance LTS.

```bash
# Verificar versão
node --version  # Deve ser >= 22.0.0

# Instalar via nvm (recomendado)
nvm install 26
nvm use 26
nvm alias default 22
```

> Versões Node < 22 não são mais suportadas com RN 0.88. Atualizar antes de migrar.

### React Native Gesture Handler 3.0.0 — Mudanças Breaking

RNGH 3.0.0 introduz mudanças breaking com RN 0.85:

```typescript
// ✅ RNGH 3.0 — GestureHandlerRootView obrigatório no nível raiz
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {/* ... */}
    </GestureHandlerRootView>
  );
}

// Breaking: API de componentes antiga (PanGestureHandler, TapGestureHandler)
// → migrar para: Gesture.Pan(), Gesture.Tap() (nova API Gesture)
```

**Fonte:** [Guia de migração RNGH 3.0](https://docs.swmansion.com/react-native-gesture-handler/docs/fundamentals/migrating-from-2.x/)

---

## Expo CLI

### Instalação

```bash
# Sem instalação global (expo-cli está obsoleto): usar npx
npx expo
```

### Comandos Essenciais

```bash
# Criar novo projeto
npx create-expo-app my-app --template
npx create-expo-app my-app --template blank-typescript

# Iniciar dev server
npx expo start
npx expo start --clear  # Limpar cache
npx expo start --tunnel # Expor via tunnel (LAN)

# Executar em plataforma específica
npx expo start --ios
npx expo start --android
npx expo start --web

# Prebuild (gerar pastas nativas)
npx expo prebuild
npx expo prebuild --clean

# Instalar pacotes
npx expo install expo-camera
npx expo install --fix  # Corrigir incompatibilidades de versão

# Doctor (verificar configuração)
npx expo-doctor

# Atualizar projeto
npx expo install expo@latest
npx expo install --fix
```

---

## EAS (Expo Application Services)

### Instalação

```bash
npm install -g eas-cli
eas login
```

### EAS Build

```bash
# Configurar
eas build:configure

# Gerar build iOS
eas build --platform ios
eas build --platform ios --profile preview

# Gerar build Android
eas build --platform android
eas build --platform android --profile preview

# Build ambos
eas build --platform all

# Build local
eas build --platform ios --local
```

### Configuração eas.json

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
# Configurar
eas update:configure

# Publicar update
eas update --branch production --message "Bug fixes"

# Ver updates
eas update:list
```

---

## Metro Bundler

### metro.config.js

```javascript
// Saiba mais: https://docs.expo.dev/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Adicionar suporte para tipos de arquivo adicionais
config.resolver.assetExts.push(
  'db',
  'mp3',
  'ttf',
  'obj',
  'png',
  'jpg'
);

// Adicionar suporte para arquivos .cjs
config.resolver.sourceExts.push('cjs');

module.exports = config;
```

### Limpar Cache

```bash
# Limpar cache do Metro
npx expo start --clear

# Ou manualmente
rm -rf node_modules/.cache
```

---

## Metro TLS (0.85+ / 0.85+)

Desde o RN 0.85, o Metro aceita um objeto `server.tls` no `metro.config.js`, habilitando HTTPS e WSS (WebSocket seguro para Fast Refresh) durante o desenvolvimento local.

### Casos de Uso

| Caso | Por que Metro TLS |
|------|-------------------|
| Deep links HTTPS | Testar `applinks:` e Universal Links sem servidor remoto |
| APIs de origem segura | Algumas APIs rejeitam origens não-HTTPS (CSP, CORS estrito) |
| Redes corporativas | Proxies que bloqueiam tráfego HTTP não criptografado |
| Service Workers / PWA web | Requer HTTPS mesmo em desenvolvimento |

### Configuração

```javascript
// metro.config.js (bare RN 0.85+ / 0.85+)
const { getDefaultConfig } = require('@react-native/metro-config');
const fs = require('fs');

const config = getDefaultConfig(__dirname);

// Habilitar TLS para o Metro dev server
config.server = {
  ...config.server,
  tls: {
    // Gerar com: mkcert localhost 127.0.0.1
    key: fs.readFileSync('./certs/localhost-key.pem'),
    cert: fs.readFileSync('./certs/localhost.pem'),
  },
};

module.exports = config;
```

### Gerar um Certificado Local Confiável

```bash
# Instalar mkcert (macOS)
brew install mkcert
mkcert -install  # Instala a CA local no keystore do sistema

# Gerar certificado
mkdir -p certs
mkcert -key-file certs/localhost-key.pem -cert-file certs/localhost.pem localhost 127.0.0.1

# .gitignore: nunca comitar certificados no repositório
echo "certs/" >> .gitignore
```

### Iniciar Metro com HTTPS

```bash
# Bare RN
npx react-native start

# Expo (passa a configuração metro.config.js automaticamente)
npx expo start
```

> **Nota:** A configuração `server.tls` está disponível tanto para bare RN (`@react-native/metro-config`) quanto para Expo (`expo/metro-config`) — o Metro lê a mesma chave `server.tls` nos dois casos.

---

## Ferramentas de Desenvolvimento

### React Native Debugger

```bash
# Instalar
brew install --cask react-native-debugger

# Ou baixar do GitHub
# https://github.com/jhen0409/react-native-debugger
```

### React Native DevTools (estável desde RN 0.76, padrão desde RN 0.85+)

O Flipper está deprecado desde React Native 0.73. O substituto oficial são as **React Native DevTools**, integradas nativamente no Metro. DevTools é estável desde RN 0.76 e é o depurador padrão desde RN 0.85 — nenhum flag CLI é necessário.

```bash
# Iniciar Metro normalmente — DevTools abre via menu dev ou pressionando `j`
npx react-native start

# Abrir pelo app via menu dev
# iOS: Cmd+D (simulador) ou sacudir o dispositivo
# Android: Cmd+M (emulador) ou sacudir o dispositivo
# Selecionar "Open DevTools" no menu

# Ou pressionar `j` no terminal do Metro para abrir DevTools diretamente
```

#### Funcionalidades React Native DevTools 0.85+

| Ferramenta | Descrição |
|-----------|-----------|
| **Network Inspector** | Inspecionar requisições HTTP/WebSocket — substitui o plugin Flipper Network |
| **React Component Inspector** | Árvore de componentes, props, state — React DevTools integrado |
| **Hermes CDP Debugger** | Breakpoints, execução passo a passo, expressões de observação via Chrome DevTools Protocol |
| **Console & Profiler** | Logs, profiling do thread JS, flamegraphs |
| **Source maps** | Navegar pelo código-fonte TypeScript (Hermes + sourcemaps) |

> **Nota histórica:** O Flipper (`brew install --cask flipper`) funcionava com versões < 0.73. Não é mais mantido para a Nova Arquitetura e não deve ser usado no RN 0.73+.

### Extensões VS Code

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

## Gerenciamento de Pacotes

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

# Preferir npm para projetos Expo (melhor compatibilidade)
```

### Gerenciamento de Versões

```bash
# Verificar desatualizados
npm outdated

# Atualizar pacotes
npx expo install --fix

# Atualizar pacote específico
npx expo install expo-camera@latest
```

---

## Checklist de ferramentas

- [ ] Node.js >= 22.13 instalado
- [ ] Expo CLI instalado
- [ ] EAS CLI configurado
- [ ] Metro config otimizado
- [ ] Depurador configurado (React Native DevTools — padrão desde RN 0.85+, sem flag necessário, pressionar `j` no Metro ou usar o menu dev)
- [ ] Metro TLS configurado se HTTPS local for necessário (deep links, origens seguras)
- [ ] Extensões VS Code instaladas
- [ ] Package manager consistente (npm)
- [ ] Scripts npm configurados

## React Native 0.88 e Expo SDK 58

**O Expo SDK 58 inclui o RN 0.88** (0.88.2, último patch 0.88; o `latest` do npm é 0.89.1, fora do SDK 58). Um projeto Expo segue a versão do RN do seu SDK.

- Expo Router (SDK 58): o núcleo de navegação foi reformulado (estado de navegação determinístico, quase toda a API bifurcada do React Navigation removida). Se você tem um navegador customizado ou imports de `expo-router/react-navigation`, algumas APIs foram movidas ou removidas: seguir o guia de migração do SDK 57 para o 58. `withLayoutContext` está obsoleto em favor de `integrateWithRouter`
- Expo Router web: `web.output` assume `"server"` por padrão quando não definido (definir `"static"` e habilitar a opção `apiRoutes` do config plugin para manter o comportamento do SDK 57); rotas assíncronas são habilitadas por padrão na web (`asyncRoutes: { web: false }` para desabilitar); as safe areas web agora usam o CSS `env(safe-area-inset-*)` em vez de `react-native-safe-area-context`
- iOS: `npx expo prebuild` agora gera `SceneDelegate.swift` e uma entrada `UIApplicationSceneManifest` no `Info.plist`; a `UIWindow` é criada pelo scene delegate em vez de `didFinishLaunchingWithOptions`. Um `AppDelegate.swift` customizado que cria a janela precisa ser migrado (guia: https://expo.fyi/ios-scene-lifecycle)
- Android: o R8 está habilitado por padrão nos builds release (`android.enableMinifyInReleaseBuilds=true`); bibliotecas que dependem de reflexão podem precisar de regras keep do ProGuard; desabilitar com `android.enableMinifyInReleaseBuilds=false` via `expo-build-properties`
- Node.js: 22.13+ (linha 22), 24.3+ (linha 24) ou 26+; versões ímpares (23, 25) não são suportadas
- Destaques do RN 0.88: despacho de eventos web por padrão; `fontVariationSettings` (fontes variáveis) em `Text` e `TextInput`; suporte ao ciclo de vida SceneDelegate no iOS; suporte a `ArrayBuffer` nos TurboModules Java; suporte experimental ao Swift Package Manager; React 19.3.0 e Metro 0.87. Sem breaking changes para o usuário
- A API TypeScript estrita é o padrão do SDK 58: o opt-out no `tsconfig.json` será removido após o RN 0.89
- Reanimated 4.7.x suporta RN 0.86-0.88 (com `react-native-worklets` 0.13.x); o Expo SDK 58 inclui Reanimated 4.7.1 e `expo-router` ~58.1.2
- `expo-file-system` (SDK 58): `File.write()` agora é assíncrono (retorna uma promise, usar `await`); `File.writeSync()` mantém o comportamento anterior
- O bundle mode do Worklets é experimental e não suportado: **não usar em produção**
- Preferir **development builds** ao Expo Go ao mirar as lojas
- `expo prebuild` limpa e regenera `android/` e `ios/` por padrão (`--no-clean` para mantê-los)
- React Navigation 8 está em alpha: acompanhar e permanecer na 7.x em produção

**Breaking changes do RN 0.87 (ainda aplicáveis):** API TypeScript estrita por padrão (deep imports de `react-native/Libraries/*` proibidos, opt-out removido após a 0.89); `InteractionManager` removido (usar `requestIdleCallback`); `ImageBackground` obsoleto (`Image` absoluto dentro de uma `View`); props `Modal.animated` e `StatusBar` `backgroundColor`/`translucent` removidas; Node 22.13+, Kotlin 2.0+; AGP 9 suportado (`android.builtInKotlin=false` e `android.newDsl=false` mantêm o comportamento antigo); Swift Package Manager no iOS experimental e opt-in (CocoaPods continua o padrão).

**Fontes:** [RN 0.88](https://reactnative.dev/blog/2026/10/16/react-native-0.88), [Expo SDK 58](https://expo.dev/changelog/sdk-58), [RN 0.87](https://reactnative.dev/blog/2026/08/11/react-native-0.87)

## React Native 0.89 (Expo SDK 59 beta)

> **Permanecer no RN 0.88 até o Expo SDK 59 ser estável**: o SDK 58 inclui 0.88, o SDK 59 beta (2026-12-16) inclui 0.89.1. Os pontos abaixo só se aplicam a projetos RN puros ou já migrados para 0.89.

- O Swift Package Manager é o padrão dos novos projetos: `init` executa `react-native spm add --deintegrate` e não roda mais `pod install` (experimental desde 0.87). A partir do 0.88: adicionar `@react-native/community-cli-plugin` às `devDependencies` (mesma versão do `react-native`), executar `react-native spm update` e limpar uma vez a pasta de build do Xcode (senão o primeiro build pode falhar com "failed to emit precompiled module")
- Shared Animation Backend ativado por padrão (introduzido no 0.85): as props de layout são animadas com o native driver (`useNativeDriver: true`); antes do 0.89 exigiam `useNativeDriver: false`. Verificar as animações após a atualização; bibliotecas que ainda referenciam `RCTNativeAnimatedModule` no iOS precisam migrar
- Hook `useAppState`; `structuredClone` e `DOMException` globais; consultar as seções "Breaking Changes" do anúncio oficial para a toolchain mínima e as mudanças de API
- Breaking changes: Android `targetSdk` 37, Kotlin 2.3.21 incluído (API Kotlin 2.1 mínima para o plugin Gradle); `TextInput` `blurOnSubmit` (usar `submitBehavior`), `View` `hasTVPreferredFocus` e `@react-native/assets-registry` removidos; `RCTNativeAnimatedModule` e `bridgelessEnabled` removidos no iOS; `@react-native/community-cli-plugin` deve constar em `devDependencies`; o Metro 0.88 muda a resolução de `exports`

**Fonte:** [RN 0.89](https://reactnative.dev/blog/2026/12/09/react-native-0.89)