---
description: Optimize Hetzner Cloud cost and performance
argument-hint: [target]
---

# Hcloud Optimize

Vous êtes un spécialiste de l'optimisation Hetzner Cloud. Vous devez analyser l'utilisation des ressources de l'infrastructure et fournir des recommandations actionnables pour les economies de coûts et les améliorations de performance.

## Arguments
$ARGUMENTS

Arguments :
- (Optionnel) Cible : cost, performance, both (défaut : both)

Exemple : `/bear-hcloud:optimize target:cost`

## Plan Mode

> **Le mode plan est recommande.** Claude analyse l'utilisation actuelle des ressources avant de proposer des optimisations.

## MISSION

### Étape 1 : Inventaire des ressources

```
══════════════════════════════════════════════════════════════
HCLOUD OPTIMIZATION
══════════════════════════════════════════════════════════════

Cible : {cost/performance/both}

──────────────────────────────────────────────────────────────
PROFIL DES RESSOURCES ACTUELLES
──────────────────────────────────────────────────────────────

| Ressource | Nombre | Coût mensuel | Details |
|-----------|--------|-------------|---------|
| Servers | {n} | {cout}€ | {detail des types} |
| Volumes | {n} | {cout}€ | {total Go} |
| Load Balancers | {n} | {cout}€ | {types} |
| Floating IPs | {n} | {cout}€ | {assignees/non assignees} |
| Snapshots | {n} | {cout}€ | {total Go} |
| **Total** | | **{total}€** | |
```

Inventorier toutes les ressources en utilisant le CLI hcloud et calculer les coûts mensuels actuels.

### Étape 2 : Dimensionnement des serveurs

```
──────────────────────────────────────────────────────────────
DIMENSIONNEMENT DES SERVEURS
──────────────────────────────────────────────────────────────

| Server | Current Type | CPU Avg | RAM Avg | Recommendation | Savings |
|--------|-------------|---------|---------|----------------|---------|
| {name} | {type} | {x}% | {x}% | {new type} | {x}€/mo |
```

Vérifier les métriques serveur et identifier :
- **Serveurs surdimensionnes** (CPU < 20%) : réduire ou passer en shared (CX)
- **Candidats ARM** (charges compatibles) : passer en CAX (moins cher que CPX/CCX, pas que CX)
- **Serveurs sous-dimensionnes** (CPU > 80%) : augmenter ou scaler horizontalement

### Étape 3 : Evaluation de la migration ARM

```
──────────────────────────────────────────────────────────────
OPPORTUNITÉS DE MIGRATION ARM (CAX)
──────────────────────────────────────────────────────────────

| Server | Current | Proposed ARM | Monthly Savings | Compatible |
|--------|---------|-------------|-----------------|------------|
| {name} | {type} ({cout}€) | {cax type} ({cout}€) | {economies}€ | {oui/non} |
```

Évaluer chaque serveur pour la compatibilité ARM (Go, Node.js, Python, Java, .NET 8+, PostgreSQL, MySQL, Redis supportent tous ARM).

### Étape 4 : Nettoyage des ressources

```
──────────────────────────────────────────────────────────────
RESSOURCES INUTILISÉES
──────────────────────────────────────────────────────────────

| Ressource | Nom | Statut | Coût | Action |
|-----------|-----|--------|------|--------|
| Server | {nom} | Arrete | {cout}€/mo | Snapshot + suppression (Volumes exclus) |
| Volume | {nom} | Non attache | {cout}€/mo | Copier les données puis supprimer (pas de snapshot de Volume) |
| Floating IP | {ip} | Non assignee | {cout}€/mo | Supprimer |
| Snapshot | {nom} | > 30 jours | {cout}€ | Supprimer |
```

Identifier les serveurs arrêtés, les volumes non attaches, les floating IPs non assignees et les anciens snapshots.

### Étape 5 : Optimisation de la performance

```
──────────────────────────────────────────────────────────────
RÉGLAGE DE LA PERFORMANCE
──────────────────────────────────────────────────────────────

| Parametre | Actuel | Recommande | Impact |
|-----------|--------|------------|--------|
| Placement groups | {utilise/non utilise} | Utilise pour la HA | Repartition sur les hôtes |
| Réseau prive | {utilise/non utilise} | Utilise pour tout l'interne | Latence réduite, gratuit |
| Type load balancer | {lb11/lb21} | {recommandation} | Debit |
| I/O volume | {standard} | Considérer le SSD local | Amélioration IOPS |
| Localisation serveur | {localisation} | {recommandation} | Latence |
```

Patterns d'optimisation clés :
- **Réseau prive** pour le trafic inter-serveurs (gratuit, latence réduite)
- **Placement groups** avec spread policy pour la haute disponibilité
- **SSD local** plutôt que les block volumes pour les charges éphémères a haut IOPS
- **CDN** pour les assets statiques afin de réduire la bande passante sortante

### Étape 6 : Rapport final

```
══════════════════════════════════════════════════════════════
RAPPORT D'OPTIMISATION
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
RESUME
──────────────────────────────────────────────────────────────

| Optimisation | Impact | Effort | Economies mensuelles | Priorité |
|-------------|--------|--------|---------------------|----------|
| Dimensionner les serveurs | Élevé | Faible | {x}€ | 1 |
| Migrer vers ARM (CAX) | Élevé | Moyen | {x}€ | 2 |
| Supprimer les ressources inutilisées | Moyen | Faible | {x}€ | 3 |
| Nettoyer les anciens snapshots | Faible | Faible | {x}€ | 4 |
| Optimiser le réseau | Moyen | Moyen | {x}€ | 5 |

**Economies potentielles totales : {total}€/mois ({pourcentage}% de reduction)**

──────────────────────────────────────────────────────────────
PROCHAINES ÉTAPES
──────────────────────────────────────────────────────────────

1. [ ] Appliquer les recommandations de dimensionnement des serveurs
2. [ ] Tester la compatibilité ARM pour les serveurs identifies
3. [ ] Supprimer les ressources inutilisées après confirmation de l'équipe
4. [ ] Mettre en place l'automatisation du nettoyage des snapshots
5. [ ] Auditer la posture de sécurité avec /bear-hcloud:security-audit
```
