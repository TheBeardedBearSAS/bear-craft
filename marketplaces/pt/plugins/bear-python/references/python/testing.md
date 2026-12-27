# Estratégia de testes em Python

## Filosofia de testes

1. **Testes são documentação**: mostram como o código é usado
2. **TDD**: escrever os testes antes do código
3. **Cobertura > 80 %**: mínimo exigido
4. **Testes rápidos**: unitários < 100 ms

## Pirâmide de testes

```
            /\
           /E2E\         (Poucos, lentos, frágeis)
          /------\
         /  Integr. \      (Alguns, médios)
        /------------\
       /   Unitários    \   (Muitos, rápidos, estáveis)
      /----------------\
```

- **Testes unitários (70%)**: Rápidos, isolados, numerosos
- **Testes de integração (20%)**: Componentes reais, velocidade média
- **Testes E2E (10%)**: Fluxos completos, lentos, frágeis

## pytest - Configuração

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

### Estrutura dos testes

```
tests/
├── conftest.py              # Fixtures globais
├── unit/                    # Testes unitários
│   ├── conftest.py          # Fixtures dos testes unitários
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
├── integration/             # Testes de integração
│   ├── conftest.py
│   ├── database/
│   │   └── test_user_repository.py
│   ├── api/
│   │   └── test_users_routes.py
│   └── external/
│       └── test_stripe_payment.py
└── e2e/                     # Testes end-to-end
    ├── conftest.py
    └── test_order_flow.py
```

## Testes unitários

### Princípios

- **Isolamento total**: Nenhuma dependência externa (banco, API, arquivos)
- **Rápidos**: < 100ms por teste
- **Determinísticos**: Mesmo resultado em cada execução
- **Independentes**: Podem ser executados em qualquer ordem

### Exemplo: Teste de entidade

```python
# tests/unit/domain/entities/test_user.py
import pytest
from datetime import datetime
from uuid import uuid4

from myproject.domain.entities.user import User
from myproject.domain.value_objects.email import Email


class TestUser:
    """Testes unitários da entidade User."""

    def test_create_user_with_valid_data(self):
        """Teste de criação de um usuário válido."""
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
        """A criação com nome vazio lança um erro."""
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
        """A ativação muda o status."""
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
        """Ativar um usuário já ativo lança um erro."""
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
        """Igualdade baseada no ID."""
        # Arrange
        user_id = uuid4()
        user1 = User(id=user_id, email=Email("test@example.com"), name="John")
        user2 = User(id=user_id, email=Email("other@example.com"), name="Jane")
        user3 = User(id=uuid4(), email=Email("test@example.com"), name="John")

        # Assert
        assert user1 == user2  # Mesmo ID
        assert user1 != user3  # ID diferente
```

### Exemplo: Teste de Value Object

```python
# tests/unit/domain/value_objects/test_email.py
import pytest

from myproject.domain.value_objects.email import Email


class TestEmail:
    """Testes unitários do value object Email."""

    @pytest.mark.parametrize("email_str", [
        "test@example.com",
        "user+tag@example.co.uk",
        "name.surname@subdomain.example.com",
    ])
    def test_create_email_with_valid_address(self, email_str):
        """Criação com endereços válidos."""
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
        """Criação com endereços inválidos."""
        with pytest.raises(ValueError, match="Invalid email"):
            Email(invalid_email)

    def test_email_normalization(self):
        """Normalização do email."""
        email = Email("Test@EXAMPLE.com")
        assert email.value == "test@example.com"

    def test_email_domain_property(self):
        """Extração do domínio."""
        email = Email("test@example.com")
        assert email.domain == "example.com"

    def test_email_equality(self):
        """Igualdade de dois emails."""
        email1 = Email("test@example.com")
        email2 = Email("test@example.com")
        email3 = Email("other@example.com")

        assert email1 == email2
        assert email1 != email3

    def test_email_is_immutable(self):
        """Imutabilidade do email."""
        email = Email("test@example.com")

        with pytest.raises(AttributeError):
            email.value = "other@example.com"
```

### Exemplo: Teste de serviço com mocks

