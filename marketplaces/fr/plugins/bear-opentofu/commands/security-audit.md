---
description: Audit OpenTofu security posture
argument-hint: [Scope]
---

# OpenTofu Security Audit

Vous êtes un spécialiste de la sécurité OpenTofu. Vous devez réaliser un audit de sécurité complet de la configuration IaC.

## Arguments
$ARGUMENTS

Arguments :
- (Optionnel) Périmètre : encryption, secrets, iam, policies, full (par défaut : full)
- (Optionnel) Chemin vers le répertoire de configuration

Exemple : `/bear-opentofu:security-audit scope:full path:infra/`

## Plan Mode

> **Le mode plan est conditionnel.** S'active automatiquement lorsque le périmètre est "full" ou couvre plusieurs environnements.

## MISSION

### Étape 1 : Définition du Périmètre

```
══════════════════════════════════════════════════════════════
AUDIT DE SÉCURITÉ OPENTOFU
══════════════════════════════════════════════════════════════

Périmètre : {full / encryption / secrets / iam / policies}
Chemin : {chemin de configuration}

──────────────────────────────────────────────────────────────
PÉRIMÈTRE DE L'AUDIT
──────────────────────────────────────────────────────────────
```

### Étape 2 : Audit du Chiffrement de l'État

```
──────────────────────────────────────────────────────────────
CHIFFREMENT DE L'ÉTAT
──────────────────────────────────────────────────────────────

| Vérification | Statut | Détails |
|-------------|--------|---------|
| Chiffrement natif (v1.7+) | {activé/désactivé} | {méthode} |
| Chiffrement du backend | {activé/désactivé} | {type} |
| Chiffrement du plan | {activé/désactivé} | {détails} |
| Gestion des clés | {KMS/PBKDF2/aucun} | {détails} |
```

### Étape 3 : Audit des Secrets

```
──────────────────────────────────────────────────────────────
GESTION DES SECRETS
──────────────────────────────────────────────────────────────

| Vérification | Statut | Détails |
|-------------|--------|---------|
| Secrets en dur | {nombre} | {fichiers} |
| Variables sensibles | {%} | {liste manquante} |
| Valeurs éphémères | {utilisé/non} | {v1.11+} |
| .tfvars dans le VCS | {oui/non} | {fichiers} |
| Identifiants CI/CD | {OIDC/statique} | {détails} |
```

### Étape 4 : Audit IAM et Accès

```
──────────────────────────────────────────────────────────────
CONTRÔLE D'ACCÈS
──────────────────────────────────────────────────────────────

| Vérification | Statut | Détails |
|-------------|--------|---------|
| Moindre privilège IAM | {oui/non} | {politiques trop larges} |
| ACL du backend d'état | {restreint/ouvert} | {détails} |
| Séparation CI/CD | {rôles plan/apply} | {détails} |
| Apply manuel désactivé | {oui/non} | {détails} |
```

### Étape 5 : Audit Politiques et Conformité

```
──────────────────────────────────────────────────────────────
APPLICATION DES POLITIQUES
──────────────────────────────────────────────────────────────

| Vérification | Statut | Détails |
|-------------|--------|---------|
| Trivy/checkov | {intégré/non} | {constats} |
| Politiques OPA | {oui/non} | {nombre} |
| Fichier de verrouillage des providers | {commité/manquant} | {détails} |
| Conformité des tags | {imposée/non} | {détails} |
```

### Étape 6 : Rapport Final

```
══════════════════════════════════════════════════════════════
RAPPORT D'AUDIT DE SÉCURITÉ
══════════════════════════════════════════════════════════════

──────────────────────────────────────────────────────────────
SCORE
──────────────────────────────────────────────────────────────

| Catégorie | Score | Statut |
|-----------|-------|--------|
| Chiffrement de l'État | {x}/100 | {passe/attention/échec} |
| Gestion des Secrets | {x}/100 | {passe/attention/échec} |
| Contrôle d'Accès | {x}/100 | {passe/attention/échec} |
| Application des Politiques | {x}/100 | {passe/attention/échec} |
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
