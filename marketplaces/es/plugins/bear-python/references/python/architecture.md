# Arquitectura Python - Clean Architecture y Hexagonal

## Principios fundamentales

### Clean Architecture (Uncle Bob)

La arquitectura limpia se basa en varios principios clave:

1. **Independencia de los frameworks** - La lógica de negocio no depende de frameworks
2. **Testabilidad** - La lógica de negocio se puede probar sin UI, BD ni servidor web
3. **Independencia de la UI** - La UI puede cambiar sin modificar la lógica de negocio
4. **Independencia de la BD** - Postgres, MongoDB, etc. son intercambiables
5. **Independencia de los servicios externos** - La lógica de negocio no conoce el mundo exterior

### Arquitectura Hexagonal (Ports & Adapters)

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

## Estructura de proyecto completa

### Estructura recomendada

```
myproject/
├── src/
│   └── myproject/
│       ├── __init__.py
│       │
│       ├── domain/                      # DOMAIN LAYER - Lógica de negocio pura
│       │   ├── __init__.py
│       │   ├── entities/                # Entidades de negocio
│       │   │   ├── __init__.py
│       │   │   ├── user.py
│       │   │   ├── order.py
│       │   │   └── product.py
│       │   ├── value_objects/           # Value Objects inmutables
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
│       │   ├── services/                # Servicios de negocio
│       │   │   ├── __init__.py
│       │   │   ├── order_service.py
│       │   │   └── pricing_service.py
│       │   └── exceptions/              # Excepciones de negocio
│       │       ├── __init__.py
│       │       └── domain_exceptions.py
│       │
│       ├── application/                 # APPLICATION LAYER - Casos de uso
│       │   ├── __init__.py
│       │   ├── use_cases/               # Casos de uso (interactors)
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
│       │   ├── interfaces/              # Ports para la infraestructura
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
│       │   │   ├── main.py              # Punto de entrada de la API
│       │   │   ├── dependencies.py      # Dependency injection
│       │   │   ├── middleware.py
│       │   │   ├── routes/              # Rutas/Endpoints
│       │   │   │   ├── __init__.py
│       │   │   │   ├── users.py
│       │   │   │   └── orders.py
│       │   │   └── schemas/             # Esquemas Pydantic (API)
│       │   │       ├── __init__.py
│       │   │       ├── user_schema.py
│       │   │       └── order_schema.py
│       │   ├── database/                # Base de datos
│       │   │   ├── __init__.py
│       │   │   ├── connection.py
│       │   │   ├── session.py
│       │   │   ├── models/              # ORM models (SQLAlchemy)
│       │   │   │   ├── __init__.py
│       │   │   │   ├── user_model.py
│       │   │   │   └── order_model.py
│       │   │   ├── repositories/        # Implementaciones de repositorios
│       │   │   │   ├── __init__.py
│       │   │   │   ├── user_repository_impl.py
│       │   │   │   └── order_repository_impl.py
│       │   │   └── migrations/          # Migraciones de Alembic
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
│       │   ├── external/                # Servicios externos
│       │   │   ├── __init__.py
│       │   │   ├── stripe_payment.py
│       │   │   └── sendgrid_email.py
│       │   └── di/                      # Dependency Injection
│       │       ├── __init__.py
│       │       └── container.py
│       │
│       └── shared/                      # Código compartido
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
│   ├── conftest.py                      # Fixtures globales de pytest
│   ├── unit/                            # Tests unitarios
│   │   ├── domain/
│   │   ├── application/
│   │   └── infrastructure/
│   ├── integration/                     # Tests de integración
│   │   ├── api/
│   │   ├── database/
│   │   └── external/
│   └── e2e/                             # Tests end-to-end
│       └── test_order_flow.py
│
├── docs/                                # Documentación
│   ├── api/
│   ├── architecture/
│   └── adr/                             # Architecture Decisión Records
│
├── scripts/                             # Scripts de utilidad
│   ├── init_db.py
│   └── seed_data.py
│
├── docker/                              # Configuración de Docker
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── docker-compose.dev.yml
│
├── .github/                             # CI/CD
│   └── workflows/
│       └── ci.yml
│
├── pyproject.toml                       # Configuración de Poetry/uv
├── poetry.lock / uv.lock
├── Makefile                             # Comandos Docker
├── .env.example                         # Variables de entorno
├── .gitignore
├── .pre-commit-config.yaml
├── pytest.ini
├── mypy.ini
├── ruff.toml
└── README.md
```

