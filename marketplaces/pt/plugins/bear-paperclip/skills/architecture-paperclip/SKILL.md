---
name: architecture-paperclip
description: Arquitetura em duas camadas do Paperclip (control plane + adapters). Use ao projetar ou revisar.
---

# Arquitetura Paperclip

Sistema duas camadas: control plane (server + web + DB) mantem todo estado governança; adapters executam trabalho e reportam. Adapters nunca decidem orçamentos ou aprovações.

Veja ${CLAUDE_PLUGIN_ROOT}/references/paperclip/architecture.md para documentação detalhada.
