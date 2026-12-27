# Padrões de código Python

## PEP 8 - Guia de estilo para código Python

### Organização dos imports

```python
# 1. Imports da biblioteca padrão
import os
import sys
from datetime import datetime
from typing import Protocol
from uuid import UUID, uuid4

# 2. Imports de terceiros
import numpy as np
import pandas as pd
from fastapi import FastAPI, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

# 3. Imports locais da aplicação/biblioteca
from myproject.domain.entities.user import User
from myproject.domain.value_objects.email import Email
from myproject.application.use_cases.create_user import CreateUserUseCase

# Ordem alfabética dentro de cada grupo
# Grupos separados por uma linha em branco
```

### Regras de import

```python
# ✅ BOM: Imports explícitos
from typing import List, Dict

# ❌ RUIM: Import com curinga
from typing import *

# ✅ BOM: Import absoluto
from myproject.domain.entities.user import User

# ❌ RUIM: Import relativo para pacotes não adjacentes
from ....domain.entities.user import User

# ✅ ACEITÁVEL: Import relativo para pacotes adjacentes
from .user import User  # No mesmo pacote
from ..entities.user import User  # Pacote pai

# ✅ BOM: Alias para evitar conflitos
from myproject.domain.entities.user import User as DomainUser
from myproject.infrastructure.models.user import User as UserModel
```

### Comprimento de linha

```python
# Máximo de 88 caracteres (ruff format) ou 79 (PEP 8)
# Para docstrings e comentários: 72 caracteres

# ✅ BOM: Continuação implícita
result = some_function(
    argument1,
    argument2,
    argument3,
    keyword_arg1=value1,
    keyword_arg2=value2
)

# ✅ BOM: Continuação com parênteses
if (this_is_one_thing
    and that_is_another_thing
    and yet_another_condition):
    do_something()

# ✅ BOM: Encadeamento de métodos
result = (
    some_dataframe
    .filter(lambda x: x > 0)
    .groupby('category')
    .sum()
)

# ❌ RUIM: Backslash
result = some_very_long_function_name(argument1, argument2, \
                                      argument3, argument4)
```

### Indentação

```python
# ✅ BOM: 4 espaços por nível de indentação
def long_function_name(
    var_one,
    var_two,
    var_three,
    var_four
):
    print(var_one)

# ✅ BOM: Alinhamento no delimitador
foo = long_function_name(
    var_one, var_two,
    var_three, var_four
)

# ✅ BOM: Indentação suspensa (hanging indent)
foo = long_function_name(
    var_one,
    var_two,
    var_three,
    var_four
)
```

### Espaçamento

```python
# ✅ BOM: Espaços em volta dos operadores
i = i + 1
submitted += 1
x = x * 2 - 1
hypot2 = x * x + y * y
c = (a + b) * (a - b)

# ❌ RUIM: Sem espaços ou com espaços demais
i=i+1
submitted +=1
x = x*2 - 1
hypot2 = x*x + y*y
c = (a+b) * (a-b)

# ✅ BOM: Sem espaços nos argumentos de função
spam(ham[1], {eggs: 2})
dct['key'] = lst[index]

# ❌ RUIM
spam( ham[ 1 ], { eggs: 2 } )
dct ['key'] = lst [index]

# ✅ BOM: Um espaço depois da vírgula
def complex(real, imag=0.0):
    return magic(r=real, i=imag)

# ❌ RUIM
def complex(real,imag = 0.0):
    return magic(r = real,i = imag)
```

### Convenções de nomes

