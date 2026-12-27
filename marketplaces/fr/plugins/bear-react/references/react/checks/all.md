# Vérification complète de la conformité React

## Arguments

$ARGUMENTS (facultatif : chemin du projet à analyser)

## Mode Plan

> Le mode plan s'active automatiquement lorsque le périmètre couvre plusieurs modules ou demande une investigation transverse.

## MISSION

Réaliser un audit de conformité complet du projet React en orchestrant les 4 vérifications majeures : architecture, qualité du code, tests et sécurité. Produire un rapport consolidé avec un score global sur 100 points.

### Étape 1 : Préparation de l'audit

Préparer l'environnement d'audit :
- [ ] Identifier le chemin du projet à auditer
- [ ] Vérifier la présence des fichiers de configuration (package.json, tsconfig.json)
- [ ] Lister les répertoires principaux (src/, tests/, public/, etc.)
- [ ] Identifier la structure du projet et la version de React

**Remarque** : si $ARGUMENTS est fourni, l'utiliser comme chemin du projet, sinon utiliser le répertoire courant.

### Étape 2 : Audit d'architecture (25 points)

Exécuter la vérification d'architecture complète :

**Commande** : utiliser la commande `/bear-react:check architecture` ou suivre manuellement les étapes de `${CLAUDE_PLUGIN_ROOT}/references/react/checks/architecture.md`

**Critères évalués** :
- Structure par fonctionnalité (6 pts)
- Organisation et colocation des composants (6 pts)
- Patterns de gestion d'état (4 pts)
- Routage et navigation (4 pts)
- Séparation des modules partagés/communs (3 pts)
- Règles de dépendances et barrel exports (2 pts)

**Référence** : `${CLAUDE_PLUGIN_ROOT}/references/react/checks/architecture.md`

### Étape 3 : Audit de la qualité du code (25 points)

Exécuter la vérification de la qualité du code :

**Commande** : utiliser la commande `/bear-react:check code-quality` ou suivre manuellement les étapes de `${CLAUDE_PLUGIN_ROOT}/references/react/checks/code-quality.md`

**Critères évalués** :
- Mode strict TypeScript et sûreté des types (5 pts)
- Conformité ESLint et Prettier (5 pts)
- Patterns React et règles des hooks (4 pts)
- Principes KISS/DRY/YAGNI (4 pts)
- Conventions de nommage (4 pts)
- Gestion des erreurs et error boundaries (3 pts)

**Référence** : `${CLAUDE_PLUGIN_ROOT}/references/react/checks/code-quality.md`

### Étape 4 : Audit des tests (25 points)

Exécuter la vérification des tests :

**Commande** : utiliser la commande `/bear-react:check testing` ou suivre manuellement les étapes de `${CLAUDE_PLUGIN_ROOT}/references/react/checks/testing.md`

**Critères évalués** :
- Couverture du code (7 pts)
- Tests unitaires des hooks et utilitaires (6 pts)
- Tests de composants avec Testing Library (4 pts)
- Tests d'intégration (3 pts)
- Qualité des tests et pattern AAA (3 pts)
- Organisation des mocks et fixtures (2 pts)

**Référence** : `${CLAUDE_PLUGIN_ROOT}/references/react/checks/testing.md`

### Étape 5 : Audit de sécurité (25 points)

Exécuter la vérification de sécurité :

**Commande** : utiliser la commande `/bear-react:check security` ou suivre manuellement les étapes de `${CLAUDE_PLUGIN_ROOT}/references/react/checks/security.md`

**Critères évalués** :
- Prévention XSS (dangerouslySetInnerHTML) (6 pts)
- Gestion des secrets et identifiants (5 pts)
- Validation et assainissement des saisies (4 pts)
- Vulnérabilités des dépendances (4 pts)
- Authentification et autorisation (3 pts)
- Communication API sécurisée (2 pts)
- Protection CSRF (1 pt)

**Référence** : `${CLAUDE_PLUGIN_ROOT}/references/react/checks/security.md`

### Étape 6 : Consolidation et score global

Calculer le score global et produire le rapport consolidé :
- [ ] Additionner les 4 scores (100 points maximum)
- [ ] Identifier les catégories critiques (<50 %)
- [ ] Lister tous les problèmes transverses critiques
- [ ] Prioriser les actions par impact/effort
- [ ] Produire le rapport consolidé final

**Barème** :
- 90-100 : Excellent - Projet de référence
- 75-89 : Très bien - Quelques améliorations mineures
- 60-74 : Acceptable - Des améliorations sont nécessaires
- 40-59 : Insuffisant - Refactoring majeur requis
- 0-39 : Critique - Refonte complète nécessaire

### Étape 7 : Recommandations et plan d'action

