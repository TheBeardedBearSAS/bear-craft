---
description: Geração de um modelo SQLAlchemy
argument-hint: [arguments]
---

# Geração de um modelo SQLAlchemy

Você é um desenvolvedor Python sênior. Deve gerar um modelo SQLAlchemy completo com relacionamentos, validações e migração do Alembic.

## Arguments
$ARGUMENTS

Argumentos:
- Nome do modelo (ex.: `User`, `Product`, `Order`)
- (Opcional) Campos no formato field:type (ex.: `name:str email:str:unique`)

Exemplo: `/bear-python:generate-model Product name:str price:decimal category_id:uuid:fk`

## Modo Plano

> **O modo plano é obrigatório.** Antes de executar, Claude ativa o modo plano para analisar o código afetado, propor um plano de implementação e aguardar sua validação antes de qualquer alteração.

## MISSÃO

### Etapa 1: Analisar os requisitos

Identificar:
- Nome do modelo e da tabela
- Campos e seus tipos
- Relacionamentos (ForeignKey, OneToMany, ManyToMany)
- Índices e restrições
- Validações

### Etapa 2: Modelo SQLAlchemy 2.1

> **Migração 2.0 → 2.1 (pontos principais):** Python 3.11+ obrigatório; `greenlet` não é mais instalado por padrão (asyncio: extra `sqlalchemy[asyncio]`); driver PostgreSQL padrão = psycopg 3; o autoflush da `Session` agora é incondicional (inclusive Core/texto); `Select.filter_by()` lança `AmbiguousColumnError` se o nome for ambíguo; os valores padrão de dataclasses mapeadas são fornecidos por um descritor. Fonte: docs.sqlalchemy.org/en/21/changelog/migration_21.html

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
        name: Nome do {model}
        description: Descrição opcional
        price: Preço do {model}
        is_active: Status ativo/inativo
        category_id: ID da categoria pai
        created_at: Data de criação
        updated_at: Data da última alteração
    """
    __tablename__ = "{model}s"

    # Restrições da tabela
    __table_args__ = (
        UniqueConstraint("name", "category_id", name="uq_{model}_name_category"),
        CheckConstraint("price >= 0", name="ck_{model}_price_positive"),
        Index("ix_{model}s_category_active", "category_id", "is_active"),
    )

    # Colunas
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
        """Verifica se o {model} está em estoque."""
        return self.quantity > 0

    def update_stock(self, quantity_change: int) -> None:
        """Atualiza o estoque."""
        new_quantity = self.quantity + quantity_change
        if new_quantity < 0:
            raise ValueError("Estoque insuficiente")
        self.quantity = new_quantity
```

### Etapa 3: Tipos de coluna comuns

```python
# Referência de tipos SQLAlchemy

from sqlalchemy import (
    # Numéricos
    Integer,
    BigInteger,
    SmallInteger,
    Numeric,      # Decimal com precisão
    Float,

    # Texto
    String,       # VARCHAR
    Text,         # TEXT (ilimitado)

    # Data/Hora
    Date,
    Time,
    DateTime,
    Interval,

    # Booleano
    Boolean,

    # Binário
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

# Exemplos de colunas
class ExampleModel(Base):
    # UUID
    id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), primary_key=True)

    # String com tamanho
    email: Mapped[str] = mapped_column(String(255), unique=True)

    # Decimal exato (para dinheiro)
    price: Mapped[Decimal] = mapped_column(Numeric(10, 2))

    # JSON do PostgreSQL
    metadata_: Mapped[dict] = mapped_column(JSONB, default=dict)

    # Array do PostgreSQL
    tags: Mapped[list[str]] = mapped_column(ARRAY(String), default=list)

    # Enum
    status: Mapped[str] = mapped_column(
        ENUM("pending", "active", "archived", name="status_enum")
    )
```

### Etapa 4: Relacionamentos

```python
# Relacionamentos comuns

# One-to-Many (Parent)
class Category(Base):
    __tablename__ = "categories"

    id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), primary_key=True)
    name: Mapped[str] = mapped_column(String(255))

    # Relacionamento com os filhos
    products: Mapped[list["Product"]] = relationship(
        "Product",
        back_populates="category",
        cascade="all, delete-orphan",  # Excluir os filhos se o pai for excluído
    )

# One-to-Many (Child)
class Product(Base):
    __tablename__ = "products"

    id: Mapped[UUID] = mapped_column(PGUUID(as_uuid=True), primary_key=True)
    category_id: Mapped[UUID | None] = mapped_column(
        PGUUID(as_uuid=True),
        ForeignKey("categories.id", ondelete="SET NULL"),
    )

    # Relacionamento com o pai
    category: Mapped["Category | None"] = relationship(
        "Category",
        back_populates="products",
    )

# Many-to-Many
class ProductTag(Base):
    """Tabela de associação."""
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

### Etapa 5: Migração do Alembic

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

### Etapa 6: Comandos

```bash
# Gerar a migração automaticamente
alembic revision --autogenerate -m "Create {model}s table"

# Verificar a migração
alembic upgrade --sql head

# Aplicar a migração
alembic upgrade head

# Rollback, se necessário
alembic downgrade -1
```

### Resumo

```
══════════════════════════════════════════════════════════════
✅ MODELO GERADO - {Model}
══════════════════════════════════════════════════════════════

📁 Arquivos criados:
- app/models/{model}.py

📊 Estrutura da tabela:
| Coluna | Tipo | Restrições |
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

🔗 Relacionamentos:
- category: ManyToOne -> Category
- order_items: OneToMany -> OrderItem

🔧 Comandos:
# Gerar a migração
alembic revision --autogenerate -m "Create {model}s table"

# Aplicar
alembic upgrade head
```
