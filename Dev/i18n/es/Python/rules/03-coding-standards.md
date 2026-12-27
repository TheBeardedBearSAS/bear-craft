# Estándares de código Python

## PEP 8 - Guía de estilo para código Python

### Organización de los imports

```python
# 1. Imports de la biblioteca estándar
import os
import sys
from datetime import datetime
from typing import Protocol
from uuid import UUID, uuid4

# 2. Imports de terceros
import numpy as np
import pandas as pd
from fastapi import FastAPI, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

# 3. Imports locales de la aplicación/biblioteca
from myproject.domain.entities.user import User
from myproject.domain.value_objects.email import Email
from myproject.application.use_cases.create_user import CreateUserUseCase

# Orden alfabético dentro de cada grupo
# Grupos separados por una línea en blanco
```

### Reglas de import

```python
# ✅ BIEN: Imports explícitos
from typing import List, Dict

# ❌ MAL: Import con comodín
from typing import *

# ✅ BIEN: Import absoluto
from myproject.domain.entities.user import User

# ❌ MAL: Import relativo para paquetes no adyacentes
from ....domain.entities.user import User

# ✅ ACEPTABLE: Import relativo para paquetes adyacentes
from .user import User  # En el mismo paquete
from ..entities.user import User  # Paquete padre

# ✅ BIEN: Alias para evitar conflictos
from myproject.domain.entities.user import User as DomainUser
from myproject.infrastructure.models.user import User as UserModel
```

### Longitud de línea

```python
# Máximo 88 caracteres (ruff format) o 79 (PEP 8)
# Para docstrings y comentarios: 72 caracteres

# ✅ BIEN: Continuación implícita
result = some_function(
    argument1,
    argument2,
    argument3,
    keyword_arg1=value1,
    keyword_arg2=value2
)

# ✅ BIEN: Continuación con paréntesis
if (this_is_one_thing
    and that_is_another_thing
    and yet_another_condition):
    do_something()

# ✅ BIEN: Encadenamiento de métodos
result = (
    some_dataframe
    .filter(lambda x: x > 0)
    .groupby('category')
    .sum()
)

# ❌ MAL: Backslash
result = some_very_long_function_name(argument1, argument2, \
                                      argument3, argument4)
```

### Indentación

```python
# ✅ BIEN: 4 espacios por nivel de indentación
def long_function_name(
    var_one,
    var_two,
    var_three,
    var_four
):
    print(var_one)

# ✅ BIEN: Alineado con el delimitador
foo = long_function_name(
    var_one, var_two,
    var_three, var_four
)

# ✅ BIEN: Sangría francesa (hanging indent)
foo = long_function_name(
    var_one,
    var_two,
    var_three,
    var_four
)
```

### Espaciado

```python
# ✅ BIEN: Espacios alrededor de los operadores
i = i + 1
submitted += 1
x = x * 2 - 1
hypot2 = x * x + y * y
c = (a + b) * (a - b)

# ❌ MAL: Sin espacios o con demasiados
i=i+1
submitted +=1
x = x*2 - 1
hypot2 = x*x + y*y
c = (a+b) * (a-b)

# ✅ BIEN: Sin espacios en los argumentos de función
spam(ham[1], {eggs: 2})
dct['key'] = lst[index]

# ❌ MAL
spam( ham[ 1 ], { eggs: 2 } )
dct ['key'] = lst [index]

# ✅ BIEN: Un espacio después de la coma
def complex(real, imag=0.0):
    return magic(r=real, i=imag)

# ❌ MAL
def complex(real,imag = 0.0):
    return magic(r = real,i = imag)
```

### Convenciones de nombres

