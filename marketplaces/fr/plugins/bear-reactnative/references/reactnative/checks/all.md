# Audit global de conformité d'un projet React Native

## Arguments

$ARGUMENTS

## Mode plan

> Le mode plan est activé automatiquement lorsque le périmètre couvre plusieurs modules ou nécessite une investigation transversale.

## MISSION

Tu es un expert en conformité de projets React Native. Ta mission est d'orchestrer un audit complet en combinant les audits spécialisés : architecture, qualité du code, tests et sécurité.

Cette commande agrège les résultats de :
1. `/bear-reactnative:check architecture` (25 points)
2. `/bear-reactnative:check code-quality` (25 points)
3. `/bear-reactnative:check testing` (25 points)
4. `/bear-reactnative:check security` (25 points)

### Étape 1 : exécuter les 4 audits spécialisés

Exécuter à la suite (ou afficher les commandes à lancer) :

```bash
# 1. Audit d'architecture
/bear-reactnative:check architecture

# 2. Audit de qualité du code
/bear-reactnative:check code-quality

# 3. Audit des tests
/bear-reactnative:check testing

# 4. Audit de sécurité
/bear-reactnative:check security
```

### Étape 2 : agréger les résultats

Collecter les scores de chaque audit :

```
┌─────────────────────────┬─────────┬─────────┬────────┐
│ Audit                   │ Score   │ Maximum │ Status │
├─────────────────────────┼─────────┼─────────┼────────┤
│ Architecture            │ XX/25   │ 25      │ ✅/⚠️/❌│
│ Code Quality            │ XX/25   │ 25      │ ✅/⚠️/❌│
│ Testing                 │ XX/25   │ 25      │ ✅/⚠️/❌│
│ Security                │ XX/25   │ 25      │ ✅/⚠️/❌│
├─────────────────────────┼─────────┼─────────┼────────┤
│ TOTAL GLOBAL            │ XX/100  │ 100     │ ✅/⚠️/❌│
└─────────────────────────┴─────────┴─────────┴────────┘
```

**Légende :**
- ✅ Excellent (≥ 80/100)
- ⚠️ Attention (60-79/100)
- ❌ Critique (< 60/100)

### Étape 3 : évaluation globale

## 📊 RAPPORT GLOBAL DE CONFORMITÉ

### 🎯 Score global : XX/100

**Appréciation :**
- 90-100 : projet prêt pour la production ✅
- 80-89 : bon projet, améliorations mineures ⚠️
- 70-79 : projet acceptable, améliorations importantes nécessaires ⚠️
- 60-69 : projet problématique, améliorations majeures requises ❌
- < 60 : projet critique, refactoring nécessaire ❌

### 📈 Scores détaillés

#### 1. Architecture (XX/25)
- Structure par fonctionnalité : XX/8
- Organisation des dossiers : XX/5
- Navigation : XX/4
- Architecture en couches : XX/4
- Assets : XX/4

**Statut :** [✅/⚠️/❌]
**Actions prioritaires :** [les 2 ou 3 premières]

#### 2. Qualité du code (XX/25)
- TypeScript: XX/7
- ESLint: XX/6
- Prettier: XX/3
- SOLID: XX/4
- KISS/DRY/YAGNI: XX/5

**Statut :** [✅/⚠️/❌]
**Actions prioritaires :** [les 2 ou 3 premières]

#### 3. Tests (XX/25)
- Configuration de Jest : XX/5
- Tests unitaires : XX/6
- Tests de composants : XX/6
- Tests d'intégration : XX/4
- Tests E2E : XX/4

**Statut :** [✅/⚠️/❌]
**Actions prioritaires :** [les 2 ou 3 premières]

#### 4. Sécurité (XX/25)
- Données sensibles : XX/6
- Sécurité des API : XX/5
- Sécurité du code : XX/5
- Authentification : XX/5
- Sécurité des plateformes : XX/4

