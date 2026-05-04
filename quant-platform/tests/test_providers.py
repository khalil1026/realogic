from datetime import datetime
from pathlib import Path
from unittest import TestCase

from quant_platform.providers import LocalCsvBarProvider


class ProviderTests(TestCase):
    def test_local_csv_provider_loads_and_filters_bars(self) -> None:
        data_dir = Path(__file__).resolve().parents[1] / "examples/data"
        provider = LocalCsvBarProvider(data_dir)

        bars = provider.get_daily_bars("AAPL", start=datetime(2025, 2, 1))

        self.assertGreater(len(bars), 0)
        self.assertEqual(bars[0].symbol, "AAPL")
        self.assertGreaterEqual(bars[0].timestamp, datetime(2025, 2, 1))