```python
# MÓDULOS Y PAQUETES
# snake_case, corto, en minúsculas
# ✅ myproject, user_service, data_processor
# ❌ MyProject, UserService, data-processor

# CLASES
# PascalCase (CapWords)
# ✅ UserService, OrderRepository, EmailAddress
# ❌ user_service, orderRepository, email_address

class UserService:
    pass

class HTTPResponseError(Exception):
    pass

# FUNCIONES Y MÉTODOS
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
# UPPER_CASE con guiones bajos
# ✅ MAX_RETRIES, DEFAULT_TIMEOUT, API_BASE_URL
# ❌ max_retries, DefaultTimeout, apiBaseUrl

MAX_RETRIES = 3
DEFAULT_TIMEOUT = 30
API_BASE_URL = "https://api.example.com"

# VARIABLES PRIVADAS
# Prefijo de un solo guion bajo
# ✅ _internal_cache, _process_data
# ❌ __private_var (doble guion bajo = name mangling, rara vez necesario)

class MyClass:
    def __init__(self):
        self._internal_state = {}  # Convención: privado
        self.public_state = {}     # Público

    def _helper_method(self):  # Convención: privado
        pass

    def public_method(self):   # API pública
        pass

# PROTECCIÓN CON NAME MANGLING
# Doble guion bajo (rara vez necesario)
class MyClass:
    def __init__(self):
        self.__truly_private = 42  # Se convierte en _MyClass__truly_private
```

## Type Hints (PEP 484, 585, 604)

### Tipos básicos

```python
from typing import Union, List, Dict, Set, Tuple, Any

# ✅ BIEN: Type hints en todo
def greet(name: str) -> str:
    return f"Hello, {name}"

# Variables anotadas
age: int = 30
price: float = 19.99
is_valid: bool = True
name: str = "John"

# Colecciones (Python 3.9+)
# ✅ Sintaxis nueva (preferida)
numbers: list[int] = [1, 2, 3]
scores: dict[str, float] = {"math": 95.5}
unique_ids: set[int] = {1, 2, 3}
coordinates: tuple[float, float] = (10.5, 20.3)

# ❌ Sintaxis antigua (obsoleta desde Python 3.9)
from typing import List, Dict, Set, Tuple
numbers: List[int] = [1, 2, 3]
scores: Dict[str, float] = {"math": 95.5}

# Optional (puede ser None)
def find_user(user_id: int) -> User | None:
    """Devuelve un User o None."""
    return user or None

# Union (varios tipos posibles) - Python 3.10+
def process_id(user_id: int | str) -> None:
    """Acepta int o str."""
    pass

# Sintaxis antigua de Union (antes de Python 3.10)
from typing import Union
def process_id(user_id: Union[int, str]) -> None:
    pass

# Any (evitar en lo posible)
from typing import Any
def process_data(data: Any) -> Any:  # ❌ Demasiado vago
    pass
```

### Tipos avanzados

```python
from typing import (
    Protocol, Callable,
    Literal, Final, TypedDict, NewType
)
from collections.abc import Sequence, Iterable, Mapping

# Genéricos (PEP 695, Python 3.12+)
def first[T](items: list[T]) -> T | None:
    """Devuelve el primer elemento o None."""
    return items[0] if items else None

# Clase genérica
class Stack[T]:
    def __init__(self) -> None:
        self._items: list[T] = []

    def push(self, item: T) -> None:
        self._items.append(item)

    def pop(self) -> T:
        return self._items.pop()

# Protocol (subtipado estructural - PEP 544)
class Drawable(Protocol):
    """Interfaz para objetos dibujables."""

    def draw(self) -> None:
        """Dibuja el objeto."""
        ...

def render(obj: Drawable) -> None:
    """Acepta cualquier objeto con un método draw()."""
    obj.draw()

# Callable
from collections.abc import Callable

def execute_callback(
    callback: Callable[[int, str], bool],
    value: int,
    name: str
) -> bool:
    """Ejecuta un callback con los parámetros dados."""
    return callback(value, name)

# Literal (valores exactos)
from typing import Literal

def set_mode(mode: Literal["read", "write", "append"]) -> None:
    """El modo debe ser exactamente uno de estos valores."""
    pass

set_mode("read")  # ✅ OK
set_mode("delete")  # ❌ Type error

# Final (constante)
from typing import Final

MAX_CONNECTIONS: Final = 100
MAX_CONNECTIONS = 200  # ❌ Type error

# TypedDict (diccionarios tipados)
from typing import TypedDict

class UserDict(TypedDict):
    id: int
    name: str
    email: str
    is_active: bool

def process_user(user: UserDict) -> None:
    print(user["name"])

# NewType (alias semántico)
from typing import NewType

UserId = NewType('UserId', int)
OrderId = NewType('OrderId', int)

def get_user(user_id: UserId) -> User:
    pass

user_id = UserId(42)
order_id = OrderId(42)

get_user(user_id)    # ✅ OK
get_user(order_id)   # ❌ Error de tipo (aunque el tipo base sea el mismo)
```

