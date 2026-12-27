# Python Architecture - Clean Architecture & Hexagonal

## Fundamental Principles

### Clean Architecture (Uncle Bob)

Clean architecture relies on several key principles:

1. **Independence from frameworks** - Business logic does not depend on frameworks
2. **Testability** - Business logic can be tested without UI, DB or web server
3. **Independence from the UI** - The UI can change without modifying business logic
4. **Independence from the DB** - Postgres, MongoDB, etc. are interchangeable
5. **Independence from external services** - Business logic knows nothing about the outside world

### Hexagonal Architecture (Ports & Adapters)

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

## Complete Project Structure

### Recommended Structure

```
myproject/
├── src/
│   └── myproject/
│       ├── __init__.py
│       │
│       ├── domain/                      # DOMAIN LAYER - Pure business logic
│       │   ├── __init__.py
│       │   ├── entities/                # Business entities
│       │   │   ├── __init__.py
│       │   │   ├── user.py
│       │   │   ├── order.py
│       │   │   └── product.py
│       │   ├── value_objects/           # Immutable Value Objects
│       │   │   ├── __init__.py
│       │   │   ├── email.py
│       │   │   ├── money.py
│       │   │   └── address.py
│       │   ├── events/                  # Domain Events
│       │   │   ├── __init__.py
│       │   │   ├── order_created.py
│       │   │   └── user_registered.py
│       │   ├── repositories/            # Interfaces (Ports)
│       │   │   ├── __init__.py
│       │   │   ├── user_repository.py
│       │   │   └── order_repository.py
│       │   ├── services/                # Business services
│       │   │   ├── __init__.py
│       │   │   ├── order_service.py
│       │   │   └── pricing_service.py
│       │   └── exceptions/              # Business exceptions
│       │       ├── __init__.py
│       │       └── domain_exceptions.py
│       │
│       ├── application/                 # APPLICATION LAYER - Use cases
│       │   ├── __init__.py
│       │   ├── use_cases/               # Use cases (interactors)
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
│       │   ├── interfaces/              # Ports for infrastructure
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
│       │   │   ├── main.py              # API entry point
│       │   │   ├── dependencies.py      # Dependency injection
│       │   │   ├── middleware.py
│       │   │   ├── routes/              # Routes/Endpoints
│       │   │   │   ├── __init__.py
│       │   │   │   ├── users.py
│       │   │   │   └── orders.py
│       │   │   └── schemas/             # Pydantic schemas (API)
│       │   │       ├── __init__.py
│       │   │       ├── user_schema.py
│       │   │       └── order_schema.py
│       │   ├── database/                # Database
│       │   │   ├── __init__.py
│       │   │   ├── connection.py
│       │   │   ├── session.py
│       │   │   ├── models/              # ORM models (SQLAlchemy)
│       │   │   │   ├── __init__.py
│       │   │   │   ├── user_model.py
│       │   │   │   └── order_model.py
│       │   │   ├── repositories/        # Repository implementations
│       │   │   │   ├── __init__.py
│       │   │   │   ├── user_repository_impl.py
│       │   │   │   └── order_repository_impl.py
│       │   │   └── migrations/          # Alembic migrations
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
│       │   ├── external/                # External services
│       │   │   ├── __init__.py
│       │   │   ├── stripe_payment.py
│       │   │   └── sendgrid_email.py
│       │   └── di/                      # Dependency Injection
│       │       ├── __init__.py
│       │       └── container.py
│       │
│       └── shared/                      # Shared code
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
│   ├── conftest.py                      # Global pytest fixtures
│   ├── unit/                            # Unit tests
│   │   ├── domain/
│   │   ├── application/
│   │   └── infrastructure/
│   ├── integration/                     # Integration tests
│   │   ├── api/
│   │   ├── database/
│   │   └── external/
│   └── e2e/                             # End-to-end tests
│       └── test_order_flow.py
│
├── docs/                                # Documentation
│   ├── api/
│   ├── architecture/
│   └── adr/                             # Architecture Decision Records
│
├── scripts/                             # Utility scripts
│   ├── init_db.py
│   └── seed_data.py
│
├── docker/                              # Docker configuration
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── docker-compose.dev.yml
│
├── .github/                             # CI/CD
│   └── workflows/
│       └── ci.yml
│
├── pyproject.toml                       # Poetry/uv configuration
├── poetry.lock / uv.lock
├── Makefile                             # Docker commands
├── .env.example                         # Environment variables
├── .gitignore
├── .pre-commit-config.yaml
├── pytest.ini
├── mypy.ini
├── ruff.toml
└── README.md
```