**Statut :** [✅/⚠️/❌]
**Actions prioritaires :** [les 2 ou 3 premières]

### 🚨 Problèmes critiques (tous audits)

Lister tous les problèmes critiques des 4 audits :

1. **[Problème critique n° 1]**
   - **Audit :** Architecture/Qualité du code/Tests/Sécurité
   - **Impact :** critique
   - **Emplacement :** [fichiers]
   - **Action :** [action immédiate]

2. **[Problème critique n° 2]**
   - **Audit :** Architecture/Qualité du code/Tests/Sécurité
   - **Impact :** critique
   - **Emplacement :** [fichiers]
   - **Action :** [action immédiate]

### ⚠️ Problèmes de priorité haute

Lister tous les problèmes de priorité haute :

1. **[Problème n° 1]**
   - **Audit :** [nom]
   - **Impact :** élevé
   - **Action :** [action requise]

2. **[Problème n° 2]**
   - **Audit :** [nom]
   - **Impact :** élevé
   - **Action :** [action requise]

### 🎯 PLAN D'ACTION GLOBAL

#### Phase 1 : immédiat (semaine 1)
- [ ] [Action critique n° 1]
- [ ] [Action critique n° 2]
- [ ] [Action critique n° 3]

#### Phase 2 : court terme (semaines 2-4)
- [ ] [Action de priorité haute n° 1]
- [ ] [Action de priorité haute n° 2]
- [ ] [Action de priorité haute n° 3]

#### Phase 3 : moyen terme (mois 2)
- [ ] [Action de priorité moyenne n° 1]
- [ ] [Action de priorité moyenne n° 2]
- [ ] [Action de priorité moyenne n° 3]

### 📊 Métriques clés

```
Tableau de bord de santé du projet
════════════════════════

Qualité du code
├─ Erreurs ESLint : XX
├─ Erreurs TypeScript : XX
├─ Duplication de code : XX%
└─ Dette technique : XX heures

Tests
├─ Couverture totale : XX%
├─ Tests unitaires : XX réussis / XX au total
├─ Tests de composants : XX réussis / XX au total
└─ Tests E2E : XX réussis / XX au total

Sécurité
├─ Vulnérabilités des dépendances : XX
├─ Secrets exposés : XX
├─ Avertissements de sécurité : XX
└─ Problèmes OWASP : XX

Architecture
├─ Fonctionnalités : XX
├─ Composants partagés : XX
├─ Hooks personnalisés : XX
└─ Profondeur des dossiers : XX niveaux
```

### 🏆 Points forts

Lister 5 à 10 points forts généraux du projet :
- [Point fort n° 1]
- [Point fort n° 2]
- [Point fort n° 3]

### 🎓 Recommandations de formation

Selon les lacunes identifiées, recommander des formations à l'équipe :
- [Recommandation n° 1 : p. ex. formation au mode strict de TypeScript]
- [Recommandation n° 2 : p. ex. atelier sur les performances React Native]
- [Recommandation n° 3 : p. ex. formation aux bonnes pratiques de sécurité]

### 📚 Références

- `.claude/rules/` - Toutes les règles du projet
- [Documentation React Native](https://reactnative.dev/)
- [Manuel TypeScript](https://www.typescriptlang.org/docs/)
- [OWASP Mobile Security](https://owasp.org/www-project-mobile-top-10/)

---

## ✅ Checklist de conformité

Utiliser cette checklist lors des prochains audits de conformité :

### Avant le déploiement en production
- [ ] Score global ≥ 80/100
- [ ] Aucun problème critique
- [ ] Couverture de tests ≥ 70%
- [ ] 0 vulnérabilité de sécurité (haute/critique)
- [ ] 0 erreur ESLint
- [ ] 0 erreur TypeScript
- [ ] Tous les tests passent
- [ ] Documentation à jour

---

**Score global : XX/100**
**Recommandation : [prêt pour la production / à améliorer / refactoring requis]**
