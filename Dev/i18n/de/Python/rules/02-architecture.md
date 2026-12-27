# Python-Architektur - Clean Architecture & Hexagonal

## Grundprinzipien

### Clean Architecture (Uncle Bob)

Die saubere Architektur beruht auf mehreren zentralen Prinzipien:

1. **Unabhängigkeit von Frameworks** - Die Geschäftslogik hängt nicht von Frameworks ab
2. **Testbarkeit** - Die Geschäftslogik ist ohne UI, DB und Webserver testbar
3. **Unabhängigkeit von der UI** - Die UI kann sich ändern, ohne die Geschäftslogik anzupassen
4. **Unabhängigkeit von der DB** - Postgres, MongoDB usw. sind austauschbar
5. **Unabhängigkeit von externen Diensten** - Die Geschäftslogik kennt die Außenwelt nicht

### Hexagonale Architektur (Ports & Adapters)

```
┌─────────────────────────────────────────────────────────────────┐
│                        INFRASTRUCTURE                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  FastAPI     │  │  PostgreSQL  │  │   Redis      │          │
│  │  (Adapter)   │  │  (Adapter)   │  │  (Adapter)   │          │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘          │
│         │                  │                  │                  │
│         ▼                  ▼                  ▼                  │
│  ┌─────────────────────────────────────────────────┐            │
│  │           APPLICATION LAYER (Ports)             │            │
│  │  ┌──────────────┐  ┌──────────────┐            │            │
│  │  │  Use Cases   │  │  Interfaces  │            │            │
│  │  └──────────────┘  └──────────────┘            │            │
│  └────────────────────┬────────────────────────────┘            │
│                       │                                          │
│                       ▼                                          │
│  ┌─────────────────────────────────────────────────┐            │
│  │           DOMAIN LAYER (Core)                   │            │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐      │            │
│  │  │ Entities │  │ Services │  │  Events  │      │            │
│  │  └──────────┘  └──────────┘  └──────────┘      │            │
│  └─────────────────────────────────────────────────┘            │
└─────────────────────────────────────────────────────────────────┘
```

## Vollständige Projektstruktur

### Empfohlene Struktur

