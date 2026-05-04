from datetime import date
from unittest import TestCase

from quant_platform.instruments import OptionContract, OptionRight


class InstrumentTests(TestCase):
    def test_occ_symbol_round_trip(self) -> None:
        contract = OptionContract("aapl", date(2026, 6, 19), OptionRight.CALL, 190)

        parsed = OptionContract.parse_occ(contract.occ_symbol)

        self.assertEqual(contract.occ_symbol, "AAPL260619C00190000")
        self.assertEqual(parsed, contract)
