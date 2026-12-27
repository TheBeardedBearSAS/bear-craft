# Template: Padrão Repository

## Padrão Repository

O padrão Repository:
- Abstrai o acesso aos dados
- Separa o domínio da infraestrutura
- Permite trocar de banco sem afetar o domínio
- Facilita os testes (mocks)

## Estrutura

1. **Interface (Protocol)** em `domain/repositories/`
2. **Implementação** em `infrastructure/database/repositories/`
3. **Modelo ORM** em `infrastructure/database/models/`

## Template: Interface (Domain)

```python
# src/myproject/domain/repositories/[entity]_repository.py
"""Interface do repositório de [Entity]."""

from typing import Protocol
from uuid import UUID

from myproject.domain.entities.[entity] import [Entity]


class [Entity]Repository(Protocol):
    """
    Port (interface) do repositório [Entity].

    O domínio define o contrato; a infraestrutura fornece a implementação.
    Usa Protocol (PEP 544) para subtipagem estrutural.

    Esta interface define todas as operações de persistência
    da entidade [Entity].
    """

    def save(self, entity: [Entity]) -> [Entity]:
        """
        Salva uma [entity].

        Cria uma nova [entity] ou atualiza uma existente.

        Args:
            entity: A [entity] a salvar

        Returns:
            A [entity] salva (com ID gerado, se nova)

        Raises:
            RepositoryError: Se o salvamento falhar
        """
        ...

    def find_by_id(self, entity_id: UUID) -> [Entity] | None:
        """
        Busca uma [entity] pelo ID.

        Args:
            entity_id: O ID da [entity]

        Returns:
            A [entity] encontrada ou None
        """
        ...

    def find_all(self) -> list[[Entity]]:
        """
        Retorna todas as [entities].

        Returns:
            Lista de todas as [entities]
        """
        ...

    def delete(self, entity_id: UUID) -> None:
        """
        Exclui uma [entity].

        Args:
            entity_id: O ID da [entity] a excluir

        Raises:
            RepositoryError: Se a exclusão falhar
            [Entity]NotFoundError: Se a [entity] não existir
        """
        ...

    # Métodos de busca específicos
    def find_by_[attribute](self, [attribute]: Type) -> [Entity] | None:
        """
        Busca uma [entity] por [attribute].

        Args:
            [attribute]: O valor de [attribute]

        Returns:
            A [entity] encontrada ou None
        """
        ...

    def find_all_by_[criteria](self, [criteria]: Type) -> list[[Entity]]:
        """
        Busca todas as [entities] que atendem a [criteria].

        Args:
            [criteria]: O critério de busca

        Returns:
            Lista das [entities] encontradas
        """
        ...

    def exists_with_[attribute](self, [attribute]: Type) -> bool:
        """
        Verifica se existe uma [entity] com [attribute].

        Args:
            [attribute]: O valor de [attribute]

        Returns:
            True se existir uma [entity]
        """
        ...

    def count(self) -> int:
        """
        Conta o número total de [entities].

        Returns:
            O número de [entities]
        """
        ...
```

## Template: Implementação (Infrastructure)

