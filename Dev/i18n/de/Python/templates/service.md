# Vorlage: Domain Service

## Wann verwendet man einen Domain Service?

Ein Domain Service enthält Geschäftslogik, die:
- Zu keiner Entität natürlich passt
- Auf mehreren Entitäten arbeitet
- Externe Abhängigkeiten benötigt (Repositories, andere Services)

## Vorlage

```python
# src/myproject/domain/services/[service_name]_service.py
"""
Fachlicher Service für [description].

Dieser Service enthält die Geschäftslogik von [Funktion],
die nicht in einer einzelnen Entität liegen kann.
"""

from typing import Protocol
from uuid import UUID

from myproject.domain.entities.[entity] import [Entity]
from myproject.domain.repositories.[repository] import [Repository]
from myproject.domain.exceptions import [DomainException]


class [ServiceName]Service:
    """
    Fachlicher Service für [ausführliche Beschreibung].

    Dieser Service koordiniert [welche Vorgänge] unter Einhaltung
    der folgenden Geschäftsregeln:
    - [Geschäftsregel 1]
    - [Geschäftsregel 2]
    - [Geschäftsregel 3]

    Attributes:
        _repository: Repository für den Zugriff auf die [Entitäten]

    Example:
        >>> service = [ServiceName]Service(repository)
        >>> result = service.[method_name](param1, param2)
    """

    def __init__(self, repository: [Repository]) -> None:
        """
        Initialisiert den Service.

        Args:
            repository: Repository für [Beschreibung]
        """
        self._repository = repository

    def [method_name](
        self,
        param1: Type1,
        param2: Type2
    ) -> ReturnType:
        """
        [Beschreibung dessen, was diese Methode tut].

        Diese Methode:
        1. [Schritt 1]
        2. [Schritt 2]
        3. [Schritt 3]

        Angewendete Geschäftsregeln:
        - [Regel 1]
        - [Regel 2]

        Args:
            param1: Beschreibung von Parameter 1
            param2: Beschreibung von Parameter 2

        Returns:
            Beschreibung des Rückgabewerts

        Raises:
            [DomainException]: Wenn [Bedingung]
            ValueError: Wenn [Bedingung]

        Example:
            >>> service.[method_name](value1, value2)
            result_value
        """
        # 1. Geschäftsregeln prüfen
        self._validate_[rule_name](param1, param2)

        # 2. Benötigte Daten laden
        entity = self._repository.find_by_id(param1)
        if not entity:
            raise [DomainException](f"[Entity] not found: {param1}")

        # 3. Geschäftslogik anwenden
        result = self._apply_[business_logic](entity, param2)

        # 4. Bei Bedarf persistieren
        self._repository.save(entity)

        # 5. Ergebnis zurückgeben
        return result

    def _validate_[rule_name](
        self,
        param1: Type1,
        param2: Type2
    ) -> None:
        """
        Prüft [welche Geschäftsregel].

        Args:
            param1: Beschreibung
            param2: Beschreibung

        Raises:
            [DomainException]: Wenn [Bedingung]
        """
        if [condition_invalide]:
            raise [DomainException]("[Message d'erreur]")

    def _apply_[business_logic](
        self,
        entity: [Entity],
        param: Type
    ) -> ReturnType:
        """
        Wendet [welche Geschäftslogik] an.

        Args:
            entity: Die Entität, auf die die Logik angewendet wird
            param: Benötigter Parameter

        Returns:
            Das Ergebnis der Anwendung
        """
        # Komplexe Geschäftslogik hier
        pass
```

## Konkretes Beispiel: PricingService

