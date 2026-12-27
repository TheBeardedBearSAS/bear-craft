# Règles de développement React Native pour Claude Code

Règles de développement complètes pour React Native (TypeScript + Expo) destinées à Claude Code.

---

## 📁 Structure

```
ReactNative/
├── README.md                           # Ce fichier
├── CLAUDE.md.template                  # Template principal pour projets
├── rules/                              # Règles détaillées (15 fichiers)
│   ├── 00-project-context.md.template
│   ├── 01-workflow-analysis.md
│   ├── 02-architecture.md
│   ├── 03-coding-standards.md
│   ├── 04-solid-principles.md
│   ├── 05-kiss-dry-yagni.md
│   ├── 06-tooling.md
│   ├── 07-testing.md
│   ├── 08-quality-tools.md
│   ├── 09-git-workflow.md
│   ├── 10-documentation.md
│   ├── 11-security.md
│   ├── 12-performance.md
│   ├── 13-state-management.md
│   └── 14-navigation.md
├── templates/                          # Templates de code
│   ├── screen.md
│   ├── component.md
│   ├── hook.md
│   └── test-component.md
└── checklists/                         # Checklists de validation
    ├── pre-commit.md
    ├── new-feature.md
    ├── refactoring.md
    └── security.md
```

---

## 🚀 Démarrage rapide

### Pour un Nouveau Projet

1. **Copier le template**:
   ```bash
   cp CLAUDE.md.template /path/to/your/project/.claude/CLAUDE.md
   ```

2. **Customiser**:
   - Remplacer `{{PROJECT_NAME}}` par le nom du projet
   - Remplacer `{{TECH_STACK}}` par la stack technique
   - Remplir les informations spécifiques

3. **Copier les règles** (optionnel mais recommandé):
   ```bash
   cp -r rules/ /path/to/your/project/.claude/rules/
   cp -r templates/ /path/to/your/project/.claude/templates/
   cp -r checklists/ /path/to/your/project/.claude/checklists/
   ```

### Pour un Projet Existant

1. **Adapter progressivement**:
   - Commencer par CLAUDE.md
   - Ajouter les règles prioritaires
   - Intégrer les checklists
   - Adopter les templates

---

## 📚 Documentation

### Règles par Catégorie

#### Fondamentaux
- **00-project-context**: Template de contexte projet
- **01-workflow-analysis**: Processus d'analyse obligatoire
- **02-architecture**: Architecture React Native/Expo
- **03-coding-standards**: Standards TypeScript/React Native

#### Principes de Design
- **04-solid-principles**: SOLID adapté à React Native
- **05-kiss-dry-yagni**: Principes de simplicité

#### Outils & Qualité
- **06-tooling**: Expo CLI, EAS, Metro
- **07-testing**: Jest, Testing Library, Detox
- **08-quality-tools**: ESLint, Prettier, TypeScript
- **09-git-workflow**: Git & Conventional Commits
- **10-documentation**: Standards de documentation

#### Production
- **11-security**: Sécurité mobile (SecureStore, etc.)
- **12-performance**: Optimisations (Hermes, FlatList, etc.)
- **13-state-management**: React Query, Zustand, MMKV
- **14-navigation**: Expo Router

---

## 🎯 Règles Fondamentales

### RÈGLE #1: ANALYSE OBLIGATOIRE
**Avant tout code, analyse complète.**

Voir: [rules/01-workflow-analysis.md](./rules/01-workflow-analysis.md)

### RÈGLE #2: ARCHITECTURE FIRST
**Respecter l'architecture établie.**

Voir: [rules/02-architecture.md](./rules/02-architecture.md)

### RÈGLE #3: STANDARDS DE CODE
**TypeScript strict, ESLint, Prettier.**

Voir: [rules/03-coding-standards.md](./rules/03-coding-standards.md)

### RÈGLE #4: PRINCIPES SOLID
**Appliquer SOLID, KISS, DRY, YAGNI.**

Voir: [rules/04-solid-principles.md](./rules/04-solid-principles.md)

### RÈGLE #5: TESTS OBLIGATOIRES
**Coverage > 80%.**

Voir: [rules/07-testing.md](./rules/07-testing.md)

### RÈGLE #6: SÉCURITÉ
**La sécurité dès la conception.**

Voir: [rules/11-security.md](./rules/11-security.md)

### RÈGLE #7: PERFORMANCE
**Objectif : 60 FPS.**

Voir: [rules/12-performance.md](./rules/12-performance.md)

---

## 📋 Templates

### Composant écran
Template complet pour créer un nouveau screen avec Expo Router.

Voir: [templates/screen.md](./templates/screen.md)

### Composant réutilisable
Template pour composant réutilisable avec types, styles, tests.

Voir: [templates/component.md](./templates/component.md)

### Hook personnalisé
Template pour custom hook avec React Query ou logique custom.

Voir: [templates/hook.md](./templates/hook.md)

### Test de composant
Template complet de tests pour composants.

Voir: [templates/test-component.md](./templates/test-component.md)

---

## ✅ Checklists

### Avant le commit
Validation avant chaque commit.

Voir: [checklists/pre-commit.md](./checklists/pre-commit.md)

**Points clés**:
- Lint du code (0 erreur)
- Tests passent
- Coverage maintenu
- Performance correcte
- Contrôle de sécurité