## Domain Layer - El corazón del negocio

### Entities (Entidades)

Las entidades son objetos con una identidad única.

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
    Entidad User que representa a un usuario del sistema.

    Una entidad tiene una identidad única (id) que persiste en el tiempo,
    aunque sus atributos cambien.
    """

    id: UUID = field(default_factory=uuid4)
    email: Email = field(default=None)
    name: str = field(default="")
    is_active: bool = field(default=True)
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime | None = field(default=None)

    # Eventos de dominio (patrón Event Sourcing)
    _events: list = field(default_factory=list, init=False, repr=False)

    def __post_init__(self) -> None:
        """Validación tras la inicialización."""
        if not self.email:
            raise ValueError("Email is required")
        if not self.name or len(self.name) < 2:
            raise ValueError("Name must be at least 2 characters")

    def activate(self) -> None:
        """Activa al usuario."""
        if self.is_active:
            raise ValueError("User is already active")

        self.is_active = True
        self.updated_at = datetime.now(timezone.utc)

    def deactivate(self) -> None:
        """Desactiva al usuario."""
        if not self.is_active:
            raise ValueError("User is already inactive")

        self.is_active = False
        self.updated_at = datetime.now(timezone.utc)

    def change_email(self, new_email: Email) -> None:
        """Cambia el email del usuario."""
        if self.email == new_email:
            return

        old_email = self.email
        self.email = new_email
        self.updated_at = datetime.now(timezone.utc)

        # Emitir un evento de dominio
        self._add_event(UserEmailChanged(
            user_id=self.id,
            old_email=old_email,
            new_email=new_email,
            changed_at=self.updated_at
        ))

    def _add_event(self, event) -> None:
        """Añade un evento de dominio."""
        self._events.append(event)

    def clear_events(self) -> list:
        """Recupera y vacía los eventos."""
        events = self._events.copy()
        self._events.clear()
        return events

    def __eq__(self, other: object) -> bool:
        """Igualdad basada en la identidad, no en los atributos."""
        if not isinstance(other, User):
            return NotImplemented
        return self.id == other.id

    def __hash__(self) -> int:
        """Hash basado en la identidad."""
        return hash(self.id)
```

### Value Objects (Objetos de valor)

Los value objects son inmutables y se definen por sus atributos.

```python
# src/myproject/domain/value_objects/email.py
from dataclasses import dataclass
from email_validator import validate_email, EmailNotValidError


@dataclass(frozen=True)  # Inmutable
class Email:
    """
    Value Object que representa una dirección de email.

    Un Value Object:
    - Es inmutable (frozen=True)
    - No tiene identidad propia
    - La igualdad se basa en los valores
    - Contiene su propia validación
    """

    value: str

    def __post_init__(self) -> None:
        """Validación en la inicialización."""
        try:
            # Normalización y validación
            email_info = validate_email(self.value, check_deliverability=False)
            # Usar object.__setattr__ porque frozen=True
            object.__setattr__(self, 'value', email_info.normalized)
        except EmailNotValidError as e:
            raise ValueError(f"Invalid email address: {e}")

    def __str__(self) -> str:
        return self.value

    @property
    def domain(self) -> str:
        """Extrae el dominio del email."""
        return self.value.split('@')[1]

    @property
    def local_part(self) -> str:
        """Extrae la parte local del email."""
        return self.value.split('@')[0]


# src/myproject/domain/value_objects/money.py
from dataclasses import dataclass
from decimal import Decimal, ROUND_HALF_UP
from typing import Union


@dataclass(frozen=True)
class Money:
    """
    Value Object que representa un valor monetario.

    Gestiona correctamente las operaciones monetarias con Decimal
    para evitar los errores de float.
    """

    amount: Decimal
    currency: str = "EUR"

    def __post_init__(self) -> None:
        """Validación."""
        # Conversión a Decimal si es necesario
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
        """Suma dos Money."""
        self._check_same_currency(other)
        return Money(
            amount=self.amount + other.amount,
            currency=self.currency
        )

    def __sub__(self, other: Money) -> Money:
        """Resta dos Money."""
        self._check_same_currency(other)
        return Money(
            amount=self.amount - other.amount,
            currency=self.currency
        )

    def __mul__(self, factor: Union[int, float, Decimal]) -> Money:
        """Multiplica por un factor."""
        return Money(
            amount=self.amount * Decimal(str(factor)),
            currency=self.currency
        )

    def __truediv__(self, divisor: Union[int, float, Decimal]) -> Money:
        """Divide por un divisor."""
        if divisor == 0:
            raise ValueError("Cannot divide by zero")
        return Money(
            amount=self.amount / Decimal(str(divisor)),
            currency=self.currency
        )

    def _check_same_currency(self, other: Money) -> None:
        """Comprueba que las divisas son idénticas."""
        if self.currency != other.currency:
            raise ValueError(
                f"Cannot operate on different currencies: "
                f"{self.currency} vs {other.currency}"
            )

    def __str__(self) -> str:
        return f"{self.amount:.2f} {self.currency}"
```

### Servicios de dominio

Servicios con lógica de negocio que no encaja en una entidad.

```python
# src/myproject/domain/services/pricing_service.py
from decimal import Decimal
from typing import Protocol

from myproject.domain.entities.order import Order
from myproject.domain.value_objects.money import Money


class DiscountRule(Protocol):
    """Interfaz para las reglas de descuento."""

    def applies_to(self, order: Order) -> bool:
        """Comprueba si la regla se aplica al pedido."""
        ...

    def calculate_discount(self, order: Order) -> Money:
        """Calcula el importe del descuento."""
        ...


class PricingService:
    """
    Servicio de negocio para el cálculo de precios.

    Contiene la lógica de precios que no depende de una sola entidad
    sino que coordina varios conceptos de negocio.
    """

    def __init__(self, discount_rules: list[DiscountRule]) -> None:
        self._discount_rules = discount_rules

    def calculate_total(self, order: Order) -> Money:
        """
        Calcula el total de un pedido con descuentos.

        Args:
            order: El pedido que se va a valorar

        Returns:
            El importe total después de los descuentos
        """
        subtotal = self._calculate_subtotal(order)
        discount = self._calculate_discount(order)
        tax = self._calculate_tax(subtotal - discount, order.tax_rate)

        total = subtotal - discount + tax

        return total

    def _calculate_subtotal(self, order: Order) -> Money:
        """Calcula el subtotal (suma de los artículos)."""
        subtotal = Money(amount=Decimal("0"), currency="EUR")

        for item in order.items:
            item_total = item.unit_price * item.quantity
            subtotal = subtotal + item_total

        return subtotal

    def _calculate_discount(self, order: Order) -> Money:
        """Aplica las reglas de descuento."""
        total_discount = Money(amount=Decimal("0"), currency="EUR")

        for rule in self._discount_rules:
            if rule.applies_to(order):
                discount = rule.calculate_discount(order)
                total_discount = total_discount + discount

        return total_discount

    def _calculate_tax(self, amount: Money, tax_rate: Decimal) -> Money:
        """Calcula el impuesto."""
        return amount * tax_rate
```

### Interfaces de repositorio (Ports)

Interfaces que definen cómo acceder a las entidades, sin implementación.

```python
# src/myproject/domain/repositories/user_repository.py
from abc import ABC, abstractmethod
from typing import Protocol
from uuid import UUID

from myproject.domain.entities.user import User
from myproject.domain.value_objects.email import Email


class UserRepository(Protocol):
    """
    Port (interfaz) del repositorio User.

    El dominio define el contrato y la infraestructura aporta la implementación.
    Usa Protocol (PEP 544) para el subtipado estructural.
    """

    def save(self, user: User) -> User:
        """
        Guarda un usuario.

        Args:
            user: El usuario que se va a guardar

        Returns:
            El usuario guardado

        Raises:
            RepositoryError: Si falla el guardado
        """
        ...

    def find_by_id(self, user_id: UUID) -> User | None:
        """
        Busca un usuario por su ID.

        Args:
            user_id: El ID del usuario

        Returns:
            El usuario encontrado o None
        """
        ...

    def find_by_email(self, email: Email) -> User | None:
        """
        Busca un usuario por su email.

        Args:
            email: El email del usuario

        Returns:
            El usuario encontrado o None
        """
        ...

    def exists_with_email(self, email: Email) -> bool:
        """
        Comprueba si existe un usuario con este email.

        Args:
            email: El email que se va a comprobar

        Returns:
            True si existe un usuario
        """
        ...

    def delete(self, user_id: UUID) -> None:
        """
        Elimina un usuario.

        Args:
            user_id: El ID del usuario que se va a eliminar

        Raises:
            RepositoryError: Si falla la eliminación
            UserNotFoundError: Si el usuario no existe
        """
        ...


# Alternativa con ABC (Abstract Base Class)
class UserRepositoryABC(ABC):
    """Versión con ABC en lugar de Protocol."""

    @abstractmethod
    def save(self, user: User) -> User:
        """Guarda un usuario."""
        pass

    @abstractmethod
    def find_by_id(self, user_id: UUID) -> User | None:
        """Busca un usuario por ID."""
        pass
```

## Application Layer - Casos de uso

### Patrón Use Case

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
    """Command para crear un usuario."""
    email: str
    name: str
    send_welcome_email: bool = True


class CreateUserUseCase:
    """
    Caso de uso para crear un usuario.

    Coordina las operaciones necesarias para crear un usuario:
    - Validación
    - Comprobación de unicidad
    - Creación de la entidad
    - Persistencia
    - Envío del email de bienvenida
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
        Ejecuta el caso de uso.

        Args:
            command: Los datos de creación

        Returns:
            El DTO del usuario creado

        Raises:
            UserAlreadyExistsError: Si el email ya existe
            ValidationError: Si los datos no son válidos
        """
        # 1. Crear los value objects (validación automática)
        try:
            email = Email(command.email)
        except ValueError as e:
            raise ValidationError(f"Invalid email: {e}")

        # 2. Comprobar que el email no existe
        if self._user_repository.exists_with_email(email):
            raise UserAlreadyExistsError(f"User with email {email} already exists")

        # 3. Crear la entidad (validación de negocio)
        user = User(
            email=email,
            name=command.name
        )

        # 4. Guardar
        user = self._user_repository.save(user)

        # 5. Enviar el email de bienvenida (operación secundaria)
        if command.send_welcome_email:
            try:
                self._email_service.send_welcome_email(user.email, user.name)
            except Exception as e:
                # Registrar en el log sin hacer fallar el caso de uso
                # (patrón: eventual consistency)
                logger.warning(f"Failed to send welcome email: {e}")

        # 6. Devolver el DTO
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
    DTO para transferir los datos de usuario entre capas.

    Los DTOs son estructuras de datos simples sin lógica de negocio.
    Desacoplan el dominio del exterior.
    """

    id: UUID
    email: str
    name: str
    is_active: bool
    created_at: datetime
    updated_at: datetime | None

    @classmethod
    def from_entity(cls, user: User) -> UserDTO:
        """Crea un DTO a partir de una entidad."""
        return cls(
            id=user.id,
            email=str(user.email),
            name=user.name,
            is_active=user.is_active,
            created_at=user.created_at,
            updated_at=user.updated_at
        )

    def to_dict(self) -> dict:
        """Convierte en diccionario para la serialización."""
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