```
myproject/
├── src/
│   └── myproject/
│       ├── __init__.py
│       │
│       ├── domain/                      # DOMAIN LAYER - Reine Geschäftslogik
│       │   ├── __init__.py
│       │   ├── entities/                # Fachliche Entitäten
│       │   │   ├── __init__.py
│       │   │   ├── user.py
│       │   │   ├── order.py
│       │   │   └── product.py
│       │   ├── value_objects/           # Unveränderliche Value Objects
│       │   │   ├── __init__.py
│       │   │   ├── email.py
│       │   │   ├── money.py
│       │   │   └── address.py
│       │   ├── events/                  # Domain Events
│       │   │   ├── __init__.py
│       │   │   ├── order_created.py
│       │   │   └── user_registered.py
│       │   ├── repositories/            # Schnittstellen (Ports)
│       │   │   ├── __init__.py
│       │   │   ├── user_repository.py
│       │   │   └── order_repository.py
│       │   ├── services/                # Fachliche Services
│       │   │   ├── __init__.py
│       │   │   ├── order_service.py
│       │   │   └── pricing_service.py
│       │   └── exceptions/              # Fachliche Exceptions
│       │       ├── __init__.py
│       │       └── domain_exceptions.py
│       │
│       ├── application/                 # APPLICATION LAYER - Use Cases
│       │   ├── __init__.py
│       │   ├── use_cases/               # Use Cases (Interactors)
│       │   │   ├── __init__.py
│       │   │   ├── user/
│       │   │   │   ├── __init__.py
│       │   │   │   ├── create_user.py
│       │   │   │   ├── update_user.py
│       │   │   │   └── delete_user.py
│       │   │   └── order/
│       │   │       ├── __init__.py
│       │   │       ├── create_order.py
│       │   │       └── cancel_order.py
│       │   ├── dtos/                    # Data Transfer Objects
│       │   │   ├── __init__.py
│       │   │   ├── user_dto.py
│       │   │   └── order_dto.py
│       │   ├── interfaces/              # Ports für die Infrastruktur
│       │   │   ├── __init__.py
│       │   │   ├── email_service.py
│       │   │   ├── payment_gateway.py
│       │   │   └── cache_service.py
│       │   └── exceptions/
│       │       ├── __init__.py
│       │       └── application_exceptions.py
│       │
│       ├── infrastructure/              # INFRASTRUCTURE LAYER - Adapters
│       │   ├── __init__.py
│       │   ├── api/                     # API HTTP (FastAPI/Flask/Django)
│       │   │   ├── __init__.py
│       │   │   ├── main.py              # Einstiegspunkt der API
│       │   │   ├── dependencies.py      # Dependency injection
│       │   │   ├── middleware.py
│       │   │   ├── routes/              # Routen/Endpoints
│       │   │   │   ├── __init__.py
│       │   │   │   ├── users.py
│       │   │   │   └── orders.py
│       │   │   └── schemas/             # Pydantic-Schemas (API)
│       │   │       ├── __init__.py
│       │   │       ├── user_schema.py
│       │   │       └── order_schema.py
│       │   ├── database/                # Datenbank
│       │   │   ├── __init__.py
│       │   │   ├── connection.py
│       │   │   ├── session.py
│       │   │   ├── models/              # ORM models (SQLAlchemy)
│       │   │   │   ├── __init__.py
│       │   │   │   ├── user_model.py
│       │   │   │   └── order_model.py
│       │   │   ├── repositories/        # Repository-Implementierungen
│       │   │   │   ├── __init__.py
│       │   │   │   ├── user_repository_impl.py
│       │   │   │   └── order_repository_impl.py
│       │   │   └── migrations/          # Alembic-Migrationen
│       │   │       ├── versions/
│       │   │       └── env.py
│       │   ├── cache/                   # Cache (Redis)
│       │   │   ├── __init__.py
│       │   │   ├── redis_client.py
│       │   │   └── cache_service_impl.py
│       │   ├── messaging/               # Message queue
│       │   │   ├── __init__.py
│       │   │   ├── celery_app.py
│       │   │   └── tasks/
│       │   │       ├── __init__.py
│       │   │       └── email_tasks.py
│       │   ├── external/                # Externe Dienste
│       │   │   ├── __init__.py
│       │   │   ├── stripe_payment.py
│       │   │   └── sendgrid_email.py
│       │   └── di/                      # Dependency Injection
│       │       ├── __init__.py
│       │       └── container.py
│       │
│       └── shared/                      # Gemeinsam genutzter Code
│           ├── __init__.py
│           ├── utils/
│           │   ├── __init__.py
│           │   ├── date_utils.py
│           │   └── string_utils.py
│           ├── validators/
│           │   ├── __init__.py
│           │   └── common_validators.py
│           └── constants/
│               ├── __init__.py
│               └── app_constants.py
│
├── tests/                               # Tests
│   ├── __init__.py
│   ├── conftest.py                      # Globale pytest-Fixtures
│   ├── unit/                            # Unit-Tests
│   │   ├── domain/
│   │   ├── application/
│   │   └── infrastructure/
│   ├── integration/                     # Integrationstests
│   │   ├── api/
│   │   ├── database/
│   │   └── external/
│   └── e2e/                             # End-to-End-Tests
│       └── test_order_flow.py
│
├── docs/                                # Dokumentation
│   ├── api/
│   ├── architecture/
│   └── adr/                             # Architecture Decision Records
│
├── scripts/                             # Hilfsskripte
│   ├── init_db.py
│   └── seed_data.py
│
├── docker/                              # Docker-Konfiguration
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── docker-compose.dev.yml
│
├── .github/                             # CI/CD
│   └── workflows/
│       └── ci.yml
│
├── pyproject.toml                       # Poetry/uv-Konfiguration
├── poetry.lock / uv.lock
├── Makefile                             # Docker-Befehle
├── .env.example                         # Umgebungsvariablen
├── .gitignore
├── .pre-commit-config.yaml
├── pytest.ini
├── mypy.ini
├── ruff.toml
└── README.md
```

## Domain Layer - Das fachliche Herzstück

### Entities (Entitäten)

Entitäten sind Objekte mit eindeutiger Identität.

