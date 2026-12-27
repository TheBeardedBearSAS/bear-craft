---
description: Setup CI/CD pipeline for Hetzner Cloud deployments
argument-hint: <Platform> [ci-tool]
---

# Hcloud Deploy Setup

Vous êtes un spécialiste du déploiement Hetzner Cloud. Vous devez configurer un pipeline CI/CD complet pour les déploiements d'infrastructure basée sur hcloud.

## Arguments
$ARGUMENTS

Arguments :
- Description de la plateforme
- (Optionnel) Outil CI : github-actions, gitlab-ci (défaut : github-actions)
- (Optionnel) Stratégie : blue-green, snapshot, rebuild (défaut : blue-green)

Exemple : `/bear-hcloud:deploy-setup "Plateforme web" ci:github-actions strategy:blue-green`

## Plan Mode

> **Le mode plan est obligatoire.** Avant d'executer, Claude active le mode plan pour analyser le projet, proposer une stratégie de pipeline et attendre la validation.

## MISSION

### Étape 1 : Analyser le projet

```
══════════════════════════════════════════════════════════════
HCLOUD DEPLOY SETUP
══════════════════════════════════════════════════════════════

Project: {name}

──────────────────────────────────────────────────────────────
DÉTECTION DE L'INFRASTRUCTURE
──────────────────────────────────────────────────────────────

| Composant | Detecte | Details |
|-----------|---------|---------|
| Servers | {nombre} | {types, localisations} |
| Networks | {nombre} | {noms, sous-reseaux} |
| Load Balancers | {nombre} | {noms} |
| Firewalls | {nombre} | {noms} |
| Volumes | {nombre} | {tailles} |
| Floating IPs | {nombre} | {assignees/non assignees} |
| Snapshots | {nombre} | {date du dernier} |
```

### Étape 2 : Concevoir le pipeline

```
──────────────────────────────────────────────────────────────
STRATÉGIE DE PIPELINE
──────────────────────────────────────────────────────────────

Outil CI : {GitHub Actions / GitLab CI}
Stratégie : {Blue-Green / Snapshot / Rebuild}

Pipeline :
  Push / PR
    → Lint & Test (code applicatif)
    → Build Image (Packer, optionnel)
    → Deploy Staging (auto)
    → Smoke Tests
    → Approval Gate
    → Deploy Production

──────────────────────────────────────────────────────────────
SELECTION DE LA STRATÉGIE
──────────────────────────────────────────────────────────────

| Étape | Outil | Déclencheur | Artefacts |
|-------|-------|-------------|-----------|
| Build | Packer / cloud-init | On push | Snapshot ID |
| Deploy Staging | hcloud CLI | On merge to main | Statut serveur |
| Smoke Test | curl / health check | Après staging | Rapport de test |
| Deploy Prod | hcloud CLI | Approbation manuelle | Statut serveur |
```

### Étape 3 : Générer le pipeline CI

Générer le fichier de configuration CI/CD :

Pour **GitHub Actions** (`.github/workflows/hcloud-deploy.yml`) :
- Installer le CLI hcloud via `hetznercloud/setup-hcloud@v2`
- Construire l'image Packer (optionnel) ou utiliser cloud-init
- Déployer sur le staging lors du merge sur main
- Executer les health checks sur le staging
- Déployer en production avec une porte d'approbation manuelle
- Blue-green : créer un nouveau serveur, basculer la floating IP, supprimer l'ancien
- Utiliser GitHub Secrets pour `HCLOUD_TOKEN` par environnement

Pour **GitLab CI** (`.gitlab-ci.yml`) :
- Utiliser les stages : build, deploy-staging, test, deploy-prod
- Installer le CLI hcloud depuis l'archive officielle des releases (ou utiliser l'image Docker `hetznercloud/cli`)
- Utiliser les variables protegees pour HCLOUD_TOKEN

### Étape 4 : Générer les scripts de déploiement

Générer les scripts d'aide au déploiement :
- `scripts/deploy.sh` -- Script principal de déploiement utilisant le CLI hcloud
- `scripts/rollback.sh` -- Rollback vers le snapshot precedent
- `scripts/health-check.sh` -- Vérification de la santé du déploiement

### Étape 5 : Générer le template Packer (si base sur les images)

Générer le template Packer `hcloud.pkr.hcl` pour construire des images golden avec le plugin builder hcloud.

### Étape 6 : Rapport final

```
══════════════════════════════════════════════════════════════
RAPPORT DE CONFIGURATION
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
FICHIERS CRÉÉS
──────────────────────────────────────────────────────────────

| Fichier | Description |
|---------|-------------|
| .github/workflows/hcloud-deploy.yml | Pipeline CI/CD |
| scripts/deploy.sh | Script de déploiement |
| scripts/rollback.sh | Script de rollback |
| scripts/health-check.sh | Script de health check |
| hcloud.pkr.hcl | Template Packer (si applicable) |
| cloud-init.yml | Template de provisionnement serveur |

──────────────────────────────────────────────────────────────
PROCHAINES ÉTAPES
──────────────────────────────────────────────────────────────

1. [ ] Stocker HCLOUD_TOKEN dans les secrets CI (par environnement)
2. [ ] Stocker la cle privée SSH dans les secrets CI
3. [ ] Tester le pipeline de bout en bout sur une branche feature
4. [ ] Auditer la posture de sécurité avec /bear-hcloud:security-audit
5. [ ] Optimiser les coûts avec /bear-hcloud:optimize
```