```python
# MÓDULOS E PACOTES
# snake_case, curto, em minúsculas
# ✅ myproject, user_service, data_processor
# ❌ MyProject, UserService, data-processor

# CLASSES
# PascalCase (CapWords)
# ✅ UserService, OrderRepository, EmailAddress
# ❌ user_service, orderRepository, email_address

class UserService:
    pass

class HTTPResponseError(Exception):
    pass

# FUNÇÕES E MÉTODOS
# snake_case
# ✅ get_user, calculate_total, send_email
# ❌ getUser, CalculateTotal, SendEmail

def calculate_order_total(order):
    pass

# VARIABLES
# snake_case
# ✅ user_count, total_amount, is_active
# ❌ userCount, TotalAmount, IsActive

user_count = 10
total_amount = 100.50
is_active = True

# CONSTANTES
# UPPER_CASE com sublinhados
# ✅ MAX_RETRIES, DEFAULT_TIMEOUT, API_BASE_URL
# ❌ max_retries, DefaultTimeout, apiBaseUrl

MAX_RETRIES = 3
DEFAULT_TIMEOUT = 30
API_BASE_URL = "https://api.example.com"

# VARIÁVEIS PRIVADAS
# Prefixo com um sublinhado
# ✅ _internal_cache, _process_data
# ❌ __private_var (sublinhado duplo = name mangling, raramente necessário)

class MyClass:
    def __init__(self):
        self._internal_state = {}  # Convenção: privado
        self.public_state = {}     # Público

    def _helper_method(self):  # Convenção: privado
        pass

    def public_method(self):   # API pública
        pass

# PROTEÇÃO COM NAME MANGLING
# Sublinhado duplo (raramente necessário)
class MyClass:
    def __init__(self):
        self.__truly_private = 42  # Vira _MyClass__truly_private
```

## Type Hints (PEP 484, 585, 604)

### Tipos básicos

```python
from typing import Union, List, Dict, Set, Tuple, Any

# ✅ BOM: Type hints em tudo
def greet(name: str) -> str:
    return f"Hello, {name}"

# Variáveis anotadas
age: int = 30
price: float = 19.99
is_valid: bool = True
name: str = "John"

# Coleções (Python 3.9+)
# ✅ Sintaxe nova (preferida)
numbers: list[int] = [1, 2, 3]
scores: dict[str, float] = {"math": 95.5}
unique_ids: set[int] = {1, 2, 3}
coordinates: tuple[float, float] = (10.5, 20.3)

# ❌ Sintaxe antiga (obsoleta desde Python 3.9)
from typing import List, Dict, Set, Tuple
numbers: List[int] = [1, 2, 3]
scores: Dict[str, float] = {"math": 95.5}

# Optional (pode ser None)
def find_user(user_id: int) -> User | None:
    """Retorna um User ou None."""
    return user or None

# Union (vários tipos possíveis) - Python 3.10+
def process_id(user_id: int | str) -> None:
    """Aceita int ou str."""
    pass

# Sintaxe antiga de Union (antes do Python 3.10)
from typing import Union
def process_id(user_id: Union[int, str]) -> None:
    pass

# Any (evitar ao máximo)
from typing import Any
def process_data(data: Any) -> Any:  # ❌ Vago demais
    pass
```

### Tipos avançados

```python
from typing import (
    Protocol, Callable,
    Literal, Final, TypedDict, NewType
)
from collections.abc import Sequence, Iterable, Mapping

# Genéricos (PEP 695, Python 3.12+)
def first[T](items: list[T]) -> T | None:
    """Retorna o primeiro elemento ou None."""
    return items[0] if items else None

# Classe genérica
class Stack[T]:
    def __init__(self) -> None:
        self._items: list[T] = []

    def push(self, item: T) -> None:
        self._items.append(item)

    def pop(self) -> T:
        return self._items.pop()

# Protocol (subtipagem estrutural - PEP 544)
class Drawable(Protocol):
    """Interface para objetos desenháveis."""

    def draw(self) -> None:
        """Desenha o objeto."""
        ...

def render(obj: Drawable) -> None:
    """Aceita qualquer objeto com um método draw()."""
    obj.draw()

# Callable
from collections.abc import Callable

def execute_callback(
    callback: Callable[[int, str], bool],
    value: int,
    name: str
) -> bool:
    """Executa um callback com os parâmetros informados."""
    return callback(value, name)

# Literal (valores exatos)
from typing import Literal

def set_mode(mode: Literal["read", "write", "append"]) -> None:
    """O modo deve ser exatamente um destes valores."""
    pass

set_mode("read")  # ✅ OK
set_mode("delete")  # ❌ Type error

# Final (constante)
from typing import Final

MAX_CONNECTIONS: Final = 100
MAX_CONNECTIONS = 200  # ❌ Type error

# TypedDict (dicionários tipados)
from typing import TypedDict

class UserDict(TypedDict):
    id: int
    name: str
    email: str
    is_active: bool

def process_user(user: UserDict) -> None:
    print(user["name"])

# NewType (alias semântico)
from typing import NewType

UserId = NewType('UserId', int)
OrderId = NewType('OrderId', int)

def get_user(user_id: UserId) -> User:
    pass

user_id = UserId(42)
order_id = OrderId(42)

get_user(user_id)    # ✅ OK
get_user(order_id)   # ❌ Erro de tipo (mesmo com o mesmo tipo base)
```