```python
# src/myproject/domain/entities/user.py
from dataclasses import dataclass, field
from datetime import datetime, timezone
from uuid import UUID, uuid4

from myproject.domain.value_objects.email import Email
from myproject.domain.events.user_registered import UserRegistered


@dataclass
class User:
    """
    Entität User, die einen Benutzer des Systems darstellt.

    Eine Entität hat eine eindeutige Identität (id), die über die Zeit bestehen bleibt,
    auch wenn sich ihre Attribute ändern.
    """

    id: UUID = field(default_factory=uuid4)
    email: Email = field(default=None)
    name: str = field(default="")
    is_active: bool = field(default=True)
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime | None = field(default=None)

    # Domain Events (Muster Event Sourcing)
    _events: list = field(default_factory=list, init=False, repr=False)

    def __post_init__(self) -> None:
        """Validierung nach der Initialisierung."""
        if not self.email:
            raise ValueError("Email is required")
        if not self.name or len(self.name) < 2:
            raise ValueError("Name must be at least 2 characters")

    def activate(self) -> None:
        """Aktiviert den Benutzer."""
        if self.is_active:
            raise ValueError("User is already active")

        self.is_active = True
        self.updated_at = datetime.now(timezone.utc)

    def deactivate(self) -> None:
        """Deaktiviert den Benutzer."""
        if not self.is_active:
            raise ValueError("User is already inactive")

        self.is_active = False
        self.updated_at = datetime.now(timezone.utc)

    def change_email(self, new_email: Email) -> None:
        """Ändert die E-Mail des Benutzers."""
        if self.email == new_email:
            return

        old_email = self.email
        self.email = new_email
        self.updated_at = datetime.now(timezone.utc)

        # Domain Event auslösen
        self._add_event(UserEmailChanged(
            user_id=self.id,
            old_email=old_email,
            new_email=new_email,
            changed_at=self.updated_at
        ))

    def _add_event(self, event) -> None:
        """Fügt ein Domain Event hinzu."""
        self._events.append(event)

    def clear_events(self) -> list:
        """Liefert die Events und leert die Liste."""
        events = self._events.copy()
        self._events.clear()
        return events

    def __eq__(self, other: object) -> bool:
        """Gleichheit über die Identität, nicht über die Attribute."""
        if not isinstance(other, User):
            return NotImplemented
        return self.id == other.id

    def __hash__(self) -> int:
        """Hash auf Basis der Identität."""
        return hash(self.id)
```

### Value Objects (Wertobjekte)

Value Objects sind unveränderlich und werden durch ihre Attribute definiert.

```python
# src/myproject/domain/value_objects/email.py
from dataclasses import dataclass
from email_validator import validate_email, EmailNotValidError


@dataclass(frozen=True)  # Unveränderlich
class Email:
    """
    Value Object, das eine E-Mail-Adresse darstellt.

    Ein Value Object:
    - Ist unveränderlich (frozen=True)
    - Hat keine eigene Identität
    - Gleichheit beruht auf den Werten
    - Enthält seine eigene Validierung
    """

    value: str

    def __post_init__(self) -> None:
        """Validierung bei der Initialisierung."""
        try:
            # Normalisierung und Validierung
            email_info = validate_email(self.value, check_deliverability=False)
            # object.__setattr__ verwenden, weil frozen=True
            object.__setattr__(self, 'value', email_info.normalized)
        except EmailNotValidError as e:
            raise ValueError(f"Invalid email address: {e}")

    def __str__(self) -> str:
        return self.value

    @property
    def domain(self) -> str:
        """Liefert die Domain der E-Mail."""
        return self.value.split('@')[1]

    @property
    def local_part(self) -> str:
        """Liefert den lokalen Teil der E-Mail."""
        return self.value.split('@')[0]


# src/myproject/domain/value_objects/money.py
from dataclasses import dataclass
from decimal import Decimal, ROUND_HALF_UP
from typing import Union


@dataclass(frozen=True)
class Money:
    """
    Value Object, das einen Geldbetrag darstellt.

    Führt Geldoperationen korrekt mit Decimal aus,
    um Float-Fehler zu vermeiden.
    """

    amount: Decimal
    currency: str = "EUR"

    def __post_init__(self) -> None:
        """Validierung."""
        # Bei Bedarf in Decimal umwandeln
        if not isinstance(self.amount, Decimal):
            object.__setattr__(
                self,
                'amount',
                Decimal(str(self.amount)).quantize(
                    Decimal('0.01'),
                    rounding=ROUND_HALF_UP
                )
            )

        if self.amount < 0:
            raise ValueError("Amount cannot be negative")

        if len(self.currency) != 3:
            raise ValueError("Currency must be ISO 4217 code (3 letters)")

    def __add__(self, other: Money) -> Money:
        """Addiert zwei Money."""
        self._check_same_currency(other)
        return Money(
            amount=self.amount + other.amount,
            currency=self.currency
        )

    def __sub__(self, other: Money) -> Money:
        """Subtrahiert zwei Money."""
        self._check_same_currency(other)
        return Money(
            amount=self.amount - other.amount,
            currency=self.currency
        )

    def __mul__(self, factor: Union[int, float, Decimal]) -> Money:
        """Multipliziert mit einem Faktor."""
        return Money(
            amount=self.amount * Decimal(str(factor)),
            currency=self.currency
        )

    def __truediv__(self, divisor: Union[int, float, Decimal]) -> Money:
        """Dividiert durch einen Divisor."""
        if divisor == 0:
            raise ValueError("Cannot divide by zero")
        return Money(
            amount=self.amount / Decimal(str(divisor)),
            currency=self.currency
        )

    def _check_same_currency(self, other: Money) -> None:
        """Prüft, ob die Währungen übereinstimmen."""
        if self.currency != other.currency:
            raise ValueError(
                f"Cannot operate on different currencies: "
                f"{self.currency} vs {other.currency}"
            )

    def __str__(self) -> str:
        return f"{self.amount:.2f} {self.currency}"
```

