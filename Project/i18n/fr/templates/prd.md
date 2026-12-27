# Document d'exigences produit (PRD)

## Informations sur le document

| Champ | Valeur |
|-------|-------|
| **Nom du produit** | {product_name} |
| **Version** | {version} |
| **Date** | {date} |
| **Auteur** | {author} |
| **Statut** | Brouillon / En revue / Approuvé |

---

## 1. Résumé exécutif

### 1.1 Objectif
Brève description de ce que ce produit ou cette fonctionnalité vise à accomplir.

### 1.2 Contexte
Contexte et historique ayant conduit à cette initiative.

### 1.3 Périmètre
Vue d'ensemble de ce qui est inclus et exclu.

---

## 2. Problem Statement

### 2.1 Situation actuelle
Décrivez l'état actuel et ses limites.

### 2.2 Points de douleur
| Point de douleur | Impact | Utilisateurs concernés |
|------------|--------|----------------|
| {pain_1} | Élevé/Moyen/Faible | {users} |
| {pain_2} | Élevé/Moyen/Faible | {users} |

### 2.3 Opportunité
Quelle opportunité la résolution de ce problème offre-t-elle ?

---

## 3. Goals & Success Metrics

### 3.1 Objectifs métier
- **Objectif principal** : {goal}
- **Objectifs secondaires** : {goals}

### 3.2 Objectifs utilisateur
- En tant que {persona}, je veux {goal} afin de {benefit}

### 3.3 Indicateurs clés de performance (KPI)

| KPI | Valeur actuelle | Cible | Échéance |
|-----|------------------|--------|----------|
| {metric_1} | {current} | {target} | {date} |
| {metric_2} | {current} | {target} | {date} |

### 3.4 Critères de succès
- [ ] Critère 1
- [ ] Critère 2
- [ ] Critère 3

---

## 4. Target Users

### 4.1 Personas principaux

#### Persona 1 : {name}
- **Rôle** : {role}
- **Données démographiques** : {demographics}
- **Objectifs** : {goals}
- **Frustrations** : {frustrations}
- **Aisance technique** : Faible / Moyenne / Élevée

#### Persona 2 : {name}
- **Rôle** : {role}
- **Données démographiques** : {demographics}
- **Objectifs** : {goals}
- **Frustrations** : {frustrations}
- **Aisance technique** : Faible / Moyenne / Élevée

### 4.2 Personas secondaires
Brève description des types d'utilisateurs secondaires.

### 4.3 Parcours utilisateur

```
[Découverte] → [Considération] → [Décision] → [Intégration] → [Usage] → [Recommandation]
     ↓              ↓               ↓             ↓            ↓           ↓
  {touchpoint}  {touchpoint}   {touchpoint}  {touchpoint} {touchpoint} {touchpoint}
```

---

## 5. Exigences fonctionnelles

### 5.1 Indispensables (P0) - MVP
| ID | Exigence | User story | Critères d'acceptation |
|----|-------------|------------|---------------------|
| FR-001 | {requirement} | En tant que {persona}, je veux... | Given/When/Then |
| FR-002 | {requirement} | En tant que {persona}, je veux... | Given/When/Then |

### 5.2 Souhaitables (P1) - Post-MVP
| ID | Exigence | User story | Critères d'acceptation |
|----|-------------|------------|---------------------|
| FR-010 | {requirement} | En tant que {persona}, je veux... | Given/When/Then |

### 5.3 Optionnelles (P2) - Plus tard
| ID | Exigence | User story | Critères d'acceptation |
|----|-------------|------------|---------------------|
| FR-020 | {requirement} | En tant que {persona}, je veux... | Given/When/Then |

---

## 6. Exigences non fonctionnelles

### 6.1 Performance
| Métrique | Exigence |
|--------|-------------|
| Temps de chargement des pages | < 2 secondes |
| Temps de réponse de l'API | < 200ms (p95) |
| Utilisateurs simultanés | 1000+ |
| Disponibilité | 99.9% |

### 6.2 Sécurité
- [ ] Authentification : {method}
- [ ] Autorisation : {method}
- [ ] Chiffrement des données : au repos et en transit
- [ ] Conformité : RGPD, SOC2, etc.

### 6.3 Scalabilité
- Capacité de mise à l'échelle horizontale
- Stratégie de sharding de la base de données
- CDN pour les ressources statiques

### 6.4 Accessibilité (WCAG)
- [ ] Conformité WCAG 2.1 niveau AA
- [ ] Compatibilité avec les lecteurs d'écran
- [ ] Navigation au clavier
- [ ] Ratios de contraste des couleurs

