from __future__ import annotations

import csv
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path
from typing import Iterable


@dataclass(frozen=True)
class Bar:
    symbol: str
    timestamp: datetime
    open: float
    high: float
    low: float
    close: float
    volume: int

    @classmethod
    def from_row(cls, row: dict[str, str], symbol: str | None = None) -> "Bar":
        row_symbol = symbol or row.get("symbol")
        if not row_symbol:
            raise ValueError("CSV row must include a symbol or receive one from the loader.")

        raw_timestamp = row.get("timestamp") or row.get("date")
        if not raw_timestamp:
            raise ValueError("CSV row must include timestamp or date.")

        return cls(
            symbol=row_symbol.strip().upper(),
            timestamp=parse_timestamp(raw_timestamp),
            open=float(row["open"]),
            high=float(row["high"]),
            low=float(row["low"]),
            close=float(row["close"]),
            volume=int(float(row.get("volume", "0"))),
        )


def parse_timestamp(value: str) -> datetime:
    value = value.strip()
    if len(value) == 10:
        return datetime.fromisoformat(f"{value}T00:00:00")
    return datetime.fromisoformat(value.replace("Z", "+00:00"))


def load_bars_csv(path: str | Path, symbol: str | None = None) -> list[Bar]:
    csv_path = Path(path)
    with csv_path.open(newline="", encoding="utf-8") as handle:
        reader = csv.DictReader(handle)
        bars = [Bar.from_row(row, symbol=symbol) for row in reader]
    return sorted(bars, key=lambda bar: bar.timestamp)


def latest_prices_from_bars(bars: Iterable[Bar]) -> dict[str, float]:
    prices: dict[str, float] = {}
    for bar in bars:
        prices[bar.symbol] = bar.close
    return prices
