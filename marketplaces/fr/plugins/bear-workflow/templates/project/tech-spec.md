# Spécification technique

## Informations sur le document

| Champ | Valeur |
|-------|-------|
| **Projet** | {project_name} |
| **Version** | {version} |
| **Date** | {date} |
| **Auteur** | {author} |
| **PRD associé** | [Lien vers le PRD](./prd.md) |
| **Statut** | Brouillon / En revue / Approuvé |

---

## 1. Vue d'ensemble

### 1.1 Objectif
Détails techniques de mise en œuvre des exigences définies dans le PRD.

### 1.2 Contexte
Bref contexte technique et aperçu du système existant.

### 1.3 Objectifs
- Objectif technique 1
- Objectif technique 2

### 1.4 Hors objectifs
- Ce que cette spécification ne couvre explicitement PAS

### 1.5 Correspondance avec les exigences

| Exigence du PRD | Section de la spécification | État d'implémentation |
|----------------|-------------------|----------------------|
| FR-001 | 4.1 Endpoints REST | En attente |
| FR-002 | 3.1 Modèle de données | En attente |

> Ce tableau relie les exigences fonctionnelles du PRD (FR-xxx) aux sections de la spécification qui décrivent leur mise en œuvre. Lancez `/bear-project:trace` pour vérifier la couverture.

---

## 2. Architecture Overview

### 2.1 Diagramme de contexte système (C4 niveau 1)

```mermaid
C4Context
    title Diagramme de contexte système

    Person(user, "Utilisateur", "Utilisateur final du système")
    System(system, "Notre système", "Le système en cours de conception")
    System_Ext(external, "Service externe", "Intégration tierce")

    Rel(user, system, "Utilise")
    Rel(system, external, "S'intègre avec")
```

### 2.2 Diagramme de conteneurs (C4 niveau 2)

```mermaid
C4Container
    title Diagramme de conteneurs

    Container(web, "Application web", "React/Vue/Angular", "SPA frontend")
    Container(api, "API", "Node.js/Python/PHP", "API REST/GraphQL")
    Container(db, "Base de données", "PostgreSQL/MySQL", "Persistance des données")
    Container(cache, "Cache", "Redis", "Cache des sessions et des données")
    Container(queue, "File d'attente", "RabbitMQ/Redis", "Traitement asynchrone")

    Rel(web, api, "HTTPS/JSON")
    Rel(api, db, "SQL")
    Rel(api, cache, "TCP")
    Rel(api, queue, "AMQP")
```

### 2.3 Stack technique

| Couche | Technologie | Version | Justification |
|-------|------------|---------|---------------|
| Frontend | {framework} | {version} | {reason} |
| Backend | {framework} | {version} | {reason} |
| Base de données | {database} | {version} | {reason} |
| Cache | {cache} | {version} | {reason} |
| File d'attente | {queue} | {version} | {reason} |
| Infrastructure | {cloud} | - | {reason} |

---

## 3. Data Model

### 3.1 Diagramme entité-relation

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

### 3.2 Schéma de base de données

#### Table : users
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

### 3.3 Stratégie de migration des données

| Phase | Action | Plan de retour arrière |
|-------|--------|---------------|
| 1 | Ajouter les nouvelles colonnes | Supprimer les colonnes |
| 2 | Migrer les données | Restaurer depuis la sauvegarde |
| 3 | Supprimer l'obsolète | Conserver la sauvegarde 30 jours |

---

## 4. Conception de l'API

### 4.1 Endpoints REST

#### Authentification
| Méthode | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/v1/auth/login` | Connexion | Non |
| POST | `/api/v1/auth/register` | Inscription | Non |
| POST | `/api/v1/auth/refresh` | Renouvellement du token | Oui |
| POST | `/api/v1/auth/logout` | Déconnexion | Oui |

#### Ressources
| Méthode | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/users` | Lister les utilisateurs | Admin |
| GET | `/api/v1/users/{id}` | Consulter un utilisateur | Oui |
| PUT | `/api/v1/users/{id}` | Modifier un utilisateur | Propriétaire |
| DELETE | `/api/v1/users/{id}` | Supprimer un utilisateur | Admin |

### 4.2 Exemples de requêtes et réponses

#### POST /api/v1/auth/login
```json
// Requête
{
    "email": "user@example.com",
    "password": "securepassword"
}

// Réponse 200
{
    "access_token": "<ACCESS_TOKEN>",
    "refresh_token": "<REFRESH_TOKEN>",
    "expires_in": 3600,
    "token_type": "Bearer"
}

// Réponse 401
{
    "error": "invalid_credentials",
    "message": "E-mail ou mot de passe incorrect"
}
```

### 4.3 Codes d'erreur
| Code | Statut HTTP | Description |
|------|-------------|-------------|
| `invalid_credentials` | 401 | E-mail ou mot de passe erroné |
| `token_expired` | 401 | Token d'accès expiré |
| `forbidden` | 403 | Permissions insuffisantes |
| `not_found` | 404 | Ressource introuvable |
| `validation_error` | 422 | Données d'entrée invalides |

