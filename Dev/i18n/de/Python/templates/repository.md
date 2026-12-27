# Vorlage: Repository-Muster

## Repository-Muster

Das Repository-Muster:
- Abstrahiert den Datenzugriff
- Trennt die Domain von der Infrastruktur
- Erlaubt den Wechsel der DB, ohne die Domain zu berühren
- Erleichtert das Testen (Mocks)

## Aufbau

1. **Schnittstelle (Protocol)** in `domain/repositories/`
2. **Implementierung** in `infrastructure/database/repositories/`
3. **ORM-Modell** in `infrastructure/database/models/`

## Vorlage: Schnittstelle (Domain)

```python
# src/myproject/domain/repositories/[entity]_repository.py
"""Repository-Schnittstelle für [Entity]."""

from typing import Protocol
from uuid import UUID

from myproject.domain.entities.[entity] import [Entity]


class [Entity]Repository(Protocol):
    """
    Port (Schnittstelle) für das [Entity]-Repository.

    Die Domain legt den Vertrag fest, die Infrastruktur liefert die Implementierung.
    Nutzt Protocol (PEP 544) für strukturelles Subtyping.

    Diese Schnittstelle legt alle Persistenzoperationen
    für die Entität [Entity] fest.
    """

    def save(self, entity: [Entity]) -> [Entity]:
        """
        Speichert eine [entity].

        Legt eine neue [entity] an oder aktualisiert eine bestehende.

        Args:
            entity: Die zu speichernde [entity]

        Returns:
            Die gespeicherte [entity] (mit erzeugter ID, falls neu)

        Raises:
            RepositoryError: Wenn das Speichern fehlschlägt
        """
        ...

    def find_by_id(self, entity_id: UUID) -> [Entity] | None:
        """
        Sucht eine [entity] anhand ihrer ID.

        Args:
            entity_id: Die ID der [entity]

        Returns:
            Die gefundene [entity] oder None
        """
        ...

    def find_all(self) -> list[[Entity]]:
        """
        Liefert alle [entities].

        Returns:
            Liste aller [entities]
        """
        ...

    def delete(self, entity_id: UUID) -> None:
        """
        Löscht eine [entity].

        Args:
            entity_id: Die ID der zu löschenden [entity]

        Raises:
            RepositoryError: Wenn das Löschen fehlschlägt
            [Entity]NotFoundError: Wenn die [entity] nicht existiert
        """
        ...

    # Spezifische Suchmethoden
    def find_by_[attribute](self, [attribute]: Type) -> [Entity] | None:
        """
        Sucht eine [entity] anhand von [attribute].

        Args:
            [attribute]: Der Wert von [attribute]

        Returns:
            Die gefundene [entity] oder None
        """
        ...

    def find_all_by_[criteria](self, [criteria]: Type) -> list[[Entity]]:
        """
        Sucht alle [entities], die [criteria] erfüllen.

        Args:
            [criteria]: Das Suchkriterium

        Returns:
            Liste der gefundenen [entities]
        """
        ...

    def exists_with_[attribute](self, [attribute]: Type) -> bool:
        """
        Prüft, ob eine [entity] mit [attribute] existiert.

        Args:
            [attribute]: Der Wert von [attribute]

        Returns:
            True, wenn eine [entity] existiert
        """
        ...

    def count(self) -> int:
        """
        Zählt die Gesamtzahl der [entities].

        Returns:
            Die Anzahl der [entities]
        """
        ...
```

## Vorlage: Implementierung (Infrastructure)

```python
# src/myproject/infrastructure/database/repositories/[entity]_repository_impl.py
"""Implementierung des [Entity]-Repository mit SQLAlchemy."""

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
    SQLAlchemy-Implementierung des [Entity]Repository.

    Diese Klasse passt die Domain-Schnittstelle an das SQLAlchemy-ORM-Modell an.
    Sie übernimmt:
    - Die Umwandlung Entity <-> ORM-Modell
    - Die DB-Transaktionen
    - Die Fehlerbehandlung
    """

    def __init__(self, session: Session) -> None:
        """
        Initialisiert das Repository.

        Args:
            session: SQLAlchemy-Sitzung
        """
        self._session = session

    def save(self, entity: [Entity]) -> [Entity]:
        """
        Speichert eine [entity].

        Args:
            entity: Die zu speichernde [entity]

        Returns:
            Die gespeicherte [entity]

        Raises:
            RepositoryError: Wenn das Speichern fehlschlägt
        """
        try:
            # Domain-Entität -> ORM-Modell umwandeln
            model = self._to_model(entity)

            # Merge (Insert oder Update, je nachdem, ob die ID existiert)
            self._session.merge(model)
            self._session.commit()

            # Refresh, um die von der DB erzeugten Werte zu erhalten
            self._session.refresh(model)

            # ORM-Modell -> Domain-Entität umwandeln
            return self._to_entity(model)

        except SQLAlchemyError as e:
            self._session.rollback()
            raise RepositoryError(f"Failed to save [entity]: {e}") from e

    def find_by_id(self, entity_id: UUID) -> [Entity] | None:
        """
        Sucht eine [entity] anhand der ID.

        Args:
            entity_id: Die ID der [entity]

        Returns:
            Die [entity] oder None
        """
        model = (
            self._session.query([Entity]Model)
            .filter([Entity]Model.id == entity_id)
            .first()
        )

        return self._to_entity(model) if model else None

    def find_all(self) -> list[[Entity]]:
        """
        Liefert alle [entities].

        Returns:
            Liste der [entities]
        """
        models = self._session.query([Entity]Model).all()
        return [self._to_entity(model) for model in models]

    def delete(self, entity_id: UUID) -> None:
        """
        Löscht eine [entity].

        Args:
            entity_id: Die ID der [entity]

        Raises:
            RepositoryError: Wenn das Löschen fehlschlägt
            [Entity]NotFoundError: Wenn nicht gefunden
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
        """Sucht anhand von [attribute]."""
        model = (
            self._session.query([Entity]Model)
            .filter([Entity]Model.[attribute] == [attribute])
            .first()
        )

        return self._to_entity(model) if model else None

    def find_all_by_[criteria](self, [criteria]: Type) -> list[[Entity]]:
        """Sucht alle anhand von [criteria]."""
        models = (
            self._session.query([Entity]Model)
            .filter([Entity]Model.[criteria] == [criteria])
            .all()
        )

        return [self._to_entity(model) for model in models]

    def exists_with_[attribute](self, [attribute]: Type) -> bool:
        """Prüft die Existenz anhand von [attribute]."""
        count = (
            self._session.query([Entity]Model)
            .filter([Entity]Model.[attribute] == [attribute])
            .count()
        )

        return count > 0

    def count(self) -> int:
        """Zählt die [entities]."""
        return self._session.query([Entity]Model).count()

    # Private Umwandlungsmethoden

    def _to_entity(self, model: [Entity]Model) -> [Entity]:
        """
        Wandelt ORM-Modell -> Domain-Entität um.

        Args:
            model: Das ORM-Modell

        Returns:
            Die Domain-Entität
        """
        return [Entity](
            id=model.id,
            [attribute]=model.[attribute],
            # ... weitere Attribute
            created_at=model.created_at,
            updated_at=model.updated_at
        )

    def _to_model(self, entity: [Entity]) -> [Entity]Model:
        """
        Wandelt Domain-Entität -> ORM-Modell um.

        Args:
            entity: Die Domain-Entität

        Returns:
            Das ORM-Modell
        """
        return [Entity]Model(
            id=entity.id,
            [attribute]=entity.[attribute],
            # ... weitere Attribute
            created_at=entity.created_at,
            updated_at=entity.updated_at
        )
```

