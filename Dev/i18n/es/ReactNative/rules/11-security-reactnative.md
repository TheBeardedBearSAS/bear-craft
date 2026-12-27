# Seguridad - Mejores Prácticas de React Native

## Introducción

La seguridad es crítica en las aplicaciones móviles que manipulan datos sensibles.

---

## Almacenamiento Seguro

### 1. Expo SecureStore (iOS Keychain / Android Keystore)

```typescript
// services/storage/secure.storage.ts
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

class SecureStorage {
  /**
   * Guardar los datos sensibles de forma segura
   * iOS: Keychain
   * Android: SharedPreferences cifradas con Keystore
   */
  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
      // Alternativa en web (no segura, avisar al usuario)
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

### 2. MMKV con Encriptación

```typescript
// services/storage/mmkv.storage.ts
import { createMMKV } from 'react-native-mmkv';

// Almacenamiento cifrado
export const secureMMKV = createMMKV({
  id: 'secure-storage',
  encryptionKey: 'your-encryption-key', // Guardar en Keychain/Keystore
});

// Usage
secureMMKV.set('accessToken', accessToken);
const token = secureMMKV.getString('accessToken');
```

### Qué Almacenar de Forma Segura

```typescript
// ✅ Guardar en SecureStore
// - Tokens de acceso
// - Tokens de refresco
// - Claves de API
// - Credenciales del usuario
// - Claves biométricas
// - Claves de cifrado

// ✅ Guardar en MMKV (cifrado)
// - Preferencias del usuario
// - Datos de sesión
// - Datos de caché

