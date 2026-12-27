---
name: security-reactnative
description: Segurança - boas práticas React Native. Use when reviewing security, implementing auth or hardening.
---

# Segurança - Melhores Práticas React Native

This skill provides guidelines and best practices.

See ${CLAUDE_PLUGIN_ROOT}/references/reactnative/security.md for detailed documentation.

**Padrões móveis:** OWASP MASVS e MASTG ([mas.owasp.org](https://mas.owasp.org/)).

**CVE-2025-11953** (crítica, CVSS 9.8, explorada): injeção de comandos do sistema através do servidor de desenvolvimento Metro. Exigir `@react-native-community/cli-server-api` ≥ 18.0.1 / 19.1.2 / 20.0.0 ([aviso](https://github.com/advisories/GHSA-399j-vxmf-hjvr)).
