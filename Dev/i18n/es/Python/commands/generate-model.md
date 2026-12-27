---
description: Generación de un modelo SQLAlchemy
argument-hint: [arguments]
---

# Generación de un modelo SQLAlchemy

Eres un desarrollador Python senior. Debes generar un modelo SQLAlchemy completo con relaciones, validaciones y migración de Alembic.

## Arguments
$ARGUMENTS

Argumentos:
- Nombre del modelo (ej.: `User`, `Product`, `Order`)
- (Opcional) Campos en formato field:type (ej.: `name:str email:str:unique`)

Ejemplo: `/bear-python:generate-model Product name:str price:decimal category_id:uuid:fk`

## Modo Plan

> **El modo plan es obligatorio.** Antes de ejecutar, Claude activa el modo plan para analizar el código afectado, proponer un plan de implementación y esperar su validación antes de cualquier modificación.

## MISIÓN

### Paso 1: Analizar las necesidades

Identificar:
- Nombre del modelo y de la tabla
- Campos y sus tipos
- Relaciones (ForeignKey, OneToMany, ManyToMany)
- Índices y restricciones
- Validaciones

### Paso 2: Modelo SQLAlchemy 2.1

> **Migración 2.0 → 2.1 (puntos principales):** se requiere Python 3.11+; `greenlet` ya no se instala por defecto (asyncio: extra `sqlalchemy[asyncio]`); controlador PostgreSQL por defecto = psycopg 3; el autoflush de `Session` es ahora incondicional (incluido Core/texto); `Select.filter_by()` lanza `AmbiguousColumnError` si el nombre es ambiguo; los valores por defecto de las dataclasses mapeadas se proporcionan mediante un descriptor. Fuente: docs.sqlalchemy.org/en/21/changelog/migration_21.html

```python
# app/models/{model}.py
from datetime import UTC, datetime
from decimal import Decimal
from typing import TYPE_CHECKING
from uuid import UUID, uuid4

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    Numeric,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.dialects.postgresql import UUID as PGUUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base_class import Base

if TYPE_CHECKING:
    from app.models.category import Category
    from app.models.order_item import OrderItem


class {Model}(Base):
    """
    Modelo {Model}.

    Representa {description}.

    Attributes:
        id: Identificador único UUID
        name: Nombre del {model}
        description: Descripción opcional
        price: Precio del {model}
        is_active: Estado activo/inactivo
        category_id: ID de la categoría padre
        created_at: Fecha de creación
        updated_at: Fecha de la última modificación
    """
    __tablename__ = "{model}s"

    # Restricciones de tabla
    __table_args__ = (
        UniqueConstraint("name", "category_id", name="uq_{model}_name_category"),
        CheckConstraint("price >= 0", name="ck_{model}_price_positive"),
        Index("ix_{model}s_category_active", "category_id", "is_active"),
    )

    # Columnas
    id: Mapped[UUID] = mapped_column(
        PGUUID(as_uuid=True),
        primary_key=True,
        default=uuid4,
    )
    name: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
        index=True,
    )
    slug: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
        unique=True,
        index=True,
    )
    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )
    price: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False,
        default=Decimal("0.00"),
    )
    quantity: Mapped[int] = mapped_column(
        default=0,
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        index=True,
    )

    # Foreign Keys
    category_id: Mapped[UUID | None] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("categories.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(UTC),
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(UTC),
        onupdate=lambda: datetime.now(UTC),
    )

    # Relations
    category: Mapped["Category | None"] = relationship(
        "Category",
        back_populates="{model}s",
        lazy="selectin",
    )
    order_items: Mapped[list["OrderItem"]] = relationship(
        "OrderItem",
        back_populates="{model}",
        cascade="all, delete-orphan",
    )

    def __repr__(self) -> str:
        return f"<{Model}(id={self.id}, name={self.name}, price={self.price})>"

    @property
    def is_in_stock(self) -> bool:
        """Comprueba si el {model} está en stock."""
        return self.quantity > 0

    def update_stock(self, quantity_change: int) -> None:
        """Actualiza el stock."""
        new_quantity = self.quantity + quantity_change
        if new_quantity < 0:
            raise ValueError("Stock insuficiente")
        self.quantity = new_quantity
```

### Paso 3: Tipos de columna habituales

```python
# Referencia de tipos SQLAlchemy

from sqlalchemy import (
    # Numéricos
    Integer,
    BigInteger,
    SmallInteger,
    Numeric,      # Decimal con precisión
    Float,

    # Texto
    String,       # VARCHAR
    Text,         # TEXT (ilimitado)

    # Fecha/Hora
    Date,
    Time,
    DateTime,
    Interval,

    # Booleano
    Boolean,

    # Binario
    LargeBinary,

    # JSON
    JSON,
)

from sqlalchemy.dialects.postgresql import (
    UUID,
    ARRAY,
    JSONB,
    INET,
    CIDR,
    MACADDR,
    TSTZRANGE,
    ENUM,
)

# Ejemplos de columnas
class ExampleModel(Base):
    # UUID
    id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), primary_key=True)

    # String con longitud
    email: Mapped[str] = mapped_column(String(255), unique=True)

    # Decimal exacto (para dinero)
    price: Mapped[Decimal] = mapped_column(Numeric(10, 2))

    # JSON de PostgreSQL
    metadata_: Mapped[dict] = mapped_column(JSONB, default=dict)

    # Array de PostgreSQL
    tags: Mapped[list[str]] = mapped_column(ARRAY(String), default=list)

    # Enum
    status: Mapped[str] = mapped_column(
        ENUM("pending", "active", "archived", name="status_enum")
    )
```

