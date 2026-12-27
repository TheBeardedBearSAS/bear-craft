# Python-Coding-Standards

## PEP 8 - Styleguide für Python-Code

### Organisation der Imports

```python
# 1. Imports der Standardbibliothek
import os
import sys
from datetime import datetime
from typing import Protocol
from uuid import UUID, uuid4

# 2. Imports von Drittanbietern
import numpy as np
import pandas as pd
from fastapi import FastAPI, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

# 3. Lokale Imports der Anwendung/Bibliothek
from myproject.domain.entities.user import User
from myproject.domain.value_objects.email import Email
from myproject.application.use_cases.create_user import CreateUserUseCase

# Alphabetische Reihenfolge innerhalb jeder Gruppe
# Gruppen durch eine Leerzeile getrennt
```

### Import-Regeln

```python
# ✅ GUT: Explizite Imports
from typing import List, Dict

# ❌ SCHLECHT: Wildcard-Import
from typing import *

# ✅ GUT: Absoluter Import
from myproject.domain.entities.user import User

# ❌ SCHLECHT: Relativer Import für nicht benachbarte Pakete
from ....domain.entities.user import User

# ✅ VERTRETBAR: Relativer Import für benachbarte Pakete
from .user import User  # Im selben Paket
from ..entities.user import User  # Übergeordnetes Paket

# ✅ GUT: Alias zur Vermeidung von Konflikten
from myproject.domain.entities.user import User as DomainUser
from myproject.infrastructure.models.user import User as UserModel
```

### Zeilenlänge

```python
# Maximal 88 Zeichen (ruff format) oder 79 (PEP 8)
# Für Docstrings und Kommentare: 72 Zeichen

# ✅ GUT: Implizite Fortsetzung
result = some_function(
    argument1,
    argument2,
    argument3,
    keyword_arg1=value1,
    keyword_arg2=value2
)

# ✅ GUT: Fortsetzung mit Klammern
if (this_is_one_thing
    and that_is_another_thing
    and yet_another_condition):
    do_something()

# ✅ GUT: Methodenverkettung
result = (
    some_dataframe
    .filter(lambda x: x > 0)
    .groupby('category')
    .sum()
)

# ❌ SCHLECHT: Backslash
result = some_very_long_function_name(argument1, argument2, \
                                      argument3, argument4)
```

### Einrückung

```python
# ✅ GUT: 4 Leerzeichen je Einrückungsebene
def long_function_name(
    var_one,
    var_two,
    var_three,
    var_four
):
    print(var_one)

# ✅ GUT: Ausrichtung an der öffnenden Klammer
foo = long_function_name(
    var_one, var_two,
    var_three, var_four
)

# ✅ GUT: Hängende Einrückung
foo = long_function_name(
    var_one,
    var_two,
    var_three,
    var_four
)
```

### Leerzeichen

```python
# ✅ GUT: Leerzeichen um Operatoren
i = i + 1
submitted += 1
x = x * 2 - 1
hypot2 = x * x + y * y
c = (a + b) * (a - b)

# ❌ SCHLECHT: Keine oder zu viele Leerzeichen
i=i+1
submitted +=1
x = x*2 - 1
hypot2 = x*x + y*y
c = (a+b) * (a-b)

# ✅ GUT: Keine Leerzeichen bei Funktionsargumenten
spam(ham[1], {eggs: 2})
dct['key'] = lst[index]

# ❌ SCHLECHT
spam( ham[ 1 ], { eggs: 2 } )
dct ['key'] = lst [index]

# ✅ GUT: Ein Leerzeichen nach dem Komma
def complex(real, imag=0.0):
    return magic(r=real, i=imag)

# ❌ SCHLECHT
def complex(real,imag = 0.0):
    return magic(r = real,i = imag)
```

### Namenskonventionen

