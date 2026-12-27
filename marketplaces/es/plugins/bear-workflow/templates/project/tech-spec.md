# Especificación técnica

## Información del documento

| Campo | Valor |
|-------|-------|
| **Proyecto** | {project_name} |
| **Versión** | {version} |
| **Fecha** | {date} |
| **Autor** | {author} |
| **PRD relacionado** | [Enlace al PRD](./prd.md) |
| **Estado** | Borrador / En revisión / Aprobado |

---

## 1. Visión general

### 1.1 Propósito
Detalles técnicos de implementación de los requisitos definidos en el PRD.

### 1.2 Antecedentes
Breve contexto técnico y visión general del sistema existente.

### 1.3 Objetivos
- Objetivo técnico 1
- Objetivo técnico 2

### 1.4 Fuera de los objetivos
- Lo que esta especificación explícitamente NO cubre

### 1.5 Correspondencia con los requisitos

| Requisito del PRD | Sección de la especificación | Estado de implementación |
|----------------|-------------------|----------------------|
| FR-001 | 4.1 Endpoints REST | Pendiente |
| FR-002 | 3.1 Modelo de datos | Pendiente |

> Esta tabla relaciona los requisitos funcionales del PRD (FR-xxx) con las secciones de la especificación que describen su implementación. Ejecute `/bear-project:trace` para verificar la cobertura.

---

## 2. Architecture Overview

### 2.1 Diagrama de contexto del sistema (C4 nivel 1)

```mermaid
C4Context
    title Diagrama de contexto del sistema

    Person(user, "Usuario", "Usuario final del sistema")
    System(system, "Nuestro sistema", "El sistema que se está diseñando")
    System_Ext(external, "Servicio externo", "Integración de terceros")

    Rel(user, system, "Utiliza")
    Rel(system, external, "Se integra con")
```

### 2.2 Diagrama de contenedores (C4 nivel 2)

```mermaid
C4Container
    title Diagrama de contenedores

    Container(web, "Aplicación web", "React/Vue/Angular", "SPA de frontend")
    Container(api, "API", "Node.js/Python/PHP", "API REST/GraphQL")
    Container(db, "Base de datos", "PostgreSQL/MySQL", "Persistencia de datos")
    Container(cache, "Caché", "Redis", "Caché de sesiones y datos")
    Container(queue, "Cola", "RabbitMQ/Redis", "Procesamiento asíncrono")

    Rel(web, api, "HTTPS/JSON")
    Rel(api, db, "SQL")
    Rel(api, cache, "TCP")
    Rel(api, queue, "AMQP")
```

### 2.3 Stack tecnológico

| Capa | Tecnología | Versión | Justificación |
|-------|------------|---------|---------------|
| Frontend | {framework} | {version} | {reason} |
| Backend | {framework} | {version} | {reason} |
| Base de datos | {database} | {version} | {reason} |
| Caché | {cache} | {version} | {reason} |
| Cola | {queue} | {version} | {reason} |
| Infraestructura | {cloud} | - | {reason} |

---

## 3. Data Model

### 3.1 Diagrama entidad-relación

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

### 3.2 Esquema de la base de datos

#### Tabla: users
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

### 3.3 Estrategia de migración de datos

| Fase | Acción | Plan de reversión |
|-------|--------|---------------|
| 1 | Añadir columnas nuevas | Eliminar las columnas |
| 2 | Migrar los datos | Restaurar desde la copia de seguridad |
| 3 | Eliminar lo obsoleto | Conservar la copia 30 días |

---

## 4. Diseño de la API

### 4.1 Endpoints REST

#### Autenticación
| Método | Endpoint | Descripción | Autenticación |
|--------|----------|-------------|------|
| POST | `/api/v1/auth/login` | Inicio de sesión | No |
| POST | `/api/v1/auth/register` | Registro de usuario | No |
| POST | `/api/v1/auth/refresh` | Renovar el token | Sí |
| POST | `/api/v1/auth/logout` | Cierre de sesión | Sí |

#### Recursos
| Método | Endpoint | Descripción | Autenticación |
|--------|----------|-------------|------|
| GET | `/api/v1/users` | Listar usuarios | Admin |
| GET | `/api/v1/users/{id}` | Obtener un usuario | Sí |
| PUT | `/api/v1/users/{id}` | Actualizar un usuario | Propietario |
| DELETE | `/api/v1/users/{id}` | Eliminar un usuario | Admin |

### 4.2 Ejemplos de petición/respuesta

#### POST /api/v1/auth/login
```json
// Petición
{
    "email": "user@example.com",
    "password": "securepassword"
}

// Respuesta 200
{
    "access_token": "<ACCESS_TOKEN>",
    "refresh_token": "<REFRESH_TOKEN>",
    "expires_in": 3600,
    "token_type": "Bearer"
}

// Respuesta 401
{
    "error": "invalid_credentials",
    "message": "El correo o la contraseña no son correctos"
}
```

