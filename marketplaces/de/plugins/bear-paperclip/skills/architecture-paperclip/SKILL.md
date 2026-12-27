---
name: architecture-paperclip
description: Paperclip-Two-Layer-Architektur (Control-Plane + Adapter). Beim Entwerfen von Modulgrenzen nutzen.
---

# Paperclip-Architektur

Two-Layer-System: Control-Plane (Server + Web + DB) hält den gesamten Governance-Zustand; Adapter führen Arbeit aus und berichten. Adapter entscheiden niemals über Budgets oder Approvals.

Siehe ${CLAUDE_PLUGIN_ROOT}/references/paperclip/architecture.md für ausführliche Dokumentation.
