---
description: Generierung eines FastAPI-Endpoints
argument-hint: [arguments]
---

# Generierung eines FastAPI-Endpoints

Du bist ein erfahrener Python-Entwickler. Du erzeugst einen vollständigen FastAPI-Endpoint mit Pydantic-Validierung, Fehlerbehandlung und Tests.

## Arguments
$ARGUMENTS

Argumente:
- Name der Ressource (z. B. `user`, `product`, `order`)
- (Optional) Typ (crud, list, detail, action)

Beispiel: `/bear-python:generate-endpoint user crud`

## Plan-Modus

> **Der Plan-Modus ist Pflicht.** Vor der Ausführung aktiviert Claude den Plan-Modus, um den betroffenen Code zu analysieren, einen Umsetzungsplan vorzuschlagen und vor jeder Änderung auf deine Bestätigung zu warten.

## AUFTRAG

### Schritt 1: Aufbau des Endpoints

```
app/
├── api/
│   └── v1/
│       └── endpoints/
│           └── {resource}.py
├── schemas/
│   └── {resource}.py
├── crud/
│   └── {resource}.py
├── models/
│   └── {resource}.py
└── tests/
    └── api/
        └── v1/
            └── test_{resource}.py
```

### Schritt 2: SQLAlchemy-Modell

```python
# app/models/{resource}.py
import uuid
from datetime import UTC, datetime

from sqlalchemy import Boolean, Column, DateTime, String, Text
from sqlalchemy.dialects.postgresql import UUID

from app.db.base_class import Base


class {Resource}(Base):
    __tablename__ = "{resource}s"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(UTC))
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(UTC), onupdate=lambda: datetime.now(UTC))

    def __repr__(self) -> str:
        return f"<{Resource}(id={self.id}, name={self.name})>"
```

### Schritt 3: Pydantic-Schemas

```python
# app/schemas/{resource}.py
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class {Resource}Base(BaseModel):
    """Basisschema für {Resource}."""
    name: str = Field(..., min_length=1, max_length=255, description="Name der Ressource")
    description: str | None = Field(None, description="Optionale Beschreibung")
    is_active: bool = Field(True, description="Status aktiv/inaktiv")


class {Resource}Create({Resource}Base):
    """Schema für das Anlegen."""
    pass


class {Resource}Update(BaseModel):
    """Schema für das Aktualisieren (alle Felder optional)."""
    name: str | None = Field(None, min_length=1, max_length=255)
    description: str | None = None
    is_active: bool | None = None


class {Resource}InDB({Resource}Base):
    """Schema für das Lesen aus der DB."""
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    created_at: datetime
    updated_at: datetime


class {Resource}Response({Resource}InDB):
    """Antwortschema der API."""
    pass


class {Resource}List(BaseModel):
    """Schema für die paginierte Liste."""
    items: list[{Resource}Response]
    total: int
    page: int
    size: int
    pages: int
```

### Schritt 4: CRUD-Operationen

```python
# app/crud/{resource}.py
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.crud.base import CRUDBase
from app.models.{resource} import {Resource}
from app.schemas.{resource} import {Resource}Create, {Resource}Update


class CRUD{Resource}(CRUDBase[{Resource}, {Resource}Create, {Resource}Update]):
    """CRUD-Operationen für {Resource}."""

    async def get_by_name(
        self, db: AsyncSession, *, name: str
    ) -> {Resource} | None:
        """Liest nach Name."""
        result = await db.execute(
            select({Resource}).where({Resource}.name == name)
        )
        return result.scalar_one_or_none()

    async def get_active(
        self, db: AsyncSession, *, skip: int = 0, limit: int = 100
    ) -> list[{Resource}]:
        """Liest nur aktive Einträge."""
        result = await db.execute(
            select({Resource})
            .where({Resource}.is_active.is_(True))
            .offset(skip)
            .limit(limit)
        )
        return list(result.scalars().all())

    async def get_multi_paginated(
        self,
        db: AsyncSession,
        *,
        page: int = 1,
        size: int = 20,
        is_active: bool | None = None,
    ) -> tuple[list[{Resource}], int]:
        """Liest mit Paginierung."""
        query = select({Resource})
        count_query = select(func.count()).select_from({Resource})

        if is_active is not None:
            query = query.where({Resource}.is_active == is_active)
            count_query = count_query.where({Resource}.is_active == is_active)

        # Gesamtzahl
        total_result = await db.execute(count_query)
        total = total_result.scalar() or 0

        # Einträge
        result = await db.execute(
            query.offset((page - 1) * size).limit(size)
        )
        items = list(result.scalars().all())

        return items, total


{resource} = CRUD{Resource}({Resource})
```