### 4.3 Códigos de error
| Código | Estado HTTP | Descripción |
|------|-------------|-------------|
| `invalid_credentials` | 401 | Correo o contraseña incorrectos |
| `token_expired` | 401 | Token de acceso caducado |
| `forbidden` | 403 | Permisos insuficientes |
| `not_found` | 404 | Recurso no encontrado |
| `validation_error` | 422 | Datos de entrada no válidos |

### 4.4 Limitación de peticiones
| Endpoint | Límite | Ventana |
|----------|-------|--------|
| `/api/v1/auth/*` | 10 | 1 minuto |
| `/api/v1/*` | 100 | 1 minuto |
| `/api/v1/export/*` | 5 | 1 hora |

---

## 5. Component Design

### 5.1 Backend Components

#### Arquitectura de la capa de servicios
```
┌─────────────────────────────────────────────────────────┐
│                    Controllers                           │
│  (Gestión HTTP, validación, formato de las respuestas)  │
├─────────────────────────────────────────────────────────┤
│                    Services                              │
│  (Lógica de negocio, orquestación)                      │
├─────────────────────────────────────────────────────────┤
│                    Repositories                          │
│  (Acceso a datos, consultas)                            │
├─────────────────────────────────────────────────────────┤
│                    Models/Entities                       │
│  (Objetos de dominio, reglas de validación)             │
└─────────────────────────────────────────────────────────┘
```

#### Servicios principales
| Servicio | Responsabilidad | Dependencias |
|---------|----------------|--------------|
| `AuthService` | Autenticación, tokens | UserRepository, JwtService |
| `UserService` | CRUD de usuarios, perfiles | UserRepository, CacheService |
| `OrderService` | Procesamiento de pedidos | OrderRepository, PaymentService |

### 5.2 Frontend Components

#### Jerarquía de componentes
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

#### Gestión del estado
| Store | Estado | Acciones |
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

## 6. Puntos de integración

### 6.1 Servicios externos

| Servicio | Finalidad | Protocolo | Método de autenticación |
|---------|---------|----------|-------------|
| Stripe | Pagos | REST | Clave de API |
| SendGrid | Correo electrónico | REST | Clave de API |
| AWS S3 | Almacenamiento de archivos | SDK | Rol IAM |
| Twilio | SMS | REST | Clave de API |

### 6.2 Servicios internos

| Servicio | Finalidad | Protocolo | Descubrimiento |
|---------|---------|----------|-----------|
| Auth Service | Autenticación | gRPC | Consul |
| Notification Service | Alertas | AMQP | Estático |

### 6.3 Arquitectura orientada a eventos

```mermaid
flowchart LR
    A[Order Service] -->|order.created| B[Message Queue]
    B --> C[Email Service]
    B --> D[Inventory Service]
    B --> E[Analytics Service]
```

#### Eventos publicados
| Evento | Contenido | Consumidores |
|-------|---------|-----------|
| `user.created` | `{id, email, name}` | Email, Analytics |
| `order.created` | `{id, userId, items, total}` | Email, Inventory |
| `order.shipped` | `{id, trackingNumber}` | Email, Notification |

---

## 7. Security Considerations

### 7.1 Autenticación
- **Método**: JWT con tokens de actualización
- **Duración de los tokens**: acceso (15 min), actualización (7 días)
- **Almacenamiento**: cookies HttpOnly (actualización), memoria (acceso)

### 7.2 Autorización
- **Modelo**: RBAC (control de acceso basado en roles)
- **Roles**: Admin, Manager, User, Guest
- **Implementación**: middleware y clases Policy

### 7.3 Protección de datos
| Tipo de dato | En reposo | En tránsito |
|-----------|---------|------------|
| Contraseñas | Argon2id | N/A |
| Datos personales | AES-256 | TLS 1.3 |
| Tokens | N/A | TLS 1.3 |
| Copias de seguridad | AES-256 | TLS 1.3 |

### 7.4 Mitigaciones del OWASP Top 10
| Vulnerabilidad | Mitigación |
|---------------|------------|
| Inyección | Consultas parametrizadas, ORM |
| Autenticación rota | MFA, limitación de peticiones, tokens seguros |
| XSS | Cabeceras CSP, codificación de salida |
| CSRF | Cookies SameSite, tokens CSRF |
| Configuración de seguridad incorrecta | Análisis de seguridad automatizado |

---

## 8. Rendimiento y escalabilidad

### 8.1 Requisitos de rendimiento
| Métrica | Meta | Medición |
|--------|--------|-------------|
| TTFB | < 200ms | p95 |
| LCP | < 2.5s | p75 |
| Respuesta de la API | < 100ms | p95 |
| Consulta a la BD | < 50ms | p95 |

### 8.2 Estrategia de caché
| Capa | Tecnología | TTL | Invalidación |
|-------|------------|-----|--------------|
| Navegador | Caché HTTP | 1h | ETag |
| CDN | CloudFlare | 24h | API de purga |
| Aplicación | Redis | 5m | Por eventos |
| Base de datos | Caché de consultas | 1m | Automática |

