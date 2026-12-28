# Gestion du Contexte

## Vue d'ensemble

La fenêtre de contexte est **LA ressource critique** dans Claude Code. Chaque token compte. Une gestion efficace du contexte est la difference entre un assistant productif et un assistant qui perd le fil.

> **Source:** Recommandation #1 Anthropic — "The context window is the single most important resource to manage."

**Principes:**
- Le contexte est une ressource finie et précieuse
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
15. [Nouvelles commandes de contexte](#nouvelles-commandes-de-contexte)
16. [Agent frontmatter](#agent-frontmatter)
17. [Managed settings](#managed-settings)
18. [Monitor et événements en arriere-plan](#monitor-et-evenements-en-arriere-plan)

---

## Règles de taille CLAUDE.md

### Limite recommandée

> **CLAUDE.md principal: moins de 200 lignes (cible Anthropic).**
> Chaque instruction supplémentaire dilue l'attention sur les instructions existantes.

### Stratégie de modularité

```
.claude/
  CLAUDE.md              <- Resume (moins de 200 lignes)
  rules/                 <- Règles détaillées (chargées au lancement ; à la demande si frontmatter `paths:`)
    01-workflow-analysis.md
    04-solid-principles.md
    05-kiss-dry-yagni.md
    ...
  references/            <- Documentation technique
  skills/                <- Competences a la demande
```

> **Note :** les fichiers `.claude/rules/*.md` sans frontmatter `paths:` sont chargés au lancement avec la même priorité que `.claude/CLAUDE.md`. Seules les règles avec des globs `paths:` sont chargées à la demande, quand Claude travaille sur des fichiers correspondants.

### Bonnes pratiques

| Pratique | Description |
|----------|-------------|
| **CLAUDE.md court** | Vue d'ensemble, liens vers les règles |
| **Rules modulaires** | Un fichier par sujet dans `.claude/rules/` |
| **Références séparées** | Documentation technique dans `.claude/references/` |
| **Skills a la demande** | Competences chargées uniquement quand nécessaires |

### Ce qui va dans CLAUDE.md vs Rules

| Contenu | Emplacement |
|---------|-------------|
| Technologies supportées | CLAUDE.md |
| Commandes disponibles | CLAUDE.md |
| Agents disponibles | CLAUDE.md |
| Compatibilité Claude Code | CLAUDE.md |
| Principes SOLID détaillés | `${CLAUDE_PLUGIN_ROOT}/rules/04-solid-principles.md` |
| Règles de sécurité | `${CLAUDE_PLUGIN_ROOT}/rules/11-security.md` |
| Workflow d'analyse | `${CLAUDE_PLUGIN_ROOT}/rules/01-workflow-analysis.md` |

---

## Nettoyage du contexte

### Quand utiliser `/clear`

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

### Signes de pollution du contexte

- Claude repete des informations déjà données
- Les réponses deviennent moins precises
- Claude confond des elements de tâches différentes
- Les erreurs augmentent malgré des instructions claires

### Pattern: Investigation puis implémentation

```
Session 1: Investigation
  -> Lire le code, comprendre l'architecture
  -> Documenter les findings
  -> /clear

Session 2: Implémentation
  -> Charger uniquement les fichiers nécessaires
  -> Implementer avec un contexte propre
```

---

## Sous-agents pour les investigations

### Principe

> **Déléguer les recherches aux sous-agents pour garder le contexte principal propre.**

Les sous-agents (Task tool) ont leur propre fenêtre de contexte. Utiliser un sous-agent pour explorer le codebase evite de polluer le contexte principal avec des centaines de lignes de code non pertinentes.

### Quand utiliser un sous-agent

| Situation | Action |
|-----------|--------|
| Chercher un fichier/pattern spécifique | Glob/Grep directement |
| Explorer une architecture inconnue | Sous-agent Explore |
| Investigation multi-fichiers (> 3) | Sous-agent Explore |
| Planifier une implémentation | Sous-agent Plan |
| Tâche indépendante en parallèle | Sous-agent general-purpose |

### Exemple

```
# Au lieu de lire 20 fichiers dans le contexte principal:

Task(Explore): "Comment fonctionne l'authentification dans ce projet?
  Liste les fichiers, les patterns, les dépendances."

# Le sous-agent explore et retourne un resume
# Le contexte principal reste propre
```

### Agent frontmatter (v2.1.78+)

Les agents personnalises supportent des champs frontmatter pour contrôler leur comportement:

```yaml
---
effort: low          # Niveau d'effort (low/medium/high)
maxTurns: 10         # Nombre maximum de tours
disallowedTools:     # Outils interdits
  - Edit
  - Write
---
```

Ces champs permettent d'optimiser les coûts et le scope des sous-agents.

---

## Context compaction

### Fonctionnement

Claude Code compacte automatiquement le contexte quand il approche les limites de la fenêtre. Les messages anciens sont resumes pour libérer de l'espace.

> **Historique append-only (Opus et Sonnet 5.5 et 5.6, Haiku 5.5, Fable/Mythos 5.1 et 5.2) :** modifier un message antérieur, reconstruire `system` ou `tools`, ou résumer d'anciens tours sur place invalide les blocs de thinking suivants ; Opus 5.6, Sonnet 5.6, Mythos 5.1 et Fable/Mythos 5.2 répondent alors toujours par une erreur 400. Ajouter en fin d'historique plutôt que réécrire. Source : [prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices).

### Compaction proactive

A partir de 70% de contexte utilise, lancer `/compact` proactivement pour éviter une compaction automatique non maîtrisée.

La commande `/memory` (v2.1.59+) permet de sauvegarder des apprentissages persistants de session qui survivent aux compactions et aux nouvelles sessions.

### Hook PreCompact

Utiliser le hook `PreCompact` pour sauvegarder le contexte critique avant une compaction:

```json
{
  "hooks": {
    "PreCompact": [
      {
        "matcher": "auto",
        "hooks": [{
          "type": "command",
          "command": "cat .claude/context-essentials.md"
        }]
      }
    ]
  }
}
```

### Hook PostCompact

Le hook `PostCompact` (v2.1.76+) s'exécute après la compaction, mais sa sortie n'atteint jamais le modèle. Le réserver aux effets de bord comme un journal ; pour réinjecter du contexte, voir la section suivante :

```json
{
  "hooks": {
    "PostCompact": [
      {
        "matcher": "auto",
        "hooks": [{
          "type": "command",
          "command": "date >> .claude/compactions.log"
        }]
      }
    ]
  }
}
```

A partir de v2.1.105, le hook `PreCompact` peut **bloquer** la compaction via le code de sortie 2, permettant de contrôler quand la compaction se produit.

### Hooks de re-injection

Utiliser le hook `SessionStart` avec le matcher `compact` pour re-injecter le contexte critique après une compaction:

```json
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "compact",
        "hooks": [{
          "type": "command",
          "command": "cat .claude/context-essentials.md"
        }]
      }
    ]
  }
}
```

### Préparer le contexte essentiel

Créer un fichier `.claude/context-essentials.md` avec:
- Les decisions architecturales clés
- Les conventions du projet
- Les tâches en cours
- Les contraintes critiques

---

## Boucles de vérification

### Principe

> **Toujours fournir des moyens de vérification: tests, screenshots, outputs attendus.**
> Source: "2-3x improvement in final result quality" (Anthropic)

### Pattern: Specification-Implementation-Verification

```
1. SPECIFICATION
   -> Définir le comportement attendu
   -> Fournir des exemples d'input/output
   -> Écrire les tests d'abord (TDD)

2. IMPLÉMENTATION
   -> Coder la solution

3. VÉRIFICATION
   -> Executer les tests
   -> Comparer avec les outputs attendus
   -> Corriger si nécessaire
   -> Répéter jusqu'a satisfaction
```

### Exemples de boucles efficaces

```
Boucle TDD:
  test (RED) -> code (GREEN) -> refactor -> test (GREEN)

Boucle UI:
  screenshot avant -> modification -> screenshot après -> comparer

Boucle API:
  spec OpenAPI -> implémentation -> test curl -> comparer réponse

Boucle CI:
  modifier code -> lancer tests -> corriger échecs -> relancer
```

### Anti-patterns

```
NE PAS faire:
- Implementer sans tests
- Supposer que ca fonctionne sans vérifier
- Ignorer les erreurs de tests
- Passer a la tâche suivante sans vérification
```

---

## Plan Mode

### Quand investir dans la planification

| Situation | Action |
|-----------|--------|
| Bug simple, 1 fichier | Corriger directement |
| Feature simple, < 3 fichiers | Implementer directement |
| Feature complexe, > 3 fichiers | Plan Mode |
| Refactoring architectural | Plan Mode |
| Choix technologique | Plan Mode |
| Impact incertain | Plan Mode |

### Avantages du Plan Mode

- Explorer le codebase avant d'agir
- Identifier les fichiers impactes
- Proposer une approche avant d'implementer
- Éviter le travail a refaire

---

## Suivi des tokens

### Status Line

La status line Claude Code affiche le pourcentage de contexte utilise. Surveiller cet indicateur pour anticiper les compactions. Depuis Claude Code 2.1.336, il se calcule sur la fenêtre d'auto-compaction (comme `/context`) : 100% correspond au déclenchement de la compaction, pas à la fenêtre complète du modèle.

### Seuils d'action

| Contexte utilise | Action |
|------------------|--------|
| < 30% | Normal, continuer |
| 30-60% | Surveiller, éviter les lectures inutiles |
| 60-80% | Déléguer aux sous-agents, envisager /clear |
| > 80% | Compaction imminente, sauvegarder le contexte critique |

### Commande /context (v2.1.74+)

La commande `/context` fournit des suggestions actionnables pour optimiser l'utilisation du contexte. Utiliser régulièrement pour identifier les sources de gaspillage.

### Commande /effort (v2.1.72+)

Ajuster le niveau d'effort du modèle selon la complexité de la tâche:

| Commande | Effet | Usage |
|----------|-------|-------|
| `/effort low` | Raisonnement minimal, réponses rapides | Tâches simples, lookups, classification |
| `/effort medium` | Profondeur standard | Implémentation standard |
| `/effort high` | Raisonnement approfondi | Raisonnement complexe, architecture |
| `/effort xhigh` | Raisonnement très approfondi (le niveau le plus profond est `max`) | Décisions critiques, migrations complexes, ADR |
| `/effort ultracode` | Toggle séparé (v2.1.284+), Dynamic Workflows | Débit de code maximal — pipelines automatisés, génération massive |

> **L'effort ne change pas de modèle :** il règle la profondeur de raisonnement du modèle courant ; le modèle se choisit avec `/model`. Couples conseillés : `low` sur Haiku 5.5, `medium` sur Sonnet 5.6, `high`/`xhigh` sur Opus 5.6.

> **Effort par défaut dans Claude Code :** medium sur Fable 5.2, Opus 5.6, Sonnet 5.6 et Haiku 5.5, ainsi que sur la version 5.5 d'Opus et de Sonnet ; les modèles plus anciens ont d'autres défauts (voir la documentation « model config »). L'API a ses propres défauts.
> **Fable 5.2** (`claude-fable-5-2`, 8 $/40 $ par Mtok) est le modèle Fable actuel, adapté aux agents créatifs/narratifs ; Fable 5.1 et Fable 5 restent disponibles (legacy). Sur Fable 5.2 (comme sur Mythos 5.2), la réflexion est toujours active (mode adaptive seul) et, à `high` et au-delà, précède presque chaque réponse : pour la réduire, baisser l'effort — une consigne « réponds directement » ne suffit pas à `medium` et au-delà. **Mythos** est en disponibilité limitée (Cyber Vérification Program uniquement). La lecture de cache coûte 5 % du prix d'entrée sur Opus/Sonnet 5.5 et 2,5 % sur Fable/Mythos 5.1 et 5.2 ; 10 % sur les autres modèles, dont Fable 5 et Mythos 5 ([pricing](https://platform.claude.com/docs/en/about-claude/pricing)).

> **Thinking par défaut et migration API :** sur Opus 5.6, Sonnet 5.6, Sonnet 5.5 et Haiku 5.5 (comme les modèles *legacy* Opus 5 et Sonnet 5), le thinking est actif quand `thinking` est omis : sélectionner les blocs par `type` et non par position, et garder de la marge dans `max_tokens`. Il ne se désactive (`disabled`) que sur Haiku 5.5 et Opus 5, à effort `high` ou moins ; sur Opus et Sonnet 5.5 et 5.6, `disabled` renvoie une erreur 400, et seul Sonnet 5.5 accepte `between_tools`, le réglage minimal. `budget_tokens` renvoie une erreur 400 depuis Claude 4.7 (régler l'`effort` à la place), et le préremplissage du dernier tour assistant n'est plus supporté depuis Claude 4.6. Source : [prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices).

### Alerte d'inactivité (v2.1.84+)

Après 75+ minutes d'inactivité, Claude suggere automatiquement `/clear` pour éviter un contexte perime.

### Stratégie multi-session

Pour les tâches complexes, diviser le travail en sessions courtes et focalisées. Chaque session utilise un contexte frais, réduisant la consommation de tokens d'environ 55%:

```
Session 1: Investigation (lire, analyser, documenter)
  -> /memory pour sauvegarder les conclusions
  -> /clear

Session 2: Implémentation (coder, tester)
  -> Le /memory precedent est automatiquement charge
  -> Contexte frais, pas de pollution
```

### Tâches planifiées /loop (v2.1.71+)

La commande `/loop` permet de planifier des tâches récurrentes:

```bash
/loop 5m /bear-gate:check commit    # Vérifier toutes les 5 minutes
/loop "Surveiller les tests CI"       # Auto-cadence par le modèle
```

Alias: `/proactive` (v2.1.105+).

---

## Worktrees parallèles

### Principe

> **"Single biggest productivity unlock"** — Boris Cherny (Anthropic)

Utiliser `git worktree` pour travailler sur plusieurs branches simultanément avec des sessions Claude indépendantes.

### Setup

Depuis v2.1.53+, Claude Code supporte le flag natif `--worktree` (`-w`) pour créer et travailler dans des worktrees isoles:

```bash
# Flag natif (v2.1.53+) — cree un worktree isole automatiquement
claude --worktree "Implementer l'authentification JWT"
claude -w "Revoir le code d'authentification"

# Méthode manuelle (toutes versions)
git worktree add ../feature-auth feature/auth
cd ../feature-auth && claude

git worktree add ../review-auth feature/auth
cd ../review-auth && claude
```

### Pattern Writer/Reviewer

```
Terminal 1 (Writer):
  cd ../feature-auth
  claude "Implementer l'authentification JWT"

Terminal 2 (Reviewer):
  cd ../review-auth
  claude "Revoir le code d'authentification"
  # Contexte frais, pas de biais d'auteur
```

### Nettoyage

```bash
git worktree remove ../feature-auth
git worktree remove ../review-auth
```

### Recommandations

- 3-5 worktrees maximum
- Un worktree = une tâche
- Supprimer les worktrees termines
- Ne pas partager de sessions entre worktrees

---

## Checklist

### Avant chaque session

- [ ] CLAUDE.md < 200 lignes
- [ ] Règles modulaires dans `.claude/rules/`
- [ ] Contexte propre (pas de résidus de tâches précédentes)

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

### Principe

> **Indiquer a Claude ce qu'il doit preserver lors d'une compaction.**

Ajouter des instructions de compaction dans CLAUDE.md pour guider le resume lors de la compaction automatique:

```markdown
# Dans CLAUDE.md:
Lors de la compaction, toujours preserver:
- La liste des fichiers modifies
- Les commandes de test
- Les decisions d'architecture
```

### Variables d'environnement utiles

| Variable | Description |
|----------|-------------|
| `CLAUDE_CODE_SUBAGENT_MODEL` | Modèle **par défaut** des sous-agents non typés (ex : `sonnet`). **Depuis Claude Code 2.1.251**, le frontmatter `model:` d'un agent prévaut : les 11 reviewers `model: haiku` restent sur Haiku. **Avant 2.1.251, c'était l'inverse** — cette variable écrasait le frontmatter. |
| `CLAUDE_CODE_FORK_SUBAGENT` | `1` pour isoler le contexte des sous-agents (forked subagents, v2.1.117+) ; actif par défaut en `-p`, SDK, desktop et VS Code depuis 2.1.302, `0` pour le désactiver |
| `CLAUDE_CODE_SUBAGENT_EFFORT` | Niveau d'effort auquel tournent les sous-agents (v2.1.316+) |
| `CLAUDE_CODE_DISABLE_NESTED_SESSION_ID` | `1` sur un runner self-hosted : `claude -p` lancé dans une session réutilise l'ID et le transcript de cette session (comportement d'avant v2.1.317) |
| `CLAUDE_CODE_DISABLE_FEATURE_FLAGS` | `1` coupe la récupération des feature flags sans désactiver la télémétrie ; chaque flag prend sa valeur par défaut (v2.1.319+) |
| `CLAUDE_CODE_DISABLE_MCP_TASK_BACKGROUND` | `1` fait attendre une tâche MCP dans son appel d'outil au lieu de la passer en arrière-plan (v2.1.319+) |
| `permissions.denyInsteadOfPrompting` (setting) | `true` : un appel qui attendrait un prompt de permission est refusé et le tour continue — terminal, sous-agents, teammates ; honoré uniquement depuis `~/.claude/settings.json` ou `--settings`, pas depuis un fichier projet (v2.1.319+) |
| `ENABLE_PROMPT_CACHING_1H` / `FORCE_PROMPT_CACHING_5M` | Étendre/forcer le prompt caching (−40 % sur les sessions répétitives) |
| `CLAUDE_CODE_DISABLE_AUTO_MEMORY` | Mettre à `1` pour désactiver la mémoire automatique |

> **Précédence modèle — valable depuis Claude Code 2.1.251 :** `model:` passé à l'invocation > `model:` du frontmatter de l'agent (où `inherit` reprend le modèle de la conversation) > `CLAUDE_CODE_SUBAGENT_MODEL` > modèle de la session.
>
> **⚠️ Avant 2.1.251, l'ordre était inversé :** `CLAUDE_CODE_SUBAGENT_MODEL` arrivait en tête et écrasait à la fois le paramètre d'invocation et le frontmatter, y compris `model: inherit`. Sur ces versions, `SUBAGENT_MODEL=sonnet` faisait bel et bien tourner sur Sonnet les reviewers `model: haiku` — l'inverse de l'intention. Vérifier `claude --version` avant de se fier à cette table. Source : [doc sub-agents](https://code.claude.com/docs/en/sub-agents).

---

## CLAUDE.local.md pour preferences personnelles

### Principe

Créer un fichier `CLAUDE.local.md` a la racine du projet (gitignore) pour les preferences personnelles qui ne doivent pas être partagées avec l'équipe.

```
projet/
  .claude/CLAUDE.md      <- Partage (git)
  CLAUDE.local.md        <- Personnel (gitignore)
```

### Contenu typique

- Preferences de style personnel
- Chemins locaux spécifiques
- Outils personnels préfères

### Configuration

Ajouter dans `.gitignore`:
```
CLAUDE.local.md
```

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

### Préférer les pointeurs aux copies

Ne pas copier du code dans CLAUDE.md — il devient obsolète. Attention : les imports `@chemin` sont chargés au lancement avec le fichier importeur : ils évitent la duplication mais ne **réduisent pas** le coût en contexte. Pour un chargement à la demande, citer le chemin sans `@`, ou utiliser une règle avec frontmatter `paths:` / un skill :

```markdown
# Dans CLAUDE.md :
Voir @.claude/references/symfony/CLAUDE.md pour les conventions Symfony.   # toujours nécessaire : import @
Documentation API ponctuelle : docs/API.md                                  # à la demande : chemin simple, sans @
```

### Emphase pour les règles critiques

Utiliser `IMPORTANT`, `VOUS DEVEZ`, `JAMAIS` avec parcimonie, réservés aux quelques contraintes réellement non négociables — si tout est mis en emphase, rien ne ressort (recommandation Anthropic) :

```markdown
IMPORTANT: Ne jamais modifier les migrations existantes.
VOUS DEVEZ executer les tests avant chaque commit.
JAMAIS de secrets dans le code source.
```

### Hiérarchie des fichiers CLAUDE.md

| Fichier | Portée | Usage |
|---------|--------|-------|
| `~/.claude/CLAUDE.md` | Global (tous les projets) | Preferences personnelles universelles |
| `.claude/CLAUDE.md` ou `./CLAUDE.md` | Projet (git) | Conventions d'équipe |
| `CLAUDE.local.md` | Projet (gitignore) | Preferences personnelles projet |

### Maintenance régulière

- Revoir CLAUDE.md chaque trimestre
- Pour chaque ligne, se demander: "Si je supprime cette ligne, Claude fera-t-il des erreurs?"
- Si non, supprimer la ligne
- Traiter CLAUDE.md comme du code de production

---

## Optimisation de performance

### CLI natifs plutôt que MCPs

Préférer les outils CLI natifs (Glob, Grep, Read, Edit) aux equivalents MCP. Les serveurs MCP ajoutent des definitions d'outils persistantes a chaque tour, consommant du contexte en permanence.

| Approche | Coût contexte |
|----------|--------------|
| Outil natif (Glob, Grep) | 0 tokens supplémentaires |
| Serveur MCP | ~500-2000 tokens/outil/tour |
| CLI externe (gh, aws) | Ponctuel, via Bash |

### MCP Tool Search (v2.1.80+)

Le `ToolSearch` permet le chargement paresseux (lazy loading) des outils MCP, réduisant la consommation de contexte de **95%**:

| Approche | Coût contexte |
|----------|--------------|
| MCP classique (tous les outils charges) | ~500-2000 tokens/outil/tour |
| MCP avec Tool Search (lazy loading) | ~50 tokens au total |

Utiliser `ToolSearch` avec `query: "select:tool_name"` pour charger un outil a la demande.

### Flag --bare (v2.1.81+)

Pour les appels scriptes avec `-p`, utiliser `--bare` pour ignorer les hooks, LSP et la synchronisation des plugins:

```bash
claude --bare -p "Analyser ce fichier" < input.txt
```

Reduction significative du temps de démarrage pour l'automatisation.

### Monitor tool (v2.1.98+)

L'outil `Monitor` permet de streamer les événements d'un processus en arriere-plan. Chaque ligne stdout est une notification. Utiliser au lieu de `sleep` + poll pour attendre la fin d'un processus.

### Changement de modèle en session

Utiliser `/model` pour changer de modèle selon la complexité de la tâche:

| Commande | Modèle | Usage |
|----------|--------|-------|
| `/model haiku` | Haiku 5.5 | Tâches simples, classification |
| `/model sonnet` | Sonnet 5.6 | Tâches standard, implémentation |
| `/model opus` | Opus 5.6 | Raisonnement complexe, architecture |
| `/model opusplan` | Opus 5.6 (plan) / Sonnet 5.6 (exécution) | **Tiering dynamique** : Opus pour le Plan Mode, Sonnet pour l'exécution — optimise le ratio coût/qualité sur les tâches longues |

### Filtrage de sortie via hooks PostToolUse

Utiliser des hooks PostToolUse pour filtrer les sorties verbeuses avant que Claude ne les traite:

```json
{
  "hooks": {
    "PostToolUse": [{
      "matcher": "Bash",
      "hooks": [{
        "type": "command",
        "command": "jq -r '.tool_response.stdout // empty' | grep -A 5 -E '(FAIL|ERROR|WARN)' || echo 'All clear'"
      }]
    }]
  }
}
```

> Le payload du hook arrive en JSON sur stdin (`$TOOL_OUTPUT` / `$TOOL_INPUT` ne sont pas des variables d'environnement) ; le lire avec `jq`.

Reduction potentielle: 90%+ pour les logs verbeux.

### Plugins Code Intelligence

Pour les langages types, un seul appel `go-to-definition` remplace plusieurs grep + lectures de fichiers:

- PHP: `php-lsp` (Intelephense)
- TypeScript: `typescript-lsp` (vtsls)
- Python: `pyright-lsp`
- Dart: `dart-analyzer`
- C#: `csharp-lsp`

---

## Patterns de communication

### Pattern Interview

Pour les features complexes, demander a Claude de vous interviewer avant de coder:

```
"Je veux implementer [description]. Interviewe-moi en detail.
Pose des questions sur l'implémentation technique, les edge cases,
les contraintes et les compromis. Continue jusqu'a avoir une vision
complete, puis écris la specification dans SPEC.md."
```

Résultat: specification complete avant implémentation, contexte propre.

### Structure CIF (Context, Intent, Format)

Structurer les prompts pour maximiser la precision:

| Element | Description | Exemple |
|---------|-------------|---------|
| **Context** | Situation actuelle | "Dans le module auth, le token JWT expire après 15min" |
| **Intent** | Objectif precis | "Ajouter le refresh token avec rotation" |
| **Format** | Format de sortie attendu | "Générer le service + les tests unitaires" |

### Pattern Writer/Reviewer

Utiliser deux sessions pour une meilleure qualité (voir aussi [Worktrees parallèles](#worktrees-parallèles)):

- **Session A (Writer):** Implemente la feature
- **Session B (Reviewer):** Relit avec un contexte frais (pas de biais d'auteur)
- **Session A:** Integre les retours

---

## Managed settings (v2.1.83+)

### Répertoire managed-settings.d/

Le répertoire `managed-settings.d/` permet une configuration modulaire par fusion alphabétique:

```
.claude/
  managed-settings.d/
    00-base.json          <- Configuration de base
    10-security.json      <- Règles de sécurité
    20-team.json          <- Preferences d'équipe
```

Les fichiers sont fusionnes par ordre alphabétique, permettant aux équipes de superposer des configurations sans conflits.

---

## Nouvelles commandes (v2.1.105+)

| Commande | Description | Usage |
|----------|-------------|-------|
| `/btw` | Questions rapides sans changement de contexte | Lookups, syntaxe, clarifications |
| `/hooks` | Gestion interactive des hooks | Activer/désactiver, tester, déboguer |
| `/reload-plugins` | Rechargement manuel des plugins | Après mise à jour de plugins |
| `/reload-skills` (v2.1.157+) | Re-scan des skills sans redémarrage (distinct de `/reload-plugins`) | Après ajout/modification d'un skill |
| `/proactive` | Alias pour `/loop` | Monitoring proactif récurrent |

> **⚠️ Trigger Dynamic Workflows renommé (v2.1.160) :** le mot-clé déclencheur est passé de `workflow` à **`ultracode`**. Demander un workflow « avec ses propres mots » fonctionne toujours. Le palier `/effort ultracode` (ci-dessus) reste valide.

> **Hook `MessageDisplay` (v2.1.157+) :** nouvel événement permettant de transformer/masquer le texte assistant à l'affichage — utile pour un filtrage RTK-style côté sortie. `SessionStart` peut retourner `reloadSkills: true` pour rendre disponibles les skills qu'il installe dans la même session.

---

## Variables d'environnement supplémentaires (v2.1.105+)

| Variable | Description |
|----------|-------------|
| `CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD=1` | Charger CLAUDE.md depuis `--add-dir` |
| `MAX_THINKING_TOKENS=8000` | Budget fixe de réflexion ; la valeur est ignorée sur les modèles à raisonnement adaptatif |
| `SLASH_COMMAND_TOOL_CHAR_BUDGET` | Budget caractères slash commands |
| `CLAUDE_CODE_USE_POWERSHELL_TOOL=1` | PowerShell au lieu de Bash (Windows, v2.1.84+) |
| `OTEL_LOG_USER_PROMPTS` | Log prompts dans traces (beta) |
| `OTEL_LOG_TOOL_DETAILS` | Log détails outils (beta) |
| `OTEL_LOG_TOOL_CONTENT` | Log contenu outils (beta, verbose) |

### `fallbackModel` — repli automatique (settings.json, v2.1.166+)

Réglage **fiabilité + coût** : jusqu'à 3 modèles de repli essayés dans l'ordre quand le primaire est surchargé/indisponible (flag équivalent `--fallback-model`, s'applique aussi aux sessions interactives).

```json
{ "fallbackModel": ["sonnet", "haiku"] }
```

Pour les 5 agents `opus` (security-auditor, database-architect, migration-specialist, ralph-conductor, tdd-coach), ce repli `opus → sonnet → haiku` évite les interruptions en pic de charge Opus sans dégrader le travail courant. Exemple prêt à l'emploi dans `.claude/settings.local.json.example`.

---

## Skills avances (v2.1.105+)

| Frontmatter | Description |
|-------------|-------------|
| `context: fork` | Execution dans un contexte isole (pas de pollution) |
| `disable-model-invocation: true` | Empêche l'invocation automatique par Claude |
| `claudeMdExcludes` (setting) | Exclure des CLAUDE.md spécifiques dans les monorepos |

**Auto-compaction et skills :** Après compaction, les skills se rechargent (5K tokens/skill, 25K total max).

---

## Optimisation des tokens — Configuration rapide

> **Commande :** `/bear-common:setup-rtk` pour configurer automatiquement toutes les optimisations.

**RTK (Rust Token Killer) :** proxy CLI qui réduit la consommation de tokens de 60 à 90 % sur les commandes de développement. Installation : `rtk init -g`.

**Modèle des sous-agents :** `export CLAUDE_CODE_SUBAGENT_MODEL="sonnet"` — 40 à 60 % de réduction des coûts.

**Hooks d'optimisation :**

| Hook | Fichier | Impact |
|------|---------|--------|
| **PostToolUse** (Bash) | `~/.claude/hooks/post-tool-filter.sh` | Incite Claude à résumer les sorties de plus de 10 Ko |
| **PostToolUse** (Read) | intégré à settings.json | Alerte quand un fichier lu dépasse 50 Ko — incite à n'extraire que la section utile |
| **PreCompact** | `~/.claude/hooks/pre-compact.sh` | Préserve le contexte critique avant la compaction |
| **SessionStart** (compact) | Template `context-reinject.json` | Réinjecte `context-essentials.md` après la compaction |

Templates disponibles dans `.claude/templates/hooks/` : `output-filter.json`, `pre-compact.json`, `context-reinject.json`.

| Optimisation | Économie |
|---|---|
| RTK + ultra-compact | 60 à 90 % sur les sorties CLI |
| SUBAGENT_MODEL=sonnet | 40 à 60 % du coût des sous-agents |
| ENABLE_PROMPT_CACHING_1H | -40 % sur les sessions répétitives (actif par défaut dans settings.json) |
| fallbackModel | Fiabilité d'Opus — pas d'interruption de session (actif par défaut dans settings.json) |
| Hook PostToolUse (Bash+Read) | Réduit la pollution du contexte (5K à 50K tokens par session sur les gros fichiers) |
| Hook PreCompact | Évite la perte de contexte |
| Skills `context: fork` (plus de 60 lignes) | 2K à 15K tokens par longue session enchaînant plusieurs skills |
| **Total combiné** | **60 à 75 % de réduction globale** |

> Exemples détaillés et templates : voir `${CLAUDE_PLUGIN_ROOT}/references/base/context-management.md`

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

**Date de dernière mise a jour:** 2026-04
**Version:** 1.2.0
**Auteur:** The Bearded Bear