```python
# src/myproject/infrastructure/database/repositories/[entity]_repository_impl.py
"""Implementação do repositório [Entity] com SQLAlchemy."""

from uuid import UUID

from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from myproject.domain.entities.[entity] import [Entity]
from myproject.domain.repositories.[entity]_repository import [Entity]Repository
from myproject.infrastructure.database.models.[entity]_model import [Entity]Model
from myproject.infrastructure.database.exceptions import (
    RepositoryError,
    [Entity]NotFoundError
)


class [Entity]RepositoryImpl:
    """
    Implementação SQLAlchemy de [Entity]Repository.

    Esta classe adapta a interface do domínio ao modelo ORM do SQLAlchemy.
    Ela cuida de:
    - A conversão Entity <-> modelo ORM
    - As transações do banco
    - O tratamento de erros
    """

    def __init__(self, session: Session) -> None:
        """
        Inicializa o repositório.

        Args:
            session: Sessão SQLAlchemy
        """
        self._session = session

    def save(self, entity: [Entity]) -> [Entity]:
        """
        Salva uma [entity].

        Args:
            entity: A [entity] a salvar

        Returns:
            A [entity] salva

        Raises:
            RepositoryError: Se o salvamento falhar
        """
        try:
            # Converter entidade de domínio -> modelo ORM
            model = self._to_model(entity)

            # Merge (inserção ou atualização conforme o ID exista)
            self._session.merge(model)
            self._session.commit()

            # Refresh para obter os valores gerados pelo banco
            self._session.refresh(model)

            # Converter modelo ORM -> entidade de domínio
            return self._to_entity(model)

        except SQLAlchemyError as e:
            self._session.rollback()
            raise RepositoryError(f"Failed to save [entity]: {e}") from e

    def find_by_id(self, entity_id: UUID) -> [Entity] | None:
        """
        Busca uma [entity] por ID.

        Args:
            entity_id: O ID da [entity]

        Returns:
            A [entity] ou None
        """
        model = (
            self._session.query([Entity]Model)
            .filter([Entity]Model.id == entity_id)
            .first()
        )

        return self._to_entity(model) if model else None

    def find_all(self) -> list[[Entity]]:
        """
        Retorna todas as [entities].

        Returns:
            Lista de [entities]
        """
        models = self._session.query([Entity]Model).all()
        return [self._to_entity(model) for model in models]

    def delete(self, entity_id: UUID) -> None:
        """
        Exclui uma [entity].

        Args:
            entity_id: O ID da [entity]

        Raises:
            RepositoryError: Se a exclusão falhar
            [Entity]NotFoundError: Se não for encontrada
        """
        try:
            model = (
                self._session.query([Entity]Model)
                .filter([Entity]Model.id == entity_id)
                .first()
            )

            if not model:
                raise [Entity]NotFoundError(f"[Entity] {entity_id} not found")

            self._session.delete(model)
            self._session.commit()

        except SQLAlchemyError as e:
            self._session.rollback()
            raise RepositoryError(f"Failed to delete [entity]: {e}") from e

    def find_by_[attribute](self, [attribute]: Type) -> [Entity] | None:
        """Busca por [attribute]."""
        model = (
            self._session.query([Entity]Model)
            .filter([Entity]Model.[attribute] == [attribute])
            .first()
        )

        return self._to_entity(model) if model else None

    def find_all_by_[criteria](self, [criteria]: Type) -> list[[Entity]]:
        """Busca todos por [criteria]."""
        models = (
            self._session.query([Entity]Model)
            .filter([Entity]Model.[criteria] == [criteria])
            .all()
        )

        return [self._to_entity(model) for model in models]

    def exists_with_[attribute](self, [attribute]: Type) -> bool:
        """Verifica a existência por [attribute]."""
        count = (
            self._session.query([Entity]Model)
            .filter([Entity]Model.[attribute] == [attribute])
            .count()
        )

        return count > 0

    def count(self) -> int:
        """Conta as [entities]."""
        return self._session.query([Entity]Model).count()

    # Métodos privados de conversão

    def _to_entity(self, model: [Entity]Model) -> [Entity]:
        """
        Converte modelo ORM -> entidade de domínio.

        Args:
            model: O modelo ORM

        Returns:
            A entidade de domínio
        """
        return [Entity](
            id=model.id,
            [attribute]=model.[attribute],
            # ... outros atributos
            created_at=model.created_at,
            updated_at=model.updated_at
        )

    def _to_model(self, entity: [Entity]) -> [Entity]Model:
        """
        Converte entidade de domínio -> modelo ORM.

        Args:
            entity: A entidade de domínio

        Returns:
            O modelo ORM
        """
        return [Entity]Model(
            id=entity.id,
            [attribute]=entity.[attribute],
            # ... outros atributos
            created_at=entity.created_at,
            updated_at=entity.updated_at
        )
```

## Template: Modelo ORM

```python
# src/myproject/infrastructure/database/models/[entity]_model.py
"""Modelo ORM de [Entity]."""

from datetime import datetime, timezone
from uuid import uuid4

from sqlalchemy import Boolean, Column, DateTime, String, Integer, Text
from sqlalchemy.dialects.postgresql import UUID

from myproject.infrastructure.database.base import Base


class [Entity]Model(Base):
    """
    Modelo ORM SQLAlchemy de [Entity].

    Este modelo é separado da entidade de domínio para:
    - Evitar que o ORM contamine o domínio
    - Permitir schemas de banco diferentes da entidade
    - Facilitar mudanças de banco

    Attributes:
        id: Identificador único
        [attribute]: Descrição
        created_at: Data de criação
        updated_at: Data da última atualização
    """

    __tablename__ = "[entities]"  # Nome da tabela (plural)

    # Primary Key
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid4)

    # Atributos
    [attribute] = Column(String(255), nullable=False)
    [another_attribute] = Column(Integer, nullable=True)
    [text_attribute] = Column(Text)
    [boolean_attribute] = Column(Boolean, default=True, nullable=False)

    # Timestamps
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime(timezone=True), onupdate=lambda: datetime.now(timezone.utc))

    # Índice de otimização
    # __table_args__ = (
    #     Index('ix_[entity]_[attribute]', '[attribute]'),
    # )

    def __repr__(self) -> str:
        """Representação em string."""
        return f"<[Entity]Model(id={self.id}, [attribute]={self.[attribute]})>"
```

