# Audit complet de conformité Flutter

## Arguments

$ARGUMENTS (optionnel : chemin du projet à analyser)

## Mode plan

> Le mode plan est activé automatiquement lorsque le périmètre couvre plusieurs modules ou nécessite une investigation transversale.

## MISSION

Réaliser un audit complet de conformité du projet Flutter en orchestrant les 4 vérifications majeures : architecture, qualité du code, tests et sécurité. Produire un rapport consolidé avec un score global sur 100 points.

### Étape 1 : préparation de l'audit

Préparer l'environnement d'audit :
- [ ] Identifier le chemin du projet à auditer
- [ ] Vérifier la présence des fichiers de configuration (pubspec.yaml, analysis_options.yaml)
- [ ] Lister les répertoires principaux (lib/, test/, android/, ios/, etc.)
- [ ] Identifier la structure du projet et la version de Flutter

**Note** : si $ARGUMENTS est fourni, l'utiliser comme chemin du projet, sinon le répertoire courant.

### Étape 2 : audit d'architecture (25 points)

Exécuter la vérification complète de l'architecture :

**Commande** : utiliser la commande `/bear-flutter:check architecture` ou suivre manuellement les étapes de `${CLAUDE_PLUGIN_ROOT}/references/flutter/checks/architecture.md`

**Critères évalués** :
- Organisation des couches Clean Architecture (6 pts)
- Séparation Domain/Data/Presentation (6 pts)
- Injection de dépendances (get_it, injectable, riverpod) (4 pts)
- Structure modulaire par fonctionnalité (4 pts)
- Principes SOLID dans l'architecture (3 pts)
- Utilitaires Core/Shared (2 pts)

**Référence** : `${CLAUDE_PLUGIN_ROOT}/references/flutter/checks/architecture.md`

### Étape 3 : audit de la qualité du code (25 points)

Exécuter la vérification de la qualité du code :

**Commande** : utiliser la commande `/bear-flutter:check code-quality` ou suivre manuellement les étapes de `${CLAUDE_PLUGIN_ROOT}/references/flutter/checks/code-quality.md`

**Critères évalués** :
- Conventions Effective Dart (5 pts)
- Flutter analyze (zéro warning) (5 pts)
- Rigueur du linting et de analysis_options (4 pts)
- Principes KISS/DRY/YAGNI (4 pts)
- Documentation avec des commentaires /// (4 pts)
- Gestion des erreurs (3 pts)

**Référence** : `${CLAUDE_PLUGIN_ROOT}/references/flutter/checks/code-quality.md`

### Étape 4 : audit des tests (25 points)

Exécuter la vérification des tests :

**Commande** : utiliser la commande `/bear-flutter:check testing` ou suivre manuellement les étapes de `${CLAUDE_PLUGIN_ROOT}/references/flutter/checks/testing.md`

**Critères évalués** :
- Couverture de code (7 pts)
- Tests unitaires des couches domain et data (6 pts)
- Tests de widgets pour l'UI (4 pts)
- Tests d'intégration (3 pts)
- Qualité des tests et pattern AAA (3 pts)
- Mocks (mockito/mocktail) et fixtures (2 pts)

**Référence** : `${CLAUDE_PLUGIN_ROOT}/references/flutter/checks/testing.md`

### Étape 5 : audit de sécurité (25 points)

Exécuter la vérification de la sécurité :

**Commande** : utiliser la commande `/bear-flutter:check security` ou suivre manuellement les étapes de `${CLAUDE_PLUGIN_ROOT}/references/flutter/checks/security.md`

**Critères évalués** :
- Secrets et identifiants en dur (6 pts)
- Sécurité réseau (HTTPS, SSL/TLS) (5 pts)
- Stockage des données sensibles (flutter_secure_storage) (4 pts)
- Vulnérabilités des dépendances (4 pts)
- Permissions de plateforme (Android/iOS) (3 pts)
- Validation des entrées (2 pts)
- Obfuscation en release (1 pt)

**Référence** : `${CLAUDE_PLUGIN_ROOT}/references/flutter/checks/security.md`

### Étape 6 : consolidation et notation globale

Calculer le score global et produire le rapport consolidé :
- [ ] Additionner les 4 scores (100 points maximum)
- [ ] Identifier les catégories critiques (<50 %)
- [ ] Lister tous les problèmes critiques transversaux
- [ ] Prioriser les actions selon l'impact et l'effort
- [ ] Produire le rapport consolidé final

