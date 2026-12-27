# Python Coding Standards

## PEP 8 - Style Guide for Python Code

### Import Organization

```python
# 1. Standard library imports
import os
import sys
from datetime import datetime
from typing import Protocol
from uuid import UUID, uuid4

# 2. Related third party imports
import numpy as np
import pandas as pd
from fastapi import FastAPI, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

# 3. Local application/library imports
from myproject.domain.entities.user import User
from myproject.domain.value_objects.email import Email
from myproject.application.use_cases.create_user import CreateUserUseCase

# Alphabetical order within each group
# Groups separated by a blank line
```

### Import Rules

```python
# ✅ GOOD: Explicit imports
from typing import List, Dict

# ❌ BAD: Wildcard import
from typing import *

# ✅ GOOD: Absolute import
from myproject.domain.entities.user import User

# ❌ BAD: Relative import for non-adjacent packages
from ....domain.entities.user import User

# ✅ ACCEPTABLE: Relative import for adjacent packages
from .user import User  # Same package
from ..entities.user import User  # Parent package

# ✅ GOOD: Alias to avoid conflicts
from myproject.domain.entities.user import User as DomainUser
from myproject.infrastructure.models.user import User as UserModel
```

### Line Length

```python
# Maximum 88 characters (ruff format) or 79 (PEP 8)
# For docstrings and comments: 72 characters

# ✅ GOOD: Implicit continuation
result = some_function(
    argument1,
    argument2,
    argument3,
    keyword_arg1=value1,
    keyword_arg2=value2
)

# ✅ GOOD: Continuation with parentheses
if (this_is_one_thing
    and that_is_another_thing
    and yet_another_condition):
    do_something()

# ✅ GOOD: Method chaining
result = (
    some_dataframe
    .filter(lambda x: x > 0)
    .groupby('category')
    .sum()
)

# ❌ BAD: Backslash
result = some_very_long_function_name(argument1, argument2, \
                                      argument3, argument4)
```

### Indentation

```python
# ✅ GOOD: 4 spaces per indentation level
def long_function_name(
    var_one,
    var_two,
    var_three,
    var_four
):
    print(var_one)

# ✅ GOOD: Aligned on the delimiter
foo = long_function_name(
    var_one, var_two,
    var_three, var_four
)

# ✅ GOOD: Hanging indent
foo = long_function_name(
    var_one,
    var_two,
    var_three,
    var_four
)
```

### Whitespace

```python
# ✅ GOOD: Spaces around operators
i = i + 1
submitted += 1
x = x * 2 - 1
hypot2 = x * x + y * y
c = (a + b) * (a - b)

# ❌ BAD: No spaces or too many spaces
i=i+1
submitted +=1
x = x*2 - 1
hypot2 = x*x + y*y
c = (a+b) * (a-b)

# ✅ GOOD: No spaces around function arguments
spam(ham[1], {eggs: 2})
dct['key'] = lst[index]

# ❌ BAD
spam( ham[ 1 ], { eggs: 2 } )
dct ['key'] = lst [index]

# ✅ GOOD: One space after the comma
def complex(real, imag=0.0):
    return magic(r=real, i=imag)

# ❌ BAD
def complex(real,imag = 0.0):
    return magic(r = real,i = imag)
```

### Naming Conventions

```python
# MODULES AND PACKAGES
# snake_case, short, lowercase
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

# FUNCTIONS AND METHODS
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

# CONSTANTS
# UPPER_CASE with underscores
# ✅ MAX_RETRIES, DEFAULT_TIMEOUT, API_BASE_URL
# ❌ max_retries, DefaultTimeout, apiBaseUrl

MAX_RETRIES = 3
DEFAULT_TIMEOUT = 30
API_BASE_URL = "https://api.example.com"

# PRIVATE VARIABLES
# Single underscore prefix
# ✅ _internal_cache, _process_data
# ❌ __private_var (double underscore = name mangling, rarely needed)

class MyClass:
    def __init__(self):
        self._internal_state = {}  # Convention: private
        self.public_state = {}     # Public

    def _helper_method(self):  # Convention: private
        pass

    def public_method(self):   # Public API
        pass

# NAME MANGLING PROTECTION
# Double underscore (rarely needed)
class MyClass:
    def __init__(self):
        self.__truly_private = 42  # Becomes _MyClass__truly_private
```

