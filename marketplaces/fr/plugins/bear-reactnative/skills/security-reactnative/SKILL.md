---
name: security-reactnative
description: Sécurité React Native. Use when reviewing security, implementing auth, or hardening code.
---

# Sécurité - Bonnes pratiques React Native

Cette skill fournit des directives et des bonnes pratiques.

Voir ${CLAUDE_PLUGIN_ROOT}/references/reactnative/security.md pour la documentation détaillée.

**Standards mobiles :** OWASP MASVS et MASTG ([mas.owasp.org](https://mas.owasp.org/)).

**CVE-2025-11953** (critique, CVSS 9.8, exploitée) : injection de commandes OS via le serveur de développement Metro. Exiger `@react-native-community/cli-server-api` ≥ 18.0.1 / 19.1.2 / 20.0.0 ([avis](https://github.com/advisories/GHSA-399j-vxmf-hjvr)).