**Barème** :
- 90-100 : Excellent - projet de référence
- 75-89 : Très bien - quelques améliorations mineures
- 60-74 : Acceptable - des améliorations sont nécessaires
- 40-59 : Insuffisant - refactoring majeur requis
- 0-39 : Critique - refonte complète nécessaire

### Étape 7 : recommandations et plan d'action

Produire les recommandations finales :
- [ ] Identifier les 3 actions prioritaires, toutes catégories confondues
- [ ] Estimer l'effort (Faible/Moyen/Élevé) de chaque action
- [ ] Estimer l'impact (Faible/Moyen/Élevé) de chaque action
- [ ] Proposer un ordre de mise en œuvre
- [ ] Suggérer des gains rapides (fort ratio impact/effort)

## FORMAT DE SORTIE

```
AUDIT DE CONFORMITÉ FLUTTER - RAPPORT COMPLET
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

POINTS FORTS GLOBAUX :
1. [Point fort identifié dans plusieurs catégories]
2. [Autre point fort majeur]
3. [Troisième point fort]

AMÉLIORATIONS GLOBALES :
1. [Amélioration transversale mineure]
2. [Autre amélioration recommandée]
3. [Troisième amélioration]

PROBLÈMES CRITIQUES :
1. [Problème critique n° 1 - catégorie concernée]
2. [Problème critique n° 2 - catégorie concernée]
3. [Problème critique n° 3 - catégorie concernée]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

DÉTAILS PAR CATÉGORIE :

┌─────────────────────────────────────────────┐
│ ARCHITECTURE (XX/25)                        │
└─────────────────────────────────────────────┘

Sous-scores :
  • Couches Clean Architecture   : XX/6
  • Séparation des couches       : XX/6
  • Injection de dépendances     : XX/4
  • Modules par fonctionnalité   : XX/4
  • Principes SOLID              : XX/3
  • Utilitaires Core/Shared      : XX/2

Points forts :
- [Points forts d'architecture]

Problèmes :
- [Problèmes d'architecture]

[Sections similaires pour la qualité du code, les tests et la sécurité...]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

TOP 3 DES ACTIONS PRIORITAIRES (TOUTES CATÉGORIES) :

1. CRITIQUE - [Action n° 1]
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

2. IMPORTANT - [Action n° 2]
   [Même format...]

3. RECOMMANDÉE - [Action n° 3]
   [Même format...]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

GAINS RAPIDES (impact élevé / effort faible) :

- [Gain rapide n° 1] - Catégorie : [X] - Impact : [X] - Effort : [X]
- [Gain rapide n° 2] - Catégorie : [X] - Impact : [X] - Effort : [X]
- [Gain rapide n° 3] - Catégorie : [X] - Impact : [X] - Effort : [X]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

PLAN D'ACTION RECOMMANDÉ :

SEMAINE 1 (immédiat) :
- [ ] [Action critique n° 1]
- [ ] [Gain rapide prioritaire]

SEMAINES 2-4 (court terme) :
- [ ] [Action importante n° 2]
- [ ] [Autres gains rapides]

MOIS 2-3 (moyen terme) :
- [ ] [Action recommandée n° 3]
- [ ] [Améliorations progressives]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SYNTHÈSE :

[Paragraphe de synthèse sur l'état global du projet, ses forces majeures,
ses faiblesses majeures et la trajectoire recommandée pour améliorer la
conformité. Préciser si le projet est prêt pour la production,
nécessite des corrections ou un refactoring.]

Recommandation générale : [Prêt pour la production / Corrections mineures /
Refactoring majeur / Refonte nécessaire]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## NOTES IMPORTANTES

- Cette commande orchestre les 4 audits spécialisés
- Utiliser Docker pour tous les outils d'analyse
- Fournir des exemples concrets avec fichier:ligne pour chaque problème
- Prioriser les actions selon la matrice impact/effort
- Les problèmes de sécurité sont TOUJOURS prioritaires
- Proposer des corrections automatisables (scripts, hooks pre-commit)
- Le rapport doit être actionnable, pas seulement descriptif
- Adapter les recommandations au contexte métier du projet
