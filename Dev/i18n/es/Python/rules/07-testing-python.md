# Estrategia de tests en Python

## Filosofía de testing

1. **Los tests son documentación**: muestran cómo se usa el código
2. **TDD**: escribir los tests antes que el código
3. **Cobertura > 80 %**: mínimo exigido
4. **Tests rápidos**: unitarios < 100 ms

## Pirámide de tests

```
            /\
           /E2E\         (Pocos, lentos, frágiles)
          /------\
         /  Integr. \      (Algunos, medios)
        /------------\
       /   Unitarios    \   (Muchos, rápidos, estables)
      /----------------\
```

- **Tests unitarios (70%)**: Rápidos, aislados, numerosos
- **Tests de integración (20%)**: Componentes reales, velocidad media
- **Tests E2E (10%)**: Flujos completos, lentos, frágiles

## pytest - Configuración

### pyproject.toml

```toml
[tool.pytest.ini_options]
testpaths = ["tests"]
python_files = ["test_*.py", "*_test.py"]
python_classes = ["Test*"]
python_functions = ["test_*"]
addopts = """
    -v
    --strict-markers
    --strict-config
    --cov=src
    --cov-report=term-missing
    --cov-report=html
"""
markers = [
    "unit: Unit tests",
    "integration: Integration tests",
    "e2e: End-to-end tests",
    "slow: Slow tests",
]

[tool.coverage.run]
source = ["src"]
omit = [
    "*/tests/*",
    "*/migrations/*",
    "*/__pycache__/*",
]

[tool.coverage.report]
exclude_lines = [
    "pragma: no cover",
    "def __repr__",
    "raise AssertionError",
    "raise NotImplementedError",
    "if __name__ == .__main__.:",
    "if TYPE_CHECKING:",
]
precision = 2
```

### Estructura de los tests

```
tests/
├── conftest.py              # Fixtures globales
├── unit/                    # Tests unitarios
│   ├── conftest.py          # Fixtures para tests unitarios
│   ├── domain/
│   │   ├── entities/
│   │   │   └── test_user.py
│   │   ├── value_objects/
│   │   │   └── test_email.py
│   │   └── services/
│   │       └── test_pricing_service.py
│   ├── application/
│   │   └── use_cases/
│   │       └── test_create_user.py
│   └── infrastructure/
│       └── email/
│           └── test_email_service.py
├── integration/             # Tests de integración
│   ├── conftest.py
│   ├── database/
│   │   └── test_user_repository.py
│   ├── api/
│   │   └── test_users_routes.py
│   └── external/
│       └── test_stripe_payment.py
└── e2e/                     # Tests end-to-end
    ├── conftest.py
    └── test_order_flow.py
```

## Tests unitarios

### Principios

- **Aislamiento total**: Ninguna dependencia externa (BD, API, archivos)
- **Rápidos**: < 100ms por test
- **Deterministas**: Mismo resultado en cada ejecución
- **Independientes**: Pueden ejecutarse en cualquier orden

### Ejemplo: Test de entidad

```python
# tests/unit/domain/entities/test_user.py
import pytest
from datetime import datetime
from uuid import uuid4

from myproject.domain.entities.user import User
from myproject.domain.value_objects.email import Email


class TestUser:
    """Tests unitarios de la entidad User."""

    def test_create_user_with_valid_data(self):
        """Test de creación de un usuario válido."""
        # Arrange
        email = Email("test@example.com")
        name = "John Doe"

        # Act
        user = User(
            id=uuid4(),
            email=email,
            name=name
        )

        # Assert
        assert user.email == email
        assert user.name == name
        assert user.is_active is True
        assert isinstance(user.created_at, datetime)

    def test_create_user_with_empty_name_raises_error(self):
        """La creación con nombre vacío lanza un error."""
        # Arrange
        email = Email("test@example.com")

        # Act & Assert
        with pytest.raises(ValueError, match="Name must be at least 2 characters"):
            User(
                id=uuid4(),
                email=email,
                name=""
            )

    def test_activate_user_changes_status(self):
        """La activación cambia el estado."""
        # Arrange
        user = User(
            id=uuid4(),
            email=Email("test@example.com"),
            name="John Doe",
            is_active=False
        )

        # Act
        user.activate()

        # Assert
        assert user.is_active is True
        assert user.updated_at is not None

    def test_activate_already_active_user_raises_error(self):
        """Activar un usuario ya activo lanza un error."""
        # Arrange
        user = User(
            id=uuid4(),
            email=Email("test@example.com"),
            name="John Doe",
            is_active=True
        )

        # Act & Assert
        with pytest.raises(ValueError, match="User is already active"):
            user.activate()

    def test_user_equality_based_on_id(self):
        """Igualdad basada en el ID."""
        # Arrange
        user_id = uuid4()
        user1 = User(id=user_id, email=Email("test@example.com"), name="John")
        user2 = User(id=user_id, email=Email("other@example.com"), name="Jane")
        user3 = User(id=uuid4(), email=Email("test@example.com"), name="John")

        # Assert
        assert user1 == user2  # Mismo ID
        assert user1 != user3  # ID distinto
```

