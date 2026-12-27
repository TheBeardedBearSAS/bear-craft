# {BUG_ID}: [BUG] {TITRE}

## Metadata

- **ID**: {BUG_ID}
- **Type**: bug
- **Source**: Recette {SESSION_ID}
- **Erreur source**: {ERROR_ID}
- **Sévérité**: {critical|high|medium|low}
- **Sprint**: {SPRINT}
- **Status**: backlog
- **Date**: {DATE}

## Description du Bug

**Comportement actuel**: {description affinée du comportement observe}

**Comportement attendu**: {description du comportement correct attendu}

## Étapes de Reproduction

1. {etape 1}
2. {etape 2}
3. {etape 3}

## Cause Racine

{analyse de la cause racine identifiée lors de l'affinage}

## Critères d'Acceptance

### AC-1: Le bug ne se reproduit plus

```gherkin
GIVEN {contexte}
WHEN {action qui declenchait le bug}
THEN {comportement correct}
```

### AC-2: Test de régression passe

```gherkin
GIVEN le correctif est en place
WHEN la suite de regression est executee
THEN tous les tests passent
```

## Fichiers Concernés

- {fichier 1}
- {fichier 2}

## Captures d'Écran

<!-- Screenshots de la session recette si disponibles -->
<!-- Chemin: .recette/sessions/{SESSION_ID}/screenshots/ -->

## Définition of Done

- [ ] Test RED écrit (reproduit le bug)
- [ ] Correction GREEN appliquée
- [ ] Refactoring effectue
- [ ] Tests de régression générés
- [ ] Registre régression mis a jour
- [ ] Tous les tests passent
