---
name: security-reactnative
description: Security - React Native 0.88 Best Practices. Use when reviewing security, implementing auth, or hardening code.
---

# Security - React Native 0.88 Best Practices

Ce skill fournit les bonnes pratiques de sécurité pour React Native 0.88 avec la New Architecture.

## Principes clés

- **Sécurité native** : Keychain (iOS) / Keystore (Android) pour les secrets sensibles (pas AsyncStorage)
- **HTTPS uniquement** : ATS (iOS) et Network Security Config (Android) strictes
- **JSI synchrone** : validation côté natif des appels TurboModules
- **Expo SecureStore** : abstraction sécurisée cross-platform pour les tokens

## Spécificités React Native 0.85+

- **TurboModules sécurisés** : validation des inputs côté natif avant traitement JSI
- **Bridge legacy supprimé** : pas de risques de sérialisation JSON vulnérable
- **Fabric** : rendu natif isolé du thread JS (limite les injections UI)
- **Hermes** (moteur par défaut) : le bytecode n’est pas une protection, le bundle reste analysable ; aucun secret dans le JS

**CVE-2025-11953** (critique, CVSS 9.8, exploitée) : injection de commandes OS via le serveur de développement Metro. Exiger `@react-native-community/cli-server-api` ≥ 18.0.1 / 19.1.2 / 20.0.0 ([avis](https://github.com/advisories/GHSA-399j-vxmf-hjvr)).

## Anti-patterns critiques

- ❌ Stocker des tokens dans AsyncStorage (plaintext)
- ❌ HTTP non sécurisé en production
- ❌ Code PIN/biométrie sans SecureStore
- ❌ Deep links non validés (injection de navigation)
- ❌ WebView sans validation de l'origine

**Sources :** [OWASP Mobile Top 10 2024](https://owasp.org/www-project-mobile-top-10/), [RN Security Best Practices](https://reactnative.dev/docs/security)

**Standards mobiles :** OWASP MASVS et MASTG ([mas.owasp.org](https://mas.owasp.org/)).
