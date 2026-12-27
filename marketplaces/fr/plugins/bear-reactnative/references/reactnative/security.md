# Sécurité - Bonnes pratiques React Native

## Introduction

La sécurité est critique dans les applications mobiles qui manipulent des données sensibles.

---

## Stockage sécurisé

### 1. Expo SecureStore (iOS Keychain / Android Keystore)

```typescript
// services/storage/secure.storage.ts
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

class SecureStorage {
  /**
   * Stocker les données sensibles de façon sécurisée
   * iOS: Keychain
   * Android : SharedPreferences chiffrées avec Keystore
   */
  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
      // Repli sur le web (non sécurisé, avertir l'utilisateur)
      console.warn('SecureStore not available on web, using localStorage');
      localStorage.setItem(key, value);
      return;
    }

    await SecureStore.setItemAsync(key, value, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  }

  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      return localStorage.getItem(key);
    }

    return await SecureStore.getItemAsync(key);
  }

  async removeItem(key: string): Promise<void> {
    if (Platform.OS === 'web') {
      localStorage.removeItem(key);
      return;
    }

    await SecureStore.deleteItemAsync(key);
  }
}

export const secureStorage = new SecureStorage();
```

### 2. MMKV avec chiffrement

```typescript
// services/storage/mmkv.storage.ts
import { createMMKV } from 'react-native-mmkv';

// Stockage chiffré
export const secureMMKV = createMMKV({
  id: 'secure-storage',
  encryptionKey: 'your-encryption-key', // À conserver dans Keychain/Keystore
});

// Usage
secureMMKV.set('accessToken', accessToken);
const token = secureMMKV.getString('accessToken');
```

### Quoi stocker de façon sécurisée

```typescript
// ✅ À stocker dans SecureStore
// - Jetons d'accès
// - Jetons de rafraîchissement
// - Clés d'API
// - Identifiants de l'utilisateur
// - Clés biométriques
// - Clés de chiffrement

// ✅ À stocker dans MMKV (chiffré)
// - Préférences de l'utilisateur
// - Données de session
// - Données de cache

// ❌ NE JAMAIS stocker en clair
// - Passwords
// - Numéros de carte bancaire
// - Numéros de sécurité sociale
// - Données de santé
```

---

## Sécurité des API

### 1. Gestion des jetons

```typescript
// services/auth/token.service.ts
import { secureStorage } from '@/services/storage/secure.storage';

class TokenService {
  private readonly ACCESS_TOKEN_KEY = 'access_token';
  private readonly REFRESH_TOKEN_KEY = 'refresh_token';

  async saveTokens(accessToken: string, refreshToken: string): Promise<void> {
    await Promise.all([
      secureStorage.setItem(this.ACCESS_TOKEN_KEY, accessToken),
      secureStorage.setItem(this.REFRESH_TOKEN_KEY, refreshToken),
    ]);
  }

  async getAccessToken(): Promise<string | null> {
    return await secureStorage.getItem(this.ACCESS_TOKEN_KEY);
  }

  async getRefreshToken(): Promise<string | null> {
    return await secureStorage.getItem(this.REFRESH_TOKEN_KEY);
  }

  async clearTokens(): Promise<void> {
    await Promise.all([
      secureStorage.removeItem(this.ACCESS_TOKEN_KEY),
      secureStorage.removeItem(this.REFRESH_TOKEN_KEY),
    ]);
  }

  async refreshAccessToken(): Promise<string> {
    const refreshToken = await this.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    // Appeler l'endpoint de rafraîchissement
    const response = await fetch('/api/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      await this.clearTokens();
      throw new Error('Token refresh failed');
    }

    const { accessToken, refreshToken: newRefreshToken } = await response.json();
    await this.saveTokens(accessToken, newRefreshToken);

    return accessToken;
  }
}

export const tokenService = new TokenService();
```

### 2. Sécurité des requêtes d'API

