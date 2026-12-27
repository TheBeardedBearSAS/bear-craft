# Documento de requisitos do produto (PRD)

## Informações do documento

| Campo | Valor |
|-------|-------|
| **Nome do produto** | {product_name} |
| **Versão** | {version} |
| **Data** | {date} |
| **Autor** | {author} |
| **Status** | Rascunho / Em revisão / Aprovado |

---

## 1. Resumo executivo

### 1.1 Propósito
Breve descrição do que este produto ou funcionalidade pretende alcançar.

### 1.2 Contexto
Contexto e histórico que levaram a esta iniciativa.

### 1.3 Escopo
Visão geral do que está incluído e do que está excluído.

---

## 2. Problem Statement

### 2.1 Situação atual
Descreva o estado atual e as suas limitações.

### 2.2 Pontos de dor
| Ponto de dor | Impacto | Usuários afetados |
|------------|--------|----------------|
| {pain_1} | Alto/Médio/Baixo | {users} |
| {pain_2} | Alto/Médio/Baixo | {users} |

### 2.3 Oportunidade
Que oportunidade a resolução deste problema apresenta?

---

## 3. Goals & Success Metrics

### 3.1 Objetivos de negócio
- **Objetivo principal**: {goal}
- **Objetivos secundários**: {goals}

### 3.2 Objetivos do usuário
- Como {persona}, quero {goal} para que {benefit}

### 3.3 Indicadores-chave de desempenho (KPIs)

| KPI | Linha de base atual | Meta | Prazo |
|-----|------------------|--------|----------|
| {metric_1} | {current} | {target} | {date} |
| {metric_2} | {current} | {target} | {date} |

### 3.4 Critérios de sucesso
- [ ] Critério 1
- [ ] Critério 2
- [ ] Critério 3

---

## 4. Target Users

### 4.1 Personas principais

#### Persona 1: {name}
- **Função**: {role}
- **Dados demográficos**: {demographics}
- **Objetivos**: {goals}
- **Frustrações**: {frustrations}
- **Familiaridade com tecnologia**: Baixa / Média / Alta

#### Persona 2: {name}
- **Função**: {role}
- **Dados demográficos**: {demographics}
- **Objetivos**: {goals}
- **Frustrações**: {frustrations}
- **Familiaridade com tecnologia**: Baixa / Média / Alta

### 4.2 Personas secundárias
Breve descrição dos tipos de usuários secundários.

### 4.3 Mapa da jornada do usuário

```
[Descoberta] → [Consideração] → [Decisão] → [Onboarding] → [Uso] → [Recomendação]
     ↓              ↓               ↓             ↓            ↓           ↓
  {touchpoint}  {touchpoint}   {touchpoint}  {touchpoint} {touchpoint} {touchpoint}
```

---

## 5. Requisitos funcionais

### 5.1 Obrigatórios (P0) - MVP
| ID | Requisito | História de usuário | Critérios de aceitação |
|----|-------------|------------|---------------------|
| FR-001 | {requirement} | Como {persona}, quero... | Given/When/Then |
| FR-002 | {requirement} | Como {persona}, quero... | Given/When/Then |

### 5.2 Desejáveis (P1) - Pós-MVP
| ID | Requisito | História de usuário | Critérios de aceitação |
|----|-------------|------------|---------------------|
| FR-010 | {requirement} | Como {persona}, quero... | Given/When/Then |

### 5.3 Opcionais (P2) - Futuro
| ID | Requisito | História de usuário | Critérios de aceitação |
|----|-------------|------------|---------------------|
| FR-020 | {requirement} | Como {persona}, quero... | Given/When/Then |

---

## 6. Requisitos não funcionais

### 6.1 Desempenho
| Métrica | Requisito |
|--------|-------------|
| Tempo de carregamento da página | < 2 segundos |
| Tempo de resposta da API | < 200ms (p95) |
| Usuários simultâneos | 1000+ |
| Disponibilidade | 99.9% |

### 6.2 Segurança
- [ ] Autenticação: {method}
- [ ] Autorização: {method}
- [ ] Criptografia de dados: em repouso e em trânsito
- [ ] Conformidade: LGPD/GDPR, SOC2 etc.

### 6.3 Escalabilidade
- Capacidade de escalonamento horizontal
- Estratégia de sharding do banco de dados
- CDN para arquivos estáticos

### 6.4 Acessibilidade (WCAG)
- [ ] Conformidade com WCAG 2.1 nível AA
- [ ] Suporte a leitores de tela
- [ ] Navegação por teclado
- [ ] Taxas de contraste de cor