```python
# MODULE UND PAKETE
# snake_case, kurz, Kleinbuchstaben
# ✅ myproject, user_service, data_processor
# ❌ MyProject, UserService, data-processor

# KLASSEN
# PascalCase (CapWords)
# ✅ UserService, OrderRepository, EmailAddress
# ❌ user_service, orderRepository, email_address

class UserService:
    pass

class HTTPResponseError(Exception):
    pass

# FUNKTIONEN UND METHODEN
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

# KONSTANTEN
# UPPER_CASE mit Unterstrichen
# ✅ MAX_RETRIES, DEFAULT_TIMEOUT, API_BASE_URL
# ❌ max_retries, DefaultTimeout, apiBaseUrl

MAX_RETRIES = 3
DEFAULT_TIMEOUT = 30
API_BASE_URL = "https://api.example.com"

# PRIVATE VARIABLEN
# Präfix mit einfachem Unterstrich
# ✅ _internal_cache, _process_data
# ❌ __private_var (doppelter Unterstrich = Name Mangling, selten nötig)

class MyClass:
    def __init__(self):
        self._internal_state = {}  # Konvention: privat
        self.public_state = {}     # Öffentlich

    def _helper_method(self):  # Konvention: privat
        pass

    def public_method(self):   # Öffentliche API
        pass

# SCHUTZ DURCH NAME MANGLING
# Doppelter Unterstrich (selten nötig)
class MyClass:
    def __init__(self):
        self.__truly_private = 42  # Wird zu _MyClass__truly_private
```

## Type Hints (PEP 484, 585, 604)

### Basistypen

```python
from typing import Union, List, Dict, Set, Tuple, Any

# ✅ GUT: Type Hints überall
def greet(name: str) -> str:
    return f"Hello, {name}"

# Annotierte Variablen
age: int = 30
price: float = 19.99
is_valid: bool = True
name: str = "John"

# Collections (Python 3.9+)
# ✅ Neue Syntax (bevorzugt)
numbers: list[int] = [1, 2, 3]
scores: dict[str, float] = {"math": 95.5}
unique_ids: set[int] = {1, 2, 3}
coordinates: tuple[float, float] = (10.5, 20.3)

# ❌ Alte Syntax (seit Python 3.9 veraltet)
from typing import List, Dict, Set, Tuple
numbers: List[int] = [1, 2, 3]
scores: Dict[str, float] = {"math": 95.5}

# Optional (kann None sein)
def find_user(user_id: int) -> User | None:
    """Gibt einen User oder None zurück."""
    return user or None

# Union (mehrere mögliche Typen) - Python 3.10+
def process_id(user_id: int | str) -> None:
    """Akzeptiert int oder str."""
    pass

# Alte Union-Syntax (vor Python 3.10)
from typing import Union
def process_id(user_id: Union[int, str]) -> None:
    pass

# Any (möglichst vermeiden)
from typing import Any
def process_data(data: Any) -> Any:  # ❌ Zu ungenau
    pass
```

### Fortgeschrittene Typen

```python
from typing import (
    Protocol, Callable,
    Literal, Final, TypedDict, NewType
)
from collections.abc import Sequence, Iterable, Mapping

# Generics (PEP 695, Python 3.12+)
def first[T](items: list[T]) -> T | None:
    """Gibt das erste Element oder None zurück."""
    return items[0] if items else None

# Generische Klasse
class Stack[T]:
    def __init__(self) -> None:
        self._items: list[T] = []

    def push(self, item: T) -> None:
        self._items.append(item)

    def pop(self) -> T:
        return self._items.pop()

# Protocol (strukturelles Subtyping - PEP 544)
class Drawable(Protocol):
    """Schnittstelle für zeichenbare Objekte."""

    def draw(self) -> None:
        """Zeichnet das Objekt."""
        ...

def render(obj: Drawable) -> None:
    """Akzeptiert jedes Objekt mit einer Methode draw()."""
    obj.draw()

# Callable
from collections.abc import Callable

def execute_callback(
    callback: Callable[[int, str], bool],
    value: int,
    name: str
) -> bool:
    """Führt einen Callback mit den übergebenen Parametern aus."""
    return callback(value, name)

# Literal (exakte Werte)
from typing import Literal

def set_mode(mode: Literal["read", "write", "append"]) -> None:
    """Der Modus muss genau einer dieser Werte sein."""
    pass

set_mode("read")  # ✅ OK
set_mode("delete")  # ❌ Type error

# Final (Konstante)
from typing import Final

MAX_CONNECTIONS: Final = 100
MAX_CONNECTIONS = 200  # ❌ Type error

# TypedDict (typisierte Dictionaries)
from typing import TypedDict

class UserDict(TypedDict):
    id: int
    name: str
    email: str
    is_active: bool

def process_user(user: UserDict) -> None:
    print(user["name"])

# NewType (semantischer Alias)
from typing import NewType

UserId = NewType('UserId', int)
OrderId = NewType('OrderId', int)

def get_user(user_id: UserId) -> User:
    pass

user_id = UserId(42)
order_id = OrderId(42)

get_user(user_id)    # ✅ OK
get_user(order_id)   # ❌ Typfehler (auch bei gleichem Basistyp)
```

