# Teststrategie für Python

## Testphilosophie

1. **Tests sind Dokumentation**: Sie zeigen, wie der Code verwendet wird
2. **TDD**: Die Tests vor dem Code schreiben
3. **Abdeckung > 80 %**: Mindestanforderung
4. **Schnelle Tests**: Unit-Tests < 100 ms

## Testpyramide

```
            /\
           /E2E\         (Wenige, langsam, fragil)
          /------\
         /  Integr. \      (Einige, mittel)
        /------------\
       /     Unit     \   (Viele, schnell, stabil)
      /----------------\
```

- **Unit-Tests (70%)**: Schnell, isoliert, zahlreich
- **Integrationstests (20%)**: Echte Komponenten, mäßig schnell
- **E2E-Tests (10%)**: Vollständige Abläufe, langsam, fragil

## pytest - Konfiguration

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

### Aufbau der Tests

```
tests/
├── conftest.py              # Globale Fixtures
├── unit/                    # Unit-Tests
│   ├── conftest.py          # Fixtures für Unit-Tests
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
├── integration/             # Integrationstests
│   ├── conftest.py
│   ├── database/
│   │   └── test_user_repository.py
│   ├── api/
│   │   └── test_users_routes.py
│   └── external/
│       └── test_stripe_payment.py
└── e2e/                     # End-to-End-Tests
    ├── conftest.py
    └── test_order_flow.py
```

## Unit-Tests

### Grundsätze

- **Vollständige Isolation**: Keine externe Abhängigkeit (DB, API, Dateien)
- **Schnell**: < 100ms pro Test
- **Deterministisch**: Gleiches Ergebnis bei jedem Lauf
- **Unabhängig**: In beliebiger Reihenfolge ausführbar

### Beispiel: Test einer Entität

```python
# tests/unit/domain/entities/test_user.py
import pytest
from datetime import datetime
from uuid import uuid4

from myproject.domain.entities.user import User
from myproject.domain.value_objects.email import Email


class TestUser:
    """Unit-Tests für die Entität User."""

    def test_create_user_with_valid_data(self):
        """Anlegen eines gültigen Benutzers."""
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
        """Anlegen mit leerem Namen löst einen Fehler aus."""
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
        """Die Aktivierung ändert den Status."""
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
        """Das Aktivieren eines bereits aktiven Benutzers löst einen Fehler aus."""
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
        """Gleichheit auf Basis der ID."""
        # Arrange
        user_id = uuid4()
        user1 = User(id=user_id, email=Email("test@example.com"), name="John")
        user2 = User(id=user_id, email=Email("other@example.com"), name="Jane")
        user3 = User(id=uuid4(), email=Email("test@example.com"), name="John")

        # Assert
        assert user1 == user2  # Gleiche ID
        assert user1 != user3  # Andere ID
```

### Beispiel: Test eines Value Object

```python
# tests/unit/domain/value_objects/test_email.py
import pytest

from myproject.domain.value_objects.email import Email


class TestEmail:
    """Unit-Tests für das Value Object Email."""

    @pytest.mark.parametrize("email_str", [
        "test@example.com",
        "user+tag@example.co.uk",
        "name.surname@subdomain.example.com",
    ])
    def test_create_email_with_valid_address(self, email_str):
        """Erzeugen mit gültigen Adressen."""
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
        """Erzeugen mit ungültigen Adressen."""
        with pytest.raises(ValueError, match="Invalid email"):
            Email(invalid_email)

    def test_email_normalization(self):
        """Normalisierung der E-Mail."""
        email = Email("Test@EXAMPLE.com")
        assert email.value == "test@example.com"

    def test_email_domain_property(self):
        """Auslesen der Domain."""
        email = Email("test@example.com")
        assert email.domain == "example.com"

    def test_email_equality(self):
        """Gleichheit zweier E-Mails."""
        email1 = Email("test@example.com")
        email2 = Email("test@example.com")
        email3 = Email("other@example.com")

        assert email1 == email2
        assert email1 != email3

    def test_email_is_immutable(self):
        """Unveränderlichkeit der E-Mail."""
        email = Email("test@example.com")

        with pytest.raises(AttributeError):
            email.value = "other@example.com"
```

