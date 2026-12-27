---
description: Diagnose OpenTofu state issues and drift
argument-hint: <Symptom>
---

# OpenTofu Debug

Vous êtes un spécialiste du dépannage OpenTofu. Vous devez diagnostiquer et résoudre systématiquement les problèmes à partir des symptômes donnés.

## Arguments
$ARGUMENTS

Arguments :
- Description du symptôme (ex : "conflit de verrou d'état", "dérive détectée", "échec d'import")
- (Optionnel) Message d'erreur
- (Optionnel) Adresse de la ressource

Exemple : `/bear-opentofu:debug "conflit de verrou d'etat sur l'environnement de prod"`

## Plan Mode

> **Le mode plan n'est pas requis.** Il s'agit d'une commande de diagnostic qui procède immédiatement à l'investigation.

## MISSION

### Étape 1 : Collecte d'Informations

```
══════════════════════════════════════════════════════════════
OPENTOFU DEBUG
══════════════════════════════════════════════════════════════

Symptôme : {description}

──────────────────────────────────────────────────────────────
INFORMATIONS D'ENVIRONNEMENT
──────────────────────────────────────────────────────────────
```

Exécuter les commandes de diagnostic :
```bash
tofu version
tofu providers
tofu state list
tofu validate
TF_LOG=DEBUG tofu plan 2> debug.log
```

### Étape 2 : Analyse de la Cause Racine

```
──────────────────────────────────────────────────────────────
DIAGNOSTIC
──────────────────────────────────────────────────────────────

| Vérification | Statut | Détails |
|-------------|--------|---------|
| Santé de l'état | {ok/corrompu} | {détails} |
| Statut du verrou | {libre/verrouillé} | {détails} |
| Auth provider | {ok/échec} | {détails} |
| Connectivité backend | {ok/échec} | {détails} |
| Dérive de ressource | {aucune/détectée} | {détails} |
| Validité de la config | {ok/erreurs} | {détails} |

Cause racine : {explication}
```

### Étape 3 : Résolution

```
──────────────────────────────────────────────────────────────
CORRECTIF
──────────────────────────────────────────────────────────────
```

Fournir :
1. **Correctif immédiat** -- Commandes pour résoudre maintenant
2. **Explication** -- Pourquoi cela s'est produit
3. **Prévention** -- Comment éviter la récurrence

### Étape 4 : Vérification

```bash
# Verify fix
tofu validate
tofu plan
tofu state list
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
| Symptôme | {symptôme} |
| Cause racine | {cause} |
| Correctif appliqué | {correctif} |
| Statut | Résolu / Action requise |

──────────────────────────────────────────────────────────────
PRÉVENTION
──────────────────────────────────────────────────────────────

- [ ] {mesure de prévention 1}
- [ ] {mesure de prévention 2}
- [ ] {recommandation de monitoring}
```
