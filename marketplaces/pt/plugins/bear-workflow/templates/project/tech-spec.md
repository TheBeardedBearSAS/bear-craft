# Especificação técnica

## Informações do documento

| Campo | Valor |
|-------|-------|
| **Projeto** | {project_name} |
| **Versão** | {version} |
| **Data** | {date} |
| **Autor** | {author} |
| **PRD relacionado** | [Link do PRD](./prd.md) |
| **Status** | Rascunho / Em revisão / Aprovado |

---

## 1. Visão geral

### 1.1 Propósito
Detalhes técnicos de implementação dos requisitos definidos no PRD.

### 1.2 Contexto
Breve contexto técnico e visão geral do sistema existente.

### 1.3 Objetivos
- Objetivo técnico 1
- Objetivo técnico 2

### 1.4 Não objetivos
- O que esta especificação explicitamente NÃO cobre

### 1.5 Mapeamento de requisitos

| Requisito do PRD | Seção da especificação | Status da implementação |
|----------------|-------------------|----------------------|
| FR-001 | 4.1 Endpoints REST | Pendente |
| FR-002 | 3.1 Modelo de dados | Pendente |

> Esta tabela relaciona os requisitos funcionais do PRD (FR-xxx) às seções da especificação que descrevem sua implementação. Execute `/bear-project:trace` para verificar a cobertura.

---

## 2. Architecture Overview

### 2.1 Diagrama de contexto do sistema (C4 nível 1)

```mermaid
C4Context
    title Diagrama de contexto do sistema

    Person(user, "Usuário", "Usuário final do sistema")
    System(system, "Nosso sistema", "O sistema em projeto")
    System_Ext(external, "Serviço externo", "Integração de terceiros")

    Rel(user, system, "Usa")
    Rel(system, external, "Integra-se com")
```

### 2.2 Diagrama de contêineres (C4 nível 2)

```mermaid
C4Container
    title Diagrama de contêineres

    Container(web, "Aplicação web", "React/Vue/Angular", "SPA de frontend")
    Container(api, "API", "Node.js/Python/PHP", "API REST/GraphQL")
    Container(db, "Banco de dados", "PostgreSQL/MySQL", "Persistência de dados")
    Container(cache, "Cache", "Redis", "Cache de sessão e de dados")
    Container(queue, "Fila", "RabbitMQ/Redis", "Processamento assíncrono")

    Rel(web, api, "HTTPS/JSON")
    Rel(api, db, "SQL")
    Rel(api, cache, "TCP")
    Rel(api, queue, "AMQP")
```

### 2.3 Stack tecnológico

| Camada | Tecnologia | Versão | Justificativa |
|-------|------------|---------|---------------|
| Frontend | {framework} | {version} | {reason} |
| Backend | {framework} | {version} | {reason} |
| Banco de dados | {database} | {version} | {reason} |
| Cache | {cache} | {version} | {reason} |
| Fila | {queue} | {version} | {reason} |
| Infraestrutura | {cloud} | - | {reason} |

---

## 3. Data Model

### 3.1 Diagrama entidade-relacionamento

```mermaid
erDiagram
    USER ||--o{ ORDER : places
    USER {
        uuid id PK
        string email UK
        string password_hash
        datetime created_at
        datetime updated_at
    }
    ORDER ||--|{ ORDER_ITEM : contains
    ORDER {
        uuid id PK
        uuid user_id FK
        decimal total
        string status
        datetime created_at
    }
    ORDER_ITEM {
        uuid id PK
        uuid order_id FK
        uuid product_id FK
        int quantity
        decimal unit_price
    }
    PRODUCT ||--o{ ORDER_ITEM : "ordered in"
    PRODUCT {
        uuid id PK
        string name
        text description
        decimal price
        int stock
    }
```

### 3.2 Esquema do banco de dados