### Beispiel: Test eines Service mit Mocks

```python
# tests/unit/domain/services/test_pricing_service.py
import pytest
from decimal import Decimal
from unittest.mock import Mock

from myproject.domain.services.pricing_service import PricingService
from myproject.domain.entities.order import Order, OrderItem
from myproject.domain.value_objects.money import Money


class TestPricingService:
    """Unit-Tests für PricingService."""

    @pytest.fixture
    def mock_discount_rule(self):
        """Fixture für eine simulierte Rabattregel."""
        rule = Mock()
        rule.applies_to.return_value = False
        rule.calculate_discount.return_value = Money(Decimal("0"), "EUR")
        return rule

    @pytest.fixture
    def pricing_service(self, mock_discount_rule):
        """Fixture für PricingService."""
        return PricingService(discount_rules=[mock_discount_rule])

    def test_calculate_total_without_discount(self, pricing_service):
        """Berechnung der Summe ohne Rabatt."""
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
        """Berechnung der Summe mit Rabatt."""
        # Arrange
        order = Order(
            items=[OrderItem(name="Item", unit_price=Money(Decimal("100"), "EUR"), quantity=1)],
            tax_rate=Decimal("0.20")
        )

        # Mock so einrichten, dass er einen Rabatt anwendet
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

### Beispiel: Test eines Use Case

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
    """Unit-Tests für CreateUserUseCase."""

    @pytest.fixture
    def mock_user_repository(self):
        """Mock des UserRepository."""
        repo = Mock()
        repo.exists_with_email.return_value = False
        repo.save.side_effect = lambda user: user
        return repo

    @pytest.fixture
    def mock_email_service(self):
        """Mock des EmailService."""
        return Mock()

    @pytest.fixture
    def use_case(self, mock_user_repository, mock_email_service):
        """Fixture für CreateUserUseCase."""
        return CreateUserUseCase(
            user_repository=mock_user_repository,
            email_service=mock_email_service
        )

    def test_execute_creates_and_saves_user(self, use_case, mock_user_repository):
        """Der Benutzer wird angelegt und gespeichert."""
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
        """Die Willkommens-E-Mail wird gesendet."""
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
        """Anlegen mit vorhandener E-Mail löst einen Fehler aus."""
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
        """Anlegen mit ungültiger E-Mail."""
        # Arrange
        command = CreateUserCommand(
            email="invalid-email",
            name="John Doe"
        )

        # Act & Assert
        with pytest.raises(ValueError, match="Invalid email"):
            use_case.execute(command)
```

## Integrationstests

### Grundsätze

- **Echte Komponenten**: echte DB, echtes Redis usw.
- **Isolation pro Test**: Jeder Test hat eine eigene DB bzw. einen eigenen Zustand
- **Langsamer**: Vertretbar, weil es weniger sind

### Basis-Fixtures

```python
# tests/conftest.py
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from testcontainers.postgres import PostgresContainer

from myproject.infrastructure.database.base import Base


@pytest.fixture(scope="session")
def postgres_container():
    """PostgreSQL-Container für die Tests."""
    with PostgresContainer("postgres:16") as postgres:
        yield postgres


@pytest.fixture(scope="session")
def engine(postgres_container):
    """SQLAlchemy-Engine für Tests."""
    engine = create_engine(postgres_container.get_connection_url())
    Base.metadata.create_all(engine)
    yield engine
    Base.metadata.drop_all(engine)


@pytest.fixture
def db_session(engine) -> Session:
    """DB-Sitzung für jeden Test."""
    SessionLocal = sessionmaker(bind=engine)
    session = SessionLocal()

    yield session

    session.rollback()
    session.close()
```