## Domain Layer - The Business Core

### Entities

Entities are objects with a unique identity.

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
    User entity representing a system user.

    An entity has a unique identity (id) that persists over time,
    even if its attributes change.
    """

    id: UUID = field(default_factory=uuid4)
    email: Email = field(default=None)
    name: str = field(default="")
    is_active: bool = field(default=True)
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime | None = field(default=None)

    # Domain events (Event Sourcing pattern)
    _events: list = field(default_factory=list, init=False, repr=False)

    def __post_init__(self) -> None:
        """Validation after initialization."""
        if not self.email:
            raise ValueError("Email is required")
        if not self.name or len(self.name) < 2:
            raise ValueError("Name must be at least 2 characters")

    def activate(self) -> None:
        """Activates the user."""
        if self.is_active:
            raise ValueError("User is already active")

        self.is_active = True
        self.updated_at = datetime.now(timezone.utc)

    def deactivate(self) -> None:
        """Deactivates the user."""
        if not self.is_active:
            raise ValueError("User is already inactive")

        self.is_active = False
        self.updated_at = datetime.now(timezone.utc)

    def change_email(self, new_email: Email) -> None:
        """Changes the user's email."""
        if self.email == new_email:
            return

        old_email = self.email
        self.email = new_email
        self.updated_at = datetime.now(timezone.utc)

        # Emit a domain event
        self._add_event(UserEmailChanged(
            user_id=self.id,
            old_email=old_email,
            new_email=new_email,
            changed_at=self.updated_at
        ))

    def _add_event(self, event) -> None:
        """Adds a domain event."""
        self._events.append(event)

    def clear_events(self) -> list:
        """Retrieves and clears the events."""
        events = self._events.copy()
        self._events.clear()
        return events

    def __eq__(self, other: object) -> bool:
        """Equality based on identity, not on attributes."""
        if not isinstance(other, User):
            return NotImplemented
        return self.id == other.id

    def __hash__(self) -> int:
        """Hash based on identity."""
        return hash(self.id)
```

### Value Objects

Value objects are immutable and defined by their attributes.

```python
# src/myproject/domain/value_objects/email.py
from dataclasses import dataclass
from email_validator import validate_email, EmailNotValidError


@dataclass(frozen=True)  # Immutable
class Email:
    """
    Value Object representing an email address.

    A Value Object:
    - Is immutable (frozen=True)
    - Has no identity of its own
    - Compares by value
    - Contains its own validation
    """

    value: str

    def __post_init__(self) -> None:
        """Validation at initialization."""
        try:
            # Normalization and validation
            email_info = validate_email(self.value, check_deliverability=False)
            # Use object.__setattr__ because frozen=True
            object.__setattr__(self, 'value', email_info.normalized)
        except EmailNotValidError as e:
            raise ValueError(f"Invalid email address: {e}")

    def __str__(self) -> str:
        return self.value

    @property
    def domain(self) -> str:
        """Extracts the email domain."""
        return self.value.split('@')[1]

    @property
    def local_part(self) -> str:
        """Extracts the local part of the email."""
        return self.value.split('@')[0]


# src/myproject/domain/value_objects/money.py
from dataclasses import dataclass
from decimal import Decimal, ROUND_HALF_UP
from typing import Union


