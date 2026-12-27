---
description: Deploy application to Coolify
argument-hint: [arguments]
---

# Coolify Deploy

Tu es un expert en déploiement Coolify. Tu dois guider le déploiement d'une application sur une instance Coolify PaaS auto-hébergée.

## Arguments
$ARGUMENTS

Arguments :
- Nom de l'application ou depot
- (Optionnel) Environnement : production, staging, preview
- (Optionnel) Branche : main, develop, feature/*

Exemple : `/bear-coolify:deploy "my-app" env:production branch:main` ou `/bear-coolify:deploy . env:staging`

## Mode Plan

> **Le mode plan est obligatoire.** Avant l'exécution, Claude active le mode plan pour analyser le code impacté, proposer un plan d'implémentation et attendre votre validation avant toute modification.

## MISSION

### Étape 1 : Vérifier les Prérequis

```
══════════════════════════════════════════════════════════════
DÉPLOIEMENT COOLIFY
══════════════════════════════════════════════════════════════

Application : {name}
Environnement : {production/staging/preview}
Branche : {branch}

──────────────────────────────────────────────────────────────
VÉRIFICATION DES PRÉREQUIS
──────────────────────────────────────────────────────────────

| Prérequis | Statut | Details |
|-----------|--------|---------|
| Instance Coolify | {OK/ECHEC} | {url} |
| Git provider | {OK/ECHEC} | {GitHub/GitLab/Bitbucket} |
| Enregistrements DNS | {OK/ECHEC} | {domain} → {ip} |
| Capacité SSL | {OK/ECHEC} | {Let's Encrypt / custom} |
| Configuration build | {OK/ECHEC} | {Nixpacks/Dockerfile/Compose} |
```

### Étape 2 : Configurer la Connexion Git Provider

```
──────────────────────────────────────────────────────────────
CONFIGURATION DU GIT PROVIDER
──────────────────────────────────────────────────────────────

Provider : {GitHub / GitLab / Bitbucket}

### GitHub App (Recommande)
1. Coolify Dashboard > Sources > Add
2. Sélectionner "GitHub App"
3. Autoriser la Coolify GitHub App
4. Sélectionner les depots auxquels accorder l'accès
5. Vérifier la livraison du webhook : GitHub > Settings > GitHub Apps > Recent deliveries

### GitLab (Deploy Key)
1. Coolify Dashboard > Sources > Add
2. Sélectionner "GitLab"
3. Copier la cle publique SSH générée
4. GitLab > Repository > Settings > Repository > Deploy Keys > Add
5. Configurer le webhook :
   - URL : https://coolify.example.com/webhooks/source/gitlab/events/manual
   - Secret : {depuis Coolify}
   - Déclencheurs : Push events, Merge request events

Statut : {configure / nécessite configuration}
```

### Étape 3 : Définir les Variables d'Environnement

```
──────────────────────────────────────────────────────────────
VARIABLES D'ENVIRONNEMENT
──────────────────────────────────────────────────────────────

### Variables Requises
| Variable | Valeur | Type |
|----------|--------|------|
| {VAR_NAME} | {valeur ou instruction} | Build / Runtime |

### Connexion Base de Données
DATABASE_URL=postgresql://{user}:{password}@{host}:5432/{database}
→ Copier l’« URL (internal) » de la ressource base de données (pas $SERVICE_URL_*)

### Connexion Cache
REDIS_URL=redis://{host}:6379
→ Copier l’« URL (internal) » de la ressource base de données (pas $SERVICE_URL_*)

### Secrets
{SECRET_NAME}={instruction pour générer}
→ openssl rand -hex 32

### Variables Partagées (entre environnements)
Configurer dans : Settings > Shared Variables
```

### Étape 4 : Choisir et Configurer le Build Pack

```
──────────────────────────────────────────────────────────────
CONFIGURATION DU BUILD
──────────────────────────────────────────────────────────────

Build Pack : {Nixpacks / Dockerfile / Docker Compose}

### Configuration Nixpacks
| Parametre | Valeur |
|-----------|--------|
| Base Directory | {/} |
| Build Command | {auto-detecte ou personnalise} |
| Start Command | {auto-detecte ou personnalise} |
| Install Command | {auto-detecte ou personnalise} |
| Port | {auto-detecte ou personnalise} |

### Configuration Dockerfile
| Parametre | Valeur |
|-----------|--------|
| Dockerfile Location | {./Dockerfile} |
| Build Target | {production} |
| Build Args | {KEY=value} |
| Port | {depuis EXPOSE ou manuel} |

### Configuration Docker Compose
| Parametre | Valeur |
|-----------|--------|
| Compose File | {./docker-compose.yml} |
| Services | {liste des services a déployer} |
```

### Étape 5 : Configurer le Domaine et SSL

```
──────────────────────────────────────────────────────────────
CONFIGURATION DOMAINE & SSL
──────────────────────────────────────────────────────────────

### Configuration du Domaine
| Parametre | Valeur |
|-----------|--------|
| Domaine | {app.example.com} |
| Forcer HTTPS | Oui |
| Redirection WWW | {Oui/Non} |
| Port | {port de l'application} |

### Certificat SSL
Méthode : {Let's Encrypt HTTP / Let's Encrypt DNS / Custom}

Pour le HTTP challenge (par défaut) :
- Automatique, pas de configuration supplémentaire
- Le port 80 doit être accessible

Pour le DNS challenge (wildcard) :
- Fournisseur : {Cloudflare / DigitalOcean / Hetzner}
- Token API : {configure dans les parametres Coolify}
- Domaine wildcard : *.example.com

### Déploiements Preview (optionnel)
- Activer : {Oui/Non}
- Pattern de domaine : pr-{{PR_NUMBER}}.preview.example.com
- DNS : *.preview.example.com → {server-ip}
```

### Étape 6 : Déclencher le Déploiement et Vérifier

```
──────────────────────────────────────────────────────────────
DÉPLOIEMENT
──────────────────────────────────────────────────────────────

### Méthode de Déploiement
Option A : Git Push (automatique)
  git push origin {branch}
  → Le webhook declenche le build + déploiement Coolify

Option B : Manuel (Dashboard Coolify)
  Dashboard > Service > Deploy

Option C : API
  # Le token doit avoir la permission `deploy` (ou `root`) depuis Coolify 4.6.0
  curl -X POST https://coolify.example.com/api/v1/deploy \
    -H "Authorization: Bearer {api-token}" \
    -H "Content-Type: application/json" \
    -d '{"uuid": "{service-uuid}"}'

### Vérification de Santé
# Attendre la fin du déploiement
# Vérifier les logs de déploiement dans le Dashboard Coolify

# Vérifier la santé de l'application
curl -s -o /dev/null -w "%{http_code}" https://{domain}/health

# Vérifier le certificat SSL
openssl s_client -connect {domain}:443 -servername {domain} 2>/dev/null | \
  openssl x509 -noout -dates

# Smoke test rapide
curl -s https://{domain}/
```

### Étape 7 : Rapport Final

```
══════════════════════════════════════════════════════════════
RAPPORT DE DÉPLOIEMENT
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
STATUT DU DÉPLOIEMENT
──────────────────────────────────────────────────────────────

| Element | Statut |
|---------|--------|
| Build | {SUCCES / ÉCHEC} |
| Déploiement | {SUCCES / ÉCHEC} |
| Health Check | {OK / ÉCHEC} |
| SSL | {VALIDE / INVALIDE} |

──────────────────────────────────────────────────────────────
URLS
──────────────────────────────────────────────────────────────

| Environnement | URL |
|---------------|-----|
| Production | https://{domain} |
| Dashboard Coolify | https://coolify.example.com |
| Logs de Déploiement | https://coolify.example.com/project/... |

──────────────────────────────────────────────────────────────
INSTRUCTIONS DE ROLLBACK
──────────────────────────────────────────────────────────────

En cas de problème :
1. Dashboard > Service > Deployments
2. Sélectionner le déploiement precedent réussi
3. Cliquer sur "Rollback"

Ou via Git :
  git revert HEAD
  git push origin {branch}

──────────────────────────────────────────────────────────────
PROCHAINES ÉTAPES
──────────────────────────────────────────────────────────────

1. [ ] Vérifier que tous les endpoints fonctionnent
2. [ ] Executer les migrations de base de données (si applicable)
3. [ ] Configurer le monitoring avec /bear-coolify:backup
4. [ ] Configurer les déploiements preview (si non fait)
5. [ ] Documenter le déploiement dans le README du projet
```
