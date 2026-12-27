# Template: Serviço de domínio

## Quando usar um serviço de domínio?

Um serviço de domínio contém lógica de negócio que:
- Não cabe naturalmente em nenhuma entidade
- Opera sobre várias entidades
- Precisa de dependências externas (repositórios, outros serviços)

## Template

```python
# src/myproject/domain/services/[service_name]_service.py
"""
Serviço de negócio para [description].

Este serviço contém a lógica de negócio de [funcionalidade]
que não pode ficar em uma única entidade.
"""

from typing import Protocol
from uuid import UUID

from myproject.domain.entities.[entity] import [Entity]
from myproject.domain.repositories.[repository] import [Repository]
from myproject.domain.exceptions import [DomainException]


class [ServiceName]Service:
    """
    Serviço de negócio para [descrição detalhada].

    Este serviço coordena [quais operações] respeitando
    as seguintes regras de negócio:
    - [Regra de negócio 1]
    - [Regra de negócio 2]
    - [Regra de negócio 3]

    Attributes:
        _repository: Repositório para acessar as [entidades]

    Example:
        >>> service = [ServiceName]Service(repository)
        >>> result = service.[method_name](param1, param2)
    """

    def __init__(self, repository: [Repository]) -> None:
        """
        Inicializa o serviço.

        Args:
            repository: Repositório para [descrição]
        """
        self._repository = repository

    def [method_name](
        self,
        param1: Type1,
        param2: Type2
    ) -> ReturnType:
        """
        [Descrição do que este método faz].

        Este método:
        1. [Passo 1]
        2. [Passo 2]
        3. [Passo 3]

        Regras de negócio aplicadas:
        - [Regra 1]
        - [Regra 2]

        Args:
            param1: Descrição do parâmetro 1
            param2: Descrição do parâmetro 2

        Returns:
            Descrição do valor retornado

        Raises:
            [DomainException]: Se [condição]
            ValueError: Se [condição]

        Example:
            >>> service.[method_name](value1, value2)
            result_value
        """
        # 1. Validação das regras de negócio
        self._validate_[rule_name](param1, param2)

        # 2. Busca dos dados necessários
        entity = self._repository.find_by_id(param1)
        if not entity:
            raise [DomainException](f"[Entity] not found: {param1}")

        # 3. Aplicação da lógica de negócio
        result = self._apply_[business_logic](entity, param2)

        # 4. Persistência, se necessária
        self._repository.save(entity)

        # 5. Retorno do resultado
        return result

    def _validate_[rule_name](
        self,
        param1: Type1,
        param2: Type2
    ) -> None:
        """
        Valida [qual regra de negócio].

        Args:
            param1: Descrição
            param2: Descrição

        Raises:
            [DomainException]: Se [condição]
        """
        if [condition_invalide]:
            raise [DomainException]("[Message d'erreur]")

    def _apply_[business_logic](
        self,
        entity: [Entity],
        param: Type
    ) -> ReturnType:
        """
        Aplica [qual lógica de negócio].

        Args:
            entity: A entidade à qual aplicar a lógica
            param: Parâmetro necessário

        Returns:
            O resultado da aplicação
        """
        # Lógica de negócio complexa aqui
        pass
```

## Exemplo concreto: PricingService