## Exemplo concreto: UserRepository

```python
# domain/repositories/user_repository.py
from typing import Protocol
from uuid import UUID

from myproject.domain.entities.user import User
from myproject.domain.value_objects.email import Email


class UserRepository(Protocol):
    """Repositório de User."""

    def save(self, user: User) -> User: ...
    def find_by_id(self, user_id: UUID) -> User | None: ...
    def find_by_email(self, email: Email) -> User | None: ...
    def exists_with_email(self, email: Email) -> bool: ...
    def find_active_users(self) -> list[User]: ...
    def delete(self, user_id: UUID) -> None: ...


# infrastructure/database/repositories/user_repository_impl.py
class UserRepositoryImpl:
    """Implementação SQLAlchemy de UserRepository."""

    def __init__(self, session: Session):
        self._session = session

    def save(self, user: User) -> User:
        model = UserModel(
            id=user.id,
            email=str(user.email),
            name=user.name,
            is_active=user.is_active,
            created_at=user.created_at,
            updated_at=user.updated_at
        )
        self._session.merge(model)
        self._session.commit()
        self._session.refresh(model)
        return self._to_entity(model)

    def find_by_email(self, email: Email) -> User | None:
        model = (
            self._session.query(UserModel)
            .filter(UserModel.email == str(email))
            .first()
        )
        return self._to_entity(model) if model else None

    def find_active_users(self) -> list[User]:
        models = (
            self._session.query(UserModel)
            .filter(UserModel.is_active == True)
            .all()
        )
        return [self._to_entity(m) for m in models]

    def _to_entity(self, model: UserModel) -> User:
        return User(
            id=model.id,
            email=Email(model.email),
            name=model.name,
            is_active=model.is_active,
            created_at=model.created_at,
            updated_at=model.updated_at
        )
```

## Testes

```python
# tests/unit/infrastructure/database/repositories/test_[entity]_repository.py
import pytest
from unittest.mock import Mock

from myproject.infrastructure.database.repositories.[entity]_repository_impl import (
    [Entity]RepositoryImpl
)


class Test[Entity]RepositoryImpl:
    """Testes unitários de [Entity]RepositoryImpl."""

    @pytest.fixture
    def mock_session(self):
        """Mock da sessão SQLAlchemy."""
        return Mock()

    @pytest.fixture
    def repository(self, mock_session):
        """Fixture do repositório."""
        return [Entity]RepositoryImpl(mock_session)

    # Testes unitários com mocks


# tests/integration/database/test_[entity]_repository.py
class Test[Entity]RepositoryIntegration:
    """Testes de integração de [Entity]Repository com banco real."""

    def test_save_persists_to_database(self, repository, db_session):
        """save persiste no banco."""
        # Arrange
        entity = [Entity](...)

        # Act
        saved = repository.save(entity)

        # Assert
        db_session.commit()
        found = repository.find_by_id(saved.id)
        assert found is not None
        assert found.[attribute] == entity.[attribute]

    def test_find_by_attribute_returns_entity(self, repository):
        """Test find_by_[attribute]."""
        # Teste com banco real
        pass
```

## Checklist

- [ ] Interface (Protocol) em domain/repositories/
- [ ] Implementação em infrastructure/database/repositories/
- [ ] Modelo ORM em infrastructure/database/models/
- [ ] Métodos CRUD básicos (save, find_by_id, find_all, delete)
- [ ] Métodos de busca específicos da entidade
- [ ] Conversão entidade <-> modelo em métodos privados
- [ ] Tratamento de erros com try/except
- [ ] Rollback em caso de erro
- [ ] Testes unitários com mocks
- [ ] Testes de integração com banco real
- [ ] Docstrings completas
