# Python Testing Strategy

## Testing Philosophy

1. **Tests are documentation**: they show how the code is used
2. **TDD**: write the tests before the code
3. **Coverage > 80%**: minimum required
4. **Fast tests**: unit < 100 ms

## Test Pyramid

```
            /\
           /E2E\         (Few, slow, brittle)
          /------\
         /  Integ.  \      (Some, medium)
        /------------\
       /     Unit     \   (Many, fast, stable)
      /----------------\
```

- **Unit tests (70%)**: Fast, isolated, numerous
- **Integration tests (20%)**: Real components, moderately fast
- **E2E tests (10%)**: Complete flows, slow, brittle

## pytest - Configuration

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

### Test Structure

```
tests/
├── conftest.py              # Global fixtures
├── unit/                    # Unit tests
│   ├── conftest.py          # Fixtures for unit tests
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
├── integration/             # Integration tests
│   ├── conftest.py
│   ├── database/
│   │   └── test_user_repository.py
│   ├── api/
│   │   └── test_users_routes.py
│   └── external/
│       └── test_stripe_payment.py
└── e2e/                     # End-to-end tests
    ├── conftest.py
    └── test_order_flow.py
```

## Unit Tests

### Principles

- **Full isolation**: No external dependency (DB, API, files)
- **Fast**: < 100ms per test
- **Deterministic**: Same result on every run
- **Independent**: Can run in any order

### Example: Entity Test

```python
# tests/unit/domain/entities/test_user.py
import pytest
from datetime import datetime
from uuid import uuid4

from myproject.domain.entities.user import User
from myproject.domain.value_objects.email import Email


class TestUser:
    """Unit tests for the User entity."""

    def test_create_user_with_valid_data(self):
        """Test creating a valid user."""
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
        """Test creating with an empty name raises an error."""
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
        """Test activation changes the status."""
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
        """Test activating an already active user raises an error."""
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
        """Test equality based on the ID."""
        # Arrange
        user_id = uuid4()
        user1 = User(id=user_id, email=Email("test@example.com"), name="John")
        user2 = User(id=user_id, email=Email("other@example.com"), name="Jane")
        user3 = User(id=uuid4(), email=Email("test@example.com"), name="John")

        # Assert
        assert user1 == user2  # Same ID
        assert user1 != user3  # Different ID
```

### Example: Value Object Test

```python
# tests/unit/domain/value_objects/test_email.py
import pytest

from myproject.domain.value_objects.email import Email


class TestEmail:
    """Unit tests for the Email value object."""

    @pytest.mark.parametrize("email_str", [
        "test@example.com",
        "user+tag@example.co.uk",
        "name.surname@subdomain.example.com",
    ])
    def test_create_email_with_valid_address(self, email_str):
        """Test creation with valid addresses."""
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
        """Test creation with invalid addresses."""
        with pytest.raises(ValueError, match="Invalid email"):
            Email(invalid_email)

    def test_email_normalization(self):
        """Test email normalization."""
        email = Email("Test@EXAMPLE.com")
        assert email.value == "test@example.com"

    def test_email_domain_property(self):
        """Test domain extraction."""
        email = Email("test@example.com")
        assert email.domain == "example.com"

    def test_email_equality(self):
        """Test equality of two emails."""
        email1 = Email("test@example.com")
        email2 = Email("test@example.com")
        email3 = Email("other@example.com")

        assert email1 == email2
        assert email1 != email3

    def test_email_is_immutable(self):
        """Test email immutability."""
        email = Email("test@example.com")

        with pytest.raises(AttributeError):
            email.value = "other@example.com"
```

### Example: Service Test with Mocks

