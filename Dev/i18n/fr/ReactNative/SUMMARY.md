# Résumé - Règles de développement React Native

Récapitulatif complet de tous les fichiers créés pour le développement React Native avec Claude Code.

---

## 📊 Statistiques

- **Total fichiers**: 25 fichiers markdown
- **Taille totale**: ~274 KB
- **Lignes de code**: ~8,000+ lignes de documentation
- **Catégories**: 4 (Rules, Templates, Checklists, Docs)

---

## 📁 Structure Complète

```
ReactNative/
├── README.md                              ✅ Guide d'utilisation
├── SUMMARY.md                             ✅ Ce fichier
├── CLAUDE.md.template                     ✅ Template principal (12 KB)
│
├── rules/                                 ✅ 15 règles détaillées
│   ├── 00-project-context.md.template    ✅ Template contexte projet (9.2 KB)
│   ├── 01-workflow-analysis.md           ✅ Analyse obligatoire (18 KB)
│   ├── 02-architecture.md                ✅ Architecture RN (32 KB)
│   ├── 03-coding-standards.md            ✅ Standards TypeScript (25 KB)
│   ├── 04-solid-principles.md            ✅ Principes SOLID (27 KB)
│   ├── 05-kiss-dry-yagni.md              ✅ Simplicité (25 KB)
│   ├── 06-tooling.md                     ✅ Outils Expo/EAS (4.4 KB)
│   ├── 07-testing.md                     ✅ Testing (8.5 KB)
│   ├── 08-quality-tools.md               ✅ ESLint/Prettier (2.2 KB)
│   ├── 09-git-workflow.md                ✅ Git & Conventional Commits (4.5 KB)
│   ├── 10-documentation.md               ✅ Documentation (4.4 KB)
│   ├── 11-security.md                    ✅ Sécurité mobile (16 KB)
│   ├── 12-performance.md                 ✅ Performance (15 KB)
│   ├── 13-state-management.md            ✅ State management (13 KB)
│   └── 14-navigation.md                  ✅ Expo Router (12 KB)
│
├── templates/                             ✅ 4 templates de code
│   ├── screen.md                         ✅ Template screen (3.7 KB)
│   ├── component.md                      ✅ Template composant (3.6 KB)
│   ├── hook.md                           ✅ Template hook (4.6 KB)
│   └── test-component.md                 ✅ Template test (6.3 KB)
│
├── checklists/                            ✅ 4 checklists validation
│   ├── pre-commit.md                     ✅ Pre-commit (2.4 KB)
│   ├── new-feature.md                    ✅ Nouvelle feature (4.5 KB)
│   ├── refactoring.md                    ✅ Refactoring (5.9 KB)
│   └── security.md                       ✅ Security audit (7.0 KB)
│
└── examples/                              📁 (vide, pour exemples futurs)
```

---

## 📚 Contenu Détaillé

### 🎯 Fichiers Principaux

#### README.md (6.5 KB)
- Vue d'ensemble complète
- Guide de démarrage rapide
- Structure du projet
- Usage avec Claude Code
- Philosophie et workflow
- Ressources

#### CLAUDE.md.template (12 KB)
- Template principal pour projets
- Contexte projet
- 7 règles fondamentales
- Stack technique
- Commandes essentielles
- Architecture
- Documentation complète
- Workflow type
- Instructions pour Claude Code

---

### 📖 Rules (15 fichiers, ~190 KB)

#### 00-project-context.md.template (9.2 KB)
Template avec placeholders pour:
- Informations générales
- Configuration Expo
- Stack technique détaillée
- Environnements
- APIs et services
- Features
- Contraintes techniques
- Build et déploiement
- Équipe
- Conventions

#### 01-workflow-analysis.md (18 KB)
**Règle absolue**: Analyse obligatoire avant codage
- Phase 1: Compréhension besoin
- Phase 2: Analyse technique
- Phase 3: Identification impacts
- Phase 4: Conception solution
- Phase 5: Plan implémentation
- Phase 6: Validation pré-implémentation
- Exemples complets (feature, bug fix)