```python
# tests/unit/domain/services/test_pricing_service.py
import pytest
from decimal import Decimal
from unittest.mock import Mock

from myproject.domain.services.pricing_service import PricingService
from myproject.domain.entities.order import Order, OrderItem
from myproject.domain.value_objects.money import Money


class TestPricingService:
    """Testes unitários de PricingService."""

    @pytest.fixture
    def mock_discount_rule(self):
        """Fixture de uma regra de desconto simulada."""
        rule = Mock()
        rule.applies_to.return_value = False
        rule.calculate_discount.return_value = Money(Decimal("0"), "EUR")
        return rule

    @pytest.fixture
    def pricing_service(self, mock_discount_rule):
        """Fixture de PricingService."""
        return PricingService(discount_rules=[mock_discount_rule])

    def test_calculate_total_without_discount(self, pricing_service):
        """Cálculo do total sem desconto."""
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
        """Cálculo do total com desconto."""
        # Arrange
        order = Order(
            items=[OrderItem(name="Item", unit_price=Money(Decimal("100"), "EUR"), quantity=1)],
            tax_rate=Decimal("0.20")
        )

        # Configurar o mock para aplicar um desconto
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

### Exemplo: Teste de caso de uso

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
    """Testes unitários de CreateUserUseCase."""

    @pytest.fixture
    def mock_user_repository(self):
        """Mock do UserRepository."""
        repo = Mock()
        repo.exists_with_email.return_value = False
        repo.save.side_effect = lambda user: user
        return repo

    @pytest.fixture
    def mock_email_service(self):
        """Mock do EmailService."""
        return Mock()

    @pytest.fixture
    def use_case(self, mock_user_repository, mock_email_service):
        """Fixture de CreateUserUseCase."""
        return CreateUserUseCase(
            user_repository=mock_user_repository,
            email_service=mock_email_service
        )

    def test_execute_creates_and_saves_user(self, use_case, mock_user_repository):
        """O usuário é criado e salvo."""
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
        """O email de boas-vindas é enviado."""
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
        """Criar com email existente lança um erro."""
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
        """Criação com email inválido."""
        # Arrange
        command = CreateUserCommand(
            email="invalid-email",
            name="John Doe"
        )

        # Act & Assert
        with pytest.raises(ValueError, match="Invalid email"):
            use_case.execute(command)
```

## Testes de integração

### Princípios

- **Componentes reais**: banco real, Redis real etc.
- **Isolamento por teste**: Cada teste tem seu próprio banco/estado
- **Mais lentos**: Aceitável porque são menos numerosos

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
    """Contêiner PostgreSQL para os testes."""
    with PostgresContainer("postgres:16") as postgres:
        yield postgres


@pytest.fixture(scope="session")
def engine(postgres_container):
    """Engine SQLAlchemy para testes."""
    engine = create_engine(postgres_container.get_connection_url())
    Base.metadata.create_all(engine)
    yield engine
    Base.metadata.drop_all(engine)


@pytest.fixture
def db_session(engine) -> Session:
    """Sessão do banco para cada teste."""
    SessionLocal = sessionmaker(bind=engine)
    session = SessionLocal()

    yield session

    session.rollback()
    session.close()
```

### Exemplo: Teste de repositório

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
    """Testes de integração de UserRepositoryImpl."""

    @pytest.fixture
    def repository(self, db_session):
        """Fixture do repositório."""
        return UserRepositoryImpl(db_session)

    def test_save_user_persists_to_database(self, repository, db_session):
        """save persiste no banco."""
        # Arrange
        user = User(
            id=uuid4(),
            email=Email("test@example.com"),
            name="John Doe"
        )

        # Act
        saved_user = repository.save(user)

        # Assert
        db_session.commit()  # Commit para verificar a persistência
        found_user = repository.find_by_id(saved_user.id)
        assert found_user is not None
        assert found_user.email.value == "test@example.com"
        assert found_user.name == "John Doe"

    def test_find_by_email_returns_user(self, repository):
        """Busca por email."""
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
        """A busca retorna None quando não encontra."""
        # Act
        found_user = repository.find_by_email(Email("notfound@example.com"))

        # Assert
        assert found_user is None

    def test_exists_with_email_returns_true_if_exists(self, repository):
        """exists retorna True se o email existir."""
        # Arrange
        email = Email("test@example.com")
        user = User(id=uuid4(), email=email, name="John Doe")
        repository.save(user)

        # Act
        exists = repository.exists_with_email(email)

        # Assert
        assert exists is True

    def test_delete_user_removes_from_database(self, repository):
        """A exclusão remove do banco."""
        # Arrange
        user = User(id=uuid4(), email=Email("test@example.com"), name="John")
        saved_user = repository.save(user)

        # Act
        repository.delete(saved_user.id)

        # Assert
        found_user = repository.find_by_id(saved_user.id)
        assert found_user is None
```

### Exemplo: Teste de API

```python
# tests/integration/api/test_users_routes.py
import pytest
from fastapi.testclient import TestClient

from myproject.infrastructure.api.main import app


@pytest.fixture
def client():
    """Cliente de teste do FastAPI."""
    return TestClient(app)


class TestUsersRoutes:
    """Testes de integração das rotas de usuários."""

    def test_create_user_returns_201(self, client, db_session):
        """Criar um usuário retorna 201."""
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
        """Criar com email inválido retorna 400."""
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
        """Criar com email existente retorna 409."""
        # Arrange
        payload = {"email": "test@example.com", "name": "John Doe"}
        client.post("/users/", json=payload)  # Primeiro usuário

        # Act
        response = client.post("/users/", json=payload)  # Duplicado

        # Assert
        assert response.status_code == 409
```

## Testes end-to-end