```python
# src/myproject/domain/services/pricing_service.py
"""Serviço de negócio para o cálculo de preços e descontos."""

from decimal import Decimal
from typing import Protocol

from myproject.domain.entities.order import Order
from myproject.domain.value_objects.money import Money


class DiscountRule(Protocol):
    """Interface para as regras de desconto."""

    def applies_to(self, order: Order) -> bool:
        """Verifica se a regra se aplica."""
        ...

    def calculate_discount(self, order: Order) -> Money:
        """Calcula o valor do desconto."""
        ...


class PricingService:
    """
    Serviço de negócio para o cálculo de preços.

    Este serviço coordena o cálculo do preço total de um pedido
    aplicando as seguintes regras de negócio:
    - Cálculo do subtotal com base nos itens
    - Aplicação dos descontos conforme as regras configuradas
    - Cálculo dos impostos
    - Cálculo do total final

    Os descontos nunca podem tornar o total negativo.
    Os descontos são aplicados antes dos impostos.

    Attributes:
        _discount_rules: Lista de regras de desconto a aplicar

    Example:
        >>> rules = [PercentageDiscount(0.10), SeasonalDiscount()]
        >>> service = PricingService(discount_rules=rules)
        >>> total = service.calculate_total(order)
        Money(amount=Decimal("99.99"), currency="EUR")
    """

    def __init__(self, discount_rules: list[DiscountRule]) -> None:
        """
        Inicializa o serviço de preços.

        Args:
            discount_rules: Lista de regras de desconto a aplicar
        """
        self._discount_rules = discount_rules

    def calculate_total(self, order: Order) -> Money:
        """
        Calcula o valor total de um pedido.

        Este método:
        1. Calcula o subtotal (soma dos itens)
        2. Aplica todos os descontos cabíveis
        3. Calcula os impostos sobre o valor com desconto
        4. Retorna o total final

        Args:
            order: O pedido a precificar

        Returns:
            O valor total com descontos e impostos

        Raises:
            ValueError: Se o pedido não tiver itens

        Example:
            >>> service.calculate_total(order)
            Money(amount=Decimal("120.00"), currency="EUR")
        """
        # 1. Validação
        if not order.items:
            raise ValueError("Order must have at least one item")

        # 2. Cálculo do subtotal
        subtotal = self._calculate_subtotal(order)

        # 3. Aplicação dos descontos
        total_discount = self._calculate_total_discount(order)

        # 4. Valor após desconto (não pode ser negativo)
        amount_after_discount = subtotal - total_discount
        if amount_after_discount.amount < 0:
            amount_after_discount = Money(Decimal("0"), subtotal.currency)

        # 5. Cálculo dos impostos
        tax = self._calculate_tax(amount_after_discount, order.tax_rate)

        # 6. Total final
        total = amount_after_discount + tax

        return total

    def _calculate_subtotal(self, order: Order) -> Money:
        """
        Calcula o subtotal do pedido.

        Args:
            order: O pedido

        Returns:
            O subtotal (soma dos preços dos itens)
        """
        subtotal = Money(amount=Decimal("0"), currency="EUR")

        for item in order.items:
            item_total = item.unit_price * item.quantity
            subtotal = subtotal + item_total

        return subtotal

    def _calculate_total_discount(self, order: Order) -> Money:
        """
        Calcula o desconto total aplicando todas as regras.

        Cada regra é avaliada e, se aplicável, seu desconto
        é somado ao total.

        Args:
            order: O pedido

        Returns:
            O valor total do desconto
        """
        total_discount = Money(amount=Decimal("0"), currency="EUR")

        for rule in self._discount_rules:
            if rule.applies_to(order):
                discount = rule.calculate_discount(order)
                total_discount = total_discount + discount

        return total_discount

    def _calculate_tax(self, amount: Money, tax_rate: Decimal) -> Money:
        """
        Calcula o imposto sobre um valor.

        Args:
            amount: O valor sobre o qual calcular o imposto
            tax_rate: A alíquota (ex.: Decimal("0.20") para 20%)

        Returns:
            O valor do imposto
        """
        return amount * tax_rate
```

## Testes unitários

```python
# tests/unit/domain/services/test_[service_name]_service.py
import pytest
from unittest.mock import Mock

from myproject.domain.services.[service_name]_service import [ServiceName]Service


class Test[ServiceName]Service:
    """Testes unitários de [ServiceName]Service."""

    @pytest.fixture
    def mock_repository(self):
        """Mock do repositório."""
        return Mock()

    @pytest.fixture
    def service(self, mock_repository):
        """Fixture do serviço."""
        return [ServiceName]Service(repository=mock_repository)

    def test_[method_name]_with_valid_data(self, service, mock_repository):
        """[método] com dados válidos."""
        # Arrange
        mock_repository.[method].return_value = [expected_value]

        # Act
        result = service.[method_name](param1, param2)

        # Assert
        assert result == [expected_value]
        mock_repository.[method].assert_called_once_with(param1)

    def test_[method_name]_with_invalid_data_raises_error(self, service):
        """[método] com dados inválidos."""
        # Act & Assert
        with pytest.raises([Exception], match="[message]"):
            service.[method_name](invalid_param)

    def test_[method_name]_applies_business_rules(self, service):
        """[método] aplica as regras de negócio."""
        # Arrange
        [setup]

        # Act
        result = service.[method_name](param)

        # Assert
        # Verificar se as regras de negócio são respeitadas
        assert [condition]
```

## Checklist

- [ ] Serviço nomeado `[Noun]Service` (ex.: PricingService, NotificationService)
- [ ] Docstring completa com Example
- [ ] Cada método público documentado
- [ ] Validação das regras de negócio
- [ ] Sem dependência da infraestrutura
- [ ] Dependências injetadas pelo construtor
- [ ] Métodos privados com prefixo `_`
- [ ] Exceções de negócio (DomainException)
- [ ] Testes unitários com mocks
- [ ] Cobertura > 95%
