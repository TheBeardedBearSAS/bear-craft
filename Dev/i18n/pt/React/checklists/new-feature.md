# Checklist de desenvolvimento de nova funcionalidade - React

## Antes de começar

- [ ] A funcionalidade foi discutida e validada com a equipe
- [ ] As especificações técnicas estão claras
- [ ] As histórias de usuário estão escritas e aceitas
- [ ] Os mockups de design estão disponíveis (se aplicável)
- [ ] Os contratos de API estão definidos (se aplicável)

## Desenvolvimento

### Arquitetura

- [ ] A estrutura de componentes está planejada
- [ ] O fluxo de dados está definido (props, state, context)
- [ ] A solução de gerenciamento de estado está escolhida (se necessário)
- [ ] A estrutura de pastas respeita a arquitetura do projeto

### Código

- [ ] O componente segue os princípios SOLID
- [ ] O componente está dividido em componentes menores (se necessário)
- [ ] As props estão corretamente tipadas (TypeScript)
- [ ] A lógica de negócio está separada da apresentação
- [ ] Hooks personalizados foram criados para a lógica reutilizável
- [ ] O código está bem formatado (Prettier)
- [ ] O código passa no linting sem erros (ESLint)

### Gerenciamento de estado

- [ ] A escolha entre estado local e global está justificada
- [ ] O estado está normalizado (sem duplicação)
- [ ] As atualizações de estado são imutáveis
- [ ] Os efeitos colaterais são tratados corretamente (useEffect)

### Desempenho

- [ ] Os componentes são memoizados se necessário (React.memo, useMemo, useCallback)
- [ ] Os cálculos pesados estão otimizados
- [ ] Há lazy loading para os componentes grandes
- [ ] As imagens estão otimizadas
- [ ] As chamadas de API usam debounce/throttle se necessário

### Acessibilidade

- [ ] É usado HTML semântico
- [ ] Há rótulos ARIA onde necessário
- [ ] A navegação por teclado funciona
- [ ] O contraste de cores é suficiente
- [ ] Testado com leitor de tela (se possível)

### Testes

- [ ] Os testes unitários estão escritos (componentes, hooks)
- [ ] A cobertura de testes é suficiente (>80%)
- [ ] Os casos extremos estão testados
- [ ] Os testes de integração estão escritos (se necessário)
- [ ] Há testes E2E para os fluxos críticos

### Segurança

- [ ] As entradas do usuário são validadas e sanitizadas
- [ ] Não há segredos no código
- [ ] As vulnerabilidades XSS foram verificadas
- [ ] A proteção CSRF está implementada (se aplicável)

### Documentação

- [ ] O componente está documentado (JSDoc/TSDoc)
- [ ] As props estão documentadas
- [ ] Há exemplos de uso
- [ ] O README está atualizado (se necessário)
- [ ] A story do Storybook foi criada (se aplicável)

## Antes do commit

- [ ] Todos os testes passam (`npm test`)
- [ ] O TypeScript compila sem erros (`npm run type-check`)
- [ ] O código está formatado (`npm run format`)
- [ ] Não há erros de linting (`npm run lint`)
- [ ] Não há console.log nem debugger esquecidos
- [ ] O build funciona (`npm run build`)
- [ ] As alterações foram testadas localmente
- [ ] A mensagem de commit é clara e segue as convenções

## Revisão de código

- [ ] O PR tem uma descrição clara
- [ ] Há capturas de tela/GIFs (se a UI mudar)
- [ ] O ticket relacionado está referenciado
- [ ] Os revisores estão atribuídos
- [ ] O pipeline de CI/CD passa
- [ ] As alterações foram aprovadas por pelo menos um revisor

## Após o merge

- [ ] Funcionalidade implantada em staging
- [ ] Funcionalidade testada em staging
- [ ] Funcionalidade validada pelo Product Owner
- [ ] Funcionalidade implantada em produção
- [ ] Monitoramento de produção verificado
- [ ] Documentação atualizada (se necessário)

## Notas

- Este checklist é um guia: adapte-o ao seu projeto
- Alguns itens podem não se aplicar a todas as funcionalidades
- Use o bom senso para determinar o que é importante