```typescript
// services/api/interceptors.ts
import { tokenService } from '@/services/auth/token.service';
import type { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { router } from 'expo-router';

export const setupInterceptors = (instance: AxiosInstance) => {
  // Intercepteur de requêtes : ajouter le jeton d'authentification
  instance.interceptors.request.use(
    async (config) => {
      const token = await tokenService.getAccessToken();

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      // Ajouter un identifiant de requête pour le suivi
      config.headers['X-Request-ID'] = generateRequestId();

      // Ajouter la version de l'application
      config.headers['X-App-Version'] = Constants.expoConfig?.version;

      return config;
    },
    (error) => Promise.reject(error)
  );

  // Intercepteur de réponses : gérer le rafraîchissement du jeton
  instance.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as
        | (InternalAxiosRequestConfig & { _retry?: boolean })
        | undefined;

      // Jeton expiré, tenter de le rafraîchir
      if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
        originalRequest._retry = true;

        try {
          const newToken = await tokenService.refreshAccessToken();
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return instance(originalRequest);
        } catch (refreshError) {
          // Échec du rafraîchissement, déconnecter l'utilisateur
          await tokenService.clearTokens();
          router.replace('/(auth)/login');
          return Promise.reject(refreshError);
        }
      }

      return Promise.reject(error);
    }
  );
};

function generateRequestId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
```

### 3. Certificate Pinning

```typescript
// Pour le bare workflow avec react-native-ssl-pinning
import { fetch as sslFetch } from 'react-native-ssl-pinning';

const fetchWithPinning = async () => {
  try {
    const response = await sslFetch('https://api.example.com/data', {
      method: 'GET',
      sslPinning: {
        certs: ['certificate'], // Certificat dans android/app/src/main/assets/
      },
    });
    return response.json();
  } catch (error) {
    console.error('SSL Pinning failed:', error);
    throw error;
  }
};
```

---

## Validation et assainissement des entrées

### 1. Validation avec Zod

```typescript
// utils/validation.schemas.ts
import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string()
    .email('Invalid email format')
    .max(255, 'Email too long'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password too long')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain uppercase, lowercase, and number'
    ),
});

export const profileUpdateSchema = z.object({
  name: z
    .string()
    .min(1, 'Name required')
    .max(100, 'Name too long')
    .regex(/^[a-zA-Z\s]+$/, 'Name can only contain letters'),
  bio: z
    .string()
    .max(500, 'Bio too long')
    .optional(),
  website: z
    .string()
    .url('Invalid URL')
    .optional()
    .or(z.literal('')),
});

// Usage
const validateLogin = (data: unknown) => {
  try {
    return loginSchema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      // Gérer les erreurs de validation
      console.error(error.issues);
    }
    throw error;
  }
};
```

### 2. Sanitization

```typescript
// utils/sanitize.utils.ts

/**
 * Assainir la saisie pour empêcher le XSS
 */
export const sanitizeString = (input: string): string => {
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
};

/**
 * Assainir le HTML (si nécessaire)
 */
export const sanitizeHTML = (html: string): string => {
  // Utiliser DOMPurify ou équivalent
  // En React Native, utiliser react-native-render-html avec assainissement
  return html; // À implémenter selon vos besoins
};

/**
 * Valider et assainir une URL
 */
export const sanitizeURL = (url: string): string | null => {
  try {
    const parsed = new URL(url);
    // N'autoriser que http et https
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
};
```

---

## Authentification biométrique

### 1. Setup

```bash
npx expo install expo-local-authentication
```

### 2. Implementation