#### Tabela: users
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    role VARCHAR(50) DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
```

### 3.3 Estratégia de migração de dados

| Fase | Ação | Plano de rollback |
|-------|--------|---------------|
| 1 | Adicionar novas colunas | Remover as colunas |
| 2 | Migrar os dados | Restaurar a partir do backup |
| 3 | Remover o obsoleto | Manter o backup por 30 dias |

---

## 4. Design da API

### 4.1 Endpoints REST

#### Autenticação
| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-------------|------|
| POST | `/api/v1/auth/login` | Login do usuário | Não |
| POST | `/api/v1/auth/register` | Cadastro de usuário | Não |
| POST | `/api/v1/auth/refresh` | Renovar o token | Sim |
| POST | `/api/v1/auth/logout` | Logout do usuário | Sim |

#### Recursos
| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-------------|------|
| GET | `/api/v1/users` | Listar usuários | Admin |
| GET | `/api/v1/users/{id}` | Obter um usuário | Sim |
| PUT | `/api/v1/users/{id}` | Atualizar um usuário | Proprietário |
| DELETE | `/api/v1/users/{id}` | Excluir um usuário | Admin |

### 4.2 Exemplos de requisição/resposta

#### POST /api/v1/auth/login
```json
// Requisição
{
    "email": "user@example.com",
    "password": "securepassword"
}

// Resposta 200
{
    "access_token": "<ACCESS_TOKEN>",
    "refresh_token": "<REFRESH_TOKEN>",
    "expires_in": 3600,
    "token_type": "Bearer"
}

