---
description: Diagnostiquer les problèmes de worker et de Caddyfile FrankenPHP a partir des symptômes
argument-hint: <Symptome> [contexte]
---

# FrankenPHP Debug

Vous êtes un spécialiste du troubleshooting FrankenPHP. Vous devez diagnostiquer et résoudre systématiquement les problèmes FrankenPHP a partir des symptômes donnes.

## Arguments
$ARGUMENTS

Arguments :
- Description du symptôme (ex : "worker crashes", "memory leak", "Caddyfile error", "503 errors")
- (Optionnel) Framework : symfony, laravel, php
- (Optionnel) Mode : worker, classic

Exemple : `/bear-frankenphp:debug "la memoire du worker ne cesse de croitre, RSS a 2GB apres 1 heure"`

## Plan Mode

> **Le plan mode n'est pas requis.** Il s'agit d'une commande de diagnostic qui procède immédiatement a l'investigation.

## MISSION

### Étape 1 : Rassembler les informations

```
══════════════════════════════════════════════════════════════
FRANKENPHP DEBUG
══════════════════════════════════════════════════════════════

Symptôme : {description}
Framework : {symfony/laravel/php}
Mode : {worker/classic}

──────────────────────────────────────────────────────────────
ÉTAT DU SYSTÈME
──────────────────────────────────────────────────────────────
```

Executer les commandes de diagnostic :
```bash
# Statut du processus
ps aux | grep frankenphp

# Logs récents
docker logs frankenphp-app --tail 50
# ou : journalctl -u frankenphp --since "10 minutes ago"

# Validation du Caddyfile
frankenphp validate --config /etc/frankenphp/Caddyfile

# Utilisation mémoire
ps -o pid,rss,vsz -p $(pidof frankenphp)

# Extensions PHP
# `frankenphp php-cli -i` / `-m` exigent PHP 8.6+ : utiliser `php` dans les images Docker
php -m
```

### Étape 2 : Analyse de la cause racine

```
──────────────────────────────────────────────────────────────
DIAGNOSTIC
──────────────────────────────────────────────────────────────

| Vérification | Statut | Details |
|--------------|--------|---------|
| FrankenPHP en execution | {oui/non} | {pid, uptime} |
| Worker mode actif | {oui/non} | {nombre de threads} |
| Caddyfile valide | {oui/non} | {erreurs} |
| Mémoire stable | {oui/non} | {tendance RSS} |
| Intégration framework | {ok/en échec} | {Runtime/Octane} |
| Statut TLS | {ok/en échec} | {auto/proxy} |

──────────────────────────────────────────────────────────────
ARBRE DE DÉCISION
──────────────────────────────────────────────────────────────

Symptôme : {symptome}
  ├── Crash worker ? → Vérifier les erreurs PHP, mémoire, segfaults
  ├── Fuite mémoire ? → Définir max_requests, auditer l'état global
  ├── Erreur Caddyfile ? → Valider la syntaxe, vérifier l'ordre des directives
  ├── Échec TLS ? → Vérifier auto_https, configuration proxy
  ├── Problème framework ? → Vérifier l'installation Runtime/Octane
  └── Performance ? → Profiler le code, vérifier OPcache, benchmarker

Cause racine : {explication}
```

### Étape 3 : Resolution

```
──────────────────────────────────────────────────────────────
CORRECTIF
──────────────────────────────────────────────────────────────
```

Fournir :
1. **Correctif immédiat** -- Changements de configuration ou commandes pour résoudre maintenant
2. **Explication** -- Pourquoi cela s'est produit, comportement spécifique a FrankenPHP
3. **Prevention** -- Ajustement de configuration, alertes de monitoring

### Étape 4 : Vérification

```bash
# Vérifier que FrankenPHP est sain
frankenphp validate --config /etc/frankenphp/Caddyfile
curl -fsSLk http://localhost/healthz
ps -o pid,rss -p $(pidof frankenphp)
```

### Étape 5 : Rapport final

```
══════════════════════════════════════════════════════════════
RAPPORT DE DEBUG
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
RESUME
──────────────────────────────────────────────────────────────

| Element | Valeur |
|---------|--------|
| Symptôme | {symptome} |
| Cause racine | {cause} |
| Correctif applique | {correctif} |
| Statut | Résolu / Action nécessaire |

──────────────────────────────────────────────────────────────
PREVENTION
──────────────────────────────────────────────────────────────

- [ ] Ajouter une alerte de monitoring pour {condition}
- [ ] Ajuster {parametre} pour prévenir {probleme}
- [ ] Documenter le correctif pour référence @frankenphp-debug
```