### 6.5 Internationalisation
- [ ] Prise en charge multilingue : {languages}
- [ ] Prise en charge RTL : Oui/Non
- [ ] Localisation des devises et des dates

---

## 7. Scope & Constraints

### 7.1 Dans le périmètre
- Fonctionnalité A
- Fonctionnalité B
- Intégration avec X

### 7.2 Hors périmètre
- Fonctionnalité C (reportée en phase 2)
- Migration du système existant
- Applications mobiles natives

### 7.3 Contraintes
| Type | Contrainte | Impact |
|------|------------|--------|
| Technique | {constraint} | {impact} |
| Métier | {constraint} | {impact} |
| Ressources | {constraint} | {impact} |
| Calendrier | {constraint} | {impact} |

### 7.4 Assumptions
- Hypothèse 1
- Hypothèse 2
- Hypothèse 3

### 7.5 Dépendances
| Dépendance | Type | Responsable | Statut |
|------------|------|-------|--------|
| {dependency} | Interne/Externe | {team} | Dans les temps/À risque |

---

## 8. Calendrier et jalons

### 8.1 Calendrier général

```
Phase 1 : Cadrage et plan        [Semaine 1-2] ████░░░░░░░░
Phase 2 : Design et architecture [Semaine 3-4] ░░░░████░░░░
Phase 3 : Sprint de dév. 1       [Semaine 5-6] ░░░░░░░░████
Phase 4 : Sprint de dév. 2       [Semaine 7-8] ░░░░░░░░░░░░
Phase 5 : Tests et QA            [Semaine 9]   ░░░░░░░░░░░░
Phase 6 : Lancement et suivi     [Semaine 10]  ░░░░░░░░░░░░
```

### 8.2 Jalons

| Jalon | Description | Date cible | Responsable |
|-----------|-------------|-------------|-------|
| M1 | PRD approuvé | {date} | Produit |
| M2 | Spécification technique terminée | {date} | Ingénierie |
| M3 | MVP prêt | {date} | Ingénierie |
| M4 | Lancement bêta | {date} | Produit |
| M5 | Disponibilité générale (GA) | {date} | Produit |

---

## 9. Risks & Mitigations

| ID | Risque | Impact | Probabilité | Stratégie de mitigation | Responsable |
|----|------|--------|-------------|---------------------|-------|
| R1 | {risk} | Élevé | Moyenne | {mitigation} | {owner} |
| R2 | {risk} | Moyen | Faible | {mitigation} | {owner} |
| R3 | {risk} | Faible | Élevée | {mitigation} | {owner} |

---

## 10. Traçabilité des exigences

### 10.1 Identifiants des exigences

Chaque exigence fonctionnelle de la section 5 porte un identifiant FR-xxx unique. Ces identifiants sont le principal point d'ancrage de la traçabilité entre user stories, code et tests.

| ID FR | Exigence | Priorité | Stories | Statut |
|-------|-------------|----------|---------|--------|
| FR-001 | {requirement} | P0/P1/P2 | US-{xxx} | Brouillon / Couvert / Vérifié |

### 10.2 Synthèse de la couverture

| Métrique | Nombre | Pourcentage |
|--------|-------|------------|
| Exigences au total | {n} | 100% |
| Couvertes par des stories | {n} | {%} |
| Couvertes par du code | {n} | {%} |
| Couvertes par des tests | {n} | {%} |

> Lancez `/bear-project:trace --gaps` pour générer un rapport de couverture à jour.
> Lancez `/bear-project:trace` pour voir la matrice de traçabilité bidirectionnelle complète.

---

## 11. Parties prenantes et approbation

### 11.1 Parties prenantes

| Nom | Rôle | Responsabilité |
|------|------|----------------|
| {name} | Product Owner | Validation finale |
| {name} | Tech Lead | Faisabilité technique |
| {name} | Responsable design | Validation UX |
| {name} | Responsable QA | Validation de la qualité |

### 11.2 Signatures d'approbation

| Rôle | Nom | Date | Signature |
|------|------|------|-----------|
| Product Owner | | | |
| Responsable ingénierie | | | |
| Responsable design | | | |

---

## 12. Annexes

### 12.1 Glossaire
| Terme | Définition |
|------|------------|
| {term} | {definition} |

### 12.2 Références
- [Lien vers un document associé]
- [Lien vers les recherches]
- [Lien vers l'analyse concurrentielle]

### 12.3 Historique des révisions
| Version | Date | Auteur | Modifications |
|---------|------|--------|---------|
| 0.1 | {date} | {author} | Première version |
| 1.0 | {date} | {author} | Version approuvée |