#### 02-architecture.md (32 KB)
Architecture React Native complète:
- Principes architecturaux (Clean Architecture)
- Organisation par feature
- Structure dossiers détaillée
- Détail des couches (4 layers)
- App Router (Expo Router)
- Composants (UI, Smart, Compound)
- Patterns de hooks
- State management multi-niveau
- Services (API, stockage)
- Navigation
- Code propre à chaque plateforme
- Modules natifs
- Bonnes pratiques (DI, Repository, Adapter)

#### 03-coding-standards.md (25 KB)
Standards TypeScript/React Native:
- Configuration du mode strict de TypeScript
- Annotations de types
- Interface ou Type
- Generics et Type Guards
- Types utilitaires
- Standards de composants (fonctionnels, structure)
- Déstructuration des props
- Rendu conditionnel
- Gestionnaires d'événements
- Standards des hooks (nommage, structure, règles)
- Tableaux de dépendances
- Standards de style (StyleSheet, organisation)
- Styles dynamiques
- Intégration du thème
- Patterns propres à chaque plateforme
- Organisation des imports
- Gestion des erreurs
- Performance (mémoïsation, FlatList)
- Conventions de nommage
- Commentaires et JSDoc

#### 04-solid-principles.md (27 KB)
SOLID adapté React Native:
- **S**RP: Single Responsibility (exemples User Profile)
- **O**CP : ouvert/fermé (variantes de Button, abstraction du stockage)
- **L**SP : substitution de Liskov (contrats de Button, composants de liste)
- **I**SP : ségrégation des interfaces (ArticleCard, composants de formulaire)
- **D**IP : inversion des dépendances (pattern Repository, DI)
- Exemples complets pour chaque principe
- Bénéfices et anti-patterns

#### 05-kiss-dry-yagni.md (25 KB)
Principes de simplicité:
- **KISS**: Keep It Simple
  - Sur-ingénierie ou solutions simples
  - State management simple
  - Data fetching simple
  - Rendu conditionnel
- **DRY**: Don't Repeat Yourself
  - Code dupliqué → Code réutilisé
  - Utilitaires de validation
  - Hooks et composants réutilisables
  - Styles centralisés
  - Règle des 3
- **YAGNI**: You Aren't Gonna Need It
  - Over-engineering futur
  - Pagination, i18n, theme "au cas où"
  - Quand anticiper (security, performance)
- Balance entre les 3 principes

#### 06-tooling.md (4.4 KB)
Outils Expo/EAS:
- Expo CLI (installation, commandes)
- EAS (Build, Update, Submit)
- Configuration d'eas.json
- Configuration du bundler Metro
- Outils de développement (React Native DevTools)
- Extensions VS Code
- Gestion des paquets (npm vs yarn)

#### 07-testing.md (8.5 KB)
Testing complet:
- Types de tests (Unit, Component, Integration, E2E)
- Configuration de Jest
- Tests unitaires (utilitaires, services)
- Tests de composants (Testing Library)
- Tests des hooks
- Testing avec React Query
- E2E avec Detox
- Organisation des tests
- Coverage

#### 08-quality-tools.md (2.2 KB)
Outils qualité:
- Configuration d'ESLint
- Configuration de Prettier
- Mode strict de TypeScript
- Hooks de pre-commit (Husky)
- lint-staged

#### 09-git-workflow.md (4.5 KB)
Git et Conventional Commits :
- Stratégie de branches
- Nommage des branches
- Conventional Commits (types, format)
- Exemples complets
- Workflow de développement d'une fonctionnalité
- Processus de hotfix
- Modèle de Pull Request
- Bonnes pratiques
- Commandes Git utiles

#### 10-documentation.md (4.4 KB)
Standards documentation:
- Commentaires JSDoc
- Documentation des composants
- Structure du README
- Inline comments (quand/comment)
- ADR (Architecture Decision Records)
- Documentation d'API
- Changelog

#### 11-security.md (16 KB)
Sécurité mobile complète:
- **Stockage sécurisé** : SecureStore, chiffrement MMKV
- **Sécurité des API** : gestion des jetons, intercepteurs, certificate pinning
- **Validation des entrées** : schémas Zod, assainissement
- **Authentification biométrique** : installation, implémentation
- **Obfuscation du code** : R8 (Android)
- **Variables d'environnement** : .env, EAS Secrets
- **Sécurité réseau** : HTTPS, délai d'expiration
- **Sécurité de l'écran** : blocage des captures
- **Sécurité des deep links** : validation
- **Checklist de sécurité** (développement, préproduction, après mise en production)
- **Vulnérabilités courantes** (XSS, injection SQL, MITM)

