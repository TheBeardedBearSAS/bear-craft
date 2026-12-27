---
description: React Native Native Module Erstellungsleitfaden
argument-hint: [arguments]
---

# React Native Native Module Erstellungsleitfaden

Sie sind ein Senior React Native Entwickler. Sie müssen die Erstellung eines Native Modules (Bridge) für iOS und Android anleiten.

## Argumente
$ARGUMENTS

Argumente:
- Modulname (z.B. `DeviceInfo`, `Biometrics`, `FileManager`)
- (Optional) Features: sync, async, events

Beispiel: `/bear-reactnative:native-module Biometrics async,events`

## Plan-Modus

> Der Plan-Modus wird automatisch aktiviert, wenn der Umfang mehrere Module umfasst oder eine modulübergreifende Untersuchung erfordert.

## MISSION

### Schritt 1: Modulstruktur

```
src/
└── native/
    └── {ModuleName}/
        ├── index.ts          # JavaScript API
        ├── types.ts          # TypeScript Types
        └── NativeModule.ts   # Bridge mit TurboModule

android/
└── app/src/main/java/com/{package}/
    └── {modulename}/
        ├── {ModuleName}Module.kt      # Hauptmodul
        └── {ModuleName}Package.kt     # Package-Registrierung

ios/
└── {AppName}/
    ├── {ModuleName}.swift             # Swift Modul
    ├── {ModuleName}Bridge.m           # Registriert das Modul und seine Methoden
    └── {ModuleName}-Bridging-Header.h # Header für Obj-C Bridge
```

### Schritt 2: JavaScript/TypeScript API

```typescript
// src/native/{ModuleName}/types.ts
export interface {ModuleName}Result {
  success: boolean;
  data?: unknown;
  error?: string;
}

export interface {ModuleName}Options {
  timeout?: number;
  // ...weitere Optionen
}

export type {ModuleName}EventType = 'onProgress' | 'onComplete' | 'onError';

export interface {ModuleName}Event {
  type: {ModuleName}EventType;
  payload: unknown;
}
```

```typescript
// src/specs/Native{ModuleName}.ts  ← Codegen spec (New Architecture RN 0.85+)
import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

// Codegen erzeugt die C++/ObjC/Java-Bindings aus dieser TypeScript-Spec.
// `pod install` (iOS) oder `./gradlew generateCodegenArtifacts` (Android) ausführen,
// nach jeder Änderung dieser Schnittstelle.
export interface Spec extends TurboModule {
  // Synchrone Methode über JSI (nur für Operationen < 1 ms)
  getConstant(): string;

  // Asynchrone Methoden
  authenticate(options: {timeout?: number}): Promise<{success: boolean; data?: string; error?: string}>;
  isSupported(): Promise<boolean>;

  // Events
  addListener(eventType: string): void;
  removeListeners(count: number): void;
}

// TurboModuleRegistry.getEnforcing wirft einen klaren Fehler, wenn das Modul
// nicht gelinkt ist: ersetzt das alte Muster NativeModules.{ModuleName} + Proxy.
export default TurboModuleRegistry.getEnforcing<Spec>('{ModuleName}');
```

> **Hinweis zur Legacy Bridge:** Das alte Muster `NativeModules.{ModuleName}` mit `Proxy`-Fallback nicht mehr verwenden. Seit RN 0.82 lässt sich die New Architecture nicht mehr deaktivieren; Legacy-Module laufen nur noch über die Interop-Layer. `TurboModuleRegistry.getEnforcing<Spec>('ModuleName')` verwenden.

```typescript
// src/native/{ModuleName}/NativeModule.ts  ← Adapter (nutzt die Codegen-Spec)
import { NativeEventEmitter } from 'react-native';
import NativeSpec from '../../specs/Native{ModuleName}';

// TurboModuleRegistry liefert das typisierte Modul direkt
export const Native{ModuleName} = NativeSpec;

// EventEmitter: das TurboModule-Objekt übergeben (nicht NativeModules.X)
export const {ModuleName}EventEmitter = new NativeEventEmitter(NativeSpec as any);
```

Codegen-Konfiguration in `package.json` ergänzen:

