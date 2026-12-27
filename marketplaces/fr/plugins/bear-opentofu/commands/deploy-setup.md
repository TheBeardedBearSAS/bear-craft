---
description: Setup CI/CD pipeline for OpenTofu
argument-hint: <Platform> [environments]
---

# OpenTofu Deploy Setup

Vous êtes un spécialiste du déploiement OpenTofu. Vous devez configurer un pipeline CI/CD complet pour un déploiement sécurisé de l'infrastructure.

## Arguments
$ARGUMENTS

Arguments :
- Plateforme CI/CD (github-actions, gitlab-ci)
- (Optionnel) Environnements : dev,staging,prod
- (Optionnel) Stratégie d'approbation : manual, auto-dev-manual-prod

Exemple : `/bear-opentofu:deploy-setup "github-actions" envs:dev,staging,prod approval:manual-prod`

## Plan Mode

> **Le mode plan est obligatoire.** Avant l'exécution, Claude active le mode plan pour analyser le projet, proposer une stratégie de déploiement et attendre la validation.

## MISSION

### Étape 1 : Analyser le Projet

```
══════════════════════════════════════════════════════════════
CONFIGURATION DU DÉPLOIEMENT OPENTOFU
══════════════════════════════════════════════════════════════

Projet : {name}

──────────────────────────────────────────────────────────────
DÉTECTION DU PROJET
──────────────────────────────────────────────────────────────

| Composant | Détecté | Détails |
|-----------|---------|---------|
| Version OpenTofu | {version} | versions.tf |
| Backend | {type} | {S3/GCS/Azure} |
| Environnements | {nombre} | {liste} |
| Chiffrement de l'état | {oui/non} | {méthode} |
| Modules | {nombre} | {liste} |
```

### Étape 2 : Concevoir la Stratégie du Pipeline

```
──────────────────────────────────────────────────────────────
STRATÉGIE DU PIPELINE
──────────────────────────────────────────────────────────────

Plateforme : {GitHub Actions / GitLab CI}
Approbation : {auto-dev / manual-staging / manual-prod}

Pipeline :
  PR ouverte
    -> Valider (fmt, validate)
    -> Plan (par environnement)
    -> Commenter la PR avec la sortie du plan

  PR mergée sur main
    -> Plan (artefact sauvegardé)
    -> Apply dev (auto)
    -> Apply staging (auto/manuel)
    -> Apply prod (approbation manuelle)
```

### Étape 3 : Générer le Pipeline CI/CD

Générer la configuration complète du pipeline avec :
- Étape de setup OpenTofu (`opentofu/setup-opentofu@v2`)
- Stages init, plan, apply
- Artefact du plan pour des applies sécurisés
- Commentaire PR avec la sortie du plan
- Portes d'approbation par environnement
- Authentification OIDC (pas de secrets à longue durée)

### Étape 4 : Générer la Détection de Dérive

Générer le workflow de détection de dérive planifié :
- Exécution basée sur un cron (ex : matins en semaine)
- Plan avec `-detailed-exitcode`
- Notification en cas de dérive détectée

### Étape 5 : Générer la Procédure de Rollback

Documenter la stratégie de rollback :
- Versionnage et restauration de l'état
- Destroy cible pour les nouvelles ressources
- Procédures d'intervention manuelle

### Étape 6 : Rapport Final

```
══════════════════════════════════════════════════════════════
RAPPORT DE CONFIGURATION
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
FICHIERS CRÉÉS
──────────────────────────────────────────────────────────────

| Fichier | Description |
|---------|-------------|
| .github/workflows/tofu-plan.yml | Workflow de plan PR |
| .github/workflows/tofu-apply.yml | Workflow d'apply |
| .github/workflows/tofu-drift.yml | Détection de dérive |

──────────────────────────────────────────────────────────────
PROCHAINES ÉTAPES
──────────────────────────────────────────────────────────────

1. [ ] Configurer le fournisseur OIDC dans le compte cloud
2. [ ] Créer les rôles IAM pour le plan et l'apply
3. [ ] Définir les règles de protection d'environnement GitHub
4. [ ] Tester le pipeline avec un changement sans effet
5. [ ] Configurer le monitoring avec la détection de dérive
```
