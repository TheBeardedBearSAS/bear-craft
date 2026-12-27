# Checklist Refactoring

Processus sécurisé pour refactorer du code existant.

---

## Phase 1 : Préparation

### Compréhension

- [ ] Code actuel compris
- [ ] Raison du refactoring claire
- [ ] Impact évalué
- [ ] Scope défini (pas trop large)

### Documentation

- [ ] Code actuel documenté (si pas déjà fait)
- [ ] Comportement actuel capturé
- [ ] Edge cases identifiés
- [ ] Dependencies mappées

### Tests

- [ ] Tests existants passent tous
- [ ] Coverage baseline établi
- [ ] Tests additionnels ajoutés si besoin
- [ ] Tests E2E pour comportement critique

---

## Phase 2 : Planification

### Strategy

- [ ] Approche définie (Big Bang vs Incremental)
- [ ] Pattern/Architecture cible défini
- [ ] Migration path planifié
- [ ] Rollback strategy préparée

### Évaluation des risques

- [ ] Risques identifiés
- [ ] Breaking changes anticipés
- [ ] Dependencies impact évalué
- [ ] Timeline estimé

---

## Phase 3 : Refactoring

### Changements incrémentaux

- [ ] Petits commits atomiques
- [ ] Tests passent après chaque commit
- [ ] Fonctionnalité préservée
- [ ] Pas de changements comportement

### Qualité du code

- [ ] Code plus simple (KISS)
- [ ] Duplication éliminée (DRY)
- [ ] SOLID principles respectés
- [ ] Naming amélioré
- [ ] Comments/JSDoc mis à jour

### Tests

- [ ] Tests passent continuellement
- [ ] Nouveaux tests si patterns changés
- [ ] Coverage maintenu ou amélioré
- [ ] Tests E2E valident comportement

---

## Phase 4 : Validation

### Tests automatisés

- [ ] Tests unitaires : tous au vert
- [ ] Tests de composants : tous au vert
- [ ] Tests d'intégration : tous au vert
- [ ] Tests E2E : tous au vert
- [ ] No regressions détectées

### Tests manuels

- [ ] Fonctionnalité testée manuellement
- [ ] Edge cases vérifiés
- [ ] Error cases testés
- [ ] Performance comparée

### Revue de code

- [ ] Self-review complet
- [ ] Diff analysé ligne par ligne
- [ ] Aucun changement accidentel
- [ ] Documentation mise à jour

---

## Phase 5 : Déploiement

### Avant le déploiement

- [ ] Tests CI/CD passent
- [ ] Code reviewed et approved
- [ ] Changelog mis à jour
- [ ] Plan de retour arrière prêt

### Deployment

- [ ] Déployer d'abord en staging
- [ ] Smoke tests en staging
- [ ] Surveiller le staging
- [ ] Deploy production (si OK)

### Après le déploiement

- [ ] Surveiller les erreurs
- [ ] Vérifier les métriques de performance
- [ ] Retours des utilisateurs
- [ ] Rollback si problème

---

## Patterns de refactoring

### Extraire une méthode

**Avant**:
```typescript
const processUser = (user: User) => {
  // 50 lignes de code
  const validated = validateEmail(user.email) && validateAge(user.age);
  if (!validated) throw new Error('Invalid');
  const processed = {
    ...user,
    fullName: user.firstName + ' ' + user.lastName,
    initials: user.firstName[0] + user.lastName[0],
  };
  return processed;
};
```

**Après**:
```typescript
const validateUser = (user: User): boolean => {
  return validateEmail(user.email) && validateAge(user.age);
};

const formatUserName = (user: User) => ({
  fullName: `${user.firstName} ${user.lastName}`,
  initials: `${user.firstName[0]}${user.lastName[0]}`,
});

const processUser = (user: User) => {
  if (!validateUser(user)) throw new Error('Invalid');
  return { ...user, ...formatUserName(user) };
};
```

- [ ] Fonctions longues découpées
- [ ] Responsabilité unique respectée
- [ ] Réutilisabilité améliorée

---

### Extraire un composant

**Avant**:
```typescript
const UserProfile = () => {
  return (
    <View>
      <View style={styles.header}>
        <Image source={{ uri: user.avatar }} />
        <Text>{user.name}</Text>
        <Text>{user.email}</Text>
      </View>
      <View style={styles.stats}>
        <Text>Posts: {user.posts}</Text>
        <Text>Followers: {user.followers}</Text>
      </View>
    </View>
  );
};
```

**Après**:
```typescript
const UserHeader = ({ user }) => (
  <View style={styles.header}>
    <Image source={{ uri: user.avatar }} />
    <Text>{user.name}</Text>
    <Text>{user.email}</Text>
  </View>
);

const UserStats = ({ user }) => (
  <View style={styles.stats}>
    <Text>Posts: {user.posts}</Text>
    <Text>Followers: {user.followers}</Text>
  </View>
);

const UserProfile = () => (
  <View>
    <UserHeader user={user} />
    <UserStats user={user} />
  </View>
);
```

- [ ] Composants extraits
- [ ] Réutilisabilité améliorée
- [ ] Props clairement définies

---

### Introduire un hook

**Avant**:
```typescript
const MyComponent = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  
  useEffect(() => {
    setLoading(true);
    fetch('/api/data')
      .then(res => res.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  return loading ? <Spinner /> : <DataView data={data} />;
};
```

**Après**:
```typescript
const useData = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  
  useEffect(() => {
    setLoading(true);
    fetch('/api/data')
      .then(res => res.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  return { data, loading };
};

const MyComponent = () => {
  const { data, loading } = useData();
  return loading ? <Spinner /> : <DataView data={data} />;
};
```

- [ ] Logique extraite dans un hook
- [ ] Réutilisabilité améliorée
- [ ] Composant simplifié

---

## Pièges courants

### ❌ Avoid

- [ ] Refactoring + new features ensemble
- [ ] Refactoring sans tests
- [ ] Breaking changes non communiqués
- [ ] Refactoring massif en un commit
- [ ] Changer comportement sans documenter

### ✅ Do

- [ ] Refactor seul, features séparées
- [ ] Tests avant refactoring
- [ ] Commits atomiques
- [ ] Documentation claire
- [ ] Comportement préservé

---

## Checklist Final

- [ ] Code plus simple qu'avant
- [ ] Pas de duplication
- [ ] Tests tous passent
- [ ] Performance égale ou meilleure
- [ ] Fonctionnalité identique
- [ ] Documentation à jour
- [ ] Revue de code OK
- [ ] Déploiement réussi

---

**Refactoring safe: Test → Refactor → Test → Commit → Repeat**
