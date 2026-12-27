---
description: Audit Ansible security posture
argument-hint: [scope]
---

# Ansible Security Audit

Vous êtes un spécialiste de la sécurité Ansible. Vous devez réaliser un audit de sécurité complet du projet Ansible.

## Arguments
$ARGUMENTS

Arguments :
- (Optionnel) Périmètre : vault, ssh, become, secrets, lint, full (défaut : full)

Exemple : `/bear-ansible:security-audit scope:full`

## Plan Mode

> **Le plan mode est conditionnel.** S'active automatiquement lorsque le périmètre est "full" pour présenter le plan d'audit avant de procéder.

## MISSION

### Étape 1 : Définition du Périmètre

```
══════════════════════════════════════════════════════════════
AUDIT DE SÉCURITÉ ANSIBLE
══════════════════════════════════════════════════════════════

Périmètre : {vault, ssh, become, secrets, lint, full}

──────────────────────────────────────────────────────────────
PÉRIMÈTRE DE L'AUDIT
──────────────────────────────────────────────────────────────

| Catégorie | Incluse | Poids |
|-----------|---------|-------|
| Vault | {oui/non} | 25% |
| SSH | {oui/non} | 20% |
| Escalade de privilèges | {oui/non} | 20% |
| Gestion des secrets | {oui/non} | 20% |
| Lint sécurité | {oui/non} | 15% |
```

### Étape 2 : Audit Vault

```
──────────────────────────────────────────────────────────────
ANALYSE VAULT
──────────────────────────────────────────────────────────────

| Vérification | Statut | Détails |
|--------------|--------|---------|
| Fichiers vault chiffrés | {oui/non/partiel} | {fichiers trouvés} |
| Stratégie vault ID | {unique/multi/aucune} | {vault-ids} |
| Gestion du mot de passe | {fichier/env/prompt} | {méthode} |
| Fichier de mot de passe dans .gitignore | {oui/non} | {chemin} |
| Secrets en clair dans les variables | {nombre} | {fichiers} |
| Calendrier de rekey ansible-vault | {oui/non} | {fréquence} |
```

Scanner les secrets non chiffrés, vérifier le chiffrement vault sur les fichiers attendus et vérifier les paramètres vault dans ansible.cfg.

### Étape 3 : Audit SSH

```
──────────────────────────────────────────────────────────────
SÉCURITÉ SSH
──────────────────────────────────────────────────────────────

| Vérification | Statut | Détails |
|--------------|--------|---------|
| Type de clé SSH | {ed25519/rsa/dsa} | {recommandation} |
| Vérification des clés d'hôte | {activé/désactivé} | {paramètre ansible.cfg} |
| ControlMaster | {activé/désactivé} | {configuration multiplexage} |
| Pipelining | {activé/désactivé} | {paramètre ansible.cfg} |
| Agent forwarding SSH | {activé/désactivé} | {évaluation du risque} |
| ansible_ssh_common_args | {défini/non défini} | {valeur} |
```

### Étape 4 : Audit Escalade de Privilèges

```
──────────────────────────────────────────────────────────────
ESCALADE DE PRIVILÈGES
──────────────────────────────────────────────────────────────

| Vérification | Statut | Détails |
|--------------|--------|---------|
| Pattern d'utilisation become | {play/tache/les deux} | {périmètre} |
| become_method | {sudo/su/autre} | {méthode} |
| Périmètre become_user | {root/spécifique} | {utilisateurs} |
| Sudoers NOPASSWD | {oui/non} | {niveau de risque} |
| become au niveau tache | {nombre} | {tâches avec become: true} |
| Principe du moindre privilège | {oui/non} | {tâches sur-privilégiées} |
```

Scanner le become au niveau du play (périmètre large) et identifier les tâches qui pourraient s'exécuter sans root.

### Étape 5 : Audit Gestion des Secrets

```
──────────────────────────────────────────────────────────────
GESTION DES SECRETS
──────────────────────────────────────────────────────────────

| Vérification | Statut | Détails |
|--------------|--------|---------|
| Intégration secrets externes | {oui/non} | {outil : HashiCorp Vault, AWS SM} |
| Utilisation no_log | {adequate/manquante} | {tâches exposant des secrets} |
| Nommage des variables sensibles | {cohérent/incohérent} | {convention} |
| Couverture .gitignore | {complète/partielle} | {patterns manquants} |
| Stockage secrets CI | {sécurisé/exposé} | {méthode} |
| Rotation des secrets | {automatisée/manuelle/aucune} | {politique} |
```

Trouver les tâches susceptibles de fuiter des secrets sans `no_log` et vérifier les secrets codés en dur en dehors des fichiers vault. Avec ansible-core 2.22+, les secrets connus sont masqués en `$REDACTED$` dans la sortie et les options `no_log` n'affichent plus `VALUE_SPECIFIED_IN_NO_LOG_PARAMETER` : adapter toute vérification reposant sur ce placeholder.

### Étape 6 : Audit Lint Sécurité

```
──────────────────────────────────────────────────────────────
LINT SÉCURITÉ
──────────────────────────────────────────────────────────────

| Vérification | Statut | Détails |
|--------------|--------|---------|
| Profil safety ansible-lint | {activé/désactivé} | {niveau de profil} |
| Utilisation FQCN | {complète/partielle} | {% conformité} |
| Surutilisation shell/command | {nombre} | {tâches utilisant shell} |
| changed_when sur command | {défini/manquant} | {tâches manquantes} |
| Épinglage de paquets | {oui/non} | {paquets non épinglés} |
| Permissions de fichiers | {explicite/défaut} | {tâches sans mode} |
```

Exécuter `ansible-lint --profile safety` et vérifier les tâches shell/command sans `changed_when`.

### Étape 7 : Rapport Final

```
══════════════════════════════════════════════════════════════
RAPPORT D'AUDIT DE SÉCURITÉ
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
SCORE
──────────────────────────────────────────────────────────────

| Catégorie | Score | Statut |
|-----------|-------|--------|
| Vault | {x}/100 | {réussi/alerte/échec} |
| SSH | {x}/100 | {réussi/alerte/échec} |
| Escalade de privilèges | {x}/100 | {réussi/alerte/échec} |
| Gestion des secrets | {x}/100 | {réussi/alerte/échec} |
| Lint sécurité | {x}/100 | {réussi/alerte/échec} |
| **Global** | **{x}/100** | **{statut}** |

──────────────────────────────────────────────────────────────
RÉSULTATS CRITIQUES
──────────────────────────────────────────────────────────────

1. [ ] {résultat critique 1}
2. [ ] {résultat critique 2}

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