### Type hints em classes

```python
from __future__ import annotations  # PEP 563 - Referências antecipadas
from typing import ClassVar, Self  # Python 3.11+
from dataclasses import dataclass

@dataclass
class User:
    """Usuário do sistema."""

    # Variável de classe
    _instances: ClassVar[int] = 0

    # Variáveis de instância com tipos
    id: int
    name: str
    email: str
    is_active: bool = True

    def __post_init__(self) -> None:
        User._instances += 1

    def deactivate(self) -> None:
        """Desativa o usuário."""
        self.is_active = False

    # Tipo Self (Python 3.11+)
    def clone(self) -> Self:
        """Clona o usuário."""
        return User(
            id=self.id,
            name=self.name,
            email=self.email,
            is_active=self.is_active
        )

    # Antes do Python 3.11
    def clone_old(self) -> User:
        """Clona o usuário."""
        return User(...)

# Referência antecipada (para referências circulares)
class Node:
    def __init__(self, value: int, parent: Node | None = None):
        self.value = value
        self.parent = parent
```

### Verificação de tipos com mypy

```python
# Ignorar o tipo na linha (usar com moderação)
result = some_untyped_library()  # type: ignore

# Mais específico
result = some_untyped_library()  # type: ignore[no-untyped-call]

# Tipos condicionais para o mypy
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    # Imports usados apenas na verificação de tipos
    # Evita imports circulares
    from myproject.domain.entities.order import Order

def process_order(order: Order) -> None:
    pass

# reveal_type para depuração
reveal_type(my_variable)  # mypy mostrará o tipo inferido
```

### Novidades do Python 3.15

Python 3.15 (estável desde 9 de outubro de 2026) traz em especial:
- **PEP 810**: imports preguiçosos explícitos (`lazy import json`, apenas no nível do módulo).
- **PEP 814** (`frozendict`): dicionário imutável nativo.
- **PEP 661** (`sentinel`): tipo nativo para valores sentinela únicos (substitui os `_MISSING = object()` artesanais).
- **PEP 686 / PEP 798**: UTF-8 por padrão no `open()` sem `encoding`; desempacotamento `*` / `**` em compreensões.
- **PEP 799** (`profiling`): `profiling.tracing` (antigo `cProfile`, mantido como alias) e `profiling.sampling` (profiler estatístico Tachyon); o módulo `profile` está obsoleto (remoção em 3.17).
- **`re.prefixmatch()`**: nome explícito de `re.match()`, agora "soft deprecated".

### asyncio: TaskGroup e descontinuações

Prefira `asyncio.TaskGroup` (3.11+) a `asyncio.gather()` quando a falha de uma tarefa precisar cancelar as outras; os erros chegam em um `ExceptionGroup`. Python 3.15 adiciona `TaskGroup.cancel()` para encerrar um grupo antes do fim.

```python
import asyncio


async def fetch(i: int) -> int:
    await asyncio.sleep(0)
    return i


async def fetch_all(ids: list[int]) -> list[int]:
    async with asyncio.TaskGroup() as tg:
        tasks = [tg.create_task(fetch(i)) for i in ids]
    return [task.result() for task in tasks]
```

Obsoletos desde 3.14, remoção em 3.16: `asyncio.iscoroutinefunction()` (use `inspect.iscoroutinefunction()`) e o sistema de políticas de loop, incluindo `get_event_loop_policy()` / `set_event_loop_policy()` (use `asyncio.run(main(), loop_factory=...)` ou `asyncio.Runner`). Desde 3.14, `asyncio.get_event_loop()` lança `RuntimeError` quando não há loop atual. Fonte: https://docs.python.org/3.15/deprecations/pending-removal-in-3.16.html

Fonte: docs.python.org/3.15/whatsnew/3.15.html

## Docstrings

### Estilo Google (Recomendado)

