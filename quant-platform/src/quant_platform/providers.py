from __future__ import annotations

from datetime import datetime
from pathlib import Path
from typing import Protocol

from quant_platform.market_data import Bar, load_bars_csv


class BarProvider(Protocol):
    def get_daily_bars(
        self,
        symbol: str,
        start: datetime | None = None,
        end: datetime | None = None,
    ) -> list[Bar]:
        ...


class LocalCsvBarProvider:
    def __init__(self, data_dir: str | Path) -> None:
        self.data_dir = Path(data_dir)

    def get_daily_bars(
        self,
        symbol: str,
        start: datetime | None = None,
        end: datetime | None = None,
    ) -> list[Bar]:
        normalized = symbol.strip().upper()
        path = self.data_dir / f"{normalized}_daily.csv"
        bars = load_bars_csv(path, symbol=normalized)
        return [
            bar
            for bar in bars
            if (start is None or bar.timestamp >= start) and (end is None or bar.timestamp <= end)
        ]