### 8.3 Estrategia de escalado
| Componente | Estrategia | Disparador |
|-----------|----------|---------|
| Web | Horizontal (automático) | CPU > 70% |
| API | Horizontal (automático) | CPU > 70% |
| Base de datos | Réplicas de lectura | Conexiones > 80% |
| Caché | Modo clúster | Memoria > 80% |

---

## 9. Testing Strategy

### 9.1 Tests unitarios
- **Cobertura objetivo**: 80%
- **Framework**: Jest / PHPUnit / pytest
- **Mocking**: dependencias de los servicios

### 9.2 Tests de integración
- **Alcance**: endpoints de la API, operaciones de base de datos
- **Framework**: Supertest / Cypress
- **Base de datos**: Testcontainers

### 9.3 Tests E2E
- **Alcance**: recorridos críticos de usuario
- **Framework**: Playwright / Cypress
- **Entornos**: Staging

### 9.4 Tests de rendimiento
- **Herramienta**: k6 / JMeter
- **Escenarios**: carga, estrés, picos
- **Línea base**: 1000 usuarios concurrentes

### 9.5 Pirámide de tests
```
        /\
       /  \      E2E (10%)
      /----\
     /      \    Integración (20%)
    /--------\
   /          \  Unitarios (70%)
  /------------\
```

---

## 10. Despliegue

### 10.1 Entornos
| Entorno | Finalidad | URL | Rama |
|-------------|---------|-----|--------|
| Desarrollo | Pruebas de desarrollo | dev.example.com | develop |
| Staging | Pruebas de QA | staging.example.com | release/* |
| Producción | En vivo | example.com | main |

### 10.2 Pipeline de CI/CD
```mermaid
flowchart LR
    A[Push] --> B[Lint]
    B --> C[Test]
    C --> D[Build]
    D --> E[Análisis de seguridad]
    E --> F{¿Rama?}
    F -->|develop| G[Deploy Dev]
    F -->|release/*| H[Deploy Staging]
    F -->|main| I[Deploy Prod]
```

### 10.3 Estrategia de reversión
1. **Automática**: los fallos de health check provocan el rollback
2. **Manual**: `kubectl rollout undo` o feature flag
3. **Base de datos**: solo migraciones retrocompatibles
4. **Tiempo de recuperación**: < 5 minutos

---

## 11. Monitorización y observabilidad

### 11.1 Registro de logs
| Nivel | Caso de uso | Retención |
|-------|----------|-----------|
| ERROR | Excepciones, fallos | 90 días |
| WARN | Rendimiento degradado | 30 días |
| INFO | Eventos de negocio | 14 días |
| DEBUG | Solo en desarrollo | 1 día |

### 11.2 Métricas
| Métrica | Tipo | Umbral de alerta |
|--------|------|-----------------|
| Tasa de peticiones | Counter | N/A |
| Tasa de errores | Gauge | > 1% |
| Tiempo de respuesta | Histogram | p99 > 1s |
| Uso de CPU | Gauge | > 80% |
| Uso de memoria | Gauge | > 85% |

### 11.3 Alertas
| Alerta | Gravedad | Canal | Tiempo de respuesta |
|-------|----------|---------|---------------|
| Servicio caído | Crítica | PagerDuty | 5 min |
| Tasa de errores alta | Alta | Slack | 15 min |
| Degradación del rendimiento | Media | Correo | 1 hora |

---

## 12. Decisiones técnicas (ADR)

| ID | Decisión | Opciones consideradas | Elegida | Justificación |
|----|----------|-------------------|--------|-----------|
| ADR-001 | Base de datos | PostgreSQL, MySQL, MongoDB | PostgreSQL | Cumplimiento ACID, soporte JSON |
| ADR-002 | Caché | Redis, Memcached | Redis | Persistencia, estructuras de datos |
| ADR-003 | Estilo de API | REST, GraphQL, gRPC | REST | Simplicidad, caché, experiencia del equipo |

---

## 13. Dependencias y riesgos

### 13.1 Dependencias técnicas
| Dependencia | Versión | Licencia | Riesgo |
|------------|---------|---------|------|
| {library} | {version} | MIT | Bajo |
| {framework} | {version} | Apache 2.0 | Bajo |

### 13.2 Riesgos técnicos
| Riesgo | Probabilidad | Impacto | Mitigación |
|------|-------------|--------|------------|
| Caída de una API de terceros | Media | Alto | Circuit breaker, solución de respaldo |
| Escalado de la base de datos | Baja | Alto | Estrategia de sharding preparada |
| Vulnerabilidad de seguridad | Media | Crítico | Auditorías periódicas, actualizaciones |

---

## 14. Anexos

### 14.1 Glosario
| Término | Definición |
|------|------------|
| JWT | JSON Web Token |
| RBAC | Role-Based Access Control |
| CDN | Content Delivery Network |

### 14.2 Referencias
- [Documento PRD](./prd.md)
- [Documentación de la API](./api-docs.md)
- [Registros de decisiones de arquitectura](./adr/)

### 14.3 Historial de revisiones
| Versión | Fecha | Autor | Cambios |
|---------|------|--------|---------|
| 0.1 | {date} | {author} | Borrador inicial |
| 1.0 | {date} | {author} | Versión aprobada |
