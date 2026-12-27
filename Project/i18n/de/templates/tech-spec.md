# Technische Spezifikation

## Dokumentinformationen

| Feld | Wert |
|-------|-------|
| **Projekt** | {project_name} |
| **Version** | {version} |
| **Datum** | {date} |
| **Autor** | {author} |
| **Zugehöriges PRD** | [Link zum PRD](./prd.md) |
| **Status** | Entwurf / In Prüfung / Freigegeben |

---

## 1. Überblick

### 1.1 Zweck
Technische Umsetzungsdetails zu den im PRD definierten Anforderungen.

### 1.2 Hintergrund
Kurzer technischer Kontext und Überblick über das bestehende System.

### 1.3 Ziele
- Technisches Ziel 1
- Technisches Ziel 2

### 1.4 Nicht-Ziele
- Was diese Spezifikation ausdrücklich NICHT abdeckt

### 1.5 Zuordnung der Anforderungen

| PRD-Anforderung | Abschnitt der Tech Spec | Umsetzungsstatus |
|----------------|-------------------|----------------------|
| FR-001 | 4.1 REST-Endpunkte | Ausstehend |
| FR-002 | 3.1 Datenmodell | Ausstehend |

> Diese Tabelle ordnet die funktionalen Anforderungen des PRD (FR-xxx) den Abschnitten der Tech Spec zu, die ihre Umsetzung beschreiben. Führen Sie `/bear-project:trace` aus, um die Abdeckung zu prüfen.

---

## 2. Architecture Overview

### 2.1 Systemkontextdiagramm (C4 Level 1)

```mermaid
C4Context
    title Systemkontextdiagramm

    Person(user, "Benutzer", "Endbenutzer des Systems")
    System(system, "Unser System", "Das zu entwerfende System")
    System_Ext(external, "Externer Dienst", "Integration eines Drittanbieters")

    Rel(user, system, "Nutzt")
    Rel(system, external, "Integriert mit")
```

### 2.2 Containerdiagramm (C4 Level 2)

```mermaid
C4Container
    title Containerdiagramm

    Container(web, "Web-App", "React/Vue/Angular", "Frontend-SPA")
    Container(api, "API", "Node.js/Python/PHP", "REST-/GraphQL-API")
    Container(db, "Datenbank", "PostgreSQL/MySQL", "Datenpersistenz")
    Container(cache, "Cache", "Redis", "Sitzungs- und Datencache")
    Container(queue, "Queue", "RabbitMQ/Redis", "Asynchrone Verarbeitung")

    Rel(web, api, "HTTPS/JSON")
    Rel(api, db, "SQL")
    Rel(api, cache, "TCP")
    Rel(api, queue, "AMQP")
```

### 2.3 Technologie-Stack

| Schicht | Technologie | Version | Begründung |
|-------|------------|---------|---------------|
| Frontend | {framework} | {version} | {reason} |
| Backend | {framework} | {version} | {reason} |
| Datenbank | {database} | {version} | {reason} |
| Cache | {cache} | {version} | {reason} |
| Queue | {queue} | {version} | {reason} |
| Infrastruktur | {cloud} | - | {reason} |

---

## 3. Data Model

### 3.1 Entity-Relationship-Diagramm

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

### 3.2 Datenbankschema

#### Tabelle: users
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

### 3.3 Strategie zur Datenmigration

| Phase | Aktion | Rollback-Plan |
|-------|--------|---------------|
| 1 | Neue Spalten hinzufügen | Spalten entfernen |
| 2 | Daten migrieren | Aus Backup wiederherstellen |
| 3 | Veraltetes entfernen | Backup 30 Tage aufbewahren |

---

## 4. API-Design

### 4.1 REST-Endpunkte

#### Authentifizierung
| Methode | Endpunkt | Beschreibung | Auth |
|--------|----------|-------------|------|
| POST | `/api/v1/auth/login` | Benutzeranmeldung | Nein |
| POST | `/api/v1/auth/register` | Benutzerregistrierung | Nein |
| POST | `/api/v1/auth/refresh` | Token erneuern | Ja |
| POST | `/api/v1/auth/logout` | Benutzerabmeldung | Ja |

