# Plantilla: Servicio de dominio

## ¿Cuándo usar un servicio de dominio?

Un servicio de dominio contiene lógica de negocio que:
- No encaja de forma natural en ninguna entidad
- Opera sobre varias entidades
- Necesita dependencias externas (repositorios, otros servicios)

## Plantilla

```python
# src/myproject/domain/services/[service_name]_service.py
"""
Servicio de negocio para [description].

Este servicio contiene la lógica de negocio de [funcionalidad]
que no puede colocarse en una sola entidad.
"""

from typing import Protocol
from uuid import UUID

from myproject.domain.entities.[entity] import [Entity]
from myproject.domain.repositories.[repository] import [Repository]
from myproject.domain.exceptions import [DomainException]


class [ServiceName]Service:
    """
    Servicio de negocio para [descripción detallada].

    Este servicio coordina [qué operaciones] respetando
    las siguientes reglas de negocio:
    - [Regla de negocio 1]
    - [Regla de negocio 2]
    - [Regla de negocio 3]

    Attributes:
        _repository: Repositorio para acceder a las [entidades]

    Example:
        >>> service = [ServiceName]Service(repository)
        >>> result = service.[method_name](param1, param2)
    """

    def __init__(self, repository: [Repository]) -> None:
        """
        Inicializa el servicio.

        Args:
            repository: Repositorio para [descripción]
        """
        self._repository = repository

    def [method_name](
        self,
        param1: Type1,
        param2: Type2
    ) -> ReturnType:
        """
        [Descripción de lo que hace este método].

        Este método:
        1. [Paso 1]
        2. [Paso 2]
        3. [Paso 3]

        Reglas de negocio aplicadas:
        - [Regla 1]
        - [Regla 2]

        Args:
            param1: Descripción del parámetro 1
            param2: Descripción del parámetro 2

        Returns:
            Descripción del valor devuelto

        Raises:
            [DomainException]: Si [condición]
            ValueError: Si [condición]

        Example:
            >>> service.[method_name](value1, value2)
            result_value
        """
        # 1. Validación de las reglas de negocio
        self._validate_[rule_name](param1, param2)

        # 2. Recuperación de los datos necesarios
        entity = self._repository.find_by_id(param1)
        if not entity:
            raise [DomainException](f"[Entity] not found: {param1}")

        # 3. Aplicación de la lógica de negocio
        result = self._apply_[business_logic](entity, param2)

        # 4. Persistencia si es necesaria
        self._repository.save(entity)

        # 5. Devolución del resultado
        return result

    def _validate_[rule_name](
        self,
        param1: Type1,
        param2: Type2
    ) -> None:
        """
        Valida [qué regla de negocio].

        Args:
            param1: Descripción
            param2: Descripción

        Raises:
            [DomainException]: Si [condición]
        """
        if [condition_invalide]:
            raise [DomainException]("[Message d'erreur]")

    def _apply_[business_logic](
        self,
        entity: [Entity],
        param: Type
    ) -> ReturnType:
        """
        Aplica [qué lógica de negocio].

        Args:
            entity: La entidad sobre la que aplicar la lógica
            param: Parámetro necesario

        Returns:
            El resultado de la aplicación
        """
        # Lógica de negocio compleja aquí
        pass
```

## Ejemplo concreto: PricingService