## Type Hints (PEP 484, 585, 604)

### Basic Types

```python
from typing import Union, List, Dict, Set, Tuple, Any

# ✅ GOOD: Type hints everywhere
def greet(name: str) -> str:
    return f"Hello, {name}"

# Annotated variables
age: int = 30
price: float = 19.99
is_valid: bool = True
name: str = "John"

# Collections (Python 3.9+)
# ✅ New syntax (preferred)
numbers: list[int] = [1, 2, 3]
scores: dict[str, float] = {"math": 95.5}
unique_ids: set[int] = {1, 2, 3}
coordinates: tuple[float, float] = (10.5, 20.3)

# ❌ Old syntax (deprecated since Python 3.9)
from typing import List, Dict, Set, Tuple
numbers: List[int] = [1, 2, 3]
scores: Dict[str, float] = {"math": 95.5}

# Optional (may be None)
def find_user(user_id: int) -> User | None:
    """Returns a User or None."""
    return user or None

# Union (several possible types) - Python 3.10+
def process_id(user_id: int | str) -> None:
    """Accepts int or str."""
    pass

# Old Union syntax (before Python 3.10)
from typing import Union
def process_id(user_id: Union[int, str]) -> None:
    pass

# Any (avoid as much as possible)
from typing import Any
def process_data(data: Any) -> Any:  # ❌ Too vague
    pass
```

### Advanced Types

```python
from typing import (
    Protocol, Callable,
    Literal, Final, TypedDict, NewType
)
from collections.abc import Sequence, Iterable, Mapping

# Generics (PEP 695, Python 3.12+)
def first[T](items: list[T]) -> T | None:
    """Returns the first element or None."""
    return items[0] if items else None

# Generic Class
class Stack[T]:
    def __init__(self) -> None:
        self._items: list[T] = []

    def push(self, item: T) -> None:
        self._items.append(item)

    def pop(self) -> T:
        return self._items.pop()

# Protocol (Structural Subtyping - PEP 544)
class Drawable(Protocol):
    """Interface for drawable objects."""

    def draw(self) -> None:
        """Draws the object."""
        ...

def render(obj: Drawable) -> None:
    """Accepts any object with a draw() method."""
    obj.draw()

# Callable
from collections.abc import Callable

def execute_callback(
    callback: Callable[[int, str], bool],
    value: int,
    name: str
) -> bool:
    """Runs a callback with the given parameters."""
    return callback(value, name)

# Literal (exact values)
from typing import Literal

def set_mode(mode: Literal["read", "write", "append"]) -> None:
    """Mode must be exactly one of these values."""
    pass

set_mode("read")  # ✅ OK
set_mode("delete")  # ❌ Type error

# Final (constant)
from typing import Final

MAX_CONNECTIONS: Final = 100
MAX_CONNECTIONS = 200  # ❌ Type error

# TypedDict (typed dictionaries)
from typing import TypedDict

class UserDict(TypedDict):
    id: int
    name: str
    email: str
    is_active: bool

def process_user(user: UserDict) -> None:
    print(user["name"])

# NewType (semantic alias)
from typing import NewType

UserId = NewType('UserId', int)
OrderId = NewType('OrderId', int)

def get_user(user_id: UserId) -> User:
    pass

user_id = UserId(42)
order_id = OrderId(42)

get_user(user_id)    # ✅ OK
get_user(order_id)   # ❌ Type error (even with the same base type)
```

### Type Hints for Classes

```python
from __future__ import annotations  # PEP 563 - Forward references
from typing import ClassVar, Self  # Python 3.11+
from dataclasses import dataclass

@dataclass
class User:
    """System user."""

    # Class variable
    _instances: ClassVar[int] = 0

    # Instance variables with types
    id: int
    name: str
    email: str
    is_active: bool = True

    def __post_init__(self) -> None:
        User._instances += 1

    def deactivate(self) -> None:
        """Deactivates the user."""
        self.is_active = False

    # Self type (Python 3.11+)
    def clone(self) -> Self:
        """Clones the user."""
        return User(
            id=self.id,
            name=self.name,
            email=self.email,
            is_active=self.is_active
        )

    # Before Python 3.11
    def clone_old(self) -> User:
        """Clones the user."""
        return User(...)

# Forward reference (for circular references)
class Node:
    def __init__(self, value: int, parent: Node | None = None):
        self.value = value
        self.parent = parent
```