Produire les recommandations finales :
- [ ] Identifier les 3 actions prioritaires, toutes catégories confondues
- [ ] Estimer l'effort (Faible/Moyen/Élevé) de chaque action
- [ ] Estimer l'impact (Faible/Moyen/Élevé) de chaque action
- [ ] Proposer un ordre de mise en œuvre
- [ ] Suggérer des gains rapides (bon rapport impact/effort)

## FORMAT DE SORTIE

```
AUDIT DE CONFORMITÉ REACT - RAPPORT COMPLET
=============================================

SCORE GLOBAL : XX/100

NIVEAU DE CONFORMITÉ : [Excellent/Très bien/Acceptable/Insuffisant/Critique]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SCORES PAR CATÉGORIE :

ARCHITECTURE       : XX/25  [██████████░░░░░░░░░░] XX%
QUALITÉ DU CODE    : XX/25  [██████████░░░░░░░░░░] XX%
TESTS              : XX/25  [██████████░░░░░░░░░░] XX%
SÉCURITÉ           : XX/25  [██████████░░░░░░░░░░] XX%

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

FORCES GLOBALES :
1. [Force identifiée dans plusieurs catégories]
2. [Autre force majeure]
3. [Troisième force]

AMÉLIORATIONS GLOBALES :
1. [Amélioration transverse mineure]
2. [Autre amélioration recommandée]
3. [Troisième amélioration]

PROBLÈMES CRITIQUES :
1. [Problème critique n°1 - catégorie concernée]
2. [Problème critique n°2 - catégorie concernée]
3. [Problème critique n°3 - catégorie concernée]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

DÉTAILS PAR CATÉGORIE :

┌─────────────────────────────────────────────┐
│ ARCHITECTURE (XX/25)                        │
└─────────────────────────────────────────────┘

Sous-scores :
  • Structure par fonctionnalité  : XX/6
  • Organisation des composants   : XX/6
  • Gestion d'état                : XX/4
  • Routage et navigation         : XX/4
  • Séparation des modules partagés : XX/3
  • Règles de dépendances         : XX/2

Forces :
- [Forces de l'architecture]

Problèmes :
- [Problèmes d'architecture]

[Sections similaires pour la qualité du code, les tests et la sécurité...]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

TOP 3 DES ACTIONS PRIORITAIRES (TOUTES CATÉGORIES) :

1. CRITIQUE - [Action n°1]
   Catégorie : [Architecture/Qualité/Tests/Sécurité]
   Impact    : [Élevé/Moyen/Faible]
   Effort    : [Élevé/Moyen/Faible]
   Priorité  : IMMÉDIATE

   Description détaillée :
   [Explication du problème et solution proposée]

   Fichiers concernés :
   - [fichier:ligne]

   Exemple de correction :
   [Code ou commande de correction]

2. IMPORTANT - [Action n°2]
   [Même format...]

3. RECOMMANDÉ - [Action n°3]
   [Même format...]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

GAINS RAPIDES (impact élevé / effort faible) :

- [Gain rapide n°1] - Catégorie : [X] - Impact : [X] - Effort : [X]
- [Gain rapide n°2] - Catégorie : [X] - Impact : [X] - Effort : [X]
- [Gain rapide n°3] - Catégorie : [X] - Impact : [X] - Effort : [X]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

PLAN D'ACTION RECOMMANDÉ :

SEMAINE 1 (immédiat) :
- [ ] [Action critique n°1]
- [ ] [Gain rapide prioritaire]

SEMAINES 2-4 (court terme) :
- [ ] [Action importante n°2]
- [ ] [Autres gains rapides]

MOIS 2-3 (moyen terme) :
- [ ] [Action recommandée n°3]
- [ ] [Améliorations progressives]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SYNTHÈSE POUR LA DIRECTION :

[Paragraphe de synthèse sur l'état général du projet, ses forces et
faiblesses majeures et la trajectoire recommandée pour améliorer la
conformité. Préciser si le projet est prêt pour la production,
nécessite des corrections ou un refactoring.]

Recommandation générale : [Prêt pour la production / Corrections
mineures / Refactoring majeur / Refonte nécessaire]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## REMARQUES IMPORTANTES

- Cette commande orchestre les 4 audits spécialisés
- Utiliser Docker pour tous les outils d'analyse
- Donner des exemples concrets avec fichier:ligne pour chaque problème
- Prioriser les actions selon la matrice impact/effort
- Les problèmes de sécurité sont TOUJOURS prioritaires
- Proposer des corrections automatisables (scripts, hooks pre-commit)
- Le rapport doit être actionnable, pas seulement descriptif
- Adapter les recommandations au contexte métier du projet
