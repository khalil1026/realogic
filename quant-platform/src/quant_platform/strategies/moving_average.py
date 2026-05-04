from __future__ import annotations

from collections import deque
from dataclasses import dataclass, field

from quant_platform.broker import OrderSide
from quant_platform.market_data import Bar
from quant_platform.portfolio import Portfolio
from quant_platform.strategies.base import Signal


@dataclass
class MovingAverageCrossStrategy:
    symbol: str
    fast_window: int = 5
    slow_window: int = 12
    allocation: float = 0.90
    closes: deque[float] = field(default_factory=deque)
    previous_fast: float | None = None
    previous_slow: float | None = None

    def __post_init__(self) -> None:
        if self.fast_window <= 0 or self.slow_window <= 0:
            raise ValueError("Moving average windows must be positive.")
        if self.fast_window >= self.slow_window:
            raise ValueError("fast_window must be smaller than slow_window.")
        if not 0 < self.allocation <= 1:
            raise ValueError("allocation must be within (0, 1].")
        self.symbol = self.symbol.strip().upper()

    def on_bar(self, bar: Bar, portfolio: Portfolio, prices: dict[str, float]) -> list[Signal]:
        if bar.symbol != self.symbol:
            return []

        self.closes.append(bar.close)
        if len(self.closes) < self.slow_window:
            return []

        close_values = list(self.closes)
        fast = sum(close_values[-self.fast_window :]) / self.fast_window
        slow = sum(close_values[-self.slow_window :]) / self.slow_window
        current_quantity = portfolio.position_quantity(self.symbol)

        signals: list[Signal] = []
        crossed_up = self.previous_fast is not None and self.previous_fast <= self.previous_slow and fast > slow
        crossed_down = self.previous_fast is not None and self.previous_fast >= self.previous_slow and fast < slow

        if crossed_up and current_quantity <= 0:
            buying_power = max(portfolio.cash, 0) * self.allocation
            quantity = int(buying_power // bar.close)
            if quantity > 0:
                signals.append(
                    Signal(
                        symbol=self.symbol,
                        side=OrderSide.BUY,
                        quantity=quantity,
                        reason=f"fast MA crossed above slow MA ({fast:.2f}>{slow:.2f})",
                    )
                )
        elif crossed_down and current_quantity > 0:
            signals.append(
                Signal(
                    symbol=self.symbol,
                    side=OrderSide.SELL,
                    quantity=current_quantity,
                    reason=f"fast MA crossed below slow MA ({fast:.2f}<{slow:.2f})",
                )
            )

        self.previous_fast = fast
        self.previous_slow = slow
        return signals
