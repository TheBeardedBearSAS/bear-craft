# Plantilla: Patrón Repository

## Patrón Repository

El patrón Repository:
- Abstrae el acceso a los datos
- Separa el dominio de la infraestructura
- Permite cambiar de BD sin afectar al dominio
- Facilita los tests (mocks)

## Estructura

1. **Interfaz (Protocol)** en `domain/repositories/`
2. **Implementación** en `infrastructure/database/repositories/`
3. **Modelo ORM** en `infrastructure/database/models/`

## Plantilla: Interfaz (Domain)

```python
# src/myproject/domain/repositories/[entity]_repository.py
"""Interfaz del repositorio de [Entity]."""

from typing import Protocol
from uuid import UUID

from myproject.domain.entities.[entity] import [Entity]


class [Entity]Repository(Protocol):
    """
    Port (interfaz) del repositorio [Entity].

    El dominio define el contrato y la infraestructura aporta la implementación.
    Usa Protocol (PEP 544) para el subtipado estructural.

    Esta interfaz define todas las operaciones de persistencia
    de la entidad [Entity].
    """

    def save(self, entity: [Entity]) -> [Entity]:
        """
        Guarda una [entity].

        Crea una [entity] nueva o actualiza una existente.

        Args:
            entity: La [entity] que se va a guardar

        Returns:
            La [entity] guardada (con ID generado si es nueva)

        Raises:
            RepositoryError: Si falla el guardado
        """
        ...

    def find_by_id(self, entity_id: UUID) -> [Entity] | None:
        """
        Busca una [entity] por su ID.

        Args:
            entity_id: El ID de la [entity]

        Returns:
            La [entity] encontrada o None si no existe
        """
        ...

    def find_all(self) -> list[[Entity]]:
        """
        Obtiene todas las [entities].

        Returns:
            Lista de todas las [entities]
        """
        ...

    def delete(self, entity_id: UUID) -> None:
        """
        Elimina una [entity].

        Args:
            entity_id: El ID de la [entity] que se va a eliminar

        Raises:
            RepositoryError: Si falla la eliminación
            [Entity]NotFoundError: Si la [entity] no existe
        """
        ...

    # Métodos de búsqueda específicos
    def find_by_[attribute](self, [attribute]: Type) -> [Entity] | None:
        """
        Busca una [entity] por [attribute].

        Args:
            [attribute]: El valor de [attribute]

        Returns:
            La [entity] encontrada o None
        """
        ...

    def find_all_by_[criteria](self, [criteria]: Type) -> list[[Entity]]:
        """
        Busca todas las [entities] que cumplen [criteria].

        Args:
            [criteria]: El criterio de búsqueda

        Returns:
            Lista de las [entities] encontradas
        """
        ...

    def exists_with_[attribute](self, [attribute]: Type) -> bool:
        """
        Comprueba si existe una [entity] con [attribute].

        Args:
            [attribute]: El valor de [attribute]

        Returns:
            True si existe una [entity]
        """
        ...

    def count(self) -> int:
        """
        Cuenta el número total de [entities].

        Returns:
            El número de [entities]
        """
        ...
```

## Plantilla: Implementación (Infrastructure)