```python
def calculate_order_total(
    order_id: int,
    apply_discount: bool = True,
    discount_code: str | None = None
) -> float:
    """
    Calcula o total de um pedido com descontos opcionais.

    Esta função busca um pedido, aplica os descontos se solicitado
    e retorna o valor total com impostos.

    Args:
        order_id: O identificador único do pedido
        apply_discount: Se True, aplica os descontos disponíveis
        discount_code: Código promocional opcional a aplicar

    Returns:
        O valor total do pedido em euros

    Raises:
        OrderNotFoundError: Se o pedido não existir
        InvalidDiscountCodeError: Se o código promocional for inválido

    Examples:
        >>> calculate_order_total(123)
        99.99
        >>> calculate_order_total(123, discount_code="SAVE10")
        89.99

    Note:
        Os descontos são aplicados antes dos impostos.

    Warning:
        Esta função consulta o banco de dados.
    """
    pass


class OrderService:
    """
    Serviço de gestão de pedidos.

    Este serviço coordena as operações ligadas aos pedidos:
    criação, validação, cálculo de preços e persistência.

    Attributes:
        order_repository: Repositório para acessar os pedidos
        pricing_service: Serviço de cálculo de preços

    Example:
        >>> service = OrderService(repo, pricing)
        >>> order = service.create_order(customer_id=123, items=[...])
    """

    def __init__(
        self,
        order_repository: OrderRepository,
        pricing_service: PricingService
    ) -> None:
        """
        Inicializa o serviço.

        Args:
            order_repository: Repositório de pedidos
            pricing_service: Serviço de preços
        """
        self.order_repository = order_repository
        self.pricing_service = pricing_service
```

### Estilo NumPy (Alternativa)

```python
def calculate_statistics(data: list[float]) -> dict[str, float]:
    """
    Calcula estatísticas sobre um conjunto de dados.

    Parameters
    ----------
    data : list[float]
        Lista de valores numéricos a analisar

    Returns
    -------
    dict[str, float]
        Dicionário contendo:
        - mean: Média
        - median: Mediana
        - std: Desvio padrão

    Raises
    ------
    ValueError
        Se a lista estiver vazia

    Examples
    --------
    >>> calculate_statistics([1, 2, 3, 4, 5])
    {'mean': 3.0, 'median': 3.0, 'std': 1.41}

    Notes
    -----
    Usa os algoritmos da biblioteca statistics.

    See Also
    --------
    numpy.mean : Para grandes conjuntos de dados
    """
    pass
```

### Docstrings de módulos

```python
"""
Módulo de gestão de usuários.

Este módulo contém:
- Entidade User
- Exceções ligadas aos usuários
- Funções utilitárias de validação

Example:
    >>> from myproject.domain.entities import user
    >>> u = user.User(email="test@example.com", name="Test")

Todo:
    * Adicionar suporte a perfis
    * Implementar a verificação 2FA
"""

from __future__ import annotations
# ... restante do módulo
```

## Convenções de código

### Constantes e Enums

```python
# Constantes
MAX_RETRY_ATTEMPTS = 3
DEFAULT_TIMEOUT_SECONDS = 30
API_VERSION = "v1"

# Enums
from enum import Enum, auto

class OrderStatus(str, Enum):
    """Status de um pedido."""

    PENDING = "pending"
    CONFIRMED = "confirmed"
    SHIPPED = "shipped"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"

class UserRole(Enum):
    """Perfil de usuário."""

    ADMIN = auto()
    MODERATOR = auto()
    USER = auto()

# Uso
status = OrderStatus.PENDING
if status == OrderStatus.CONFIRMED:
    ship_order()
```

### Compreensões

```python
# ✅ BOM: List comprehension legível
active_users = [user for user in users if user.is_active]

# ✅ BOM: Dict comprehension
user_map = {user.id: user for user in users}

# ✅ BOM: Set comprehension
unique_emails = {user.email for user in users}

# ✅ BOM: Expressão geradora para lista grande
total = sum(order.total for order in orders)

# ❌ RUIM: Complexo demais
result = [
    user.name.upper()
    for user in users
    if user.is_active and user.email_verified
    if user.created_at > cutoff_date
    for order in user.orders
    if order.status == "completed"
]

# ✅ MELHOR: Decompor
active_verified_users = [
    user for user in users
    if user.is_active and user.email_verified
    if user.created_at > cutoff_date
]
completed_orders = [
    order for user in active_verified_users
    for order in user.orders
    if order.status == "completed"
]
```

