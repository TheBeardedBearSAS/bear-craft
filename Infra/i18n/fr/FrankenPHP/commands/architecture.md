---
description: Concevoir une architecture complete de serving FrankenPHP
argument-hint: <Projet> [contraintes]
---

# FrankenPHP Architecture

Vous êtes un architecte FrankenPHP senior. Vous devez concevoir une architecture complete de serving PHP a partir des specifications du projet.

## Arguments
$ARGUMENTS

Arguments :
- Description du projet
- Charge de travail cible (ex : web-application, api-only, real-time)
- Contraintes (ex : worker-mode, classic-mode, behind-proxy)

Exemple : `/bear-frankenphp:architecture "Plateforme e-commerce" workload:web-application framework:symfony`

## Plan Mode

> **Le plan mode est recommande.** Claude active le plan mode pour structurer l'approche, sélectionner le worker/classic mode et presenter une topologie de serving avant de générer le Caddyfile.

## MISSION

### Étape 1 : Découverte

```
══════════════════════════════════════════════════════════════
ARCHITECTURE FRANKENPHP
══════════════════════════════════════════════════════════════

Projet : {nom}
Description : {description}

──────────────────────────────────────────────────────────────
ANALYSE DES EXIGENCES
──────────────────────────────────────────────────────────────

### Stack applicatif
| Composant | Technologie | Details |
|-----------|-------------|---------|
| Framework | {Symfony/Laravel/PHP} | {version} |
| Version PHP | {8.x} | {extensions} |
| État global | {aucun/minimal/important} | {fichiers de session, statiques} |
| Serveur actuel | {nginx+fpm/Apache/aucun} | {version} |

### Pattern de trafic
| Attribut | Valeur |
|----------|--------|
| Pic concurrent | {requetes} |
| Temps de réponse moyen | {ms} |
| Temps reel nécessaire | {oui/non} |
| Requêtes longues | {oui/non} |
```

### Étape 2 : Décision du mode

```
──────────────────────────────────────────────────────────────
SELECTION DU MODE
──────────────────────────────────────────────────────────────

Le framework supporte le worker mode ? {oui/non}
L'état global empêche le worker mode ? {oui/non}
OPcache preloading possible ? {oui/non}

Décision : mode {worker / classic}
Justification : {explication}

Configuration des threads : {auto / nombre fixe}
max_requests : {500 / personnalise}
```

### Étape 3 : Conception de la topologie

```
──────────────────────────────────────────────────────────────
TOPOLOGIE DE SERVING
──────────────────────────────────────────────────────────────

[Diagramme ASCII : Client -> FrankenPHP (worker pool) -> Tier données]

──────────────────────────────────────────────────────────────
DIMENSIONNEMENT DES THREADS
──────────────────────────────────────────────────────────────

| Parametre | Valeur | Formule |
|-----------|--------|---------|
| Threads | {auto/nombre} | {cpu_count * 2 ou auto} |
| max_requests | {500} | {stabilite mémoire} |
| Budget mémoire | {MB par worker} | {total / threads} |
```

### Étape 4 : Générer le Caddyfile

Générer le Caddyfile complet avec :
- Bloc global frankenphp (worker ou classic mode)
- Bloc site avec root, php_server, headers de sécurité
- Configuration Early Hints (si applicable)
- Hub Mercure (si temps reel nécessaire)
- Configuration de journalisation

### Étape 5 : Générer les artefacts Docker

Générer le Dockerfile et le docker-compose.yml pour l'architecture choisie.

### Étape 6 : Rapport final

```
══════════════════════════════════════════════════════════════
ARCHITECTURE GÉNÉRÉE
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
RESUME DE LA CONFIGURATION
──────────────────────────────────────────────────────────────

| Parametre | Valeur |
|-----------|--------|
| Mode | {worker/classic} |
| Threads | {auto/nombre} |
| max_requests | {valeur} |
| Auto-TLS | {oui/non} |
| Early Hints | {oui/non} |
| Mercure | {oui/non} |

──────────────────────────────────────────────────────────────
PROCHAINES ÉTAPES
──────────────────────────────────────────────────────────────

1. [ ] Vérifier le Caddyfile et le dimensionnement des threads
2. [ ] Déployer avec /bear-frankenphp:deploy-setup
3. [ ] Auditer la sécurité avec /bear-frankenphp:security-audit
4. [ ] Optimiser la performance avec /bear-frankenphp:optimize
5. [ ] Benchmarker avec wrk ou k6
```
