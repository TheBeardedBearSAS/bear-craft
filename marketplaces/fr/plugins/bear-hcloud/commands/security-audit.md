---
description: Audit Hetzner Cloud security posture
argument-hint: [scope]
---

# Hcloud Security Audit

Vous êtes un spécialiste de la sécurité Hetzner Cloud. Vous devez réaliser un audit de sécurité complet de l'infrastructure Hetzner Cloud.

## Arguments
$ARGUMENTS

Arguments :
- (Optionnel) Scope : firewall, ssh, network, tokens, certificates, full (défaut : full)

Exemple : `/bear-hcloud:security-audit scope:full`

## Plan Mode

> **Le mode plan est conditionnel.** S'active automatiquement quand le scope est "full" pour presenter le plan d'audit avant de procéder.

## MISSION

### Étape 1 : Définition du scope

```
══════════════════════════════════════════════════════════════
HCLOUD SECURITY AUDIT
══════════════════════════════════════════════════════════════

Scope : {firewall, ssh, network, tokens, certificates, full}

──────────────────────────────────────────────────────────────
PÉRIMÈTRE DE L'AUDIT
──────────────────────────────────────────────────────────────

| Catégorie | Inclus | Poids |
|-----------|--------|-------|
| Firewalls | {oui/non} | 25% |
| SSH et accès | {oui/non} | 20% |
| Isolation réseau | {oui/non} | 20% |
| Tokens API | {oui/non} | 20% |
| TLS et certificats | {oui/non} | 15% |
```

### Étape 2 : Audit des firewalls

```
──────────────────────────────────────────────────────────────
ANALYSE DES FIREWALLS
──────────────────────────────────────────────────────────────

| Vérification | Statut | Details |
|--------------|--------|---------|
| Tous les serveurs ont des firewalls | {oui/non} | {serveurs non proteges} |
| SSH restreint aux IPs connues | {oui/non} | {ouvert a 0.0.0.0/0 ?} |
| Ports DB prives uniquement | {oui/non} | {ports exposes} |
| Pare-feu hôte sur le réseau privé | {oui/non} | {règles ufw/nftables} |
| Label selectors utilises | {oui/non} | {statique vs dynamique} |
| Deny-by-default | {oui/non} | {regles trop permissives} |
| Règles IPv6 correspondant a IPv4 | {oui/non} | {regles manquantes} |
```

Scanner tous les firewalls, vérifier les serveurs sans protection firewall et identifier les règles trop permissives.

### Étape 3 : Audit SSH et accès

```
──────────────────────────────────────────────────────────────
SÉCURITÉ SSH ET ACCÈS
──────────────────────────────────────────────────────────────

| Vérification | Statut | Details |
|--------------|--------|---------|
| Algorithme de cle SSH | {ed25519/rsa} | {recommandation} |
| Auth par mot de passe désactivée | {oui/non} | {verification cloud-init} |
| fail2ban configure | {oui/non} | {sur quels serveurs} |
| Politique login root | {prohibit-password/yes/no} | {parametre} |
| Port SSH | {22/personnalise} | {protection firewall} |
| Rotation des clés | {planifiee/aucune} | {derniere rotation} |
```

### Étape 4 : Audit de l'isolation réseau

```
──────────────────────────────────────────────────────────────
ISOLATION RÉSEAU
──────────────────────────────────────────────────────────────

| Vérification | Statut | Details |
|--------------|--------|---------|
| Réseau prive utilise | {oui/non} | {nom du réseau} |
| Segmentation par sous-reseau | {oui/non} | {tiers web/app/data} |
| DB sans IP publique | {oui/non} | {bases exposées} |
| Pattern bastion host | {oui/non} | {methode d'accès} |
| Inter-service via réseau prive | {oui/non} | {utilisation IP publique} |
```

### Étape 5 : Audit des tokens API

```
──────────────────────────────────────────────────────────────
SÉCURITÉ DES TOKENS API
──────────────────────────────────────────────────────────────

| Vérification | Statut | Details |
|--------------|--------|---------|
| Tokens par environnement | {oui/non} | {tokens partages ?} |
| Tokens lecture seule pour CI | {oui/non} | {scope} |
| Token dans les secrets CI | {oui/non} | {methode de stockage} |
| Planification rotation tokens | {oui/non} | {frequence} |
| Pas de tokens dans le code | {oui/non} | {tokens fuites} |
```

### Étape 6 : Audit TLS et certificats

```
──────────────────────────────────────────────────────────────
TLS ET CERTIFICATS
──────────────────────────────────────────────────────────────

| Vérification | Statut | Details |
|--------------|--------|---------|
| TLS sur le load balancer | {oui/non} | {protocole} |
| Certificats manages | {oui/non} | {renouvellement auto} |
| Redirection HTTP vers HTTPS | {oui/non} | {configure} |
| Expiration du certificat | {ok/attention} | {jours restants} |
| Trafic interne chiffre | {oui/non} | {methode} |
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
| Firewalls | {x}/100 | {passe/attention/echec} |
| SSH et accès | {x}/100 | {passe/attention/echec} |
| Isolation réseau | {x}/100 | {passe/attention/echec} |
| Tokens API | {x}/100 | {passe/attention/echec} |
| TLS et certificats | {x}/100 | {passe/attention/echec} |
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
