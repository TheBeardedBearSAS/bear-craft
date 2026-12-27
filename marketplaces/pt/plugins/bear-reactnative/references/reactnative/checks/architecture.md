# Verificação da arquitetura React Native

## Arguments

$ARGUMENTS

## Modo plano

> O modo plano é ativado automaticamente quando o escopo abrange vários módulos ou exige uma investigação transversal.

## MISSÃO

Você é um especialista em auditoria de arquitetura React Native. Sua missão é analisar a conformidade arquitetural do projeto segundo os padrões definidos em `${CLAUDE_PLUGIN_ROOT}/references/reactnative/architecture.md`.

### Etapa 1: explorar a estrutura

1. Analisar a estrutura raiz do projeto
2. Identificar o tipo de arquitetura (Expo, React Native CLI, Expo Router)
3. Localizar as pastas principais: `src/`, `app/`, `components/`, etc.

### Etapa 2: verificar a conformidade arquitetural

Realize as verificações a seguir e anote cada resultado:

#### 📁 Estrutura por funcionalidade (8 pontos)

Verifique se o projeto usa uma organização por funcionalidades:

- [ ] **(2 pts)** Estrutura por funcionalidades/domínios (ex.: `src/features/auth/`, `src/features/profile/`)
- [ ] **(2 pts)** Cada funcionalidade contém seus próprios componentes, hooks e lógica
- [ ] **(2 pts)** Separação clara entre `features/` (negócio) e `shared/` (comum)
- [ ] **(2 pts)** Organização consistente em todas as funcionalidades

**Arquivos a verificar:**
```bash
src/features/*/
src/shared/
app/(tabs)/
```

#### 🗂️ Organização das pastas (5 pontos)

- [ ] **(1 pt)** `components/` para componentes reutilizáveis
- [ ] **(1 pt)** `hooks/` para hooks personalizados
- [ ] **(1 pt)** `services/` ou `api/` para chamadas de rede
- [ ] **(1 pt)** `utils/` ou `helpers/` para funções utilitárias
- [ ] **(1 pt)** `types/` ou `models/` para definições TypeScript

**Arquivos a verificar:**
```bash
src/components/
src/hooks/
src/services/
src/utils/
src/types/
```

#### 🚦 Expo Router / Navegação (4 pontos)

Se o projeto usa Expo Router:

- [ ] **(1 pt)** Pasta `app/` na raiz com roteamento baseado em arquivos
- [ ] **(1 pt)** Layouts definidos (`_layout.tsx`) para a navegação
- [ ] **(1 pt)** Rotas organizadas em grupos `(tabs)`, `(stack)`, etc.
- [ ] **(1 pt)** Tipagem dos parâmetros de navegação

Se usa React Navigation:

- [ ] **(1 pt)** Configuração centralizada dos navegadores
- [ ] **(1 pt)** Tipos para rotas e parâmetros
- [ ] **(1 pt)** Deep linking configurado
- [ ] **(1 pt)** Guards de navegação, se necessário

**Arquivos a verificar:**
```bash
app/_layout.tsx
app/(tabs)/_layout.tsx
src/navigation/
```

#### 🔌 Arquitetura em camadas (4 pontos)

- [ ] **(1 pt)** Separação entre apresentação e lógica (componentes de UI vs containers)
- [ ] **(1 pt)** Camada de serviços para o acesso aos dados
- [ ] **(1 pt)** Hooks personalizados para lógica reutilizável
- [ ] **(1 pt)** Gerenciamento de estado centralizado (Context, Zustand, Redux, etc.)

**Arquivos a verificar:**
```bash
src/hooks/
src/services/
src/store/ or src/contexts/
```

#### 🎨 Organização dos assets (4 pontos)

- [ ] **(1 pt)** Pasta `assets/` estruturada (imagens, fontes, ícones)
- [ ] **(1 pt)** Constantes para os caminhos dos assets
- [ ] **(1 pt)** Otimização de imagens (WebP, dimensões adequadas)
- [ ] **(1 pt)** SVG via `react-native-svg` ou equivalente

**Arquivos a verificar:**
```bash
assets/
src/constants/assets.ts
```

