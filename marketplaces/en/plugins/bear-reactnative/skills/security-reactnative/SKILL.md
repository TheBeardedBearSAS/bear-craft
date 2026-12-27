---
name: security-reactnative
description: React Native security best practices. Use when reviewing security, implementing auth, or hardening.
---

# Security - React Native Best Practices

This skill provides guidelines and best practices.

See ${CLAUDE_PLUGIN_ROOT}/references/reactnative/security.md for detailed documentation.

**Mobile standards:** OWASP MASVS and MASTG ([mas.owasp.org](https://mas.owasp.org/)).

**CVE-2025-11953** (critical, CVSS 9.8, exploited in the wild): OS command injection through the Metro dev server. Require `@react-native-community/cli-server-api` ≥ 18.0.1 / 19.1.2 / 20.0.0 ([advisory](https://github.com/advisories/GHSA-399j-vxmf-hjvr)).