### Ejemplo: Test de Value Object

```python
# tests/unit/domain/value_objects/test_email.py
import pytest

from myproject.domain.value_objects.email import Email


class TestEmail:
    """Tests unitarios del value object Email."""

    @pytest.mark.parametrize("email_str", [
        "test@example.com",
        "user+tag@example.co.uk",
        "name.surname@subdomain.example.com",
    ])
    def test_create_email_with_valid_address(self, email_str):
        """Creación con direcciones válidas."""
        email = Email(email_str)
        assert email.value == email_str.lower()

    @pytest.mark.parametrize("invalid_email", [
        "invalid",
        "@example.com",
        "test@",
        "test @example.com",
        "",
    ])
    def test_create_email_with_invalid_address_raises_error(self, invalid_email):
        """Creación con direcciones no válidas."""
        with pytest.raises(ValueError, match="Invalid email"):
            Email(invalid_email)

    def test_email_normalization(self):
        """Normalización del email."""
        email = Email("Test@EXAMPLE.com")
        assert email.value == "test@example.com"

    def test_email_domain_property(self):
        """Extracción del dominio."""
        email = Email("test@example.com")
        assert email.domain == "example.com"

    def test_email_equality(self):
        """Igualdad de dos emails."""
        email1 = Email("test@example.com")
        email2 = Email("test@example.com")
        email3 = Email("other@example.com")

        assert email1 == email2
        assert email1 != email3

    def test_email_is_immutable(self):
        """Inmutabilidad del email."""
        email = Email("test@example.com")

        with pytest.raises(AttributeError):
            email.value = "other@example.com"
```

### Ejemplo: Test de servicio con mocks

```python
# tests/unit/domain/services/test_pricing_service.py
import pytest
from decimal import Decimal
from unittest.mock import Mock

from myproject.domain.services.pricing_service import PricingService
from myproject.domain.entities.order import Order, OrderItem
from myproject.domain.value_objects.money import Money


class TestPricingService:
    """Tests unitarios de PricingService."""

    @pytest.fixture
    def mock_discount_rule(self):
        """Fixture de una regla de descuento simulada."""
        rule = Mock()
        rule.applies_to.return_value = False
        rule.calculate_discount.return_value = Money(Decimal("0"), "EUR")
        return rule

    @pytest.fixture
    def pricing_service(self, mock_discount_rule):
        """Fixture de PricingService."""
        return PricingService(discount_rules=[mock_discount_rule])

    def test_calculate_total_without_discount(self, pricing_service):
        """Cálculo del total sin descuento."""
        # Arrange
        order = Order(
            items=[
                OrderItem(name="Item 1", unit_price=Money(Decimal("10"), "EUR"), quantity=2),
                OrderItem(name="Item 2", unit_price=Money(Decimal("15"), "EUR"), quantity=1),
            ],
            tax_rate=Decimal("0.20")
        )

        # Act
        total = pricing_service.calculate_total(order)

        # Assert
        # Subtotal: (10 * 2) + (15 * 1) = 35
        # Tax: 35 * 0.20 = 7
        # Total: 35 + 7 = 42
        assert total == Money(Decimal("42"), "EUR")

    def test_calculate_total_with_discount(self, pricing_service, mock_discount_rule):
        """Cálculo del total con descuento."""
        # Arrange
        order = Order(
            items=[OrderItem(name="Item", unit_price=Money(Decimal("100"), "EUR"), quantity=1)],
            tax_rate=Decimal("0.20")
        )

        # Configurar el mock para aplicar un descuento
        mock_discount_rule.applies_to.return_value = True
        mock_discount_rule.calculate_discount.return_value = Money(Decimal("10"), "EUR")

        # Act
        total = pricing_service.calculate_total(order)

        # Assert
        # Subtotal: 100
        # Discount: 10
        # After discount: 90
        # Tax: 90 * 0.20 = 18
        # Total: 90 + 18 = 108
        assert total == Money(Decimal("108"), "EUR")
        mock_discount_rule.applies_to.assert_called_once_with(order)
        mock_discount_rule.calculate_discount.assert_called_once_with(order)
```

