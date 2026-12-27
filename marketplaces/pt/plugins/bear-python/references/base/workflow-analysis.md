# Workflow de Análise Obrigatório

## Principio Fundamental

**ANTES de qualquer modificação de código (feature, bugfix, refactoring), uma fase de análise aprofundada e OBRIGATÓRIA.**

Esta regra e CRÍTICA e NAO NEGOCIÁVEL. Ela evita:
- As regressões
- Os efeitos colaterais inesperados
- A divida técnica
- Os bugs em produção

---

## Processo em 4 Etapas

### Etapa 1: Compreender a Demanda

**Perguntas a fazer:**
1. Qual e o objetivo preciso?
2. Quais sao os critérios de aceitação?
3. Ha restrições (desempenho, segurança, conformidade)?
4. Qual e o impacto para o usuário?

**Acoes:**
- Reformular a demanda para validação
- Identificar os use cases envolvidos
- Verificar o alinhamento com os objetivos de negocio

### Etapa 2: Analisar o Código Existente

**Arquivos a ler OBRIGATORIAMENTE:**
1. Os arquivos diretamente envolvidos pela modificação
2. Os arquivos dependentes (que utilizam o código modificado)
3. Os testes existentes (para compreender o comportamento esperado)
4. As migrações de schema (se houver impacto no banco de dados)

**Pontos de atenção:**
- Ha testes que vao quebrar?
- Ha outros módulos que dependem deste código?
- O código respeita a arquitetura do projeto?
- Ha dados sensíveis?

### Etapa 3: Documentar a Análise

**Conteúdo obrigatório:**

1. **Objetivo** : Descrição clara da modificação
2. **Arquivos impactados** : Lista exaustiva com justificativa
3. **Impactos** :
   - Breaking changes : sim/nao
   - Migração DB necessária : sim/nao
   - Impacto no desempenho : sim/nao
   - Dados sensíveis : sim/nao
4. **Riscos** : Lista + mitigações
5. **Abordagem** : Estrategia de implementação (TDD, refactoring progressivo, etc.)
6. **Testes TDD** : Lista dos testes a escrever ANTES da implementação

**Exemplo:**

```markdown
## Análise: Adição de uma funcionalidade de notificação

### Objetivo
Enviar uma notificação por email ao criar um pedido.

### Arquivos impactados
- OrderService (adição de dispatch event)
- NotificationListener (novo)
- EmailService (utilização existente)
- Testes unitários para o listener

### Impactos
- Breaking change: NAO
- Migração DB: NAO
- Desempenho: Baixo (async recomendado)
- Dados sensíveis: Email do usuário (ja tratado)

### Riscos
1. Sobrecarga de email -> Mitigação: fila async
2. Email em spam -> Mitigação: configuração DKIM/SPF

### Abordagem
1. TDD: escrever testes do listener
2. Implementar o listener
3. Disparar o event a partir do OrderService
4. Testar integração

### Testes TDD
1. test_should_send_email_on_order_created()
2. test_should_not_send_if_user_opted_out()
3. test_should_handle_email_failure_gracefully()
```

### Etapa 4: Validação

**Critérios de decisão:**

| Impacto | Ação |
|---------|------|
| **Baixo** (1 arquivo, sem breaking change, < 1h) | Prosseguir diretamente |
| **Médio** (2-5 arquivos, migração DB, < 4h) | Validar com o usuário |
| **Alto** (> 5 arquivos, breaking changes, refactoring de arquitetura) | Planejamento detalhado + validação obrigatória |

**Perguntas de validação:**
- A abordagem respeita a arquitetura do projeto?
- Os testes TDD sao suficientes?
- Ha uma alternativa mais simples (KISS)?
- Os riscos sao aceitáveis?

---

## Anti-Patterns a Evitar

### Codificar sem ler o código existente

```
// RUIM: modificação sem compreender o impacto
function updateOrder(order) {
  order.status = "confirmed"  // Impacto em outros módulos?
}
```

### Ignorar as dependências

```
// RUIM: modificação sem verificar quem utiliza este método
function getPrice() {
  return this.price * 0.8  // Quem chama getPrice()?
}
```

### Esquecer os testes

```
// RUIM: sem verificação dos testes existentes
// Se eu modificar User, quais testes vao quebrar?
```

### Ignorar a segurança

```
// RUIM: adicionar um campo sensível sem proteção
class User {
  socialSecurityNumber: string  // Dados sensíveis!
}
```

---

## Checklist Rápida

Antes de qualquer modificação:

- [ ] Li e compreendi a demanda
- [ ] Li os arquivos envolvidos
- [ ] Identifiquei as dependências
- [ ] Documentei a análise
- [ ] Avaliei os riscos
- [ ] Defini os testes TDD
- [ ] Validei a abordagem (se impacto medio/alto)
- [ ] Verifiquei a conformidade com arquitetura + SOLID
- [ ] Verifiquei segurança se dados sensíveis

---

## Workflow Visual

```
+---------------------------------------------------------+
|                    DEMANDA RECEBIDA                       |
+----------------------------+----------------------------+
                             |
                             v
+---------------------------------------------------------+
|             ETAPA 1: COMPREENDER                         |
|  - Objetivo preciso?                                     |
|  - Critérios de aceitação?                               |
|  - Restrições?                                           |
+----------------------------+----------------------------+
                             |
                             v
+---------------------------------------------------------+
|             ETAPA 2: ANALISAR                            |
|  - Ler os arquivos envolvidos                            |
|  - Identificar as dependências                           |
|  - Verificar os testes existentes                        |
+----------------------------+----------------------------+
                             |
                             v
+---------------------------------------------------------+
|             ETAPA 3: DOCUMENTAR                          |
|  - Arquivos impactados                                   |
|  - Riscos + mitigações                                   |
|  - Testes TDD a escrever                                 |
+----------------------------+----------------------------+
                             |
                             v
+---------------------------------------------------------+
|             ETAPA 4: VALIDAR                             |
|  - Impacto baixo -> Prosseguir                           |
|  - Impacto medio/alto -> Solicitar validação             |
+----------------------------+----------------------------+
                             |
                             v
+---------------------------------------------------------+
|                    IMPLEMENTAR                            |
|  1. Escrever os testes (RED)                             |
|  2. Implementar o código (GREEN)                         |
|  3. Refatorar (REFACTOR)                                 |
+---------------------------------------------------------+
```

---

## Templates Associados

- `analysis.md` - Template de análise detalhada (apenas stack Symfony)
- `${CLAUDE_PLUGIN_ROOT}/checklists/new-feature.md` - Checklist nova feature
- `.claude/checklists/refactoring.md` - Checklist refactoring

---

**Data da ultima atualização:** 2025-01
**Versão:** 1.0.0
**Autor:** The Bearded Bear
