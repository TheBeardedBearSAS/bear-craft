# Arquitetura Python - Clean Architecture e Hexagonal

## Princípios fundamentais

### Clean Architecture (Uncle Bob)

A arquitetura limpa se apoia em vários princípios centrais:

1. **Independência de frameworks** - A lógica de negócio não depende de frameworks
2. **Testabilidade** - A lógica de negócio pode ser testada sem UI, banco ou servidor web
3. **Independência da UI** - A UI pode mudar sem alterar a lógica de negócio
4. **Independência do banco** - Postgres, MongoDB etc. são intercambiáveis
5. **Independência de serviços externos** - A lógica de negócio não conhece o mundo exterior

### Arquitetura Hexagonal (Ports & Adapters)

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

## Estrutura de projeto completa

### Estrutura recomendada

```
myproject/
├── src/
│   └── myproject/
│       ├── __init__.py
│       │
│       ├── domain/                      # DOMAIN LAYER - Lógica de negócio pura
│       │   ├── __init__.py
│       │   ├── entities/                # Entidades de negócio
│       │   │   ├── __init__.py
│       │   │   ├── user.py
│       │   │   ├── order.py
│       │   │   └── product.py
│       │   ├── value_objects/           # Value Objects imutáveis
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
│       │   ├── services/                # Serviços de negócio
│       │   │   ├── __init__.py
│       │   │   ├── order_service.py
│       │   │   └── pricing_service.py
│       │   └── exceptions/              # Exceções de negócio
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
│       │   ├── interfaces/              # Ports para a infraestrutura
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
│       │   │   ├── main.py              # Ponto de entrada da API
│       │   │   ├── dependencies.py      # Dependency injection
│       │   │   ├── middleware.py
│       │   │   ├── routes/              # Rotas/Endpoints
│       │   │   │   ├── __init__.py
│       │   │   │   ├── users.py
│       │   │   │   └── orders.py
│       │   │   └── schemas/             # Schemas Pydantic (API)
│       │   │       ├── __init__.py
│       │   │       ├── user_schema.py
│       │   │       └── order_schema.py
│       │   ├── database/                # Banco de dados
│       │   │   ├── __init__.py
│       │   │   ├── connection.py
│       │   │   ├── session.py
│       │   │   ├── models/              # ORM models (SQLAlchemy)
│       │   │   │   ├── __init__.py
│       │   │   │   ├── user_model.py
│       │   │   │   └── order_model.py
│       │   │   ├── repositories/        # Implementações de repositórios
│       │   │   │   ├── __init__.py
│       │   │   │   ├── user_repository_impl.py
│       │   │   │   └── order_repository_impl.py
│       │   │   └── migrations/          # Migrações do Alembic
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
│       │   ├── external/                # Serviços externos
│       │   │   ├── __init__.py
│       │   │   ├── stripe_payment.py
│       │   │   └── sendgrid_email.py
│       │   └── di/                      # Dependency Injection
│       │       ├── __init__.py
│       │       └── container.py
│       │
│       └── shared/                      # Código compartilhado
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
│   ├── conftest.py                      # Fixtures globais do pytest
│   ├── unit/                            # Testes unitários
│   │   ├── domain/
│   │   ├── application/
│   │   └── infrastructure/
│   ├── integration/                     # Testes de integração
│   │   ├── api/
│   │   ├── database/
│   │   └── external/
│   └── e2e/                             # Testes end-to-end
│       └── test_order_flow.py
│
├── docs/                                # Documentação
│   ├── api/
│   ├── architecture/
│   └── adr/                             # Architecture Decision Records
│
├── scripts/                             # Scripts utilitários
│   ├── init_db.py
│   └── seed_data.py
│
├── docker/                              # Configuração do Docker
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── docker-compose.dev.yml
│
├── .github/                             # CI/CD
│   └── workflows/
│       └── ci.yml
│
├── pyproject.toml                       # Configuração do Poetry/uv
├── poetry.lock / uv.lock
├── Makefile                             # Comandos Docker
├── .env.example                         # Variáveis de ambiente
├── .gitignore
├── .pre-commit-config.yaml
├── pytest.ini
├── mypy.ini
├── ruff.toml
└── README.md
```

## Domain Layer - O coração do negócio

### Entities (Entidades)