```python
# tests/e2e/test_order_flow.py
import pytest
from fastapi.testclient import TestClient


@pytest.mark.e2e
class TestOrderFlow:
    """Testes E2E do fluxo completo de pedido."""

    def test_complete_order_flow(self, client, db_session):
        """Fluxo completo: criar usuário → criar pedido → pagar → verificar email."""
        # 1. Criar um usuário
        user_response = client.post("/users/", json={
            "email": "customer@example.com",
            "name": "Customer"
        })
        assert user_response.status_code == 201
        user_id = user_response.json()["id"]

        # 2. Criar um pedido
        order_response = client.post("/orders/", json={
            "user_id": user_id,
            "items": [
                {"product_id": 1, "quantity": 2},
                {"product_id": 2, "quantity": 1}
            ]
        })
        assert order_response.status_code == 201
        order_id = order_response.json()["id"]

        # 3. Pagar o pedido
        payment_response = client.post(f"/orders/{order_id}/pay", json={
            "payment_method": "card",
            "card_token": "tok_visa"
        })
        assert payment_response.status_code == 200

        # 4. Verificar se o email de confirmação foi enviado
        # (verificar no banco ou com um serviço de email simulado)
        emails = client.get(f"/internal/emails?user_id={user_id}")
        assert len(emails.json()) == 2  # Welcome + Order confirmation
```

## Fixtures avançadas

```python
# tests/conftest.py
import pytest
from typing import Generator
from uuid import uuid4

from myproject.domain.entities.user import User
from myproject.domain.value_objects.email import Email


@pytest.fixture
def sample_user() -> User:
    """Fixture de usuário de teste."""
    return User(
        id=uuid4(),
        email=Email("test@example.com"),
        name="Test User"
    )


@pytest.fixture
def sample_users(db_session) -> Generator[list[User], None, None]:
    """Fixture para vários usuários."""
    users = [
        User(id=uuid4(), email=Email(f"user{i}@example.com"), name=f"User {i}")
        for i in range(5)
    ]

    for user in users:
        db_session.add(user)
    db_session.commit()

    yield users

    # Limpeza
    for user in users:
        db_session.delete(user)
    db_session.commit()
```

### Escopos das fixtures

```python
# conftest.py
import pytest


@pytest.fixture(scope="function")  # Padrão: recriada a cada teste
def user():
    """Um usuário novo por teste."""
    return User(email="test@example.com", name="Test")


@pytest.fixture(scope="class")  # Uma vez por classe de teste
def database():
    """Banco preparado uma vez por classe."""
    db = setup_database()
    yield db
    teardown_database(db)


@pytest.fixture(scope="module")  # Uma vez por módulo
def app():
    """Aplicação inicializada uma vez por módulo."""
    return create_app()


@pytest.fixture(scope="session")  # Uma vez por sessão de testes
def config():
    """Configuração carregada uma vez para toda a sessão."""
    return load_config()
```

### Fábricas de fixtures

```python
# conftest.py
from collections.abc import Callable

import pytest


@pytest.fixture
def user_factory() -> Callable[..., User]:
    """Fábrica de usuários com dados personalizados."""
    def _create_user(email: str = "test@example.com", name: str = "Test") -> User:
        return User(email=email, name=name)
    return _create_user


# Uso em um teste
def test_something(user_factory):
    user1 = user_factory()
    user2 = user_factory(email="other@example.com")
    assert user1.email != user2.email
```

## Testes assíncronos

```python
import pytest


@pytest.mark.asyncio
async def test_async_function():
    """Testa uma função assíncrona."""
    result = await some_async_function()
    assert result == expected
```

## Cobertura

```bash
# Executar com cobertura
pytest --cov=src --cov-report=html --cov-report=term-missing

# Abrir o relatório HTML
open htmlcov/index.html
```

Cobertura pretendida:
- **Camada de domínio**: > 95 %
- **Camada de aplicação**: > 90 %
- **Camada de infraestrutura**: > 80 %
- **Global**: > 80 %

## Comandos de teste

```bash
# Todos os testes
pytest

# Somente testes unitários
pytest tests/unit/ -m unit

# Testes de integração
pytest tests/integration/ -m integration

# Testes E2E
pytest tests/e2e/ -m e2e

# Um teste específico
pytest tests/unit/domain/entities/test_user.py::TestUser::test_create_user

# Com cobertura
pytest --cov=src --cov-report=html

# Modo watch (pytest-watch)
ptw

# Em paralelo (pytest-xdist)
pytest -n auto

# Modo detalhado
pytest -vv

# Parar na primeira falha
pytest -x

# Ver os print
pytest -s
```

## Checklist de testes

- [ ] Testes unitários para todas as entidades
- [ ] Testes unitários para todos os casos de uso
- [ ] Testes de integração para todos os repositórios
- [ ] Testes de integração para todas as rotas da API
- [ ] Testes E2E para os fluxos críticos
- [ ] Cobertura > 80% (> 95% domínio)
- [ ] Todos os testes passam
- [ ] Testes rápidos (< 1 minuto nos unitários)
- [ ] Fixtures bem organizadas
- [ ] Mocks para as dependências externas