### Implementación del repositorio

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
    Implementación de UserRepository con SQLAlchemy.

    Adapta la interfaz del dominio al modelo ORM.
    """

    def __init__(self, session: Session) -> None:
        self._session = session

    def save(self, user: User) -> User:
        """Guarda un usuario."""
        try:
            # Convertir entidad -> modelo ORM
            user_model = self._to_model(user)

            # Merge (inserción o actualización)
            self._session.merge(user_model)
            self._session.commit()

            # Refresh para obtener los valores de la BD (id autogenerado, etc.)
            self._session.refresh(user_model)

            # Convertir modelo -> entidad
            return self._to_entity(user_model)

        except Exception as e:
            self._session.rollback()
            raise RepositoryError(f"Failed to save user: {e}") from e

    def find_by_id(self, user_id: UUID) -> User | None:
        """Busca un usuario por ID."""
        user_model = self._session.query(UserModel).filter(
            UserModel.id == user_id
        ).first()

        return self._to_entity(user_model) if user_model else None

    def find_by_email(self, email: Email) -> User | None:
        """Busca un usuario por email."""
        user_model = self._session.query(UserModel).filter(
            UserModel.email == str(email)
        ).first()

        return self._to_entity(user_model) if user_model else None

    def exists_with_email(self, email: Email) -> bool:
        """Comprueba si existe un email."""
        count = self._session.query(UserModel).filter(
            UserModel.email == str(email)
        ).count()

        return count > 0

    def delete(self, user_id: UUID) -> None:
        """Elimina un usuario."""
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
        """Convierte modelo ORM -> entidad de dominio."""
        return User(
            id=model.id,
            email=Email(model.email),
            name=model.name,
            is_active=model.is_active,
            created_at=model.created_at,
            updated_at=model.updated_at
        )

    def _to_model(self, entity: User) -> UserModel:
        """Convierte entidad de dominio -> modelo ORM."""
        return UserModel(
            id=entity.id,
            email=str(entity.email),
            name=entity.name,
            is_active=entity.is_active,
            created_at=entity.created_at,
            updated_at=entity.updated_at
        )
```

### Modelos de base de datos (ORM)

```python
# src/myproject/infrastructure/database/models/user_model.py
from datetime import datetime, timezone
from uuid import uuid4

from sqlalchemy import Boolean, Column, DateTime, String
from sqlalchemy.dialects.postgresql import UUID

from myproject.infrastructure.database.base import Base


class UserModel(Base):
    """
    Modelo ORM de User.

    Separado de la entidad de dominio para:
    - Evitar que el ORM contamine el dominio
    - Permitir esquemas de BD distintos de la entidad
    - Facilitar los cambios de BD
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