## Vorlage: ORM-Modell

```python
# src/myproject/infrastructure/database/models/[entity]_model.py
"""ORM-Modell für [Entity]."""

from datetime import datetime, timezone
from uuid import uuid4

from sqlalchemy import Boolean, Column, DateTime, String, Integer, Text
from sqlalchemy.dialects.postgresql import UUID

from myproject.infrastructure.database.base import Base


class [Entity]Model(Base):
    """
    SQLAlchemy-ORM-Modell für [Entity].

    Dieses Modell ist von der Domain-Entität getrennt, für:
    - Die Domain frei vom ORM zu halten
    - DB-Schemas zu erlauben, die von der Entität abweichen
    - Wechsel der DB zu erleichtern

    Attributes:
        id: Eindeutige Kennung
        [attribute]: Beschreibung
        created_at: Erstellungsdatum
        updated_at: Datum der letzten Aktualisierung
    """

    __tablename__ = "[entities]"  # Tabellenname (Plural)

    # Primary Key
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid4)

    # Attribute
    [attribute] = Column(String(255), nullable=False)
    [another_attribute] = Column(Integer, nullable=True)
    [text_attribute] = Column(Text)
    [boolean_attribute] = Column(Boolean, default=True, nullable=False)

    # Timestamps
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at = Column(DateTime(timezone=True), onupdate=lambda: datetime.now(timezone.utc))

    # Index zur Optimierung
    # __table_args__ = (
    #     Index('ix_[entity]_[attribute]', '[attribute]'),
    # )

    def __repr__(self) -> str:
        """Darstellung als String."""
        return f"<[Entity]Model(id={self.id}, [attribute]={self.[attribute]})>"
```

## Konkretes Beispiel: UserRepository

```python
# domain/repositories/user_repository.py
from typing import Protocol
from uuid import UUID

from myproject.domain.entities.user import User
from myproject.domain.value_objects.email import Email


class UserRepository(Protocol):
    """Repository für User."""

    def save(self, user: User) -> User: ...
    def find_by_id(self, user_id: UUID) -> User | None: ...
    def find_by_email(self, email: Email) -> User | None: ...
    def exists_with_email(self, email: Email) -> bool: ...
    def find_active_users(self) -> list[User]: ...
    def delete(self, user_id: UUID) -> None: ...


# infrastructure/database/repositories/user_repository_impl.py
class UserRepositoryImpl:
    """SQLAlchemy-Implementierung des UserRepository."""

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
    """Unit-Tests für [Entity]RepositoryImpl."""

    @pytest.fixture
    def mock_session(self):
        """Mock der SQLAlchemy-Sitzung."""
        return Mock()

    @pytest.fixture
    def repository(self, mock_session):
        """Fixture des Repository."""
        return [Entity]RepositoryImpl(mock_session)

    # Unit-Tests mit Mocks


# tests/integration/database/test_[entity]_repository.py
class Test[Entity]RepositoryIntegration:
    """Integrationstests für [Entity]Repository mit echter DB."""

    def test_save_persists_to_database(self, repository, db_session):
        """save schreibt dauerhaft in die DB."""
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
        # Test mit echter DB
        pass
```

## Checklist

- [ ] Schnittstelle (Protocol) in domain/repositories/
- [ ] Implementierung in infrastructure/database/repositories/
- [ ] ORM-Modell in infrastructure/database/models/
- [ ] Grundlegende CRUD-Methoden (save, find_by_id, find_all, delete)
- [ ] Entitätsspezifische Suchmethoden
- [ ] Umwandlung Entität <-> Modell in privaten Methoden
- [ ] Fehlerbehandlung mit try/except
- [ ] Rollback im Fehlerfall
- [ ] Unit-Tests mit Mocks
- [ ] Integrationstests mit echter DB
- [ ] Vollständige Docstrings