// ❌ NUNCA guardar en texto plano
// - Passwords
// - Números de tarjeta de crédito
// - Números de la seguridad social
// - Datos de salud
```

---

## Seguridad de API

### 1. Gestión de Tokens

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

    // Llamar al endpoint de refresco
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

### 2. Seguridad de Peticiones API

```typescript
// services/api/interceptors.ts
import { tokenService } from '@/services/auth/token.service';
import type { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { router } from 'expo-router';

export const setupInterceptors = (instance: AxiosInstance) => {
  // Interceptor de petición: añadir el token de autenticación
  instance.interceptors.request.use(
    async (config) => {
      const token = await tokenService.getAccessToken();

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      // Añadir un ID de petición para el seguimiento
      config.headers['X-Request-ID'] = generateRequestId();

      // Añadir la versión de la app
      config.headers['X-App-Version'] = Constants.expoConfig?.version;

      return config;
    },
    (error) => Promise.reject(error)
  );

  // Interceptor de respuesta: gestionar el refresco del token
  instance.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as
        | (InternalAxiosRequestConfig & { _retry?: boolean })
        | undefined;

      // Token caducado, intentar refrescarlo
      if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
        originalRequest._retry = true;

        try {
          const newToken = await tokenService.refreshAccessToken();
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return instance(originalRequest);
        } catch (refreshError) {
          // Fallo del refresco, cerrar la sesión del usuario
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
// Para el bare workflow con react-native-ssl-pinning
import { fetch as sslFetch } from 'react-native-ssl-pinning';

const fetchWithPinning = async () => {
  try {
    const response = await sslFetch('https://api.example.com/data', {
      method: 'GET',
      sslPinning: {
        certs: ['certificate'], // Certificado en android/app/src/main/assets/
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

## Validación y Sanitización de Entradas

### 1. Validación con Zod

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
      // Gestionar los errores de validación
      console.error(error.issues);
    }
    throw error;
  }
};
```

### 2. Sanitización

```typescript
// utils/sanitize.utils.ts

/**
 * Sanear la entrada del usuario para evitar XSS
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
 * Sanear el HTML (si es necesario)
 */
export const sanitizeHTML = (html: string): string => {
  // Usar DOMPurify o similar
  // En React Native, usar react-native-render-html con saneamiento
  return html; // Implementar según las necesidades
};

/**
 * Validar y sanear una URL
 */
export const sanitizeURL = (url: string): string | null => {
  try {
    const parsed = new URL(url);
    // Permitir solo http y https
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

## Autenticación Biométrica

### 1. Configuración

```bash
npx expo install expo-local-authentication
```

### 2. Implementación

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
      // Iniciar la sesión del usuario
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

## Ofuscación de Código

`react-native-obfuscating-transformer` (1.0.0, 2022) ya no se mantiene y rompe el bundle de un proyecto actual (`Cannot find module 'babylon'`): no lo añadas. R8 está activado por defecto en las builds release de Android desde Expo SDK 58. La ofuscación no es una barrera de seguridad: todo lo que se distribuye en la app puede leerse.

### Qué Ofuscar

```typescript
// ✅ Obfuscate
// - Lógica de negocio
// - Algorithms
// - Constantes sensibles

// ❌ No confiar solo en la ofuscación
// Es seguridad por oscuridad, no seguridad real
// Cifrar siempre correctamente los datos sensibles
```

---

## Seguridad de Variables de Entorno

### 1. Configuración de .env

```bash
# .env.development
EXPO_PUBLIC_API_URL=https://dev-api.example.com
EXPO_PUBLIC_ENVIRONMENT=development

# ¡No hacer commit de secretos!
# Usar EAS Secrets para los valores sensibles
```

### 2. EAS Secrets

```bash
# Todo lo que está en `extra` o `EXPO_PUBLIC_*` se distribuye con la app y es legible: guarda los secretos de API en tu servidor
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

### 3. Acceso en la Aplicación

```typescript
// config/env.ts
import Constants from 'expo-constants';

export const ENV = {
  API_URL: Constants.expoConfig?.extra?.apiUrl || 'https://api.example.com',
  ENVIRONMENT: Constants.expoConfig?.extra?.environment || 'production',
};

// ❌ NEVER
export const ENV = {
  API_KEY: 'hardcoded-key-in-source', // ¡NUNCA HACER ESTO!
};
```

---

## Seguridad de Red

### 1. Solo HTTPS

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

// Imponer HTTPS
if (!ENV.API_URL.startsWith('https://')) {
  console.error('API URL must use HTTPS');
  // En producción, lanzar un error
  if (ENV.ENVIRONMENT === 'production') {
    throw new Error('Insecure API URL');
  }
}
```

### 2. Configuración de Timeout

```typescript
// Evitar peticiones colgadas
const apiClient = axios.create({
  timeout: 10000, // 10 seconds
  timeoutErrorMessage: 'Request timeout',
});
```

---

## Seguridad de Pantalla

### 1. Prevenir Capturas de Pantalla (iOS/Android)

```typescript
// utils/security.utils.ts
import { Platform } from 'react-native';

export const preventScreenshots = () => {
  if (Platform.OS === 'android') {
    // Usar react-native-screen-capture o similar
    // ScreenCapture.preventScreenCapture();
  }
  // iOS: definir UIApplicationUserInterfaceStylePrivacy en Info.plist
};

export const allowScreenshots = () => {
  if (Platform.OS === 'android') {
    // ScreenCapture.allowScreenCapture();
  }
};
```

### 2. Entrada de Texto Segura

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
      textContentType="none" // Desactivar el autocompletado
    />
  );
};
```

---

## Seguridad de Deep Links

### 1. Validar Deep Links

```typescript
// utils/deeplink.utils.ts
export const validateDeepLink = (url: string): boolean => {
  try {
    const parsed = new URL(url);

    // Permitir solo el esquema de la propia app
    if (parsed.protocol !== 'myapp:') {
      return false;
    }

    // Validar el host
    const allowedHosts = ['login', 'profile', 'article'];
    if (!allowedHosts.includes(parsed.host)) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
};

// Uso en la app
const handleDeepLink = (url: string) => {
  if (!validateDeepLink(url)) {
    console.error('Invalid deep link:', url);
    return;
  }

  // Procesar el deep link válido
  const parsed = new URL(url);
  router.push(parsed.pathname);
};
```

---

## Checklist de Seguridad

### Fase de Desarrollo
- [ ] Datos sensibles en SecureStore/Keychain
- [ ] Tokens de API asegurados
- [ ] Validación de entradas implementada (Zod)
- [ ] HTTPS forzado
- [ ] Variables de entorno configuradas
- [ ] Autenticación biométrica (si es necesario)
- [ ] Deep links validados
- [ ] Sin secretos hardcodeados en el código

### Pre-Producción
- [ ] R8 activado en las builds release de Android
- [ ] Certificate pinning (si es necesario)
- [ ] Prevención de capturas de pantalla (si es necesario)
- [ ] EAS Secrets configurados
- [ ] Auditoría de seguridad completada
- [ ] Pruebas de penetración realizadas

### Post-Producción
- [ ] Monitoreo de incidentes de seguridad
- [ ] Actualizaciones regulares de dependencias
- [ ] Estrategia de rotación de tokens
- [ ] Plan de respuesta a incidentes

---

## Vulnerabilidades Comunes

### 1. XSS (Cross-Site Scripting)

```typescript
// ❌ VULNERABLE
<Text>{userInput}</Text> // Si userInput contiene HTML malicioso

// ✅ SAFE
<Text>{sanitizeString(userInput)}</Text>
```

### 2. Inyección SQL (Backend)

```typescript
// ❌ VULNERABLE (backend)
const query = `SELECT * FROM users WHERE email = '${email}'`;

// ✅ SEGURO (backend)
const query = 'SELECT * FROM users WHERE email = ?';
db.query(query, [email]);
```

### 3. Man-in-the-Middle

```typescript
// ❌ VULNERABLE
fetch('http://api.example.com/data'); // HTTP!

// ✅ SAFE
fetch('https://api.example.com/data'); // HTTPS
// + Certificate pinning para mayor seguridad
```

### 4. CVE-2025-11953: React Native CLI (crítica)

`@react-native-community/cli` y `cli-server-api` arrancan un servidor de desarrollo Metro que escucha en las interfaces externas y permite inyectar comandos del sistema sin autenticación (CVSS 9.8). Actualiza a 20.0.0+ (o 19.1.2 / 18.0.1 en las líneas antiguas); compruébalo con `npm ls @react-native-community/cli-server-api`. [GHSA-399j-vxmf-hjvr](https://github.com/advisories/GHSA-399j-vxmf-hjvr)

---

## Recursos de Seguridad

- [OWASP Mobile Security](https://owasp.org/www-project-mobile-security/)
- [React Native Security Best Practices](https://reactnative.dev/docs/security)
- [Expo Security](https://docs.expo.dev/guides/security/)

---

**La seguridad no es una funcionalidad, es una responsabilidad.**