### Type Hints für Klassen

```python
from __future__ import annotations  # PEP 563 - Vorwärtsreferenzen
from typing import ClassVar, Self  # Python 3.11+
from dataclasses import dataclass

@dataclass
class User:
    """Benutzer des Systems."""

    # Klassenvariable
    _instances: ClassVar[int] = 0

    # Instanzvariablen mit Typen
    id: int
    name: str
    email: str
    is_active: bool = True

    def __post_init__(self) -> None:
        User._instances += 1

    def deactivate(self) -> None:
        """Deaktiviert den Benutzer."""
        self.is_active = False

    # Self-Typ (Python 3.11+)
    def clone(self) -> Self:
        """Klont den Benutzer."""
        return User(
            id=self.id,
            name=self.name,
            email=self.email,
            is_active=self.is_active
        )

    # Vor Python 3.11
    def clone_old(self) -> User:
        """Klont den Benutzer."""
        return User(...)

# Vorwärtsreferenz (für zirkuläre Referenzen)
class Node:
    def __init__(self, value: int, parent: Node | None = None):
        self.value = value
        self.parent = parent
```

### Typprüfung mit mypy

```python
# Typfehler in der Zeile ignorieren (sparsam verwenden)
result = some_untyped_library()  # type: ignore

# Genauer
result = some_untyped_library()  # type: ignore[no-untyped-call]

# Bedingte Typen für mypy
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    # Imports nur für die Typprüfung
    # Vermeidet zirkuläre Imports
    from myproject.domain.entities.order import Order

def process_order(order: Order) -> None:
    pass

# reveal_type zum Debuggen
reveal_type(my_variable)  # mypy zeigt den abgeleiteten Typ an
```

### Neu in Python 3.15

Python 3.15 (stabil seit dem 9. Oktober 2026) bringt insbesondere:
- **PEP 810**: explizite Lazy Imports (`lazy import json`, nur auf Modulebene).
- **PEP 814** (`frozendict`): eingebautes unveränderliches Dictionary.
- **PEP 661** (`sentinel`): eingebauter Typ für eindeutige Sentinel-Werte (ersetzt selbstgebaute `_MISSING = object()`).
- **PEP 686 / PEP 798**: UTF-8 als Standard für `open()` ohne `encoding`; Entpacken mit `*` / `**` in Comprehensions.
- **PEP 799** (`profiling`): `profiling.tracing` (früher `cProfile`, als Alias beibehalten) und `profiling.sampling` (statistischer Profiler Tachyon); das Modul `profile` ist veraltet (Entfernung in 3.17).
- **`re.prefixmatch()`**: eindeutiger Name für `re.match()`, das nun "soft deprecated" ist.

### asyncio: TaskGroup und Abkündigungen

Bevorzuge `asyncio.TaskGroup` (3.11+) gegenüber `asyncio.gather()`, wenn der Fehler einer Task die anderen abbrechen soll; Fehler kommen als `ExceptionGroup` an. Python 3.15 ergänzt `TaskGroup.cancel()`, um eine Gruppe vorzeitig zu beenden.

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

Seit 3.14 veraltet, Entfernung in 3.16: `asyncio.iscoroutinefunction()` (stattdessen `inspect.iscoroutinefunction()`) und das System der Loop-Policies, darunter `get_event_loop_policy()` / `set_event_loop_policy()` (stattdessen `asyncio.run(main(), loop_factory=...)` oder `asyncio.Runner`). Seit 3.14 löst `asyncio.get_event_loop()` ohne aktuelle Loop einen `RuntimeError` aus. Quelle: https://docs.python.org/3.15/deprecations/pending-removal-in-3.16.html