### Paso 4: Relaciones

```python
# Relaciones habituales

# One-to-Many (Parent)
class Category(Base):
    __tablename__ = "categories"

    id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), primary_key=True)
    name: Mapped[str] = mapped_column(String(255))

    # Relación hacia los hijos
    products: Mapped[list["Product"]] = relationship(
        "Product",
        back_populates="category",
        cascade="all, delete-orphan",  # Eliminar los hijos si se elimina el padre
    )

# One-to-Many (Child)
class Product(Base):
    __tablename__ = "products"

    id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), primary_key=True)
    category_id: Mapped[UUID | None] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("categories.id", ondelete="SET NULL"),
    )

    # Relación hacia el padre
    category: Mapped["Category | None"] = relationship(
        "Category",
        back_populates="products",
    )

# Many-to-Many
class ProductTag(Base):
    """Tabla de asociación."""
    __tablename__ = "product_tags"

    product_id: Mapped[UUID] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("products.id", ondelete="CASCADE"),
        primary_key=True,
    )
    tag_id: Mapped[UUID] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("tags.id", ondelete="CASCADE"),
        primary_key=True,
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(UTC))

class Product(Base):
    tags: Mapped[list["Tag"]] = relationship(
        "Tag",
        secondary="product_tags",
        back_populates="products",
    )

class Tag(Base):
    products: Mapped[list["Product"]] = relationship(
        "Product",
        secondary="product_tags",
        back_populates="tags",
    )
```

### Paso 5: Migración de Alembic

```python
# alembic/versions/xxxx_create_{model}s_table.py
"""Create {model}s table

Revision ID: xxxxxxxxxxxx
Revises: previous_revision
Create Date: 2024-01-15 10:30:00.000000
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revisión identifiers
revision = 'xxxxxxxxxxxx'
down_revision = 'previous_revision'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        '{model}s',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('name', sa.String(255), nullable=False),
        sa.Column('slug', sa.String(255), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('price', sa.Numeric(10, 2), nullable=False, server_default='0.00'),
        sa.Column('quantity', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('category_id', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
        sa.PrimaryKeyConstraint('id'),
        sa.ForeignKeyConstraint(['category_id'], ['categories.id'], ondelete='SET NULL'),
        sa.UniqueConstraint('name', 'category_id', name='uq_{model}_name_category'),
        sa.CheckConstraint('price >= 0', name='ck_{model}_price_positive'),
    )

    # Índices
    op.create_index('ix_{model}s_name', '{model}s', ['name'])
    op.create_index('ix_{model}s_slug', '{model}s', ['slug'], unique=True)
    op.create_index('ix_{model}s_is_active', '{model}s', ['is_active'])
    op.create_index('ix_{model}s_category_id', '{model}s', ['category_id'])
    op.create_index('ix_{model}s_category_active', '{model}s', ['category_id', 'is_active'])


def downgrade() -> None:
    op.drop_index('ix_{model}s_category_active')
    op.drop_index('ix_{model}s_category_id')
    op.drop_index('ix_{model}s_is_active')
    op.drop_index('ix_{model}s_slug')
    op.drop_index('ix_{model}s_name')
    op.drop_table('{model}s')
```

### Paso 6: Comandos

```bash
# Generar la migración automáticamente
alembic revision --autogenerate -m "Create {model}s table"

# Verificar la migración
alembic upgrade --sql head

# Aplicar la migración
alembic upgrade head

# Rollback si es necesario
alembic downgrade -1
```

### Resumen

```
══════════════════════════════════════════════════════════════
✅ MODELO GENERADO - {Model}
══════════════════════════════════════════════════════════════

📁 Archivos creados:
- app/models/{model}.py

📊 Estructura de la tabla:
| Columna | Tipo | Restricciones |
|---------|------|-------------|
| id | UUID | PK |
| name | VARCHAR(255) | NOT NULL, INDEX |
| slug | VARCHAR(255) | UNIQUE, INDEX |
| description | TEXT | NULLABLE |
| price | NUMERIC(10,2) | DEFAULT 0.00, CHECK >= 0 |
| quantity | INTEGER | DEFAULT 0 |
| is_active | BOOLEAN | DEFAULT true, INDEX |
| category_id | UUID | FK -> categories.id |
| created_at | DATETIME | DEFAULT now() |
| updated_at | DATETIME | DEFAULT now(), ON UPDATE |

🔗 Relaciones:
- category: ManyToOne -> Category
- order_items: OneToMany -> OrderItem

🔧 Comandos:
# Generar la migración
alembic revisión --autogenerate -m "Create {model}s table"

# Aplicar
alembic upgrade head
```