```python
# tests/unit/domain/services/test_pricing_service.py
import pytest
from decimal import Decimal
from unittest.mock import Mock

from myproject.domain.services.pricing_service import PricingService
from myproject.domain.entities.order import Order, OrderItem
from myproject.domain.value_objects.money import Money


class TestPricingService:
    """Unit tests for PricingService."""

    @pytest.fixture
    def mock_discount_rule(self):
        """Fixture for a mock discount rule."""
        rule = Mock()
        rule.applies_to.return_value = False
        rule.calculate_discount.return_value = Money(Decimal("0"), "EUR")
        return rule

    @pytest.fixture
    def pricing_service(self, mock_discount_rule):
        """Fixture for PricingService."""
        return PricingService(discount_rules=[mock_discount_rule])

    def test_calculate_total_without_discount(self, pricing_service):
        """Test total calculation without discount."""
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
        """Test total calculation with discount."""
        # Arrange
        order = Order(
            items=[OrderItem(name="Item", unit_price=Money(Decimal("100"), "EUR"), quantity=1)],
            tax_rate=Decimal("0.20")
        )

        # Configure the mock to apply a discount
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

### Example: Use Case Test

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
    """Unit tests for CreateUserUseCase."""

    @pytest.fixture
    def mock_user_repository(self):
        """Mock UserRepository."""
        repo = Mock()
        repo.exists_with_email.return_value = False
        repo.save.side_effect = lambda user: user
        return repo

    @pytest.fixture
    def mock_email_service(self):
        """Mock EmailService."""
        return Mock()

    @pytest.fixture
    def use_case(self, mock_user_repository, mock_email_service):
        """CreateUserUseCase fixture."""
        return CreateUserUseCase(
            user_repository=mock_user_repository,
            email_service=mock_email_service
        )

    def test_execute_creates_and_saves_user(self, use_case, mock_user_repository):
        """Test the user is created and saved."""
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
        """Test the welcome email is sent."""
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
        """Test creating with an existing email raises an error."""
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
        """Test creating with an invalid email."""
        # Arrange
        command = CreateUserCommand(
            email="invalid-email",
            name="John Doe"
        )

        # Act & Assert
        with pytest.raises(ValueError, match="Invalid email"):
            use_case.execute(command)
```

## Integration Tests

### Principles

- **Real components**: real DB, real Redis, etc.
- **Isolation per test**: Each test has its own DB/state
- **Slower**: Acceptable because there are fewer of them

### Base Fixtures

```python
# tests/conftest.py
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from testcontainers.postgres import PostgresContainer

from myproject.infrastructure.database.base import Base


@pytest.fixture(scope="session")
def postgres_container():
    """PostgreSQL container for the tests."""
    with PostgresContainer("postgres:16") as postgres:
        yield postgres


@pytest.fixture(scope="session")
def engine(postgres_container):
    """SQLAlchemy engine for tests."""
    engine = create_engine(postgres_container.get_connection_url())
    Base.metadata.create_all(engine)
    yield engine
    Base.metadata.drop_all(engine)


@pytest.fixture
def db_session(engine) -> Session:
    """DB session for each test."""
    SessionLocal = sessionmaker(bind=engine)
    session = SessionLocal()

    yield session

    session.rollback()
    session.close()
```

### Example: Repository Test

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
    """Integration tests for UserRepositoryImpl."""

    @pytest.fixture
    def repository(self, db_session):
        """Repository fixture."""
        return UserRepositoryImpl(db_session)

    def test_save_user_persists_to_database(self, repository, db_session):
        """Test save persists to the DB."""
        # Arrange
        user = User(
            id=uuid4(),
            email=Email("test@example.com"),
            name="John Doe"
        )

        # Act
        saved_user = repository.save(user)

        # Assert
        db_session.commit()  # Commit to check persistence
        found_user = repository.find_by_id(saved_user.id)
        assert found_user is not None
        assert found_user.email.value == "test@example.com"
        assert found_user.name == "John Doe"

    def test_find_by_email_returns_user(self, repository):
        """Test lookup by email."""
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
        """Test lookup returns None when not found."""
        # Act
        found_user = repository.find_by_email(Email("notfound@example.com"))

        # Assert
        assert found_user is None

    def test_exists_with_email_returns_true_if_exists(self, repository):
        """Test exists returns True when the email exists."""
        # Arrange
        email = Email("test@example.com")
        user = User(id=uuid4(), email=email, name="John Doe")
        repository.save(user)

        # Act
        exists = repository.exists_with_email(email)

        # Assert
        assert exists is True

    def test_delete_user_removes_from_database(self, repository):
        """Test deletion removes it from the DB."""
        # Arrange
        user = User(id=uuid4(), email=Email("test@example.com"), name="John")
        saved_user = repository.save(user)

        # Act
        repository.delete(saved_user.id)

        # Assert
        found_user = repository.find_by_id(saved_user.id)
        assert found_user is None
```

### Example: API Test

```python
# tests/integration/api/test_users_routes.py
import pytest
from fastapi.testclient import TestClient

from myproject.infrastructure.api.main import app


@pytest.fixture
def client():
    """FastAPI test client."""
    return TestClient(app)


class TestUsersRoutes:
    """Integration tests for the users routes."""

    def test_create_user_returns_201(self, client, db_session):
        """Test creating a user returns 201."""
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
        """Test creating with an invalid email returns 400."""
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
        """Test creating with an existing email returns 409."""
        # Arrange
        payload = {"email": "test@example.com", "name": "John Doe"}
        client.post("/users/", json=payload)  # First user

        # Act
        response = client.post("/users/", json=payload)  # Duplicate

        # Assert
        assert response.status_code == 409