### Domain Services

Services mit Geschäftslogik, die in keine Entität passt.

```python
# src/myproject/domain/services/pricing_service.py
from decimal import Decimal
from typing import Protocol

from myproject.domain.entities.order import Order
from myproject.domain.value_objects.money import Money


class DiscountRule(Protocol):
    """Schnittstelle für Rabattregeln."""

    def applies_to(self, order: Order) -> bool:
        """Prüft, ob die Regel auf die Bestellung zutrifft."""
        ...

    def calculate_discount(self, order: Order) -> Money:
        """Berechnet den Rabattbetrag."""
        ...


class PricingService:
    """
    Fachlicher Service zur Preisberechnung.

    Enthält die Preislogik, die nicht zu einer einzelnen Entität gehört,
    sondern mehrere Fachkonzepte koordiniert.
    """

    def __init__(self, discount_rules: list[DiscountRule]) -> None:
        self._discount_rules = discount_rules

    def calculate_total(self, order: Order) -> Money:
        """
        Berechnet die Summe einer Bestellung mit Rabatten.

        Args:
            order: Die zu bepreisende Bestellung

        Returns:
            Der Gesamtbetrag nach Rabatten
        """
        subtotal = self._calculate_subtotal(order)
        discount = self._calculate_discount(order)
        tax = self._calculate_tax(subtotal - discount, order.tax_rate)

        total = subtotal - discount + tax

        return total

    def _calculate_subtotal(self, order: Order) -> Money:
        """Berechnet die Zwischensumme (Summe der Positionen)."""
        subtotal = Money(amount=Decimal("0"), currency="EUR")

        for item in order.items:
            item_total = item.unit_price * item.quantity
            subtotal = subtotal + item_total

        return subtotal

    def _calculate_discount(self, order: Order) -> Money:
        """Wendet die Rabattregeln an."""
        total_discount = Money(amount=Decimal("0"), currency="EUR")

        for rule in self._discount_rules:
            if rule.applies_to(order):
                discount = rule.calculate_discount(order)
                total_discount = total_discount + discount

        return total_discount

    def _calculate_tax(self, amount: Money, tax_rate: Decimal) -> Money:
        """Berechnet die Steuer."""
        return amount * tax_rate
```

### Repository-Schnittstellen (Ports)

Schnittstellen, die den Zugriff auf Entitäten ohne Implementierung festlegen.

```python
# src/myproject/domain/repositories/user_repository.py
from abc import ABC, abstractmethod
from typing import Protocol
from uuid import UUID

from myproject.domain.entities.user import User
from myproject.domain.value_objects.email import Email


class UserRepository(Protocol):
    """
    Port (Schnittstelle) für das User-Repository.

    Die Domain legt den Vertrag fest, die Infrastruktur liefert die Implementierung.
    Nutzt Protocol (PEP 544) für strukturelles Subtyping.
    """

    def save(self, user: User) -> User:
        """
        Speichert einen Benutzer.

        Args:
            user: Der zu speichernde Benutzer

        Returns:
            Der gespeicherte Benutzer

        Raises:
            RepositoryError: Wenn das Speichern fehlschlägt
        """
        ...

    def find_by_id(self, user_id: UUID) -> User | None:
        """
        Sucht einen Benutzer anhand seiner ID.

        Args:
            user_id: Die ID des Benutzers

        Returns:
            Der gefundene Benutzer oder None
        """
        ...

    def find_by_email(self, email: Email) -> User | None:
        """
        Sucht einen Benutzer anhand seiner E-Mail.

        Args:
            email: Die E-Mail des Benutzers

        Returns:
            Der gefundene Benutzer oder None
        """
        ...

    def exists_with_email(self, email: Email) -> bool:
        """
        Prüft, ob ein Benutzer mit dieser E-Mail existiert.

        Args:
            email: Die zu prüfende E-Mail

        Returns:
            True, wenn ein Benutzer existiert
        """
        ...

    def delete(self, user_id: UUID) -> None:
        """
        Löscht einen Benutzer.

        Args:
            user_id: Die ID des zu löschenden Benutzers

        Raises:
            RepositoryError: Wenn das Löschen fehlschlägt
            UserNotFoundError: Wenn der Benutzer nicht existiert
        """
        ...


# Alternative mit ABC (Abstract Base Class)
class UserRepositoryABC(ABC):
    """Variante mit ABC statt Protocol."""

    @abstractmethod
    def save(self, user: User) -> User:
        """Speichert einen Benutzer."""
        pass

    @abstractmethod
    def find_by_id(self, user_id: UUID) -> User | None:
        """Sucht einen Benutzer anhand der ID."""
        pass
```

