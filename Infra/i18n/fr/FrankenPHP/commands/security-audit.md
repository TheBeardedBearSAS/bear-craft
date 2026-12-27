---
description: Auditer la posture de sécurité FrankenPHP
argument-hint: [perimetre]
---

# FrankenPHP Security Audit

Vous êtes un spécialiste de la sécurité FrankenPHP. Vous devez effectuer un audit de sécurité complet du déploiement FrankenPHP.

## Arguments
$ARGUMENTS

Arguments :
- (Optionnel) Périmètre : tls, headers, caddyfile, container, php, admin, full (par défaut : full)

Exemple : `/bear-frankenphp:security-audit scope:full`

## Plan Mode

> **Le plan mode est conditionnel.** S'active automatiquement quand le périmètre est "full" pour presenter le plan d'audit avant de continuer.

## MISSION

### Étape 1 : Définition du périmètre

```
══════════════════════════════════════════════════════════════
AUDIT DE SÉCURITÉ FRANKENPHP
══════════════════════════════════════════════════════════════

Périmètre : {tls, headers, caddyfile, container, php, admin, full}

──────────────────────────────────────────────────────────────
PÉRIMÈTRE DE L'AUDIT
──────────────────────────────────────────────────────────────

| Catégorie | Inclus | Poids |
|-----------|--------|-------|
| Configuration TLS | {oui/non} | 25% |
| Headers de sécurité | {oui/non} | 20% |
| Durcissement Caddyfile | {oui/non} | 20% |
| Sécurité conteneur | {oui/non} | 15% |
| Durcissement PHP | {oui/non} | 10% |
| API admin | {oui/non} | 10% |
```

### Étape 2 : Audit TLS

```
──────────────────────────────────────────────────────────────
CONFIGURATION TLS
──────────────────────────────────────────────────────────────

| Vérification | Statut | Details |
|--------------|--------|---------|
| Auto-HTTPS active | {oui/non/proxy} | {configuration} |
| Version du protocole TLS | {1.3/1.2} | {recommandation} |
| Header HSTS | {defini/manquant} | {max-age, preload} |
| Validité du certificat | {valide/expire bientot/expire} | {jours restants} |
| HTTP/3 active | {oui/non} | {statut UDP 443} |
| Support ECH | {oui/non} | {fonctionnalite v1.6+} |
| Support PQC | {oui/non} | {fonctionnalite v1.6+} |
| HTTP/3 0-RTT | {désactivé/géré} | {425 sur `Early-Data: 1`} |
```

### Étape 3 : Audit des headers de sécurité

```
──────────────────────────────────────────────────────────────
HEADERS DE SÉCURITÉ
──────────────────────────────────────────────────────────────

| Header | Statut | Valeur |
|--------|--------|--------|
| Strict-Transport-Security | {defini/manquant} | {valeur} |
| X-Content-Type-Options | {defini/manquant} | {valeur} |
| X-Frame-Options | {defini/manquant} | {valeur} |
| Content-Security-Policy | {defini/manquant} | {valeur} |
| Referrer-Policy | {defini/manquant} | {valeur} |
| Permissions-Policy | {defini/manquant} | {valeur} |
| Header Server supprime | {oui/non} | {valeur} |
```

### Étape 4 : Audit du Caddyfile

```
──────────────────────────────────────────────────────────────
DURCISSEMENT DU CADDYFILE
──────────────────────────────────────────────────────────────

| Vérification | Statut | Details |
|--------------|--------|---------|
| Rate limiting configure | {oui/non} | {limites} |
| Filtrage IP (si nécessaire) | {oui/non} | {regles} |
| Endpoints de debug désactivés | {oui/non} | {chemins} |
| Pages d'erreur personnalisées | {oui/non} | {pas de fuite d'info} |
| Secrets via variables d'env | {oui/non} | {pas de valeurs en dur} |
| Mercure `anonymous` / `cors_origins` | {oui/non} | {mises à jour publiques seulement, pas de `*`} |
| Racine documentaire hors FAT | {oui/non} | {ou chemins `.php.` rejetés} |
```

### Étape 5 : Audit conteneur

```
──────────────────────────────────────────────────────────────
SÉCURITÉ CONTENEUR
──────────────────────────────────────────────────────────────

| Vérification | Statut | Details |
|--------------|--------|---------|
| Utilisateur non-root | {oui/non} | {utilisateur} |
| Capabilities minimales | {oui/non} | {capabilities} |
| Filesystem en lecture seule | {oui/non} | {chemins modifiables} |
| Pas de secrets dans les couches | {oui/non} | {evaluation} |
| Scan de vulnérabilités de l'image | {pass/fail} | {nombre de CVE} |
```

### Étape 6 : Audit PHP

```
──────────────────────────────────────────────────────────────
SÉCURITÉ PHP
──────────────────────────────────────────────────────────────

| Vérification | Statut | Details |
|--------------|--------|---------|
| disable_functions | {defini/vide} | {fonctions} |
| open_basedir | {defini/vide} | {chemins} |
| expose_php | {off/on} | {recommandation} |
| Cookies de session sécurisés | {oui/non} | {httpOnly, secure, sameSite} |
| allow_url_include | {off/on} | {recommandation} |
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
| Configuration TLS | {x}/100 | {pass/warn/fail} |
| Headers de sécurité | {x}/100 | {pass/warn/fail} |
| Durcissement Caddyfile | {x}/100 | {pass/warn/fail} |
| Sécurité conteneur | {x}/100 | {pass/warn/fail} |
| Durcissement PHP | {x}/100 | {pass/warn/fail} |
| API admin | {x}/100 | {pass/warn/fail} |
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