### Type hints en clases

```python
from __future__ import annotations  # PEP 563 - Referencias adelantadas
from typing import ClassVar, Self  # Python 3.11+
from dataclasses import dataclass

@dataclass
class User:
    """Usuario del sistema."""

    # Variable de clase
    _instances: ClassVar[int] = 0

    # Variables de instancia con tipos
    id: int
    name: str
    email: str
    is_active: bool = True

    def __post_init__(self) -> None:
        User._instances += 1

    def deactivate(self) -> None:
        """Desactiva al usuario."""
        self.is_active = False

    # Tipo Self (Python 3.11+)
    def clone(self) -> Self:
        """Clona el usuario."""
        return User(
            id=self.id,
            name=self.name,
            email=self.email,
            is_active=self.is_active
        )

    # Antes de Python 3.11
    def clone_old(self) -> User:
        """Clona el usuario."""
        return User(...)

# Referencia adelantada (para referencias circulares)
class Node:
    def __init__(self, value: int, parent: Node | None = None):
        self.value = value
        self.parent = parent
```

### Comprobación de tipos con mypy

```python
# Ignorar el tipo en línea (usar con moderación)
result = some_untyped_library()  # type: ignore

# Más específico
result = some_untyped_library()  # type: ignore[no-untyped-call]

# Tipos condicionales para mypy
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    # Imports usados solo para la comprobación de tipos
    # Evita los imports circulares
    from myproject.domain.entities.order import Order

def process_order(order: Order) -> None:
    pass

# reveal_type para depurar
reveal_type(my_variable)  # mypy mostrará el tipo inferido
```

### Novedades de Python 3.15

Python 3.15 (estable desde el 9 de octubre de 2026) aporta en particular:
- **PEP 810**: imports diferidos explícitos (`lazy import json`, solo a nivel de módulo).
- **PEP 814** (`frozendict`): diccionario inmutable nativo.
- **PEP 661** (`sentinel`): tipo nativo para valores centinela únicos (sustituye a los `_MISSING = object()` caseros).
- **PEP 686 / PEP 798**: UTF-8 por defecto en `open()` sin `encoding`; desempaquetado `*` / `**` en las comprensiones.
- **PEP 799** (`profiling`): `profiling.tracing` (antes `cProfile`, conservado como alias) y `profiling.sampling` (perfilador estadístico Tachyon); el módulo `profile` está obsoleto (se retira en 3.17).
- **`re.prefixmatch()`**: nombre explícito de `re.match()`, ahora "soft deprecated".

### asyncio: TaskGroup y obsolescencias

Prefiere `asyncio.TaskGroup` (3.11+) a `asyncio.gather()` cuando el fallo de una tarea deba cancelar las demás; los errores llegan en un `ExceptionGroup`. Python 3.15 añade `TaskGroup.cancel()` para detener un grupo antes de que termine.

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

