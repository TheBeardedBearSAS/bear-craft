# ADR-NNNN: [Título Curto da Decisão]

**Estado**: Proposed | Accepted | Deprecated | Superseded by [ADR-YYYY](YYYY-titulo.md)

**Data**: YYYY-MM-DD

**Decisores**: [Lista das pessoas que tomaram a decisão]

**Tags**: `tag1`, `tag2`, `tag3`

---

## Contexto e Problema

[Descreva o contexto e o problema que exige uma decisão de arquitetura. Use 2-3 parágrafos para explicar:]
- Qual é a situação atual?
- Que problema enfrentamos?
- Quais são as restrições (técnicas, de negócio, regulamentares)?
- Porquê agora? (urgência, oportunidade)

## Opções Consideradas

**Importante**: Devem ser documentadas pelo menos 2 opções para demonstrar que foi feita uma análise comparativa.

### Opção 1: [Nome da opção]

**Descrição**: [Breve descrição da opção]

**Vantagens**:
- ✅ [Vantagem 1]
- ✅ [Vantagem 2]
- ✅ [Vantagem 3]

**Desvantagens**:
- ❌ [Desvantagem 1]
- ❌ [Desvantagem 2]
- ❌ [Desvantagem 3]

**Esforço**: [Estimativa: Baixo / Médio / Elevado]

---

### Opção 2: [Nome da opção]

**Descrição**: [Breve descrição da opção]

**Vantagens**:
- ✅ [Vantagem 1]
- ✅ [Vantagem 2]

**Desvantagens**:
- ❌ [Desvantagem 1]
- ❌ [Desvantagem 2]

**Esforço**: [Estimativa: Baixo / Médio / Elevado]

---

### Opção 3: [Nome da opção] (Opcional)

**Descrição**: [Breve descrição da opção]

**Vantagens**:
- ✅ [Vantagem 1]

**Desvantagens**:
- ❌ [Desvantagem 1]

**Esforço**: [Estimativa]

---

## Decisão

**Opção escolhida**: [Nome da opção escolhida]

**Justificação**:

[Explique PORQUE esta opção foi escolhida. Use 2-4 parágrafos que abordem:]
- O que a torna superior às outras opções?
- Que critérios foram determinantes? (desempenho, manutenibilidade, custo, conformidade)
- Que pressupostos a sustentam?
- Como é que esta decisão se alinha com a visão/estratégia global?

**Critérios de decisão**:
1. [Critério 1 e a sua importância]
2. [Critério 2 e a sua importância]
3. [Critério 3 e a sua importância]

---

## Consequências

### Positivas ✅

- **[Consequência positiva 1]**: [Explicação]
- **[Consequência positiva 2]**: [Explicação]
- **[Consequência positiva 3]**: [Explicação]

### Negativas ⚠️

**Seja honesto**: Qualquer decisão implica compromissos. Documente-os com clareza.

- **[Consequência negativa 1]**: [Explicação + mitigação, se possível]
- **[Consequência negativa 2]**: [Explicação + mitigação, se possível]
- **[Consequência negativa 3]**: [Explicação + mitigação, se possível]

### Riscos Identificados 🔴

| Risco | Impacto | Probabilidade | Mitigação |
|--------|--------|-------------|------------|
| [Descrição do risco 1] | Elevado/Médio/Baixo | Elevada/Média/Baixa | [Ações de mitigação] |
| [Descrição do risco 2] | Elevado/Médio/Baixo | Elevada/Média/Baixa | [Ações de mitigação] |

---

## Implementação

### Ficheiros Afetados

**A criar**:
- `caminho/para/ficheiro1.php` - [Descrição]
- `caminho/para/ficheiro2.yaml` - [Descrição]

**A modificar**:
- `caminho/para/ficheiro3.php` - [O que muda]
- `caminho/para/ficheiro4.yaml` - [O que muda]

**A eliminar**:
- `caminho/para/ficheiro-antigo.php` - [Motivo]

### Dependências

**Composer** :
```bash
composer require vendor/package:^version
```

**NPM** :
```bash
npm install package@version
```

**Configuration** :
- Variável de ambiente: `VARIABLE_NAME` (.env)
- Serviço Symfony a configurar
- Migração Doctrine a criar

### Exemplo de Código

```php
<?php
// Exemplo concreto retirado do projeto (NÃO genérico)
namespace App\Infrastructure\...;

class ExemploImplementation
{
    public function methodeExemple(): void
    {
        // Código concreto que mostra a utilização
    }
}
```

**Utilização**:
```php
// Numa entidade, num serviço, etc.
$exemplo = new ExemploImplementation();
$exemplo->methodeExemple();
```

---

## Validação e Testes

### Critérios de Aceitação

- [ ] [Critério testável 1]
- [ ] [Critério testável 2]
- [ ] [Critério testável 3]

### Testes Necessários

**Testes unitários**:
- `tests/Unit/...Test.php` - [O que é testado]

**Testes de integração**:
- `tests/Integration/...Test.php` - [O que é testado]

**Testes funcionais**:
- `tests/Functional/...Test.php` - [O que é testado]

### Métricas de Sucesso

| Métrica | Antes | Meta | Como medir |
|----------|-------|-------|-----------------|
| [Métrica 1] | [Valor] | [Valor] | [Ferramenta/Command] |
| [Métrica 2] | [Valor] | [Valor] | [Ferramenta/Command] |

---

## Referências

### Regras Internas
- [Regra `.claude/rules/XX-nome.md`](./../rules/XX-nome.md) - [Descrição]
- [Template `.claude/templates/nome.md`](./../templates/nome.md) - [Descrição]

### Documentação Externa
- [Título da documentação](https://url.com) - [Descrição]
- [Artigo/Blog pertinente](https://url.com) - [Descrição]

### ADRs Relacionados
- [ADR-XXXX: Título](XXXX-titulo.md) - [Relação: depende de / substitui / complementa]

### Código-Fonte
- Implementação: `src/caminho/para/ficheiro.php:linha`
- Testes: `tests/caminho/para/teste.php:linha`
- Configuration : `config/packages/package.yaml`

---

## Histórico de Alterações

| Data | Autor | Alteração |
|------|--------|--------------|
| YYYY-MM-DD | [Nome] | Criação inicial |
| YYYY-MM-DD | [Nome] | [Descrição da alteração] |

---

## Notas Complementares

[Secção opcional para informações adicionais que não cabem nas secções anteriores:]
- Discussões importantes que conduziram à decisão
- Contexto histórico adicional
- Referências a POCs ou experiências
- Feedback pós-implementação (a adicionar após a entrada em produção)
