---
name: security-reactnative
description: Segurança React Native. Use when reviewing security, implementing auth, or hardening.
---

# Segurança - Melhores Práticas React Native

Esta skill fornece diretrizes e boas práticas.

Consulte ${CLAUDE_PLUGIN_ROOT}/references/reactnative/security.md para a documentação detalhada.

**Padrões móveis:** OWASP MASVS e MASTG ([mas.owasp.org](https://mas.owasp.org/)).

**CVE-2025-11953** (crítica, CVSS 9.8, explorada): injeção de comandos do sistema através do servidor de desenvolvimento Metro. Exigir `@react-native-community/cli-server-api` ≥ 18.0.1 / 19.1.2 / 20.0.0 ([aviso](https://github.com/advisories/GHSA-399j-vxmf-hjvr)).