### Type Checking with mypy

```python
# Inline type ignoring (use sparingly)
result = some_untyped_library()  # type: ignore

# More specific
result = some_untyped_library()  # type: ignore[no-untyped-call]

# Conditional types for mypy
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    # Imports used only for type checking
    # Avoids circular imports
    from myproject.domain.entities.order import Order

def process_order(order: Order) -> None:
    pass

# reveal_type for debugging
reveal_type(my_variable)  # mypy will print the inferred type
```

### What's New in Python 3.15

Python 3.15 (stable since October 9, 2026) notably brings:
- **PEP 810**: explicit lazy imports (`lazy import json`, module level only).
- **PEP 814** (`frozendict`): built-in immutable dictionary.
- **PEP 661** (`sentinel`): built-in type for unique sentinel values (replaces hand-made `_MISSING = object()`).
- **PEP 686 / PEP 798**: UTF-8 by default for `open()` without `encoding`; `*` / `**` unpacking in comprehensions.
- **PEP 799** (`profiling`): `profiling.tracing` (formerly `cProfile`, kept as an alias) and `profiling.sampling` (Tachyon statistical profiler); the `profile` module is deprecated (removal in 3.17).
- **`re.prefixmatch()`**: explicit name for `re.match()`, now "soft deprecated".

### asyncio: TaskGroup and deprecations

Prefer `asyncio.TaskGroup` (3.11+) over `asyncio.gather()` when one failure must cancel the other tasks; errors arrive as an `ExceptionGroup`. Python 3.15 adds `TaskGroup.cancel()` to end a group early.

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

Deprecated since 3.14, removal in 3.16: `asyncio.iscoroutinefunction()` (use `inspect.iscoroutinefunction()`) and the event loop policy system, including `get_event_loop_policy()` / `set_event_loop_policy()` (use `asyncio.run(main(), loop_factory=...)` or `asyncio.Runner`). Since 3.14, `asyncio.get_event_loop()` raises `RuntimeError` when there is no current loop. Source: https://docs.python.org/3.15/deprecations/pending-removal-in-3.16.html

Source: docs.python.org/3.15/whatsnew/3.15.html

## Docstrings

### Google Style (Recommended)

```python
def calculate_order_total(
    order_id: int,
    apply_discount: bool = True,
    discount_code: str | None = None
) -> float:
    """
    Computes the total of an order with optional discounts.

    This function retrieves an order, applies discounts if requested,
    and returns the total amount including taxes.

    Args:
        order_id: The unique order identifier
        apply_discount: If True, applies the available discounts
        discount_code: Optional promo code to apply

    Returns:
        The total order amount in euros

    Raises:
        OrderNotFoundError: If the order does not exist
        InvalidDiscountCodeError: If the promo code is invalid

    Examples:
        >>> calculate_order_total(123)
        99.99
        >>> calculate_order_total(123, discount_code="SAVE10")
        89.99

    Note:
        Discounts are applied before taxes.

    Warning:
        This function queries the database.
    """
    pass


class OrderService:
    """
    Order management service.

    This service coordinates order-related operations:
    creation, validation, price calculation and persistence.

    Attributes:
        order_repository: Repository to access orders
        pricing_service: Price calculation service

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
        Initializes the service.

        Args:
            order_repository: Order repository
            pricing_service: Pricing service
        """
        self.order_repository = order_repository
        self.pricing_service = pricing_service
```

### NumPy Style (Alternative)

```python
def calculate_statistics(data: list[float]) -> dict[str, float]:
    """
    Computes statistics on a dataset.

    Parameters
    ----------
    data : list[float]
        List of numeric values to analyze

    Returns
    -------
    dict[str, float]
        Dictionary containing:
        - mean: Mean
        - median: Median
        - std: Standard deviation

    Raises
    ------
    ValueError
        If the list is empty

    Examples
    --------
    >>> calculate_statistics([1, 2, 3, 4, 5])
    {'mean': 3.0, 'median': 3.0, 'std': 1.41}

    Notes
    -----
    Uses the algorithms of the statistics library.

    See Also
    --------
    numpy.mean : For large datasets
    """
    pass
```

### Module Docstrings

