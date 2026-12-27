# Documentação

## Visão Geral

Uma boa documentação e **essencial** para a manutenibilidade do projeto. Ela deve estar atualizada, concisa e útil.

**Princípios:**
- Documentation as Code (versionada com o código)
- Single Source of Truth (sem duplicação)
- Atualizada a cada PR
- Automatizada quando possível

---

## Sumario

1. [Tipos de documentação](#tipos-de-documentação)
2. [README.md](#readmemd)
3. [Documentação do código](#documentação-do-código)
4. [ADR - Architecture Decision Records](#adr---architecture-decision-records)
5. [API Documentation](#api-documentation)
6. [Changelog](#changelog)
7. [Boas práticas](#boas-práticas)
8. [Checklist](#checklist)

---

## Tipos de documentação

| Tipo | Audiência | Conteúdo | Formato |
|------|-----------|----------|---------|
| README | Novos devs | Inicio rápido | Markdown |
| Code comments | Desenvolvedores | Por que, nao o que | Inline |
| API docs | Consumidores | Endpoints, schemas | OpenAPI |
| ADR | Equipe | Decisões arquiteturais | Markdown |
| Changelog | Todos | Histórico de mudanças | Markdown |
| User docs | Usuários | Guias, tutoriais | Markdown/HTML |

---

## README.md

### Estrutura recomendada

````markdown
# Nome do Projeto

Descrição curta (1-2 frases).

## Pre-requisitos

- Tool 1 (versão)
- Tool 2 (versão)

## Instalação

```bash
# Comandos de instalação
```

## Inicio rápido

```bash
# Comandos para iniciar o projeto
```

## Configuração

Variáveis de ambiente necessárias:

| Variável | Descrição | Padrão |
|----------|-----------|--------|
| DATABASE_URL | URL do banco de dados | - |
| API_KEY | Chave de API externa | - |

## Testes

```bash
# Como executar os testes
make test
```

## Deploy

Instruções de deploy.

## Arquitetura

Breve descrição da arquitetura.
Link para documentação detalhada.

## Contribuição

Instruções para contribuir.
Link para CONTRIBUTING.md.

## Licença

MIT License
````

### Exemplos

#### BOM

````markdown
# E-Commerce API

API REST para gestão de pedidos e-commerce.

## Instalação

```bash
git clone https://github.com/company/ecommerce-api
cd ecommerce-api
make install
```

## Inicio

```bash
make dev
# API disponível em http://localhost:8080
```
````

#### RUIM

```markdown
# Project

This is a project.

Run `npm install` then `npm start`.
```

---

## Documentação do código

### Regra de ouro

> **O código deve ser auto-documentado.**
> Os comentários explicam o POR QUE, nao o QUE.

### Quando comentar

```
COMENTAR:
- Decisões nao obvias
- Workarounds temporários
- Referencias externas (tickets, specs)
- Algoritmos complexos

NAO COMENTAR:
- O que o código faz (legível)
- Código obvio
- Código morto
```

### Exemplos

#### BOM - Explica o por que

```
// Workaround: API externa nao suporta UTF-8
// TODO: Remover quando API v2 estiver disponível (#1234)
function sanitizeInput(text):
  return text.ascii_only()

// Rate limit de 100 req/min imposto pelo provedor
// Ver: https://provider.com/docs/rate-limits
RATE_LIMIT = 100
```

#### RUIM - Explica o que (inútil)

```
// Incrementa o contador
counter = counter + 1

// Retorna o usuário
return user

// Percorre os itens
for item in items:
```

### Documentação das funções

Documentar:
- **Public API** - Sempre
- **Funções complexas** - Se nao for obvio
- **Funções privadas** - Raramente

```
/**
 * Calcula o preço total com descontos aplicáveis.
 *
 * @param items - Lista dos artigos
 * @param discountCode - Código promocional opcional
 * @returns Preço total apos descontos
 * @throws InvalidDiscountCode se código invalido
 *
 * @example
 * calculateTotal([item1, item2], "SAVE10")
 * // => Money(90.00)
 */
function calculateTotal(items, discountCode = null):
  ...
```

---

## ADR - Architecture Decision Records

### Formato

```markdown
# ADR-001: Escolha do banco de dados

## Status

Aceito (2025-01-15)

## Contexto

Precisamos escolher um banco de dados para armazenar
os dados de usuários e pedidos.

Restrições:
- Volume: ~1M usuários, ~10M pedidos
- Consultas: 80% leituras, 20% escritas
- Orçamento: Limitado

## Decisão

Utilizamos PostgreSQL.

## Alternativas consideradas

### MySQL
- Familiaridade da equipe
- Menos performante para consultas complexas

### MongoDB
- Flexibilidade de schema
- Nao adaptado para relações fortes

### PostgreSQL (escolhido)
- Performance em consultas complexas
- JSONB para flexibilidade
- Extensões (PostGIS se necessário)

## Consequências

### Positivas
- Performance previsível
- Ecossistema maduro
- Backup/restore padrão

### Negativas
- Migração a partir do MySQL necessária
- Treinamento da equipe nas especificidades do PG
```

### Quando criar um ADR

- Escolha de tecnologia importante
- Mudança de arquitetura
- Adoção de um pattern
- Decisão irreversivel ou custosa para mudar

### Estrutura dos arquivos

```
docs/
└── adr/
    ├── 0001-escolha-banco-dados.md
    ├── 0002-arquitetura-microservices.md
    ├── 0003-estrategia-cache.md
    └── index.md
```

---

## API Documentation

### OpenAPI (Swagger)

```yaml
openapi: 3.2.1  # current (3.1.x remains valid if your tooling lags)
info:
  title: User API
  version: 1.0.0
  description: API for user management

paths:
  /users:
    get:
      summary: List all users
      parameters:
        - name: page
          in: query
          schema:
            type: integer
            default: 1
      responses:
        '200':
          description: Success
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/UserList'

    post:
      summary: Create user
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/CreateUser'
      responses:
        '201':
          description: Created

components:
  schemas:
    User:
      type: object
      properties:
        id:
          type: string
          format: uuid
        email:
          type: string
          format: email
        name:
          type: string
    UserList:
      type: array
      items:
        $ref: '#/components/schemas/User'
    CreateUser:
      type: object
      required: [email, name]
      properties:
        email:
          type: string
          format: email
        name:
          type: string
```

### Boas práticas para documentação de API

1. **Exemplos concretos** para cada endpoint
2. **Códigos de erro** documentados
3. **Autenticação** explicada
4. **Rate limits** mencionados
5. **Versionamento** claro

---

## Changelog

### Formato Keep a Changelog

```markdown
# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/).

## [Unreleased]

### Added
- New payment gateway integration

### Changed
- Improved error messages

## [1.2.0] - 2025-01-15

### Added
- User profile pictures
- Export to PDF

### Changed
- Updated dependencies

### Fixed
- Login timeout issue (#123)

### Security
- Fixed XSS vulnerability in comments

## [1.1.0] - 2025-01-01

### Added
- Initial release
```

### Categorias

| Categoria | Conteúdo |
|-----------|---------|
| **Added** | Novas funcionalidades |
| **Changed** | Modificações de comportamento |
| **Deprecated** | Funcionalidades que serão removidas em breve |
| **Removed** | Funcionalidades removidas |
| **Fixed** | Correções de bugs |
| **Security** | Correções de segurança |

---

## Boas práticas

### 1. Documentation as Code

```
Versionada com Git
Revisada nas PRs
Testes de documentação (links, sintaxe)
CI/CD gera a documentação
```

### 2. Single Source of Truth

```
RUIM
- README diz "usar npm"
- Wiki diz "usar yarn"
- Slack diz "usar pnpm"

BOM
- README diz "usar npm"
- Wiki aponta para o README
- Slack aponta para o README
```

### 3. Atualização continua

```
Regra: Cada PR que muda o comportamento
       deve atualizar a documentação.

Checklist PR:
- [ ] README atualizado
- [ ] API docs atualizados
- [ ] CHANGELOG atualizado
- [ ] ADR criado se decisão arquitetural
```

### 4. Automação

```yaml
# Geração automática
- API docs a partir do codigo (anotacoes)
- Changelog a partir dos commits (conventional)
- Diagramas a partir do codigo (Mermaid)
```

---

## Diagramas

### Mermaid (integrado GitHub/GitLab)

````markdown
```mermaid
graph LR
    A[Client] --> B[API Gateway]
    B --> C[User Service]
    B --> D[Order Service]
    C --> E[(Database)]
    D --> E
```
````

### Decisão de Arquitetura

````markdown
```mermaid
flowchart TD
    subgraph Presentation
        A[Controllers]
        B[API]
    end

    subgraph Application
        C[Use Cases]
    end

    subgraph Domain
        D[Entities]
        E[Value Objects]
    end

    subgraph Infrastructure
        F[Repositories]
        G[External APIs]
    end

    A --> C
    B --> C
    C --> D
    C --> E
    F --> D
    G --> C
```
````

---

## Checklist

### Para cada PR

- [ ] README atualizado se mudança de setup
- [ ] Comentários adicionados para código nao obvio
- [ ] CHANGELOG atualizado
- [ ] API docs gerados/atualizados
- [ ] ADR criado se decisão arquitetural

### Revisão trimestral

- [ ] README ainda correto
- [ ] Links funcionais
- [ ] Exemplos atualizados
- [ ] Dependências documentadas

### Novo projeto

- [ ] README com instalação
- [ ] CONTRIBUTING.md
- [ ] CHANGELOG.md inicializado
- [ ] Estrutura docs/adr/ criada
- [ ] Template PR com checklist de documentação

---

## Ferramentas recomendadas

| Ferramenta | Uso |
|------------|-----|
| **Docusaurus** / **Zensical** (0.x) | Site de documentação (MkDocs 1.x sem releases desde agosto de 2024) |
| **Swagger UI** | Documentação de API |
| **Mermaid** | Diagramas |
| **ADR Tools** | Gestão de ADRs |
| **Vale** | Linting de prosa |

---

## Recursos

- **Keep a Changelog:** [keepachangelog.com](https://keepachangelog.com/)
- **ADR:** [adr.github.io](https://adr.github.io/) (MADR 4.0.0)
- **OpenAPI:** [spec.openapis.org/oas/latest.html](https://spec.openapis.org/oas/latest.html)
- **Diataxis:** [diataxis.fr](https://diataxis.fr/) (framework de documentação)

---

**Data da ultima atualização:** 2025-01
**Versão:** 1.0.0
**Autor:** The Bearded Bear
