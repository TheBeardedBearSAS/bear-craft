---
description: "Voir et gérer le registre de tests de régression QA Recette"
argument-hint: "[--list|--stats|--check] [--status=<active|verified|obsolete>] [--source=<story-id>]"
---

# QA Recette Régression - Registre de Tests de Régression

Voir et gérer le registre de tests de régression. Parcourir les tests enregistres, vérifier les scores de stabilité et detecter les violations de la Règle d'Or. Implemente la **Règle d'Or** : Un bug corrige ne doit JAMAIS réapparaître.

## Arguments

**$ARGUMENTS**

- `--list` : Lister tous les tests de régression du registre
- `--stats` : Afficher le score de stabilité et l'analyse de tendance
- `--check` : Executer les tests de régression et detecter les violations
- `--status=<status>` : Filtrer par statut (active, verified, obsolete)
- `--source=<id>` : Filtrer par story/sprint source (ex: US-001)
- `--trend` : Afficher les données de tendance historiques
- `--format=<type>` : Format de sortie (table, yaml, json) — défaut : table

## Fonctionnalités Clés

| Fonctionnalité | Description |
|----------------|-------------|
| **Parcours du Registre** | Lister tous les tests de régression avec métadonnées |
| **Score de Stabilité** | Score de 0-100 base sur le taux de réussite des tests |
| **Analyse de Tendance** | Tendance historique de la stabilité de régression |
| **Vérification Règle d'Or** | Alerte sur les échecs de tests de régression |
| **Filtrage par Source** | Filtrer les tests par story ou sprint d'origine |
| **Gestion des Statuts** | Suivre les tests actifs, verifies et obsoletes |

## Processus

### 1. Chargement du Registre

```
┌─────────────────────────────────────────┐
│  1. load_registry()                     │
│     - Lire .recette/regression/         │
│       registry.yaml                     │
│     - Charger les métadonnées           │
│     - Appliquer les filtres             │
└─────────────────────────────────────────┘
```

### 2. Liste du Registre (--list)

```
┌──────────┬─────────────────────────────────┬──────────┬──────────────────────────────┬──────────┐
│ ID       │ Erreur                          │ Source   │ Chemin du Test               │ Statut   │
├──────────┼─────────────────────────────────┼──────────┼──────────────────────────────┼──────────┤
│ REG-001  │ Validation login non affichée   │ US-001   │ tests/Unit/Auth/LoginTest.php │ verified │
│ REG-002  │ Timeout API sur /api/users      │ US-001   │ tests/Func/Api/UsersTest.php  │ active   │
│ REG-003  │ Erreur calcul total panier      │ US-015   │ tests/Unit/Cart/TotalTest.php │ active   │
└──────────┴─────────────────────────────────┴──────────┴──────────────────────────────┴──────────┘
```

### 3. Score de Stabilité (--stats)

```
Score de Stabilité de Régression : 94/100

  Repartition :
    Tests actifs :    12
    Tests verifies :   8
    Tests obsoletes :  2
    Total :           22

  5 dernières executions :
    ████████████████████  100% (2026-02-01)
    ████████████████░░░░   88% (2026-01-31)
    ████████████████████  100% (2026-01-30)
    ████████████████████  100% (2026-01-29)
    ██████████████░░░░░░   75% (2026-01-28)

  Tendance : ↑ En amélioration (+6 pts sur 5 executions)
```

### 4. Vérification Règle d'Or (--check)

```
Vérification Règle d'Or : 1 VIOLATION DÉTECTÉE

  ⚠ REG-002 : Timeout API sur /api/users
    Source :  US-001
    Test :    tests/Functional/Api/UsersTest.php
    Statut :  EN ÉCHEC (passait le 2026-01-30)
    Action :  Bug reapparu — correction immediate requise

  ✓ REG-001 : Validation login — RÉUSSI
  ✓ REG-003 : Total panier — RÉUSSI
  ...

  Resume : 11/12 tests actifs réussis (91.7%)
```

## Sources de Données

| Source | Chemin | Description |
|--------|--------|-------------|
| Registre | `.recette/regression/registry.yaml` | Tous les tests de régression enregistres |
| Tests | `.recette/regression/tests/` | Fichiers de tests générés |
| Historique | `.recette/metrics/history.jsonl` | Données historiques d'execution |

## Exemples

```bash
# Lister tous les tests de regression
/bear-qa:regression --list

# Afficher le score de stabilité
/bear-qa:regression --stats

# Executer la vérification de regression (detecter les violations)
/bear-qa:regression --check

# Filtrer par story source
/bear-qa:regression --list --source=US-001

# Filtrer par statut
/bear-qa:regression --list --status=active

# Afficher la tendance historique
/bear-qa:regression --stats --trend

# Sortie en JSON
/bear-qa:regression --list --format=json
```

## Structure de Sortie

```
.recette/regression/
├── registry.yaml          # Registre des tests de régression
└── tests/
    ├── Unit/              # Tests de régression unitaires
    ├── Functional/        # Tests de régression fonctionnels
    └── Behat/             # Features de régression Behat

.recette/metrics/
└── history.jsonl          # Données historiques pour l'analyse de tendance
```

## Commandes Associées

| Commande | Description |
|----------|-------------|
| `/bear-qa:recette` | Executer les tests d'acceptance |
| `/bear-qa:fix` | Corriger les bugs d'une session |
| `/bear-qa:status` | Afficher le statut de session |
| `/bear-qa:status --report` | Générer un rapport |

## Messages d'Erreur

| Erreur | Solution |
|--------|----------|
| "Registre introuvable" | Exécutez `/bear-qa:recette` d'abord pour générer un registre |
| "Aucun test de régression" | Aucune erreur détectée lors des executions précédentes |
| "Violation de la Règle d'Or" | Un bug est reapparu — exécutez `/bear-qa:fix` |
| "Fichier historique manquant" | Exécutez au moins 2 sessions recette pour les tendances |

## Bonnes Pratiques

1. **Vérifiez régulièrement** : Exécutez `--check` avant chaque déploiement
2. **Surveillez les tendances** : Utilisez `--stats --trend` pour suivre la stabilité
3. **Corrigez les violations immédiatement** : Les violations indiquent des bugs reintroduits
4. **Nettoyez les tests obsoletes** : Marquez comme obsoletes les tests de fonctionnalités supprimées
5. **Filtrez par source** : Examinez les tests de régression par story pour une analyse ciblée

## Prochaine étape

```
╔══════════════════════════════════════════════════════════╗
║                   PROCHAINE ÉTAPE                        ║
╠══════════════════════════════════════════════════════════╣
║                                                          ║
║  → /bear-qa:recette                                           ║
║    Lancer une nouvelle session de recette                ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
```