### Beispiel: Test eines Repository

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
    """Integrationstests für UserRepositoryImpl."""

    @pytest.fixture
    def repository(self, db_session):
        """Fixture des Repository."""
        return UserRepositoryImpl(db_session)

    def test_save_user_persists_to_database(self, repository, db_session):
        """save schreibt dauerhaft in die DB."""
        # Arrange
        user = User(
            id=uuid4(),
            email=Email("test@example.com"),
            name="John Doe"
        )

        # Act
        saved_user = repository.save(user)

        # Assert
        db_session.commit()  # Commit, um die Persistenz zu prüfen
        found_user = repository.find_by_id(saved_user.id)
        assert found_user is not None
        assert found_user.email.value == "test@example.com"
        assert found_user.name == "John Doe"

    def test_find_by_email_returns_user(self, repository):
        """Suche nach E-Mail."""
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
        """Die Suche liefert None, wenn nichts gefunden wird."""
        # Act
        found_user = repository.find_by_email(Email("notfound@example.com"))

        # Assert
        assert found_user is None

    def test_exists_with_email_returns_true_if_exists(self, repository):
        """exists liefert True, wenn die E-Mail existiert."""
        # Arrange
        email = Email("test@example.com")
        user = User(id=uuid4(), email=email, name="John Doe")
        repository.save(user)

        # Act
        exists = repository.exists_with_email(email)

        # Assert
        assert exists is True

    def test_delete_user_removes_from_database(self, repository):
        """Das Löschen entfernt den Eintrag aus der DB."""
        # Arrange
        user = User(id=uuid4(), email=Email("test@example.com"), name="John")
        saved_user = repository.save(user)

        # Act
        repository.delete(saved_user.id)

        # Assert
        found_user = repository.find_by_id(saved_user.id)
        assert found_user is None
```

### Beispiel: API-Test

```python
# tests/integration/api/test_users_routes.py
import pytest
from fastapi.testclient import TestClient

from myproject.infrastructure.api.main import app


@pytest.fixture
def client():
    """FastAPI-Testclient."""
    return TestClient(app)


class TestUsersRoutes:
    """Integrationstests für die Benutzerrouten."""

    def test_create_user_returns_201(self, client, db_session):
        """Das Anlegen eines Benutzers liefert 201."""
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
        """Anlegen mit ungültiger E-Mail liefert 400."""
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
        """Anlegen mit vorhandener E-Mail liefert 409."""
        # Arrange
        payload = {"email": "test@example.com", "name": "John Doe"}
        client.post("/users/", json=payload)  # Erster Benutzer

        # Act
        response = client.post("/users/", json=payload)  # Duplikat

        # Assert
        assert response.status_code == 409
```

## End-to-End-Tests

```python
# tests/e2e/test_order_flow.py
import pytest
from fastapi.testclient import TestClient


@pytest.mark.e2e
class TestOrderFlow:
    """E2E-Tests für den vollständigen Bestellablauf."""

    def test_complete_order_flow(self, client, db_session):
        """Gesamtablauf: Benutzer anlegen → Bestellung anlegen → bezahlen → E-Mail prüfen."""
        # 1. Benutzer anlegen
        user_response = client.post("/users/", json={
            "email": "customer@example.com",
            "name": "Customer"
        })
        assert user_response.status_code == 201
        user_id = user_response.json()["id"]

        # 2. Bestellung anlegen
        order_response = client.post("/orders/", json={
            "user_id": user_id,
            "items": [
                {"product_id": 1, "quantity": 2},
                {"product_id": 2, "quantity": 1}
            ]
        })
        assert order_response.status_code == 201
        order_id = order_response.json()["id"]

        # 3. Bestellung bezahlen
        payment_response = client.post(f"/orders/{order_id}/pay", json={
            "payment_method": "card",
            "card_token": "tok_visa"
        })
        assert payment_response.status_code == 200

        # 4. Prüfen, dass die Bestätigungs-E-Mail gesendet wurde
        # (in der DB oder über einen simulierten E-Mail-Service prüfen)
        emails = client.get(f"/internal/emails?user_id={user_id}")
        assert len(emails.json()) == 2  # Welcome + Order confirmation