@dataclass(frozen=True)
class Money:
    """
    Value Object representing a monetary value.

    Correctly handles monetary operations with Decimal
    to avoid float errors.
    """

    amount: Decimal
    currency: str = "EUR"

    def __post_init__(self) -> None:
        """Validation."""
        # Convert to Decimal if needed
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
        """Adds two Money values."""
        self._check_same_currency(other)
        return Money(
            amount=self.amount + other.amount,
            currency=self.currency
        )

    def __sub__(self, other: Money) -> Money:
        """Subtracts two Money values."""
        self._check_same_currency(other)
        return Money(
            amount=self.amount - other.amount,
            currency=self.currency
        )

    def __mul__(self, factor: Union[int, float, Decimal]) -> Money:
        """Multiplies by a factor."""
        return Money(
            amount=self.amount * Decimal(str(factor)),
            currency=self.currency
        )

    def __truediv__(self, divisor: Union[int, float, Decimal]) -> Money:
        """Divides by a divisor."""
        if divisor == 0:
            raise ValueError("Cannot divide by zero")
        return Money(
            amount=self.amount / Decimal(str(divisor)),
            currency=self.currency
        )

    def _check_same_currency(self, other: Money) -> None:
        """Checks that the currencies are identical."""
        if self.currency != other.currency:
            raise ValueError(
                f"Cannot operate on different currencies: "
                f"{self.currency} vs {other.currency}"
            )

    def __str__(self) -> str:
        return f"{self.amount:.2f} {self.currency}"
```

### Domain Services

Services holding business logic that does not belong to an entity.

```python
# src/myproject/domain/services/pricing_service.py
from decimal import Decimal
from typing import Protocol

from myproject.domain.entities.order import Order
from myproject.domain.value_objects.money import Money


class DiscountRule(Protocol):
    """Interface for discount rules."""

    def applies_to(self, order: Order) -> bool:
        """Checks whether the rule applies to the order."""
        ...

    def calculate_discount(self, order: Order) -> Money:
        """Computes the discount amount."""
        ...


class PricingService:
    """
    Business service for price calculation.

    Holds the pricing logic that does not depend on a single entity
    but coordinates several business concepts.
    """

    def __init__(self, discount_rules: list[DiscountRule]) -> None:
        self._discount_rules = discount_rules

    def calculate_total(self, order: Order) -> Money:
        """
        Computes the total of an order with discounts.

        Args:
            order: The order to price

        Returns:
            The total amount after discounts
        """
        subtotal = self._calculate_subtotal(order)
        discount = self._calculate_discount(order)
        tax = self._calculate_tax(subtotal - discount, order.tax_rate)

        total = subtotal - discount + tax

        return total

    def _calculate_subtotal(self, order: Order) -> Money:
        """Computes the subtotal (sum of the items)."""
        subtotal = Money(amount=Decimal("0"), currency="EUR")

        for item in order.items:
            item_total = item.unit_price * item.quantity
            subtotal = subtotal + item_total

        return subtotal

    def _calculate_discount(self, order: Order) -> Money:
        """Applies the discount rules."""
        total_discount = Money(amount=Decimal("0"), currency="EUR")

        for rule in self._discount_rules:
            if rule.applies_to(order):
                discount = rule.calculate_discount(order)
                total_discount = total_discount + discount

        return total_discount

    def _calculate_tax(self, amount: Money, tax_rate: Decimal) -> Money:
        """Computes the tax."""
        return amount * tax_rate
```

### Repository Interfaces (Ports)

Interfaces defining how to access entities, without implementation.

```python
# src/myproject/domain/repositories/user_repository.py
from abc import ABC, abstractmethod
from typing import Protocol
from uuid import UUID

from myproject.domain.entities.user import User
from myproject.domain.value_objects.email import Email


class UserRepository(Protocol):
    """
    Port (interface) for the User repository.

    The domain defines the contract, the infrastructure provides the implementation.
    Uses Protocol (PEP 544) for structural subtyping.
    """

    def save(self, user: User) -> User:
        """
        Saves a user.

        Args:
            user: The user to save

        Returns:
            The saved user

        Raises:
            RepositoryError: If saving fails
        """
        ...

    def find_by_id(self, user_id: UUID) -> User | None:
        """
        Finds a user by ID.

        Args:
            user_id: The user ID

        Returns:
            The user found, or None
        """
        ...

    def find_by_email(self, email: Email) -> User | None:
        """
        Finds a user by email.

        Args:
            email: The user's email

        Returns:
            The user found, or None
        """
        ...

    def exists_with_email(self, email: Email) -> bool:
        """
        Checks whether a user exists with this email.

        Args:
            email: The email to check

        Returns:
            True if a user exists
        """
        ...

    def delete(self, user_id: UUID) -> None:
        """
        Deletes a user.

        Args:
            user_id: The ID of the user to delete

        Raises:
            RepositoryError: If deletion fails
            UserNotFoundError: If the user does not exist
        """
        ...