Quelle: docs.python.org/3.15/whatsnew/3.15.html

## Docstrings

### Google-Stil (empfohlen)

```python
def calculate_order_total(
    order_id: int,
    apply_discount: bool = True,
    discount_code: str | None = None
) -> float:
    """
    Berechnet die Summe einer Bestellung mit optionalen Rabatten.

    Diese Funktion lädt eine Bestellung, wendet auf Wunsch die Rabatte an
    und gibt den Gesamtbetrag einschließlich Steuern zurück.

    Args:
        order_id: Die eindeutige Kennung der Bestellung
        apply_discount: Bei True werden die verfügbaren Rabatte angewendet
        discount_code: Optionaler Aktionscode

    Returns:
        Der Gesamtbetrag der Bestellung in Euro

    Raises:
        OrderNotFoundError: Wenn die Bestellung nicht existiert
        InvalidDiscountCodeError: Wenn der Aktionscode ungültig ist

    Examples:
        >>> calculate_order_total(123)
        99.99
        >>> calculate_order_total(123, discount_code="SAVE10")
        89.99

    Note:
        Rabatte werden vor den Steuern angewendet.

    Warning:
        Diese Funktion greift auf die Datenbank zu.
    """
    pass


class OrderService:
    """
    Service zur Verwaltung von Bestellungen.

    Dieser Service koordiniert die Vorgänge rund um Bestellungen:
    Anlegen, Validierung, Preisberechnung und Persistierung.

    Attributes:
        order_repository: Repository für den Zugriff auf Bestellungen
        pricing_service: Service zur Preisberechnung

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
        Initialisiert den Service.

        Args:
            order_repository: Repository der Bestellungen
            pricing_service: Preisservice
        """
        self.order_repository = order_repository
        self.pricing_service = pricing_service
```

### NumPy-Stil (Alternative)

```python
def calculate_statistics(data: list[float]) -> dict[str, float]:
    """
    Berechnet Statistiken über einen Datensatz.

    Parameters
    ----------
    data : list[float]
        Liste der zu analysierenden Zahlenwerte

    Returns
    -------
    dict[str, float]
        Dictionary mit:
        - mean: Mittelwert
        - median: Median
        - std: Standardabweichung

    Raises
    ------
    ValueError
        Wenn die Liste leer ist

    Examples
    --------
    >>> calculate_statistics([1, 2, 3, 4, 5])
    {'mean': 3.0, 'median': 3.0, 'std': 1.41}

    Notes
    -----
    Nutzt die Algorithmen der Bibliothek statistics.

    See Also
    --------
    numpy.mean : Für große Datensätze
    """
    pass
```

### Modul-Docstrings

```python
"""
Modul zur Benutzerverwaltung.

Dieses Modul enthält:
- Die Entität User
- Exceptions rund um Benutzer
- Hilfsfunktionen für die Validierung

Example:
    >>> from myproject.domain.entities import user
    >>> u = user.User(email="test@example.com", name="Test")

Todo:
    * Unterstützung für Rollen ergänzen
    * 2FA-Verifizierung implementieren
"""

from __future__ import annotations
# ... Rest des Moduls
```

## Code-Konventionen

### Konstanten und Enums

```python
# Konstanten
MAX_RETRY_ATTEMPTS = 3
DEFAULT_TIMEOUT_SECONDS = 30
API_VERSION = "v1"

# Enums
from enum import Enum, auto

class OrderStatus(str, Enum):
    """Status einer Bestellung."""

    PENDING = "pending"
    CONFIRMED = "confirmed"
    SHIPPED = "shipped"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"

class UserRole(Enum):
    """Benutzerrolle."""

    ADMIN = auto()
    MODERATOR = auto()
    USER = auto()

# Verwendung
status = OrderStatus.PENDING
if status == OrderStatus.CONFIRMED:
    ship_order()
```

### Comprehensions