## Application Layer - Use Cases

### Use-Case-Muster

```python
# src/myproject/application/use_cases/user/create_user.py
from dataclasses import dataclass
from uuid import UUID

from myproject.domain.entities.user import User
from myproject.domain.repositories.user_repository import UserRepository
from myproject.domain.value_objects.email import Email
from myproject.application.dtos.user_dto import UserDTO
from myproject.application.exceptions import (
    UserAlreadyExistsError,
    ValidationError
)
from myproject.application.interfaces.email_service import EmailService


@dataclass
class CreateUserCommand:
    """Command zum Anlegen eines Benutzers."""
    email: str
    name: str
    send_welcome_email: bool = True


class CreateUserUseCase:
    """
    Use Case zum Anlegen eines Benutzers.

    Koordiniert die Schritte, die zum Anlegen eines Benutzers nötig sind:
    - Validierung
    - Prüfung der Eindeutigkeit
    - Erzeugen der Entität
    - Persistierung
    - Versand der Willkommens-E-Mail
    """

    def __init__(
        self,
        user_repository: UserRepository,
        email_service: EmailService
    ) -> None:
        self._user_repository = user_repository
        self._email_service = email_service

    def execute(self, command: CreateUserCommand) -> UserDTO:
        """
        Führt den Use Case aus.

        Args:
            command: Die Daten zum Anlegen

        Returns:
            Das DTO des angelegten Benutzers

        Raises:
            UserAlreadyExistsError: Wenn die E-Mail bereits existiert
            ValidationError: Wenn die Daten ungültig sind
        """
        # 1. Value Objects erzeugen (automatische Validierung)
        try:
            email = Email(command.email)
        except ValueError as e:
            raise ValidationError(f"Invalid email: {e}")

        # 2. Prüfen, dass die E-Mail noch nicht existiert
        if self._user_repository.exists_with_email(email):
            raise UserAlreadyExistsError(f"User with email {email} already exists")

        # 3. Entität erzeugen (fachliche Validierung)
        user = User(
            email=email,
            name=command.name
        )

        # 4. Speichern
        user = self._user_repository.save(user)

        # 5. Willkommens-E-Mail senden (nachrangiger Schritt)
        if command.send_welcome_email:
            try:
                self._email_service.send_welcome_email(user.email, user.name)
            except Exception as e:
                # Protokollieren, aber den Use Case nicht scheitern lassen
                # (Muster: Eventual Consistency)
                logger.warning(f"Failed to send welcome email: {e}")

        # 6. DTO zurückgeben
        return UserDTO.from_entity(user)
```

### DTOs (Data Transfer Objects)

```python
# src/myproject/application/dtos/user_dto.py
from dataclasses import dataclass
from datetime import datetime
from uuid import UUID

from myproject.domain.entities.user import User


@dataclass
class UserDTO:
    """
    DTO zur Übergabe von Benutzerdaten zwischen den Schichten.

    DTOs sind einfache Datenstrukturen ohne Geschäftslogik.
    Sie entkoppeln die Domain von der Außenwelt.
    """

    id: UUID
    email: str
    name: str
    is_active: bool
    created_at: datetime
    updated_at: datetime | None

    @classmethod
    def from_entity(cls, user: User) -> UserDTO:
        """Erzeugt ein DTO aus einer Entität."""
        return cls(
            id=user.id,
            email=str(user.email),
            name=user.name,
            is_active=user.is_active,
            created_at=user.created_at,
            updated_at=user.updated_at
        )

    def to_dict(self) -> dict:
        """Wandelt für die Serialisierung in ein Dictionary um."""
        return {
            'id': str(self.id),
            'email': self.email,
            'name': self.name,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
```

## Infrastructure Layer - Adapters

### Repository-Implementierung