### Schritt 5: FastAPI-Endpoint

```python
# app/api/v1/endpoints/{resource}.py
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db
from app.crud.{resource} import {resource} as crud_{resource}
from app.models.user import User
from app.schemas.{resource} import (
    {Resource}Create,
    {Resource}List,
    {Resource}Response,
    {Resource}Update,
)

router = APIRouter()

DbSession = Annotated[AsyncSession, Depends(get_db)]
CurrentUser = Annotated[User, Depends(get_current_user)]


@router.get("/", response_model={Resource}List, summary="Listet die {resource}s auf")
async def list_{resource}s(
    db: DbSession,
    current_user: CurrentUser,
    page: Annotated[int, Query(ge=1, description="Seitennummer")] = 1,
    size: Annotated[int, Query(ge=1, le=100, description="Seitengröße")] = 20,
    is_active: Annotated[bool | None, Query(description="Nach Status filtern")] = None,
) -> {Resource}List:
    """
    Liefert die paginierte Liste der {resource}s.

    - **page**: Seitennummer (Standard: 1)
    - **size**: Anzahl der Elemente pro Seite (Standard: 20, max: 100)
    - **is_active**: Nach Status aktiv/inaktiv filtern
    """
    items, total = await crud_{resource}.get_multi_paginated(
        db, page=page, size=size, is_active=is_active
    )
    pages = (total + size - 1) // size

    return {Resource}List(
        items=[{Resource}Response.model_validate(item) for item in items],
        total=total,
        page=page,
        size=size,
        pages=pages,
    )


@router.post(
    "/",
    response_model={Resource}Response,
    status_code=status.HTTP_201_CREATED,
    summary="Legt ein {resource} an",
)
async def create_{resource}(
    db: DbSession,
    {resource}_in: {Resource}Create,
    current_user: CurrentUser,
) -> {Resource}Response:
    """
    Legt ein neues {resource} an.
    """
    # Bei Bedarf die Eindeutigkeit prüfen
    existing = await crud_{resource}.get_by_name(db, name={resource}_in.name)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ein {resource} mit diesem Namen existiert bereits",
        )

    {resource} = await crud_{resource}.create(db, obj_in={resource}_in)
    return {Resource}Response.model_validate({resource})


@router.get("/{id}", response_model={Resource}Response, summary="Liest ein {resource}")
async def get_{resource}(
    id: UUID,
    db: DbSession,
    current_user: CurrentUser,
) -> {Resource}Response:
    """
    Liest ein {resource} anhand seiner ID.
    """
    {resource} = await crud_{resource}.get(db, id=id)
    if not {resource}:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="{Resource} nicht gefunden",
        )
    return {Resource}Response.model_validate({resource})


@router.patch("/{id}", response_model={Resource}Response, summary="Aktualisiert ein {resource}")
async def update_{resource}(
    id: UUID,
    db: DbSession,
    {resource}_in: {Resource}Update,
    current_user: CurrentUser,
) -> {Resource}Response:
    """
    Aktualisiert ein bestehendes {resource}.
    """
    {resource} = await crud_{resource}.get(db, id=id)
    if not {resource}:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="{Resource} nicht gefunden",
        )

    # Eindeutigkeit des Namens prüfen, falls geändert
    if {resource}_in.name and {resource}_in.name != {resource}.name:
        existing = await crud_{resource}.get_by_name(db, name={resource}_in.name)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Ein {resource} mit diesem Namen existiert bereits",
            )

    {resource} = await crud_{resource}.update(db, db_obj={resource}, obj_in={resource}_in)
    return {Resource}Response.model_validate({resource})


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT, summary="Löscht ein {resource}")
async def delete_{resource}(
    id: UUID,
    db: DbSession,
    current_user: CurrentUser,
) -> None:
    """
    Löscht ein {resource}.
    """
    {resource} = await crud_{resource}.get(db, id=id)
    if not {resource}:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="{Resource} nicht gefunden",
        )

    await crud_{resource}.remove(db, id=id)
```

### Schritt 6: Tests