### Ejemplo: Test de caso de uso

```python
# tests/unit/application/use_cases/test_create_user.py
import pytest
from unittest.mock import Mock
from uuid import uuid4

from myproject.application.use_cases.user.create_user import (
    CreateUserUseCase,
    CreateUserCommand
)
from myproject.application.exceptions import UserAlreadyExistsError
from myproject.domain.entities.user import User
from myproject.domain.value_objects.email import Email


class TestCreateUserUseCase:
    """Tests unitarios de CreateUserUseCase."""

    @pytest.fixture
    def mock_user_repository(self):
        """Mock de UserRepository."""
        repo = Mock()
        repo.exists_with_email.return_value = False
        repo.save.side_effect = lambda user: user
        return repo

    @pytest.fixture
    def mock_email_service(self):
        """Mock de EmailService."""
        return Mock()

    @pytest.fixture
    def use_case(self, mock_user_repository, mock_email_service):
        """Fixture de CreateUserUseCase."""
        return CreateUserUseCase(
            user_repository=mock_user_repository,
            email_service=mock_email_service
        )

    def test_execute_creates_and_saves_user(self, use_case, mock_user_repository):
        """El usuario se crea y se guarda."""
        # Arrange
        command = CreateUserCommand(
            email="test@example.com",
            name="John Doe"
        )

        # Act
        result = use_case.execute(command)

        # Assert
        assert result.email == "test@example.com"
        assert result.name == "John Doe"
        mock_user_repository.save.assert_called_once()

    def test_execute_sends_welcome_email(self, use_case, mock_email_service):
        """Se envía el email de bienvenida."""
        # Arrange
        command = CreateUserCommand(
            email="test@example.com",
            name="John Doe",
            send_welcome_email=True
        )

        # Act
        use_case.execute(command)

        # Assert
        mock_email_service.send_welcome_email.assert_called_once_with(
            "test@example.com",
            "John Doe"
        )

    def test_execute_with_existing_email_raises_error(
        self,
        use_case,
        mock_user_repository
    ):
        """Crear con un email existente lanza un error."""
        # Arrange
        mock_user_repository.exists_with_email.return_value = True
        command = CreateUserCommand(
            email="existing@example.com",
            name="John Doe"
        )

        # Act & Assert
        with pytest.raises(UserAlreadyExistsError):
            use_case.execute(command)

        mock_user_repository.save.assert_not_called()

    def test_execute_with_invalid_email_raises_error(self, use_case):
        """Creación con un email no válido."""
        # Arrange
        command = CreateUserCommand(
            email="invalid-email",
            name="John Doe"
        )

        # Act & Assert
        with pytest.raises(ValueError, match="Invalid email"):
            use_case.execute(command)
```

## Tests de integración

### Principios

- **Componentes reales**: BD real, Redis real, etc.
- **Aislamiento por test**: Cada test tiene su propia BD/estado
- **Más lentos**: Aceptable porque son menos numerosos

### Fixtures básicas

```python
# tests/conftest.py
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from testcontainers.postgres import PostgresContainer

from myproject.infrastructure.database.base import Base


@pytest.fixture(scope="session")
def postgres_container():
    """Contenedor PostgreSQL para los tests."""
    with PostgresContainer("postgres:16") as postgres:
        yield postgres


@pytest.fixture(scope="session")
def engine(postgres_container):
    """Engine SQLAlchemy para los tests."""
    engine = create_engine(postgres_container.get_connection_url())
    Base.metadata.create_all(engine)
    yield engine
    Base.metadata.drop_all(engine)


@pytest.fixture
def db_session(engine) -> Session:
    """Sesión de BD para cada test."""
    SessionLocal = sessionmaker(bind=engine)
    session = SessionLocal()

    yield session

    session.rollback()
    session.close()
```

### Ejemplo: Test de repositorio

