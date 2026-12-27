# Template: Domain Service

## When to use a Domain Service?

A Domain Service holds business logic that:
- Does not naturally belong to any entity
- Operates on several entities
- Needs external dependencies (repositories, other services)

## Template

```python
# src/myproject/domain/services/[service_name]_service.py
"""
Business service for [description].

This service holds the business logic of [feature]
which cannot be placed in a single entity.
"""

from typing import Protocol
from uuid import UUID

from myproject.domain.entities.[entity] import [Entity]
from myproject.domain.repositories.[repository] import [Repository]
from myproject.domain.exceptions import [DomainException]


class [ServiceName]Service:
    """
    Business service for [detailed description].

    This service coordinates [which operations] while following
    these business rules:
    - [Business rule 1]
    - [Business rule 2]
    - [Business rule 3]

    Attributes:
        _repository: Repository to access the [entities]

    Example:
        >>> service = [ServiceName]Service(repository)
        >>> result = service.[method_name](param1, param2)
    """

    def __init__(self, repository: [Repository]) -> None:
        """
        Initializes the service.

        Args:
            repository: Repository for [description]
        """
        self._repository = repository

    def [method_name](
        self,
        param1: Type1,
        param2: Type2
    ) -> ReturnType:
        """
        [Description of what this method does].

        This method:
        1. [Step 1]
        2. [Step 2]
        3. [Step 3]

        Business rules applied:
        - [Rule 1]
        - [Rule 2]

        Args:
            param1: Description of parameter 1
            param2: Description of parameter 2

        Returns:
            Description of the return value

        Raises:
            [DomainException]: If [condition]
            ValueError: If [condition]

        Example:
            >>> service.[method_name](value1, value2)
            result_value
        """
        # 1. Validate the business rules
        self._validate_[rule_name](param1, param2)

        # 2. Retrieve the necessary data
        entity = self._repository.find_by_id(param1)
        if not entity:
            raise [DomainException](f"[Entity] not found: {param1}")

        # 3. Apply the business logic
        result = self._apply_[business_logic](entity, param2)

        # 4. Persist if needed
        self._repository.save(entity)

        # 5. Return the result
        return result

    def _validate_[rule_name](
        self,
        param1: Type1,
        param2: Type2
    ) -> None:
        """
        Validates [which business rule].

        Args:
            param1: Description
            param2: Description

        Raises:
            [DomainException]: If [condition]
        """
        if [condition_invalide]:
            raise [DomainException]("[Message d'erreur]")

    def _apply_[business_logic](
        self,
        entity: [Entity],
        param: Type
    ) -> ReturnType:
        """
        Applies [which business logic].

        Args:
            entity: The entity to apply the logic to
            param: Required parameter

        Returns:
            The result of the application
        """
        # Complex business logic here
        pass
```

## Concrete Example: PricingService

