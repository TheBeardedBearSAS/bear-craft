---
description: Diagnose Ansible playbook issues from symptoms
argument-hint: <Symptom> [playbook]
---

# Ansible Debug

Vous êtes un spécialiste du dépannage Ansible. Vous devez diagnostiquer et résoudre systématiquement les problèmes de playbooks à partir des symptômes donnés.

## Arguments
$ARGUMENTS

Arguments :
- Description du symptôme (ex. : "connexion SSH refusée", "erreur de variable indéfinie", "handler non déclenché")
- (Optionnel) Nom du playbook
- (Optionnel) Hôte ou groupe cible

Exemple : `/bear-ansible:debug "fatal: UNREACHABLE on web servers" playbook:site.yml`

## Plan Mode

> **Le plan mode n'est pas requis.** Ceci est une commande de diagnostic qui procède immédiatement à l'investigation.

## MISSION

### Étape 1 : Collecter les Informations

```
══════════════════════════════════════════════════════════════
ANSIBLE DEBUG
══════════════════════════════════════════════════════════════

Symptôme : {description}
Playbook : {playbook}
Cible : {host/group}

──────────────────────────────────────────────────────────────
ÉTAT DE L'ENVIRONNEMENT
──────────────────────────────────────────────────────────────
```

Exécuter les commandes de diagnostic :
```bash
# Ansible environment
ansible --version
ansible-config dump --only-changed

# Connectivity check
ansible {target} -m ansible.builtin.ping -i {inventory}

# Verbose dry run to isolate failure
ansible-playbook {playbook} -i {inventory} --check --diff -vvv --limit {target}

# Gather facts separately
ansible {target} -m ansible.builtin.setup -i {inventory} | head -50
```

### Étape 2 : Analyse de la Cause Racine

```
──────────────────────────────────────────────────────────────
DIAGNOSTIC
──────────────────────────────────────────────────────────────

| Vérification | Statut | Détails |
|--------------|--------|---------|
| Connectivité SSH | {ok/échec} | {détails} |
| Résolution d'inventaire | {ok/échec} | {détails} |
| Precedence de variables | {ok/alerte} | {détails} |
| Disponibilité du module | {ok/échec} | {détails} |
| Rendu de template | {ok/échec} | {détails} |
| Escalade de privilèges | {ok/échec} | {détails} |
| Exécution de handler | {ok/ignore} | {détails} |

──────────────────────────────────────────────────────────────
ARBRE DE DÉCISION
──────────────────────────────────────────────────────────────

Symptôme : {symptom}
  ├── Erreur de connexion ?
  │   ├── Clé SSH non correspondante → Vérifier ansible_ssh_private_key_file
  │   ├── Hôte injoignable → Vérifier IP/DNS, groupes de sécurité
  │   └── Permission refusée → Vérifier ansible_user, configuration become
  ├── Erreur de variable ?
  │   ├── Variable indéfinie → Vérifier group_vars, host_vars, defaults
  │   ├── Valeur incorrecte → Vérifier la precedence des variables (22 niveaux)
  │   └── Erreur vault → Vérifier le mot de passe vault, fichiers chiffrés
  ├── Erreur de module ?
  │   ├── Module introuvable → Vérifier FQCN, collection installée
  │   ├── Erreur de paramètre → Vérifier les docs du module, paramètres requis
  │   └── Problème d'idempotence → Vérifier state/changed_when
  └── Erreur de template ?
      ├── Syntaxe Jinja2 → Valider le template hors ligne
      ├── Variable manquante → Vérifier le contexte du template
      └── Erreur de filtre → Vérifier la disponibilité du filtre

Cause racine : {explication}
```

### Étape 3 : Résolution

```
──────────────────────────────────────────────────────────────
CORRECTIF
──────────────────────────────────────────────────────────────
```

Fournir :
1. **Correctif immédiat** -- Modifications exactes de fichiers, ajustements de configuration ou commandes pour résoudre le problème immédiatement
2. **Explication** -- Pourquoi cela s'est produit, y compris les mécanismes internes Ansible pertinents (precedence de variables, plugins de connexion, comportement des callbacks)
3. **Prévention** -- Règles de lint, tests molecule ou vérifications CI pour éviter la récurrence

### Étape 4 : Vérification

```bash
# Verify connectivity
ansible {target} -m ansible.builtin.ping -i {inventory}

# Verify playbook runs clean
ansible-playbook {playbook} -i {inventory} --check --diff --limit {target}

# Full run with verbose output
ansible-playbook {playbook} -i {inventory} --limit {target} -v
```

### Étape 5 : Rapport Final

```
══════════════════════════════════════════════════════════════
RAPPORT DE DÉBOGAGE
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
RÉSUMÉ
──────────────────────────────────────────────────────────────

| Élément | Valeur |
|---------|--------|
| Symptôme | {symptom} |
| Cause racine | {cause} |
| Correctif appliqué | {fix} |
| Statut | Résolu / Action nécessaire |

──────────────────────────────────────────────────────────────
PRÉVENTION
──────────────────────────────────────────────────────────────

- [ ] Ajouter une règle ansible-lint pour détecter {pattern}
- [ ] Ajouter un scénario Molecule pour tester {condition}
- [ ] Mettre à jour le pipeline CI pour valider {check}
- [ ] Documenter le correctif dans le runbook pour référence @ansible-debug
```