```typescript
// hooks/useBiometrics.ts
import * as LocalAuthentication from 'expo-local-authentication';
import { useState, useEffect } from 'react';

export const useBiometrics = () => {
  const [isAvailable, setIsAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState<string | null>(null);

  useEffect(() => {
    checkBiometrics();
  }, []);

  const checkBiometrics = async () => {
    const compatible = await LocalAuthentication.hasHardwareAsync();
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    const types = await LocalAuthentication.supportedAuthenticationTypesAsync();

    setIsAvailable(compatible && enrolled);

    if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
      setBiometricType('Face ID');
    } else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
      setBiometricType('Touch ID');
    }
  };

  const authenticate = async (): Promise<boolean> => {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Authenticate to continue',
        fallbackLabel: 'Use passcode',
        cancelLabel: 'Cancel',
      });

      return result.success;
    } catch (error) {
      console.error('Biometric authentication error:', error);
      return false;
    }
  };

  return {
    isAvailable,
    biometricType,
    authenticate,
  };
};

// Usage
const LoginScreen = () => {
  const { isAvailable, biometricType, authenticate } = useBiometrics();

  const handleBiometricLogin = async () => {
    const success = await authenticate();
    if (success) {
      // Connecter l'utilisateur
    }
  };

  return (
    <View>
      {isAvailable && (
        <Button onPress={handleBiometricLogin}>
          Login with {biometricType}
        </Button>
      )}
    </View>
  );
};
```

---

## Obfuscation du code

`react-native-obfuscating-transformer` (1.0.0, 2022) n'est plus maintenu et casse le bundle d'un projet actuel (`Cannot find module 'babylon'`) : ne pas l'ajouter. R8 est activé par défaut en build release Android depuis Expo SDK 58. L'obfuscation n'est pas une barrière de sécurité : tout ce qui est livré dans l'application peut être lu.

### Quoi obfusquer

```typescript
// ✅ Obfuscate
// - Logique métier
// - Algorithms
// - Constantes sensibles

// ❌ Ne pas compter sur la seule obfuscation
// C'est de la sécurité par l'obscurité, pas une vraie sécurité
// Toujours chiffrer correctement les données sensibles
```

---

## Sécurité des variables d'environnement

### 1. Configuration du .env

```bash
# .env.development
EXPO_PUBLIC_API_URL=https://dev-api.example.com
EXPO_PUBLIC_ENVIRONMENT=development

# Ne pas commiter de secrets !
# Utiliser EAS Secrets pour les valeurs sensibles
```

### 2. EAS Secrets

```bash
# Tout ce qui est dans `extra` ou `EXPO_PUBLIC_*` est livré dans l'application et lisible : garder les secrets d'API côté serveur
eas env:set production --name SENTRY_AUTH_TOKEN --value "..." --visibility secret
eas env:list production

# app.config.ts
export default {
  expo: {
    extra: {
      apiUrl: process.env.API_URL, // public
    },
  },
};
```

### 3. Accès dans l'application

```typescript
// config/env.ts
import Constants from 'expo-constants';

export const ENV = {
  API_URL: Constants.expoConfig?.extra?.apiUrl || 'https://api.example.com',
  ENVIRONMENT: Constants.expoConfig?.extra?.environment || 'production',
};

// ❌ NEVER
export const ENV = {
  API_KEY: 'hardcoded-key-in-source', // NE JAMAIS FAIRE ÇA !
};
```

---

## Sécurité réseau

### 1. HTTPS uniquement

```typescript
// services/api/client.ts
import axios from 'axios';

export const apiClient = axios.create({
  baseURL: ENV.API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Imposer HTTPS
if (!ENV.API_URL.startsWith('https://')) {
  console.error('API URL must use HTTPS');
  // En production, lever une erreur
  if (ENV.ENVIRONMENT === 'production') {
    throw new Error('Insecure API URL');
  }
}
```

### 2. Configuration des délais d'expiration

```typescript
// Éviter les requêtes qui restent bloquées
const apiClient = axios.create({
  timeout: 10000, // 10 seconds
  timeoutErrorMessage: 'Request timeout',
});
```

---

## Sécurité de l'écran

### 1. Empêcher les captures d'écran (iOS/Android)

```typescript
// utils/security.utils.ts
import { Platform } from 'react-native';

export const preventScreenshots = () => {
  if (Platform.OS === 'android') {
    // Utiliser react-native-screen-capture ou équivalent
    // ScreenCapture.preventScreenCapture();
  }
  // iOS : définir UIApplicationUserInterfaceStylePrivacy dans Info.plist
};

export const allowScreenshots = () => {
  if (Platform.OS === 'android') {
    // ScreenCapture.allowScreenCapture();
  }
};
```