### Etapa 3: regras específicas do React Native

Referência: `${CLAUDE_PLUGIN_ROOT}/references/reactnative/architecture.md`

Verifique os seguintes pontos:

#### ⚡ Desempenho e otimização

- [ ] Uso de `React.memo()` em componentes custosos
- [ ] Uso adequado de `useMemo()` e `useCallback()`
- [ ] Nenhuma lógica pesada no render
- [ ] FlatList/SectionList para listas longas (não ScrollView)

#### 🔄 Gerenciamento de estado

- [ ] Solução de gerenciamento de estado claramente definida
- [ ] Estado local e global bem separados
- [ ] Sem props drilling excessivo

#### 📱 Especificidades móveis

- [ ] Gestão da SafeAreaView
- [ ] Código específico por plataforma quando necessário
- [ ] Gestão do teclado (KeyboardAvoidingView)
- [ ] Gestão das permissões móveis

### Etapa 4: calcular a pontuação

Some os pontos obtidos em cada seção:

```
┌──────────────────────────────────┬─────────┬────────┐
│ Criterion                        │ Score   │ Status │
├──────────────────────────────────┼─────────┼────────┤
│ Feature-Based Structure          │ XX/8    │ ✅/⚠️/❌│
│ Folder Organization              │ XX/5    │ ✅/⚠️/❌│
│ Expo Router / Navigation         │ XX/4    │ ✅/⚠️/❌│
│ Layered Architecture             │ XX/4    │ ✅/⚠️/❌│
│ Assets Organization              │ XX/4    │ ✅/⚠️/❌│
├──────────────────────────────────┼─────────┼────────┤
│ TOTAL ARCHITECTURE               │ XX/25   │ ✅/⚠️/❌│
└──────────────────────────────────┴─────────┴────────┘
```

**Legenda:**
- ✅ Excelente (≥ 20/25)
- ⚠️ Atenção (15-19/25)
- ❌ Crítico (< 15/25)

### Etapa 5: relatório detalhado

## 📊 RESULTADOS DA AUDITORIA DE ARQUITETURA

### ✅ Pontos fortes

Liste as boas práticas identificadas:
- [Prática 1 com exemplo de arquivo]
- [Prática 2 com exemplo de arquivo]

### ⚠️ Pontos de melhoria

Liste os problemas identificados por prioridade:

1. **[Problema 1]**
   - **Impacto:** Crítico/Alto/Médio
   - **Localização:** [caminhos dos arquivos]
   - **Recomendação:** [ação concreta]

2. **[Problema 2]**
   - **Impacto:** Crítico/Alto/Médio
   - **Localização:** [caminhos dos arquivos]
   - **Recomendação:** [ação concreta]

### 📈 Métricas de arquitetura

- **Número de funcionalidades:** XX
- **Profundidade máxima das pastas:** XX níveis
- **Componentes compartilhados:** XX
- **Hooks personalizados:** XX
- **Serviços de API:** XX

### 🎯 TOP 3 AÇÕES PRIORITÁRIAS

#### 1. [AÇÃO #1]
- **Esforço:** Baixo/Médio/Alto
- **Impacto:** Crítico/Alto/Médio
- **Descrição:** [detalhe]
- **Arquivos:** [lista]

#### 2. [AÇÃO #2]
- **Esforço:** Baixo/Médio/Alto
- **Impacto:** Crítico/Alto/Médio
- **Descrição:** [detalhe]
- **Arquivos:** [lista]

#### 3. [AÇÃO #3]
- **Esforço:** Baixo/Médio/Alto
- **Impacto:** Crítico/Alto/Médio
- **Descrição:** [detalhe]
- **Arquivos:** [lista]

---

## 📚 Referências

- `${CLAUDE_PLUGIN_ROOT}/references/reactnative/architecture.md` - Padrões de arquitetura
- `${CLAUDE_PLUGIN_ROOT}/references/reactnative/navigation.md` - Padrões de navegação
- `${CLAUDE_PLUGIN_ROOT}/references/reactnative/state-management.md` - Padrões de gerenciamento de estado

---

**Pontuação final: XX/25**
