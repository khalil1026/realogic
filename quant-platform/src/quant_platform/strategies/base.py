from __future__ import annotations

from dataclasses import dataclass
from typing import Protocol

from quant_platform.broker import OrderSide, OrderType
from quant_platform.market_data import Bar
from quant_platform.portfolio import Portfolio


@dataclass(frozen=True)
class Signal:
    symbol: str
    side: OrderSide
    quantity: int
    order_type: OrderType = OrderType.MARKET
    limit_price: float | None = None
    multiplier: int = 1
    reason: str = ""


class Strategy(Protocol):
    def on_bar(self, bar: Bar, portfolio: Portfolio, prices: dict[str, float]) -> list[Signal]:
        ...