### Context Managers

```python
# ✅ BOM: Usar context managers
with open("file.txt", "r") as f:
    content = f.read()

# Sessão do banco de dados
with get_db_session() as session:
    user = session.query(User).first()

# Vários context managers
with open("input.txt") as fin, open("output.txt", "w") as fout:
    fout.write(fin.read())

# Context manager próprio
from contextlib import contextmanager

@contextmanager
def timer(name: str):
    """Context manager para medir o tempo."""
    start = time.time()
    try:
        yield
    finally:
        elapsed = time.time() - start
        print(f"{name} took {elapsed:.2f}s")

# Uso
with timer("Database query"):
    results = expensive_query()
```

### Tratamento de exceções

```python
# ✅ BOM: Exceções específicas
try:
    user = get_user(user_id)
except UserNotFoundError:
    logger.error(f"User {user_id} not found")
    raise
except DatabaseError as e:
    logger.error(f"Database error: {e}")
    raise

# ✅ BOM: finally para limpeza
try:
    file = open("data.txt")
    process_file(file)
except IOError as e:
    logger.error(f"IO error: {e}")
finally:
    file.close()  # Sempre executado

# ✅ BOM: Cláusula else (executada se não houver exceção)
try:
    user = get_user(user_id)
except UserNotFoundError:
    create_default_user()
else:
    update_user(user)  # Somente se não houver exceção

# ❌ RUIM: except genérico
try:
    risky_operation()
except:  # Captura TUDO, até KeyboardInterrupt
    pass

# ❌ RUIM: pass silencioso
try:
    important_operation()
except Exception:
    pass  # Erro ignorado!

# ✅ MELHOR
try:
    important_operation()
except SpecificError as e:
    logger.warning(f"Expected error: {e}")
    # Tratar de forma controlada
```

### Comparações

```python
# ✅ BOM: Comparação com None
if value is None:
    pass

# ❌ RUIM
if value == None:
    pass

# ✅ BOM: Verificar se está vazio
if not items:  # Verifica [], "", 0, None, False
    pass

# ✅ BOM: Verificar o tipo
if isinstance(value, str):
    pass

# ❌ RUIM
if type(value) == str:
    pass

# ✅ BOM: Comparação booleana
if is_valid:  # Não: if is_valid == True
    pass

if not is_valid:  # Não: if is_valid == False
    pass
```

### Formatação de strings

```python
name = "Alice"
age = 30

# ✅ BOM: f-strings (Python 3.6+) - Preferido
message = f"Hello, {name}! You are {age} years old."

# ✅ BOM: f-strings com expressões
message = f"Next year you'll be {age + 1}"

# ✅ BOM: f-strings com especificadores de formato
price = 19.99
message = f"Price: ${price:.2f}"

# ✅ ACEITÁVEL: str.format() para templates
template = "Hello, {name}! You are {age} years old."
message = template.format(name=name, age=age)

# ❌ EVITAR: formatação com % (estilo antigo)
message = "Hello, %s! You are %d years old." % (name, age)

# ❌ EVITAR: Concatenação
message = "Hello, " + name + "! You are " + str(age) + " years old."
```

## Organização do código

### Estrutura de um módulo

```python
"""Docstring do módulo."""

# Imports (ver a seção Organização dos imports)

# Constantes
MAX_RETRIES = 3
DEFAULT_TIMEOUT = 30

# Aliases de tipo
UserId = int
EmailAddress = str

# Exceções
class ModuleException(Exception):
    """Exceção base deste módulo."""
    pass

# Funções
def public_function():
    """API pública."""
    pass

def _private_helper():
    """Helper privado."""
    pass

# Classes
class PublicClass:
    """Classe pública."""
    pass

class _PrivateClass:
    """Classe privada."""
    pass

# Código de inicialização do módulo
if __name__ == "__main__":
    # Ponto de entrada do script
    main()
```

### Organização de uma função

