---
name: security-reactnative
description: Sicherheit - React Native Best Practices. Use when reviewing security or implementing auth.
---

# Security - React Native Best Practices

This skill provides guidelines and best practices.

See ${CLAUDE_PLUGIN_ROOT}/references/reactnative/security.md for detailed documentation.

**Mobile Standards:** OWASP MASVS und MASTG ([mas.owasp.org](https://mas.owasp.org/)).

**CVE-2025-11953** (kritisch, CVSS 9.8, aktiv ausgenutzt): OS-Command-Injection über den Metro-Entwicklungsserver. Erforderlich: `@react-native-community/cli-server-api` ≥ 18.0.1 / 19.1.2 / 20.0.0 ([Advisory](https://github.com/advisories/GHSA-399j-vxmf-hjvr)).