// Resposta 401
{
    "error": "invalid_credentials",
    "message": "E-mail ou senha incorretos"
}
```

### 4.3 Códigos de erro
| Código | Status HTTP | Descrição |
|------|-------------|-------------|
| `invalid_credentials` | 401 | E-mail/senha incorretos |
| `token_expired` | 401 | Token de acesso expirado |
| `forbidden` | 403 | Permissões insuficientes |
| `not_found` | 404 | Recurso não encontrado |
| `validation_error` | 422 | Dados de entrada inválidos |

### 4.4 Limitação de taxa
| Endpoint | Limite | Janela |
|----------|-------|--------|
| `/api/v1/auth/*` | 10 | 1 minuto |
| `/api/v1/*` | 100 | 1 minuto |
| `/api/v1/export/*` | 5 | 1 hora |

---

## 5. Component Design

### 5.1 Backend Components

#### Arquitetura da camada de serviços
```
┌─────────────────────────────────────────────────────────┐
│                    Controllers                           │
│  (Tratamento HTTP, validação, formatação das respostas) │
├─────────────────────────────────────────────────────────┤
│                    Services                              │
│  (Lógica de negócio, orquestração)                      │
├─────────────────────────────────────────────────────────┤
│                    Repositories                          │
│  (Acesso a dados, consultas)                            │
├─────────────────────────────────────────────────────────┤
│                    Models/Entities                       │
│  (Objetos de domínio, regras de validação)              │
└─────────────────────────────────────────────────────────┘
```

#### Serviços principais
| Serviço | Responsabilidade | Dependências |
|---------|----------------|--------------|
| `AuthService` | Autenticação, tokens | UserRepository, JwtService |
| `UserService` | CRUD de usuários, perfis | UserRepository, CacheService |
| `OrderService` | Processamento de pedidos | OrderRepository, PaymentService |

### 5.2 Frontend Components

#### Hierarquia de componentes
```
App
├── Layout
│   ├── Header
│   ├── Sidebar
│   └── Footer
├── Pages
│   ├── HomePage
│   ├── DashboardPage
│   └── SettingsPage
└── Shared
    ├── Button
    ├── Input
    ├── Modal
    └── Table
```

#### Gerenciamento de estado
| Store | Estado | Ações |
|-------|-------|---------|
| `authStore` | user, token, isAuthenticated | login, logout, refresh |
| `uiStore` | theme, sidebar, notifications | toggle, notify |

### 5.3 Infrastructure Components

```
┌─────────────────────────────────────────────────────────┐
│                      CDN (CloudFlare)                    │
├─────────────────────────────────────────────────────────┤
│                    Load Balancer (ALB)                   │
├──────────────────────┬──────────────────────────────────┤
│   Web Servers (×3)   │        API Servers (×3)          │
│   (Nginx + Static)   │        (Node.js/PHP/Python)      │
├──────────────────────┴──────────────────────────────────┤
│                    Database Cluster                      │
│                (Primary + Read Replicas)                 │
├─────────────────────────────────────────────────────────┤
│                    Redis Cluster                         │
│              (Session + Cache + Queue)                   │
└─────────────────────────────────────────────────────────┘
```

---

## 6. Pontos de integração

### 6.1 Serviços externos

| Serviço | Finalidade | Protocolo | Método de autenticação |
|---------|---------|----------|-------------|
| Stripe | Pagamentos | REST | Chave de API |
| SendGrid | E-mail | REST | Chave de API |
| AWS S3 | Armazenamento de arquivos | SDK | Função IAM |
| Twilio | SMS | REST | Chave de API |

### 6.2 Serviços internos

| Serviço | Finalidade | Protocolo | Descoberta |
|---------|---------|----------|-----------|
| Auth Service | Autenticação | gRPC | Consul |
| Notification Service | Alertas | AMQP | Estático |

### 6.3 Arquitetura orientada a eventos

```mermaid
flowchart LR
    A[Order Service] -->|order.created| B[Message Queue]
    B --> C[Email Service]
    B --> D[Inventory Service]
    B --> E[Analytics Service]
```

#### Eventos publicados
| Evento | Payload | Consumidores |
|-------|---------|-----------|
| `user.created` | `{id, email, name}` | Email, Analytics |
| `order.created` | `{id, userId, items, total}` | Email, Inventory |
| `order.shipped` | `{id, trackingNumber}` | Email, Notification |

---

## 7. Security Considerations

### 7.1 Autenticação
- **Método**: JWT com refresh tokens
- **Validade dos tokens**: acesso (15 min), refresh (7 dias)
- **Armazenamento**: cookies HttpOnly (refresh), memória (acesso)

### 7.2 Autorização
- **Modelo**: RBAC (controle de acesso baseado em funções)
- **Funções**: Admin, Manager, User, Guest
- **Implementação**: middleware + classes Policy

### 7.3 Proteção de dados
| Tipo de dado | Em repouso | Em trânsito |
|-----------|---------|------------|
| Senhas | Argon2id | N/A |
| Dados pessoais | AES-256 | TLS 1.3 |
| Tokens | N/A | TLS 1.3 |
| Backups | AES-256 | TLS 1.3 |

### 7.4 Mitigações do OWASP Top 10
| Vulnerabilidade | Mitigação |
|---------------|------------|
| Injeção | Consultas parametrizadas, ORM |
| Autenticação quebrada | MFA, rate limiting, tokens seguros |
| XSS | Cabeçalhos CSP, codificação de saída |
| CSRF | Cookies SameSite, tokens CSRF |
| Configuração de segurança incorreta | Varredura de segurança automatizada |

---

## 8. Desempenho e escalabilidade

### 8.1 Requisitos de desempenho
| Métrica | Meta | Medição |
|--------|--------|-------------|
| TTFB | < 200ms | p95 |
| LCP | < 2.5s | p75 |
| Resposta da API | < 100ms | p95 |
| Consulta ao banco | < 50ms | p95 |

### 8.2 Estratégia de cache
| Camada | Tecnologia | TTL | Invalidação |
|-------|------------|-----|--------------|
| Navegador | Cache HTTP | 1h | ETag |
| CDN | CloudFlare | 24h | API de purge |
| Aplicação | Redis | 5m | Por eventos |
| Banco de dados | Cache de consultas | 1m | Automática |

### 8.3 Estratégia de escalonamento
| Componente | Estratégia | Gatilho |
|-----------|----------|---------|
| Web | Horizontal (automático) | CPU > 70% |
| API | Horizontal (automático) | CPU > 70% |
| Banco de dados | Réplicas de leitura | Conexões > 80% |
| Cache | Modo cluster | Memória > 80% |

---

## 9. Testing Strategy

### 9.1 Testes unitários
- **Meta de cobertura**: 80%
- **Framework**: Jest / PHPUnit / pytest
- **Mocking**: dependências dos serviços

### 9.2 Testes de integração
- **Escopo**: endpoints da API, operações de banco de dados
- **Framework**: Supertest / Cypress
- **Banco de dados**: contêineres de teste

### 9.3 Testes E2E
- **Escopo**: jornadas críticas do usuário
- **Framework**: Playwright / Cypress
- **Ambientes**: Staging

### 9.4 Testes de desempenho
- **Ferramenta**: k6 / JMeter
- **Cenários**: carga, estresse, pico
- **Linha de base**: 1000 usuários simultâneos

### 9.5 Pirâmide de testes
```
        /\
       /  \      E2E (10%)
      /----\
     /      \    Integração (20%)
    /--------\
   /          \  Unitários (70%)
  /------------\
```

---

## 10. Implantação

### 10.1 Ambientes
| Ambiente | Finalidade | URL | Branch |
|-------------|---------|-----|--------|
| Desenvolvimento | Testes de desenvolvimento | dev.example.com | develop |
| Staging | Testes de QA | staging.example.com | release/* |
| Produção | No ar | example.com | main |

### 10.2 Pipeline de CI/CD
```mermaid
flowchart LR
    A[Push] --> B[Lint]
    B --> C[Test]
    C --> D[Build]
    D --> E[Varredura de segurança]
    E --> F{Branch?}
    F -->|develop| G[Deploy Dev]
    F -->|release/*| H[Deploy Staging]
    F -->|main| I[Deploy Prod]
```

### 10.3 Estratégia de rollback
1. **Automático**: falhas no health check acionam o rollback
2. **Manual**: `kubectl rollout undo` ou feature flag
3. **Banco de dados**: apenas migrações retrocompatíveis
4. **Tempo de recuperação**: < 5 minutos

---

## 11. Monitoramento e observabilidade

### 11.1 Logs
| Nível | Caso de uso | Retenção |
|-------|----------|-----------|
| ERROR | Exceções, falhas | 90 dias |
| WARN | Desempenho degradado | 30 dias |
| INFO | Eventos de negócio | 14 dias |
| DEBUG | Apenas desenvolvimento | 1 dia |

### 11.2 Métricas
| Métrica | Tipo | Limite de alerta |
|--------|------|-----------------|
| Taxa de requisições | Counter | N/A |
| Taxa de erros | Gauge | > 1% |
| Tempo de resposta | Histogram | p99 > 1s |
| Uso de CPU | Gauge | > 80% |
| Uso de memória | Gauge | > 85% |

### 11.3 Alertas
| Alerta | Severidade | Canal | Tempo de resposta |
|-------|----------|---------|---------------|
| Serviço fora do ar | Crítica | PagerDuty | 5 min |
| Alta taxa de erros | Alta | Slack | 15 min |
| Degradação de desempenho | Média | E-mail | 1 hora |

---

## 12. Decisões técnicas (ADRs)

| ID | Decisão | Opções consideradas | Escolhida | Justificativa |
|----|----------|-------------------|--------|-----------|
| ADR-001 | Banco de dados | PostgreSQL, MySQL, MongoDB | PostgreSQL | Conformidade ACID, suporte a JSON |
| ADR-002 | Cache | Redis, Memcached | Redis | Persistência, estruturas de dados |
| ADR-003 | Estilo de API | REST, GraphQL, gRPC | REST | Simplicidade, cache, experiência da equipe |

---

## 13. Dependências e riscos

### 13.1 Dependências técnicas
| Dependência | Versão | Licença | Risco |
|------------|---------|---------|------|
| {library} | {version} | MIT | Baixo |
| {framework} | {version} | Apache 2.0 | Baixo |

### 13.2 Riscos técnicos
| Risco | Probabilidade | Impacto | Mitigação |
|------|-------------|--------|------------|
| Indisponibilidade de API de terceiros | Média | Alto | Circuit breaker, fallback |
| Escalonamento do banco de dados | Baixa | Alto | Estratégia de sharding pronta |
| Vulnerabilidade de segurança | Média | Crítico | Auditorias regulares, atualizações |

---

## 14. Apêndice

### 14.1 Glossário
| Termo | Definição |
|------|------------|
| JWT | JSON Web Token |
| RBAC | Role-Based Access Control |
| CDN | Content Delivery Network |

### 14.2 Referências
- [Documento PRD](./prd.md)
- [Documentação da API](./api-docs.md)
- [Registros de decisões de arquitetura](./adr/)

### 14.3 Histórico de revisões
| Versão | Data | Autor | Alterações |
|---------|------|--------|---------|
| 0.1 | {date} | {author} | Rascunho inicial |
| 1.0 | {date} | {author} | Versão aprovada |
