# Gestion du Contexte

## Vue d'ensemble

La fenêtre de contexte est **LA ressource critique** dans Claude Code. Chaque token compte. Une gestion efficace du contexte est la difference entre un assistant productif et un assistant qui perd le fil.

> **Source:** Recommandation #1 Anthropic — "The context window is the single most important resource to manage."

**Principes:**
- Le contexte est une ressource finie et precieuse
- CLAUDE.md et les règles competent pour l'attention du modèle
- Utiliser des sous-agents pour les investigations
- Nettoyer le contexte entre les tâches

---

## Table des matières

1. [Règles de taille CLAUDE.md](#règles-de-taille-claudemd)
2. [Nettoyage du contexte](#nettoyage-du-contexte)
3. [Sous-agents pour les investigations](#sous-agents-pour-les-investigations)
4. [Context compaction](#context-compaction)
5. [Boucles de vérification](#boucles-de-vérification)
6. [Plan Mode](#plan-mode)
7. [Suivi des tokens](#suivi-des-tokens)
8. [Checklist](#checklist)
9. [Compaction hints dans CLAUDE.md](#compaction-hints-dans-claudemd)
10. [CLAUDE.local.md pour preferences personnelles](#claudelocalmd-pour-preferences-personnelles)
11. [Anti-patterns de contexte](#anti-patterns-de-contexte)
12. [Bonnes pratiques de redaction CLAUDE.md](#bonnes-pratiques-de-redaction-claudemd)
13. [Optimisation de performance](#optimisation-de-performance)
14. [Patterns de communication](#patterns-de-communication)
15. [Optimisation des tokens — Quick Setup](#optimisation-des-tokens--quick-setup)

---

## Règles de taille CLAUDE.md

> **CLAUDE.md principal : moins de 200 lignes** (cible Anthropic : « under 200 lines per CLAUDE.md file »).
> Chaque instruction supplémentaire dilue l'attention sur les instructions existantes.

```
.claude/
  CLAUDE.md              <- Résumé (< 200 lignes)
  rules/                 <- Règles détaillées (chargées au lancement, sauf celles avec `paths:` → à la demande)
  references/            <- Documentation technique
  skills/                <- Competences a la demande
```

| Pratique | Description |
|----------|-------------|
| **CLAUDE.md court** | Vue d'ensemble, liens vers les règles |
| **Rules modulaires** | Un fichier par sujet dans `.claude/rules/`. **Sans** frontmatter `paths:`, une rule est chargée au lancement (même priorité que `.claude/CLAUDE.md`) ; **avec** `paths:` (globs), elle n'est chargée que lorsque Claude touche des fichiers correspondants |
| **Références séparées** | Documentation technique dans `.claude/references/` |
| **Skills a la demande** | Competences chargées uniquement quand nécessaires |

| Contenu | Emplacement |
|---------|-------------|
| Technologies, commandes, agents, compatibilité | CLAUDE.md |
| Principes SOLID détaillés | `.claude/rules/04-solid-principles.md` |
| Règles de sécurité | `.claude/rules/11-security.md` |
| Workflow d'analyse | `.claude/rules/01-workflow-analysis.md` |

---

## Nettoyage du contexte

```
Utiliser /clear:
- Entre deux tâches NON liées
- Après une longue investigation
- Quand le contexte depasse 50% de la fenêtre
- Avant de commencer une nouvelle feature

NE PAS utiliser /clear:
- Au milieu d'une tâche en cours
- Si le contexte precedent est nécessaire
- Juste après avoir charge des fichiers pertinents
```

**Signes de pollution:** Claude repete des informations, les réponses deviennent moins precises, confusion entre tâches, erreurs malgré des instructions claires.

---

## Sous-agents pour les investigations

> **Déléguer les recherches aux sous-agents pour garder le contexte principal propre.**

Les sous-agents (Task tool) ont leur propre fenêtre de contexte, evitant de polluer le contexte principal.

| Situation | Action |
|-----------|--------|
| Chercher un fichier/pattern spécifique | Glob/Grep directement |
| Explorer une architecture inconnue | Sous-agent Explore |
| Investigation multi-fichiers (> 3) | Sous-agent Explore |
| Planifier une implémentation | Sous-agent Plan |
| Tâche indépendante en parallèle | Sous-agent general-purpose |

**Agent frontmatter (v2.1.78+):** Les agents personnalises supportent `effort`, `maxTurns`, `disallowedTools` pour optimiser les coûts et le scope. `disallowedTools` retire des outils entiers : une entrée `Bash(git push *)` retire tout Bash à l'agent — bloquer une commande via `permissions.deny` (s'applique aussi aux sous-agents).

**Skill `context: fork` (v2.1.105+):** Tout skill de Bear Craft de plus de 60 lignes utilise `context: fork` pour s'executer dans un contexte isole. Cela evite la pollution du contexte principal sur les sessions longues qui chainent plusieurs skills. Économie estimée : 2 000-5 000 tokens/session pour les skills moyens (60-100 lignes), 8 000-15 000 tokens/session pour les skills lourds (>100 lignes). Règle vérifiée par `tests/content/skill-context-fork.test.mjs`.

---

## Context compaction

Claude Code compacte automatiquement le contexte quand il approche les limites. Les messages anciens sont resumes pour libérer de l'espace.

- A partir de **70% de contexte**, lancer `/compact` proactivement
- `/memory` (v2.1.59+) sauvegarde des apprentissages persistants qui survivent aux compactions

> **Historique append-only (Opus et Sonnet 5.5 et 5.6, Haiku 5.5, Fable/Mythos 5.1 et 5.2) :** modifier un message antérieur, reconstruire `system` ou `tools`, ou résumer d'anciens tours sur place invalide les blocs de thinking suivants ; Opus 5.6, Sonnet 5.6, Mythos 5.1 et Fable/Mythos 5.2 répondent alors toujours par une erreur 400. Ajouter en fin d'historique plutôt que réécrire. Source : [prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices).

**Hooks disponibles** pour gérer la compaction:
- **PreCompact** — Sauvegarder le contexte critique avant compaction (peut bloquer via exit code 2 depuis v2.1.105)
- **PostCompact** (v2.1.76+) — Effets de bord après compaction (journal) ; sa sortie n'atteint pas le modèle
- **SessionStart** (matcher `compact`) — Re-injecter `context-essentials.md` après compaction

---

## Boucles de vérification

> **Toujours fournir des moyens de vérification: tests, screenshots, outputs attendus.**
> Source: "2-3x improvement in final result quality" (Anthropic)

**Boucles efficaces:** TDD (red/green/refactor), UI (screenshot avant/apres), API (spec/implementation/test curl), CI (modifier/tester/corriger/relancer).

---

## Plan Mode

| Situation | Action |
|-----------|--------|
| Bug simple, 1 fichier | Corriger directement |
| Feature simple, < 3 fichiers | Implementer directement |
| Feature complexe, > 3 fichiers | Plan Mode |
| Refactoring architectural | Plan Mode |
| Choix technologique | Plan Mode |
| Impact incertain | Plan Mode |

---

## Suivi des tokens

La status line affiche le pourcentage de contexte utilise. Depuis Claude Code 2.1.336, il se calcule sur la fenêtre d'auto-compaction (comme `/context`) : 100% correspond au déclenchement de la compaction, pas a la fenêtre complete du modèle.

| Contexte utilise | Action |
|------------------|--------|
| < 30% | Normal, continuer |
| 30-60% | Surveiller, éviter les lectures inutiles |
| 60-80% | Déléguer aux sous-agents, envisager /clear |
| > 80% | Compaction imminente, sauvegarder le contexte critique |

**`/context`** (v2.1.74+): Suggestions actionnables pour optimiser l'utilisation du contexte.

**`/usage`** (v2.1.143+, enrichi v2.1.149) : compte de tokens exact + coût $ de la session, **avec attribution par composant** (skill, sous-agent, plugin, serveur MCP) — plus précis que le pourcentage de la status line. À lancer vers 60 % de contexte pour identifier le poste le plus coûteux avant de déléguer ou `/clear`. Complémentaire de `/context` (qui suggère la compaction).

| Commande | Effet | Usage |
|----------|-------|-------|
| `/effort low` | Raisonnement minimal, réponses rapides | Tâches simples, lookups, classification |
| `/effort medium` | Profondeur standard | Implémentation standard, tâches agentiques |
| `/effort high` | Raisonnement approfondi | Raisonnement complexe, architecture |
| `/effort xhigh` | Raisonnement très approfondi (le niveau le plus profond est `max`) | Décisions critiques, migrations complexes, ADR |
| `/effort ultracode` | Toggle séparé (v2.1.284+), Dynamic Workflows | Débit de code maximal — pipelines automatisés, génération massive |

> **L'effort ne change pas de modèle :** il règle la profondeur de raisonnement du modèle courant ; le modèle se choisit avec `/model` (table plus bas). Couples conseillés : `low` sur Haiku 5.5 (`claude-haiku-5-5`), `medium` sur Sonnet 5.6 (`claude-sonnet-5-6`), `high`/`xhigh` sur Opus 5.6 (`claude-opus-5-6`).

> **Effort par défaut dans Claude Code (2026-12-27) :** `medium` sur Fable 5.2, Opus 5.6, Sonnet 5.6 et Haiku 5.5, ainsi que sur la version 5.5 d'Opus et de Sonnet ; les modèles plus anciens ont d'autres défauts (voir la source). L'API appelée sans niveau d'effort applique ses propres défauts. Le niveau le plus profond est `max` ; `ultracode` est un réglage de Claude Code, pas un niveau d'effort. Monter explicitement à `high`/`xhigh` sur les tâches critiques. Source : [model config](https://code.claude.com/docs/en/model-config).

> **Fable 5.2 / Mythos :** **Fable 5.2** (`claude-fable-5-2`, $8/$40 par M tokens) est le modèle Fable courant — pertinent pour les agents créatifs/narratifs ; Fable 5.1 et Fable 5 restent disponibles (*legacy*). Sur Fable 5.2 (comme sur Mythos 5.2), la réflexion est toujours active (mode adaptive seul) et, à `high` et au-delà, précède presque chaque réponse : pour la réduire, baisser l'effort — une consigne « réponds directement » ne suffit pas à `medium` et au-delà. **Mythos 5 / 5.1 / 5.2** sont en disponibilité limitée (organisations vérifiées via le Cyber Vérification Program) — ne pas les recommander par défaut.

> **Thinking par défaut et migration API :** sur Opus 5.6, Sonnet 5.6, Sonnet 5.5 et Haiku 5.5 (comme les modèles *legacy* Opus 5 et Sonnet 5), le thinking est actif quand `thinking` est omis : sélectionner les blocs par `type` et non par position, et garder de la marge dans `max_tokens`. Il ne se désactive (`disabled`) que sur Haiku 5.5 et Opus 5, à effort `high` ou moins ; sur Opus et Sonnet 5.5 et 5.6, `disabled` renvoie une erreur 400, et seul Sonnet 5.5 accepte `between_tools`, le réglage minimal. `budget_tokens` renvoie une erreur 400 depuis Claude 4.7 (régler l'`effort` à la place), et le préremplissage du dernier tour assistant n'est plus supporté depuis Claude 4.6. Source : [prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices).

**Alerte d'inactivité** (v2.1.84+): Après 75+ minutes, Claude suggere `/clear`.

**Stratégie multi-session:** Diviser en sessions courtes. Session 1: investigation + `/memory` + `/clear`. Session 2: implémentation avec contexte frais (~55% reduction tokens).

---

## Checklist

### Avant chaque session

- [ ] CLAUDE.md < 200 lignes
- [ ] Règles modulaires dans `.claude/rules/`
- [ ] Contexte propre (pas de residus de tâches précédentes)

### Pendant la session

- [ ] Surveiller le % de contexte
- [ ] Déléguer les investigations aux sous-agents
- [ ] `/clear` entre tâches non liées
- [ ] Fournir des tests/outputs attendus

### Pour les tâches complexes

- [ ] Utiliser Plan Mode
- [ ] Decomposer en sous-taches
- [ ] Worktrees pour le parallélisme
- [ ] Boucles de vérification

---

## Compaction hints dans CLAUDE.md

> **Indiquer a Claude ce qu'il doit preserver lors d'une compaction** (fichiers modifies, commandes de test, decisions d'architecture).

| Variable | Description |
|----------|-------------|
| `CLAUDE_CODE_SUBAGENT_MODEL` | Modèle **par défaut** des sous-agents non typés (ex: `sonnet`). **Depuis Claude Code 2.1.251**, le frontmatter `model:` d'un agent prévaut : les 11 reviewers `model: haiku` restent sur haiku. **Avant 2.1.251, c'était l'inverse** — cette variable écrasait le frontmatter (voir la note de précédence ci-dessous). |
| `CLAUDE_CODE_FORK_SUBAGENT` | `1` pour isoler le contexte des sous-agents (forked subagents, v2.1.117+) ; actif par défaut en `-p`, SDK, desktop et VS Code depuis 2.1.302, `0` pour le désactiver |
| `CLAUDE_CODE_SUBAGENT_EFFORT` | Niveau d'effort auquel tournent les sous-agents (v2.1.316+) |
| `CLAUDE_CODE_DISABLE_NESTED_SESSION_ID` | `1` sur un runner self-hosted : `claude -p` lancé dans une session réutilise l'ID et le transcript de cette session (comportement d'avant v2.1.317) |
| `CLAUDE_CODE_DISABLE_FEATURE_FLAGS` | `1` coupe la récupération des feature flags sans désactiver la télémétrie ; chaque flag prend sa valeur par défaut (v2.1.319+) |
| `CLAUDE_CODE_DISABLE_MCP_TASK_BACKGROUND` | `1` fait attendre une tâche MCP dans son appel d'outil au lieu de la passer en arrière-plan (v2.1.319+) |
| `permissions.denyInsteadOfPrompting` (setting) | `true` : un appel qui attendrait un prompt de permission est refusé et le tour continue — terminal, sous-agents, teammates ; honoré uniquement depuis `~/.claude/settings.json` ou `--settings`, pas depuis un fichier projet (v2.1.319+) |
| `ENABLE_PROMPT_CACHING_1H` / `FORCE_PROMPT_CACHING_5M` | Etendre/forcer le prompt caching (−40 % sur sessions répétitives) |
| `CLAUDE_CODE_DISABLE_AUTO_MEMORY` | Mettre a `1` pour désactiver la mémoire automatique |

> **Précédence modèle — valable depuis Claude Code 2.1.251 :** `model:` passé à l'invocation > `model:` du frontmatter de l'agent (où `inherit` reprend le modèle de la conversation) > `CLAUDE_CODE_SUBAGENT_MODEL` > modèle de la session.
>
> **⚠️ Avant 2.1.251, l'ordre était inversé** : `CLAUDE_CODE_SUBAGENT_MODEL` arrivait en tête et écrasait à la fois le paramètre d'invocation et le frontmatter, y compris `model: inherit`. Sur ces versions, `SUBAGENT_MODEL=sonnet` faisait donc bel et bien tourner sur Sonnet les agents épinglés `model: haiku` — l'inverse de l'intention. Vérifier `claude --version` avant de se fier à cette table. Source : [doc sub-agents](https://code.claude.com/docs/en/sub-agents).

---

## CLAUDE.local.md pour preferences personnelles

Créer un fichier `CLAUDE.local.md` a la racine du projet (gitignore) pour les preferences personnelles (style, chemins locaux, outils personnels).

| Fichier | Portée |
|---------|--------|
| `~/.claude/CLAUDE.md` | Global (tous les projets) |
| `.claude/CLAUDE.md` | Projet (git, équipe) |
| `CLAUDE.local.md` | Projet (gitignore, personnel) |

---

## Anti-patterns de contexte

| Anti-pattern | Description | Solution |
|-------------|-------------|----------|
| **Kitchen-sink session** | Tout faire dans une seule session | `/clear` entre tâches, sous-agents |
| **CLAUDE.md surcharge** | > 200 lignes dilue l'attention | Modulariser dans `.claude/rules/` |
| **Over-correcting** | Corrections successives polluent le contexte | Après 2 échecs, `/clear` et reformuler |
| **Trust-then-verify gap** | Implementer sans vérifier | Boucles TDD, tests avant code |
| **Exploration infinie** | Lire trop de fichiers sans objectif | Définir le scope avant d'explorer |

---

## Bonnes pratiques de redaction CLAUDE.md

- **Pointeurs > copies (sans illusion de gain de contexte) :** un import `@chemin` évite la duplication, mais le fichier importé est **chargé au lancement** — il ne réduit pas le coût en contexte. Pour un chargement à la demande, citer le chemin sans `@` (Claude le lira au besoin) ou utiliser une rule avec `paths:` / un skill
- **Emphase avec parcimonie :** `IMPORTANT`, `VOUS DEVEZ`, `JAMAIS` réservés aux quelques contraintes réellement non-négociables — si tout est souligné, plus rien ne ressort (recommandation Anthropic)
- **Maintenance:** Revoir chaque trimestre, traiter comme du code de production

| Fichier | Portée | Usage |
|---------|--------|-------|
| `~/.claude/CLAUDE.md` | Global (tous les projets) | Preferences personnelles universelles |
| `.claude/CLAUDE.md` ou `./CLAUDE.md` | Projet (git) | Conventions d'équipe |
| `CLAUDE.local.md` | Projet (gitignore) | Preferences personnelles projet |

---

## Optimisation de performance

### CLI natifs plutôt que MCPs

| Approche | Coût contexte |
|----------|--------------|
| Outil natif (Glob, Grep) | 0 tokens supplémentaires |
| Serveur MCP | ~500-2000 tokens/outil/tour |
| CLI externe (gh, aws) | Ponctuel, via Bash |

### MCP Tool Search (v2.1.80+)

| Approche | Coût contexte |
|----------|--------------|
| MCP classique (tous les outils charges) | ~500-2000 tokens/outil/tour |
| MCP avec Tool Search (lazy loading) | ~50 tokens au total |

### Autres optimisations

- **`--bare`** (v2.1.81+): Ignorer hooks/LSP/plugins pour les appels scriptes avec `-p`
- **Monitor** (v2.1.98+): Streamer les événements d'un processus en arriere-plan au lieu de sleep + poll
- **Plugins Code Intelligence:** `php-lsp`, `typescript-lsp`, `pyright-lsp`, `dart-analyzer`, `csharp-lsp` — un appel `go-to-definition` remplace plusieurs grep + lectures

| Commande | Modèle | ID canonique | Usage |
|----------|--------|--------------|-------|
| `/model haiku` | Haiku 5.5 | `claude-haiku-5-5` | Tâches simples, classification — $0.10/$0.50 (≤ 100K tokens de prompt) |
| `/model sonnet` | Sonnet 5.6 | `claude-sonnet-5-6` | Tâches standard, agentiques — $2/$10 (predecesseur *legacy* : `claude-sonnet-5-5`) |
| `/model opus` | Opus 5.6 | `claude-opus-5-6` | Raisonnement complexe, architecture — $4/$20 |
| `/model opusplan` | Opus 5.6 (plan) / Sonnet 5.6 (execute) | — | **Tiering dynamique** : Opus pour le Plan Mode, Sonnet pour l'execution — optimise le ratio cout/qualite sur les tâches longues |

---

## Patterns de communication

**Pattern Interview:** Demander a Claude de vous interviewer avant de coder pour obtenir une specification complete.

**Structure CIF (Context, Intent, Format):**

| Element | Description | Exemple |
|---------|-------------|---------|
| **Context** | Situation actuelle | "Dans le module auth, le token JWT expire après 15min" |
| **Intent** | Objectif precis | "Ajouter le refresh token avec rotation" |
| **Format** | Format de sortie attendu | "Générer le service + les tests unitaires" |

**Pattern Writer/Reviewer:** Session A implemente, Session B relit avec contexte frais, Session A integre les retours.

---

## Optimisation des tokens — Quick Setup

> **Commande:** `/bear-common:setup-rtk` pour configurer automatiquement toutes les optimisations.

**RTK (Rust Token Killer):** Proxy CLI qui réduit la consommation de tokens de 60-90% sur les commandes dev. Installation: `rtk init -g`.

**Modèle sub-agents:** `export CLAUDE_CODE_SUBAGENT_MODEL="sonnet"` — 40-60% de reduction de coût.

**Hooks d'optimisation:**

| Hook | Fichier | Impact |
|------|---------|--------|
| **PostToolUse** (Bash) | `~/.claude/hooks/post-tool-filter.sh` | Guide Claude a résumer les outputs >10KB |
| **PostToolUse** (Read) | settings.json integre | Alerte si fichier lu >50KB — incite a extraire uniquement la section pertinente |
| **PreCompact** | `~/.claude/hooks/pre-compact.sh` | Preserve le contexte critique avant compaction |
| **SessionStart** (compact) | Template `context-reinject.json` | Re-injecte `context-essentials.md` après compaction |

Templates disponibles dans `Dev/i18n/base/Common/hooks/templates/examples/`: `output-filter.json`, `pre-compact.json`, `context-reinject.json`.

| Optimisation | Économie |
|---|---|
| RTK + ultra-compact | 60-90% sur outputs CLI |
| SUBAGENT_MODEL=sonnet | 40-60% coût sub-agents |
| ENABLE_PROMPT_CACHING_1H | -40% sur sessions répétitives (active par défaut dans settings.json) |
| fallbackModel | Fiabilité Opus — pas d'interruption de session (active par défaut dans settings.json) |
| PostToolUse hook (Bash+Read) | Réduit pollution contexte (5K-50K tokens/session sur gros fichiers) |
| PreCompact hook | Evite perte de contexte |
| Skills `context: fork` (>60 lignes) | 2K-15K tokens par session longue chainant plusieurs skills |
| **Total combine** | **60-75% reduction globale** |

---

> Exemples détaillés et templates : voir @.claude/references/base/context-management.md

---

## Nouvelles commandes (v2.1.105+)

| Commande | Description | Usage |
|----------|-------------|-------|
| `/btw` | Questions rapides sans changement de contexte | Lookups, syntaxe, clarifications |
| `/hooks` | Gestion interactive des hooks | Activer/desactiver, tester, debugger |
| `/reload-plugins` | Rechargement manuel des plugins | Après mise a jour de plugins |
| `/reload-skills` (v2.1.157+) | Re-scan des skills sans redémarrage (distinct de `/reload-plugins`) | Après ajout/modif d'un skill |
| `/proactive` | Alias pour `/loop` | Monitoring proactif recurrent |
| `/cd` (v2.1.166+) | Déplace la session vers un nouveau répertoire sans reconstruire le cache de prompt | Monorepo, changement de module en cours de session |
| `/config key=value` (v2.1.178+) | Définit n'importe quel réglage depuis le prompt, en `-p` et via Remote Control | Scriptage, ajustement a chaud |
| `claude mcp login` / `logout` (v2.1.185+) | Authentifie un serveur MCP depuis le shell (au lieu du menu `/mcp`), efface les credentials stockes | CI, setup MCP scripte |

**Nouveautés plateforme (semaines 24-26, 2026) :**

| Feature | Version | Interet |
|---------|---------|---------|
| **Artifacts** | 2.1.178+ (beta Team/Enterprise) | Transforme la sortie d'une session en page live partageable (claude.ai) — walkthrough de PR, dashboards, checklists |
| **`/rewind` post-`/clear`** | 2.1.185+ | Reprend une conversation d'avant le `/clear` — récupération de contexte |
| **Background subagents → prompts de permission** | 2.1.185+ | Les sous-agents en arriere-plan remontent les demandes de permission en session principale (au lieu d'auto-refuser) |
| **Shell mode répond a l'output** | 2.1.185+ | `! npm test` obtient une explication sans second prompt |
| **Sous-agents imbriques** | 2.1.166+ | Un sous-agent peut lancer ses propres sous-agents (chaînes plafonnees a 5 niveaux) |
| **Deny/ask rules sur parametres d'outil** | 2.1.178+ | `Tool(param:value)`, ex. `Agent(model:opus)` — controle fin des permissions |
| **`--safe-mode`** | 2.1.166+ | Demarre Claude Code avec toutes les customisations désactivées (troubleshooting) |

> **⚠️ Trigger Dynamic Workflows renomme (v2.1.160) :** le mot-cle déclencheur est passe de `workflow` a **`ultracode`**. Demander un workflow « avec ses propres mots » fonctionne toujours. Le palier `/effort ultracode` (ci-dessus) reste valide.

> **Hook `MessageDisplay` (v2.1.157+) :** nouvel événement permettant de transformer/masquer le texte assistant a l'affichage — utile pour un filtrage RTK-style cote sortie. `SessionStart` peut retourner `reloadSkills: true` pour rendre disponibles les skills qu'il installe dans la même session.

---

## Variables d'environnement supplémentaires (v2.1.105+)

| Variable | Description |
|----------|-------------|
| `CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD=1` | Charger CLAUDE.md depuis `--add-dir` |
| `MAX_THINKING_TOKENS=8000` | Budget fixe de réflexion ; la valeur est ignorée sur les modèles à raisonnement adaptatif |
| `SLASH_COMMAND_TOOL_CHAR_BUDGET` | Budget caractères slash commands |
| `CLAUDE_CODE_USE_POWERSHELL_TOOL=1` | PowerShell au lieu de Bash (Windows, v2.1.84+) |
| `OTEL_LOG_USER_PROMPTS` | Log prompts dans traces (beta) |
| `OTEL_LOG_TOOL_DETAILS` | Log details outils (beta) |
| `OTEL_LOG_TOOL_CONTENT` | Log contenu outils (beta, verbose) |

### `fallbackModel` — repli automatique (settings.json, v2.1.166+)

Réglage **fiabilité + coût** : jusqu'a 3 modèles de repli essayes dans l'ordre quand le primaire est surcharge/indisponible (flag equivalent `--fallback-model`, applique aussi aux sessions interactives).

```json
{ "fallbackModel": ["sonnet", "haiku"] }
```

Pour les 4 agents `opus` (security-auditor, database-architect, migration-specialist, ralph-conductor), ce repli `opus → sonnet → haiku` evite les interruptions en pic de charge Opus sans degrader le travail courant. Exemple prêt a l'emploi dans `.claude/settings.local.json.example`.

**IDs canoniques (décembre 2026) :** `claude-opus-5-6` ($4/$20) | `claude-sonnet-5-6` ($2/$10) | `claude-haiku-5-5` ($0.10/$0.50) | `claude-fable-5-2` ($8/$40). *Legacy* toujours disponibles : `claude-opus-5-5`, `claude-sonnet-5-5`, `claude-opus-4-8`, `claude-sonnet-5` ($2/$10, tarif devenu standard), `claude-haiku-4-5-20251001`, `claude-fable-5-1`, `claude-fable-5`. Lecture de cache : 5 % du prix d'entrée sur Opus et Sonnet 5.5 et 5.6, 2,5 % sur Fable/Mythos 5.1 et 5.2 ; 10 % sur les autres modèles, dont Fable 5 et Mythos 5. Sources : [models overview](https://platform.claude.com/docs/en/about-claude/models/overview), [pricing](https://platform.claude.com/docs/en/about-claude/pricing).

---

## Skills avances (v2.1.105+)

| Frontmatter | Description |
|-------------|-------------|
| `context: fork` | Execution dans un contexte isole (pas de pollution). Seuil recommande : **>60 lignes**. |
| `disable-model-invocation: true` | Empêche l'invocation automatique par Claude |
| `claudeMdExcludes` (setting) | Exclure des CLAUDE.md spécifiques dans les monorepos |

**Auto-compaction et skills :** Après compaction, les skills se rechargent (5K tokens/skill, 25K total max).

---

## Outils tiers de l'écosystème (tokens & contexte)

En complément de RTK et des hooks natifs, l'écosystème Claude Code fournit des outils couvrant des angles non traités nativement. Aucun n'est embarqué dans Bear Craft : ils sont documentés et recommandés.

| Outil | Licence | Angle | Reco |
|-------|---------|-------|------|
| **caveman** | Apache-2.0 | Compression des réponses (output) ~65 % | ✅ Intégrer |
| **code-review-graph** | MIT | Graphe AST, lecture du blast radius (~63× médiane, 6,65× vs grep) | ✅ Intégrer |
| **token-savior** | MIT | Index symbolique + compaction Bash (−80 % non vérifiable, −45 % de coût remesuré) | 🔶 Référencer (gain non reproductible) |
| **claude-token-efficient** | MIT | Règles CLAUDE.md anti-verbosité (~63 % output) | ✅ Intégrer |
| **context-mode** | ELv2 | Sandbox des outputs, continuité post-compaction | 🔶 Référencer (licence) |
| **claude-context** | MIT | Recherche sémantique (vector DB requise) | 🔶 Référencer (infra) |

> Catalogue complet, licences et recettes d'activation : `@docs/ECOSYSTEM.md`. Auditer et pinner tout outil tiers avant installation (règle 11).

---

## Ressources

- **Anthropic Best Practices:** [code.claude.com](https://code.claude.com/docs/en/overview)
- **Boris Cherny Workflow:** Parallel worktrees + vérification loops
- **Claude Code Context Management:** Context compaction, `/clear`, sub-agents
- **`/init`:** Genere automatiquement un CLAUDE.md a partir de l'analyse du projet
- **CLAUDE.md Authoring:** [Builder.io Guide](https://www.builder.io/blog/claude-md-guide), [HumanLayer Blog](https://www.humanlayer.dev/blog/writing-a-good-claude-md)
- **Cost Optimization:** [Anthropic Costs Docs](https://code.claude.com/docs/en/costs)

---

**Date de dernière mise a jour:** 2026-06
**Version:** 1.3.0
**Auteur:** The Bearded Bear