### 4.4 Limitation de débit
| Endpoint | Limite | Fenêtre |
|----------|-------|--------|
| `/api/v1/auth/*` | 10 | 1 minute |
| `/api/v1/*` | 100 | 1 minute |
| `/api/v1/export/*` | 5 | 1 heure |

---

## 5. Component Design

### 5.1 Backend Components

#### Architecture de la couche de services
```
┌─────────────────────────────────────────────────────────┐
│                    Controllers                           │
│  (Gestion HTTP, validation, mise en forme des réponses) │
├─────────────────────────────────────────────────────────┤
│                    Services                              │
│  (Logique métier, orchestration)                        │
├─────────────────────────────────────────────────────────┤
│                    Repositories                          │
│  (Accès aux données, requêtes)                          │
├─────────────────────────────────────────────────────────┤
│                    Models/Entities                       │
│  (Objets du domaine, règles de validation)              │
└─────────────────────────────────────────────────────────┘
```

#### Services principaux
| Service | Responsabilité | Dépendances |
|---------|----------------|--------------|
| `AuthService` | Authentification, tokens | UserRepository, JwtService |
| `UserService` | CRUD utilisateurs, profils | UserRepository, CacheService |
| `OrderService` | Traitement des commandes | OrderRepository, PaymentService |

### 5.2 Frontend Components

#### Hiérarchie des composants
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

#### Gestion d'état
| Store | État | Actions |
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

## 6. Points d'intégration

### 6.1 Services externes

| Service | Rôle | Protocole | Méthode d'auth |
|---------|---------|----------|-------------|
| Stripe | Paiements | REST | Clé d'API |
| SendGrid | E-mail | REST | Clé d'API |
| AWS S3 | Stockage de fichiers | SDK | Rôle IAM |
| Twilio | SMS | REST | Clé d'API |

### 6.2 Services internes

| Service | Rôle | Protocole | Découverte |
|---------|---------|----------|-----------|
| Auth Service | Authentification | gRPC | Consul |
| Notification Service | Alertes | AMQP | Statique |

### 6.3 Architecture pilotée par les événements

```mermaid
flowchart LR
    A[Order Service] -->|order.created| B[Message Queue]
    B --> C[Email Service]
    B --> D[Inventory Service]
    B --> E[Analytics Service]
```

#### Événements publiés
| Événement | Contenu | Consommateurs |
|-------|---------|-----------|
| `user.created` | `{id, email, name}` | Email, Analytics |
| `order.created` | `{id, userId, items, total}` | Email, Inventory |
| `order.shipped` | `{id, trackingNumber}` | Email, Notification |

---

## 7. Security Considerations

### 7.1 Authentification
- **Méthode** : JWT avec tokens de rafraîchissement
- **Durée de vie des tokens** : accès (15 min), rafraîchissement (7 jours)
- **Stockage** : cookies HttpOnly (rafraîchissement), mémoire (accès)