#### 12-performance.md (15 KB)
Optimisations de performance :
- **Hermes Engine**: Configuration, Bénéfices
- **Optimisation de FlatList** : props, mémoïsation, getItemLayout
- **Optimisation des images** : expo-image, redimensionnement, lazy loading
- **Mémoïsation** : React.memo, useMemo, useCallback
- **Performances des animations** : native driver, Reanimated, LayoutAnimation
- **Taille du bundle** : analyse, découpage du code, suppression de l'inutilisé
- **Performances réseau** : regroupement, cache, pagination
- **JavaScript Performance**: Éviter inline, Debounce
- **Gestion de la mémoire** : nettoyage, annulation de l'asynchrone
- **Outils de profiling** : React DevTools, Performance Monitor
- **Checklist de performance**
- **Métriques** (objectifs : 60 FPS, démarrage < 3 s, etc.)

#### 13-state-management.md (13 KB)
State management multi-niveau:
- **React Query** : installation, requêtes, mutations, mises à jour optimistes, requêtes infinies
- **Zustand** : store de base, persistant (MMKV), sélecteurs, slices
- **MMKV** : stockage rapide, stockage chiffré
- **Decision Tree**: Quel outil pour quel besoin
- **Bonnes pratiques** : ne pas mélanger les responsabilités, utiliser des sélecteurs, normaliser les données
- **Prise en charge hors ligne** : useOfflineQuery
- **Checklist**

#### 14-navigation.md (12 KB)
Expo Router (navigation) :
- Installation et configuration
- **Routage par fichiers** : structure de base, layout racine
- **Groupes de routes** : onglets, groupes d'authentification
- **Routes dynamiques** : paramètre unique, multiples, catch-all
- **API de navigation** : router.push/replace/back, useRouter, useNavigation
- **Deep linking** : configuration, traitement
- **Écrans modaux** : configuration
- **Routes protégées** : contrôle d'authentification
- **Navigation typée** : types TypeScript
- **Patterns de navigation** : onglets + pile, tiroir, onboarding
- **Options des écrans** : configuration par écran
- **Bonnes pratiques** : organiser par feature, groupes de routes, typer les paramètres

---

### 🎨 Templates (4 fichiers, ~18 KB)