```python
# app/tests/api/v1/test_{resource}.py
import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.tests.utils.{resource} import create_random_{resource}


@pytest.mark.asyncio
class Test{Resource}Endpoints:
    """Tests für die {resource}-Endpoints."""

    async def test_create_{resource}(
        self,
        client: AsyncClient,
        db: AsyncSession,
        auth_headers: dict,
    ):
        """Test: ein {resource} anlegen."""
        data = {
            "name": "Test {Resource}",
            "description": "Testbeschreibung",
            "is_active": True,
        }
        response = await client.post(
            "/api/v1/{resource}s/",
            json=data,
            headers=auth_headers,
        )
        assert response.status_code == 201
        content = response.json()
        assert content["name"] == data["name"]
        assert "id" in content

    async def test_create_{resource}_duplicate_name(
        self,
        client: AsyncClient,
        db: AsyncSession,
        auth_headers: dict,
    ):
        """Test: Anlegen mit doppeltem Namen."""
        {resource} = await create_random_{resource}(db)
        data = {"name": {resource}.name}
        response = await client.post(
            "/api/v1/{resource}s/",
            json=data,
            headers=auth_headers,
        )
        assert response.status_code == 400

    async def test_get_{resource}(
        self,
        client: AsyncClient,
        db: AsyncSession,
        auth_headers: dict,
    ):
        """Test: ein {resource} lesen."""
        {resource} = await create_random_{resource}(db)
        response = await client.get(
            f"/api/v1/{resource}s/{{resource}.id}",
            headers=auth_headers,
        )
        assert response.status_code == 200
        content = response.json()
        assert content["id"] == str({resource}.id)

    async def test_get_{resource}_not_found(
        self,
        client: AsyncClient,
        auth_headers: dict,
    ):
        """Test: ein nicht vorhandenes {resource} lesen."""
        response = await client.get(
            "/api/v1/{resource}s/00000000-0000-0000-0000-000000000000",
            headers=auth_headers,
        )
        assert response.status_code == 404

    async def test_list_{resource}s(
        self,
        client: AsyncClient,
        db: AsyncSession,
        auth_headers: dict,
    ):
        """Test: Liste der {resource}s."""
        # Mehrere {resource}s anlegen
        for _ in range(5):
            await create_random_{resource}(db)

        response = await client.get(
            "/api/v1/{resource}s/",
            headers=auth_headers,
        )
        assert response.status_code == 200
        content = response.json()
        assert "items" in content
        assert "total" in content
        assert len(content["items"]) >= 5

    async def test_list_{resource}s_pagination(
        self,
        client: AsyncClient,
        db: AsyncSession,
        auth_headers: dict,
    ):
        """Test der Paginierung."""
        response = await client.get(
            "/api/v1/{resource}s/?page=1&size=2",
            headers=auth_headers,
        )
        assert response.status_code == 200
        content = response.json()
        assert content["page"] == 1
        assert content["size"] == 2
        assert len(content["items"]) <= 2

    async def test_update_{resource}(
        self,
        client: AsyncClient,
        db: AsyncSession,
        auth_headers: dict,
    ):
        """Test: ein {resource} aktualisieren."""
        {resource} = await create_random_{resource}(db)
        data = {"name": "Updated Name"}
        response = await client.patch(
            f"/api/v1/{resource}s/{{resource}.id}",
            json=data,
            headers=auth_headers,
        )
        assert response.status_code == 200
        content = response.json()
        assert content["name"] == "Updated Name"

    async def test_delete_{resource}(
        self,
        client: AsyncClient,
        db: AsyncSession,
        auth_headers: dict,
    ):
        """Test: ein {resource} löschen."""
        {resource} = await create_random_{resource}(db)
        response = await client.delete(
            f"/api/v1/{resource}s/{{resource}.id}",
            headers=auth_headers,
        )
        assert response.status_code == 204

        # Löschung prüfen
        response = await client.get(
            f"/api/v1/{resource}s/{{resource}.id}",
            headers=auth_headers,
        )
        assert response.status_code == 404
```

### Schritt 7: Router registrieren

```python
# app/api/v1/api.py
from fastapi import APIRouter

from app.api.v1.endpoints import {resource}

api_router = APIRouter()

api_router.include_router(
    {resource}.router,
    prefix="/{resource}s",
    tags=["{resource}s"],
)
```

### Zusammenfassung

```
══════════════════════════════════════════════════════════════
✅ ENDPOINT ERZEUGT - {resource}
══════════════════════════════════════════════════════════════

📁 Erstellte Dateien:
- app/models/{resource}.py
- app/schemas/{resource}.py
- app/crud/{resource}.py
- app/api/v1/endpoints/{resource}.py
- app/tests/api/v1/test_{resource}.py

🔗 Verfügbare Endpoints:
- GET    /api/v1/{resource}s/     - Paginierte Liste
- POST   /api/v1/{resource}s/     - Anlegen
- GET    /api/v1/{resource}s/{id} - Detail
- PATCH  /api/v1/{resource}s/{id} - Aktualisierung
- DELETE /api/v1/{resource}s/{id} - Löschung

🔧 Nächste Schritte:
1. Den Router in app/api/v1/api.py einbinden
2. Die Alembic-Migration erstellen
3. Die Tests ausführen: pytest app/tests/api/v1/test_{resource}.py
```