```python
# tests/integration/database/test_user_repository.py
import pytest
from uuid import uuid4

from myproject.domain.entities.user import User
from myproject.domain.value_objects.email import Email
from myproject.infrastructure.database.repositories.user_repository_impl import (
    UserRepositoryImpl
)


class TestUserRepositoryImpl:
    """Tests de integración de UserRepositoryImpl."""

    @pytest.fixture
    def repository(self, db_session):
        """Fixture del repositorio."""
        return UserRepositoryImpl(db_session)

    def test_save_user_persists_to_database(self, repository, db_session):
        """save persiste en la BD."""
        # Arrange
        user = User(
            id=uuid4(),
            email=Email("test@example.com"),
            name="John Doe"
        )

        # Act
        saved_user = repository.save(user)

        # Assert
        db_session.commit()  # Commit para verificar la persistencia
        found_user = repository.find_by_id(saved_user.id)
        assert found_user is not None
        assert found_user.email.value == "test@example.com"
        assert found_user.name == "John Doe"

    def test_find_by_email_returns_user(self, repository):
        """Búsqueda por email."""
        # Arrange
        email = Email("test@example.com")
        user = User(id=uuid4(), email=email, name="John Doe")
        repository.save(user)

        # Act
        found_user = repository.find_by_email(email)

        # Assert
        assert found_user is not None
        assert found_user.email == email

    def test_find_by_email_returns_none_if_not_found(self, repository):
        """La búsqueda devuelve None si no se encuentra."""
        # Act
        found_user = repository.find_by_email(Email("notfound@example.com"))

        # Assert
        assert found_user is None

    def test_exists_with_email_returns_true_if_exists(self, repository):
        """exists devuelve True si el email existe."""
        # Arrange
        email = Email("test@example.com")
        user = User(id=uuid4(), email=email, name="John Doe")
        repository.save(user)

        # Act
        exists = repository.exists_with_email(email)

        # Assert
        assert exists is True

    def test_delete_user_removes_from_database(self, repository):
        """La eliminación lo quita de la BD."""
        # Arrange
        user = User(id=uuid4(), email=Email("test@example.com"), name="John")
        saved_user = repository.save(user)

        # Act
        repository.delete(saved_user.id)

        # Assert
        found_user = repository.find_by_id(saved_user.id)
        assert found_user is None
```

### Ejemplo: Test de API

```python
# tests/integration/api/test_users_routes.py
import pytest
from fastapi.testclient import TestClient

from myproject.infrastructure.api.main import app


@pytest.fixture
def client():
    """Cliente de test de FastAPI."""
    return TestClient(app)


class TestUsersRoutes:
    """Tests de integración de las rutas de usuarios."""

    def test_create_user_returns_201(self, client, db_session):
        """Crear un usuario devuelve 201."""
        # Arrange
        payload = {
            "email": "test@example.com",
            "name": "John Doe",
            "send_welcome_email": False
        }

        # Act
        response = client.post("/users/", json=payload)

        # Assert
        assert response.status_code == 201
        data = response.json()
        assert data["email"] == "test@example.com"
        assert data["name"] == "John Doe"
        assert "id" in data

    def test_create_user_with_invalid_email_returns_400(self, client):
        """Crear con un email no válido devuelve 400."""
        # Arrange
        payload = {
            "email": "invalid",
            "name": "John Doe"
        }

        # Act
        response = client.post("/users/", json=payload)

        # Assert
        assert response.status_code == 400

    def test_create_user_with_existing_email_returns_409(self, client):
        """Crear con un email existente devuelve 409."""
        # Arrange
        payload = {"email": "test@example.com", "name": "John Doe"}
        client.post("/users/", json=payload)  # Primer usuario

        # Act
        response = client.post("/users/", json=payload)  # Duplicado

        # Assert
        assert response.status_code == 409
```

## Tests end-to-end

```python
# tests/e2e/test_order_flow.py
import pytest
from fastapi.testclient import TestClient


@pytest.mark.e2e
class TestOrderFlow:
    """Tests E2E del flujo completo de pedido."""

    def test_complete_order_flow(self, client, db_session):
        """Flujo completo: crear usuario → crear pedido → pagar → comprobar email."""
        # 1. Crear un usuario
        user_response = client.post("/users/", json={
            "email": "customer@example.com",
            "name": "Customer"
        })
        assert user_response.status_code == 201
        user_id = user_response.json()["id"]

        # 2. Crear un pedido
        order_response = client.post("/orders/", json={
            "user_id": user_id,
            "items": [
                {"product_id": 1, "quantity": 2},
                {"product_id": 2, "quantity": 1}
            ]
        })
        assert order_response.status_code == 201
        order_id = order_response.json()["id"]

        # 3. Pagar el pedido
        payment_response = client.post(f"/orders/{order_id}/pay", json={
            "payment_method": "card",
            "card_token": "tok_visa"
        })
        assert payment_response.status_code == 200

        # 4. Comprobar que se envió el email de confirmación
        # (comprobar en la BD o con un servicio de email simulado)
        emails = client.get(f"/internal/emails?user_id={user_id}")
        assert len(emails.json()) == 2  # Welcome + Order confirmation
```

