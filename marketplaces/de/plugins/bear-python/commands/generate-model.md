---
description: Generierung eines SQLAlchemy-Modells
argument-hint: [arguments]
---

# Generierung eines SQLAlchemy-Modells

Du bist ein erfahrener Python-Entwickler. Du erzeugst ein vollständiges SQLAlchemy-Modell mit Beziehungen, Validierungen und Alembic-Migration.

## Arguments
$ARGUMENTS

Argumente:
- Name des Modells (z. B. `User`, `Product`, `Order`)
- (Optional) Felder im Format field:type (z. B. `name:str email:str:unique`)

Beispiel: `/bear-python:generate-model Product name:str price:decimal category_id:uuid:fk`

## Plan-Modus

> **Der Plan-Modus ist Pflicht.** Vor der Ausführung aktiviert Claude den Plan-Modus, um den betroffenen Code zu analysieren, einen Umsetzungsplan vorzuschlagen und vor jeder Änderung auf deine Bestätigung zu warten.

## AUFTRAG

### Schritt 1: Anforderungen analysieren

Zu ermitteln:
- Name des Modells und der Tabelle
- Felder und ihre Typen
- Beziehungen (ForeignKey, OneToMany, ManyToMany)
- Indizes und Constraints
- Validierungen

### Schritt 2: SQLAlchemy-2.1-Modell

> **Migration 2.0 → 2.1 (wichtigste Punkte):** Python 3.11+ erforderlich; `greenlet` wird nicht mehr standardmäßig installiert (asyncio: Extra `sqlalchemy[asyncio]`); Standardtreiber für PostgreSQL = psycopg 3; der Autoflush der `Session` erfolgt jetzt immer (auch bei Core/Text); `Select.filter_by()` löst `AmbiguousColumnError` aus, wenn der Name mehrdeutig ist; Standardwerte gemappter Dataclasses werden über einen Deskriptor bereitgestellt. Quelle: docs.sqlalchemy.org/en/21/changelog/migration_21.html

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
    Modell {Model}.

    Stellt {description} dar.

    Attributes:
        id: Eindeutige UUID
        name: Name des {model}
        description: Optionale Beschreibung
        price: Preis des {model}
        is_active: Status aktiv/inaktiv
        category_id: ID der übergeordneten Kategorie
        created_at: Erstellungsdatum
        updated_at: Datum der letzten Änderung
    """
    __tablename__ = "{model}s"

    # Tabellen-Constraints
    __table_args__ = (
        UniqueConstraint("name", "category_id", name="uq_{model}_name_category"),
        CheckConstraint("price >= 0", name="ck_{model}_price_positive"),
        Index("ix_{model}s_category_active", "category_id", "is_active"),
    )

    # Spalten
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
        """Prüft, ob {model} auf Lager ist."""
        return self.quantity > 0

    def update_stock(self, quantity_change: int) -> None:
        """Aktualisiert den Bestand."""
        new_quantity = self.quantity + quantity_change
        if new_quantity < 0:
            raise ValueError("Bestand nicht ausreichend")
        self.quantity = new_quantity
```

### Schritt 3: Gängige Spaltentypen

```python
# Referenz der SQLAlchemy-Typen

from sqlalchemy import (
    # Numerisch
    Integer,
    BigInteger,
    SmallInteger,
    Numeric,      # Decimal mit Genauigkeit
    Float,

    # Text
    String,       # VARCHAR
    Text,         # TEXT (unbegrenzt)

    # Datum/Uhrzeit
    Date,
    Time,
    DateTime,
    Interval,

    # Boolesch
    Boolean,

    # Binär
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

# Spaltenbeispiele
class ExampleModel(Base):
    # UUID
    id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), primary_key=True)

    # String mit Länge
    email: Mapped[str] = mapped_column(String(255), unique=True)

    # Exaktes Decimal (für Geldbeträge)
    price: Mapped[Decimal] = mapped_column(Numeric(10, 2))

    # PostgreSQL-JSON
    metadata_: Mapped[dict] = mapped_column(JSONB, default=dict)

    # PostgreSQL-Array
    tags: Mapped[list[str]] = mapped_column(ARRAY(String), default=list)

    # Enum
    status: Mapped[str] = mapped_column(
        ENUM("pending", "active", "archived", name="status_enum")
    )
```

### Schritt 4: Beziehungen

```python
# Gängige Beziehungen

# One-to-Many (Parent)
class Category(Base):
    __tablename__ = "categories"

    id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), primary_key=True)
    name: Mapped[str] = mapped_column(String(255))

    # Beziehung zu den Kindern
    products: Mapped[list["Product"]] = relationship(
        "Product",
        back_populates="category",
        cascade="all, delete-orphan",  # Kinder löschen, wenn das Elternobjekt gelöscht wird
    )

# One-to-Many (Child)
class Product(Base):
    __tablename__ = "products"

    id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), primary_key=True)
    category_id: Mapped[UUID | None] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("categories.id", ondelete="SET NULL"),
    )

    # Beziehung zum Elternobjekt
    category: Mapped["Category | None"] = relationship(
        "Category",
        back_populates="products",
    )

# Many-to-Many
class ProductTag(Base):
    """Verknüpfungstabelle."""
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

### Schritt 5: Alembic-Migration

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

    # Indizes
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

### Schritt 6: Befehle

```bash
# Migration automatisch erzeugen
alembic revision --autogenerate -m "Create {model}s table"

# Migration prüfen
alembic upgrade --sql head

# Migration anwenden
alembic upgrade head

# Bei Bedarf Rollback
alembic downgrade -1
```

### Zusammenfassung

```
══════════════════════════════════════════════════════════════
✅ MODELL ERZEUGT - {Model}
══════════════════════════════════════════════════════════════

📁 Erstellte Dateien:
- app/models/{model}.py

📊 Tabellenstruktur:
| Spalte | Typ | Constraints |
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

🔗 Beziehungen:
- category: ManyToOne -> Category
- order_items: OneToMany -> OrderItem

🔧 Befehle:
# Migration erzeugen
alembic revision --autogenerate -m "Create {model}s table"

# Anwenden
alembic upgrade head
```