# Alternative with ABC (Abstract Base Class)
class UserRepositoryABC(ABC):
    """Version with ABC instead of Protocol."""

    @abstractmethod
    def save(self, user: User) -> User:
        """Saves a user."""
        pass

    @abstractmethod
    def find_by_id(self, user_id: UUID) -> User | None:
        """Finds a user by ID."""
        pass
```

## Application Layer - Use Cases

### Use Case Pattern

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
    """Command to create a user."""
    email: str
    name: str
    send_welcome_email: bool = True


class CreateUserUseCase:
    """
    Use case to create a user.

    Coordinates the operations needed to create a user:
    - Validation
    - Uniqueness check
    - Entity creation
    - Persistence
    - Sending the welcome email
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
        Executes the use case.

        Args:
            command: The creation data

        Returns:
            The DTO of the created user

        Raises:
            UserAlreadyExistsError: If the email already exists
            ValidationError: If the data is invalid
        """
        # 1. Create the value objects (automatic validation)
        try:
            email = Email(command.email)
        except ValueError as e:
            raise ValidationError(f"Invalid email: {e}")

        # 2. Check that the email does not exist
        if self._user_repository.exists_with_email(email):
            raise UserAlreadyExistsError(f"User with email {email} already exists")

        # 3. Create the entity (business validation)
        user = User(
            email=email,
            name=command.name
        )

        # 4. Save
        user = self._user_repository.save(user)

        # 5. Send the welcome email (secondary operation)
        if command.send_welcome_email:
            try:
                self._email_service.send_welcome_email(user.email, user.name)
            except Exception as e:
                # Log it but do not fail the use case
                # (pattern: eventual consistency)
                logger.warning(f"Failed to send welcome email: {e}")

        # 6. Return the DTO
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
    DTO to transfer user data between layers.

    DTOs are simple data structures with no business logic.
    They decouple the domain from the outside.
    """

    id: UUID
    email: str
    name: str
    is_active: bool
    created_at: datetime
    updated_at: datetime | None

    @classmethod
    def from_entity(cls, user: User) -> UserDTO:
        """Creates a DTO from an entity."""
        return cls(
            id=user.id,
            email=str(user.email),
            name=user.name,
            is_active=user.is_active,
            created_at=user.created_at,
            updated_at=user.updated_at
        )

    def to_dict(self) -> dict:
        """Converts to a dictionary for serialization."""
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

### Repository Implementation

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
    UserRepository implementation with SQLAlchemy.

    Adapts the domain interface to the ORM model.
    """

    def __init__(self, session: Session) -> None:
        self._session = session

    def save(self, user: User) -> User:
        """Saves a user."""
        try:
            # Convert entity -> ORM model
            user_model = self._to_model(user)

            # Merge (insert or update)
            self._session.merge(user_model)
            self._session.commit()

            # Refresh to get the DB values (auto-generated id, etc.)
            self._session.refresh(user_model)

            # Convert model -> entity
            return self._to_entity(user_model)

        except Exception as e:
            self._session.rollback()
            raise RepositoryError(f"Failed to save user: {e}") from e

    def find_by_id(self, user_id: UUID) -> User | None:
        """Finds a user by ID."""
        user_model = self._session.query(UserModel).filter(
            UserModel.id == user_id
        ).first()

        return self._to_entity(user_model) if user_model else None

    def find_by_email(self, email: Email) -> User | None:
        """Finds a user by email."""
        user_model = self._session.query(UserModel).filter(
            UserModel.email == str(email)
        ).first()

        return self._to_entity(user_model) if user_model else None

    def exists_with_email(self, email: Email) -> bool:
        """Checks whether an email exists."""
        count = self._session.query(UserModel).filter(
            UserModel.email == str(email)
        ).count()

        return count > 0

    def delete(self, user_id: UUID) -> None:
        """Deletes a user."""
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
        """Converts ORM model -> domain entity."""
        return User(
            id=model.id,
            email=Email(model.email),
            name=model.name,
            is_active=model.is_active,
            created_at=model.created_at,
            updated_at=model.updated_at
        )

    def _to_model(self, entity: User) -> UserModel:
        """Converts domain entity -> ORM model."""
        return UserModel(
            id=entity.id,
            email=str(entity.email),
            name=entity.name,
            is_active=entity.is_active,
            created_at=entity.created_at,
            updated_at=entity.updated_at
        )
```