```json
{
  "codegenConfig": {
    "name": "{ModuleName}Specs",
    "type": "modules",
    "jsSrcsDir": "src/specs"
  }
}
```

```typescript
// src/native/{ModuleName}/index.ts
import { useEffect, useState, useCallback } from 'react';
import { Native{ModuleName}, {ModuleName}EventEmitter } from './NativeModule';
import type {
  {ModuleName}Result,
  {ModuleName}Options,
  {ModuleName}Event,
} from './types';

/**
 * Prüfen, ob Feature auf Gerät unterstützt wird.
 */
export async function isSupported(): Promise<boolean> {
  try {
    return await Native{ModuleName}.isSupported();
  } catch {
    return false;
  }
}

/**
 * Biometrische Authentifizierung starten.
 */
export async function authenticate(
  options: {ModuleName}Options = {}
): Promise<{ModuleName}Result> {
  return Native{ModuleName}.authenticate(options);
}

/**
 * Hook zum Lauschen auf Modul-Events.
 */
export function use{ModuleName}Events(
  onEvent: (event: {ModuleName}Event) => void
) {
  useEffect(() => {
    const subscription = {ModuleName}EventEmitter.addListener(
      '{moduleName}Event',
      (event) => onEvent(event as {ModuleName}Event)
    );

    return () => {
      subscription.remove();
    };
  }, [onEvent]);
}

/**
 * Vollständiger Hook zur Verwendung des Moduls.
 */
export function use{ModuleName}() {
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    isSupported().then(setIsAvailable);
  }, []);

  const authenticate = useCallback(async (options?: {ModuleName}Options) => {
    if (!isAvailable) {
      setError('{ModuleName} nicht verfügbar');
      return { success: false, error: '{ModuleName} nicht verfügbar' };
    }

    setIsAuthenticating(true);
    setError(null);

    try {
      const result = await Native{ModuleName}.authenticate(options || {});
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unbekannter Fehler';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsAuthenticating(false);
    }
  }, [isAvailable]);

  return {
    isAvailable,
    isAuthenticating,
    error,
    authenticate,
  };
}

// Alles exportieren
export * from './types';
```

### Schritt 3: Android Modul (Kotlin)

```kotlin
// android/app/src/main/java/com/{package}/{modulename}/{ModuleName}Module.kt
package com.{package}.{modulename}

import com.facebook.react.bridge.*
import com.facebook.react.modules.core.DeviceEventManagerModule
import kotlinx.coroutines.*

class {ModuleName}Module(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext),
    CoroutineScope by MainScope() {

    companion object {
        const val NAME = "{ModuleName}"
        private const val EVENT_NAME = "{moduleName}Event"
    }

    override fun getName(): String = NAME

    // Konstanten für JS exposed
    override fun getConstants(): MutableMap<String, Any> {
        return hashMapOf(
            "SUPPORTED" to isBiometricSupported()
        )
    }

    // Synchrone Methode
    @ReactMethod(isBlockingSynchronousMethod = true)
    fun getConstant(): String {
        return "some_value"
    }

    // Asynchrone Methode mit Promise
    @ReactMethod
    fun isSupported(promise: Promise) {
        launch {
            try {
                val supported = isBiometricSupported()
                promise.resolve(supported)
            } catch (e: Exception) {
                promise.reject("ERROR", e.message, e)
            }
        }
    }

    @ReactMethod
    fun authenticate(options: ReadableMap, promise: Promise) {
        val timeout = if (options.hasKey("timeout")) options.getInt("timeout") else 30000

        launch {
            try {
                // Native Logik hier implementieren
                val result = performAuthentication(timeout)

                val response = Arguments.createMap().apply {
                    putBoolean("success", result.success)
                    result.data?.let { putString("data", it) }
                    result.error?.let { putString("error", it) }
                }
                promise.resolve(response)
            } catch (e: Exception) {
                promise.reject("AUTH_ERROR", e.message, e)
            }
        }
    }

    // Events an JS senden
    private fun sendEvent(eventName: String, params: WritableMap?) {
        reactApplicationContext
            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
            .emit(eventName, params)
    }

    private fun emitProgress(progress: Int) {
        val params = Arguments.createMap().apply {
            putString("type", "onProgress")
            putInt("progress", progress)
        }
        sendEvent(EVENT_NAME, params)
    }

    // Erforderlich für Events
    @ReactMethod
    fun addListener(eventName: String) {
        // Erforderlich für NativeEventEmitter
    }

    @ReactMethod
    fun removeListeners(count: Int) {
        // Erforderlich für NativeEventEmitter
    }

    // Native Business-Logik
    private suspend fun performAuthentication(timeout: Int): AuthResult {
        return withContext(Dispatchers.IO) {
            // Hier implementieren
            AuthResult(success = true, data = "authenticated")
        }
    }

    private fun isBiometricSupported(): Boolean {
        // Überprüfung implementieren
        return true
    }

    override fun onCatalystInstanceDestroy() {
        super.onCatalystInstanceDestroy()
        cancel() // Coroutines abbrechen
    }
}

data class AuthResult(
    val success: Boolean,
    val data: String? = null,
    val error: String? = null
)
```