#### Ressourcen
| Methode | Endpunkt | Beschreibung | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/users` | Benutzer auflisten | Admin |
| GET | `/api/v1/users/{id}` | Benutzer abrufen | Ja |
| PUT | `/api/v1/users/{id}` | Benutzer aktualisieren | Eigentümer |
| DELETE | `/api/v1/users/{id}` | Benutzer löschen | Admin |

### 4.2 Beispiele für Anfragen und Antworten

#### POST /api/v1/auth/login
```json
// Anfrage
{
    "email": "user@example.com",
    "password": "securepassword"
}

// Antwort 200
{
    "access_token": "<ACCESS_TOKEN>",
    "refresh_token": "<REFRESH_TOKEN>",
    "expires_in": 3600,
    "token_type": "Bearer"
}

// Antwort 401
{
    "error": "invalid_credentials",
    "message": "E-Mail oder Passwort ist falsch"
}
```

### 4.3 Fehlercodes
| Code | HTTP-Status | Beschreibung |
|------|-------------|-------------|
| `invalid_credentials` | 401 | Falsche E-Mail oder falsches Passwort |
| `token_expired` | 401 | Access Token abgelaufen |
| `forbidden` | 403 | Unzureichende Berechtigungen |
| `not_found` | 404 | Ressource nicht gefunden |
| `validation_error` | 422 | Ungültige Eingabedaten |

### 4.4 Rate Limiting
| Endpunkt | Limit | Zeitfenster |
|----------|-------|--------|
| `/api/v1/auth/*` | 10 | 1 Minute |
| `/api/v1/*` | 100 | 1 Minute |
| `/api/v1/export/*` | 5 | 1 Stunde |

---

## 5. Component Design

### 5.1 Backend Components

#### Architektur der Service-Schicht
```
┌─────────────────────────────────────────────────────────┐
│                    Controllers                           │
│  (HTTP-Verarbeitung, Validierung, Antwortformatierung)  │
├─────────────────────────────────────────────────────────┤
│                    Services                              │
│  (Geschäftslogik, Orchestrierung)                       │
├─────────────────────────────────────────────────────────┤
│                    Repositories                          │
│  (Datenzugriff, Abfragen)                               │
├─────────────────────────────────────────────────────────┤
│                    Models/Entities                       │
│  (Domänenobjekte, Validierungsregeln)                   │
└─────────────────────────────────────────────────────────┘
```

#### Zentrale Services
| Service | Verantwortung | Abhängigkeiten |
|---------|----------------|--------------|
| `AuthService` | Authentifizierung, Tokens | UserRepository, JwtService |
| `UserService` | Benutzer-CRUD, Profile | UserRepository, CacheService |
| `OrderService` | Bestellabwicklung | OrderRepository, PaymentService |

### 5.2 Frontend Components

#### Komponentenhierarchie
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

#### State Management
| Store | Zustand | Aktionen |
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

## 6. Integrationspunkte

### 6.1 Externe Dienste

| Dienst | Zweck | Protokoll | Auth-Verfahren |
|---------|---------|----------|-------------|
| Stripe | Zahlungen | REST | API-Schlüssel |
| SendGrid | E-Mail | REST | API-Schlüssel |
| AWS S3 | Dateiablage | SDK | IAM-Rolle |
| Twilio | SMS | REST | API-Schlüssel |

### 6.2 Interne Dienste

| Dienst | Zweck | Protokoll | Discovery |
|---------|---------|----------|-----------|
| Auth Service | Authentifizierung | gRPC | Consul |
| Notification Service | Benachrichtigungen | AMQP | Statisch |

### 6.3 Ereignisgesteuerte Architektur

```mermaid
flowchart LR
    A[Order Service] -->|order.created| B[Message Queue]
    B --> C[Email Service]
    B --> D[Inventory Service]
    B --> E[Analytics Service]
```

#### Veröffentlichte Ereignisse
| Ereignis | Payload | Konsumenten |
|-------|---------|-----------|
| `user.created` | `{id, email, name}` | Email, Analytics |
| `order.created` | `{id, userId, items, total}` | Email, Inventory |
| `order.shipped` | `{id, trackingNumber}` | Email, Notification |

---

## 7. Security Considerations

### 7.1 Authentifizierung
- **Verfahren**: JWT mit Refresh Tokens
- **Token-Lebensdauer**: Access (15 Min.), Refresh (7 Tage)
- **Speicherung**: HttpOnly-Cookies (Refresh), Arbeitsspeicher (Access)

### 7.2 Autorisierung
- **Modell**: RBAC (rollenbasierte Zugriffskontrolle)
- **Rollen**: Admin, Manager, User, Guest
- **Umsetzung**: Middleware + Policy-Klassen

### 7.3 Datenschutz
| Datentyp | Im Ruhezustand | Bei Übertragung |
|-----------|---------|------------|
| Passwörter | Argon2id | N/A |
| Personenbezogene Daten | AES-256 | TLS 1.3 |
| Tokens | N/A | TLS 1.3 |
| Backups | AES-256 | TLS 1.3 |

### 7.4 Maßnahmen gegen die OWASP Top 10
| Schwachstelle | Gegenmaßnahme |
|---------------|------------|
| Injection | Parametrisierte Abfragen, ORM |
| Fehlerhafte Authentifizierung | MFA, Rate Limiting, sichere Tokens |
| XSS | CSP-Header, Ausgabekodierung |
| CSRF | SameSite-Cookies, CSRF-Tokens |
| Sicherheitsrelevante Fehlkonfiguration | Automatisierte Sicherheitsscans |

---

## 8. Performance und Skalierbarkeit

### 8.1 Performance-Anforderungen
| Metrik | Zielwert | Messung |
|--------|--------|-------------|
| TTFB | < 200ms | p95 |
| LCP | < 2.5s | p75 |
| API-Antwort | < 100ms | p95 |
| DB-Abfrage | < 50ms | p95 |

### 8.2 Caching-Strategie
| Schicht | Technologie | TTL | Invalidierung |
|-------|------------|-----|--------------|
| Browser | HTTP-Cache | 1h | ETag |
| CDN | CloudFlare | 24h | Purge-API |
| Anwendung | Redis | 5m | Ereignisbasiert |
| Datenbank | Query Cache | 1m | Automatisch |

### 8.3 Skalierungsstrategie
| Komponente | Strategie | Auslöser |
|-----------|----------|---------|
| Web | Horizontal (automatisch) | CPU > 70% |
| API | Horizontal (automatisch) | CPU > 70% |
| Datenbank | Read Replicas | Verbindungen > 80% |
| Cache | Cluster-Modus | Speicher > 80% |

---

## 9. Testing Strategy

### 9.1 Unit-Tests
- **Abdeckungsziel**: 80%
- **Framework**: Jest / PHPUnit / pytest
- **Mocking**: Service-Abhängigkeiten

### 9.2 Integrationstests
- **Umfang**: API-Endpunkte, Datenbankoperationen
- **Framework**: Supertest / Cypress
- **Datenbank**: Testcontainer

### 9.3 E2E-Tests
- **Umfang**: kritische User Journeys
- **Framework**: Playwright / Cypress
- **Umgebungen**: Staging

### 9.4 Performance-Tests
- **Werkzeug**: k6 / JMeter
- **Szenarien**: Last, Stress, Spitzen
- **Baseline**: 1000 gleichzeitige Benutzer

### 9.5 Testpyramide
```
        /\
       /  \      E2E (10%)
      /----\
     /      \    Integration (20%)
    /--------\
   /          \  Unit (70%)
  /------------\
```

---

## 10. Deployment

### 10.1 Umgebungen
| Umgebung | Zweck | URL | Branch |
|-------------|---------|-----|--------|
| Entwicklung | Entwicklertests | dev.example.com | develop |
| Staging | QA-Tests | staging.example.com | release/* |
| Produktion | Live | example.com | main |

### 10.2 CI/CD-Pipeline
```mermaid
flowchart LR
    A[Push] --> B[Lint]
    B --> C[Test]
    C --> D[Build]
    D --> E[Sicherheitsscan]
    E --> F{Branch?}
    F -->|develop| G[Deploy Dev]
    F -->|release/*| H[Deploy Staging]
    F -->|main| I[Deploy Prod]
```

### 10.3 Rollback-Strategie
1. **Automatisch**: fehlgeschlagene Health Checks lösen den Rollback aus
2. **Manuell**: `kubectl rollout undo` oder Feature Flag
3. **Datenbank**: nur abwärtskompatible Migrationen
4. **Wiederherstellungszeit**: < 5 Minuten

---

## 11. Monitoring und Observability

### 11.1 Logging
| Level | Anwendungsfall | Aufbewahrung |
|-------|----------|-----------|
| ERROR | Exceptions, Ausfälle | 90 Tage |
| WARN | Verminderte Performance | 30 Tage |
| INFO | Geschäftsereignisse | 14 Tage |
| DEBUG | Nur Entwicklung | 1 Tag |

### 11.2 Metriken
| Metrik | Typ | Alarmschwelle |
|--------|------|-----------------|
| Anfragerate | Counter | N/A |
| Fehlerrate | Gauge | > 1% |
| Antwortzeit | Histogram | p99 > 1s |
| CPU-Auslastung | Gauge | > 80% |
| Speicherauslastung | Gauge | > 85% |

### 11.3 Alarmierung
| Alarm | Schweregrad | Kanal | Reaktionszeit |
|-------|----------|---------|---------------|
| Dienst ausgefallen | Kritisch | PagerDuty | 5 Min. |
| Hohe Fehlerrate | Hoch | Slack | 15 Min. |
| Performance-Verschlechterung | Mittel | E-Mail | 1 Stunde |

---

## 12. Technische Entscheidungen (ADRs)

| ID | Entscheidung | Betrachtete Optionen | Gewählt | Begründung |
|----|----------|-------------------|--------|-----------|
| ADR-001 | Datenbank | PostgreSQL, MySQL, MongoDB | PostgreSQL | ACID-Konformität, JSON-Unterstützung |
| ADR-002 | Cache | Redis, Memcached | Redis | Persistenz, Datenstrukturen |
| ADR-003 | API-Stil | REST, GraphQL, gRPC | REST | Einfachheit, Caching, Know-how im Team |

---

## 13. Abhängigkeiten und Risiken

### 13.1 Technische Abhängigkeiten
| Abhängigkeit | Version | Lizenz | Risiko |
|------------|---------|---------|------|
| {library} | {version} | MIT | Niedrig |
| {framework} | {version} | Apache 2.0 | Niedrig |

### 13.2 Technische Risiken
| Risiko | Wahrscheinlichkeit | Auswirkung | Gegenmaßnahme |
|------|-------------|--------|------------|
| Ausfall einer Drittanbieter-API | Mittel | Hoch | Circuit Breaker, Fallback |
| Skalierung der Datenbank | Niedrig | Hoch | Sharding-Strategie vorbereitet |
| Sicherheitslücke | Mittel | Kritisch | Regelmäßige Audits, Updates |

---

## 14. Anhang

### 14.1 Glossar
| Begriff | Definition |
|------|------------|
| JWT | JSON Web Token |
| RBAC | Role-Based Access Control |
| CDN | Content Delivery Network |

### 14.2 Referenzen
- [PRD-Dokument](./prd.md)
- [API-Dokumentation](./api-docs.md)
- [Architecture Decision Records](./adr/)

### 14.3 Änderungshistorie
| Version | Datum | Autor | Änderungen |
|---------|------|--------|---------|
| 0.1 | {date} | {author} | Erster Entwurf |
| 1.0 | {date} | {author} | Freigegebene Version |