```python
"""
User management module.

This module contains:
- User entity
- User-related exceptions
- Utility functions for validation

Example:
    >>> from myproject.domain.entities import user
    >>> u = user.User(email="test@example.com", name="Test")

Todo:
    * Add support for roles
    * Implement 2FA verification
"""

from __future__ import annotations
# ... rest of module
```

## Coding Conventions

### Constants and Enums

```python
# Constants
MAX_RETRY_ATTEMPTS = 3
DEFAULT_TIMEOUT_SECONDS = 30
API_VERSION = "v1"

# Enums
from enum import Enum, auto

class OrderStatus(str, Enum):
    """Status of an order."""

    PENDING = "pending"
    CONFIRMED = "confirmed"
    SHIPPED = "shipped"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"

class UserRole(Enum):
    """User role."""

    ADMIN = auto()
    MODERATOR = auto()
    USER = auto()

# Usage
status = OrderStatus.PENDING
if status == OrderStatus.CONFIRMED:
    ship_order()
```

### Comprehensions

```python
# ✅ GOOD: Readable list comprehension
active_users = [user for user in users if user.is_active]

# ✅ GOOD: Dict comprehension
user_map = {user.id: user for user in users}

# ✅ GOOD: Set comprehension
unique_emails = {user.email for user in users}

# ✅ GOOD: Generator expression for a large list
total = sum(order.total for order in orders)

# ❌ BAD: Too complex
result = [
    user.name.upper()
    for user in users
    if user.is_active and user.email_verified
    if user.created_at > cutoff_date
    for order in user.orders
    if order.status == "completed"
]

# ✅ BETTER: Break it down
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
# ✅ GOOD: Use context managers
with open("file.txt", "r") as f:
    content = f.read()

# Database session
with get_db_session() as session:
    user = session.query(User).first()

# Multiple context managers
with open("input.txt") as fin, open("output.txt", "w") as fout:
    fout.write(fin.read())

# Custom context manager
from contextlib import contextmanager

@contextmanager
def timer(name: str):
    """Context manager to measure time."""
    start = time.time()
    try:
        yield
    finally:
        elapsed = time.time() - start
        print(f"{name} took {elapsed:.2f}s")

# Usage
with timer("Database query"):
    results = expensive_query()
```

### Exception Handling

```python
# ✅ GOOD: Specific exceptions
try:
    user = get_user(user_id)
except UserNotFoundError:
    logger.error(f"User {user_id} not found")
    raise
except DatabaseError as e:
    logger.error(f"Database error: {e}")
    raise

# ✅ GOOD: Finally for cleanup
try:
    file = open("data.txt")
    process_file(file)
except IOError as e:
    logger.error(f"IO error: {e}")
finally:
    file.close()  # Always executed

# ✅ GOOD: Else clause (runs if no exception)
try:
    user = get_user(user_id)
except UserNotFoundError:
    create_default_user()
else:
    update_user(user)  # Only if no exception

# ❌ BAD: Bare except
try:
    risky_operation()
except:  # Catches EVERYTHING, even KeyboardInterrupt
    pass

# ❌ BAD: Silent pass
try:
    important_operation()
except Exception:
    pass  # Error ignored!

# ✅ BETTER
try:
    important_operation()
except SpecificError as e:
    logger.warning(f"Expected error: {e}")
    # Handle gracefully
```

### Comparisons

```python
# ✅ GOOD: Comparison with None
if value is None:
    pass

# ❌ BAD
if value == None:
    pass

# ✅ GOOD: Check for emptiness
if not items:  # Checks [], "", 0, None, False
    pass

# ✅ GOOD: Check the type
if isinstance(value, str):
    pass

# ❌ BAD
if type(value) == str:
    pass

# ✅ GOOD: Boolean comparison
if is_valid:  # Not: if is_valid == True
    pass

if not is_valid:  # Not: if is_valid == False
    pass
```

### String Formatting

```python
name = "Alice"
age = 30

# ✅ GOOD: f-strings (Python 3.6+) - Preferred
message = f"Hello, {name}! You are {age} years old."

# ✅ GOOD: f-strings with expressions
message = f"Next year you'll be {age + 1}"

# ✅ GOOD: f-strings with format specs
price = 19.99
message = f"Price: ${price:.2f}"

# ✅ ACCEPTABLE: str.format() for templates
template = "Hello, {name}! You are {age} years old."
message = template.format(name=name, age=age)

# ❌ AVOID: % formatting (old style)
message = "Hello, %s! You are %d years old." % (name, age)

# ❌ AVOID: Concatenation
message = "Hello, " + name + "! You are " + str(age) + " years old."
```

