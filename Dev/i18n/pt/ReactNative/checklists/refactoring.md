# Checklist de refatoração

Processo seguro para refatorar código existente.

---

## Fase 1: Preparação

### Entendimento

- [ ] Código atual compreendido
- [ ] Motivo da refatoração claro
- [ ] Impacto avaliado
- [ ] Escopo definido (não muito amplo)

### Documentação

- [ ] Código atual documentado (se ainda não estiver)
- [ ] Comportamento atual registrado
- [ ] Casos extremos identificados
- [ ] Dependências mapeadas

### Testes

- [ ] Todos os testes existentes passam
- [ ] Linha de base de cobertura estabelecida
- [ ] Testes adicionais incluídos se necessário
- [ ] Testes E2E para os comportamentos críticos

---

## Fase 2: Planejamento

### Estratégia

- [ ] Abordagem definida (Big Bang ou incremental)
- [ ] Padrão/arquitetura alvo definido
- [ ] Caminho de migração planejado
- [ ] Estratégia de rollback preparada

### Avaliação de riscos

- [ ] Riscos identificados
- [ ] Breaking changes previstas
- [ ] Impacto nas dependências avaliado
- [ ] Prazo estimado

---

## Fase 3: Refatoração

### Mudanças incrementais

- [ ] Commits pequenos e atômicos
- [ ] Testes passam após cada commit
- [ ] Funcionalidade preservada
- [ ] Sem mudanças de comportamento

### Qualidade do código

- [ ] Código mais simples (KISS)
- [ ] Duplicação eliminada (DRY)
- [ ] Princípios SOLID respeitados
- [ ] Nomenclatura melhorada
- [ ] Comentários/JSDoc atualizados

### Testes

- [ ] Testes passam continuamente
- [ ] Novos testes se os padrões mudaram
- [ ] Cobertura mantida ou melhorada
- [ ] Testes E2E validam o comportamento

---

## Fase 4: Validação

### Testes automatizados

- [ ] Testes unitários: todos passam
- [ ] Testes de componentes: todos passam
- [ ] Testes de integração: todos passam
- [ ] Testes E2E: todos passam
- [ ] Nenhuma regressão detectada

### Testes manuais

- [ ] Funcionalidade testada manualmente
- [ ] Casos extremos verificados
- [ ] Casos de erro testados
- [ ] Desempenho comparado

### Code review

- [ ] Autorrevisão completa
- [ ] Diff analisado linha por linha
- [ ] Sem mudanças acidentais
- [ ] Documentação atualizada

---

## Fase 5: Implantação

### Pré-implantação

- [ ] Testes de CI/CD passam
- [ ] Código revisado e aprovado
- [ ] Changelog atualizado
- [ ] Plano de rollback pronto

### Implantação

- [ ] Implantar primeiro em staging
- [ ] Smoke tests em staging
- [ ] Monitorar o staging
- [ ] Implantar em produção (se OK)

### Pós-implantação

- [ ] Monitorar os erros
- [ ] Verificar as métricas de desempenho
- [ ] Feedback dos usuários
- [ ] Rollback se houver problemas

---

## Padrões de refatoração

### Extrair método

**Antes**:
```typescript
const processUser = (user: User) => {
  // 50 linhas de código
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

**Depois**:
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

- [ ] Funções longas extraídas
- [ ] Responsabilidade única respeitada
- [ ] Reutilização melhorada

---

### Extrair componente

**Antes**:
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

**Depois**:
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

- [ ] Componentes extraídos
- [ ] Reutilização melhorada
- [ ] Props claramente definidas

---

### Introduzir um hook

**Antes**:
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

**Depois**:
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

- [ ] Lógica extraída para um hook
- [ ] Reutilização melhorada
- [ ] Componente simplificado

---

## Armadilhas comuns

### ❌ Evitar

- [ ] Refatoração e novas funcionalidades juntas
- [ ] Refatorar sem testes
- [ ] Breaking changes não comunicadas
- [ ] Refatoração massiva em um único commit
- [ ] Mudar o comportamento sem documentar

### ✅ Fazer

- [ ] Refatorar isoladamente, separado das funcionalidades
- [ ] Testes antes da refatoração
- [ ] Commits atômicos
- [ ] Documentação clara
- [ ] Comportamento preservado

---

## Checklist final

- [ ] Código mais simples que antes
- [ ] Sem duplicação
- [ ] Todos os testes passam
- [ ] Desempenho igual ou melhor
- [ ] Funcionalidade idêntica
- [ ] Documentação em dia
- [ ] Code review aprovado
- [ ] Implantado com sucesso

---

**Refatoração segura: Testar → Refatorar → Testar → Commit → Repetir**