### Rutas FastAPI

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

### Esquemas de la API (Pydantic)

```python
# src/myproject/infrastructure/api/schemas/user_schema.py
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, EmailStr, Field, ConfigDict

from myproject.application.dtos.user_dto import UserDTO


class UserCreateSchema(BaseModel):
    """Esquema para crear un usuario mediante la API."""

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
    """Esquema de respuesta de usuario de la API."""

    id: UUID
    email: str
    name: str
    is_active: bool
    created_at: datetime
    updated_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)

    @classmethod
    def from_dto(cls, dto: UserDTO) -> UserResponseSchema:
        """Crea un esquema a partir de un DTO."""
        return cls(
            id=dto.id,
            email=dto.email,
            name=dto.name,
            is_active=dto.is_active,
            created_at=dto.created_at,
            updated_at=dto.updated_at
        )
```

### Inyección de dependencias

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


# Dependencias FastAPI
def get_user_repository(
    session: Session = Depends(get_db_session)
) -> UserRepository:
    """Factory de UserRepository."""
    return UserRepositoryImpl(session)


def get_email_service() -> EmailService:
    """Factory de EmailService."""
    return SendGridEmailService()


def get_create_user_use_case(
    user_repository: UserRepository = Depends(get_user_repository),
    email_service: EmailService = Depends(get_email_service)
) -> CreateUserUseCase:
    """Factory de CreateUserUseCase."""
    return CreateUserUseCase(
        user_repository=user_repository,
        email_service=email_service
    )