```kotlin
// android/app/src/main/java/com/{package}/{modulename}/{ModuleName}Package.kt
package com.{package}.{modulename}

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class {ModuleName}Package : ReactPackage {
    override fun createNativeModules(
        reactContext: ReactApplicationContext
    ): List<NativeModule> {
        return listOf({ModuleName}Module(reactContext))
    }

    override fun createViewManagers(
        reactContext: ReactApplicationContext
    ): List<ViewManager<*, *>> {
        return emptyList()
    }
}
```

```kotlin
// MainApplication.kt: importieren: com.{package}.{modulename}.{ModuleName}Package,
// dann das Package in die vorhandene Liste einfügen
PackageList(this).packages.apply {
    add({ModuleName}Package())
}
```

### Schritt 4: iOS Modul (Swift)

```swift
// ios/{AppName}/{ModuleName}.swift
import Foundation
import React
import LocalAuthentication // oder anderes benötigtes Framework

@objc({ModuleName})
class {ModuleName}: RCTEventEmitter {

    private let eventName = "{moduleName}Event"

    // MARK: - Modul-Setup

    @objc override static func moduleName() -> String! {
        return "{ModuleName}"
    }

    @objc override static func requiresMainQueueSetup() -> Bool {
        return false
    }

    // Unterstützte Events
    override func supportedEvents() -> [String]! {
        return [eventName]
    }

    // Konstanten für JS exposed
    @objc override func constantsToExport() -> [AnyHashable : Any]! {
        return [
            "SUPPORTED": isBiometricSupported()
        ]
    }

    // MARK: - Methoden

    @objc
    func getConstant() -> String {
        return "some_value"
    }

    @objc(isSupported:rejecter:)
    func isSupported(
        resolver resolve: @escaping RCTPromiseResolveBlock,
        rejecter reject: @escaping RCTPromiseRejectBlock
    ) {
        resolve(isBiometricSupported())
    }

    @objc(authenticate:resolver:rejecter:)
    func authenticate(
        options: NSDictionary,
        resolver resolve: @escaping RCTPromiseResolveBlock,
        rejecter reject: @escaping RCTPromiseRejectBlock
    ) {
        let timeout = options["timeout"] as? Int ?? 30000

        DispatchQueue.global(qos: .userInitiated).async { [weak self] in
            self?.performAuthentication(timeout: timeout) { result in
                switch result {
                case .success(let data):
                    resolve([
                        "success": true,
                        "data": data
                    ])
                case .failure(let error):
                    resolve([
                        "success": false,
                        "error": error.localizedDescription
                    ])
                }
            }
        }
    }

    // MARK: - Private Methoden

    private func isBiometricSupported() -> Bool {
        let context = LAContext()
        var error: NSError?
        return context.canEvaluatePolicy(
            .deviceOwnerAuthenticationWithBiometrics,
            error: &error
        )
    }

    private func performAuthentication(
        timeout: Int,
        completion: @escaping (Result<String, Error>) -> Void
    ) {
        let context = LAContext()
        context.localizedFallbackTitle = "Passcode verwenden"

        context.evaluatePolicy(
            .deviceOwnerAuthenticationWithBiometrics,
            localizedReason: "Authentifizierung erforderlich"
        ) { success, error in
            if success {
                completion(.success("authenticated"))
            } else if let error = error {
                completion(.failure(error))
            }
        }
    }

    // Event an JS senden
    private func emitProgress(_ progress: Int) {
        sendEvent(withName: eventName, body: [
            "type": "onProgress",
            "progress": progress
        ])
    }
}
```