### 6.5 Internacionalização
- [ ] Suporte a vários idiomas: {languages}
- [ ] Suporte a RTL: Sim/Não
- [ ] Localização de moeda e datas

---

## 7. Scope & Constraints

### 7.1 Dentro do escopo
- Funcionalidade A
- Funcionalidade B
- Integração com X

### 7.2 Fora do escopo
- Funcionalidade C (adiada para a fase 2)
- Migração do sistema legado
- Aplicativos móveis nativos

### 7.3 Restrições
| Tipo | Restrição | Impacto |
|------|------------|--------|
| Técnica | {constraint} | {impact} |
| De negócio | {constraint} | {impact} |
| De recursos | {constraint} | {impact} |
| De prazo | {constraint} | {impact} |

### 7.4 Assumptions
- Premissa 1
- Premissa 2
- Premissa 3

### 7.5 Dependências
| Dependência | Tipo | Responsável | Status |
|------------|------|-------|--------|
| {dependency} | Interna/Externa | {team} | No prazo/Em risco |

---

## 8. Cronograma e marcos

### 8.1 Cronograma geral

```
Fase 1: Descoberta e plano       [Semana 1-2]  ████░░░░░░░░
Fase 2: Design e arquitetura     [Semana 3-4]  ░░░░████░░░░
Fase 3: Sprint de desenvolv. 1   [Semana 5-6]  ░░░░░░░░████
Fase 4: Sprint de desenvolv. 2   [Semana 7-8]  ░░░░░░░░░░░░
Fase 5: Testes e QA              [Semana 9]    ░░░░░░░░░░░░
Fase 6: Lançamento e monitoria   [Semana 10]   ░░░░░░░░░░░░
```

### 8.2 Marcos

| Marco | Descrição | Data prevista | Responsável |
|-----------|-------------|-------------|-------|
| M1 | PRD aprovado | {date} | Produto |
| M2 | Especificação técnica concluída | {date} | Engenharia |
| M3 | MVP pronto | {date} | Engenharia |
| M4 | Lançamento beta | {date} | Produto |
| M5 | Lançamento geral (GA) | {date} | Produto |

---

## 9. Risks & Mitigations

| ID | Risco | Impacto | Probabilidade | Estratégia de mitigação | Responsável |
|----|------|--------|-------------|---------------------|-------|
| R1 | {risk} | Alto | Média | {mitigation} | {owner} |
| R2 | {risk} | Médio | Baixa | {mitigation} | {owner} |
| R3 | {risk} | Baixo | Alta | {mitigation} | {owner} |

---

## 10. Rastreabilidade de requisitos

### 10.1 Identificadores de requisitos

Cada requisito funcional da seção 5 usa um ID FR-xxx único. Esses IDs são a principal âncora de rastreabilidade entre histórias de usuário, código e testes.

| ID FR | Requisito | Prioridade | Histórias | Status |
|-------|-------------|----------|---------|--------|
| FR-001 | {requirement} | P0/P1/P2 | US-{xxx} | Rascunho / Coberto / Verificado |

### 10.2 Resumo da cobertura

| Métrica | Quantidade | Percentual |
|--------|-------|------------|
| Total de requisitos | {n} | 100% |
| Cobertos por histórias | {n} | {%} |
| Cobertos por código | {n} | {%} |
| Cobertos por testes | {n} | {%} |

> Execute `/bear-project:trace --gaps` para gerar um relatório de cobertura atualizado.
> Execute `/bear-project:trace` para ver a matriz de rastreabilidade bidirecional completa.

---

## 11. Partes interessadas e aprovação

### 11.1 Partes interessadas

| Nome | Função | Responsabilidade |
|------|------|----------------|
| {name} | Product Owner | Aprovação final |
| {name} | Tech Lead | Viabilidade técnica |
| {name} | Líder de design | Aprovação de UX |
| {name} | Líder de QA | Aval de qualidade |

### 11.2 Assinaturas de aprovação

| Função | Nome | Data | Assinatura |
|------|------|------|-----------|
| Product Owner | | | |
| Líder de engenharia | | | |
| Líder de design | | | |

---

## 12. Apêndice

### 12.1 Glossário
| Termo | Definição |
|------|------------|
| {term} | {definition} |

### 12.2 Referências
- [Link para um documento relacionado]
- [Link para a pesquisa]
- [Link para a análise de concorrentes]

### 12.3 Histórico de revisões
| Versão | Data | Autor | Alterações |
|---------|------|--------|---------|
| 0.1 | {date} | {author} | Rascunho inicial |
| 1.0 | {date} | {author} | Versão aprovada |
