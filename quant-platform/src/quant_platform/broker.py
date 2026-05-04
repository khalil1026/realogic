from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from enum import Enum
from itertools import count

from quant_platform.portfolio import Portfolio
from quant_platform.risk import RiskDecision, RiskManager


class _StringEnum(str, Enum):
    def __str__(self) -> str:
        return self.value


class OrderSide(_StringEnum):
    BUY = "buy"
    SELL = "sell"


class OrderType(_StringEnum):
    MARKET = "market"
    LIMIT = "limit"


class OrderStatus(_StringEnum):
    ACCEPTED = "accepted"
    REJECTED = "rejected"
    FILLED = "filled"


@dataclass(frozen=True)
class Order:
    symbol: str
    side: OrderSide
    quantity: int
    order_type: OrderType = OrderType.MARKET
    limit_price: float | None = None
    multiplier: int = 1
    reason: str = ""

    def __post_init__(self) -> None:
        if self.quantity <= 0:
            raise ValueError("Order quantity must be positive.")
        if self.multiplier <= 0:
            raise ValueError("Order multiplier must be positive.")
        if self.order_type == OrderType.LIMIT and self.limit_price is None:
            raise ValueError("Limit order requires limit_price.")

    @property
    def signed_quantity(self) -> int:
        return self.quantity if self.side == OrderSide.BUY else -self.quantity


@dataclass(frozen=True)
class Fill:
    order_id: str
    symbol: str
    side: OrderSide
    quantity: int
    price: float
    multiplier: int
    timestamp: datetime
    commission: float = 0.0


@dataclass(frozen=True)
class OrderResult:
    status: OrderStatus
    order_id: str
    decision: RiskDecision
    fill: Fill | None = None


class PaperBroker:
    def __init__(self, risk_manager: RiskManager | None = None) -> None:
        self._ids = count(1)
        self.risk_manager = risk_manager or RiskManager()

    def submit_order(
        self,
        order: Order,
        portfolio: Portfolio,
        prices: dict[str, float],
        timestamp: datetime,
        commission: float = 0.0,
    ) -> OrderResult:
        order_id = f"PAPER-{next(self._ids):08d}"
        market_price = prices.get(order.symbol.upper())
        if market_price is None:
            decision = RiskDecision(False, f"No market price for {order.symbol}.")
            return OrderResult(OrderStatus.REJECTED, order_id, decision)

        fill_price = self._resolve_fill_price(order, market_price)
        if fill_price is None:
            decision = RiskDecision(False, "Limit order is not marketable at the current price.")
            return OrderResult(OrderStatus.REJECTED, order_id, decision)

        decision = self.risk_manager.approve_order(order, portfolio, prices, fill_price)
        if not decision.approved:
            return OrderResult(OrderStatus.REJECTED, order_id, decision)

        portfolio.apply_trade(
            symbol=order.symbol,
            quantity_delta=order.signed_quantity,
            price=fill_price,
            multiplier=order.multiplier,
        )
        portfolio.cash -= commission

        fill = Fill(
            order_id=order_id,
            symbol=order.symbol.upper(),
            side=order.side,
            quantity=order.quantity,
            price=fill_price,
            multiplier=order.multiplier,
            timestamp=timestamp,
            commission=commission,
        )
        return OrderResult(OrderStatus.FILLED, order_id, decision, fill)

    @staticmethod
    def _resolve_fill_price(order: Order, market_price: float) -> float | None:
        if order.order_type == OrderType.MARKET:
            return market_price
        if order.side == OrderSide.BUY and market_price <= (order.limit_price or 0):
            return market_price
        if order.side == OrderSide.SELL and market_price >= (order.limit_price or 0):
            return market_price
        return None