```python
# src/myproject/infrastructure/database/repositories/[entity]_repository_impl.py
"""Implementación del repositorio [Entity] con SQLAlchemy."""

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
    Implementación SQLAlchemy de [Entity]Repository.

    Esta clase adapta la interfaz del dominio al modelo ORM de SQLAlchemy.
    Gestiona:
    - La conversión Entity <-> modelo ORM
    - Las transacciones de BD
    - La gestión de errores
    """

    def __init__(self, session: Session) -> None:
        """
        Inicializa el repositorio.

        Args:
            session: Sesión SQLAlchemy
        """
        self._session = session

    def save(self, entity: [Entity]) -> [Entity]:
        """
        Guarda una [entity].

        Args:
            entity: La [entity] que se va a guardar

        Returns:
            La [entity] guardada

        Raises:
            RepositoryError: Si falla el guardado
        """
        try:
            # Convertir entidad de dominio -> modelo ORM
            model = self._to_model(entity)

            # Merge (inserción o actualización según exista el ID)
            self._session.merge(model)
            self._session.commit()

            # Refresh para obtener los valores generados por la BD
            self._session.refresh(model)

            # Convertir modelo ORM -> entidad de dominio
            return self._to_entity(model)

        except SQLAlchemyError as e:
            self._session.rollback()
            raise RepositoryError(f"Failed to save [entity]: {e}") from e

    def find_by_id(self, entity_id: UUID) -> [Entity] | None:
        """
        Busca una [entity] por ID.

        Args:
            entity_id: El ID de la [entity]

        Returns:
            La [entity] o None
        """
        model = (
            self._session.query([Entity]Model)
            .filter([Entity]Model.id == entity_id)
            .first()
        )

        return self._to_entity(model) if model else None

    def find_all(self) -> list[[Entity]]:
        """
        Obtiene todas las [entities].

        Returns:
            Lista de [entities]
        """
        models = self._session.query([Entity]Model).all()
        return [self._to_entity(model) for model in models]

    def delete(self, entity_id: UUID) -> None:
        """
        Elimina una [entity].

        Args:
            entity_id: El ID de la [entity]

        Raises:
            RepositoryError: Si falla la eliminación
            [Entity]NotFoundError: Si no se encuentra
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
        """Comprueba la existencia por [attribute]."""
        count = (
            self._session.query([Entity]Model)
            .filter([Entity]Model.[attribute] == [attribute])
            .count()
        )

        return count > 0

    def count(self) -> int:
        """Cuenta las [entities]."""
        return self._session.query([Entity]Model).count()

    # Métodos privados de conversión

    def _to_entity(self, model: [Entity]Model) -> [Entity]:
        """
        Convierte modelo ORM -> entidad de dominio.

        Args:
            model: El modelo ORM

        Returns:
            La entidad de dominio
        """
        return [Entity](
            id=model.id,
            [attribute]=model.[attribute],
            # ... otros atributos
            created_at=model.created_at,
            updated_at=model.updated_at
        )

    def _to_model(self, entity: [Entity]) -> [Entity]Model:
        """
        Convierte entidad de dominio -> modelo ORM.

        Args:
            entity: La entidad de dominio

        Returns:
            El modelo ORM
        """
        return [Entity]Model(
            id=entity.id,
            [attribute]=entity.[attribute],
            # ... otros atributos
            created_at=entity.created_at,
            updated_at=entity.updated_at
        )
```

## Plantilla: Modelo ORM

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

    Este modelo está separado de la entidad de dominio para:
    - Evitar que el ORM contamine el dominio
    - Permitir esquemas de BD distintos de la entidad
    - Facilitar los cambios de BD

    Attributes:
        id: Identificador único
        [attribute]: Descripción
        created_at: Fecha de creación
        updated_at: Fecha de la última actualización
    """

    __tablename__ = "[entities]"  # Nombre de la tabla (plural)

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

    # Índice de optimización
    # __table_args__ = (
    #     Index('ix_[entity]_[attribute]', '[attribute]'),
    # )

    def __repr__(self) -> str:
        """Representación en forma de cadena."""
        return f"<[Entity]Model(id={self.id}, [attribute]={self.[attribute]})>"
```

## Ejemplo concreto: UserRepository

```python
# domain/repositories/user_repository.py
from typing import Protocol
from uuid import UUID

from myproject.domain.entities.user import User
from myproject.domain.value_objects.email import Email


class UserRepository(Protocol):
    """Repositorio de User."""

    def save(self, user: User) -> User: ...
    def find_by_id(self, user_id: UUID) -> User | None: ...
    def find_by_email(self, email: Email) -> User | None: ...
    def exists_with_email(self, email: Email) -> bool: ...
    def find_active_users(self) -> list[User]: ...
    def delete(self, user_id: UUID) -> None: ...


# infrastructure/database/repositories/user_repository_impl.py
class UserRepositoryImpl:
    """Implementación SQLAlchemy de UserRepository."""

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

## Tests

```python
# tests/unit/infrastructure/database/repositories/test_[entity]_repository.py
import pytest
from unittest.mock import Mock

from myproject.infrastructure.database.repositories.[entity]_repository_impl import (
    [Entity]RepositoryImpl
)


class Test[Entity]RepositoryImpl:
    """Tests unitarios de [Entity]RepositoryImpl."""

    @pytest.fixture
    def mock_session(self):
        """Mock de la sesión SQLAlchemy."""
        return Mock()

    @pytest.fixture
    def repository(self, mock_session):
        """Fixture del repositorio."""
        return [Entity]RepositoryImpl(mock_session)

    # Tests unitarios con mocks


# tests/integration/database/test_[entity]_repository.py
class Test[Entity]RepositoryIntegration:
    """Tests de integración de [Entity]Repository con una BD real."""

    def test_save_persists_to_database(self, repository, db_session):
        """save persiste en la BD."""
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
        # Test con una BD real
        pass
```

## Checklist

- [ ] Interfaz (Protocol) en domain/repositories/
- [ ] Implementación en infrastructure/database/repositories/
- [ ] Modelo ORM en infrastructure/database/models/
- [ ] Métodos CRUD básicos (save, find_by_id, find_all, delete)
- [ ] Métodos de búsqueda específicos de la entidad
- [ ] Conversión entidad <-> modelo en métodos privados
- [ ] Gestión de errores con try/except
- [ ] Rollback en caso de error
- [ ] Tests unitarios con mocks
- [ ] Tests de integración con una BD real
- [ ] Docstrings completas
