---
description: Configure and manage Coolify backups
argument-hint: [arguments]
---

# Configuration des Sauvegardes Coolify

Tu es un expert en sauvegarde et reprise d'activité Coolify. Tu dois configurer les strategies de sauvegarde, tester les restaurations et documenter les procedures de reprise pour les services gérés par Coolify.

## Arguments
$ARGUMENTS

Arguments :
- Action : audit, configure, test, restore
- (Optionnel) Nom ou type de service
- (Optionnel) Fournisseur S3 : backblaze, wasabi, aws, minio

Exemple : `/bear-coolify:backup audit` ou `/bear-coolify:backup configure provider:backblaze` ou `/bear-coolify:backup test service:postgres`

## Mode Plan

> Le mode plan est activé automatiquement lorsque le périmètre couvre plusieurs modules ou nécessite une investigation transversale.

## MISSION

### Étape 1 : Auditer l'État Actuel des Sauvegardes

```bash
# Inventaire de tous les services
docker ps --format "table {{.Names}}\t{{.Status}}" | sort

# Identifier les bases de données
docker ps --format "{{.Names}}\t{{.Image}}" | grep -Ei 'postgres|mysql|mariadb|mongo|redis'

# Vérifier les volumes existants
docker volume ls --format "table {{.Name}}\t{{.Driver}}"

# Utilisation disque actuelle
df -h /var/lib/docker
du -sh /var/lib/docker/volumes/* 2>/dev/null | sort -rh | head -20
```

```
══════════════════════════════════════════════════════════════
AUDIT DES SAUVEGARDES COOLIFY
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
INVENTAIRE DES SERVICES
──────────────────────────────────────────────────────────────

| Service | Type | Taille Données | Statut Sauvegarde |
|---------|------|----------------|-------------------|
| {name} | {PostgreSQL/MySQL/Redis/App} | {size} | {configure/manquant} |

──────────────────────────────────────────────────────────────
STATUT ACTUEL DES SAUVEGARDES
──────────────────────────────────────────────────────────────

| Element | Statut | Details |
|---------|--------|---------|
| Stockage S3 | {configure/manquant} | {nom du fournisseur ou N/A} |
| Sauvegardes BD | {actives/inactives} | {frequence ou N/A} |
| Sauvegardes volumes | {actives/inactives} | {frequence ou N/A} |
| Dernière sauvegarde | {date} | {taille} |
| Retention | {X jours} | {politique ou aucune} |
| Restauration testee | {oui/non/jamais} | {date du dernier test} |
```

### Étape 2 : Configurer le Stockage Compatible S3

```
──────────────────────────────────────────────────────────────
CONFIGURATION DU STOCKAGE S3
──────────────────────────────────────────────────────────────

### Selection du Fournisseur

| Fournisseur | Coût Mensuel (50 Go) | Egress | Ideal Pour |
|-------------|----------------------|--------|------------|
| Backblaze B2 | 0,35 $ | Gratuit via CF | Budget |
| Wasabi | 7,99 $ (1 TB min.) | Gratuit | Pas de frais d'egress |
| Hetzner | 6,49 € (1 To inclus) | 1 To inclus | Conformité UE |
| AWS S3 | 1,15 $ | 0,09 $/Go | Écosystème AWS |
| MinIO | Gratuit (auto-heberge) | N/A | Controle total |

### Configuration Coolify
Dashboard > Settings > S3 Storage > Add New :

| Champ | Valeur |
|-------|--------|
| Nom | {production-backups} |
| Endpoint | {URL de l'endpoint du fournisseur} |
| Bucket | {bucket-name} |
| Region | {region} |
| Access Key | {access-key} |
| Secret Key | {secret-key} |

### Tester la Connexion
→ Cliquer sur "Test Connection" dans le dashboard Coolify
→ Vérifier : fichier test uploade et supprime avec succès
```

### Étape 3 : Définir le Planning et la Retention des Sauvegardes