```python
def process_order(
    order_id: int,
    apply_discount: bool = True
) -> OrderResult:
    """
    Processa um pedido.

    Organização:
    1. Validação das entradas
    2. Busca dos dados
    3. Lógica de negócio
    4. Persistência
    5. Return
    """
    # 1. Validação
    if order_id <= 0:
        raise ValueError("Invalid order_id")

    # 2. Busca
    order = _fetch_order(order_id)
    customer = _fetch_customer(order.customer_id)

    # 3. Lógica de negócio
    total = _calculate_total(order)
    if apply_discount:
        total = _apply_discount(total, customer)

    # 4. Persistência
    result = _save_order(order, total)

    # 5. Return
    return result


# Helpers privados
def _fetch_order(order_id: int) -> Order:
    """Helper privado para buscar um pedido."""
    pass
```

## Segurança

### Prevenção de injeção SQL

Usar sempre consultas parametrizadas.

```python
from sqlalchemy import select, text
from sqlalchemy.orm import Session


# ❌ Vulnerável a injeção SQL
def find_user_unsafe(session: Session, email: str):
    query = f"SELECT * FROM users WHERE email = '{email}'"
    return session.execute(text(query))


# ✅ Seguro com consulta parametrizada
def find_user_sql(session: Session, email: str):
    query = text("SELECT * FROM users WHERE email = :email")
    return session.execute(query, {"email": email})


# ✅ Melhor ainda com o ORM
def find_user_orm(session: Session, email: str) -> User | None:
    return session.scalars(select(User).where(User.email == email)).first()
```

## Logging

Usar o módulo `logging` do Python, não `print()`.

```python
import logging

logger = logging.getLogger(__name__)

# Níveis: DEBUG, INFO, WARNING, ERROR, CRITICAL
logger.debug("Informação detalhada para depuração")
logger.info("Informação geral")
logger.warning("Message d'avertissement")
logger.error("Ocorreu um erro")
logger.critical("Erro crítico")

# Com contexto (sem dados pessoais nos logs)
logger.info("Usuário criado", extra={"user_id": user.id, "request_id": request_id})

# Registrar uma exceção com o traceback
try:
    risky_operation()
except Exception:
    logger.exception("A operação falhou")
    raise
```

## Testes

Os testes seguem os mesmos padrões de código.

```python
# tests/unit/domain/test_user.py
import pytest

from myproject.domain.entities.user import User
from myproject.domain.exceptions import InvalidEmailError


class TestUser:
    """Testes da entidade User."""

    def test_create_user_with_valid_data(self):
        """Criação de um usuário com dados válidos."""
        # Arrange
        name = "John Doe"
        email = "john@example.com"

        # Act
        user = User(name=name, email=email)

        # Assert
        assert user.name == name
        assert user.email == email

    def test_create_user_with_invalid_email_raises_error(self):
        """Um email inválido lança um erro."""
        # Act & Assert
        with pytest.raises(InvalidEmailError):
            User(name="John", email="invalid-email")
```

## Configuração das ferramentas

### pyproject.toml

```toml
[tool.mypy]
python_version = "3.14"
strict = true
warn_return_any = true
warn_unused_configs = true
disallow_untyped_defs = true

[tool.ruff]
line-length = 88
target-version = "py314"

[tool.ruff.lint]
select = [
    "E",   # pycodestyle errors
    "W",   # pycodestyle warnings
    "F",   # pyflakes
    "I",   # isort
    "N",   # pep8-naming
    "UP",  # pyupgrade
    "B",   # flake8-bugbear
    "C4",  # flake8-comprehensions
]

[tool.pytest.ini_options]
testpaths = ["tests"]
python_files = ["test_*.py", "*_test.py"]
python_classes = ["Test*"]
python_functions = ["test_*"]
```

## Checklist

- [ ] Imports organizados (stdlib, terceiros, locais)
- [ ] Linha máxima de 88 caracteres (ruff format) ou 79 (PEP 8)
- [ ] Convenções de nomes respeitadas
- [ ] Type hints em todas as funções públicas
- [ ] Docstrings no estilo Google em todas as funções e classes públicas
- [ ] Sem código morto (comentado)
- [ ] Sem print() (usar logging)
- [ ] Tratamento de exceções adequado
- [ ] Context managers para os recursos
- [ ] F-strings para formatação
