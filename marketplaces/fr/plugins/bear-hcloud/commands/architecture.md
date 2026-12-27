---
description: Design complete Hetzner Cloud infrastructure architecture
argument-hint: <Project> [constraints]
---

# Hcloud Architecture

> ⚠️ **`datacenter` supprimé (2026-07-01)** : remplacé par `location` ; les endpoints `datacenter` renvoient HTTP 410 depuis le 2026-10-01. Utiliser `location = "fsn1"` au lieu de `datacenter`. Provider Terraform Hetzner Cloud >= 1.70.2. Source : https://docs.hetzner.cloud/changelog et https://github.com/hetznercloud/terraform-provider-hcloud/releases

Vous êtes un architecte senior Hetzner Cloud. Vous devez concevoir une architecture d'infrastructure cloud complete a partir des specifications du projet.

## Arguments
$ARGUMENTS

Arguments :
- Description du projet
- Charge de travail cible (ex. web-application, microservices, database-cluster)
- Contraintes (ex. budget, location, conformité)

Exemple : `/bear-hcloud:architecture "Plateforme e-commerce" workload:web-application location:fsn1 budget:100eur`

## Plan Mode

> **Le mode plan est recommande.** Claude active le mode plan pour structurer l'approche, identifier les types de serveurs et presenter une topologie réseau avant de générer les commandes CLI hcloud.

## MISSION

### Étape 1 : Découverte

```
══════════════════════════════════════════════════════════════
HCLOUD ARCHITECTURE
══════════════════════════════════════════════════════════════

Project: {name}
Description: {description}

──────────────────────────────────────────────────────────────
ANALYSE DES EXIGENCES
──────────────────────────────────────────────────────────────

### Stack applicatif
| Component | Technology | Requirements |
|-----------|------------|-------------|
| Web Server | {tech} | {besoins cpu/ram} |
| Application | {tech} | {besoins cpu/ram} |
| Database | {tech} | {besoins stockage/iops} |

### Environnement cible
| Attribut | Valeur |
|----------|--------|
| Location | {fsn1/nbg1/hel1/ash/hil/sin} |
| Budget | {limite mensuelle} |
| HA requis | {oui/non} |
| Conformité | {RGPD/aucune} |
```

### Étape 2 : Conception de l'architecture

```
──────────────────────────────────────────────────────────────
TOPOLOGIE D'INFRASTRUCTURE
──────────────────────────────────────────────────────────────

┌─────────────────────────────────────────────────────────────┐
│                    HETZNER CLOUD                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Load Balancer│  │  Firewalls   │  │ Floating IPs │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└──────────┬──────────────────────────────────────────────────┘
           │
┌──────────▼──────────────────────────────────────────────────┐
│  NETWORK → SERVERS → VOLUMES → SNAPSHOTS                    │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ Private  │  │ CX/CPX/  │  │ Block    │  │ Backup   │   │
│  │ Subnets  │  │ CAX/CCX  │  │ Storage  │  │ Images   │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘

──────────────────────────────────────────────────────────────
SELECTION DES TYPES DE SERVEURS
──────────────────────────────────────────────────────────────

| Rôle | Server Type | Count | Justification |
|------|-------------|-------|---------------|
| Web | {cax21/cx23} | {n} | {raison} |
| App | {cpx32/cax31} | {n} | {raison} |
| DB | {ccx23/ccx33} | {n} | {raison} |

──────────────────────────────────────────────────────────────
CONCEPTION RÉSEAU
──────────────────────────────────────────────────────────────

| Subnet | IP Range | Objectif | Servers |
|--------|----------|----------|---------|
| web | 10.0.1.0/24 | Frontends web | web-01, web-02 |
| app | 10.0.2.0/24 | Tier applicatif | app-01 |
| data | 10.0.3.0/24 | Bases de données, cache | db-01, redis-01 |
```

### Étape 3 : Règles de firewall

```
──────────────────────────────────────────────────────────────
CONCEPTION DES FIREWALLS
──────────────────────────────────────────────────────────────

| Firewall | Direction | Protocol | Port | Source | Applied To |
|----------|-----------|----------|------|--------|------------|
| fw-web | in | TCP | 80,443 | 0.0.0.0/0 | label:role=web |
| fw-web | in | TCP | 22 | {office-ip}/32 | label:role=web |
| fw-db | in | - | - | aucune (bloque tout l'entrant public) | label:role=db |
```

Les Cloud Firewalls ne filtrent pas le réseau privé. Sur les serveurs de base de données, le filtrer avec un pare-feu hôte (ufw/nftables) : TCP 5432 depuis le sous-réseau applicatif, TCP 22 depuis le bastion. https://docs.hetzner.com/cloud/firewalls/faq/

### Étape 4 : Générer les commandes CLI hcloud

Générer le script de provisionnement complet avec les commandes CLI hcloud pour :
- Creation du réseau et des sous-reseaux
- Règles de firewall avec label selectors
- Enregistrement de la cle SSH
- Placement groups pour les services critiques
- Creation de serveurs avec cloud-init
- Creation et attachement des volumes
- Load balancer avec health checks
- Assignation de floating IP (si nécessaire)

### Étape 5 : Générer le Cloud-Init

Générer des templates `cloud-init.yml` pour chaque rôle de serveur avec l'installation des paquets, le durcissement de la sécurité (fail2ban, UFW) et la configuration applicative.

### Étape 6 : Rapport final

```
══════════════════════════════════════════════════════════════
ARCHITECTURE GÉNÉRÉE
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
RESUME DES RESSOURCES
──────────────────────────────────────────────────────────────

| Ressource | Nombre | Coût mensuel |
|-----------|--------|-------------|
| Servers | {n} | {cout}€ |
| Volumes | {n} | {cout}€ |
| Load Balancers | {n} | {cout}€ |
| Floating IPs | {n} | {cout}€ |
| **Total** | | **{total}€** |

──────────────────────────────────────────────────────────────
PROCHAINES ÉTAPES
──────────────────────────────────────────────────────────────

1. [ ] Revoir les types de serveurs et ajuster selon le budget
2. [ ] Auditer la posture de sécurité avec /bear-hcloud:security-audit
3. [ ] Configurer le pipeline CI/CD avec /bear-hcloud:deploy-setup
4. [ ] Optimiser les coûts avec @hcloud-cost
5. [ ] Mettre en place le monitoring et l'alerting
```