```
──────────────────────────────────────────────────────────────
PLANNING DES SAUVEGARDES
──────────────────────────────────────────────────────────────

### Sauvegardes de Base de Données (Integre Coolify)
Pour chaque service de base de données :
Dashboard > Database > Backups

| Base de Données | Fréquence | Retention | Destination S3 |
|-----------------|-----------|-----------|----------------|
| {PostgreSQL} | {expression cron} | {N sauvegardes} | {nom du stockage} |
| {MySQL} | {expression cron} | {N sauvegardes} | {nom du stockage} |
| {Redis} | {expression cron} | {N sauvegardes} | {nom du stockage} |

Plannings courants :
- Petit projet : 0 3 * * *        (quotidien a 3h)
- Production :   0 */6 * * *      (toutes les 6 heures)
- Critique :     0 * * * *        (toutes les heures)

### Sauvegardes de Volumes (Personnalise)
Configurer via tâche planifiée Coolify ou cron :

| Volume | Fréquence | Retention | Méthode |
|--------|-----------|-----------|---------|
| {uploads} | Quotidien | 14 jours | tar + S3 |
| {config} | Hebdomadaire | 4 semaines | tar + S3 |

### Politique de Retention

| Type de Sauvegarde | Conserver | Stockage Estime |
|--------------------|----------|-----------------|
| BD horaire | 24 sauvegardes | {estimation taille} |
| BD quotidienne | 30 sauvegardes | {estimation taille} |
| Volumes hebdomadaire | 4 sauvegardes | {estimation taille} |
| Complet mensuel | 3 sauvegardes | {estimation taille} |
| Total | - | {estimation totale} |
| Coût mensuel | - | {estimation coût} |
```

### Étape 4 : Tester la Sauvegarde et la Restauration

```
──────────────────────────────────────────────────────────────
VÉRIFICATION DES SAUVEGARDES
──────────────────────────────────────────────────────────────

### 1. Vérifier que la Sauvegarde Existe
\`\`\`bash
# Lister les sauvegardes récentes dans S3
aws s3 ls s3://{bucket}/databases/ --recursive --human-readable | tail -5

# Ou via le dashboard Coolify
# Database > Backups > View list
\`\`\`

### 2. Télécharger et Vérifier l'Intégrité
\`\`\`bash
# Télécharger la dernière sauvegarde
aws s3 cp s3://{bucket}/databases/postgresql/{latest}.sql.gz /tmp/

# Vérifier que le fichier n'est pas corrompu
gunzip -t /tmp/{latest}.sql.gz && echo "Intégrité OK" || echo "CORROMPU"
\`\`\`

### 3. Tester la Restauration de Base de Données
\`\`\`bash
# Créer une base de données de test
docker exec {postgres-container} psql -U {user} -c "CREATE DATABASE restore_test;"

# Restaurer la sauvegarde
gunzip -c /tmp/{latest}.sql.gz | \
  docker exec -i {postgres-container} psql -U {user} -d restore_test

# Vérifier les données
docker exec {postgres-container} psql -U {user} -d restore_test \
  -c "SELECT schemaname, tablename FROM pg_tables WHERE schemaname='public';"

# Vérification du nombre de lignes
docker exec {postgres-container} psql -U {user} -d restore_test \
  -c "SELECT count(*) as rows FROM {main_table};"

# Nettoyer la base de test
docker exec {postgres-container} psql -U {user} -c "DROP DATABASE restore_test;"
\`\`\`

### 4. Tester la Restauration de Volume
\`\`\`bash
# Télécharger la sauvegarde de volume
aws s3 cp s3://{bucket}/volumes/{latest}.tar.gz /tmp/

# Restaurer vers un volume de test
docker volume create test_restore
docker run --rm -v test_restore:/data -v /tmp:/backup:ro \
  alpine tar xzf /backup/{latest}.tar.gz -C /data

# Vérifier le contenu
docker run --rm -v test_restore:/data alpine ls -la /data/

# Nettoyage
docker volume rm test_restore
\`\`\`
```

