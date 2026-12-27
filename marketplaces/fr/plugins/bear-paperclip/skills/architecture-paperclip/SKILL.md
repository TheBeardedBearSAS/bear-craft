---
name: architecture-paperclip
description: Architecture bi-couche Paperclip. À utiliser pour concevoir ou revoir les limites modules/adapters.
---

# Architecture Paperclip

Système à deux niveaux : le plan de contrôle (server + ui + BDD) détient tout l'état de gouvernance ; les adaptateurs exécutent le travail et font remonter. Les adaptateurs ne décident jamais des budgets ni des approbations.

Voir ${CLAUDE_PLUGIN_ROOT}/references/paperclip/architecture.md pour la documentation détaillée.
