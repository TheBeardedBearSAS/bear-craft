# Checklist de développement d'une nouvelle fonctionnalité - React

## Avant de commencer

- [ ] La fonctionnalité a été discutée et validée avec l'équipe
- [ ] Les spécifications techniques sont claires
- [ ] Les user stories sont rédigées et acceptées
- [ ] Les maquettes sont disponibles (le cas échéant)
- [ ] Les contrats d'API sont définis (le cas échéant)

## Développement

### Architecture

- [ ] La structure des composants est planifiée
- [ ] Le flux de données est défini (props, state, context)
- [ ] La solution de gestion d'état est choisie (si nécessaire)
- [ ] La structure des dossiers respecte l'architecture du projet

### Code

- [ ] Le composant respecte les principes SOLID
- [ ] Le composant est découpé en composants plus petits (si nécessaire)
- [ ] Les props sont correctement typées (TypeScript)
- [ ] La logique métier est séparée de la présentation
- [ ] Des hooks personnalisés sont créés pour la logique réutilisable
- [ ] Le code est correctement formaté (Prettier)
- [ ] Le code passe le linting sans erreur (ESLint)

### Gestion d'état

- [ ] Le choix entre état local et état global est justifié
- [ ] L'état est normalisé (sans duplication)
- [ ] Les mises à jour d'état sont immuables
- [ ] Les effets de bord sont gérés correctement (useEffect)

### Performance

- [ ] Les composants sont mémoïsés si nécessaire (React.memo, useMemo, useCallback)
- [ ] Les calculs lourds sont optimisés
- [ ] Le lazy loading est en place pour les gros composants
- [ ] Les images sont optimisées
- [ ] Les appels API sont debounced/throttled si nécessaire

### Accessibilité

- [ ] Du HTML sémantique est utilisé
- [ ] Les labels ARIA sont présents là où il le faut
- [ ] La navigation au clavier fonctionne
- [ ] Le contraste des couleurs est suffisant
- [ ] Testé avec un lecteur d'écran (si possible)

### Tests

- [ ] Les tests unitaires sont écrits (composants, hooks)
- [ ] La couverture de tests est suffisante (>80 %)
- [ ] Les cas limites sont testés
- [ ] Les tests d'intégration sont écrits (si nécessaire)
- [ ] Les tests E2E sont écrits pour les parcours critiques

### Sécurité

- [ ] Les saisies utilisateur sont validées et assainies
- [ ] Aucun secret dans le code
- [ ] Les vulnérabilités XSS sont vérifiées
- [ ] La protection CSRF est en place (le cas échéant)

### Documentation

- [ ] Le composant est documenté (JSDoc/TSDoc)
- [ ] Les props sont documentées
- [ ] Des exemples d'utilisation sont fournis
- [ ] Le README est mis à jour (si nécessaire)
- [ ] La story Storybook est créée (le cas échéant)

## Avant de commiter

- [ ] Tous les tests passent (`npm test`)
- [ ] TypeScript compile sans erreur (`npm run type-check`)
- [ ] Le code est formaté (`npm run format`)
- [ ] Aucune erreur de linting (`npm run lint`)
- [ ] Aucun console.log ni debugger oublié
- [ ] Le build fonctionne (`npm run build`)
- [ ] Les changements sont testés en local
- [ ] Le message de commit est clair et suit les conventions

## Revue de code

- [ ] La PR a une description claire
- [ ] Des captures d'écran/GIF sont fournis (si l'UI change)
- [ ] Le ticket associé est référencé
- [ ] Les relecteurs sont assignés
- [ ] Le pipeline CI/CD passe
- [ ] Les changements sont approuvés par au moins un relecteur

## Après le merge

- [ ] Fonctionnalité déployée en staging
- [ ] Fonctionnalité testée en staging
- [ ] Fonctionnalité validée par le Product Owner
- [ ] Fonctionnalité déployée en production
- [ ] Monitoring de production vérifié
- [ ] Documentation mise à jour (si nécessaire)

## Notes

- Cette checklist est un guide : adaptez-la à votre projet
- Certains points peuvent ne pas s'appliquer à toutes les fonctionnalités
- Exercez votre jugement pour déterminer ce qui compte