### 2. Saisie de texte sécurisée

```typescript
// components/SecureTextInput.tsx
import { TextInput, type TextInputProps } from 'react-native';

interface SecureTextInputProps extends TextInputProps {
  autoComplete?: 'off';
}

export const SecureTextInput: FC<SecureTextInputProps> = (props) => {
  return (
    <TextInput
      {...props}
      autoComplete="off"
      autoCorrect={false}
      autoCapitalize="none"
      secureTextEntry
      textContentType="none" // Désactiver le remplissage automatique
    />
  );
};
```

---

## Sécurité des deep links

### 1. Valider les deep links

```typescript
// utils/deeplink.utils.ts
export const validateDeepLink = (url: string): boolean => {
  try {
    const parsed = new URL(url);

    // N'autoriser que le schéma de votre application
    if (parsed.protocol !== 'myapp:') {
      return false;
    }

    // Valider l'hôte
    const allowedHosts = ['login', 'profile', 'article'];
    if (!allowedHosts.includes(parsed.host)) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
};

// Utilisation dans l'application
const handleDeepLink = (url: string) => {
  if (!validateDeepLink(url)) {
    console.error('Invalid deep link:', url);
    return;
  }

  // Traiter le deep link valide
  const parsed = new URL(url);
  router.push(parsed.pathname);
};
```

---

## Checklist de sécurité

### Phase de développement
- [ ] Données sensibles dans SecureStore/Keychain
- [ ] Jetons d'API protégés
- [ ] Validation des entrées en place (Zod)
- [ ] HTTPS imposé
- [ ] Variables d'environnement configurées
- [ ] Authentification biométrique (si nécessaire)
- [ ] Deep links validés
- [ ] Aucun secret en dur dans le code

### Préproduction
- [ ] R8 activé sur les builds release Android
- [ ] Certificate pinning (si nécessaire)
- [ ] Blocage des captures d'écran (si nécessaire)
- [ ] EAS Secrets configurés
- [ ] Audit de sécurité réalisé
- [ ] Tests d'intrusion effectués

### Après la mise en production
- [ ] Surveiller les incidents de sécurité
- [ ] Mises à jour régulières des dépendances
- [ ] Stratégie de rotation des jetons
- [ ] Plan de réponse aux incidents

---

## Vulnérabilités courantes

### 1. XSS (Cross-Site Scripting)

```typescript
// ❌ VULNERABLE
<Text>{userInput}</Text> // Si userInput contient du HTML malveillant

// ✅ SAFE
<Text>{sanitizeString(userInput)}</Text>
```

### 2. Injection SQL (backend)

```typescript
// ❌ VULNÉRABLE (backend)
const query = `SELECT * FROM users WHERE email = '${email}'`;

// ✅ SÛR (backend)
const query = 'SELECT * FROM users WHERE email = ?';
db.query(query, [email]);
```

### 3. Man-in-the-Middle

```typescript
// ❌ VULNERABLE
fetch('http://api.example.com/data'); // HTTP!

// ✅ SAFE
fetch('https://api.example.com/data'); // HTTPS
// + Certificate pinning pour plus de sécurité
```

### 4. CVE-2025-11953 : React Native CLI (critique)

`@react-native-community/cli` et `cli-server-api` démarrent un serveur de développement Metro qui écoute sur les interfaces externes et permet une injection de commandes système sans authentification (CVSS 9.8). Passer en 20.0.0+ (ou 19.1.2 / 18.0.1 sur les anciennes lignes) ; vérifier avec `npm ls @react-native-community/cli-server-api`. [GHSA-399j-vxmf-hjvr](https://github.com/advisories/GHSA-399j-vxmf-hjvr)

---

## Ressources sur la sécurité

- [OWASP Mobile Security](https://owasp.org/www-project-mobile-security/)
- [React Native Security Best Practices](https://reactnative.dev/docs/security)
- [Expo Security](https://docs.expo.dev/guides/security/)

---

**La sécurité n'est pas une fonctionnalité, c'est une responsabilité.**