```

## Fortgeschrittene Fixtures

```python
# tests/conftest.py
import pytest
from typing import Generator
from uuid import uuid4

from myproject.domain.entities.user import User
from myproject.domain.value_objects.email import Email


@pytest.fixture
def sample_user() -> User:
    """Fixture für einen Testbenutzer."""
    return User(
        id=uuid4(),
        email=Email("test@example.com"),
        name="Test User"
    )


@pytest.fixture
def sample_users(db_session) -> Generator[list[User], None, None]:
    """Fixture für mehrere Benutzer."""
    users = [
        User(id=uuid4(), email=Email(f"user{i}@example.com"), name=f"User {i}")
        for i in range(5)
    ]

    for user in users:
        db_session.add(user)
    db_session.commit()

    yield users

    # Aufräumen
    for user in users:
        db_session.delete(user)
    db_session.commit()
```

### Geltungsbereiche der Fixtures

```python
# conftest.py
import pytest


@pytest.fixture(scope="function")  # Standard: für jeden Test neu erzeugt
def user():
    """Ein neuer Benutzer pro Test."""
    return User(email="test@example.com", name="Test")


@pytest.fixture(scope="class")  # Einmal pro Testklasse
def database():
    """Datenbank, einmal pro Klasse vorbereitet."""
    db = setup_database()
    yield db
    teardown_database(db)


@pytest.fixture(scope="module")  # Einmal pro Modul
def app():
    """Anwendung, einmal pro Modul initialisiert."""
    return create_app()


@pytest.fixture(scope="session")  # Einmal pro Testsitzung
def config():
    """Konfiguration, einmal für die gesamte Sitzung geladen."""
    return load_config()
```

### Fixture-Factories

```python
# conftest.py
from collections.abc import Callable

import pytest


@pytest.fixture
def user_factory() -> Callable[..., User]:
    """Factory für Benutzer mit eigenen Daten."""
    def _create_user(email: str = "test@example.com", name: str = "Test") -> User:
        return User(email=email, name=name)
    return _create_user


# Verwendung in einem Test
def test_something(user_factory):
    user1 = user_factory()
    user2 = user_factory(email="other@example.com")
    assert user1.email != user2.email
```

## Asynchrone Tests

```python
import pytest


@pytest.mark.asyncio
async def test_async_function():
    """Testet eine asynchrone Funktion."""
    result = await some_async_function()
    assert result == expected
```

## Abdeckung

```bash
# Mit Abdeckung ausführen
pytest --cov=src --cov-report=html --cov-report=term-missing

# HTML-Bericht öffnen
open htmlcov/index.html
```

Angestrebte Abdeckung:
- **Domain-Schicht**: > 95 %
- **Anwendungsschicht**: > 90 %
- **Infrastrukturschicht**: > 80 %
- **Gesamt**: > 80 %

## Testbefehle

```bash
# Alle Tests
pytest

# Nur Unit-Tests
pytest tests/unit/ -m unit

# Integrationstests
pytest tests/integration/ -m integration

# E2E-Tests
pytest tests/e2e/ -m e2e

# Ein bestimmter Test
pytest tests/unit/domain/entities/test_user.py::TestUser::test_create_user

# Mit Abdeckung
pytest --cov=src --cov-report=html

# Watch-Modus (pytest-watch)
ptw

# Parallel (pytest-xdist)
pytest -n auto

# Ausführlich
pytest -vv

# Beim ersten Fehler abbrechen
pytest -x

# print-Ausgaben anzeigen
pytest -s
```

## Checkliste Tests

- [ ] Unit-Tests für alle Entitäten
- [ ] Unit-Tests für alle Use Cases
- [ ] Integrationstests für alle Repositories
- [ ] Integrationstests für alle API-Routen
- [ ] E2E-Tests für die kritischen Abläufe
- [ ] Abdeckung > 80% (> 95% Domain)
- [ ] Alle Tests bestehen
- [ ] Schnelle Tests (< 1 Minute für Unit-Tests)
- [ ] Gut organisierte Fixtures
- [ ] Mocks für externe Abhängigkeiten