### Database Models (ORM)

```python
# src/myproject/infrastructure/database/models/user_model.py
from datetime import datetime, timezone
from uuid import uuid4

from sqlalchemy import Boolean, Column, DateTime, String
from sqlalchemy.dialects.postgresql import UUID

from myproject.infrastructure.database.base import Base


class UserModel(Base):
    """
    ORM model for User.

    Kept separate from the domain entity to:
    - Keep the ORM from polluting the domain
    - Allow DB schemas that differ from the entity
    - Make DB changes easier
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

### FastAPI Routes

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

### API Schemas (Pydantic)

```python
# src/myproject/infrastructure/api/schemas/user_schema.py
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, EmailStr, Field, ConfigDict

from myproject.application.dtos.user_dto import UserDTO


class UserCreateSchema(BaseModel):
    """Schema for creating a user through the API."""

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
    """User API response schema."""

    id: UUID
    email: str
    name: str
    is_active: bool
    created_at: datetime
    updated_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)

    @classmethod
    def from_dto(cls, dto: UserDTO) -> UserResponseSchema:
        """Creates a schema from a DTO."""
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


# FastAPI dependencies
def get_user_repository(
    session: Session = Depends(get_db_session)
) -> UserRepository:
    """Factory for UserRepository."""
    return UserRepositoryImpl(session)


def get_email_service() -> EmailService:
    """Factory for EmailService."""
    return SendGridEmailService()


def get_create_user_use_case(
    user_repository: UserRepository = Depends(get_user_repository),
    email_service: EmailService = Depends(get_email_service)
) -> CreateUserUseCase:
    """Factory for CreateUserUseCase."""
    return CreateUserUseCase(
        user_repository=user_repository,
        email_service=email_service
    )


# Alternative: Container-based DI (dependency-injector, punq, etc.)
from dependency_injector import containers, providers


class Container(containers.DeclarativeContainer):
    """DI Container."""

    config = providers.Configuration()

    # Database
    db_session = providers.Factory(get_db_session)

    # Repositories
    user_repository = providers.Factory(
        UserRepositoryImpl,
        session=db_session
    )

    # External services
    email_service = providers.Singleton(
        SendGridEmailService,
        api_key=config.sendgrid.api_key
    )

    # Use cases
    create_user_use_case = providers.Factory(
        CreateUserUseCase,
        user_repository=user_repository,
        email_service=email_service
    )
```

## Architecture Principles

### 1. Dependency Rule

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

RULE: Dependencies ALWAYS point inwards
- Infrastructure depends on Application and Domain
- Application depends on Domain
- Domain depends on NOTHING
```

### 2. Dependency Inversion (SOLID - D)

```python
# ❌ BAD: Domain depends on infrastructure
from myproject.infrastructure.database.session import Session

class UserService:
    def create_user(self, session: Session):  # Concrete dependency
        pass


# ✅ GOOD: Domain defines the interface, infrastructure implements it
from typing import Protocol

class DatabaseSession(Protocol):  # Interface in the domain
    def commit(self) -> None: ...
    def rollback(self) -> None: ...

class UserService:
    def create_user(self, session: DatabaseSession):  # Abstract dependency
        pass
```

### 3. Screaming Architecture

```
# ✅ The architecture screams "This is an e-commerce application!"
src/myproject/
├── domain/
│   ├── entities/
│   │   ├── order.py          # Screams "Orders!"
│   │   ├── product.py        # Screams "Products!"
│   │   └── customer.py       # Screams "Customers!"
│   └── services/
│       └── pricing_service.py

# ❌ The architecture screams "This is Django/Flask!"
src/
├── models.py
├── views.py
├── serializers.py
└── urls.py
```