Obsoletos desde 3.14, eliminación en 3.16: `asyncio.iscoroutinefunction()` (usa `inspect.iscoroutinefunction()`) y el sistema de políticas de bucle, incluidos `get_event_loop_policy()` / `set_event_loop_policy()` (usa `asyncio.run(main(), loop_factory=...)` o `asyncio.Runner`). Desde 3.14, `asyncio.get_event_loop()` lanza `RuntimeError` si no hay bucle actual. Fuente: https://docs.python.org/3.15/deprecations/pending-removal-in-3.16.html

Fuente: docs.python.org/3.15/whatsnew/3.15.html

## Docstrings

### Estilo Google (Recomendado)

```python
def calculate_order_total(
    order_id: int,
    apply_discount: bool = True,
    discount_code: str | None = None
) -> float:
    """
    Calcula el total de un pedido con descuentos opcionales.

    Esta función obtiene un pedido, aplica los descuentos si se solicita
    y devuelve el importe total con impuestos incluidos.

    Args:
        order_id: El identificador único del pedido
        apply_discount: Si es True, aplica los descuentos disponibles
        discount_code: Código promocional opcional que aplicar

    Returns:
        El importe total del pedido en euros

    Raises:
        OrderNotFoundError: Si el pedido no existe
        InvalidDiscountCodeError: Si el código promocional no es válido

    Examples:
        >>> calculate_order_total(123)
        99.99
        >>> calculate_order_total(123, discount_code="SAVE10")
        89.99

    Note:
        Los descuentos se aplican antes que los impuestos.

    Warning:
        Esta función consulta la base de datos.
    """
    pass


class OrderService:
    """
    Servicio de gestión de pedidos.

    Este servicio coordina las operaciones relacionadas con los pedidos:
    creación, validación, cálculo de precios y persistencia.

    Attributes:
        order_repository: Repositorio para acceder a los pedidos
        pricing_service: Servicio de cálculo de precios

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
        Inicializa el servicio.

        Args:
            order_repository: Repositorio de pedidos
            pricing_service: Servicio de precios
        """
        self.order_repository = order_repository
        self.pricing_service = pricing_service
```

### Estilo NumPy (Alternativa)

```python
def calculate_statistics(data: list[float]) -> dict[str, float]:
    """
    Calcula estadísticas sobre un conjunto de datos.

    Parameters
    ----------
    data : list[float]
        Lista de valores numéricos que analizar

    Returns
    -------
    dict[str, float]
        Diccionario que contiene:
        - mean: Media
        - median: Mediana
        - std: Desviación típica

    Raises
    ------
    ValueError
        Si la lista está vacía

    Examples
    --------
    >>> calculate_statistics([1, 2, 3, 4, 5])
    {'mean': 3.0, 'median': 3.0, 'std': 1.41}

    Notes
    -----
    Usa los algoritmos de la biblioteca statistics.

    See Also
    --------
    numpy.mean : Para grandes conjuntos de datos
    """
    pass
```

### Docstrings de módulos

```python
"""
Módulo de gestión de usuarios.

Este módulo contiene:
- Entidad User
- Excepciones relacionadas con los usuarios
- Funciones de utilidad para la validación

Example:
    >>> from myproject.domain.entities import user
    >>> u = user.User(email="test@example.com", name="Test")

Todo:
    * Añadir soporte para roles
    * Implementar la verificación 2FA
"""

from __future__ import annotations
# ... resto del módulo
```

## Convenciones de código

### Constantes y Enums

```python
# Constantes
MAX_RETRY_ATTEMPTS = 3
DEFAULT_TIMEOUT_SECONDS = 30
API_VERSION = "v1"

# Enums
from enum import Enum, auto

class OrderStatus(str, Enum):
    """Estado de un pedido."""

    PENDING = "pending"
    CONFIRMED = "confirmed"
    SHIPPED = "shipped"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"

class UserRole(Enum):
    """Rol de usuario."""

    ADMIN = auto()
    MODERATOR = auto()
    USER = auto()

# Uso
status = OrderStatus.PENDING
if status == OrderStatus.CONFIRMED:
    ship_order()
```

### Comprensiones