#### screen.md (3.7 KB)
Template screen complet:
- Structure complète (imports, state, hooks, handlers, render)
- Styles séparés
- Tests (rendu, chargement, états d'erreur)
- Screen options pour Expo Router

#### component.md (3.6 KB)
Template composant réutilisable:
- Structure (props, état, gestionnaires, rendu)
- Types séparés (interfaces)
- Styles (StyleSheet)
- Tests complets
- Export via l'index

#### hook.md (4.6 KB)
Template custom hook:
- Structure (état, refs, effets, callbacks, retour)
- Exemple avec React Query (CRUD operations)
- Tests (initialisation, récupération, erreurs, refetch)

#### test-component.md (6.3 KB)
Template test complet:
- Structure test (describe, beforeEach)
- Tests de rendu
- Tests d'interactions
- Tests des états (chargement, erreur, vide)
- Tests des comportements asynchrones
- Tests d'accessibilité
- Tests de style
- Tests des cas limites
- Tests de snapshot
- Tests d'intégration

---

### ✅ Checklists (4 fichiers, ~20 KB)

#### pre-commit.md (2.4 KB)
Validation avant commit:
- Qualité du code (lint, formatage, vérification des types)
- Tests (unitaires, composants, couverture)
- Standards de code (nommage, imports, DRY, JSDoc)
- Performance (mémoïsation, images, FlatList)
- Sécurité (secrets, validation, stockage)
- Architecture (SRP, séparation, DI)
- Documentation (README, JSDoc, changelog)
- Git (message, atomicité, branche)
- Vérification finale

#### new-feature.md (4.5 KB)
Workflow feature complète (10 phases):
1. **Analysis** (obligatoire): Besoin, user stories, use cases
2. **Conception** : architecture, modélisation des données, décisions techniques
3. **Préparation** : branche, ticket, dépendances
4. **Implémentation** (de bas en haut) : données → logique → UI → écrans → intégration
5. **Assurance qualité** : qualité du code, tests, performance, sécurité, accessibilité
6. **Documentation** : JSDoc, commentaires, README, ADR
7. **Manual Testing**: Fonctionnel, platforms, UX
8. **Revue de code** : PR, relecteurs, retours
9. **Fusion et déploiement** : staging, production, surveillance
10. **Nettoyage** : suppression de la branche, clôture du ticket
+ **Après le lancement** : métriques, retours, rétrospective

#### refactoring.md (5.9 KB)
Refactoring sécurisé (5 phases):
1. **Preparation**: Compréhension, documentation, tests
2. **Planification** : stratégie, évaluation des risques
3. **Refactoring** : changements incrémentaux, qualité du code, tests
4. **Validation** : tests automatisés, tests manuels, revue de code
5. **Déploiement** : avant, pendant, après
+ **Patterns de refactoring** : extraire une méthode, un composant, introduire un hook
+ **Pièges courants** : à éviter et à faire

#### security.md (7.0 KB)
Audit sécurité complet (16 sections):
1. Stockage des données sensibles
2. Sécurité des API
3. Validation des entrées
4. Authentification et autorisation
5. Sécurité du code
6. Sécurité de la plateforme (iOS/Android)
7. Sécurité réseau
8. Sécurité hors ligne
9. Gestion des erreurs
10. Sécurité des tiers
11. Sécurité des WebView
12. Sécurité biométrique
13. Obfuscation du code
14. Conformité (RGPD, CCPA, HIPAA)
15. Surveillance et réponse
16. Testing
+ **Score de sécurité** : critique/élevé/moyen/faible

---

## 🎯 Règles Fondamentales (Résumé)

### RÈGLE #1: ANALYSE OBLIGATOIRE
Avant tout code, analyse complète (6 phases).
**Ratio**: 1h analyse = 1h code minimum.

### RÈGLE #2: ARCHITECTURE FIRST
Respecter architecture feature-based + clean architecture.
**Structure** : données → logique → UI → écrans.

### RÈGLE #3: STANDARDS DE CODE
TypeScript strict, 0 erreur ESLint, formatage automatique Prettier.
**Qualité**: JSDoc, named exports, imports organisés.

### RÈGLE #4: PRINCIPES SOLID
Appliquer SOLID + KISS + DRY + YAGNI.
**Simplicité**: Code simple > Code clever.

### RÈGLE #5: TESTS OBLIGATOIRES
Coverage > 80%, tous types de tests.
**Tests** : unitaires + composants + intégration + E2E.

### RÈGLE #6: SÉCURITÉ
La sécurité dès la conception, SecureStore, validation.
**Protection**: Tokens sécurisés, HTTPS, audit dependencies.

### RÈGLE #7: PERFORMANCE
Objectif 60 FPS, Hermes, optimisations.
**Vitesse**: Memoization, FlatList, images, animations.

---

## 📦 Stack Technique Recommandée

### Core
- **React Native** (dernière version)
- **Expo SDK** (dernière version)
- **TypeScript** (mode strict)
- **Node.js** (22.13+)

### Navigation
- **Expo Router** (routage par fichiers)

### Gestion de l'état
- **React Query** (état serveur, cache)
- **Zustand** (état global côté client)
- **MMKV** (persistance rapide)

### UI et style
- **StyleSheet** (style natif)
- **Thème** (centralisé)
- **Reanimated** (animations)
- **Gesture Handler** (gestes)

### Formulaires et validation
- **React Hook Form** (gestion des formulaires)
- **Zod** (schémas de validation)

### Testing
- **Jest** (tests unitaires)
- **React Native Testing Library** (tests de composants)
- **Detox** (tests E2E)

### Outils de qualité
- **ESLint** (analyse statique)
- **Prettier** (formatage)
- **Husky** (hooks Git)
- **TypeScript** (vérification des types)

### Build et déploiement
- **EAS CLI** (Expo Application Services)
- **Metro** (bundler)

---

## 🚀 Utilisation

### Pour Nouveau Projet

```bash
# 1. Copier template
cp CLAUDE.md.template /my-project/.claude/CLAUDE.md

# 2. Customiser
# Remplacer {{PROJECT_NAME}}, {{TECH_STACK}}, etc.

# 3. Copier règles (optionnel)
cp -r rules/ /my-project/.claude/rules/
cp -r templates/ /my-project/.claude/templates/
cp -r checklists/ /my-project/.claude/checklists/
```

### Pour Projet Existant

```bash
# 1. Copier CLAUDE.md
cp CLAUDE.md.template /existing-project/.claude/CLAUDE.md

# 2. Adapter progressivement
# Commencer par règles prioritaires
```

---

## 💡 Highlights

### Documentation Complète
- **~8,000+ lignes** de documentation détaillée
- **50+ exemples** de code concrets
- **Plus de 100 extraits de code** React Native/TypeScript
- Français pour explications, English pour code

### Coverage Complet
- **Architecture** : Clean Architecture, organisation par feature
- **Standards de code** : TypeScript strict, ESLint, Prettier
- **Patterns** : SOLID, KISS, DRY, YAGNI
- **Tests** : unitaires, composants, intégration, E2E
- **Sécurité** : SecureStore, validation, HTTPS, audit
- **Performance** : Hermes, mémoïsation, FlatList, animations
- **État** : React Query, Zustand, MMKV
- **Navigation** : Expo Router, deep links, types

### Pratique
- **4 Templates** de code prêts à l'emploi
- **4 Checklists** de validation
- **15 Règles** détaillées
- **Workflow** complet (analysis → code → deploy)

---

## 📈 Métriques Qualité Targets

- **Couverture de code** : > 80 %
- **ESLint** : 0 erreur, 0 avertissement
- **TypeScript** : 0 erreur (mode strict)
- **npm audit** : 0 vulnérabilité
- **Taille du bundle** : < 10 Mo
- **Temps de démarrage** : < 3 s
- **FPS** : 60 constants
- **Mémoire** : < 200 Mo

---

## 🎓 Philosophie

### Réfléchir d'abord, coder ensuite
Analyse obligatoire avant tout code.

### L'architecture compte
Structure claire = Code maintenable.

### La qualité avant la vitesse
Code de qualité fait gagner du temps.

### La sécurité dès la conception
Sécurité dès le début, pas après.

### La performance d'abord
60 FPS target, optimizations natives.

---

## ✅ Complétude

### Règles: 15/15 ✅
- Toutes les règles essentielles couvertes
- De l'analyse au deployment
- Exemples concrets partout

### Templates: 4/4 ✅
- Écran, composant, hook, test
- Prêts à copier-coller
- Avec types, styles, tests

### Checklists: 4/4 ✅
- Pre-commit, fonctionnalité, refactoring, sécurité
- Validation complète
- Process clair

### Documentation: 100% ✅
- README complet
- Modèle CLAUDE.md
- Tous fichiers documentés

---

## 🔮 Futur (Potentiel)

### Extensions Possibles
- [ ] Exemples de code complets (folder examples/)
- [ ] Tutoriels vidéo
- [ ] Checklists interactives
- [ ] Snippets VS Code
- [ ] CLI tool pour setup
- [ ] Davantage de templates (service, store, etc.)

---

## 🏆 Conclusion

**Structure complète et professionnelle** pour développement React Native avec Claude Code:

✅ **25 fichiers** de documentation
✅ **~8,000+ lignes** de contenu détaillé
✅ **15 règles** essentielles
✅ **4 templates** prêts à l'emploi
✅ **4 checklists** de validation
✅ **100+ exemples** de code
✅ **Coverage complet**: Architecture → Security → Performance
✅ **Prêt à l'emploi** pour projets React Native/Expo

---

**Version**: 1.0.0
**Créé le**: 2025-12-03
**Auteur**: The Bearded Bear

**Remember**: Ces règles sont des guides pour produire du code de qualité. Adaptez-les à votre contexte spécifique.
