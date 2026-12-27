---
description: Generate SQLAlchemy Model
argument-hint: [arguments]
---

# Generate SQLAlchemy Model

You are a senior Python developer. You must generate a complete SQLAlchemy model with relationships, validations and an Alembic migration.

## Arguments
$ARGUMENTS

Arguments:
- Model name (e.g. `User`, `Product`, `Order`)
- (Optional) Fields in field:type format (e.g. `name:str email:str:unique`)

Example: `/bear-python:generate-model Product name:str price:decimal category_id:uuid:fk`

## Plan Mode

> **Plan mode is mandatory.** Before executing, Claude activates plan mode to analyze impacted code, propose an implementation plan, and wait for your validation before making any changes.

## MISSION

### Step 1: Analyze the Requirements

Identify:
- Model and table name
- Fields and their types
- Relationships (ForeignKey, OneToMany, ManyToMany)
- Indexes and constraints
- Validations

### Step 2: SQLAlchemy 2.1 Model

> **2.0 → 2.1 migration (main points):** Python 3.11+ required; `greenlet` is no longer installed by default (asyncio: `sqlalchemy[asyncio]` extra); default PostgreSQL driver = psycopg 3; `Session` autoflush is now unconditional (including Core/text); `Select.filter_by()` raises `AmbiguousColumnError` if the name is ambiguous; mapped dataclass defaults are provided through a descriptor. Source: docs.sqlalchemy.org/en/21/changelog/migration_21.html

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
    {Model} model.

    Represents {description}.

    Attributes:
        id: Unique UUID identifier
        name: Name of the {model}
        description: Optional description
        price: Price of the {model}
        is_active: Active/inactive status
        category_id: ID of the parent category
        created_at: Creation date
        updated_at: Last modification date
    """
    __tablename__ = "{model}s"

    # Table constraints
    __table_args__ = (
        UniqueConstraint("name", "category_id", name="uq_{model}_name_category"),
        CheckConstraint("price >= 0", name="ck_{model}_price_positive"),
        Index("ix_{model}s_category_active", "category_id", "is_active"),
    )

    # Columns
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
        """Checks whether the {model} is in stock."""
        return self.quantity > 0

    def update_stock(self, quantity_change: int) -> None:
        """Updates the stock."""
        new_quantity = self.quantity + quantity_change
        if new_quantity < 0:
            raise ValueError("Insufficient stock")
        self.quantity = new_quantity
```

### Step 3: Common Column Types

```python
# SQLAlchemy type reference

from sqlalchemy import (
    # Numeric
    Integer,
    BigInteger,
    SmallInteger,
    Numeric,      # Decimal with precision
    Float,

    # Text
    String,       # VARCHAR
    Text,         # TEXT (unlimited)

    # Date/Time
    Date,
    Time,
    DateTime,
    Interval,

    # Boolean
    Boolean,

    # Binary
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

# Column examples
class ExampleModel(Base):
    # UUID
    id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), primary_key=True)

    # String with length
    email: Mapped[str] = mapped_column(String(255), unique=True)

    # Exact decimal (for money)
    price: Mapped[Decimal] = mapped_column(Numeric(10, 2))

    # JSON PostgreSQL
    metadata_: Mapped[dict] = mapped_column(JSONB, default=dict)

    # Array PostgreSQL
    tags: Mapped[list[str]] = mapped_column(ARRAY(String), default=list)

    # Enum
    status: Mapped[str] = mapped_column(
        ENUM("pending", "active", "archived", name="status_enum")
    )
```

### Step 4: Relationships

```python
# Common relationships

# One-to-Many (Parent)
class Category(Base):
    __tablename__ = "categories"

    id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), primary_key=True)
    name: Mapped[str] = mapped_column(String(255))

    # Relationship to the children
    products: Mapped[list["Product"]] = relationship(
        "Product",
        back_populates="category",
        cascade="all, delete-orphan",  # Delete the children if the parent is deleted
    )

# One-to-Many (Child)
class Product(Base):
    __tablename__ = "products"

    id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), primary_key=True)
    category_id: Mapped[UUID | None] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("categories.id", ondelete="SET NULL"),
    )

    # Relationship to the parent
    category: Mapped["Category | None"] = relationship(
        "Category",
        back_populates="products",
    )

# Many-to-Many
class ProductTag(Base):
    """Association table."""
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

### Step 5: Alembic Migration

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

# revision identifiers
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

    # Indexes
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

### Step 6: Commands

```bash
# Generate the migration automatically
alembic revision --autogenerate -m "Create {model}s table"

# Check the migration
alembic upgrade --sql head

# Apply the migration
alembic upgrade head

# Rollback if needed
alembic downgrade -1
```

### Summary

```
══════════════════════════════════════════════════════════════
✅ MODEL GENERATED - {Model}
══════════════════════════════════════════════════════════════

📁 Files created:
- app/models/{model}.py

📊 Table structure:
| Column | Type | Constraints |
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

🔗 Relationships:
- category: ManyToOne -> Category
- order_items: OneToMany -> OrderItem

🔧 Commands:
# Generate the migration
alembic revision --autogenerate -m "Create {model}s table"

# Apply
alembic upgrade head
```