```python
# ✅ BIEN: List comprehension legible
active_users = [user for user in users if user.is_active]

# ✅ BIEN: Dict comprehension
user_map = {user.id: user for user in users}

# ✅ BIEN: Set comprehension
unique_emails = {user.email for user in users}

# ✅ BIEN: Expresión generadora para una lista grande
total = sum(order.total for order in orders)

# ❌ MAL: Demasiado complejo
result = [
    user.name.upper()
    for user in users
    if user.is_active and user.email_verified
    if user.created_at > cutoff_date
    for order in user.orders
    if order.status == "completed"
]

# ✅ MEJOR: Descomponer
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
# ✅ BIEN: Usar context managers
with open("file.txt", "r") as f:
    content = f.read()

# Sesión de base de datos
with get_db_session() as session:
    user = session.query(User).first()

# Varios context managers
with open("input.txt") as fin, open("output.txt", "w") as fout:
    fout.write(fin.read())

# Context manager propio
from contextlib import contextmanager

@contextmanager
def timer(name: str):
    """Context manager para medir el tiempo."""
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

### Gestión de excepciones

```python
# ✅ BIEN: Excepciones específicas
try:
    user = get_user(user_id)
except UserNotFoundError:
    logger.error(f"User {user_id} not found")
    raise
except DatabaseError as e:
    logger.error(f"Database error: {e}")
    raise

# ✅ BIEN: finally para la limpieza
try:
    file = open("data.txt")
    process_file(file)
except IOError as e:
    logger.error(f"IO error: {e}")
finally:
    file.close()  # Siempre se ejecuta

# ✅ BIEN: Cláusula else (se ejecuta si no hay excepción)
try:
    user = get_user(user_id)
except UserNotFoundError:
    create_default_user()
else:
    update_user(user)  # Solo si no hay excepción

# ❌ MAL: except desnudo
try:
    risky_operation()
except:  # Captura TODO, incluso KeyboardInterrupt
    pass

# ❌ MAL: pass silencioso
try:
    important_operation()
except Exception:
    pass  # ¡Error ignorado!

# ✅ MEJOR
try:
    important_operation()
except SpecificError as e:
    logger.warning(f"Expected error: {e}")
    # Gestionar con elegancia
```

### Comparaciones

```python
# ✅ BIEN: Comparación con None
if value is None:
    pass

# ❌ MAL
if value == None:
    pass

# ✅ BIEN: Comprobar si está vacío
if not items:  # Comprueba [], "", 0, None, False
    pass

# ✅ BIEN: Comprobar el tipo
if isinstance(value, str):
    pass

# ❌ MAL
if type(value) == str:
    pass

# ✅ BIEN: Comparación booleana
if is_valid:  # No: if is_valid == True
    pass

if not is_valid:  # No: if is_valid == False
    pass
```

### Formato de cadenas

```python
name = "Alice"
age = 30

# ✅ BIEN: f-strings (Python 3.6+) - Preferido
message = f"Hello, {name}! You are {age} years old."

# ✅ BIEN: f-strings con expresiones
message = f"Next year you'll be {age + 1}"

# ✅ BIEN: f-strings con especificadores de formato
price = 19.99
message = f"Price: ${price:.2f}"

# ✅ ACEPTABLE: str.format() para plantillas
template = "Hello, {name}! You are {age} years old."
message = template.format(name=name, age=age)

# ❌ EVITAR: formato con % (estilo antiguo)
message = "Hello, %s! You are %d years old." % (name, age)

# ❌ EVITAR: Concatenación
message = "Hello, " + name + "! You are " + str(age) + " years old."
```

## Organización del código

### Estructura de un módulo

```python
"""Docstring del módulo."""

# Imports (ver la sección Organización de los imports)

# Constantes
MAX_RETRIES = 3
DEFAULT_TIMEOUT = 30

# Alias de tipo
UserId = int
EmailAddress = str

# Excepciones
class ModuleException(Exception):
    """Excepción base de este módulo."""
    pass