```python
# src/myproject/domain/services/pricing_service.py
"""Business service for computing prices and discounts."""

from decimal import Decimal
from typing import Protocol

from myproject.domain.entities.order import Order
from myproject.domain.value_objects.money import Money


class DiscountRule(Protocol):
    """Interface for discount rules."""

    def applies_to(self, order: Order) -> bool:
        """Checks whether the rule applies."""
        ...

    def calculate_discount(self, order: Order) -> Money:
        """Computes the discount amount."""
        ...


class PricingService:
    """
    Business service for price calculation.

    This service coordinates the calculation of an order's total price
    by applying the following business rules:
    - Subtotal calculation based on the items
    - Application of discounts according to the configured rules
    - Tax calculation
    - Final total calculation

    Discounts can never make the total negative.
    Discounts are applied before taxes.

    Attributes:
        _discount_rules: List of discount rules to apply

    Example:
        >>> rules = [PercentageDiscount(0.10), SeasonalDiscount()]
        >>> service = PricingService(discount_rules=rules)
        >>> total = service.calculate_total(order)
        Money(amount=Decimal("99.99"), currency="EUR")
    """

    def __init__(self, discount_rules: list[DiscountRule]) -> None:
        """
        Initializes the pricing service.

        Args:
            discount_rules: List of discount rules to apply
        """
        self._discount_rules = discount_rules

    def calculate_total(self, order: Order) -> Money:
        """
        Computes the total amount of an order.

        This method:
        1. Computes the subtotal (sum of the items)
        2. Applies all applicable discounts
        3. Computes taxes on the discounted amount
        4. Returns the final total

        Args:
            order: The order to price

        Returns:
            The total amount including discounts and taxes

        Raises:
            ValueError: If the order has no items

        Example:
            >>> service.calculate_total(order)
            Money(amount=Decimal("120.00"), currency="EUR")
        """
        # 1. Validation
        if not order.items:
            raise ValueError("Order must have at least one item")

        # 2. Subtotal calculation
        subtotal = self._calculate_subtotal(order)

        # 3. Apply discounts
        total_discount = self._calculate_total_discount(order)

        # 4. Amount after discount (cannot be negative)
        amount_after_discount = subtotal - total_discount
        if amount_after_discount.amount < 0:
            amount_after_discount = Money(Decimal("0"), subtotal.currency)

        # 5. Tax calculation
        tax = self._calculate_tax(amount_after_discount, order.tax_rate)

        # 6. Final total
        total = amount_after_discount + tax

        return total

    def _calculate_subtotal(self, order: Order) -> Money:
        """
        Computes the order subtotal.

        Args:
            order: The order

        Returns:
            The subtotal (sum of the item prices)
        """
        subtotal = Money(amount=Decimal("0"), currency="EUR")

        for item in order.items:
            item_total = item.unit_price * item.quantity
            subtotal = subtotal + item_total

        return subtotal

    def _calculate_total_discount(self, order: Order) -> Money:
        """
        Computes the total discount by applying all the rules.

        Each rule is evaluated and, if it applies, its discount
        is added to the total.

        Args:
            order: The order

        Returns:
            The total discount amount
        """
        total_discount = Money(amount=Decimal("0"), currency="EUR")

        for rule in self._discount_rules:
            if rule.applies_to(order):
                discount = rule.calculate_discount(order)
                total_discount = total_discount + discount

        return total_discount

    def _calculate_tax(self, amount: Money, tax_rate: Decimal) -> Money:
        """
        Computes the tax on an amount.

        Args:
            amount: The amount to compute the tax on
            tax_rate: The tax rate (e.g. Decimal("0.20") for 20%)

        Returns:
            The tax amount
        """
        return amount * tax_rate
```

## Unit Tests

```python
# tests/unit/domain/services/test_[service_name]_service.py
import pytest
from unittest.mock import Mock

from myproject.domain.services.[service_name]_service import [ServiceName]Service


class Test[ServiceName]Service:
    """Unit tests for [ServiceName]Service."""

    @pytest.fixture
    def mock_repository(self):
        """Repository mock."""
        return Mock()

    @pytest.fixture
    def service(self, mock_repository):
        """Service fixture."""
        return [ServiceName]Service(repository=mock_repository)

    def test_[method_name]_with_valid_data(self, service, mock_repository):
        """Test [method] with valid data."""
        # Arrange
        mock_repository.[method].return_value = [expected_value]

        # Act
        result = service.[method_name](param1, param2)

        # Assert
        assert result == [expected_value]
        mock_repository.[method].assert_called_once_with(param1)

    def test_[method_name]_with_invalid_data_raises_error(self, service):
        """Test [method] with invalid data."""
        # Act & Assert
        with pytest.raises([Exception], match="[message]"):
            service.[method_name](invalid_param)

    def test_[method_name]_applies_business_rules(self, service):
        """Test [method] applies the business rules."""
        # Arrange
        [setup]

        # Act
        result = service.[method_name](param)

        # Assert
        # Check that the business rules are enforced
        assert [condition]
```

## Checklist

- [ ] Service named `[Noun]Service` (e.g. PricingService, NotificationService)
- [ ] Complete docstring with Example
- [ ] Every public method documented
- [ ] Business rules validated
- [ ] No dependency on the infrastructure
- [ ] Dependencies injected through the constructor
- [ ] Private methods prefixed with `_`
- [ ] Business exceptions (DomainException)
- [ ] Unit tests with mocks
- [ ] Coverage > 95%
