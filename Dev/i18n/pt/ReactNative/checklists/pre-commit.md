# Checklist pré-commit

Esta checklist deve ser validada **antes de cada commit**.

---

## Qualidade do código

- [ ] Código verificado pelo linter sem erros (`npm run lint`)
- [ ] Código formatado com Prettier (`npm run format`)
- [ ] TypeScript compila sem erros (`npm run type-check`)
- [ ] Nenhum `console.log` esquecido (exceto logs intencionais)
- [ ] Nenhum `// TODO` ou `// FIXME` adicionado sem issue associada
- [ ] Nenhum código comentado (excluir ou criar issue)

---

## Testes

- [ ] Testes unitários adicionados para a nova lógica
- [ ] Testes de componentes adicionados para a nova UI
- [ ] Todos os testes passam (`npm test`)
- [ ] Cobertura mantida ou melhorada
- [ ] Testes E2E atualizados se necessário

---

## Padrões de código

- [ ] Convenções de nomenclatura respeitadas
- [ ] Imports organizados corretamente
- [ ] Sem duplicação de código (DRY)
- [ ] Comentários JSDoc nas funções públicas
- [ ] Tipos TypeScript completos (sem `any`)
- [ ] Componentes com React.memo se necessário
- [ ] useCallback/useMemo usados corretamente

---

## Desempenho

- [ ] Nenhum cálculo custoso sem memoização
- [ ] Imagens otimizadas (tamanho, formato)
- [ ] FlatList otimizada (se aplicável)
- [ ] Sem funções inline nos renders
- [ ] Sem objetos de estilo inline
- [ ] Animações usam `useNativeDriver`

---

## Segurança

- [ ] Nenhum segredo ou token no código
- [ ] Validação de entradas implementada
- [ ] Dados sensíveis no SecureStore
- [ ] Chamadas de API usam HTTPS
- [ ] Sem vulnerabilidades nas dependências (`npm audit`)

---

## Arquitetura

- [ ] Respeita a arquitetura estabelecida
- [ ] Responsabilidade única (SRP)
- [ ] Separação de responsabilidades
- [ ] Sem acoplamento forte
- [ ] Injeção de dependências utilizada

---

## Documentação

- [ ] README atualizado se necessário
- [ ] JSDoc adicionado para as novas APIs
- [ ] Comentários na lógica complexa
- [ ] CHANGELOG atualizado
- [ ] Tipos documentados

---

## Git

- [ ] Mensagem de commit segue Conventional Commits
- [ ] Commit atômico (uma única funcionalidade ou correção)
- [ ] Nenhum arquivo irrelevante commitado
- [ ] .gitignore respeitado
- [ ] Branch atualizada em relação a main/develop

---

## Verificação final

- [ ] Diff completo revisado
- [ ] Funcionalidade testada manualmente
- [ ] Nenhuma breaking change não documentada
- [ ] Pronto para code review

---

**Se todos os itens estiverem marcados ✅ → Commit autorizado**