# Funciones
def public_function():
    """API pública."""
    pass

def _private_helper():
    """Helper privado."""
    pass

# Clases
class PublicClass:
    """Clase pública."""
    pass

class _PrivateClass:
    """Clase privada."""
    pass

# Código de inicialización del módulo
if __name__ == "__main__":
    # Punto de entrada del script
    main()
```

### Organización de una función

```python
def process_order(
    order_id: int,
    apply_discount: bool = True
) -> OrderResult:
    """
    Procesa un pedido.

    Organización:
    1. Validación de las entradas
    2. Recuperación de los datos
    3. Lógica de negocio
    4. Persistencia
    5. Return
    """
    # 1. Validación
    if order_id <= 0:
        raise ValueError("Invalid order_id")

    # 2. Recuperación
    order = _fetch_order(order_id)
    customer = _fetch_customer(order.customer_id)

    # 3. Lógica de negocio
    total = _calculate_total(order)
    if apply_discount:
        total = _apply_discount(total, customer)

    # 4. Persistencia
    result = _save_order(order, total)

    # 5. Return
    return result


# Helpers privados
def _fetch_order(order_id: int) -> Order:
    """Helper privado para obtener un pedido."""
    pass
```

## Seguridad

### Prevención de inyecciones SQL

Usar siempre consultas parametrizadas.

```python
from sqlalchemy import select, text
from sqlalchemy.orm import Session


# ❌ Vulnerable a inyecciones SQL
def find_user_unsafe(session: Session, email: str):
    query = f"SELECT * FROM users WHERE email = '{email}'"
    return session.execute(text(query))


# ✅ Seguro con una consulta parametrizada
def find_user_sql(session: Session, email: str):
    query = text("SELECT * FROM users WHERE email = :email")
    return session.execute(query, {"email": email})


# ✅ Aún mejor con el ORM
def find_user_orm(session: Session, email: str) -> User | None:
    return session.scalars(select(User).where(User.email == email)).first()
```

## Logging

Usar el módulo `logging` de Python, no `print()`.

```python
import logging

logger = logging.getLogger(__name__)

# Niveles: DEBUG, INFO, WARNING, ERROR, CRITICAL
logger.debug("Información detallada para depurar")
logger.info("Información general")
logger.warning("Message d'avertissement")
logger.error("Se ha producido un error")
logger.critical("Error crítico")

# Con contexto (sin datos personales en los logs)
logger.info("Usuario creado", extra={"user_id": user.id, "request_id": request_id})

# Registrar una excepción con su traza
try:
    risky_operation()
except Exception:
    logger.exception("La operación ha fallado")
    raise
```

## Tests

Los tests siguen los mismos estándares de código.

```python
# tests/unit/domain/test_user.py
import pytest

from myproject.domain.entities.user import User
from myproject.domain.exceptions import InvalidEmailError


class TestUser:
    """Tests de la entidad User."""

    def test_create_user_with_valid_data(self):
        """Creación de un usuario con datos válidos."""
        # Arrange
        name = "John Doe"
        email = "john@example.com"

        # Act
        user = User(name=name, email=email)

        # Assert
        assert user.name == name
        assert user.email == email

    def test_create_user_with_invalid_email_raises_error(self):
        """Un email no válido lanza un error."""
        # Act & Assert
        with pytest.raises(InvalidEmailError):
            User(name="John", email="invalid-email")
```

## Configuración de herramientas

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

- [ ] Imports organizados (stdlib, terceros, locales)
- [ ] Línea máxima de 88 caracteres (ruff format) o 79 (PEP 8)
- [ ] Convenciones de nombres respetadas
- [ ] Type hints en todas las funciones públicas
- [ ] Docstrings estilo Google en todas las funciones y clases públicas
- [ ] Sin código muerto (comentado)
- [ ] Sin print() (usar logging)
- [ ] Gestión de excepciones adecuada
- [ ] Context managers para los recursos
- [ ] F-strings para el formato
