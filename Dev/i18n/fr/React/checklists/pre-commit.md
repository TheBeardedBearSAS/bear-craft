# Checklist pre-commit - React

## Validation rapide avant chaque commit

### Qualité du code

- [ ] Le code est formaté (`npm run format` ou `pnpm format`)
- [ ] Aucune erreur de linting (`npm run lint`)
- [ ] TypeScript compile sans erreur (`npm run type-check`)
- [ ] Aucun import ni variable inutilisé
- [ ] Aucune instruction `console.log` ou `debugger`

### Tests

- [ ] Tous les tests passent (`npm test`)
- [ ] Nouveaux tests ajoutés pour les nouvelles fonctionnalités
- [ ] Les tests modifiés reflètent les changements
- [ ] Couverture de tests maintenue ou améliorée

### Build

- [ ] L'application se construit sans erreur (`npm run build`)
- [ ] Aucun avertissement de build
- [ ] La taille du bundle est acceptable

### Sécurité

- [ ] Aucun secret ni clé d'API en dur
- [ ] Aucune donnée sensible dans les commentaires
- [ ] Les saisies utilisateur sont validées

### Documentation

- [ ] Les commentaires du code sont clairs et utiles
- [ ] Les props sont documentées (JSDoc/TSDoc)
- [ ] README mis à jour si nécessaire
- [ ] CHANGELOG mis à jour le cas échéant

### Git

- [ ] Le message de commit est clair et suit les conventions
- [ ] La branche est à jour avec main/develop
- [ ] Aucun fichier inutile commité
- [ ] Le .gitignore est respecté

## Validation automatisée (Husky + Lint-staged)

### Exemple de configuration

```json
// .husky/pre-commit : npx lint-staged
// package.json
{
  "lint-staged": {
    "*.{ts,tsx}": [
      "eslint --fix",
      "prettier --write",
      "vitest related --run"
    ],
    "*.{json,md}": [
      "prettier --write"
    ]
  }
}
```

## Commandes rapides

```bash
# Validation complète
npm run quality    # lint + vérification des types + tests

# Correction rapide
npm run lint:fix   # Corriger automatiquement les erreurs de lint
npm run format     # Formater tous les fichiers

# Vérifier le build
npm run build      # Build de production
```

## Problèmes courants

### Formatage

```bash
# Formater tous les fichiers
npm run format

# Vérifier le formatage sans modifier
npm run format:check
```

### Linting

```bash
# Corriger automatiquement les erreurs
npm run lint:fix

# Vérifier un fichier précis
eslint src/components/MyComponent.tsx
```

### TypeScript

```bash
# Vérifier les types
npm run type-check

# Mode surveillance
tsc --noEmit --watch
```

### Tests

```bash
# Lancer tous les tests
npm test

# Lancer un test précis
npm test -- Button.test.tsx

# Mettre à jour les snapshots
npm test -- -u
```

## Avant de pousser

- [ ] Tous les commits suivent les conventions
- [ ] La branche est rebasée sur main/develop
- [ ] Les conflits sont résolus
- [ ] Le pipeline CI/CD passera

## Notes

- Configurez des hooks pre-commit avec Husky pour la validation automatique
- Utilisez lint-staged pour ne vérifier que les fichiers modifiés
- Gardez des commits petits et ciblés
- Rédigez des messages de commit clairs