```objc
// ios/{AppName}/{ModuleName}-Bridging-Header.h
#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>
```

```objc
// ios/{AppName}/{ModuleName}Bridge.m
#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>

// Methoden für Objective-C exposieren
@interface RCT_EXTERN_MODULE({ModuleName}, RCTEventEmitter)

RCT_EXTERN_METHOD(isSupported:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

RCT_EXTERN_METHOD(authenticate:(NSDictionary *)options
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

RCT_EXTERN__BLOCKING_SYNCHRONOUS_METHOD(getConstant)

@end
```

### Schritt 5: Modul-Tests

```typescript
// src/native/{ModuleName}/__tests__/{ModuleName}.test.ts
import NativeSpec from '../../../specs/Native{ModuleName}';
import { authenticate, isSupported } from '../index';

// Native Modul mocken
jest.mock('../../../specs/Native{ModuleName}', () => ({
  __esModule: true,
  default: {
    isSupported: jest.fn(),
    authenticate: jest.fn(),
    addListener: jest.fn(),
    removeListeners: jest.fn(),
  },
}));

describe('{ModuleName}', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('isSupported', () => {
    it('gibt true zurück, wenn unterstützt', async () => {
      (NativeSpec.isSupported as jest.Mock).mockResolvedValue(true);

      const result = await isSupported();

      expect(result).toBe(true);
    });

    it('gibt false bei Fehler zurück', async () => {
      (NativeSpec.isSupported as jest.Mock).mockRejectedValue(
        new Error('Nicht verfügbar')
      );

      const result = await isSupported();

      expect(result).toBe(false);
    });
  });

  describe('authenticate', () => {
    it('gibt Erfolgsergebnis zurück', async () => {
      const mockResult = { success: true, data: 'authenticated' };
      (NativeSpec.authenticate as jest.Mock).mockResolvedValue(mockResult);

      const result = await authenticate({ timeout: 5000 });

      expect(result).toEqual(mockResult);
      expect(NativeSpec.authenticate).toHaveBeenCalledWith({
        timeout: 5000,
      });
    });

    it('behandelt Authentifizierungsfehler', async () => {
      const mockResult = { success: false, error: 'Benutzer abgebrochen' };
      (NativeSpec.authenticate as jest.Mock).mockResolvedValue(mockResult);

      const result = await authenticate();

      expect(result.success).toBe(false);
      expect(result.error).toBe('Benutzer abgebrochen');
    });
  });
});
```

### Zusammenfassung

```
══════════════════════════════════════════════════════════════
✅ NATIVE MODULE - {ModuleName}
══════════════════════════════════════════════════════════════

📁 Erstellte Dateien:

JavaScript/TypeScript:
- src/native/{ModuleName}/index.ts
- src/native/{ModuleName}/types.ts
- src/native/{ModuleName}/NativeModule.ts

Android (Kotlin):
- android/.../{ ModuleName}Module.kt
- android/.../{ ModuleName}Package.kt

iOS (Swift):
- ios/{AppName}/{ModuleName}.swift
- ios/{AppName}/{ModuleName}Bridge.m
- ios/{AppName}/{ModuleName}-Bridging-Header.h

📝 Exposierte API:
- isSupported(): Promise<boolean>
- authenticate(options): Promise<Result>
- use{ModuleName}(): Vollständiger Hook
- use{ModuleName}Events(): Event-Listener

🔧 Nächste Schritte:
1. Android: {ModuleName}Package zu MainApplication.kt hinzufügen
2. iOS: pod install
3. Beide Apps neu bauen
4. Auf physischem Gerät testen
```