```python
# src/myproject/infrastructure/database/repositories/user_repository_impl.py
from uuid import UUID

from sqlalchemy.orm import Session

from myproject.domain.entities.user import User
from myproject.domain.repositories.user_repository import UserRepository
from myproject.domain.value_objects.email import Email
from myproject.infrastructure.database.models.user_model import UserModel
from myproject.infrastructure.database.exceptions import RepositoryError


class UserRepositoryImpl:
    """
    Implementierung des UserRepository mit SQLAlchemy.

    Passt die Domain-Schnittstelle an das ORM-Modell an.
    """

    def __init__(self, session: Session) -> None:
        self._session = session

    def save(self, user: User) -> User:
        """Speichert einen Benutzer."""
        try:
            # Entität -> ORM-Modell umwandeln
            user_model = self._to_model(user)

            # Merge (Insert oder Update)
            self._session.merge(user_model)
            self._session.commit()

            # Refresh, um die DB-Werte zu erhalten (automatisch erzeugte ID usw.)
            self._session.refresh(user_model)

            # Modell -> Entität umwandeln
            return self._to_entity(user_model)

        except Exception as e:
            self._session.rollback()
            raise RepositoryError(f"Failed to save user: {e}") from e

    def find_by_id(self, user_id: UUID) -> User | None:
        """Sucht einen Benutzer anhand der ID."""
        user_model = self._session.query(UserModel).filter(
            UserModel.id == user_id
        ).first()

        return self._to_entity(user_model) if user_model else None

    def find_by_email(self, email: Email) -> User | None:
        """Sucht einen Benutzer anhand der E-Mail."""
        user_model = self._session.query(UserModel).filter(
            UserModel.email == str(email)
        ).first()

        return self._to_entity(user_model) if user_model else None

    def exists_with_email(self, email: Email) -> bool:
        """Prüft, ob eine E-Mail existiert."""
        count = self._session.query(UserModel).filter(
            UserModel.email == str(email)
        ).count()

        return count > 0

    def delete(self, user_id: UUID) -> None:
        """Löscht einen Benutzer."""
        try:
            user_model = self._session.query(UserModel).filter(
                UserModel.id == user_id
            ).first()

            if not user_model:
                raise UserNotFoundError(f"User {user_id} not found")

            self._session.delete(user_model)
            self._session.commit()

        except Exception as e:
            self._session.rollback()
            raise RepositoryError(f"Failed to delete user: {e}") from e

    def _to_entity(self, model: UserModel) -> User:
        """Wandelt ORM-Modell -> Domain-Entität um."""
        return User(
            id=model.id,
            email=Email(model.email),
            name=model.name,
            is_active=model.is_active,
            created_at=model.created_at,
            updated_at=model.updated_at
        )

    def _to_model(self, entity: User) -> UserModel:
        """Wandelt Domain-Entität -> ORM-Modell um."""
        return UserModel(
            id=entity.id,
            email=str(entity.email),
            name=entity.name,
            is_active=entity.is_active,
            created_at=entity.created_at,
            updated_at=entity.updated_at
        )
```

### Datenbankmodelle (ORM)

```python
# src/myproject/infrastructure/database/models/user_model.py
from datetime import datetime, timezone
from uuid import uuid4

from sqlalchemy import Boolean, Column, DateTime, String
from sqlalchemy.dialects.postgresql import UUID

from myproject.infrastructure.database.base import Base


class UserModel(Base):
    """
    ORM-Modell für User.

    Von der Domain-Entität getrennt, um:
    - Die Domain frei vom ORM zu halten
    - DB-Schemas zu erlauben, die von der Entität abweichen
    - Wechsel der DB zu erleichtern
    """

    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid4)
    email = Column(String(255), unique=True, nullable=False, index=True)
    name = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime(timezone=True), onupdate=lambda: datetime.now(timezone.utc))

    def __repr__(self) -> str:
        return f"<UserModel(id={self.id}, email={self.email})>"
```

### FastAPI-Routen

```python
# src/myproject/infrastructure/api/routes/users.py
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status

from myproject.application.use_cases.user.create_user import (
    CreateUserUseCase,
    CreateUserCommand
)
from myproject.application.dtos.user_dto import UserDTO
from myproject.application.exceptions import (
    UserAlreadyExistsError,
    ValidationError
)
from myproject.infrastructure.api.dependencies import get_create_user_use_case
from myproject.infrastructure.api.schemas.user_schema import (
    UserCreateSchema,
    UserResponseSchema
)


router = APIRouter(prefix="/users", tags=["users"])


@router.post(
    "/",
    response_model=UserResponseSchema,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new user",
    description="Creates a new user with the provided email and name"
)
async def create_user(
    user_data: UserCreateSchema,
    use_case: Annotated[CreateUserUseCase, Depends(get_create_user_use_case)]
) -> UserResponseSchema:
    """
    Create a new user.

    Args:
        user_data: User creation data
        use_case: Injected use case

    Returns:
        The created user

    Raises:
        409: User already exists
        400: Invalid data
    """
    try:
        command = CreateUserCommand(
            email=user_data.email,
            name=user_data.name,
            send_welcome_email=user_data.send_welcome_email
        )

        user_dto = use_case.execute(command)

        return UserResponseSchema.from_dto(user_dto)

    except UserAlreadyExistsError as e:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(e)
        )
    except ValidationError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


@router.get(
    "/{user_id}",
    response_model=UserResponseSchema,
    summary="Get user by ID"
)
async def get_user(
    user_id: UUID,
    # Inject GetUserUseCase
) -> UserResponseSchema:
    """Get a user by ID."""
    # Implementation...
    pass
```

### API-Schemas (Pydantic)

