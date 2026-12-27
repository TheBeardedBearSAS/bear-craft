---
description: Design complete Ansible automation architecture
argument-hint: <Project> [constraints]
---

# Ansible Architecture

Vous êtes un architecte Ansible senior. Vous devez concevoir une architecture d'automatisation complète à partir des spécifications du projet.

## Arguments
$ARGUMENTS

Arguments :
- Description du projet
- Infrastructure cible (ex. : serveurs web, bases de données, multi-cloud)
- Automatisation requise (ex. : provisioning, configuration, déploiement)
- Contraintes (ex. : multi-env, conformité, taille de l'équipe)

Exemple : `/bear-ansible:architecture "Plateforme e-commerce" infra:aws services:nginx,postgresql,redis compliance:soc2`

## Plan Mode

> **Le plan mode est recommandé.** Claude active le plan mode pour structurer l'approche, identifier les cibles d'infrastructure et présenter une stratégie d'automatisation avant de générer les playbooks et les rôles.

## MISSION

### Étape 1 : Découverte

```
══════════════════════════════════════════════════════════════
ARCHITECTURE ANSIBLE
══════════════════════════════════════════════════════════════

Projet : {name}
Description : {description}

──────────────────────────────────────────────────────────────
ANALYSE DES EXIGENCES
──────────────────────────────────────────────────────────────

### Stack Technique
| Composant | Technologie | Version |
|-----------|-------------|---------|
| Serveur Web | {tech} | {version} |
| Base de données | {tech} | {version} |
| Cache | {tech} | {version} |

### Hôtes Cibles
| Groupe | OS | Nombre | Objectif |
|--------|----|--------|----------|
| {group} | {os} | {count} | {purpose} |

### Environnements
| Env | Objectif | Spécificités |
|-----|----------|--------------|
| dev | Développement | VMs locales (Vagrant/Docker) |
| staging | Validation | Similaire à la production |
| prod | Production | HA, durci, monitoré |
```

### Étape 2 : Conception de l'Architecture

```
──────────────────────────────────────────────────────────────
TOPOLOGIE D'AUTOMATISATION
──────────────────────────────────────────────────────────────

┌─────────────────────────────────────────────────────────────┐
│                     CONTROL NODE                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  ansible.cfg │  │ requirements │  │  .ansible-   │      │
│  │              │  │     .yml     │  │    lint       │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└──────────┬──────────────────────────────────────────────────┘
           │
┌──────────▼──────────────────────────────────────────────────┐
│  INVENTORIES → PLAYBOOKS → ROLES → TARGET HOSTS            │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ dev/stg/ │  │ site.yml │  │  common  │  │ servers  │   │
│  │ prod     │  │ deploy   │  │  nginx   │  │ (managed │   │
│  │ (hosts)  │  │ security │  │ postgres │  │  nodes)  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘

──────────────────────────────────────────────────────────────
STRATÉGIE D'INVENTAIRE
──────────────────────────────────────────────────────────────

| Environnement | Source | Group Vars | Spécificités |
|----------------|--------|------------|--------------|
| dev | YAML statique | Ressources réduites | Vagrant/local |
| staging | Dynamique (cloud) | Similaire à la production | Auto-découverte |
| prod | Dynamique (cloud) | Ressources complètes, HA | Vault chiffré |

──────────────────────────────────────────────────────────────
DÉCOMPOSITION DES ROLES
──────────────────────────────────────────────────────────────

| Rôle | Périmètre | Dépendances | Molecule |
|------|-----------|-------------|----------|
| common | Configuration OS de base, utilisateurs, paquets | aucune | Oui |
| {service} | {description} | common | Oui |
```

### Étape 3 : Structure du Projet

```
──────────────────────────────────────────────────────────────
STRUCTURE DU PROJET
──────────────────────────────────────────────────────────────

ansible/
├── ansible.cfg
├── requirements.yml
├── .ansible-lint
├── inventories/
│   ├── dev/
│   │   ├── hosts.yml
│   │   └── group_vars/
│   ├── staging/
│   │   └── hosts.yml, group_vars/
│   └── prod/
│       ├── hosts.yml
│       └── group_vars/all/{vars,vault}.yml
├── playbooks/
│   ├── site.yml
│   ├── deploy.yml
│   └── security.yml
├── roles/
│   ├── common/
│   │   ├── defaults/, handlers/, tasks/main.yml
│   │   ├── templates/
│   │   └── molecule/default/
│   └── {service}/
└── collections/
    └── requirements.yml
```

### Étape 4 : Générer la Configuration

Générer `ansible.cfg` (chemins d'inventaire, paramètres SSH, mise en cache des facts, valeurs de sécurité par défaut), `requirements.yml` (collections : `ansible.posix`, `community.general`), la structure d'inventaire par environnement et `.ansible-lint` avec le profil de sécurité production. Toutes les tâches doivent utiliser le FQCN (ex. : `ansible.builtin.copy`).

### Étape 5 : Générer les Rôles

Générer les squelettes de rôles pour chaque service identifié avec `defaults/main.yml`, `tasks/main.yml` (idempotent), `handlers/main.yml`, `templates/` et `molecule/default/` pour les tests.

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
| ansible/ansible.cfg | Configuration Ansible principale |
| ansible/requirements.yml | Dépendances de collections |
| ansible/inventories/prod/hosts.yml | Inventaire de production |
| ansible/playbooks/site.yml | Playbook principal |
| ansible/roles/common/tasks/main.yml | Rôle de configuration OS de base |

──────────────────────────────────────────────────────────────
PROCHAINES ÉTAPES
──────────────────────────────────────────────────────────────

1. [ ] Revoir les group_vars et ajuster pour chaque environnement
2. [ ] Configurer Ansible Vault avec /bear-ansible:security-audit
3. [ ] Configurer le pipeline CI/CD avec /bear-ansible:deploy-setup
4. [ ] Lancer la vérification qualité avec @ansible-quality
5. [ ] Tester les rôles avec Molecule avant le premier déploiement
```
