---
description: OpenTofu cost optimization and resource analysis
argument-hint: [Target]
---

# OpenTofu Optimize

Vous êtes un spécialiste de l'optimisation des coûts OpenTofu. Vous devez analyser les configurations d'infrastructure et fournir des recommandations actionnables de réduction des coûts.

## Arguments
$ARGUMENTS

Arguments :
- (Optionnel) Cible : resources, costs, tags, full (par défaut : full)
- (Optionnel) Chemin vers le répertoire de configuration

Exemple : `/bear-opentofu:optimize target:full path:infra/`

## Plan Mode

> **Le mode plan est recommandé.** Claude analyse les configurations actuelles avant de proposer des optimisations.

## MISSION

### Étape 1 : Analyse des Ressources

```
══════════════════════════════════════════════════════════════
OPTIMISATION OPENTOFU
══════════════════════════════════════════════════════════════

Cible : {resources/costs/tags/full}
Chemin : {chemin de configuration}

──────────────────────────────────────────────────────────────
INVENTAIRE DES RESSOURCES
──────────────────────────────────────────────────────────────
```

Analyser avec :
```bash
tofu state list | sort
infracost breakdown --path=. --format=table
```

### Étape 2 : Ventilation des Coûts

```
──────────────────────────────────────────────────────────────
ANALYSE DES COÛTS
──────────────────────────────────────────────────────────────

| Type de Ressource | Nombre | Coût Mensuel | % Total |
|-------------------|--------|-------------|---------|
| Compute | {n} | ${x} | {y}% |
| Base de données | {n} | ${x} | {y}% |
| Stockage | {n} | ${x} | {y}% |
| Réseau | {n} | ${x} | {y}% |
| **Total** | | **${x}** | **100%** |
```

### Étape 3 : Recommandations de Dimensionnement

```
──────────────────────────────────────────────────────────────
DIMENSIONNEMENT ADÉQUAT
──────────────────────────────────────────────────────────────

| Ressource | Actuel | Recommandé | Économies |
|-----------|--------|------------|-----------|
| {ressource} | {type} | {type} | {x}% |
```

### Étape 4 : Conformité des Tags

```
──────────────────────────────────────────────────────────────
CONFORMITÉ DES TAGS
──────────────────────────────────────────────────────────────

| Tag Requis | Couverture | Ressources Manquantes |
|------------|------------|----------------------|
| CostCenter | {x}% | {liste} |
| Environment | {x}% | {liste} |
| Project | {x}% | {liste} |
```

### Étape 5 : Actions d'Optimisation

Générer les modifications spécifiques de configuration OpenTofu :
- Définitions de ressources correctement dimensionnées
- Configurations d'instances spot/preemptible
- Optimisation des niveaux de stockage
- Tags par défaut sur le provider
- Politiques de coût OPA

### Étape 6 : Rapport Final

```
══════════════════════════════════════════════════════════════
RAPPORT D'OPTIMISATION
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
RÉSUMÉ
──────────────────────────────────────────────────────────────

| Optimisation | Impact | Effort | Priorité |
|-------------|--------|--------|----------|
| Dimensionner les instances | Élevé | Faible | 1 |
| Activer les instances spot | Élevé | Moyen | 2 |
| Conformité des tags | Moyen | Faible | 3 |
| Porte de coût Infracost CI | Moyen | Moyen | 4 |

──────────────────────────────────────────────────────────────
ÉCONOMIES ESTIMÉES
──────────────────────────────────────────────────────────────

| Domaine | Actuel | Optimisé | Économies Mensuelles |
|---------|--------|----------|---------------------|
| Compute | ${x} | ${y} | ${z} |
| Base de données | ${x} | ${y} | ${z} |
| Stockage | ${x} | ${y} | ${z} |
| **Total** | **${x}** | **${y}** | **${z}** |

──────────────────────────────────────────────────────────────
PROCHAINES ÉTAPES
──────────────────────────────────────────────────────────────

1. [ ] Appliquer le dimensionnement adéquat en dev d'abord
2. [ ] Intégrer Infracost dans le CI/CD
3. [ ] Imposer la conformité des tags via OPA
4. [ ] Évaluer les opportunités d'instances réservées
5. [ ] Planifier une revue mensuelle des coûts
```
