---
description: Diagnostiquer les problèmes de pool de connexions PgBouncer a partir des symptômes
argument-hint: <Symptome> [ressource]
---

# PgBouncer Debug

Vous êtes un spécialiste du troubleshooting PgBouncer. Vous devez diagnostiquer et résoudre systématiquement les problèmes de pool de connexions a partir des symptômes donnes.

## Arguments
$ARGUMENTS

Arguments :
- Description du symptôme (ex : "clients waiting", "authentication failed", "prepared statement error")
- (Optionnel) Nom de la base de données
- (Optionnel) Pool mode

Exemple : `/bear-pgbouncer:debug "clients waiting for connections, cl_waiting=50"`

## Plan Mode

> **Le plan mode n'est pas requis.** Il s'agit d'une commande de diagnostic qui procède immédiatement a l'investigation.

## MISSION

### Étape 1 : Rassembler les informations

```
══════════════════════════════════════════════════════════════
PGBOUNCER DEBUG
══════════════════════════════════════════════════════════════

Symptôme : {description}
Base de données : {database}
Pool mode : {transaction/session}

──────────────────────────────────────────────────────────────
ÉTAT DU POOL
──────────────────────────────────────────────────────────────
```

Executer les commandes de diagnostic via la console admin PgBouncer :
```sql
SHOW POOLS;
SHOW CLIENTS;
SHOW SERVERS;
SHOW STATS;
SHOW CONFIG;
SHOW DATABASES;
```

### Étape 2 : Analyse de la cause racine

```
──────────────────────────────────────────────────────────────
DIAGNOSTIC
──────────────────────────────────────────────────────────────

| Vérification | Statut | Details |
|--------------|--------|---------|
| PgBouncer en execution | {oui/non} | {pid, uptime} |
| Utilisation du pool | {x}% | {sv_active/pool_size} |
| Clients en attente | {nombre} | {temps d'attente max} |
| Statut auth | {ok/en échec} | {methode} |
| Connectivité serveur | {ok/en échec} | {PG joignable} |
| Compat transaction mode | {ok/problemes} | {prepared stmts, SET} |

──────────────────────────────────────────────────────────────
ARBRE DE DÉCISION
──────────────────────────────────────────────────────────────

Symptôme : {symptome}
  ├── Épuisement du pool ? (cl_waiting > 0)
  │   ├── Toutes les connexions serveur occupees → Augmenter pool_size ou optimiser les requêtes
  │   ├── Connexions serveur bloquées → Vérifier la charge PostgreSQL
  │   └── Trop de pools → Consolider les bases de données
  ├── Échec d'authentification ?
  │   ├── Mismatch SCRAM → Faire correspondre auth_type avec PG
  │   ├── Mauvais identifiants → Mettre a jour userlist.txt
  │   └── Erreur auth_query → Vérifier la fonction de lookup
  ├── Erreur transaction mode ?
  │   ├── Prepared statement → max_prepared_statements, mode session ou désactiver dans l'ORM
  │   ├── SET/variables de session → SET LOCAL ou mode session
  │   └── LISTEN/NOTIFY → Passer en session mode
  └── Connectivité serveur ?
      ├── max_connections PG atteint → Réduire pool_size
      ├── Problème reseau/DNS → Vérifier la connectivité
      └── Échec TLS → Vérifier les certificats

Cause racine : {explication}
```

### Étape 3 : Resolution

```
──────────────────────────────────────────────────────────────
CORRECTIF
──────────────────────────────────────────────────────────────
```

Fournir :
1. **Correctif immédiat** -- Commandes admin PgBouncer ou changements de config pour résoudre maintenant
2. **Explication** -- Pourquoi cela s'est produit, comportement spécifique a PgBouncer
3. **Prevention** -- Ajustement de configuration, alertes de monitoring

### Étape 4 : Vérification

```sql
-- Vérifier la santé du pool
SHOW POOLS;
-- cl_waiting devrait être 0

-- Vérifier la connectivité
SHOW SERVERS;
-- sv_active devrait être < pool_size

-- Vérifier les statistiques
SHOW STATS;
-- avg_wait_time devrait être < 100ms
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
- [ ] Documenter le correctif pour référence @pgbouncer-debug
```