# Alternativa: DI basada en contenedor (dependency-injector, punq, etc.)
from dependency_injector import containers, providers


class Container(containers.DeclarativeContainer):
    """Contenedor de DI."""

    config = providers.Configuration()

    # Base de datos
    db_session = providers.Factory(get_db_session)

    # Repositorios
    user_repository = providers.Factory(
        UserRepositoryImpl,
        session=db_session
    )

    # Servicios externos
    email_service = providers.Singleton(
        SendGridEmailService,
        api_key=config.sendgrid.api_key
    )

    # Casos de uso
    create_user_use_case = providers.Factory(
        CreateUserUseCase,
        user_repository=user_repository,
        email_service=email_service
    )
```

## Principios de arquitectura

### 1. Dependency Rule (Regla de dependencia)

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

REGLA: Las dependencias apuntan SIEMPRE hacia dentro
- Infrastructure depende de Application y Domain
- Application depende de Domain
- Domain no depende de NADA
```

### 2. Inversión de dependencias (SOLID - D)

```python
# ❌ MAL: El dominio depende de la infraestructura
from myproject.infrastructure.database.session import Session

class UserService:
    def create_user(self, session: Session):  # Dependencia concreta
        pass


# ✅ BIEN: El dominio define la interfaz y la infraestructura la implementa
from typing import Protocol

class DatabaseSession(Protocol):  # Interfaz en el dominio
    def commit(self) -> None: ...
    def rollback(self) -> None: ...

class UserService:
    def create_user(self, session: DatabaseSession):  # Dependencia abstracta
        pass
```

### 3. Screaming Architecture

```
# ✅ La arquitectura grita «¡Esto es una aplicación de comercio electrónico!»
src/myproject/
├── domain/
│   ├── entities/
│   │   ├── order.py          # Grita «¡Pedidos!»
│   │   ├── product.py        # Grita «¡Productos!»
│   │   └── customer.py       # Grita «¡Clientes!»
│   └── services/
│       └── pricing_service.py

# ❌ La arquitectura grita «¡Esto es Django/Flask!»
src/
├── models.py
├── views.py
├── serializers.py
└── urls.py
```

