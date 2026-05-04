from __future__ import annotations

from dataclasses import dataclass, field


@dataclass
class Position:
    symbol: str
    quantity: int
    avg_price: float
    multiplier: int = 1

    @property
    def market_quantity(self) -> int:
        return self.quantity * self.multiplier


@dataclass
class Portfolio:
    cash: float
    positions: dict[str, Position] = field(default_factory=dict)

    def position_quantity(self, symbol: str) -> int:
        position = self.positions.get(symbol)
        return position.quantity if position else 0

    def apply_trade(self, symbol: str, quantity_delta: int, price: float, multiplier: int = 1) -> None:
        if quantity_delta == 0:
            return
        if price <= 0:
            raise ValueError("Fill price must be positive.")
        if multiplier <= 0:
            raise ValueError("Multiplier must be positive.")

        symbol = symbol.upper()
        old_position = self.positions.get(symbol)
        old_quantity = old_position.quantity if old_position else 0
        old_avg = old_position.avg_price if old_position else 0.0
        new_quantity = old_quantity + quantity_delta

        self.cash -= quantity_delta * price * multiplier

        if new_quantity == 0:
            self.positions.pop(symbol, None)
            return

        if old_quantity == 0 or _same_sign(old_quantity, quantity_delta):
            total_cost = (abs(old_quantity) * old_avg) + (abs(quantity_delta) * price)
            avg_price = total_cost / abs(new_quantity)
        elif _same_sign(old_quantity, new_quantity):
            avg_price = old_avg
        else:
            avg_price = price

        self.positions[symbol] = Position(
            symbol=symbol,
            quantity=new_quantity,
            avg_price=avg_price,
            multiplier=multiplier,
        )

    def market_value(self, prices: dict[str, float]) -> float:
        value = 0.0
        for symbol, position in self.positions.items():
            price = prices.get(symbol)
            if price is None:
                continue
            value += position.quantity * price * position.multiplier
        return value

    def gross_exposure(self, prices: dict[str, float]) -> float:
        exposure = 0.0
        for symbol, position in self.positions.items():
            price = prices.get(symbol)
            if price is None:
                continue
            exposure += abs(position.quantity * price * position.multiplier)
        return exposure

    def equity(self, prices: dict[str, float]) -> float:
        return self.cash + self.market_value(prices)


def _same_sign(left: int, right: int) -> bool:
    return (left > 0 and right > 0) or (left < 0 and right < 0)
