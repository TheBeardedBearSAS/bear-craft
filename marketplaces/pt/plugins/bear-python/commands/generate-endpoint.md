---
description: Geração de um endpoint FastAPI
argument-hint: [arguments]
---

# Geração de um endpoint FastAPI

Você é um desenvolvedor Python sênior. Deve gerar um endpoint FastAPI completo com validação Pydantic, tratamento de erros e testes.

## Arguments
$ARGUMENTS

Argumentos:
- Nome do recurso (ex.: `user`, `product`, `order`)
- (Opcional) Tipo (crud, list, detail, action)

Exemplo: `/bear-python:generate-endpoint user crud`

## Modo Plano

> **O modo plano é obrigatório.** Antes de executar, Claude ativa o modo plano para analisar o código afetado, propor um plano de implementação e aguardar sua validação antes de qualquer alteração.

## MISSÃO

### Etapa 1: Estrutura do endpoint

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

### Etapa 2: Modelo SQLAlchemy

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

### Etapa 3: Schemas Pydantic

```python
# app/schemas/{resource}.py
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class {Resource}Base(BaseModel):
    """Schema base para {Resource}."""
    name: str = Field(..., min_length=1, max_length=255, description="Nome do recurso")
    description: str | None = Field(None, description="Descrição opcional")
    is_active: bool = Field(True, description="Status ativo/inativo")


class {Resource}Create({Resource}Base):
    """Schema para criação."""
    pass


class {Resource}Update(BaseModel):
    """Schema para atualização (todos os campos opcionais)."""
    name: str | None = Field(None, min_length=1, max_length=255)
    description: str | None = None
    is_active: bool | None = None


class {Resource}InDB({Resource}Base):
    """Schema para leitura do banco."""
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    created_at: datetime
    updated_at: datetime


class {Resource}Response({Resource}InDB):
    """Schema de resposta da API."""
    pass


class {Resource}List(BaseModel):
    """Schema para a lista paginada."""
    items: list[{Resource}Response]
    total: int
    page: int
    size: int
    pages: int
```

### Etapa 4: Operações CRUD

```python
# app/crud/{resource}.py
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.crud.base import CRUDBase
from app.models.{resource} import {Resource}
from app.schemas.{resource} import {Resource}Create, {Resource}Update


class CRUD{Resource}(CRUDBase[{Resource}, {Resource}Create, {Resource}Update]):
    """Operações CRUD para {Resource}."""

    async def get_by_name(
        self, db: AsyncSession, *, name: str
    ) -> {Resource} | None:
        """Busca por nome."""
        result = await db.execute(
            select({Resource}).where({Resource}.name == name)
        )
        return result.scalar_one_or_none()

    async def get_active(
        self, db: AsyncSession, *, skip: int = 0, limit: int = 100
    ) -> list[{Resource}]:
        """Busca somente os ativos."""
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
        """Busca com paginação."""
        query = select({Resource})
        count_query = select(func.count()).select_from({Resource})

        if is_active is not None:
            query = query.where({Resource}.is_active == is_active)
            count_query = count_query.where({Resource}.is_active == is_active)

        # Total
        total_result = await db.execute(count_query)
        total = total_result.scalar() or 0

        # Itens
        result = await db.execute(
            query.offset((page - 1) * size).limit(size)
        )
        items = list(result.scalars().all())

        return items, total


{resource} = CRUD{Resource}({Resource})
```

### Etapa 5: Endpoint FastAPI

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


