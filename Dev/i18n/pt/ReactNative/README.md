# Regras de desenvolvimento React Native para Claude Code

Regras de desenvolvimento completas para React Native (TypeScript + Expo) destinadas ao Claude Code.

---

## 📁 Estrutura

```
ReactNative/
├── README.md                           # Este arquivo
├── CLAUDE.md.template                  # Template principal para projetos
├── rules/                              # Regras detalhadas (15 arquivos)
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
├── templates/                          # Templates de código
│   ├── screen.md
│   ├── component.md
│   ├── hook.md
│   └── test-component.md
└── checklists/                         # Checklists de validação
    ├── pre-commit.md
    ├── new-feature.md
    ├── refactoring.md
    └── security.md
```

---

## 🚀 Início rápido

### Para um Novo Projeto

1. **Copiar o template**:
   ```bash
   cp CLAUDE.md.template /path/to/your/project/.claude/CLAUDE.md
   ```

2. **Personalizar**:
   - Substituir `{{PROJECT_NAME}}` pelo nome do projeto
   - Substituir `{{TECH_STACK}}` pela stack tecnológica
   - Preencher as informações específicas

3. **Copiar as regras** (opcional mas recomendado):
   ```bash
   cp -r rules/ /path/to/your/project/.claude/rules/
   cp -r templates/ /path/to/your/project/.claude/templates/
   cp -r checklists/ /path/to/your/project/.claude/checklists/
   ```

### Para um Projeto Existente

1. **Adaptar progressivamente**:
   - Começar por CLAUDE.md
   - Adicionar as regras prioritárias
   - Integrar os checklists
   - Adotar os templates

---

## 📚 Documentação

### Regras por Categoria

#### Fundamentos
- **00-project-context**: Template de contexto do projeto
- **01-workflow-analysis**: Processo de análise obrigatório
- **02-architecture**: Arquitetura React Native/Expo
- **03-coding-standards**: Padrões TypeScript/React Native

#### Princípios de Design
- **04-solid-principles**: SOLID adaptado para React Native
- **05-kiss-dry-yagni**: Princípios de simplicidade

#### Ferramentas e Qualidade
- **06-tooling**: Expo CLI, EAS, Metro
- **07-testing**: Jest, Testing Library, Detox
- **08-quality-tools**: ESLint, Prettier, TypeScript
- **09-git-workflow**: Git & Conventional Commits
- **10-documentation**: Padrões de documentação

#### Produção
- **11-security**: Segurança móvel (SecureStore, etc.)
- **12-performance**: Otimizações (Hermes, FlatList, etc.)
- **13-state-management**: React Query, Zustand, MMKV
- **14-navigation**: Expo Router

---

## 🎯 Regras Fundamentais

### REGRA #1: ANÁLISE OBRIGATÓRIA
**Antes de qualquer código, análise completa.**

Ver: [rules/01-workflow-analysis.md](./rules/01-workflow-analysis.md)

### REGRA #2: ARCHITECTURE FIRST
**Respeitar a arquitetura estabelecida.**

Ver: [rules/02-architecture.md](./rules/02-architecture.md)

### REGRA #3: PADRÕES DE CÓDIGO
**TypeScript estrito, ESLint, Prettier.**

Ver: [rules/03-coding-standards.md](./rules/03-coding-standards.md)

### REGRA #4: PRINCÍPIOS SOLID
**Aplicar SOLID, KISS, DRY, YAGNI.**

Ver: [rules/04-solid-principles.md](./rules/04-solid-principles.md)

### REGRA #5: TESTES OBRIGATÓRIOS
**Coverage > 80%.**

Ver: [rules/07-testing.md](./rules/07-testing.md)

### REGRA #6: SEGURANÇA
**Segurança desde a concepção.**

Ver: [rules/11-security.md](./rules/11-security.md)

### REGRA #7: DESEMPENHO
**Meta: 60 FPS.**

Ver: [rules/12-performance.md](./rules/12-performance.md)

---

## 📋 Templates

### Componente de tela
Template completo para criar uma nova tela com Expo Router.

Ver: [templates/screen.md](./templates/screen.md)

### Componente reutilizável
Template para componente reutilizável com tipos, estilos, testes.

Ver: [templates/component.md](./templates/component.md)

### Hook personalizado
Template para custom hook com React Query ou lógica personalizada.

Ver: [templates/hook.md](./templates/hook.md)

### Teste de componente
Template completo de testes para componentes.

Ver: [templates/test-component.md](./templates/test-component.md)

---

## ✅ Checklists

### Antes do commit
Validação antes de cada commit.

Ver: [checklists/pre-commit.md](./checklists/pre-commit.md)

**Pontos-chave**:
- Lint do código (0 erros)
- Testes passam
- Coverage mantido
- Desempenho adequado
- Verificação de segurança