```python
# src/myproject/domain/services/pricing_service.py
"""Servicio de negocio para el cálculo de precios y descuentos."""

from decimal import Decimal
from typing import Protocol

from myproject.domain.entities.order import Order
from myproject.domain.value_objects.money import Money


class DiscountRule(Protocol):
    """Interfaz para las reglas de descuento."""

    def applies_to(self, order: Order) -> bool:
        """Comprueba si la regla se aplica."""
        ...

    def calculate_discount(self, order: Order) -> Money:
        """Calcula el importe del descuento."""
        ...


class PricingService:
    """
    Servicio de negocio para el cálculo de precios.

    Este servicio coordina el cálculo del precio total de un pedido
    aplicando las siguientes reglas de negocio:
    - Cálculo del subtotal a partir de los artículos
    - Aplicación de los descuentos según las reglas configuradas
    - Cálculo de impuestos
    - Cálculo del total final

    Los descuentos nunca pueden hacer que el total sea negativo.
    Los descuentos se aplican antes que los impuestos.

    Attributes:
        _discount_rules: Lista de reglas de descuento que aplicar

    Example:
        >>> rules = [PercentageDiscount(0.10), SeasonalDiscount()]
        >>> service = PricingService(discount_rules=rules)
        >>> total = service.calculate_total(order)
        Money(amount=Decimal("99.99"), currency="EUR")
    """

    def __init__(self, discount_rules: list[DiscountRule]) -> None:
        """
        Inicializa el servicio de precios.

        Args:
            discount_rules: Lista de reglas de descuento que aplicar
        """
        self._discount_rules = discount_rules

    def calculate_total(self, order: Order) -> Money:
        """
        Calcula el importe total de un pedido.

        Este método:
        1. Calcula el subtotal (suma de los artículos)
        2. Aplica todos los descuentos aplicables
        3. Calcula los impuestos sobre el importe tras el descuento
        4. Devuelve el total final

        Args:
            order: El pedido que se va a valorar

        Returns:
            El importe total con descuentos e impuestos

        Raises:
            ValueError: Si el pedido no tiene artículos

        Example:
            >>> service.calculate_total(order)
            Money(amount=Decimal("120.00"), currency="EUR")
        """
        # 1. Validación
        if not order.items:
            raise ValueError("Order must have at least one item")

        # 2. Cálculo del subtotal
        subtotal = self._calculate_subtotal(order)

        # 3. Aplicación de descuentos
        total_discount = self._calculate_total_discount(order)

        # 4. Importe tras el descuento (no puede ser negativo)
        amount_after_discount = subtotal - total_discount
        if amount_after_discount.amount < 0:
            amount_after_discount = Money(Decimal("0"), subtotal.currency)

        # 5. Cálculo de impuestos
        tax = self._calculate_tax(amount_after_discount, order.tax_rate)

        # 6. Total final
        total = amount_after_discount + tax

        return total

    def _calculate_subtotal(self, order: Order) -> Money:
        """
        Calcula el subtotal del pedido.

        Args:
            order: El pedido

        Returns:
            El subtotal (suma de los precios de los artículos)
        """
        subtotal = Money(amount=Decimal("0"), currency="EUR")

        for item in order.items:
            item_total = item.unit_price * item.quantity
            subtotal = subtotal + item_total

        return subtotal

    def _calculate_total_discount(self, order: Order) -> Money:
        """
        Calcula el descuento total aplicando todas las reglas.

        Cada regla se evalúa y, si se aplica, su descuento
        se añade al total.

        Args:
            order: El pedido

        Returns:
            El importe total del descuento
        """
        total_discount = Money(amount=Decimal("0"), currency="EUR")

        for rule in self._discount_rules:
            if rule.applies_to(order):
                discount = rule.calculate_discount(order)
                total_discount = total_discount + discount

        return total_discount

    def _calculate_tax(self, amount: Money, tax_rate: Decimal) -> Money:
        """
        Calcula el impuesto sobre un importe.

        Args:
            amount: El importe sobre el que calcular el impuesto
            tax_rate: El tipo impositivo (ej.: Decimal("0.20") para el 20%)

        Returns:
            El importe del impuesto
        """
        return amount * tax_rate
```

## Tests unitarios

```python
# tests/unit/domain/services/test_[service_name]_service.py
import pytest
from unittest.mock import Mock

from myproject.domain.services.[service_name]_service import [ServiceName]Service


class Test[ServiceName]Service:
    """Tests unitarios de [ServiceName]Service."""

    @pytest.fixture
    def mock_repository(self):
        """Mock del repositorio."""
        return Mock()

    @pytest.fixture
    def service(self, mock_repository):
        """Fixture del servicio."""
        return [ServiceName]Service(repository=mock_repository)

    def test_[method_name]_with_valid_data(self, service, mock_repository):
        """[método] con datos válidos."""
        # Arrange
        mock_repository.[method].return_value = [expected_value]

        # Act
        result = service.[method_name](param1, param2)

        # Assert
        assert result == [expected_value]
        mock_repository.[method].assert_called_once_with(param1)

    def test_[method_name]_with_invalid_data_raises_error(self, service):
        """[método] con datos no válidos."""
        # Act & Assert
        with pytest.raises([Exception], match="[message]"):
            service.[method_name](invalid_param)

    def test_[method_name]_applies_business_rules(self, service):
        """[método] aplica las reglas de negocio."""
        # Arrange
        [setup]

        # Act
        result = service.[method_name](param)

        # Assert
        # Comprobar que se respetan las reglas de negocio
        assert [condition]
```

## Checklist

- [ ] Servicio llamado `[Noun]Service` (ej.: PricingService, NotificationService)
- [ ] Docstring completa con Example
- [ ] Cada método público documentado
- [ ] Validación de las reglas de negocio
- [ ] Sin dependencias de la infraestructura
- [ ] Dependencias inyectadas por el constructor
- [ ] Métodos privados con prefijo `_`
- [ ] Excepciones de negocio (DomainException)
- [ ] Tests unitarios con mocks
- [ ] Cobertura > 95%