```python
# ✅ GUT: Lesbare List Comprehension
active_users = [user for user in users if user.is_active]

# ✅ GUT: Dict Comprehension
user_map = {user.id: user for user in users}

# ✅ GUT: Set Comprehension
unique_emails = {user.email for user in users}

# ✅ GUT: Generator-Ausdruck für große Listen
total = sum(order.total for order in orders)

# ❌ SCHLECHT: Zu komplex
result = [
    user.name.upper()
    for user in users
    if user.is_active and user.email_verified
    if user.created_at > cutoff_date
    for order in user.orders
    if order.status == "completed"
]

# ✅ BESSER: Aufteilen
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
# ✅ GUT: Context Manager verwenden
with open("file.txt", "r") as f:
    content = f.read()

# Datenbanksitzung
with get_db_session() as session:
    user = session.query(User).first()

# Mehrere Context Manager
with open("input.txt") as fin, open("output.txt", "w") as fout:
    fout.write(fin.read())

# Eigener Context Manager
from contextlib import contextmanager

@contextmanager
def timer(name: str):
    """Context Manager zur Zeitmessung."""
    start = time.time()
    try:
        yield
    finally:
        elapsed = time.time() - start
        print(f"{name} took {elapsed:.2f}s")

# Verwendung
with timer("Database query"):
    results = expensive_query()
```

### Exception-Behandlung

```python
# ✅ GUT: Spezifische Exceptions
try:
    user = get_user(user_id)
except UserNotFoundError:
    logger.error(f"User {user_id} not found")
    raise
except DatabaseError as e:
    logger.error(f"Database error: {e}")
    raise

# ✅ GUT: finally zum Aufräumen
try:
    file = open("data.txt")
    process_file(file)
except IOError as e:
    logger.error(f"IO error: {e}")
finally:
    file.close()  # Wird immer ausgeführt

# ✅ GUT: else-Zweig (läuft, wenn keine Exception auftritt)
try:
    user = get_user(user_id)
except UserNotFoundError:
    create_default_user()
else:
    update_user(user)  # Nur ohne Exception

# ❌ SCHLECHT: Nacktes except
try:
    risky_operation()
except:  # Fängt ALLES ab, sogar KeyboardInterrupt
    pass

# ❌ SCHLECHT: Stilles pass
try:
    important_operation()
except Exception:
    pass  # Fehler verschluckt!

# ✅ BESSER
try:
    important_operation()
except SpecificError as e:
    logger.warning(f"Expected error: {e}")
    # Sauber behandeln
```

### Vergleiche

```python
# ✅ GUT: Vergleich mit None
if value is None:
    pass

# ❌ SCHLECHT
if value == None:
    pass

# ✅ GUT: Auf Leere prüfen
if not items:  # Prüft [], "", 0, None, False
    pass

# ✅ GUT: Typ prüfen
if isinstance(value, str):
    pass

# ❌ SCHLECHT
if type(value) == str:
    pass

# ✅ GUT: Boolescher Vergleich
if is_valid:  # Nicht: if is_valid == True
    pass

if not is_valid:  # Nicht: if is_valid == False
    pass
```

### String-Formatierung

```python
name = "Alice"
age = 30

# ✅ GUT: f-Strings (Python 3.6+) - Bevorzugt
message = f"Hello, {name}! You are {age} years old."

# ✅ GUT: f-Strings mit Ausdrücken
message = f"Next year you'll be {age + 1}"

# ✅ GUT: f-Strings mit Formatangaben
price = 19.99
message = f"Price: ${price:.2f}"

# ✅ VERTRETBAR: str.format() für Templates
template = "Hello, {name}! You are {age} years old."
message = template.format(name=name, age=age)

# ❌ VERMEIDEN: %-Formatierung (alter Stil)
message = "Hello, %s! You are %d years old." % (name, age)

# ❌ VERMEIDEN: Verkettung
message = "Hello, " + name + "! You are " + str(age) + " years old."
```

## Code-Organisation

### Aufbau eines Moduls

```python
"""Docstring des Moduls."""

# Imports (siehe Abschnitt Organisation der Imports)

# Konstanten
MAX_RETRIES = 3
DEFAULT_TIMEOUT = 30

# Typaliase
UserId = int
EmailAddress = str

# Exceptions
class ModuleException(Exception):
    """Basis-Exception dieses Moduls."""
    pass

# Funktionen
def public_function():
    """Öffentliche API."""
    pass

def _private_helper():
    """Privater Helfer."""
    pass

# Klassen
class PublicClass:
    """Öffentliche Klasse."""
    pass

class _PrivateClass:
    """Private Klasse."""
    pass

# Initialisierungscode des Moduls
if __name__ == "__main__":
    # Einstiegspunkt des Skripts
    main()
```