Entidades são objetos com identidade única.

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
    Entidade User que representa um usuário do sistema.

    Uma entidade tem uma identidade única (id) que persiste no tempo,
    mesmo que seus atributos mudem.
    """

    id: UUID = field(default_factory=uuid4)
    email: Email = field(default=None)
    name: str = field(default="")
    is_active: bool = field(default=True)
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime | None = field(default=None)

    # Eventos de domínio (padrão Event Sourcing)
    _events: list = field(default_factory=list, init=False, repr=False)

    def __post_init__(self) -> None:
        """Validação após a inicialização."""
        if not self.email:
            raise ValueError("Email is required")
        if not self.name or len(self.name) < 2:
            raise ValueError("Name must be at least 2 characters")

    def activate(self) -> None:
        """Ativa o usuário."""
        if self.is_active:
            raise ValueError("User is already active")

        self.is_active = True
        self.updated_at = datetime.now(timezone.utc)

    def deactivate(self) -> None:
        """Desativa o usuário."""
        if not self.is_active:
            raise ValueError("User is already inactive")

        self.is_active = False
        self.updated_at = datetime.now(timezone.utc)

    def change_email(self, new_email: Email) -> None:
        """Altera o email do usuário."""
        if self.email == new_email:
            return

        old_email = self.email
        self.email = new_email
        self.updated_at = datetime.now(timezone.utc)

        # Emitir um evento de domínio
        self._add_event(UserEmailChanged(
            user_id=self.id,
            old_email=old_email,
            new_email=new_email,
            changed_at=self.updated_at
        ))

    def _add_event(self, event) -> None:
        """Adiciona um evento de domínio."""
        self._events.append(event)

    def clear_events(self) -> list:
        """Recupera e limpa os eventos."""
        events = self._events.copy()
        self._events.clear()
        return events

    def __eq__(self, other: object) -> bool:
        """Igualdade baseada na identidade, não nos atributos."""
        if not isinstance(other, User):
            return NotImplemented
        return self.id == other.id

    def __hash__(self) -> int:
        """Hash baseado na identidade."""
        return hash(self.id)
```

### Value Objects (Objetos de valor)

Value objects são imutáveis e definidos pelos seus atributos.

```python
# src/myproject/domain/value_objects/email.py
from dataclasses import dataclass
from email_validator import validate_email, EmailNotValidError


@dataclass(frozen=True)  # Imutável
class Email:
    """
    Value Object que representa um endereço de email.

    Um Value Object:
    - É imutável (frozen=True)
    - Não tem identidade própria
    - A igualdade se baseia nos valores
    - Contém sua própria validação
    """

    value: str

    def __post_init__(self) -> None:
        """Validação na inicialização."""
        try:
            # Normalização e validação
            email_info = validate_email(self.value, check_deliverability=False)
            # Usar object.__setattr__ porque frozen=True
            object.__setattr__(self, 'value', email_info.normalized)
        except EmailNotValidError as e:
            raise ValueError(f"Invalid email address: {e}")

    def __str__(self) -> str:
        return self.value

    @property
    def domain(self) -> str:
        """Extrai o domínio do email."""
        return self.value.split('@')[1]

    @property
    def local_part(self) -> str:
        """Extrai a parte local do email."""
        return self.value.split('@')[0]


# src/myproject/domain/value_objects/money.py
from dataclasses import dataclass
from decimal import Decimal, ROUND_HALF_UP
from typing import Union


@dataclass(frozen=True)
class Money:
    """
    Value Object que representa um valor monetário.

    Trata corretamente as operações monetárias com Decimal
    para evitar erros de float.
    """

    amount: Decimal
    currency: str = "EUR"

    def __post_init__(self) -> None:
        """Validação."""
        # Converter para Decimal, se necessário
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
        """Soma dois Money."""
        self._check_same_currency(other)
        return Money(
            amount=self.amount + other.amount,
            currency=self.currency
        )

    def __sub__(self, other: Money) -> Money:
        """Subtrai dois Money."""
        self._check_same_currency(other)
        return Money(
            amount=self.amount - other.amount,
            currency=self.currency
        )

    def __mul__(self, factor: Union[int, float, Decimal]) -> Money:
        """Multiplica por um fator."""
        return Money(
            amount=self.amount * Decimal(str(factor)),
            currency=self.currency
        )

    def __truediv__(self, divisor: Union[int, float, Decimal]) -> Money:
        """Divide por um divisor."""
        if divisor == 0:
            raise ValueError("Cannot divide by zero")
        return Money(
            amount=self.amount / Decimal(str(divisor)),
            currency=self.currency
        )

    def _check_same_currency(self, other: Money) -> None:
        """Verifica se as moedas são iguais."""
        if self.currency != other.currency:
            raise ValueError(
                f"Cannot operate on different currencies: "
                f"{self.currency} vs {other.currency}"
            )

    def __str__(self) -> str:
        return f"{self.amount:.2f} {self.currency}"
```

### Serviços de domínio

Serviços com lógica de negócio que não cabe em uma entidade.

```python
# src/myproject/domain/services/pricing_service.py
from decimal import Decimal
from typing import Protocol

from myproject.domain.entities.order import Order
from myproject.domain.value_objects.money import Money


class DiscountRule(Protocol):
    """Interface para as regras de desconto."""

    def applies_to(self, order: Order) -> bool:
        """Verifica se a regra se aplica ao pedido."""
        ...

    def calculate_discount(self, order: Order) -> Money:
        """Calcula o valor do desconto."""
        ...


class PricingService:
    """
    Serviço de negócio para o cálculo de preços.

    Contém a lógica de preços que não depende de uma única entidade,
    mas coordena vários conceitos de negócio.
    """

    def __init__(self, discount_rules: list[DiscountRule]) -> None:
        self._discount_rules = discount_rules

    def calculate_total(self, order: Order) -> Money:
        """
        Calcula o total de um pedido com descontos.

        Args:
            order: O pedido a precificar

        Returns:
            O valor total após os descontos
        """
        subtotal = self._calculate_subtotal(order)
        discount = self._calculate_discount(order)
        tax = self._calculate_tax(subtotal - discount, order.tax_rate)

        total = subtotal - discount + tax

        return total

    def _calculate_subtotal(self, order: Order) -> Money:
        """Calcula o subtotal (soma dos itens)."""
        subtotal = Money(amount=Decimal("0"), currency="EUR")

        for item in order.items:
            item_total = item.unit_price * item.quantity
            subtotal = subtotal + item_total

        return subtotal

    def _calculate_discount(self, order: Order) -> Money:
        """Aplica as regras de desconto."""
        total_discount = Money(amount=Decimal("0"), currency="EUR")

        for rule in self._discount_rules:
            if rule.applies_to(order):
                discount = rule.calculate_discount(order)
                total_discount = total_discount + discount

        return total_discount

    def _calculate_tax(self, amount: Money, tax_rate: Decimal) -> Money:
        """Calcula o imposto."""
        return amount * tax_rate
```

### Interfaces de repositório (Ports)

Interfaces que definem como acessar as entidades, sem implementação.

```python
# src/myproject/domain/repositories/user_repository.py
from abc import ABC, abstractmethod
from typing import Protocol
from uuid import UUID

from myproject.domain.entities.user import User
from myproject.domain.value_objects.email import Email


class UserRepository(Protocol):
    """
    Port (interface) do repositório User.

    O domínio define o contrato; a infraestrutura fornece a implementação.
    Usa Protocol (PEP 544) para subtipagem estrutural.
    """

    def save(self, user: User) -> User:
        """
        Salva um usuário.

        Args:
            user: O usuário a salvar

        Returns:
            O usuário salvo

        Raises:
            RepositoryError: Se o salvamento falhar
        """
        ...

    def find_by_id(self, user_id: UUID) -> User | None:
        """
        Busca um usuário pelo ID.

        Args:
            user_id: O ID do usuário

        Returns:
            O usuário encontrado ou None
        """
        ...

    def find_by_email(self, email: Email) -> User | None:
        """
        Busca um usuário pelo email.

        Args:
            email: O email do usuário

        Returns:
            O usuário encontrado ou None
        """
        ...

    def exists_with_email(self, email: Email) -> bool:
        """
        Verifica se existe um usuário com esse email.

        Args:
            email: O email a verificar

        Returns:
            True se existir um usuário
        """
        ...

    def delete(self, user_id: UUID) -> None:
        """
        Exclui um usuário.

        Args:
            user_id: O ID do usuário a excluir

        Raises:
            RepositoryError: Se a exclusão falhar
            UserNotFoundError: Se o usuário não existir
        """
        ...


# Alternativa com ABC (Abstract Base Class)
class UserRepositoryABC(ABC):
    """Versão com ABC em vez de Protocol."""

    @abstractmethod
    def save(self, user: User) -> User:
        """Salva um usuário."""
        pass

    @abstractmethod
    def find_by_id(self, user_id: UUID) -> User | None:
        """Busca um usuário por ID."""
        pass
```

## Application Layer - Casos de uso

### Padrão Use Case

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
    """Command para criar um usuário."""
    email: str
    name: str
    send_welcome_email: bool = True


class CreateUserUseCase:
    """
    Caso de uso para criar um usuário.

    Coordena as operações necessárias para criar um usuário:
    - Validação
    - Verificação de unicidade
    - Criação da entidade
    - Persistência
    - Envio do email de boas-vindas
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
        Executa o caso de uso.

        Args:
            command: Os dados de criação

        Returns:
            O DTO do usuário criado

        Raises:
            UserAlreadyExistsError: Se o email já existir
            ValidationError: Se os dados forem inválidos
        """
        # 1. Criar os value objects (validação automática)
        try:
            email = Email(command.email)
        except ValueError as e:
            raise ValidationError(f"Invalid email: {e}")

        # 2. Verificar que o email não existe
        if self._user_repository.exists_with_email(email):
            raise UserAlreadyExistsError(f"User with email {email} already exists")

        # 3. Criar a entidade (validação de negócio)
        user = User(
            email=email,
            name=command.name
        )

        # 4. Salvar
        user = self._user_repository.save(user)

        # 5. Enviar o email de boas-vindas (operação secundária)
        if command.send_welcome_email:
            try:
                self._email_service.send_welcome_email(user.email, user.name)
            except Exception as e:
                # Registrar no log sem fazer o caso de uso falhar
                # (padrão: eventual consistency)
                logger.warning(f"Failed to send welcome email: {e}")

        # 6. Retornar o DTO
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
    DTO para transferir dados de usuário entre camadas.

    DTOs são estruturas de dados simples, sem lógica de negócio.
    Eles desacoplam o domínio do exterior.
    """

    id: UUID
    email: str
    name: str
    is_active: bool
    created_at: datetime
    updated_at: datetime | None

    @classmethod
    def from_entity(cls, user: User) -> UserDTO:
        """Cria um DTO a partir de uma entidade."""
        return cls(
            id=user.id,
            email=str(user.email),
            name=user.name,
            is_active=user.is_active,
            created_at=user.created_at,
            updated_at=user.updated_at
        )

    def to_dict(self) -> dict:
        """Converte em dicionário para serialização."""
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