```python
# src/myproject/domain/services/pricing_service.py
"""Fachlicher Service zur Berechnung von Preisen und Rabatten."""

from decimal import Decimal
from typing import Protocol

from myproject.domain.entities.order import Order
from myproject.domain.value_objects.money import Money


class DiscountRule(Protocol):
    """Schnittstelle für Rabattregeln."""

    def applies_to(self, order: Order) -> bool:
        """Prüft, ob die Regel zutrifft."""
        ...

    def calculate_discount(self, order: Order) -> Money:
        """Berechnet den Rabattbetrag."""
        ...


class PricingService:
    """
    Fachlicher Service zur Preisberechnung.

    Dieser Service koordiniert die Berechnung des Gesamtpreises einer Bestellung
    nach folgenden Geschäftsregeln:
    - Berechnung der Zwischensumme aus den Positionen
    - Anwendung der Rabatte nach den konfigurierten Regeln
    - Berechnung der Steuern
    - Berechnung der Endsumme

    Rabatte dürfen die Summe nie negativ machen.
    Rabatte werden vor den Steuern angewendet.

    Attributes:
        _discount_rules: Liste der anzuwendenden Rabattregeln

    Example:
        >>> rules = [PercentageDiscount(0.10), SeasonalDiscount()]
        >>> service = PricingService(discount_rules=rules)
        >>> total = service.calculate_total(order)
        Money(amount=Decimal("99.99"), currency="EUR")
    """

    def __init__(self, discount_rules: list[DiscountRule]) -> None:
        """
        Initialisiert den Preisservice.

        Args:
            discount_rules: Liste der anzuwendenden Rabattregeln
        """
        self._discount_rules = discount_rules

    def calculate_total(self, order: Order) -> Money:
        """
        Berechnet den Gesamtbetrag einer Bestellung.

        Diese Methode:
        1. Berechnet die Zwischensumme (Summe der Positionen)
        2. Wendet alle zutreffenden Rabatte an
        3. Berechnet die Steuern auf den rabattierten Betrag
        4. Gibt die Endsumme zurück

        Args:
            order: Die zu bepreisende Bestellung

        Returns:
            Der Gesamtbetrag einschließlich Rabatten und Steuern

        Raises:
            ValueError: Wenn die Bestellung keine Positionen hat

        Example:
            >>> service.calculate_total(order)
            Money(amount=Decimal("120.00"), currency="EUR")
        """
        # 1. Validierung
        if not order.items:
            raise ValueError("Order must have at least one item")

        # 2. Zwischensumme berechnen
        subtotal = self._calculate_subtotal(order)

        # 3. Rabatte anwenden
        total_discount = self._calculate_total_discount(order)

        # 4. Betrag nach Rabatt (darf nicht negativ sein)
        amount_after_discount = subtotal - total_discount
        if amount_after_discount.amount < 0:
            amount_after_discount = Money(Decimal("0"), subtotal.currency)

        # 5. Steuern berechnen
        tax = self._calculate_tax(amount_after_discount, order.tax_rate)

        # 6. Endsumme
        total = amount_after_discount + tax

        return total

    def _calculate_subtotal(self, order: Order) -> Money:
        """
        Berechnet die Zwischensumme der Bestellung.

        Args:
            order: Die Bestellung

        Returns:
            Die Zwischensumme (Summe der Positionspreise)
        """
        subtotal = Money(amount=Decimal("0"), currency="EUR")

        for item in order.items:
            item_total = item.unit_price * item.quantity
            subtotal = subtotal + item_total

        return subtotal

    def _calculate_total_discount(self, order: Order) -> Money:
        """
        Berechnet den Gesamtrabatt durch Anwendung aller Regeln.

        Jede Regel wird geprüft; trifft sie zu, wird ihr Rabatt
        zur Summe addiert.

        Args:
            order: Die Bestellung

        Returns:
            Der gesamte Rabattbetrag
        """
        total_discount = Money(amount=Decimal("0"), currency="EUR")

        for rule in self._discount_rules:
            if rule.applies_to(order):
                discount = rule.calculate_discount(order)
                total_discount = total_discount + discount

        return total_discount

    def _calculate_tax(self, amount: Money, tax_rate: Decimal) -> Money:
        """
        Berechnet die Steuer auf einen Betrag.

        Args:
            amount: Der zu versteuernde Betrag
            tax_rate: Der Steuersatz (z. B. Decimal("0.20") für 20%)

        Returns:
            Der Steuerbetrag
        """
        return amount * tax_rate
```

## Unit-Tests

```python
# tests/unit/domain/services/test_[service_name]_service.py
import pytest
from unittest.mock import Mock

from myproject.domain.services.[service_name]_service import [ServiceName]Service


class Test[ServiceName]Service:
    """Unit-Tests für [ServiceName]Service."""

    @pytest.fixture
    def mock_repository(self):
        """Mock des Repository."""
        return Mock()

    @pytest.fixture
    def service(self, mock_repository):
        """Fixture des Service."""
        return [ServiceName]Service(repository=mock_repository)

    def test_[method_name]_with_valid_data(self, service, mock_repository):
        """[methode] mit gültigen Daten."""
        # Arrange
        mock_repository.[method].return_value = [expected_value]

        # Act
        result = service.[method_name](param1, param2)

        # Assert
        assert result == [expected_value]
        mock_repository.[method].assert_called_once_with(param1)

    def test_[method_name]_with_invalid_data_raises_error(self, service):
        """[methode] mit ungültigen Daten."""
        # Act & Assert
        with pytest.raises([Exception], match="[message]"):
            service.[method_name](invalid_param)

    def test_[method_name]_applies_business_rules(self, service):
        """[methode] wendet die Geschäftsregeln an."""
        # Arrange
        [setup]

        # Act
        result = service.[method_name](param)

        # Assert
        # Prüfen, dass die Geschäftsregeln eingehalten werden
        assert [condition]
```

## Checklist

- [ ] Service heißt `[Noun]Service` (z. B. PricingService, NotificationService)
- [ ] Vollständige Docstring mit Example
- [ ] Jede öffentliche Methode dokumentiert
- [ ] Geschäftsregeln validiert
- [ ] Keine Abhängigkeit von der Infrastruktur
- [ ] Abhängigkeiten per Konstruktor injiziert
- [ ] Private Methoden mit Präfix `_`
- [ ] Fachliche Exceptions (DomainException)
- [ ] Unit-Tests mit Mocks
- [ ] Abdeckung > 95%