## Code Organization

### Module Structure

```python
"""Module docstring."""

# Imports (see the Import Organization section)

# Constants
MAX_RETRIES = 3
DEFAULT_TIMEOUT = 30

# Type aliases
UserId = int
EmailAddress = str

# Exceptions
class ModuleException(Exception):
    """Base exception for this module."""
    pass

# Functions
def public_function():
    """Public API."""
    pass

def _private_helper():
    """Private helper."""
    pass

# Classes
class PublicClass:
    """Public class."""
    pass

class _PrivateClass:
    """Private class."""
    pass

# Module initialization code
if __name__ == "__main__":
    # Script entry point
    main()
```

### Function Organization

```python
def process_order(
    order_id: int,
    apply_discount: bool = True
) -> OrderResult:
    """
    Processes an order.

    Organization:
    1. Input validation
    2. Data retrieval
    3. Business logic
    4. Persistence
    5. Return
    """
    # 1. Validation
    if order_id <= 0:
        raise ValueError("Invalid order_id")

    # 2. Retrieval
    order = _fetch_order(order_id)
    customer = _fetch_customer(order.customer_id)

    # 3. Business logic
    total = _calculate_total(order)
    if apply_discount:
        total = _apply_discount(total, customer)

    # 4. Persistence
    result = _save_order(order, total)

    # 5. Return
    return result


# Private helpers
def _fetch_order(order_id: int) -> Order:
    """Private helper to fetch an order."""
    pass
```

## Security

### SQL Injection Prevention

Always use parameterized queries.

```python
from sqlalchemy import select, text
from sqlalchemy.orm import Session


# ❌ Vulnerable to SQL injection
def find_user_unsafe(session: Session, email: str):
    query = f"SELECT * FROM users WHERE email = '{email}'"
    return session.execute(text(query))


# ✅ Safe with a parameterized query
def find_user_sql(session: Session, email: str):
    query = text("SELECT * FROM users WHERE email = :email")
    return session.execute(query, {"email": email})


# ✅ Even better with the ORM
def find_user_orm(session: Session, email: str) -> User | None:
    return session.scalars(select(User).where(User.email == email)).first()
```

## Logging

Use Python's `logging` module, not `print()`.

```python
import logging

logger = logging.getLogger(__name__)

# Levels: DEBUG, INFO, WARNING, ERROR, CRITICAL
logger.debug("Detailed information for debugging")
logger.info("General information")
logger.warning("Message d'avertissement")
logger.error("An error occurred")
logger.critical("Critical error")

# With context (no personal data in logs)
logger.info("User created", extra={"user_id": user.id, "request_id": request_id})

# Log an exception with its traceback
try:
    risky_operation()
except Exception:
    logger.exception("The operation failed")
    raise
```

## Tests

Tests follow the same coding standards.

```python
# tests/unit/domain/test_user.py
import pytest

from myproject.domain.entities.user import User
from myproject.domain.exceptions import InvalidEmailError


class TestUser:
    """Tests for the User entity."""

    def test_create_user_with_valid_data(self):
        """Creating a user with valid data."""
        # Arrange
        name = "John Doe"
        email = "john@example.com"

        # Act
        user = User(name=name, email=email)

        # Assert
        assert user.name == name
        assert user.email == email

    def test_create_user_with_invalid_email_raises_error(self):
        """An invalid email raises an error."""
        # Act & Assert
        with pytest.raises(InvalidEmailError):
            User(name="John", email="invalid-email")
```

## Tools Configuration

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

- [ ] Imports organized (stdlib, third-party, local)
- [ ] Max line 88 characters (ruff format) or 79 (PEP 8)
- [ ] Naming conventions followed
- [ ] Type hints on all public functions
- [ ] Google style docstrings on all public functions/classes
- [ ] No dead (commented out) code
- [ ] No print() (use logging)
- [ ] Appropriate exception handling
- [ ] Context managers for resources
- [ ] F-strings for formatting