## Fixtures avanzadas

```python
# tests/conftest.py
import pytest
from typing import Generator
from uuid import uuid4

from myproject.domain.entities.user import User
from myproject.domain.value_objects.email import Email


@pytest.fixture
def sample_user() -> User:
    """Fixture de usuario de prueba."""
    return User(
        id=uuid4(),
        email=Email("test@example.com"),
        name="Test User"
    )


@pytest.fixture
def sample_users(db_session) -> Generator[list[User], None, None]:
    """Fixture para varios usuarios."""
    users = [
        User(id=uuid4(), email=Email(f"user{i}@example.com"), name=f"User {i}")
        for i in range(5)
    ]

    for user in users:
        db_session.add(user)
    db_session.commit()

    yield users

    # Limpieza
    for user in users:
        db_session.delete(user)
    db_session.commit()
```

### Alcances de las fixtures

```python
# conftest.py
import pytest


@pytest.fixture(scope="function")  # Por defecto: se recrea en cada test
def user():
    """Un usuario nuevo por test."""
    return User(email="test@example.com", name="Test")


@pytest.fixture(scope="class")  # Una vez por clase de test
def database():
    """Base de datos preparada una vez por clase."""
    db = setup_database()
    yield db
    teardown_database(db)


@pytest.fixture(scope="module")  # Una vez por módulo
def app():
    """Aplicación inicializada una vez por módulo."""
    return create_app()


@pytest.fixture(scope="session")  # Una vez por sesión de test
def config():
    """Configuración cargada una vez para toda la sesión."""
    return load_config()
```

### Factorías de fixtures

```python
# conftest.py
from collections.abc import Callable

import pytest


@pytest.fixture
def user_factory() -> Callable[..., User]:
    """Factoría de usuarios con datos personalizados."""
    def _create_user(email: str = "test@example.com", name: str = "Test") -> User:
        return User(email=email, name=name)
    return _create_user


# Uso en un test
def test_something(user_factory):
    user1 = user_factory()
    user2 = user_factory(email="other@example.com")
    assert user1.email != user2.email
```

## Tests asíncronos

```python
import pytest


@pytest.mark.asyncio
async def test_async_function():
    """Prueba una función asíncrona."""
    result = await some_async_function()
    assert result == expected
```

## Cobertura

```bash
# Lanzar con cobertura
pytest --cov=src --cov-report=html --cov-report=term-missing

# Abrir el informe HTML
open htmlcov/index.html
```

Cobertura objetivo:
- **Capa de dominio**: > 95 %
- **Capa de aplicación**: > 90 %
- **Capa de infraestructura**: > 80 %
- **Global**: > 80 %

## Comandos de test

```bash
# Todos los tests
pytest

# Solo tests unitarios
pytest tests/unit/ -m unit

# Tests de integración
pytest tests/integration/ -m integration

# Tests E2E
pytest tests/e2e/ -m e2e

# Un test concreto
pytest tests/unit/domain/entities/test_user.py::TestUser::test_create_user

# Con cobertura
pytest --cov=src --cov-report=html

# Modo watch (pytest-watch)
ptw

# En paralelo (pytest-xdist)
pytest -n auto

# Modo detallado
pytest -vv

# Parar en el primer fallo
pytest -x

# Ver los print
pytest -s
```

## Checklist de tests

- [ ] Tests unitarios para todas las entidades
- [ ] Tests unitarios para todos los casos de uso
- [ ] Tests de integración para todos los repositorios
- [ ] Tests de integración para todas las rutas de la API
- [ ] Tests E2E para los flujos críticos
- [ ] Cobertura > 80% (> 95% dominio)
- [ ] Todos los tests pasan
- [ ] Tests rápidos (< 1 minuto los unitarios)
- [ ] Fixtures bien organizadas
- [ ] Mocks para las dependencias externas
