from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime
from enum import Enum


class _StringEnum(str, Enum):
    def __str__(self) -> str:
        return self.value


class AssetClass(_StringEnum):
    EQUITY = "equity"
    OPTION = "option"


class OptionRight(_StringEnum):
    CALL = "C"
    PUT = "P"

    @classmethod
    def from_value(cls, value: str) -> "OptionRight":
        normalized = value.strip().upper()
        if normalized in {"C", "CALL"}:
            return cls.CALL
        if normalized in {"P", "PUT"}:
            return cls.PUT
        raise ValueError(f"Unknown option right: {value!r}")


@dataclass(frozen=True)
class Equity:
    symbol: str

    def __post_init__(self) -> None:
        if not self.symbol.strip():
            raise ValueError("Equity symbol cannot be empty.")
        object.__setattr__(self, "symbol", self.symbol.strip().upper())

    @property
    def asset_class(self) -> AssetClass:
        return AssetClass.EQUITY


@dataclass(frozen=True)
class OptionContract:
    underlying: str
    expiration: date
    right: OptionRight
    strike: float
    multiplier: int = 100

    def __post_init__(self) -> None:
        if not self.underlying.strip():
            raise ValueError("Option underlying cannot be empty.")
        if self.strike <= 0:
            raise ValueError("Option strike must be positive.")
        if self.multiplier <= 0:
            raise ValueError("Option multiplier must be positive.")

        object.__setattr__(self, "underlying", self.underlying.strip().upper())
        object.__setattr__(self, "right", OptionRight.from_value(str(self.right)))

    @property
    def asset_class(self) -> AssetClass:
        return AssetClass.OPTION

    @property
    def occ_symbol(self) -> str:
        strike_code = int(round(self.strike * 1000))
        return (
            f"{self.underlying}"
            f"{self.expiration:%y%m%d}"
            f"{self.right.value}"
            f"{strike_code:08d}"
        )

    @classmethod
    def parse_occ(cls, symbol: str, multiplier: int = 100) -> "OptionContract":
        compact = symbol.replace(" ", "").strip().upper()
        if len(compact) < 16:
            raise ValueError(f"OCC option symbol is too short: {symbol!r}")

        underlying = compact[:-15]
        expiry_code = compact[-15:-9]
        right = OptionRight.from_value(compact[-9])
        strike = int(compact[-8:]) / 1000

        try:
            expiration = datetime.strptime(expiry_code, "%y%m%d").date()
        except ValueError as exc:
            raise ValueError(f"Invalid OCC expiration in symbol: {symbol!r}") from exc

        return cls(
            underlying=underlying,
            expiration=expiration,
            right=right,
            strike=strike,
            multiplier=multiplier,
        )

    def display_name(self) -> str:
        return f"{self.underlying} {self.expiration:%Y-%m-%d} {self.strike:g}{self.right.value}"