### Implementação do repositório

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
    Implementação do UserRepository com SQLAlchemy.

    Adapta a interface do domínio ao modelo ORM.
    """

    def __init__(self, session: Session) -> None:
        self._session = session

    def save(self, user: User) -> User:
        """Salva um usuário."""
        try:
            # Converter entidade -> modelo ORM
            user_model = self._to_model(user)

            # Merge (inserção ou atualização)
            self._session.merge(user_model)
            self._session.commit()

            # Refresh para obter os valores do banco (id autogerado etc.)
            self._session.refresh(user_model)

            # Converter modelo -> entidade
            return self._to_entity(user_model)

        except Exception as e:
            self._session.rollback()
            raise RepositoryError(f"Failed to save user: {e}") from e

    def find_by_id(self, user_id: UUID) -> User | None:
        """Busca um usuário por ID."""
        user_model = self._session.query(UserModel).filter(
            UserModel.id == user_id
        ).first()

        return self._to_entity(user_model) if user_model else None

    def find_by_email(self, email: Email) -> User | None:
        """Busca um usuário por email."""
        user_model = self._session.query(UserModel).filter(
            UserModel.email == str(email)
        ).first()

        return self._to_entity(user_model) if user_model else None

    def exists_with_email(self, email: Email) -> bool:
        """Verifica se um email existe."""
        count = self._session.query(UserModel).filter(
            UserModel.email == str(email)
        ).count()

        return count > 0

    def delete(self, user_id: UUID) -> None:
        """Exclui um usuário."""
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
        """Converte modelo ORM -> entidade de domínio."""
        return User(
            id=model.id,
            email=Email(model.email),
            name=model.name,
            is_active=model.is_active,
            created_at=model.created_at,
            updated_at=model.updated_at
        )

    def _to_model(self, entity: User) -> UserModel:
        """Converte entidade de domínio -> modelo ORM."""
        return UserModel(
            id=entity.id,
            email=str(entity.email),
            name=entity.name,
            is_active=entity.is_active,
            created_at=entity.created_at,
            updated_at=entity.updated_at
        )
```

### Modelos de banco de dados (ORM)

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

    Separado da entidade de domínio para:
    - Evitar que o ORM contamine o domínio
    - Permitir schemas de banco diferentes da entidade
    - Facilitar mudanças de banco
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

### Rotas FastAPI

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

### Schemas da API (Pydantic)

```python
# src/myproject/infrastructure/api/schemas/user_schema.py
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, EmailStr, Field, ConfigDict

from myproject.application.dtos.user_dto import UserDTO


class UserCreateSchema(BaseModel):
    """Schema para criar um usuário pela API."""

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
    """Schema de resposta de usuário da API."""

    id: UUID
    email: str
    name: str
    is_active: bool
    created_at: datetime
    updated_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)

    @classmethod
    def from_dto(cls, dto: UserDTO) -> UserResponseSchema:
        """Cria um schema a partir de um DTO."""
        return cls(
            id=dto.id,
            email=dto.email,
            name=dto.name,
            is_active=dto.is_active,
            created_at=dto.created_at,
            updated_at=dto.updated_at
        )
```

### Injeção de dependências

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


# Dependências FastAPI
def get_user_repository(
    session: Session = Depends(get_db_session)
) -> UserRepository:
    """Factory do UserRepository."""
    return UserRepositoryImpl(session)


def get_email_service() -> EmailService:
    """Factory do EmailService."""
    return SendGridEmailService()


def get_create_user_use_case(
    user_repository: UserRepository = Depends(get_user_repository),
    email_service: EmailService = Depends(get_email_service)
) -> CreateUserUseCase:
    """Factory do CreateUserUseCase."""
    return CreateUserUseCase(
        user_repository=user_repository,
        email_service=email_service
    )


# Alternativa: DI baseada em contêiner (dependency-injector, punq etc.)
from dependency_injector import containers, providers


class Container(containers.DeclarativeContainer):
    """Contêiner de DI."""

    config = providers.Configuration()

    # Banco de dados
    db_session = providers.Factory(get_db_session)

    # Repositórios
    user_repository = providers.Factory(
        UserRepositoryImpl,
        session=db_session
    )

    # Serviços externos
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

## Princípios de arquitetura

### 1. Dependency Rule (Regra de dependência)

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

REGRA: As dependências apontam SEMPRE para dentro
- Infrastructure depende de Application e Domain
- Application depende de Domain
- Domain não depende de NADA
```

### 2. Inversão de dependências (SOLID - D)

```python
# ❌ RUIM: O domínio depende da infraestrutura
from myproject.infrastructure.database.session import Session

class UserService:
    def create_user(self, session: Session):  # Dependência concreta
        pass


# ✅ BOM: O domínio define a interface e a infraestrutura a implementa
from typing import Protocol

class DatabaseSession(Protocol):  # Interface no domínio
    def commit(self) -> None: ...
    def rollback(self) -> None: ...

class UserService:
    def create_user(self, session: DatabaseSession):  # Dependência abstrata
        pass
```

### 3. Screaming Architecture

```
# ✅ A arquitetura grita "Esta é uma aplicação de e-commerce!"
src/myproject/
├── domain/
│   ├── entities/
│   │   ├── order.py          # Grita "Pedidos!"
│   │   ├── product.py        # Grita "Produtos!"
│   │   └── customer.py       # Grita "Clientes!"
│   └── services/
│       └── pricing_service.py

# ❌ A arquitetura grita "Isto é Django/Flask!"
src/
├── models.py
├── views.py
├── serializers.py
└── urls.py
```

## Padrões complementares

### Event-Driven Architecture

```python
# Eventos de domínio
from dataclasses import dataclass, field
from datetime import datetime, timezone
from uuid import UUID


@dataclass
class DomainEvent:
    """Base class for domain events."""
    occurred_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))


@dataclass
class OrderCreatedEvent(DomainEvent):
    """Evento emitido quando um pedido é criado."""
    order_id: UUID
    customer_id: UUID
    total_amount: Decimal


# Event handler
class SendOrderConfirmationHandler:
    """Handler de OrderCreatedEvent."""

    def handle(self, event: OrderCreatedEvent) -> None:
        """Envia um email de confirmação."""
        # Logic...
        pass


# Event dispatcher
class EventDispatcher:
    """Distribui os eventos aos handlers."""

    def __init__(self):
        self._handlers: dict[type, list] = {}

    def register(self, event_type: type, handler) -> None:
        """Registra um handler."""
        if event_type not in self._handlers:
            self._handlers[event_type] = []
        self._handlers[event_type].append(handler)

    def dispatch(self, event: DomainEvent) -> None:
        """Distribui um evento."""
        event_type = type(event)
        if event_type in self._handlers:
            for handler in self._handlers[event_type]:
                handler.handle(event)
```

### CQRS (Command Query Responsibility Segregation)

```python
# Command (escrita)
class CreateOrderCommand:
    """Command para criar um pedido."""
    customer_id: UUID
    items: list[OrderItemData]


# Query (leitura)
class OrderQuery:
    """Query para ler pedidos."""

    def get_order_by_id(self, order_id: UUID) -> OrderDTO:
        """Leitura otimizada."""
        # Pode usar um banco somente leitura, cache etc.
        pass

    def get_customer_orders(self, customer_id: UUID) -> list[OrderSummaryDTO]:
        """Leitura desnormalizada por desempenho."""
        pass
```

## Antipadrões a evitar

### 1. Anemic Domain Model

```python
# ❌ RUIM: Entidade anêmica (apenas getters/setters)
class User:
    def __init__(self):
        self.email = ""
        self.is_active = False

    def get_email(self): return self.email
    def set_email(self, email): self.email = email
    def get_is_active(self): return self.is_active
    def set_is_active(self, active): self.is_active = active

# Lógica de negócio nos serviços
class UserService:
    def activate_user(self, user):
        user.set_is_active(True)  # O serviço faz tudo


# ✅ BOM: Entidade rica, com comportamento
class User:
    def __init__(self, email: Email):
        self.email = email
        self.is_active = False

    def activate(self) -> None:
        """Lógica de negócio na entidade."""
        if self.is_active:
            raise AlreadyActiveError()
        self.is_active = True
```

### 2. God Service

```python
# ❌ RUIM: Serviço onipotente
class UserService:
    def create_user(self): pass
    def update_user(self): pass
    def delete_user(self): pass
    def send_email(self): pass
    def validate_password(self): pass
    def calculate_age(self): pass
    # ... outros 50 métodos


# ✅ BOM: Casos de uso específicos
class CreateUserUseCase:
    def execute(self, command): pass

class UpdateUserUseCase:
    def execute(self, command): pass
```

### 3. Leaky Abstractions

```python
# ❌ RUIM: ORM no domínio
from sqlalchemy.orm import Session

def create_user(session: Session):  # Vazamento de abstração
    pass


# ✅ BOM: Interface genérica
from typing import Protocol

class UnitOfWork(Protocol):
    def commit(self): pass
    def rollback(self): pass

def create_user(uow: UnitOfWork):  # Abstração limpa
    pass
```

## Conclusão

A arquitetura Clean/Hexagonal oferece:

✅ **Testabilidade** - Domínio testável sem infraestrutura
✅ **Manutenibilidade** - Separação clara de responsabilidades
✅ **Flexibilidade** - Troca fácil de banco, framework etc.
✅ **Clareza** - A intenção de negócio é explícita
✅ **Independência** - Lógica de negócio protegida dos detalhes técnicos

**Regras de ouro:**
1. O domínio não depende de NADA
2. As dependências apontam para dentro
3. Usar interfaces (Protocols) para inverter as dependências
4. Separar os modelos: Entity (domain) ≠ Model (ORM) ≠ Schema (API)
5. Um caso de uso = uma ação de negócio