### 7.2 Autorisation
- **Modèle** : RBAC (contrôle d'accès basé sur les rôles)
- **Rôles** : Admin, Manager, User, Guest
- **Mise en œuvre** : middleware et classes Policy

### 7.3 Protection des données
| Type de donnée | Au repos | En transit |
|-----------|---------|------------|
| Mots de passe | Argon2id | N/A |
| Données personnelles | AES-256 | TLS 1.3 |
| Tokens | N/A | TLS 1.3 |
| Sauvegardes | AES-256 | TLS 1.3 |

### 7.4 Parades face à l'OWASP Top 10
| Vulnérabilité | Mitigation |
|---------------|------------|
| Injection | Requêtes paramétrées, ORM |
| Authentification défaillante | MFA, limitation de débit, tokens sécurisés |
| XSS | En-têtes CSP, encodage des sorties |
| CSRF | Cookies SameSite, tokens CSRF |
| Mauvaise configuration de sécurité | Analyses de sécurité automatisées |

---

## 8. Performance et scalabilité

### 8.1 Exigences de performance
| Métrique | Cible | Mesure |
|--------|--------|-------------|
| TTFB | < 200ms | p95 |
| LCP | < 2.5s | p75 |
| Réponse de l'API | < 100ms | p95 |
| Requête en base | < 50ms | p95 |

### 8.2 Stratégie de cache
| Couche | Technologie | TTL | Invalidation |
|-------|------------|-----|--------------|
| Navigateur | Cache HTTP | 1h | ETag |
| CDN | CloudFlare | 24h | API de purge |
| Application | Redis | 5m | Par événements |
| Base de données | Cache de requêtes | 1m | Automatique |

### 8.3 Stratégie de mise à l'échelle
| Composant | Stratégie | Déclencheur |
|-----------|----------|---------|
| Web | Horizontale (automatique) | CPU > 70% |
| API | Horizontale (automatique) | CPU > 70% |
| Base de données | Réplicas en lecture | Connexions > 80% |
| Cache | Mode cluster | Mémoire > 80% |

---

## 9. Testing Strategy

### 9.1 Tests unitaires
- **Couverture visée** : 80%
- **Framework** : Jest / PHPUnit / pytest
- **Mocking** : dépendances des services

### 9.2 Tests d'intégration
- **Périmètre** : endpoints API, opérations en base
- **Framework** : Supertest / Cypress
- **Base de données** : conteneurs de test

### 9.3 Tests E2E
- **Périmètre** : parcours utilisateur critiques
- **Framework** : Playwright / Cypress
- **Environnements** : Staging

### 9.4 Tests de performance
- **Outil** : k6 / JMeter
- **Scénarios** : charge, stress, pic
- **Référence** : 1000 utilisateurs simultanés

### 9.5 Pyramide des tests
```
        /\
       /  \      E2E (10%)
      /----\
     /      \    Intégration (20%)
    /--------\
   /          \  Unitaires (70%)
  /------------\
```

---

## 10. Déploiement

### 10.1 Environnements
| Environnement | Rôle | URL | Branche |
|-------------|---------|-----|--------|
| Développement | Tests de développement | dev.example.com | develop |
| Staging | Tests QA | staging.example.com | release/* |
| Production | En ligne | example.com | main |

### 10.2 Pipeline CI/CD
```mermaid
flowchart LR
    A[Push] --> B[Lint]
    B --> C[Test]
    C --> D[Build]
    D --> E[Analyse de sécurité]
    E --> F{Branche ?}
    F -->|develop| G[Deploy Dev]
    F -->|release/*| H[Deploy Staging]
    F -->|main| I[Deploy Prod]
```

### 10.3 Stratégie de retour arrière
1. **Automatique** : un health check en échec déclenche le retour arrière
2. **Manuel** : `kubectl rollout undo` ou feature flag
3. **Base de données** : migrations rétrocompatibles uniquement
4. **Temps de rétablissement** : < 5 minutes

---

## 11. Supervision et observabilité

### 11.1 Journalisation
| Niveau | Cas d'usage | Rétention |
|-------|----------|-----------|
| ERROR | Exceptions, échecs | 90 jours |
| WARN | Performances dégradées | 30 jours |
| INFO | Événements métier | 14 jours |
| DEBUG | Développement uniquement | 1 jour |

### 11.2 Métriques
| Métrique | Type | Seuil d'alerte |
|--------|------|-----------------|
| Débit de requêtes | Counter | N/A |
| Taux d'erreur | Gauge | > 1% |
| Temps de réponse | Histogram | p99 > 1s |
| Utilisation CPU | Gauge | > 80% |
| Utilisation mémoire | Gauge | > 85% |

### 11.3 Alertes
| Alerte | Gravité | Canal | Délai de réaction |
|-------|----------|---------|---------------|
| Service indisponible | Critique | PagerDuty | 5 min |
| Taux d'erreur élevé | Élevée | Slack | 15 min |
| Dégradation des performances | Moyenne | E-mail | 1 heure |

---

## 12. Décisions techniques (ADR)

| ID | Décision | Options étudiées | Choix | Justification |
|----|----------|-------------------|--------|-----------|
| ADR-001 | Base de données | PostgreSQL, MySQL, MongoDB | PostgreSQL | Conformité ACID, support JSON |
| ADR-002 | Cache | Redis, Memcached | Redis | Persistance, structures de données |
| ADR-003 | Style d'API | REST, GraphQL, gRPC | REST | Simplicité, mise en cache, expertise de l'équipe |

---

## 13. Dépendances et risques

### 13.1 Dépendances techniques
| Dépendance | Version | Licence | Risque |
|------------|---------|---------|------|
| {library} | {version} | MIT | Faible |
| {framework} | {version} | Apache 2.0 | Faible |

### 13.2 Risques techniques
| Risque | Probabilité | Impact | Mitigation |
|------|-------------|--------|------------|
| Panne d'une API tierce | Moyenne | Élevé | Circuit breaker, solution de repli |
| Montée en charge de la base | Faible | Élevé | Stratégie de sharding prête |
| Faille de sécurité | Moyenne | Critique | Audits réguliers, mises à jour |

---

## 14. Annexes

### 14.1 Glossaire
| Terme | Définition |
|------|------------|
| JWT | JSON Web Token |
| RBAC | Role-Based Access Control |
| CDN | Content Delivery Network |

### 14.2 Références
- [Document PRD](./prd.md)
- [Documentation de l'API](./api-docs.md)
- [Registres de décisions d'architecture](./adr/)

### 14.3 Historique des révisions
| Version | Date | Auteur | Modifications |
|---------|------|--------|---------|
| 0.1 | {date} | {author} | Première version |
| 1.0 | {date} | {author} | Version approuvée |