## Patrones complementarios

### Event-Driven Architecture

```python
# Eventos de dominio
from dataclasses import dataclass, field
from datetime import datetime, timezone
from uuid import UUID


@dataclass
class DomainEvent:
    """Base class for domain events."""
    occurred_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))


@dataclass
class OrderCreatedEvent(DomainEvent):
    """Evento emitido cuando se crea un pedido."""
    order_id: UUID
    customer_id: UUID
    total_amount: Decimal


# Event handler
class SendOrderConfirmationHandler:
    """Handler de OrderCreatedEvent."""

    def handle(self, event: OrderCreatedEvent) -> None:
        """Envía un email de confirmación."""
        # Logic...
        pass


# Event dispatcher
class EventDispatcher:
    """Distribuye los eventos a los handlers."""

    def __init__(self):
        self._handlers: dict[type, list] = {}

    def register(self, event_type: type, handler) -> None:
        """Registra un handler."""
        if event_type not in self._handlers:
            self._handlers[event_type] = []
        self._handlers[event_type].append(handler)

    def dispatch(self, event: DomainEvent) -> None:
        """Distribuye un evento."""
        event_type = type(event)
        if event_type in self._handlers:
            for handler in self._handlers[event_type]:
                handler.handle(event)
```

### CQRS (Command Query Responsibility Segregation)

```python
# Command (escritura)
class CreateOrderCommand:
    """Command para crear un pedido."""
    customer_id: UUID
    items: list[OrderItemData]


# Query (lectura)
class OrderQuery:
    """Query para leer pedidos."""

    def get_order_by_id(self, order_id: UUID) -> OrderDTO:
        """Lectura optimizada."""
        # Puede usar una BD de solo lectura, caché, etc.
        pass

    def get_customer_orders(self, customer_id: UUID) -> list[OrderSummaryDTO]:
        """Lectura desnormalizada por rendimiento."""
        pass
```

## Antipatrones que evitar

### 1. Anemic Domain Model

```python
# ❌ MAL: Entidad anémica (solo getters/setters)
class User:
    def __init__(self):
        self.email = ""
        self.is_active = False

    def get_email(self): return self.email
    def set_email(self, email): self.email = email
    def get_is_active(self): return self.is_active
    def set_is_active(self, active): self.is_active = active

# Lógica de negocio en los servicios
class UserService:
    def activate_user(self, user):
        user.set_is_active(True)  # El servicio lo hace todo


# ✅ BIEN: Entidad rica con comportamiento
class User:
    def __init__(self, email: Email):
        self.email = email
        self.is_active = False

    def activate(self) -> None:
        """Lógica de negocio en la entidad."""
        if self.is_active:
            raise AlreadyActiveError()
        self.is_active = True
```

### 2. God Service

```python
# ❌ MAL: Servicio omnipotente
class UserService:
    def create_user(self): pass
    def update_user(self): pass
    def delete_user(self): pass
    def send_email(self): pass
    def validate_password(self): pass
    def calculate_age(self): pass
    # ... otros 50 métodos


# ✅ BIEN: Casos de uso específicos
class CreateUserUseCase:
    def execute(self, command): pass

class UpdateUserUseCase:
    def execute(self, command): pass
```

### 3. Leaky Abstractions

```python
# ❌ MAL: ORM en el dominio
from sqlalchemy.orm import Session

def create_user(session: Session):  # Fuga de abstracción
    pass


# ✅ BIEN: Interfaz genérica
from typing import Protocol

class UnitOfWork(Protocol):
    def commit(self): pass
    def rollback(self): pass

def create_user(uow: UnitOfWork):  # Abstracción limpia
    pass
```

## Conclusión

La arquitectura Clean/Hexagonal ofrece:

✅ **Testabilidad** - Dominio testeable sin infraestructura
✅ **Mantenibilidad** - Clara separación de responsabilidades
✅ **Flexibilidad** - Cambio sencillo de BD, framework, etc.
✅ **Claridad** - La intención de negocio es explícita
✅ **Independencia** - Lógica de negocio protegida de los detalles técnicos

**Reglas de oro:**
1. El dominio no depende de NADA
2. Las dependencias apuntan hacia dentro
3. Usar interfaces (Protocols) para la inversión de dependencias
4. Separar los modelos: Entity (domain) ≠ Model (ORM) ≠ Schema (API)
5. Un caso de uso = una acción de negocio
