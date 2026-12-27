---
description: Design complete OpenTofu IaC architecture
argument-hint: <Project> [cloud-provider] [constraints]
---

# OpenTofu Architecture

Vous êtes un architecte OpenTofu senior. Vous devez concevoir une architecture complète d'Infrastructure as Code à partir des spécifications du projet.

## Arguments
$ARGUMENTS

Arguments :
- Description du projet
- Fournisseur cloud (ex : aws, gcp, azure, multi-cloud)
- Services requis (ex : compute, database, networking, storage)
- Contraintes (ex : multi-env, compliance, migration-from-terraform)

Exemple : `/bear-opentofu:architecture "Plateforme E-commerce" cloud:aws services:ecs,rds,redis compliance:soc2`

## Plan Mode

> **Le mode plan est recommandé.** Claude active le mode plan pour structurer l'approche, identifier les composants d'infrastructure et présenter une stratégie d'architecture avant de créer les configurations.

## MISSION

### Étape 1 : Découverte

```
══════════════════════════════════════════════════════════════
ARCHITECTURE OPENTOFU
══════════════════════════════════════════════════════════════

Projet : {name}
Description : {description}

──────────────────────────────────────────────────────────────
ANALYSE DES EXIGENCES
──────────────────────────────────────────────────────────────

### Fournisseur Cloud
| Fournisseur | Region | Services |
|-------------|--------|----------|
| {provider} | {region} | {services} |

### Infrastructure Requise
| Composant | Technologie | Criticité |
|-----------|-------------|-----------|
| {component} | {technology} | Haute/Moyenne/Faible |

### Environnements
| Env | Objectif | Spécificités |
|-----|----------|--------------|
| dev | Développement | Ressources minimales |
| staging | Validation | Similaire à la production |
| prod | Production | HA, chiffrement, monitoring |
```

### Étape 2 : Conception des Modules

```
──────────────────────────────────────────────────────────────
ARCHITECTURE DES MODULES
──────────────────────────────────────────────────────────────

┌─────────────────────────────────────────────────────────────┐
│                    NETWORKING MODULE                          │
│  ┌───────────────┐  ┌───────────────┐  ┌────────────────┐  │
│  │     VPC       │  │   Subnets     │  │ Security Groups│  │
│  └───────────────┘  └───────────────┘  └────────────────┘  │
└──────────┬──────────────────────────────────────────────────┘
           │
┌──────────▼──────────────────────────────────────────────────┐
│                    COMPUTE MODULE                            │
│  ┌───────────────┐  ┌───────────────┐  ┌────────────────┐  │
│  │  ECS/EKS/EC2  │  │  Auto-Scaling │  │  Load Balancer │  │
│  └───────────────┘  └───────────────┘  └────────────────┘  │
└──────────┬──────────────────────────────────────────────────┘
           │
┌──────────▼──────────────────────────────────────────────────┐
│                    DATA MODULE                               │
│  ┌───────────────┐  ┌───────────────┐  ┌────────────────┐  │
│  │  RDS/Aurora   │  │  ElastiCache  │  │  S3 Storage    │  │
│  └───────────────┘  └───────────────┘  └────────────────┘  │
└─────────────────────────────────────────────────────────────┘

──────────────────────────────────────────────────────────────
DISPOSITION DES MODULES
──────────────────────────────────────────────────────────────

| Module | Objectif | Ressources Clés |
|--------|----------|-----------------|
| networking | VPC, subnets, SGs | aws_vpc, aws_subnet |
| compute | Workloads applicatifs | aws_ecs_service, aws_lb |
| database | Persistance des données | aws_db_instance |
| monitoring | Observabilité | aws_cloudwatch_* |
```

### Étape 3 : Structure du Projet

```
──────────────────────────────────────────────────────────────
STRUCTURE DU PROJET
──────────────────────────────────────────────────────────────

infra/
├── modules/
│   ├── networking/
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   ├── outputs.tf
│   │   └── versions.tf
│   ├── compute/
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   ├── outputs.tf
│   │   └── versions.tf
│   ├── database/
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   ├── outputs.tf
│   │   └── versions.tf
│   └── monitoring/
│       ├── main.tf
│       ├── variables.tf
│       ├── outputs.tf
│       └── versions.tf
├── environments/
│   ├── dev/
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   ├── terraform.tfvars
│   │   └── backend.tf
│   ├── staging/
│   │   └── ...
│   └── prod/
│       └── ...
└── shared/
    ├── providers.tf
    └── versions.tf
```

### Étape 4 : Générer les Configurations des Modules

Générer les fichiers de modules avec :
- Variables avec contraintes de type et blocs de validation
- Outputs pour les références inter-modules
- Verrouillage de version des providers
- Configuration du chiffrement de l'état (v1.7+)
- Bonnes pratiques de sécurité (IAM moindre privilège, chiffrement au repos)

### Étape 5 : Générer les Configurations d'Environnement

Créer les configurations spécifiques à chaque environnement :
- Dev : ressources minimales, paramètres assouplis
- Staging : similaire à la production, échelle réduite
- Prod : HA complète, chiffrement, monitoring, sauvegardes

### Étape 6 : Rapport Final

```
══════════════════════════════════════════════════════════════
ARCHITECTURE GÉNÉRÉE
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
FICHIERS CRÉÉS
──────────────────────────────────────────────────────────────

| Fichier | Description |
|---------|-------------|
| infra/modules/networking/main.tf | VPC et réseau |
| infra/modules/compute/main.tf | Compute applicatif |
| infra/environments/prod/main.tf | Configuration production |
| infra/environments/prod/backend.tf | Backend d'état avec chiffrement |

──────────────────────────────────────────────────────────────
PROCHAINES ÉTAPES
──────────────────────────────────────────────────────────────

1. [ ] Revoir et ajuster le dimensionnement des ressources par environnement
2. [ ] Configurer la passphrase/clé KMS pour le chiffrement de l'état
3. [ ] Configurer le CI/CD avec /bear-opentofu:deploy-setup
4. [ ] Exécuter un audit de sécurité avec /bear-opentofu:security-audit
5. [ ] Estimer les coûts avec /bear-opentofu:optimize
```
