from __future__ import annotations

from dataclasses import dataclass
from datetime import date

from quant_platform.instruments import OptionContract, OptionRight


@dataclass(frozen=True)
class OptionLeg:
    contract: OptionContract
    quantity: int
    premium: float

    def __post_init__(self) -> None:
        if self.quantity == 0:
            raise ValueError("Option leg quantity cannot be zero.")
        if self.premium < 0:
            raise ValueError("Premium cannot be negative.")

    @property
    def cash_flow(self) -> float:
        return -self.quantity * self.premium * self.contract.multiplier

    def intrinsic_value(self, underlying_price: float) -> float:
        if self.contract.right == OptionRight.CALL:
            return max(underlying_price - self.contract.strike, 0)
        return max(self.contract.strike - underlying_price, 0)

    def value_at_expiration(self, underlying_price: float) -> float:
        return self.quantity * self.intrinsic_value(underlying_price) * self.contract.multiplier


@dataclass(frozen=True)
class OptionSpread:
    name: str
    legs: tuple[OptionLeg, ...]

    def __post_init__(self) -> None:
        if len(self.legs) < 2:
            raise ValueError("A spread should contain at least two legs.")
        expirations = {leg.contract.expiration for leg in self.legs}
        underlyings = {leg.contract.underlying for leg in self.legs}
        if len(expirations) != 1 or len(underlyings) != 1:
            raise ValueError("This MVP only supports single-underlying, single-expiration spreads.")

    @property
    def opening_cash_flow(self) -> float:
        return sum(leg.cash_flow for leg in self.legs)

    @property
    def debit_paid(self) -> float:
        return max(-self.opening_cash_flow, 0)

    @property
    def credit_received(self) -> float:
        return max(self.opening_cash_flow, 0)

    def value_at_expiration(self, underlying_price: float) -> float:
        return sum(leg.value_at_expiration(underlying_price) for leg in self.legs)

    def pnl_at_expiration(self, underlying_price: float) -> float:
        return self.opening_cash_flow + self.value_at_expiration(underlying_price)

    def scenario_table(self, prices: list[float]) -> list[dict[str, float]]:
        return [
            {
                "underlying_price": price,
                "expiration_value": self.value_at_expiration(price),
                "pnl": self.pnl_at_expiration(price),
            }
            for price in prices
        ]

    def approximate_max_profit_loss(self, prices: list[float]) -> tuple[float, float]:
        pnls = [self.pnl_at_expiration(price) for price in prices]
        return max(pnls), min(pnls)


def build_vertical_spread(
    underlying: str,
    expiration: date,
    right: OptionRight | str,
    long_strike: float,
    short_strike: float,
    long_premium: float,
    short_premium: float,
    quantity: int = 1,
) -> OptionSpread:
    parsed_right = OptionRight.from_value(str(right))
    long_leg = OptionLeg(
        contract=OptionContract(underlying, expiration, parsed_right, long_strike),
        quantity=quantity,
        premium=long_premium,
    )
    short_leg = OptionLeg(
        contract=OptionContract(underlying, expiration, parsed_right, short_strike),
        quantity=-quantity,
        premium=short_premium,
    )
    spread_type = "call" if parsed_right == OptionRight.CALL else "put"
    direction = "debit" if long_premium > short_premium else "credit"
    return OptionSpread(
        name=f"{underlying.upper()} {spread_type} vertical {direction}",
        legs=(long_leg, short_leg),
    )