## Complementary Patterns

### Event-Driven Architecture

```python
# Domain events
from dataclasses import dataclass, field
from datetime import datetime, timezone
from uuid import UUID


@dataclass
class DomainEvent:
    """Base class for domain events."""
    occurred_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))


@dataclass
class OrderCreatedEvent(DomainEvent):
    """Event emitted when an order is created."""
    order_id: UUID
    customer_id: UUID
    total_amount: Decimal


# Event handler
class SendOrderConfirmationHandler:
    """Handler for OrderCreatedEvent."""

    def handle(self, event: OrderCreatedEvent) -> None:
        """Sends a confirmation email."""
        # Logic...
        pass


# Event dispatcher
class EventDispatcher:
    """Dispatches events to the handlers."""

    def __init__(self):
        self._handlers: dict[type, list] = {}

    def register(self, event_type: type, handler) -> None:
        """Registers a handler."""
        if event_type not in self._handlers:
            self._handlers[event_type] = []
        self._handlers[event_type].append(handler)

    def dispatch(self, event: DomainEvent) -> None:
        """Dispatches an event."""
        event_type = type(event)
        if event_type in self._handlers:
            for handler in self._handlers[event_type]:
                handler.handle(event)
```

### CQRS (Command Query Responsibility Segregation)

```python
# Command (write)
class CreateOrderCommand:
    """Command to create an order."""
    customer_id: UUID
    items: list[OrderItemData]


# Query (read)
class OrderQuery:
    """Query to read orders."""

    def get_order_by_id(self, order_id: UUID) -> OrderDTO:
        """Optimized read."""
        # Can use a read-only DB, cache, etc.
        pass

    def get_customer_orders(self, customer_id: UUID) -> list[OrderSummaryDTO]:
        """Denormalized read for performance."""
        pass
```

## Anti-Patterns to Avoid

### 1. Anemic Domain Model

```python
# ❌ BAD: Anemic entity (only getters/setters)
class User:
    def __init__(self):
        self.email = ""
        self.is_active = False

    def get_email(self): return self.email
    def set_email(self, email): self.email = email
    def get_is_active(self): return self.is_active
    def set_is_active(self, active): self.is_active = active

# Business logic in the services
class UserService:
    def activate_user(self, user):
        user.set_is_active(True)  # The service does everything


# ✅ GOOD: Rich entity with behavior
class User:
    def __init__(self, email: Email):
        self.email = email
        self.is_active = False

    def activate(self) -> None:
        """Business logic in the entity."""
        if self.is_active:
            raise AlreadyActiveError()
        self.is_active = True
```

### 2. God Service

```python
# ❌ BAD: All-powerful service
class UserService:
    def create_user(self): pass
    def update_user(self): pass
    def delete_user(self): pass
    def send_email(self): pass
    def validate_password(self): pass
    def calculate_age(self): pass
    # ... 50 other methods


# ✅ GOOD: Specific use cases
class CreateUserUseCase:
    def execute(self, command): pass

class UpdateUserUseCase:
    def execute(self, command): pass
```

### 3. Leaky Abstractions

```python
# ❌ BAD: ORM in the domain
from sqlalchemy.orm import Session

def create_user(session: Session):  # Leaking abstraction
    pass


# ✅ GOOD: Generic interface
from typing import Protocol

class UnitOfWork(Protocol):
    def commit(self): pass
    def rollback(self): pass

def create_user(uow: UnitOfWork):  # Clean abstraction
    pass
```

## Conclusion

Clean/Hexagonal architecture offers:

✅ **Testability** - Domain testable without infrastructure
✅ **Maintainability** - Clear separation of responsibilities
✅ **Flexibility** - Easy change of DB, framework, etc.
✅ **Clarity** - Business intent is explicit
✅ **Independence** - Business logic protected from technical details

**Golden rules:**
1. The domain depends on NOTHING
2. Dependencies point inwards
3. Use interfaces (Protocols) for dependency inversion
4. Separate the models: Entity (domain) ≠ Model (ORM) ≠ Schema (API)
5. One use case = one business action
