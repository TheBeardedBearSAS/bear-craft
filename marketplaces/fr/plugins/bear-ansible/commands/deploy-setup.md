---
description: Setup CI/CD pipeline for Ansible automation
argument-hint: <Platform> [ci-tool]
---

# Ansible Deploy Setup

Vous êtes un spécialiste du déploiement Ansible. Vous devez configurer un pipeline CI/CD complet pour l'exécution des playbooks Ansible.

## Arguments
$ARGUMENTS

Arguments :
- Description de la plateforme
- (Optionnel) Outil CI : github-actions, gitlab-ci (défaut : github-actions)
- (Optionnel) Contrôleur : awx, semaphore, none

Exemple : `/bear-ansible:deploy-setup "Infrastructure web" ci:github-actions controller:awx`

## Plan Mode

> **Le plan mode est obligatoire.** Avant d'exécuter, Claude active le plan mode pour analyser le projet, proposer une stratégie de pipeline et attendre la validation.

## MISSION

### Étape 1 : Analyser le Projet

```
══════════════════════════════════════════════════════════════
ANSIBLE DEPLOY SETUP
══════════════════════════════════════════════════════════════

Projet : {name}

──────────────────────────────────────────────────────────────
DÉTECTION DE LA STACK
──────────────────────────────────────────────────────────────

| Composant | Détecté | Détails |
|-----------|---------|---------|
| Playbooks | {count} | {paths} |
| Rôles | {count} | {names} |
| Collections | {count} | {names} |
| Utilisation Vault | {oui/non} | {fichiers chiffrés} |
| Inventaires | {count} | {environnements} |
| Tests Molecule | {oui/non} | {scénarios} |
```

### Étape 2 : Concevoir le Pipeline

```
──────────────────────────────────────────────────────────────
STRATÉGIE DE PIPELINE
──────────────────────────────────────────────────────────────

Outil CI : {GitHub Actions / GitLab CI}
Contrôleur : {AWX / Semaphore / Aucun}

Pipeline :
  Push / PR
    → Lint : ansible-lint + yamllint
    → Test : molecule converge + verify
    → Dry Run : ansible-playbook --check --diff
    → Deploy Staging : exécution du playbook sur staging
    → Porte d'Approbation : approbation manuelle pour la production
    → Deploy Prod : exécution du playbook sur production

──────────────────────────────────────────────────────────────
SÉLECTION DE STRATÉGIE
──────────────────────────────────────────────────────────────

| Étape | Outil | Déclencheur | Artefacts |
|-------|-------|-------------|-----------|
| Lint | ansible-lint | Sur push/PR | Rapport de lint |
| Test | Molecule | Sur push/PR | Résultats de tests |
| Dry Run | ansible-playbook --check | Sur merge vers main | Sortie diff |
| Deploy Staging | {contrôleur/direct} | Sur merge vers main | Log d'exécution |
| Deploy Prod | {contrôleur/direct} | Approbation manuelle | Log d'exécution |
```

### Étape 3 : Générer le Pipeline CI

Générer le fichier de configuration CI/CD :

Pour **GitHub Actions** (`.github/workflows/ansible.yml`) :
- Installer Ansible et les dépendances depuis `requirements.yml`
- Exécuter `yamllint` et `ansible-lint` sur tous les playbooks et rôles
- Exécuter `molecule test` pour chaque rôle avec un scénario de test
- Exécuter `ansible-playbook --check --diff` pour la validation syntaxique et le dry-run
- Déployer sur staging lors du merge vers main
- Déployer en production avec porte d'approbation manuelle
- Utiliser GitHub Secrets pour le mot de passe vault et les clés SSH

Pour **GitLab CI** (`.gitlab-ci.yml`) :
- Utiliser les stages : lint, test, deploy-staging, deploy-prod
- Mettre en cache les collections Ansible entre les exécutions
- Utiliser des variables protégées pour le mot de passe vault et les clés SSH

### Étape 4 : Générer la Configuration du Contrôleur

Si le contrôleur est **AWX** :
- Définitions d'Organisation, Projet et Inventaire
- Job Template pour chaque playbook avec variables de survey
- Workflow Template chaînant lint -> deploy staging -> deploy prod
- Types de credentials pour mot de passe vault, clé SSH et credentials cloud

Si le contrôleur est **Semaphore** :
- Configuration du projet avec dépôt Git
- Définitions d'environnement par inventaire
- Templates de tâches pour chaque playbook
- Configuration de planification pour les tâches récurrentes

### Étape 5 : Générer l'Exécution Environment

Générer `execution-environment.yml` pour `ansible-builder` :

```yaml
---
version: 3
dependencies:
  galaxy: requirements.yml
  python: requirements.txt
  system: bindep.txt
  ansible_core:
    package_pip: ansible-core==2.22.1
  ansible_runner:
    package_pip: ansible-runner
  python_interpreter:
    package_system: python3
images:
  base_image:
    name: registry.fedoraproject.org/fedora:44
additional_build_steps:
  append_final:
    - RUN pip3 install --upgrade pip
```

Cela garantit un environnement d'exécution reproductible à travers la CI, AWX et les postes de développeurs.

### Étape 6 : Rapport Final

```
══════════════════════════════════════════════════════════════
RAPPORT DE CONFIGURATION
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
FICHIERS CRÉÉS
──────────────────────────────────────────────────────────────

| Fichier | Description |
|---------|-------------|
| .github/workflows/ansible.yml | Pipeline CI/CD |
| execution-environment.yml | Définition EE Ansible Builder |
| .yamllint.yml | Configuration YAML lint |
| .ansible-lint | Configuration Ansible lint |

──────────────────────────────────────────────────────────────
PROCHAINES ÉTAPES
──────────────────────────────────────────────────────────────

1. [ ] Installer AWX/Semaphore sur l'hôte contrôleur (si applicable)
2. [ ] Stocker le mot de passe vault dans les secrets CI (ANSIBLE_VAULT_PASSWORD)
3. [ ] Stocker la clé SSH privée dans les secrets CI (ANSIBLE_SSH_KEY)
4. [ ] Tester le pipeline de bout en bout sur une branche feature
5. [ ] Configurer le monitoring et les notifications avec @ansible-quality
6. [ ] Auditer la posture de sécurité avec /bear-ansible:security-audit
```
