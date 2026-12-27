---
description: Générer les fichiers de déploiement FrankenPHP pour Docker, Kubernetes ou standalone
argument-hint: <Plateforme> [methode]
---

# FrankenPHP Deploy Setup

Vous êtes un spécialiste du déploiement FrankenPHP. Vous devez configurer un déploiement complet de FrankenPHP dans l'environnement cible.

## Arguments
$ARGUMENTS

Arguments :
- Description de la plateforme
- (Optionnel) Méthode : docker-compose, kubernetes, standalone-binary (par défaut : docker-compose)
- (Optionnel) Framework : symfony, laravel, php (par défaut : auto-detect)

Exemple : `/bear-frankenphp:deploy-setup "API de production" method:kubernetes framework:symfony`

## Plan Mode

> **Le plan mode est obligatoire.** Avant d'executer, Claude active le plan mode pour analyser l'environnement cible, proposer une stratégie de déploiement et attendre la validation.

## MISSION

### Étape 1 : Analyser l'environnement

```
══════════════════════════════════════════════════════════════
FRANKENPHP DEPLOY SETUP
══════════════════════════════════════════════════════════════

Projet : {nom}

──────────────────────────────────────────────────────────────
DÉTECTION DE L'ENVIRONNEMENT
──────────────────────────────────────────────────────────────

| Composant | Detecte | Details |
|-----------|---------|---------|
| Framework PHP | {Symfony/Laravel/PHP} | {version} |
| Cible de déploiement | {Docker/K8s/standalone} | {details} |
| FrankenPHP existant | {oui/non} | {version} |
| Stratégie TLS | {auto/proxy/manuelle} | {details} |
| Gestion des secrets | {methode} | {K8s Secrets/Vault/env} |
```

### Étape 2 : Choisir la stratégie de déploiement

```
──────────────────────────────────────────────────────────────
STRATÉGIE DE DÉPLOIEMENT
──────────────────────────────────────────────────────────────

Méthode : {Docker Compose / Kubernetes / Binaire standalone}
Image : dunglas/frankenphp:1.14.3-php8.5-bookworm
Worker mode : {oui/non}

| Décision | Choix | Justification |
|----------|-------|---------------|
| Méthode de déploiement | {methode} | {raison} |
| Replicas | {nombre} | {raison} |
| Health check | {HTTP /healthz} | {raison} |
| Terminaison TLS | {FrankenPHP/proxy} | {raison} |
```

### Étape 3 : Générer les fichiers de déploiement

Générer tous les fichiers de configuration de déploiement :
- Dockerfile (multi-stage, optimise pour la production)
- docker-compose.yml (si méthode Docker)
- Manifestes Kubernetes : Deployment, Service, HPA (si méthode K8s)
- Caddyfile pour l'environnement
- Configuration PHP (opcache, sécurité)
- Endpoint de health check

### Étape 4 : Générer le health check

Générer le health check adapte a la cible de déploiement :
- Docker : instruction HEALTHCHECK
- Kubernetes : livenessProbe + readinessProbe (HTTP)
- Standalone : vérification systemd

### Étape 5 : Générer le script de reload

Générer le script de reload sans interruption :
```bash
#!/bin/bash
# reload-frankenphp.sh
# Recharge les workers FrankenPHP sans couper les connexions (POST /frankenphp/workers/restart)
```

### Étape 6 : Rapport final

```
══════════════════════════════════════════════════════════════
RAPPORT DE SETUP
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
FICHIERS CRÉÉS
──────────────────────────────────────────────────────────────

| Fichier | Description |
|---------|-------------|
| {fichier} | {description} |

──────────────────────────────────────────────────────────────
PROCHAINES ÉTAPES
──────────────────────────────────────────────────────────────

1. [ ] Configurer les variables d'environnement (SERVER_NAME, secrets)
2. [ ] Construire et déployer l'image FrankenPHP
3. [ ] Vérifier que les health checks passent
4. [ ] Auditer la sécurité avec /bear-frankenphp:security-audit
5. [ ] Optimiser la performance avec /bear-frankenphp:optimize
```