```python
# src/myproject/infrastructure/api/schemas/user_schema.py
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, EmailStr, Field, ConfigDict

from myproject.application.dtos.user_dto import UserDTO


class UserCreateSchema(BaseModel):
    """Schema zum Anlegen eines Benutzers über die API."""

    email: EmailStr = Field(..., description="User email address")
    name: str = Field(..., min_length=2, max_length=255, description="User name")
    send_welcome_email: bool = Field(default=True, description="Send welcome email")

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "email": "john.doe@example.com",
                "name": "John Doe",
                "send_welcome_email": True
            }
        }
    )


class UserResponseSchema(BaseModel):
    """Antwortschema der Benutzer-API."""

    id: UUID
    email: str
    name: str
    is_active: bool
    created_at: datetime
    updated_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)

    @classmethod
    def from_dto(cls, dto: UserDTO) -> UserResponseSchema:
        """Erzeugt ein Schema aus einem DTO."""
        return cls(
            id=dto.id,
            email=dto.email,
            name=dto.name,
            is_active=dto.is_active,
            created_at=dto.created_at,
            updated_at=dto.updated_at
        )
```

### Dependency Injection

```python
# src/myproject/infrastructure/di/container.py
from functools import lru_cache

from sqlalchemy.orm import Session

from myproject.application.use_cases.user.create_user import CreateUserUseCase
from myproject.domain.repositories.user_repository import UserRepository
from myproject.infrastructure.database.repositories.user_repository_impl import (
    UserRepositoryImpl
)
from myproject.infrastructure.database.session import get_db_session
from myproject.infrastructure.external.sendgrid_email import SendGridEmailService


# FastAPI-Abhängigkeiten
def get_user_repository(
    session: Session = Depends(get_db_session)
) -> UserRepository:
    """Factory für das UserRepository."""
    return UserRepositoryImpl(session)


def get_email_service() -> EmailService:
    """Factory für den EmailService."""
    return SendGridEmailService()


def get_create_user_use_case(
    user_repository: UserRepository = Depends(get_user_repository),
    email_service: EmailService = Depends(get_email_service)
) -> CreateUserUseCase:
    """Factory für den CreateUserUseCase."""
    return CreateUserUseCase(
        user_repository=user_repository,
        email_service=email_service
    )


# Alternative: containerbasierte DI (dependency-injector, punq usw.)
from dependency_injector import containers, providers


class Container(containers.DeclarativeContainer):
    """DI-Container."""

    config = providers.Configuration()

    # Datenbank
    db_session = providers.Factory(get_db_session)

    # Repositories
    user_repository = providers.Factory(
        UserRepositoryImpl,
        session=db_session
    )

    # Externe Dienste
    email_service = providers.Singleton(
        SendGridEmailService,
        api_key=config.sendgrid.api_key
    )

    # Use Cases
    create_user_use_case = providers.Factory(
        CreateUserUseCase,
        user_repository=user_repository,
        email_service=email_service
    )
```

## Architekturprinzipien

### 1. Dependency Rule (Abhängigkeitsregel)

```
┌─────────────────────────────────────────────────┐
│          Infrastructure Layer                    │
│              (Frameworks, DB, API)              │
│                     ↓                           │
│          Application Layer                       │
│            (Use Cases, DTOs)                    │
│                     ↓                           │
│          Domain Layer                            │
│      (Entities, Services, Events)              │
└─────────────────────────────────────────────────┘

REGEL: Abhängigkeiten zeigen IMMER nach innen
- Infrastructure hängt von Application und Domain ab
- Application hängt von Domain ab
- Domain hängt von NICHTS ab
```

### 2. Umkehr der Abhängigkeiten (SOLID - D)

```python
# ❌ SCHLECHT: Die Domain hängt von der Infrastruktur ab
from myproject.infrastructure.database.session import Session

class UserService:
    def create_user(self, session: Session):  # Konkrete Abhängigkeit
        pass


# ✅ GUT: Die Domain definiert die Schnittstelle, die Infrastruktur implementiert sie
from typing import Protocol

class DatabaseSession(Protocol):  # Schnittstelle in der Domain
    def commit(self) -> None: ...
    def rollback(self) -> None: ...

class UserService:
    def create_user(self, session: DatabaseSession):  # Abstrakte Abhängigkeit
        pass
```

### 3. Screaming Architecture

```
# ✅ Die Architektur ruft „Das ist eine E-Commerce-Anwendung!“
src/myproject/
├── domain/
│   ├── entities/
│   │   ├── order.py          # Ruft „Bestellungen!“
│   │   ├── product.py        # Ruft „Produkte!“
│   │   └── customer.py       # Ruft „Kunden!“
│   └── services/
│       └── pricing_service.py

# ❌ Die Architektur ruft „Das ist Django/Flask!“
src/
├── models.py
├── views.py
├── serializers.py
└── urls.py
```

