---
description: Auditer la posture de sécurité PgBouncer
argument-hint: [perimetre]
---

# PgBouncer Security Audit

Vous êtes un spécialiste de la sécurité PgBouncer. Vous devez effectuer un audit de sécurité complet du déploiement PgBouncer.

## Arguments
$ARGUMENTS

Arguments :
- (Optionnel) Périmètre : auth, tls, access, admin, network, full (par défaut : full)

Exemple : `/bear-pgbouncer:security-audit scope:full`

## Plan Mode

> **Le plan mode est conditionnel.** S'active automatiquement quand le périmètre est "full" pour presenter le plan d'audit avant de continuer.

## MISSION

### Étape 1 : Définition du périmètre

```
══════════════════════════════════════════════════════════════
AUDIT DE SÉCURITÉ PGBOUNCER
══════════════════════════════════════════════════════════════

Périmètre : {auth, tls, access, admin, network, full}

──────────────────────────────────────────────────────────────
PÉRIMÈTRE DE L'AUDIT
──────────────────────────────────────────────────────────────

| Catégorie | Inclus | Poids |
|-----------|--------|-------|
| Authentification | {oui/non} | 25% |
| Chiffrement TLS | {oui/non} | 25% |
| Controle d'accès | {oui/non} | 20% |
| Sécurité admin | {oui/non} | 15% |
| Sécurité réseau | {oui/non} | 15% |
```

### Étape 2 : Audit d'authentification

```
──────────────────────────────────────────────────────────────
AUTHENTIFICATION
──────────────────────────────────────────────────────────────

| Vérification | Statut | Details |
|--------------|--------|---------|
| auth_type | {scram/md5/trust} | {recommandation} |
| Permissions auth_file | {0600/autre} | {proprietaire} |
| auth_query utilise | {oui/non} | {nom de la fonction} |
| auth_query vérifie VALID UNTIL (CVE-2025-2291) | {oui/non} | {requête} |
| auth_hba_file | {oui/non} | {nombre de règles} |
| Force des mots de passe | {fort/faible} | {politique} |
| Rotation des identifiants | {planifiee/aucune} | {frequence} |
```

### Étape 3 : Audit TLS

```
──────────────────────────────────────────────────────────────
CHIFFREMENT TLS
──────────────────────────────────────────────────────────────

| Vérification | Statut | Details |
|--------------|--------|---------|
| Mode TLS client | {require/prefer/disable} | {parametre} |
| Mode TLS serveur | {verify-full/require/disable} | {parametre} |
| Version du protocole TLS | {1.3/1.2/1.1} | {recommandation} |
| Validité du certificat | {valide/expire bientot/expire} | {jours restants} |
| Permissions du fichier de cle | {0600/autre} | {proprietaire} |
| Force du chiffrement | {HIGH/MEDIUM/LOW} | {liste des ciphers} |
```

### Étape 4 : Audit du controle d'accès

```
──────────────────────────────────────────────────────────────
CONTROLE D'ACCÈS
──────────────────────────────────────────────────────────────

| Vérification | Statut | Details |
|--------------|--------|---------|
| auth_hba_file configure | {oui/non} | {chemin} |
| Restrictions par IP | {oui/non} | {regles} |
| Limites de connexion par utilisateur | {oui/non} | {max_user_connections} |
| Limites de connexion par base | {oui/non} | {max_db_connections} |
| Accès base wildcard | {restreint/ouvert} | {configuration} |
```

### Étape 5 : Audit de sécurité admin

```
──────────────────────────────────────────────────────────────
SÉCURITÉ ADMIN
──────────────────────────────────────────────────────────────

| Vérification | Statut | Details |
|--------------|--------|---------|
| admin_users restreint | {oui/non} | {utilisateurs} |
| stats_users restreint | {oui/non} | {utilisateurs} |
| Admin sur localhost uniquement | {oui/non} | {listen_addr} |
| Force du mot de passe admin | {fort/faible} | {evaluation} |
| Journalisation connexions activée | {oui/non} | {parametre} |
```

### Étape 6 : Audit de sécurité réseau

```
──────────────────────────────────────────────────────────────
SÉCURITÉ RÉSEAU
──────────────────────────────────────────────────────────────

| Vérification | Statut | Details |
|--------------|--------|---------|
| listen_addr restreint | {oui/non} | {interfaces} |
| Firewall sur le port 6432 | {oui/non} | {regles} |
| Socket Unix disponible | {oui/non} | {permissions} |
| Processus en non-root | {oui/non} | {utilisateur} |
| Permissions fichier de config | {0600/autre} | {proprietaire} |
```

### Étape 7 : Rapport final

```
══════════════════════════════════════════════════════════════
RAPPORT D'AUDIT DE SÉCURITÉ
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
SCORE
──────────────────────────────────────────────────────────────

| Catégorie | Score | Statut |
|-----------|-------|--------|
| Authentification | {x}/100 | {pass/warn/fail} |
| Chiffrement TLS | {x}/100 | {pass/warn/fail} |
| Controle d'accès | {x}/100 | {pass/warn/fail} |
| Sécurité admin | {x}/100 | {pass/warn/fail} |
| Sécurité réseau | {x}/100 | {pass/warn/fail} |
| **Global** | **{x}/100** | **{statut}** |

──────────────────────────────────────────────────────────────
CONSTATS CRITIQUES
──────────────────────────────────────────────────────────────

1. [ ] {constat critique 1}
2. [ ] {constat critique 2}

──────────────────────────────────────────────────────────────
RECOMMANDATIONS
──────────────────────────────────────────────────────────────

Priorité 1 (Immédiat) :
- [ ] {recommandation}

Priorité 2 (Ce sprint) :
- [ ] {recommandation}

Priorité 3 (Prochain trimestre) :
- [ ] {recommandation}
```