### Nova funcionalidade
Workflow completo para nova funcionalidade.

Ver: [checklists/new-feature.md](./checklists/new-feature.md)

**Fases**:
1. Analysis
2. Design
3. Setup
4. Implementação (de baixo para cima)
5. Garantia de qualidade
6. Documentation
7. Testes manuais
8. Revisão de código
9. Merge e implantação
10. Cleanup

### Refactoring
Processo seguro de refatoração.

Ver: [checklists/refactoring.md](./checklists/refactoring.md)

**Abordagem**:
- Testes primeiro
- Commits pequenos
- Testar continuamente
- Comportamento preservado

### Auditoria de segurança
Auditoria de segurança completa.

Ver: [checklists/security.md](./checklists/security.md)

**Áreas**:
- Armazenamento de dados sensíveis
- Segurança das APIs
- Validação de entradas
- Authentication
- Dependencies

---

## 🛠 Stack Recomendada

### Core
- React Native
- Expo SDK
- TypeScript
- Node.js

### Navigation
- **Expo Router** (roteamento por arquivos)

### Gerenciamento de estado
- **React Query** (estado do servidor)
- **Zustand** (estado global do cliente)
- **MMKV** (persistência)

### UI
- StyleSheet (nativo)
- Reanimated (animações)
- Gesture Handler

### Formulários e validação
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

## 📖 Uso com Claude Code

### Configuração Global

Adicionar em `~/.claude/CLAUDE.md`:

```markdown
# Projetos React Native

Para projetos React Native, seguir as regras:
/path/to/ReactNative/CLAUDE.md.template

Ver documentação completa:
/path/to/ReactNative/
```

### Configuração Por Projeto

No projeto React Native:

```
my-react-native-app/
├── .claude/
│   ├── CLAUDE.md           # Copiado de CLAUDE.md.template
│   ├── rules/              # (opcional) Copiado de rules/
│   ├── templates/          # (opcional) Copiado de templates/
│   └── checklists/         # (opcional) Copiado de checklists/
├── src/
├── app/
└── package.json
```

Claude Code lerá automaticamente `.claude/CLAUDE.md`.

---

## 🎓 Filosofia

### Análise Primeiro
**Pensar primeiro, programar depois**

Sempre começar por:
1. Compreender a necessidade
2. Analisar o existente
3. Projetar a solução
4. DEPOIS codificar

### A arquitetura importa
**Estrutura clara = Código manutenível**

- Organização por funcionalidade
- Separação de responsabilidades
- Camadas da Clean Architecture

### Qualidade acima de velocidade
**Um código de qualidade economiza tempo**

- Testes desde o início
- Code review sistemático
- Padrões rigorosos
- Refatoração contínua

### Segurança desde a concepção
**A segurança não é uma opção**

- Tokens em SecureStore
- Validação de entradas
- Somente HTTPS
- Auditoria de dependências

### Desempenho em primeiro lugar
**Meta: 60 FPS**

- Motor Hermes
- Otimizações (memo, FlatList)
- Imagens otimizadas
- Animações com native driver

---

## 🔄 Workflow Típico

### Desenvolvimento de funcionalidades

```
Requisito recebido
    ↓
ANÁLISE (obrigatória)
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

## 📊 Métricas de Qualidade

### Objetivos

- **Cobertura de código**: > 80%
- **ESLint**: 0 erros, 0 avisos
- **TypeScript**: 0 erros (modo strict)
- **npm audit**: 0 vulnerabilidades
- **Tamanho do bundle**: < 10 MB
- **Tempo de inicialização**: < 3 s
- **FPS**: 60 constante

---

## 🤝 Contributing

Para melhorar estas regras:

1. Fork / Clone
2. Criar branch (`feature/improvement`)
3. Modificar as regras
4. Testar com um projeto real
5. Documentar as mudanças
6. Pull Request

---

## 📄 License

MIT

---

## 👥 Autores

- **Criador**: The Bearded Bear
- **Contribuidores**: Ver CONTRIBUTORS.md

---

## 🔗 Recursos

### Documentação Oficial
- [Expo Docs](https://docs.expo.dev)
- [React Native Docs](https://reactnative.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

### Guias
- [React Query Docs](https://tanstack.com/query)
- [Zustand Docs](https://github.com/pmndrs/zustand)
- [Expo Router Docs](https://docs.expo.dev/router/introduction/)

### Boas práticas
- [OWASP Mobile Security](https://owasp.org/www-project-mobile-security/)
- [React Native Performance](https://reactnative.dev/docs/performance)

---

**Version**: 1.0.0
**Última atualização**: 2025-12-03

**Remember**: Estas regras são guias, não dogmas. Adapte-as ao seu contexto.
