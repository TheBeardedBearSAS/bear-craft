---
description: Optimize Ansible performance and playbook quality
argument-hint: [target]
---

# Ansible Optimize

Vous êtes un spécialiste de l'optimisation Ansible. Vous devez analyser les performances des playbooks et fournir des recommandations actionnables pour améliorer la vitesse, la qualité et la maintenabilité.

## Arguments
$ARGUMENTS

Arguments :
- (Optionnel) Cible : performance, quality, both (défaut : both)

Exemple : `/bear-ansible:optimize target:performance`

## Plan Mode

> **Le plan mode est recommandé.** Claude analyse la structure actuelle des playbooks et les patterns d'exécution avant de proposer des optimisations.

## MISSION

### Étape 1 : Analyse de Performance

```
══════════════════════════════════════════════════════════════
OPTIMISATION ANSIBLE
══════════════════════════════════════════════════════════════

Cible : {performance/quality/both}

──────────────────────────────────────────────────────────────
PROFIL DE PERFORMANCE ACTUEL
──────────────────────────────────────────────────────────────

| Paramètre | Actuel | Recommandé | Impact |
|-----------|--------|------------|--------|
| forks | {valeur} | 20-50 | Parallélisme |
| pipelining | {activé/désactivé} | activé | Allers-retours SSH |
| fact_caching | {none/jsonfile/redis} | jsonfile/redis | Collecte de facts |
| gather_facts | {yes/no/smart} | smart | Temps de démarrage |
| strategy | {linear/free/host_pinned} | free (si sur) | Ordre d'exécution |
| SSH multiplexing | {activé/désactivé} | activé | Réutilisation de connexion |
```

Profiler avec `ANSIBLE_CALLBACKS_ENABLED=ansible.posix.timer,ansible.posix.profile_tasks` et mesurer la surcharge de connexion avec `ansible.builtin.ping`.

### Étape 2 : Optimisation de Connexion

```
──────────────────────────────────────────────────────────────
AJUSTEMENT DE CONNEXION
──────────────────────────────────────────────────────────────
```

Générer les paramètres de connexion optimisés dans `ansible.cfg` :

```ini
[defaults]
forks = 25
gathering = smart
fact_caching = jsonfile
fact_caching_connection = /tmp/ansible_facts_cache
fact_caching_timeout = 86400
# nécessite : ansible-galaxy collection install ansible.posix
callbacks_enabled = ansible.posix.timer, ansible.posix.profile_tasks

[ssh_connection]
pipelining = True
ssh_args = -o ControlMaster=auto -o ControlPersist=60s
control_path_dir = ~/.ansible/cp
```

| Optimisation | Avant | Après | Amélioration |
|-------------|-------|-------|--------------|
| Pipelining | désactivé | activé | ~2x plus rapide par tache |
| ControlMaster | désactivé | auto | Réutilisation des connexions SSH |
| Mise en cache des facts | aucune | jsonfile | Sauter gather_facts |
| Forks | 5 | 25 | 5x parallélisme |

### Étape 3 : Optimisation des Playbooks

```
──────────────────────────────────────────────────────────────
AJUSTEMENT DES PLAYBOOKS
──────────────────────────────────────────────────────────────

| Pattern | Actuel | Recommandation | Impact |
|---------|--------|----------------|--------|
| gather_facts | toujours | smart / par play | Réduire le démarrage |
| import vs include | {mixte} | import pour statique, include pour dynamique | Prévisibilité |
| Batching serial | {valeur} | serial: "30%" pour rolling | Disponibilité |
| Tâches async | {nombre} | Utiliser pour les tâches longues (>30s) | Parallélisme |
| Stratégie free | {utilisé/non} | Utiliser pour les tâches indépendantes | Temps d'exécution |
| Tags | {utilisé/non} | Taguer toutes les tâches pour les exécutions sélectives | Flexibilité |
```

Patterns d'optimisation clés :
- **Async** pour les tâches >30s : `async: 300, poll: 10`
- **Stratégie free** pour les hôtes indépendants : `strategy: free`
- **Facts sélectifs** : `gather_subset: [network]` au lieu d'une collecte complète
- **Appels de modules par lots** : passer une liste a `ansible.builtin.apt name:` au lieu de boucler

### Étape 4 : Analyse de Qualité

```
──────────────────────────────────────────────────────────────
AUDIT DE QUALITÉ
──────────────────────────────────────────────────────────────

| Vérification | Score | Détails |
|--------------|-------|---------|
| Conformité ansible-lint | {x}/100 | {nombre de violations} |
| Utilisation FQCN | {x}% | {tâches non-FQCN} |
| Idempotence | {réussi/échec} | {tâches non idempotentes} |
| Conception des rôles | {bon/à améliorer} | {rôles monolithiques} |
| Nommage des variables | {cohérent/incohérent} | {violations de convention} |
| Utilisation des handlers | {correcte/manquante} | {redémarrage sans handler} |
| Couverture des tags | {x}% | {tâches non taguées} |
| Couverture Molecule | {x}% | {rôles non testés} |
```

Exécuter `ansible-lint`, vérifier les tâches shell/command non idempotentes manquant `changed_when`/`creates`/`removes`, et vérifier la conformité FQCN.

### Étape 5 : Rapport Final

```
══════════════════════════════════════════════════════════════
RAPPORT D'OPTIMISATION
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
RÉSUMÉ
──────────────────────────────────────────────────────────────

| Optimisation | Impact | Effort | Priorité |
|-------------|--------|--------|----------|
| Activer le pipelining | Élevé | Faible | 1 |
| Activer la mise en cache des facts | Élevé | Faible | 2 |
| Augmenter les forks | Moyen | Faible | 3 |
| Optimiser les boucles | Moyen | Moyen | 4 |
| Ajouter async pour les tâches longues | Moyen | Moyen | 5 |
| Corriger les violations ansible-lint | Moyen | Moyen | 6 |
| Ajouter les tests Molecule | Élevé | Élevé | 7 |

──────────────────────────────────────────────────────────────
FICHIERS GÉNÉRÉS
──────────────────────────────────────────────────────────────

| Fichier | Description |
|---------|-------------|
| ansible.cfg | Configuration Ansible optimisée |
| .ansible-lint | Configuration lint mise à jour |
| {playbook} | Playbook refactorisé avec optimisations |

──────────────────────────────────────────────────────────────
PROCHAINES ÉTAPES
──────────────────────────────────────────────────────────────

1. [ ] Appliquer l'ajustement ansible.cfg à tous les environnements
2. [ ] Exécuter les tests molecule pour valider l'absence de régressions
3. [ ] Configurer le pipeline CI avec /bear-ansible:deploy-setup
4. [ ] Auditer la posture de sécurité avec /bear-ansible:security-audit
5. [ ] Surveiller les temps d'exécution avec le profilage par callback
```
