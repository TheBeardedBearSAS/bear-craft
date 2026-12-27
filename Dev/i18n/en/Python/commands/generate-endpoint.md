---
description: Generate FastAPI Endpoint
argument-hint: [arguments]
---

# Generate FastAPI Endpoint

You are a senior Python developer. You must generate a complete FastAPI endpoint with Pydantic validation, error handling and tests.

## Arguments
$ARGUMENTS

Arguments:
- Resource name (e.g. `user`, `product`, `order`)
- (Optional) Type (crud, list, detail, action)

Example: `/bear-python:generate-endpoint user crud`

## Plan Mode

> **Plan mode is mandatory.** Before executing, Claude activates plan mode to analyze impacted code, propose an implementation plan, and wait for your validation before making any changes.

## MISSION

### Step 1: Endpoint Structure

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

### Step 2: SQLAlchemy Model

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

### Step 3: Pydantic Schemas

```python
# app/schemas/{resource}.py
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class {Resource}Base(BaseModel):
    """Base schema for {Resource}."""
    name: str = Field(..., min_length=1, max_length=255, description="Resource name")
    description: str | None = Field(None, description="Optional description")
    is_active: bool = Field(True, description="Active/inactive status")


class {Resource}Create({Resource}Base):
    """Schema for creation."""
    pass


class {Resource}Update(BaseModel):
    """Schema for update (all fields optional)."""
    name: str | None = Field(None, min_length=1, max_length=255)
    description: str | None = None
    is_active: bool | None = None


class {Resource}InDB({Resource}Base):
    """Schema for reading from the DB."""
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    created_at: datetime
    updated_at: datetime


class {Resource}Response({Resource}InDB):
    """API response schema."""
    pass


class {Resource}List(BaseModel):
    """Schema for the paginated list."""
    items: list[{Resource}Response]
    total: int
    page: int
    size: int
    pages: int
```

### Step 4: CRUD Operations

```python
# app/crud/{resource}.py
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.crud.base import CRUDBase
from app.models.{resource} import {Resource}
from app.schemas.{resource} import {Resource}Create, {Resource}Update


class CRUD{Resource}(CRUDBase[{Resource}, {Resource}Create, {Resource}Update]):
    """CRUD operations for {Resource}."""

    async def get_by_name(
        self, db: AsyncSession, *, name: str
    ) -> {Resource} | None:
        """Retrieves by name."""
        result = await db.execute(
            select({Resource}).where({Resource}.name == name)
        )
        return result.scalar_one_or_none()

    async def get_active(
        self, db: AsyncSession, *, skip: int = 0, limit: int = 100
    ) -> list[{Resource}]:
        """Retrieves active items only."""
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
        """Retrieves with pagination."""
        query = select({Resource})
        count_query = select(func.count()).select_from({Resource})

        if is_active is not None:
            query = query.where({Resource}.is_active == is_active)
            count_query = count_query.where({Resource}.is_active == is_active)

        # Count total
        total_result = await db.execute(count_query)
        total = total_result.scalar() or 0

        # Get items
        result = await db.execute(
            query.offset((page - 1) * size).limit(size)
        )
        items = list(result.scalars().all())

        return items, total


{resource} = CRUD{Resource}({Resource})
```

### Step 5: FastAPI Endpoint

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