### Aufbau einer Funktion

```python
def process_order(
    order_id: int,
    apply_discount: bool = True
) -> OrderResult:
    """
    Verarbeitet eine Bestellung.

    Aufbau:
    1. Validierung der Eingaben
    2. Laden der Daten
    3. Geschäftslogik
    4. Persistierung
    5. Return
    """
    # 1. Validierung
    if order_id <= 0:
        raise ValueError("Invalid order_id")

    # 2. Laden
    order = _fetch_order(order_id)
    customer = _fetch_customer(order.customer_id)

    # 3. Geschäftslogik
    total = _calculate_total(order)
    if apply_discount:
        total = _apply_discount(total, customer)

    # 4. Persistierung
    result = _save_order(order, total)

    # 5. Return
    return result


# Private Helfer
def _fetch_order(order_id: int) -> Order:
    """Privater Helfer zum Laden einer Bestellung."""
    pass
```

## Sicherheit

### Schutz vor SQL-Injection

Immer parametrisierte Abfragen verwenden.

```python
from sqlalchemy import select, text
from sqlalchemy.orm import Session


# ❌ Anfällig für SQL-Injection
def find_user_unsafe(session: Session, email: str):
    query = f"SELECT * FROM users WHERE email = '{email}'"
    return session.execute(text(query))


# ✅ Sicher durch eine parametrisierte Abfrage
def find_user_sql(session: Session, email: str):
    query = text("SELECT * FROM users WHERE email = :email")
    return session.execute(query, {"email": email})


# ✅ Noch besser mit dem ORM
def find_user_orm(session: Session, email: str) -> User | None:
    return session.scalars(select(User).where(User.email == email)).first()
```

## Logging

Das Python-Modul `logging` verwenden, nicht `print()`.

```python
import logging

logger = logging.getLogger(__name__)

# Stufen: DEBUG, INFO, WARNING, ERROR, CRITICAL
logger.debug("Detaillierte Informationen zum Debuggen")
logger.info("Allgemeine Information")
logger.warning("Message d'avertissement")
logger.error("Ein Fehler ist aufgetreten")
logger.critical("Kritischer Fehler")

# Mit Kontext (keine personenbezogenen Daten in Logs)
logger.info("Benutzer angelegt", extra={"user_id": user.id, "request_id": request_id})

# Eine Exception mit ihrem Traceback protokollieren
try:
    risky_operation()
except Exception:
    logger.exception("Der Vorgang ist fehlgeschlagen")
    raise
```

## Tests

Tests folgen denselben Coding-Standards.

```python
# tests/unit/domain/test_user.py
import pytest

from myproject.domain.entities.user import User
from myproject.domain.exceptions import InvalidEmailError


class TestUser:
    """Tests der Entität User."""

    def test_create_user_with_valid_data(self):
        """Anlegen eines Benutzers mit gültigen Daten."""
        # Arrange
        name = "John Doe"
        email = "john@example.com"

        # Act
        user = User(name=name, email=email)

        # Assert
        assert user.name == name
        assert user.email == email

    def test_create_user_with_invalid_email_raises_error(self):
        """Eine ungültige E-Mail löst einen Fehler aus."""
        # Act & Assert
        with pytest.raises(InvalidEmailError):
            User(name="John", email="invalid-email")
```

## Konfiguration der Werkzeuge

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

- [ ] Imports geordnet (stdlib, Drittanbieter, lokal)
- [ ] Maximale Zeilenlänge 88 Zeichen (ruff format) oder 79 (PEP 8)
- [ ] Namenskonventionen eingehalten
- [ ] Type Hints bei allen öffentlichen Funktionen
- [ ] Docstrings im Google-Stil bei allen öffentlichen Funktionen und Klassen
- [ ] Kein toter (auskommentierter) Code
- [ ] Kein print() (logging verwenden)
- [ ] Angemessene Exception-Behandlung
- [ ] Context Manager für Ressourcen
- [ ] f-Strings für die Formatierung