```

## End-to-End Tests

```python
# tests/e2e/test_order_flow.py
import pytest
from fastapi.testclient import TestClient


@pytest.mark.e2e
class TestOrderFlow:
    """E2E tests for the complete order flow."""

    def test_complete_order_flow(self, client, db_session):
        """Test the full flow: create user → create order → pay → check email."""
        # 1. Create a user
        user_response = client.post("/users/", json={
            "email": "customer@example.com",
            "name": "Customer"
        })
        assert user_response.status_code == 201
        user_id = user_response.json()["id"]

        # 2. Create an order
        order_response = client.post("/orders/", json={
            "user_id": user_id,
            "items": [
                {"product_id": 1, "quantity": 2},
                {"product_id": 2, "quantity": 1}
            ]
        })
        assert order_response.status_code == 201
        order_id = order_response.json()["id"]

        # 3. Pay the order
        payment_response = client.post(f"/orders/{order_id}/pay", json={
            "payment_method": "card",
            "card_token": "tok_visa"
        })
        assert payment_response.status_code == 200

        # 4. Check the confirmation email was sent
        # (check in the DB or with a mock email service)
        emails = client.get(f"/internal/emails?user_id={user_id}")
        assert len(emails.json()) == 2  # Welcome + Order confirmation
```

## Advanced Fixtures

```python
# tests/conftest.py
import pytest
from typing import Generator
from uuid import uuid4

from myproject.domain.entities.user import User
from myproject.domain.value_objects.email import Email


@pytest.fixture
def sample_user() -> User:
    """Test user fixture."""
    return User(
        id=uuid4(),
        email=Email("test@example.com"),
        name="Test User"
    )


@pytest.fixture
def sample_users(db_session) -> Generator[list[User], None, None]:
    """Fixture for several users."""
    users = [
        User(id=uuid4(), email=Email(f"user{i}@example.com"), name=f"User {i}")
        for i in range(5)
    ]

    for user in users:
        db_session.add(user)
    db_session.commit()

    yield users

    # Cleanup
    for user in users:
        db_session.delete(user)
    db_session.commit()
```

### Fixture Scopes

```python
# conftest.py
import pytest


@pytest.fixture(scope="function")  # Default: recreated for each test
def user():
    """A new user per test."""
    return User(email="test@example.com", name="Test")


@pytest.fixture(scope="class")  # Once per test class
def database():
    """Database prepared once per class."""
    db = setup_database()
    yield db
    teardown_database(db)


@pytest.fixture(scope="module")  # Once per module
def app():
    """Application initialized once per module."""
    return create_app()


@pytest.fixture(scope="session")  # Once per test session
def config():
    """Configuration loaded once for the whole session."""
    return load_config()
```

### Fixture Factories

```python
# conftest.py
from collections.abc import Callable

import pytest


@pytest.fixture
def user_factory() -> Callable[..., User]:
    """Factory for users with custom data."""
    def _create_user(email: str = "test@example.com", name: str = "Test") -> User:
        return User(email=email, name=name)
    return _create_user


# Usage in a test
def test_something(user_factory):
    user1 = user_factory()
    user2 = user_factory(email="other@example.com")
    assert user1.email != user2.email
```

## Async Tests

```python
import pytest


@pytest.mark.asyncio
async def test_async_function():
    """Tests an async function."""
    result = await some_async_function()
    assert result == expected
```

## Coverage

```bash
# Run with coverage
pytest --cov=src --cov-report=html --cov-report=term-missing

# Open the HTML report
open htmlcov/index.html
```

Target coverage:
- **Domain layer**: > 95%
- **Application layer**: > 90%
- **Infrastructure layer**: > 80%
- **Global**: > 80%

## Test Commands

```bash
# All tests
pytest

# Unit tests only
pytest tests/unit/ -m unit

# Integration tests
pytest tests/integration/ -m integration

# E2E tests
pytest tests/e2e/ -m e2e

# A specific test
pytest tests/unit/domain/entities/test_user.py::TestUser::test_create_user

# With coverage
pytest --cov=src --cov-report=html

# Watch mode (pytest-watch)
ptw

# Parallel (pytest-xdist)
pytest -n auto

# Verbose
pytest -vv

# Stop at the first failure
pytest -x

# Show print statements
pytest -s
```

## Test Checklist

- [ ] Unit tests for all entities
- [ ] Unit tests for all use cases
- [ ] Integration tests for all repositories
- [ ] Integration tests for all API routes
- [ ] E2E tests for critical flows
- [ ] Coverage > 80% (> 95% domain)
- [ ] All tests pass
- [ ] Fast tests (< 1 minute for unit tests)
- [ ] Well organized fixtures
- [ ] Mocks for external dependencies