@router.get("/", response_model={Resource}List, summary="List {resource}s")
async def list_{resource}s(
    db: DbSession,
    current_user: CurrentUser,
    page: Annotated[int, Query(ge=1, description="Page number")] = 1,
    size: Annotated[int, Query(ge=1, le=100, description="Page size")] = 20,
    is_active: Annotated[bool | None, Query(description="Filter by status")] = None,
) -> {Resource}List:
    """
    Retrieves the paginated list of {resource}s.

    - **page**: Page number (default: 1)
    - **size**: Number of items per page (default: 20, max: 100)
    - **is_active**: Filter by active/inactive status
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
    summary="Create a {resource}",
)
async def create_{resource}(
    db: DbSession,
    {resource}_in: {Resource}Create,
    current_user: CurrentUser,
) -> {Resource}Response:
    """
    Creates a new {resource}.
    """
    # Check uniqueness if needed
    existing = await crud_{resource}.get_by_name(db, name={resource}_in.name)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A {resource} with this name already exists",
        )

    {resource} = await crud_{resource}.create(db, obj_in={resource}_in)
    return {Resource}Response.model_validate({resource})


@router.get("/{id}", response_model={Resource}Response, summary="Get a {resource}")
async def get_{resource}(
    id: UUID,
    db: DbSession,
    current_user: CurrentUser,
) -> {Resource}Response:
    """
    Retrieves a {resource} by its ID.
    """
    {resource} = await crud_{resource}.get(db, id=id)
    if not {resource}:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="{Resource} not found",
        )
    return {Resource}Response.model_validate({resource})


@router.patch("/{id}", response_model={Resource}Response, summary="Update a {resource}")
async def update_{resource}(
    id: UUID,
    db: DbSession,
    {resource}_in: {Resource}Update,
    current_user: CurrentUser,
) -> {Resource}Response:
    """
    Updates an existing {resource}.
    """
    {resource} = await crud_{resource}.get(db, id=id)
    if not {resource}:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="{Resource} not found",
        )

    # Check name uniqueness if changed
    if {resource}_in.name and {resource}_in.name != {resource}.name:
        existing = await crud_{resource}.get_by_name(db, name={resource}_in.name)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="A {resource} with this name already exists",
            )

    {resource} = await crud_{resource}.update(db, db_obj={resource}, obj_in={resource}_in)
    return {Resource}Response.model_validate({resource})


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT, summary="Delete a {resource}")
async def delete_{resource}(
    id: UUID,
    db: DbSession,
    current_user: CurrentUser,
) -> None:
    """
    Deletes a {resource}.
    """
    {resource} = await crud_{resource}.get(db, id=id)
    if not {resource}:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="{Resource} not found",
        )

    await crud_{resource}.remove(db, id=id)
```

### Step 6: Tests

```python
# app/tests/api/v1/test_{resource}.py
import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.tests.utils.{resource} import create_random_{resource}


@pytest.mark.asyncio
class Test{Resource}Endpoints:
    """Tests for the {resource} endpoints."""

    async def test_create_{resource}(
        self,
        client: AsyncClient,
        db: AsyncSession,
        auth_headers: dict,
    ):
        """Test creation of a {resource}."""
        data = {
            "name": "Test {Resource}",
            "description": "Test description",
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
        """Test creation with a duplicate name."""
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
        """Test retrieval of a {resource}."""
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
        """Test retrieval of a nonexistent {resource}."""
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
        """Test listing {resource}s."""
        # Create several {resource}s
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
        """Test pagination."""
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
        """Test update of a {resource}."""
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
        """Test deletion of a {resource}."""
        {resource} = await create_random_{resource}(db)
        response = await client.delete(
            f"/api/v1/{resource}s/{{resource}.id}",
            headers=auth_headers,
        )
        assert response.status_code == 204

        # Check the deletion
        response = await client.get(
            f"/api/v1/{resource}s/{{resource}.id}",
            headers=auth_headers,
        )
        assert response.status_code == 404
```

### Step 7: Router Registration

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

### Summary

```
══════════════════════════════════════════════════════════════
✅ ENDPOINT GENERATED - {resource}
══════════════════════════════════════════════════════════════

📁 Files created:
- app/models/{resource}.py
- app/schemas/{resource}.py
- app/crud/{resource}.py
- app/api/v1/endpoints/{resource}.py
- app/tests/api/v1/test_{resource}.py

🔗 Available endpoints:
- GET    /api/v1/{resource}s/     - Paginated list
- POST   /api/v1/{resource}s/     - Creation
- GET    /api/v1/{resource}s/{id} - Detail
- PATCH  /api/v1/{resource}s/{id} - Update
- DELETE /api/v1/{resource}s/{id} - Deletion

🔧 Next steps:
1. Add the router to app/api/v1/api.py
2. Create the Alembic migration
3. Run the tests: pytest app/tests/api/v1/test_{resource}.py
```
