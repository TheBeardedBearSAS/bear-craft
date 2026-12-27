---
description: Generación de un endpoint FastAPI
argument-hint: [arguments]
---

# Generación de un endpoint FastAPI

Eres un desarrollador Python senior. Debes generar un endpoint FastAPI completo con validación Pydantic, gestión de errores y tests.

## Arguments
$ARGUMENTS

Argumentos:
- Nombre del recurso (ej.: `user`, `product`, `order`)
- (Opcional) Tipo (crud, list, detail, action)

Ejemplo: `/bear-python:generate-endpoint user crud`

## Modo Plan

> **El modo plan es obligatorio.** Antes de ejecutar, Claude activa el modo plan para analizar el código afectado, proponer un plan de implementación y esperar su validación antes de cualquier modificación.

## MISIÓN

### Paso 1: Estructura del endpoint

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

### Paso 2: Modelo SQLAlchemy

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

### Paso 3: Esquemas Pydantic

```python
# app/schemas/{resource}.py
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class {Resource}Base(BaseModel):
    """Esquema base para {Resource}."""
    name: str = Field(..., min_length=1, max_length=255, description="Nombre del recurso")
    description: str | None = Field(None, description="Descripción opcional")
    is_active: bool = Field(True, description="Estado activo/inactivo")


class {Resource}Create({Resource}Base):
    """Esquema para la creación."""
    pass


class {Resource}Update(BaseModel):
    """Esquema para la actualización (todos los campos opcionales)."""
    name: str | None = Field(None, min_length=1, max_length=255)
    description: str | None = None
    is_active: bool | None = None


class {Resource}InDB({Resource}Base):
    """Esquema para la lectura desde la BD."""
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    created_at: datetime
    updated_at: datetime


class {Resource}Response({Resource}InDB):
    """Esquema de respuesta de la API."""
    pass


class {Resource}List(BaseModel):
    """Esquema para la lista paginada."""
    items: list[{Resource}Response]
    total: int
    page: int
    size: int
    pages: int
```

### Paso 4: Operaciones CRUD

```python
# app/crud/{resource}.py
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.crud.base import CRUDBase
from app.models.{resource} import {Resource}
from app.schemas.{resource} import {Resource}Create, {Resource}Update


class CRUD{Resource}(CRUDBase[{Resource}, {Resource}Create, {Resource}Update]):
    """Operaciones CRUD para {Resource}."""

    async def get_by_name(
        self, db: AsyncSession, *, name: str
    ) -> {Resource} | None:
        """Obtiene por nombre."""
        result = await db.execute(
            select({Resource}).where({Resource}.name == name)
        )
        return result.scalar_one_or_none()

    async def get_active(
        self, db: AsyncSession, *, skip: int = 0, limit: int = 100
    ) -> list[{Resource}]:
        """Obtiene solo los activos."""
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
        """Obtiene con paginación."""
        query = select({Resource})
        count_query = select(func.count()).select_from({Resource})

        if is_active is not None:
            query = query.where({Resource}.is_active == is_active)
            count_query = count_query.where({Resource}.is_active == is_active)

        # Total
        total_result = await db.execute(count_query)
        total = total_result.scalar() or 0

        # Elementos
        result = await db.execute(
            query.offset((page - 1) * size).limit(size)
        )
        items = list(result.scalars().all())

        return items, total


{resource} = CRUD{Resource}({Resource})
```

### Paso 5: Endpoint FastAPI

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