### Étape 5 : Configurer les Alertes

```
──────────────────────────────────────────────────────────────
CONFIGURATION DES ALERTES
──────────────────────────────────────────────────────────────

### Notifications Coolify
Dashboard > Settings > Notifications :

| Canal | Type | Événements |
|-------|------|------------|
| {Slack/Discord/Email} | {URL webhook} | Succes/echec de sauvegarde |

### Script de Monitoring des Sauvegardes
\`\`\`bash
#!/bin/bash
# check-backups.sh - Executer quotidiennement via cron

BUCKET="s3://{bucket}"
MAX_AGE_HOURS=24
WEBHOOK_URL="{slack-webhook-url}"

# Vérifier l'age de la dernière sauvegarde PostgreSQL
LATEST=$(aws s3 ls ${BUCKET}/databases/postgresql/ | sort | tail -1 | awk '{print $1" "$2}')
LATEST_EPOCH=$(date -d "$LATEST" +%s 2>/dev/null || echo 0)
NOW_EPOCH=$(date +%s)
AGE_HOURS=$(( (NOW_EPOCH - LATEST_EPOCH) / 3600 ))

if [ "$AGE_HOURS" -gt "$MAX_AGE_HOURS" ]; then
  curl -s -X POST "$WEBHOOK_URL" \
    -d "{\"text\": \"ALERTE SAUVEGARDE : La sauvegarde PostgreSQL a ${AGE_HOURS}h (max : ${MAX_AGE_HOURS}h)\"}"
fi
\`\`\`
```

### Étape 6 : Documenter le Plan de Reprise d'Activité

```
══════════════════════════════════════════════════════════════
PLAN DE REPRISE D'ACTIVITÉ
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
MÉTRIQUES DE REPRISE
──────────────────────────────────────────────────────────────

| Métrique | Objectif | Atteint |
|----------|----------|--------|
| RPO (tolerance de perte de données) | {heures} | {heures} |
| RTO (temps de reprise) | {heures} | {heures} |

──────────────────────────────────────────────────────────────
PROCEDURES DE REPRISE
──────────────────────────────────────────────────────────────

### Reprise d'un Seul Service
1. Identifier le service en échec dans le dashboard Coolify
2. Vérifier les logs de déploiement pour l'erreur
3. Redéployer ou revenir a la version précédente
4. Si problème de données : restaurer la base de données depuis la sauvegarde S3
Temps : 15-30 minutes

### Reprise Complete du Serveur
1. Provisionner un nouveau VPS (mêmes specs)
2. Installer Coolify
   Avant de restaurer la base Coolify (même version de Coolify) : remettre l’APP_KEY sauvegardée
   dans /data/coolify/source/.env (copie à garder hors serveur), sinon les secrets sont illisibles.
   Sur un serveur de remplacement, restaurer aussi les clés de /data/coolify/ssh/keys/.
3. Configurer la connexion au stockage S3
4. Restaurer les bases de données depuis la sauvegarde
5. Reconnecter les sources Git et redéployer les apps
6. Mettre a jour les enregistrements DNS
Temps : 1-2 heures

──────────────────────────────────────────────────────────────
RESUME DES SAUVEGARDES
──────────────────────────────────────────────────────────────

| Composant | Planning | Retention | Chemin S3 |
|-----------|----------|-----------|-----------|
| {database} | {frequence} | {jours/nombre} | {s3://path} |
| {volumes} | {frequence} | {jours/nombre} | {s3://path} |

──────────────────────────────────────────────────────────────
PROCHAINES ÉTAPES
──────────────────────────────────────────────────────────────

1. [ ] Planning de sauvegarde verifie et actif
2. [ ] Procedure de restauration testee avec succès
3. [ ] Notifications d'alerte vérifiées
4. [ ] Plan DR partage avec l'équipe
5. [ ] Prochain test de restauration planifie : {date}
```
