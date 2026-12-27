---
name: security-reactnative
description: Seguridad React Native. Use when reviewing security, implementing auth, or hardening code.
---

# Seguridad - Mejores Prácticas de React Native

Esta skill ofrece directrices y buenas prácticas.

Consulte ${CLAUDE_PLUGIN_ROOT}/references/reactnative/security.md para la documentación detallada.

**Estándares móviles:** OWASP MASVS y MASTG ([mas.owasp.org](https://mas.owasp.org/)).

**CVE-2025-11953** (crítica, CVSS 9.8, explotada): inyección de comandos del sistema a través del servidor de desarrollo Metro. Exigir `@react-native-community/cli-server-api` ≥ 18.0.1 / 19.1.2 / 20.0.0 ([aviso](https://github.com/advisories/GHSA-399j-vxmf-hjvr)).
