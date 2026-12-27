# Checklist de nova funcionalidade

Fluxo completo para desenvolver uma nova funcionalidade.

---

## Fase 1: Análise (OBRIGATÓRIA)

Veja [01-workflow-analysis.md](../rules/01-workflow-analysis.md)

- [ ] Necessidade claramente compreendida
- [ ] User stories definidas
- [ ] Critérios de aceitação listados
- [ ] Restrições técnicas identificadas
- [ ] Casos de uso documentados

---

## Fase 2: Design

### Arquitetura

- [ ] Camadas impactadas identificadas (Data, Logic, UI)
- [ ] Novos arquivos e pastas planejados
- [ ] Dependências externas identificadas
- [ ] Impacto no código existente avaliado
- [ ] Padrão de projeto escolhido (e justificado)

### Modelagem de dados

- [ ] Tipos TypeScript definidos
- [ ] Interfaces criadas
- [ ] DTOs definidos (se houver API)
- [ ] Esquemas de validação (Zod) criados

### Decisões técnicas

- [ ] Gerenciamento de estado escolhido (Query/Zustand/State)
- [ ] Estratégia de navegação definida
- [ ] Endpoints da API definidos
- [ ] Estratégia de armazenamento definida
- [ ] Desempenho considerado

---

## Fase 3: Preparação

### Branch e ticket

- [ ] Ticket/issue criado
- [ ] Branch criada (`feature/feature-name`)
- [ ] Branch atualizada em relação à develop

### Dependências

- [ ] Novas dependências instaladas
- [ ] Versões compatíveis verificadas
- [ ] `npx expo install --fix` executado

---

## Fase 4: Implementação

### Desenvolvimento de baixo para cima

#### 1. Camada de dados

- [ ] Tipos criados em `types/`
- [ ] Serviço de API criado em `services/api/`
- [ ] Serviço de armazenamento criado (se necessário)
- [ ] Repository criado (se a lógica for complexa)
- [ ] Testes dos serviços escritos

#### 2. Camada de lógica

- [ ] Hooks personalizados criados em `hooks/`
- [ ] Store criada (se houver estado global)
- [ ] Lógica de negócio implementada
- [ ] Testes dos hooks escritos

#### 3. Componentes de UI

- [ ] Componentes básicos de UI criados
- [ ] Componentes reutilizáveis criados
- [ ] Estilos criados (StyleSheet)
- [ ] Testes de componentes escritos

#### 4. Telas

- [ ] Tela criada em `app/` (Expo Router)
- [ ] Navegação configurada
- [ ] Integração dos componentes
- [ ] Testes de telas escritos

#### 5. Integração

- [ ] Funcionalidade integrada ao app
- [ ] Fluxos de navegação testados
- [ ] Deep links configurados (se necessário)
- [ ] Testes E2E escritos

---

## Fase 5: Garantia de qualidade

### Qualidade do código

- [ ] ESLint: 0 erros, 0 avisos
- [ ] TypeScript: 0 erros (modo strict)
- [ ] Prettier: código formatado
- [ ] Autorrevisão do código feita
- [ ] Refatoração aplicada se necessário

### Testes

- [ ] Testes unitários: cobertura > 80%
- [ ] Testes de componentes: todos os cenários
- [ ] Testes de integração: caminho feliz + erros
- [ ] Testes E2E: fluxos de usuário completos
- [ ] Testes passam localmente

### Desempenho

- [ ] Impacto no tamanho do bundle < 100kb
- [ ] Imagens otimizadas
- [ ] FlatLists otimizadas
- [ ] Animações a 60 FPS
- [ ] Vazamentos de memória verificados
- [ ] Chamadas de rede otimizadas

### Segurança

- [ ] Validação de entradas
- [ ] Dados sensíveis protegidos
- [ ] Chamadas de API protegidas
- [ ] Nenhum segredo exposto
- [ ] Auditoria de dependências limpa

### Acessibilidade

- [ ] Rótulos de acessibilidade adicionados
- [ ] Testado com leitor de tela
- [ ] Contraste de cores suficiente
- [ ] Áreas de toque de 44x44 ou mais

---

## Fase 6: Documentação

- [ ] JSDoc nas funções públicas
- [ ] Comentários na lógica complexa
- [ ] README atualizado
- [ ] CHANGELOG atualizado
- [ ] ADR criado (se houver decisão importante)

---

## Fase 7: Testes manuais

### Funcionais

- [ ] Caminho feliz testado
- [ ] Casos extremos testados
- [ ] Casos de erro testados
- [ ] Comportamento offline testado (se aplicável)

### Plataformas

- [ ] iOS testado
- [ ] Android testado
- [ ] Tablet testado (se suportado)
- [ ] Diferentes tamanhos de tela

### UX

- [ ] Animações fluidas
- [ ] Estados de carregamento claros
- [ ] Mensagens de erro úteis
- [ ] Feedback adequado ao usuário

---

## Fase 8: Code review

- [ ] Pull request criado
- [ ] Descrição clara com capturas de tela
- [ ] Revisores atribuídos
- [ ] Verificações de CI/CD aprovadas
- [ ] Comentários tratados
- [ ] Aprovado por pelo menos 1 revisor

---

## Fase 9: Merge e deploy

- [ ] Branch mesclada na develop
- [ ] Testes passam na develop
- [ ] Deploy em staging
- [ ] Testes em staging
- [ ] Deploy em produção (se aprovado)
- [ ] Monitoramento pós-deploy

---

## Fase 10: Limpeza

- [ ] Branch da funcionalidade excluída
- [ ] Branches locais limpas
- [ ] Ticket/issue fechado
- [ ] Documentação finalizada

---

## Pós-lançamento

- [ ] Métricas coletadas
- [ ] Feedback dos usuários coletado
- [ ] Bugs/issues triados
- [ ] Retrospectiva (se for uma funcionalidade importante)

---

**Fluxo completo: Análise → Design → Implementação → QA → Revisão → Deploy → Monitoramento**
