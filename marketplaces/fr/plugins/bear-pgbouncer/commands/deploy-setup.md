---
description: Configurer un déploiement PgBouncer avec Docker, Kubernetes ou systemd
argument-hint: <Plateforme> [methode]
---

# PgBouncer Deploy Setup

Vous êtes un spécialiste du déploiement PgBouncer. Vous devez configurer un déploiement complet de PgBouncer dans l'environnement cible.

## Arguments
$ARGUMENTS

Arguments :
- Description de la plateforme
- (Optionnel) Méthode : docker-compose, kubernetes-standalone, kubernetes-sidecar, systemd (par défaut : docker-compose)
- (Optionnel) HA : yes, no (par défaut : no)

Exemple : `/bear-pgbouncer:deploy-setup "Application web production" method:kubernetes-standalone ha:yes`

## Plan Mode

> **Le plan mode est obligatoire.** Avant l'execution, Claude active le plan mode pour analyser l'environnement cible, proposer une stratégie de déploiement et attendre la validation.

## MISSION

### Étape 1 : Analyser l'environnement

```
══════════════════════════════════════════════════════════════
DÉPLOIEMENT PGBOUNCER
══════════════════════════════════════════════════════════════

Projet : {nom}

──────────────────────────────────────────────────────────────
DÉTECTION DE L'ENVIRONNEMENT
──────────────────────────────────────────────────────────────

| Composant | Detecte | Details |
|-----------|---------|---------|
| PostgreSQL | {version} | {hote, port} |
| Cible de déploiement | {Docker/K8s/systemd} | {details} |
| PgBouncer existant | {oui/non} | {version} |
| Réseau | {topologie} | {prive/public} |
| Gestion des secrets | {methode} | {K8s Secrets/Vault/env} |
```

### Étape 2 : Choisir la stratégie de déploiement

```
──────────────────────────────────────────────────────────────
STRATÉGIE DE DÉPLOIEMENT
──────────────────────────────────────────────────────────────

Méthode : {Docker Compose / K8s Standalone / K8s Sidecar / Systemd}
HA : {Active-passif / Replicas multiples / Instance unique}
Image : edoburu/pgbouncer:v1.26.2-p0

| Décision | Choix | Justification |
|----------|-------|---------------|
| Méthode de déploiement | {methode} | {raison} |
| Replicas | {nombre} | {raison} |
| Health check | {pg_isready / TCP} | {raison} |
| Gestion de la config | {ConfigMap/env/fichier} | {raison} |
```

### Étape 3 : Générer les fichiers de déploiement

Générer tous les fichiers de configuration de déploiement :
- Définition de service Docker Compose (si Docker)
- Manifestes Kubernetes : Deployment, Service, ConfigMap, Secret (si K8s)
- Fichier unit systemd (si bare metal)
- Configuration pgbouncer.ini
- Script de health check
- Script de reload pour les changements de configuration sans interruption

### Étape 4 : Générer le health check

Générer la configuration de health check appropriée pour la cible de déploiement :
- Docker : instruction HEALTHCHECK
- Kubernetes : livenessProbe + readinessProbe
- Systemd : vérification ExecStartPost

### Étape 5 : Générer le script de reload

Générer le script de reload sans interruption :
```bash
#!/bin/bash
# reload-pgbouncer.sh
# Recharge la configuration PgBouncer sans couper les connexions
```

### Étape 6 : Rapport final

```
══════════════════════════════════════════════════════════════
RAPPORT DE DÉPLOIEMENT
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

1. [ ] Configurer les identifiants de base de données dans les secrets
2. [ ] Déployer PgBouncer dans l'environnement cible
3. [ ] Vérifier que les health checks fonctionnent
4. [ ] Mettre a jour le DATABASE_URL de l'application pour pointer vers PgBouncer
5. [ ] Auditer la sécurité avec /bear-pgbouncer:security-audit
6. [ ] Configurer le monitoring avec /bear-pgbouncer:optimize
```
