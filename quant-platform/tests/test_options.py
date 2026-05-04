from datetime import date
from unittest import TestCase

from quant_platform.options import build_vertical_spread


class OptionSpreadTests(TestCase):
    def test_call_debit_spread_payoff(self) -> None:
        spread = build_vertical_spread(
            underlying="AAPL",
            expiration=date(2026, 6, 19),
            right="C",
            long_strike=190,
            short_strike=200,
            long_premium=6.50,
            short_premium=2.75,
        )

        self.assertEqual(spread.opening_cash_flow, -375)
        self.assertEqual(spread.pnl_at_expiration(185), -375)
        self.assertEqual(spread.pnl_at_expiration(195), 125)
        self.assertEqual(spread.pnl_at_expiration(210), 625)