@router.get("/", response_model={Resource}List, summary="Lista los {resource}s")
async def list_{resource}s(
    db: DbSession,
    current_user: CurrentUser,
    page: Annotated[int, Query(ge=1, description="Número de página")] = 1,
    size: Annotated[int, Query(ge=1, le=100, description="Tamaño de página")] = 20,
    is_active: Annotated[bool | None, Query(description="Filtrar por estado")] = None,
) -> {Resource}List:
    """
    Obtiene la lista paginada de {resource}s.

    - **page**: Número de página (por defecto: 1)
    - **size**: Número de elementos por página (por defecto: 20, máx.: 100)
    - **is_active**: Filtrar por estado activo/inactivo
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
    summary="Crea un {resource}",
)
async def create_{resource}(
    db: DbSession,
    {resource}_in: {Resource}Create,
    current_user: CurrentUser,
) -> {Resource}Response:
    """
    Crea un nuevo {resource}.
    """
    # Verificar la unicidad si es necesario
    existing = await crud_{resource}.get_by_name(db, name={resource}_in.name)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ya existe un {resource} con este nombre",
        )

    {resource} = await crud_{resource}.create(db, obj_in={resource}_in)
    return {Resource}Response.model_validate({resource})


@router.get("/{id}", response_model={Resource}Response, summary="Obtiene un {resource}")
async def get_{resource}(
    id: UUID,
    db: DbSession,
    current_user: CurrentUser,
) -> {Resource}Response:
    """
    Obtiene un {resource} por su ID.
    """
    {resource} = await crud_{resource}.get(db, id=id)
    if not {resource}:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="{Resource} no encontrado",
        )
    return {Resource}Response.model_validate({resource})


@router.patch("/{id}", response_model={Resource}Response, summary="Actualiza un {resource}")
async def update_{resource}(
    id: UUID,
    db: DbSession,
    {resource}_in: {Resource}Update,
    current_user: CurrentUser,
) -> {Resource}Response:
    """
    Actualiza un {resource} existente.
    """
    {resource} = await crud_{resource}.get(db, id=id)
    if not {resource}:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="{Resource} no encontrado",
        )

    # Verificar la unicidad del nombre si ha cambiado
    if {resource}_in.name and {resource}_in.name != {resource}.name:
        existing = await crud_{resource}.get_by_name(db, name={resource}_in.name)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Ya existe un {resource} con este nombre",
            )

    {resource} = await crud_{resource}.update(db, db_obj={resource}, obj_in={resource}_in)
    return {Resource}Response.model_validate({resource})


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT, summary="Elimina un {resource}")
async def delete_{resource}(
    id: UUID,
    db: DbSession,
    current_user: CurrentUser,
) -> None:
    """
    Elimina un {resource}.
    """
    {resource} = await crud_{resource}.get(db, id=id)
    if not {resource}:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="{Resource} no encontrado",
        )

    await crud_{resource}.remove(db, id=id)
```

### Paso 6: Tests

```python
# app/tests/api/v1/test_{resource}.py
import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.tests.utils.{resource} import create_random_{resource}


@pytest.mark.asyncio
class Test{Resource}Endpoints:
    """Tests de los endpoints de {resource}."""

    async def test_create_{resource}(
        self,
        client: AsyncClient,
        db: AsyncSession,
        auth_headers: dict,
    ):
        """Test de creación de un {resource}."""
        data = {
            "name": "Test {Resource}",
            "description": "Descripción de prueba",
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
        """Test de creación con nombre duplicado."""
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
        """Test de obtención de un {resource}."""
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
        """Test de obtención de un {resource} inexistente."""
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
        """Test de la lista de {resource}s."""
        # Crear varios {resource}s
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
        """Test de paginación."""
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
        """Test de actualización de un {resource}."""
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
        """Test de eliminación de un {resource}."""
        {resource} = await create_random_{resource}(db)
        response = await client.delete(
            f"/api/v1/{resource}s/{{resource}.id}",
            headers=auth_headers,
        )
        assert response.status_code == 204

        # Verificar la eliminación
        response = await client.get(
            f"/api/v1/{resource}s/{{resource}.id}",
            headers=auth_headers,
        )
        assert response.status_code == 404
```

### Paso 7: Registro del router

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

### Resumen

```
══════════════════════════════════════════════════════════════
✅ ENDPOINT GENERADO - {resource}
══════════════════════════════════════════════════════════════

📁 Archivos creados:
- app/models/{resource}.py
- app/schemas/{resource}.py
- app/crud/{resource}.py
- app/api/v1/endpoints/{resource}.py
- app/tests/api/v1/test_{resource}.py

🔗 Endpoints disponibles:
- GET    /api/v1/{resource}s/     - Lista paginada
- POST   /api/v1/{resource}s/     - Creación
- GET    /api/v1/{resource}s/{id} - Detalle
- PATCH  /api/v1/{resource}s/{id} - Actualización
- DELETE /api/v1/{resource}s/{id} - Eliminación

🔧 Próximos pasos:
1. Añadir el router en app/api/v1/api.py
2. Crear la migración de Alembic
3. Lanzar los tests: pytest app/tests/api/v1/test_{resource}.py
```