## Ergänzende Muster

### Event-Driven Architecture

```python
# Domain Events
from dataclasses import dataclass, field
from datetime import datetime, timezone
from uuid import UUID


@dataclass
class DomainEvent:
    """Base class for domain events."""
    occurred_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))


@dataclass
class OrderCreatedEvent(DomainEvent):
    """Event, das beim Anlegen einer Bestellung ausgelöst wird."""
    order_id: UUID
    customer_id: UUID
    total_amount: Decimal


# Event handler
class SendOrderConfirmationHandler:
    """Handler für OrderCreatedEvent."""

    def handle(self, event: OrderCreatedEvent) -> None:
        """Sendet eine Bestätigungs-E-Mail."""
        # Logic...
        pass


# Event dispatcher
class EventDispatcher:
    """Verteilt die Events an die Handler."""

    def __init__(self):
        self._handlers: dict[type, list] = {}

    def register(self, event_type: type, handler) -> None:
        """Registriert einen Handler."""
        if event_type not in self._handlers:
            self._handlers[event_type] = []
        self._handlers[event_type].append(handler)

    def dispatch(self, event: DomainEvent) -> None:
        """Verteilt ein Event."""
        event_type = type(event)
        if event_type in self._handlers:
            for handler in self._handlers[event_type]:
                handler.handle(event)
```

### CQRS (Command Query Responsibility Segregation)

```python
# Command (Schreiben)
class CreateOrderCommand:
    """Command zum Anlegen einer Bestellung."""
    customer_id: UUID
    items: list[OrderItemData]


# Query (Lesen)
class OrderQuery:
    """Query zum Lesen von Bestellungen."""

    def get_order_by_id(self, order_id: UUID) -> OrderDTO:
        """Optimiertes Lesen."""
        # Kann eine schreibgeschützte DB, einen Cache usw. nutzen
        pass

    def get_customer_orders(self, customer_id: UUID) -> list[OrderSummaryDTO]:
        """Denormalisiertes Lesen für bessere Performance."""
        pass
```

## Zu vermeidende Anti-Patterns

### 1. Anemic Domain Model

```python
# ❌ SCHLECHT: Anämische Entität (nur Getter/Setter)
class User:
    def __init__(self):
        self.email = ""
        self.is_active = False

    def get_email(self): return self.email
    def set_email(self, email): self.email = email
    def get_is_active(self): return self.is_active
    def set_is_active(self, active): self.is_active = active

# Geschäftslogik in den Services
class UserService:
    def activate_user(self, user):
        user.set_is_active(True)  # Der Service erledigt alles


# ✅ GUT: Reiche Entität mit Verhalten
class User:
    def __init__(self, email: Email):
        self.email = email
        self.is_active = False

    def activate(self) -> None:
        """Geschäftslogik in der Entität."""
        if self.is_active:
            raise AlreadyActiveError()
        self.is_active = True
```

### 2. God Service

```python
# ❌ SCHLECHT: Allmächtiger Service
class UserService:
    def create_user(self): pass
    def update_user(self): pass
    def delete_user(self): pass
    def send_email(self): pass
    def validate_password(self): pass
    def calculate_age(self): pass
    # ... 50 weitere Methoden


# ✅ GUT: Spezifische Use Cases
class CreateUserUseCase:
    def execute(self, command): pass

class UpdateUserUseCase:
    def execute(self, command): pass
```

### 3. Leaky Abstractions

```python
# ❌ SCHLECHT: ORM in der Domain
from sqlalchemy.orm import Session

def create_user(session: Session):  # Undichte Abstraktion
    pass


# ✅ GUT: Generische Schnittstelle
from typing import Protocol

class UnitOfWork(Protocol):
    def commit(self): pass
    def rollback(self): pass

def create_user(uow: UnitOfWork):  # Saubere Abstraktion
    pass
```

## Fazit

Die Clean-/Hexagonal-Architektur bietet:

✅ **Testbarkeit** - Domain ohne Infrastruktur testbar
✅ **Wartbarkeit** - Klare Trennung der Verantwortlichkeiten
✅ **Flexibilität** - Einfacher Wechsel von DB, Framework usw.
✅ **Klarheit** - Die fachliche Absicht ist explizit
✅ **Unabhängigkeit** - Geschäftslogik vor technischen Details geschützt

**Goldene Regeln:**
1. Die Domain hängt von NICHTS ab
2. Abhängigkeiten zeigen nach innen
3. Schnittstellen (Protocols) zur Umkehr der Abhängigkeiten verwenden
4. Modelle trennen: Entity (domain) ≠ Model (ORM) ≠ Schema (API)
5. Ein Use Case = eine fachliche Aktion
