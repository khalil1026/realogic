from datetime import datetime, timedelta
from unittest import TestCase

from quant_platform.backtest import BacktestConfig, run_backtest
from quant_platform.market_data import Bar
from quant_platform.risk import RiskLimits, RiskManager
from quant_platform.strategies import MovingAverageCrossStrategy


class BacktestTests(TestCase):
    def test_backtest_runs_and_places_trades(self) -> None:
        closes = [10, 9, 8, 7, 8, 9, 11, 13, 14, 13, 12, 11, 10]
        bars = [
            Bar(
                symbol="AAPL",
                timestamp=datetime(2025, 1, 1) + timedelta(days=index),
                open=close,
                high=close + 1,
                low=close - 1,
                close=close,
                volume=1_000_000,
            )
            for index, close in enumerate(closes)
        ]
        strategy = MovingAverageCrossStrategy("AAPL", fast_window=2, slow_window=4, allocation=0.5)
        result = run_backtest(
            bars,
            strategy,
            BacktestConfig(
                initial_cash=10_000,
                commission_per_share=0,
                minimum_commission=0,
                slippage_bps=0,
            ),
            RiskManager(RiskLimits(max_order_notional=10_000, max_symbol_weight=1.0)),
        )

        self.assertGreaterEqual(result.metrics.trades, 1)
        self.assertGreater(result.equity_curve[-1].equity, 0)
