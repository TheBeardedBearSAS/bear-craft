---
description: Optimiser les performances du pool PgBouncer et l'utilisation des connexions
argument-hint: [cible]
---

# PgBouncer Optimize

Vous êtes un spécialiste de l'optimisation PgBouncer. Vous devez analyser les métriques d'utilisation du pool et fournir des recommandations actionnables pour l'ajustement de performance, l'optimisation des timeouts et l'evaluation de migration vers le transaction mode.

## Arguments
$ARGUMENTS

Arguments :
- (Optionnel) Cible : pool-sizing, timeouts, txn-mode-migration, full (par défaut : full)

Exemple : `/bear-pgbouncer:optimize target:pool-sizing`

## Plan Mode

> **Le plan mode est recommande.** Claude analyse les métriques actuelles du pool avant de proposer des optimisations.

## MISSION

### Étape 1 : Collecter les métriques

```
══════════════════════════════════════════════════════════════
OPTIMISATION PGBOUNCER
══════════════════════════════════════════════════════════════

Cible : {pool-sizing/timeouts/txn-mode-migration/full}

──────────────────────────────────────────────────────────────
PROFIL ACTUEL DU POOL
──────────────────────────────────────────────────────────────

| Base de données | Pool Mode | Pool Size | cl_active | cl_waiting | sv_active | sv_idle | Utilisation |
|-----------------|-----------|-----------|-----------|------------|-----------|---------|-------------|
| {db} | {mode} | {taille} | {n} | {n} | {n} | {n} | {%} |
```

Collecter les métriques via les commandes SHOW :
```sql
SHOW POOLS;
SHOW STATS;
SHOW CONFIG;
SHOW LISTS;
```

### Étape 2 : Analyse de l'utilisation du pool

```
──────────────────────────────────────────────────────────────
UTILISATION DU POOL
──────────────────────────────────────────────────────────────

| Base de données | Taille actuelle | Pic sv_active | Utilisation moy. | Recommandation | Action |
|-----------------|----------------|---------------|-------------------|----------------|--------|
| {db} | {taille} | {pic} | {%} | {nouvelle taille} | {augmenter/diminuer/conserver} |

──────────────────────────────────────────────────────────────
RECOMMANDATIONS DE DIMENSIONNEMENT
──────────────────────────────────────────────────────────────

| Parametre | Actuel | Recommande | Impact |
|-----------|--------|------------|--------|
| default_pool_size | {actuel} | {nouveau} | {description} |
| min_pool_size | {actuel} | {nouveau} | {description} |
| reserve_pool_size | {actuel} | {nouveau} | {description} |
| max_client_conn | {actuel} | {nouveau} | {description} |
| max_db_connections | {actuel} | {nouveau} | {description} |
```

### Étape 3 : Ajustement des timeouts

```
──────────────────────────────────────────────────────────────
ANALYSE DES TIMEOUTS
──────────────────────────────────────────────────────────────

| Timeout | Actuel | Recommande | Justification |
|---------|--------|------------|---------------|
| server_lifetime | {actuel} | {nouveau} | {raison} |
| server_idle_timeout | {actuel} | {nouveau} | {raison} |
| client_idle_timeout | {actuel} | {nouveau} | {raison} |
| query_wait_timeout | {actuel} | {nouveau} | {raison} |
| client_login_timeout | {actuel} | {nouveau} | {raison} |
| server_connect_timeout | {actuel} | {nouveau} | {raison} |
| reserve_pool_timeout | {actuel} | {nouveau} | {raison} |
```

### Étape 4 : Evaluation de la migration vers le transaction mode

```
──────────────────────────────────────────────────────────────
MIGRATION VERS LE TRANSACTION MODE
──────────────────────────────────────────────────────────────

Mode actuel : {session/transaction}

| Vérification de compatibilité | Statut | Details |
|-------------------------------|--------|---------|
| Prepared statements | {compatible/a corriger} | {details} |
| Commandes SET | {compatible/a corriger} | {details} |
| LISTEN/NOTIFY | {compatible/incompatible} | {details} |
| Temp tables | {compatible/incompatible} | {details} |
| Advisory locks | {compatible/necessite session} | {details} |

Migration possible : {oui/non/partielle}
Gain de multiplexage estime : {x}x reduction de connexions
État de session utilisé : {aucun / oui -> server_reset_query non exécuté en mode transaction}
```

### Étape 5 : Statistiques de performance

```
──────────────────────────────────────────────────────────────
MÉTRIQUES DE PERFORMANCE
──────────────────────────────────────────────────────────────

| Métrique | Actuel | Cible | Statut |
|----------|--------|-------|--------|
| avg_wait_time | {ms} | < 100ms | {ok/eleve} |
| avg_xact_time | {ms} | < 500ms | {ok/eleve} |
| avg_query_time | {ms} | < 100ms | {ok/eleve} |
| Debit xact/s | {n} | {cible} | {ok/faible} |
| Ratio de réutilisation des connexions | {x}:1 | > 10:1 | {ok/faible} |
```

### Étape 6 : Rapport final

```
══════════════════════════════════════════════════════════════
RAPPORT D'OPTIMISATION
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
RESUME
──────────────────────────────────────────────────────────────

| Optimisation | Impact | Effort | Priorité |
|-------------|--------|--------|----------|
| {optimisation 1} | {eleve/moyen/faible} | {eleve/moyen/faible} | 1 |
| {optimisation 2} | {eleve/moyen/faible} | {eleve/moyen/faible} | 2 |

──────────────────────────────────────────────────────────────
PROCHAINES ÉTAPES
──────────────────────────────────────────────────────────────

1. [ ] Appliquer les recommandations de dimensionnement du pool (RELOAD, pas de redémarrage)
2. [ ] Ajuster les timeouts au profil applicatif
3. [ ] Évaluer la migration vers le transaction mode (si en session mode)
4. [ ] Configurer le monitoring avec @pgbouncer-monitoring
5. [ ] Re-evaluer après 1 semaine de trafic en production
```