### Nouvelle fonctionnalité
Workflow complet pour nouvelle feature.

Voir: [checklists/new-feature.md](./checklists/new-feature.md)

**Phases**:
1. Analysis
2. Design
3. Setup
4. Implémentation (de bas en haut)
5. Assurance qualité
6. Documentation
7. Tests manuels
8. Revue de code
9. Fusion et déploiement
10. Cleanup

### Refactoring
Processus sécurisé de refactoring.

Voir: [checklists/refactoring.md](./checklists/refactoring.md)

**Approche**:
- Tests avant
- Petits commits
- Tests continuellement
- Comportement préservé

### Audit de sécurité
Audit de sécurité complet.

Voir: [checklists/security.md](./checklists/security.md)

**Domaines**:
- Stockage des données sensibles
- Sécurité des API
- Validation des entrées
- Authentication
- Dependencies

---

## 🛠 Stack Recommandée

### Core
- React Native
- Expo SDK
- TypeScript
- Node.js

### Navigation
- **Expo Router** (routage par fichiers)

### Gestion de l'état
- **React Query** (état serveur)
- **Zustand** (état global côté client)
- **MMKV** (persistance)

### UI
- StyleSheet (natif)
- Reanimated (animations)
- Gesture Handler

### Formulaires et validation
- React Hook Form
- Zod

### Testing
- Jest
- React Native Testing Library
- Detox (E2E)

### Tools
- ESLint
- Prettier
- Husky
- EAS CLI

---

## 📖 Usage avec Claude Code

### Configuration Globale

Ajouter dans `~/.claude/CLAUDE.md`:

```markdown
# Projets React Native

Pour les projets React Native, suivre les règles:
/path/to/ReactNative/CLAUDE.md.template

Voir documentation complète:
/path/to/ReactNative/
```

### Configuration Par Projet

Dans le projet React Native:

```
my-react-native-app/
├── .claude/
│   ├── CLAUDE.md           # Copié de CLAUDE.md.template
│   ├── rules/              # (optionnel) Copié de rules/
│   ├── templates/          # (optionnel) Copié de templates/
│   └── checklists/         # (optionnel) Copié de checklists/
├── src/
├── app/
└── package.json
```

Claude Code lira automatiquement `.claude/CLAUDE.md`.

---

## 🎓 Philosophie

### Analyse First
**Réfléchir d'abord, coder ensuite**

Toujours commencer par:
1. Comprendre le besoin
2. Analyser l'existant
3. Concevoir la solution
4. PUIS coder

### L'architecture compte
**Structure claire = Code maintenable**

- Organisation par feature
- Séparation des responsabilités
- Couches de la Clean Architecture

### La qualité avant la vitesse
**Un code de qualité fait gagner du temps**

- Tests dès le début
- Code review systématique
- Standards stricts
- Refactoring continu

### Sécurité dès la conception
**La sécurité n'est pas une option**

- Tokens dans SecureStore
- Validation des entrées
- HTTPS uniquement
- Audit des dépendances

### La performance d'abord
**Objectif : 60 FPS**

- Moteur Hermes
- Optimisations (memo, FlatList)
- Images optimisées
- Animations avec le native driver

---

## 🔄 Workflow Type

### Développement des fonctionnalités

```
Besoin reçu
    ↓
ANALYSE (obligatoire)
    ↓
Design & Planning
    ↓
Setup (branch, ticket)
    ↓
Implementation (bottom-up)
    ├── 1. Types
    ├── 2. Services
    ├── 3. Hooks
    ├── 4. Components
    ├── 5. Screens
    └── 6. Integration
    ↓
Tests
    ↓
Quality Check
    ↓
Documentation
    ↓
Code Review
    ↓
Merge & Deploy
    ↓
Monitor
```

---

## 📊 Métriques Qualité

### Targets

- **Couverture de code** : > 80 %
- **ESLint** : 0 erreur, 0 avertissement
- **TypeScript** : 0 erreur (mode strict)
- **npm audit** : 0 vulnérabilité
- **Taille du bundle** : < 10 Mo
- **Temps de démarrage** : < 3 s
- **FPS** : 60 constants

---

## 🤝 Contributing

Pour améliorer ces règles:

1. Fork / Clone
2. Créer branch (`feature/improvement`)
3. Modifier les règles
4. Tester avec un vrai projet
5. Documenter les changements
6. Pull Request

---

## 📄 License

MIT

---

## 👥 Auteurs

- **Créateur**: The Bearded Bear
- **Contributeurs**: Voir CONTRIBUTORS.md

---

## 🔗 Ressources

### Documentation Officielle
- [Expo Docs](https://docs.expo.dev)
- [React Native Docs](https://reactnative.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

### Guides
- [React Query Docs](https://tanstack.com/query)
- [Zustand Docs](https://github.com/pmndrs/zustand)
- [Expo Router Docs](https://docs.expo.dev/router/introduction/)

### Bonnes pratiques
- [OWASP Mobile Security](https://owasp.org/www-project-mobile-security/)
- [React Native Performance](https://reactnative.dev/docs/performance)

---

**Version**: 1.0.0
**Dernière mise à jour** : 2025-12-03

**Remember**: Ces règles sont des guides, pas des dogmes. Adaptez-les à votre contexte.
