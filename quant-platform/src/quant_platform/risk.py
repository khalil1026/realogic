from __future__ import annotations

from dataclasses import dataclass

from quant_platform.portfolio import Portfolio


@dataclass(frozen=True)
class RiskLimits:
    max_order_notional: float = 25_000
    max_gross_exposure: float = 100_000
    max_symbol_weight: float = 0.35
    max_contracts_per_option: int = 10
    allow_short_equity: bool = False


@dataclass(frozen=True)
class RiskDecision:
    approved: bool
    reason: str = "approved"


class RiskManager:
    def __init__(self, limits: RiskLimits | None = None) -> None:
        self.limits = limits or RiskLimits()

    def approve_order(
        self,
        order,
        portfolio: Portfolio,
        prices: dict[str, float],
        fill_price: float,
    ) -> RiskDecision:
        symbol = order.symbol.upper()
        signed_quantity = order.signed_quantity
        notional = abs(signed_quantity * fill_price * order.multiplier)

        if notional > self.limits.max_order_notional:
            return RiskDecision(
                False,
                f"Order notional {notional:.2f} exceeds limit {self.limits.max_order_notional:.2f}.",
            )

        current_quantity = portfolio.position_quantity(symbol)
        projected_quantity = current_quantity + signed_quantity

        is_option_like = order.multiplier == 100
        if is_option_like and abs(projected_quantity) > self.limits.max_contracts_per_option:
            return RiskDecision(False, "Option contract quantity exceeds risk limit.")

        if not self.limits.allow_short_equity and not is_option_like and projected_quantity < 0:
            return RiskDecision(False, "Short equity positions are disabled.")

        projected_prices = dict(prices)
        projected_prices[symbol] = fill_price
        projected_gross = _projected_gross_exposure(
            portfolio=portfolio,
            symbol=symbol,
            projected_quantity=projected_quantity,
            projected_price=fill_price,
            multiplier=order.multiplier,
            prices=projected_prices,
        )
        projected_equity = portfolio.equity(projected_prices)

        if projected_gross > self.limits.max_gross_exposure:
            return RiskDecision(False, "Projected gross exposure exceeds risk limit.")

        if projected_equity > 0:
            projected_symbol_exposure = abs(projected_quantity * fill_price * order.multiplier)
            symbol_weight = projected_symbol_exposure / projected_equity
            if symbol_weight > self.limits.max_symbol_weight:
                return RiskDecision(False, "Projected symbol weight exceeds risk limit.")

        return RiskDecision(True)


def _projected_gross_exposure(
    portfolio: Portfolio,
    symbol: str,
    projected_quantity: int,
    projected_price: float,
    multiplier: int,
    prices: dict[str, float],
) -> float:
    gross = 0.0
    for existing_symbol, position in portfolio.positions.items():
        if existing_symbol == symbol:
            continue
        price = prices.get(existing_symbol)
        if price is None:
            continue
        gross += abs(position.quantity * price * position.multiplier)
    gross += abs(projected_quantity * projected_price * multiplier)
    return gross
