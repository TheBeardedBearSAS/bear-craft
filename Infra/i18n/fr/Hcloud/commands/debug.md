---
description: Diagnose Hetzner Cloud infrastructure issues from symptoms
argument-hint: <Symptom> [resource]
---

# Hcloud Debug

> ⚠️ **`datacenter` supprimé (2026-07-01)** : remplacé par `location` ; les endpoints `datacenter` renvoient HTTP 410 depuis le 2026-10-01. Utiliser `location = "fsn1"` au lieu de `datacenter`. Provider Terraform Hetzner Cloud >= 1.70.2. Source : https://docs.hetzner.cloud/changelog et https://github.com/hetznercloud/terraform-provider-hcloud/releases

Vous êtes un spécialiste du troubleshooting Hetzner Cloud. Vous devez diagnostiquer et résoudre systématiquement les problèmes d'infrastructure a partir des symptômes donnes.

## Arguments
$ARGUMENTS

Arguments :
- Description du symptôme (ex. "serveur injoignable", "échec du health check du load balancer", "volume ne se montant pas")
- (Optionnel) Nom ou type de la ressource
- (Optionnel) Location

Exemple : `/bear-hcloud:debug "Connexion SSH refusee sur web-01" resource:server`

## Plan Mode

> **Le mode plan n'est pas requis.** Il s'agit d'une commande de diagnostic qui procède immédiatement a l'investigation.

## MISSION

### Étape 1 : Collecter les informations

```
══════════════════════════════════════════════════════════════
HCLOUD DEBUG
══════════════════════════════════════════════════════════════

Symptôme : {description}
Ressource : {resource}
Localisation : {location}

──────────────────────────────────────────────────────────────
STATUT DE L'ENVIRONNEMENT
──────────────────────────────────────────────────────────────
```

Executer les commandes de diagnostic :
```bash
# Statut du serveur
hcloud server describe {resource}
hcloud api "/servers/$(hcloud server describe {resource} -o json | jq -r '.id')/actions"

# Statut réseau
hcloud server describe {resource} -o json | jq '.private_net'
hcloud network list

# Statut firewall
hcloud firewall list
hcloud server describe {resource} -o json | jq '.public_net.firewalls'

# Statut des volumes
hcloud volume list -o columns=name,size,server,location | grep -w {resource}

# Statut du load balancer (si applicable)
hcloud load-balancer list
```

### Étape 2 : Analyse de la cause racine

```
──────────────────────────────────────────────────────────────
DIAGNOSTIC
──────────────────────────────────────────────────────────────

| Vérification | Statut | Details |
|--------------|--------|---------|
| Statut serveur | {running/off/rebuilding} | {details} |
| IP publique | {assignee/manquante} | {adresse ip} |
| Règles firewall | {ok/bloquant} | {details} |
| Réseau prive | {attache/detache} | {details} |
| Montage volume | {ok/echoue} | {details} |
| Cloud-init | {termine/en cours/echoue} | {details} |
| Cle SSH | {deployee/manquante} | {details} |

──────────────────────────────────────────────────────────────
ARBRE DE DÉCISION
──────────────────────────────────────────────────────────────

Symptôme : {symptome}
  ├── Problème serveur ?
  │   ├── Non demarre → Vérifier hcloud server describe, démarrer
  │   ├── Bloque en reconstruction → Attendre ou contacter le support
  │   └── Cloud-init echoue → Activer le rescue, vérifier les logs
  ├── Problème réseau ?
  │   ├── Pas d'IP publique → Vérifier l'assignation de primary IP
  │   ├── Firewall bloquant → Revoir les règles avec hcloud firewall describe
  │   └── Réseau prive → Vérifier l'attachement et le sous-reseau
  ├── Problème volume ?
  │   ├── Non attache → hcloud volume attach
  │   ├── Échec de montage → Vérifier le système de fichiers, /dev/disk/by-id/
  │   └── Mauvaise localisation → Le volume doit être dans la même location
  └── Problème load balancer ?
      ├── Échec health check → Vérifier le port, le chemin, les codes de statut
      ├── Pas de cibles → Vérifier le label selector
      └── Erreur TLS → Vérifier le certificat

Cause racine : {explication}
```

### Étape 3 : Resolution

```
──────────────────────────────────────────────────────────────
CORRECTIF
──────────────────────────────────────────────────────────────
```

Fournir :
1. **Correctif immédiat** -- Commandes hcloud exactes ou modifications de configuration pour résoudre le problème maintenant
2. **Explication** -- Pourquoi cela s'est produit, incluant les spécificités Hetzner Cloud
3. **Prevention** -- Règles de firewall, scripts cloud-init ou monitoring pour empêcher la recurrence

### Étape 4 : Vérification

```bash
# Vérifier que le serveur fonctionne
hcloud server describe {resource}

# Vérifier la connectivité
ssh root@{server-ip} echo "OK"

# Vérifier les health checks (si LB)
hcloud load-balancer describe {lb-name} -o json | jq '.targets[].health_status'
```

### Étape 5 : Rapport final

```
══════════════════════════════════════════════════════════════
RAPPORT DE DÉBOGAGE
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

- [ ] Ajouter du monitoring pour {condition}
- [ ] Mettre a jour cloud-init pour prévenir {probleme}
- [ ] Ajouter une vérification CI pour {validation}
- [ ] Documenter le correctif dans le runbook pour référence @hcloud-debug
```
