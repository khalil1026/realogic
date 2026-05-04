from __future__ import annotations

from argparse import Namespace
from pathlib import Path

from quant_platform.cli import run_option_spread, run_sample_backtest


PROJECT_ROOT = Path(__file__).resolve().parents[2]


def create_app():
    try:
        from fastapi import FastAPI
    except ImportError as exc:
        raise RuntimeError(
            "FastAPI is optional. Install it with: pip install -e '.[api]'"
        ) from exc

    app = FastAPI(title="Quant Platform MVP", version="0.1.0")

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.get("/backtests/sample")
    def sample_backtest() -> dict[str, object]:
        return run_sample_backtest(
            Namespace(csv=PROJECT_ROOT / "examples/data/AAPL_daily.csv", symbol="AAPL", cash=100_000)
        )

    @app.get("/options/vertical")
    def option_vertical(
        underlying: str = "AAPL",
        expiration: str = "2026-06-19",
        right: str = "C",
        long_strike: float = 190,
        short_strike: float = 200,
        long_premium: float = 6.50,
        short_premium: float = 2.75,
    ) -> dict[str, object]:
        return run_option_spread(
            Namespace(
                underlying=underlying,
                expiration=expiration,
                right=right,
                long_strike=long_strike,
                short_strike=short_strike,
                long_premium=long_premium,
                short_premium=short_premium,
            )
        )

    return app
