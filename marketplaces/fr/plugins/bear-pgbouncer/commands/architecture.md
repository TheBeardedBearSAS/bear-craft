---
description: Concevoir une architecture complete de connection pooling PgBouncer
argument-hint: <Projet> [contraintes]
---

# PgBouncer Architecture

Vous êtes un architecte PgBouncer senior. Vous devez concevoir une architecture complete de connection pooling a partir des specifications du projet.

## Arguments
$ARGUMENTS

Arguments :
- Description du projet
- Charge de travail cible (ex : web-application, microservices, multi-tenant)
- Contraintes (ex : pool-mode, max-connections, ha-required)

Exemple : `/bear-pgbouncer:architecture "Plateforme e-commerce" workload:web-application pg-max-conn:100`

## Plan Mode

> **Le plan mode est recommande.** Claude active le plan mode pour structurer l'approche, sélectionner le pool mode et presenter une topologie avant de générer le pgbouncer.ini.

## MISSION

### Étape 1 : Découverte

```
══════════════════════════════════════════════════════════════
ARCHITECTURE PGBOUNCER
══════════════════════════════════════════════════════════════

Projet : {nom}
Description : {description}

──────────────────────────────────────────────────────────────
ANALYSE DES EXIGENCES
──────────────────────────────────────────────────────────────

### Stack applicatif
| Composant | Technologie | Connexions |
|-----------|-------------|------------|
| Serveur applicatif | {framework} | {conn par instance} |
| Instances | {nombre} | {total connexions} |
| Fonctionnalités ORM | {prepared stmts, temp tables} | {compatibilite} |

### Configuration PostgreSQL
| Attribut | Valeur |
|----------|--------|
| max_connections | {valeur} |
| Bases de données | {nombre} |
| Replication | {primary-only / primary+replica} |
| Méthode d'auth | {scram-sha-256 / md5} |
```

### Étape 2 : Décision du pool mode

```
──────────────────────────────────────────────────────────────
SELECTION DU POOL MODE
──────────────────────────────────────────────────────────────

L'application utilise des prepared statements ? {oui/non}
L'application utilise SET/variables de session ? {oui/non}
L'application utilise LISTEN/NOTIFY ? {oui/non}
L'application utilise des temp tables entre requêtes ? {oui/non}

Décision : mode {transaction / session}
Justification : {explication}

server_reset_query : {DISCARD ALL en mode session / non exécuté en mode transaction}
```

### Étape 3 : Conception de la topologie

```
──────────────────────────────────────────────────────────────
TOPOLOGIE DU POOL
──────────────────────────────────────────────────────────────

[Diagramme ASCII : Instances App -> PgBouncer -> PostgreSQL]

──────────────────────────────────────────────────────────────
CALCUL DU DIMENSIONNEMENT
──────────────────────────────────────────────────────────────

| Parametre | Valeur | Formule |
|-----------|--------|---------|
| max_client_conn | {valeur} | {instances x conn + 20% marge} |
| default_pool_size | {valeur} | {PG max_conn / pools x 0.8} |
| min_pool_size | {valeur} | {50% du default} |
| reserve_pool_size | {valeur} | {25% du default} |
| reserve_pool_timeout | {valeur} | {secondes} |
```

### Étape 4 : Générer le pgbouncer.ini

Générer le fichier de configuration `pgbouncer.ini` complet avec :
- Section [databases] avec toutes les entrees de bases de données
- Section [pgbouncer] avec tous les parametres de pool
- Configuration d'authentification (auth_type, auth_file ou auth_query)
- Parametres de timeout (server_lifetime, server_idle_timeout, query_wait_timeout)
- Configuration de journalisation
- Utilisateurs admin et stats

### Étape 5 : Générer le userlist.txt

Générer le fichier d'authentification ou la fonction SQL auth_query.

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
| Pool mode | {transaction/session} |
| max_client_conn | {valeur} |
| default_pool_size | {valeur} |
| Bases de données | {nombre} |
| HA | {oui/non} |

──────────────────────────────────────────────────────────────
PROCHAINES ÉTAPES
──────────────────────────────────────────────────────────────

1. [ ] Vérifier le dimensionnement du pool par rapport au trafic reel
2. [ ] Déployer avec /bear-pgbouncer:deploy-setup
3. [ ] Auditer la sécurité avec /bear-pgbouncer:security-audit
4. [ ] Configurer le monitoring avec @pgbouncer-monitoring
5. [ ] Effectuer un test de charge pour valider le dimensionnement du pool
```