@router.get("/", response_model={Resource}List, summary="Lista os {resource}s")
async def list_{resource}s(
    db: DbSession,
    current_user: CurrentUser,
    page: Annotated[int, Query(ge=1, description="Número da página")] = 1,
    size: Annotated[int, Query(ge=1, le=100, description="Tamanho da página")] = 20,
    is_active: Annotated[bool | None, Query(description="Filtrar por status")] = None,
) -> {Resource}List:
    """
    Retorna a lista paginada de {resource}s.

    - **page**: Número da página (padrão: 1)
    - **size**: Número de itens por página (padrão: 20, máx.: 100)
    - **is_active**: Filtrar por status ativo/inativo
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
    summary="Cria um {resource}",
)
async def create_{resource}(
    db: DbSession,
    {resource}_in: {Resource}Create,
    current_user: CurrentUser,
) -> {Resource}Response:
    """
    Cria um novo {resource}.
    """
    # Verificar a unicidade, se necessário
    existing = await crud_{resource}.get_by_name(db, name={resource}_in.name)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Já existe um {resource} com esse nome",
        )

    {resource} = await crud_{resource}.create(db, obj_in={resource}_in)
    return {Resource}Response.model_validate({resource})


@router.get("/{id}", response_model={Resource}Response, summary="Obtém um {resource}")
async def get_{resource}(
    id: UUID,
    db: DbSession,
    current_user: CurrentUser,
) -> {Resource}Response:
    """
    Obtém um {resource} pelo ID.
    """
    {resource} = await crud_{resource}.get(db, id=id)
    if not {resource}:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="{Resource} não encontrado",
        )
    return {Resource}Response.model_validate({resource})


@router.patch("/{id}", response_model={Resource}Response, summary="Atualiza um {resource}")
async def update_{resource}(
    id: UUID,
    db: DbSession,
    {resource}_in: {Resource}Update,
    current_user: CurrentUser,
) -> {Resource}Response:
    """
    Atualiza um {resource} existente.
    """
    {resource} = await crud_{resource}.get(db, id=id)
    if not {resource}:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="{Resource} não encontrado",
        )

    # Verificar a unicidade do nome, se alterado
    if {resource}_in.name and {resource}_in.name != {resource}.name:
        existing = await crud_{resource}.get_by_name(db, name={resource}_in.name)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Já existe um {resource} com esse nome",
            )

    {resource} = await crud_{resource}.update(db, db_obj={resource}, obj_in={resource}_in)
    return {Resource}Response.model_validate({resource})


@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT, summary="Exclui um {resource}")
async def delete_{resource}(
    id: UUID,
    db: DbSession,
    current_user: CurrentUser,
) -> None:
    """
    Exclui um {resource}.
    """
    {resource} = await crud_{resource}.get(db, id=id)
    if not {resource}:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="{Resource} não encontrado",
        )

    await crud_{resource}.remove(db, id=id)
```

### Etapa 6: Testes

```python
# app/tests/api/v1/test_{resource}.py
import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.tests.utils.{resource} import create_random_{resource}


@pytest.mark.asyncio
class Test{Resource}Endpoints:
    """Testes dos endpoints de {resource}."""

    async def test_create_{resource}(
        self,
        client: AsyncClient,
        db: AsyncSession,
        auth_headers: dict,
    ):
        """Teste de criação de um {resource}."""
        data = {
            "name": "Test {Resource}",
            "description": "Descrição de teste",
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
        """Teste de criação com nome duplicado."""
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
        """Teste de leitura de um {resource}."""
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
        """Teste de leitura de um {resource} inexistente."""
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
        """Teste da lista de {resource}s."""
        # Criar vários {resource}s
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
        """Teste de paginação."""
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
        """Teste de atualização de um {resource}."""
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
        """Teste de exclusão de um {resource}."""
        {resource} = await create_random_{resource}(db)
        response = await client.delete(
            f"/api/v1/{resource}s/{{resource}.id}",
            headers=auth_headers,
        )
        assert response.status_code == 204

        # Verificar a exclusão
        response = await client.get(
            f"/api/v1/{resource}s/{{resource}.id}",
            headers=auth_headers,
        )
        assert response.status_code == 404
```

### Etapa 7: Registro do router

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

### Resumo

```
══════════════════════════════════════════════════════════════
✅ ENDPOINT GERADO - {resource}
══════════════════════════════════════════════════════════════

📁 Arquivos criados:
- app/models/{resource}.py
- app/schemas/{resource}.py
- app/crud/{resource}.py
- app/api/v1/endpoints/{resource}.py
- app/tests/api/v1/test_{resource}.py

🔗 Endpoints disponíveis:
- GET    /api/v1/{resource}s/     - Lista paginada
- POST   /api/v1/{resource}s/     - Criação
- GET    /api/v1/{resource}s/{id} - Detalhe
- PATCH  /api/v1/{resource}s/{id} - Atualização
- DELETE /api/v1/{resource}s/{id} - Exclusão

🔧 Próximos passos:
1. Adicionar o router em app/api/v1/api.py
2. Criar a migração do Alembic
3. Executar os testes: pytest app/tests/api/v1/test_{resource}.py
```
