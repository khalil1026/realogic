from __future__ import annotations

import argparse
import json
from datetime import date
from pathlib import Path

from quant_platform.backtest import BacktestConfig, run_backtest
from quant_platform.instruments import OptionRight
from quant_platform.options import build_vertical_spread
from quant_platform.providers import LocalCsvBarProvider
from quant_platform.risk import RiskLimits, RiskManager
from quant_platform.strategies import MovingAverageCrossStrategy


PROJECT_ROOT = Path(__file__).resolve().parents[2]


def main() -> None:
    parser = argparse.ArgumentParser(prog="quant-platform")
    subparsers = parser.add_subparsers(dest="command", required=True)

    backtest_parser = subparsers.add_parser("sample-backtest", help="Run sample AAPL MA cross backtest.")
    backtest_parser.add_argument("--csv", type=Path, default=PROJECT_ROOT / "examples/data/AAPL_daily.csv")
    backtest_parser.add_argument("--symbol", default="AAPL")
    backtest_parser.add_argument("--cash", type=float, default=100_000)

    spread_parser = subparsers.add_parser("option-spread", help="Price a sample vertical option spread.")
    spread_parser.add_argument("--underlying", default="AAPL")
    spread_parser.add_argument("--expiration", default="2026-06-19")
    spread_parser.add_argument("--right", choices=["C", "P", "CALL", "PUT"], default="C")
    spread_parser.add_argument("--long-strike", type=float, default=190)
    spread_parser.add_argument("--short-strike", type=float, default=200)
    spread_parser.add_argument("--long-premium", type=float, default=6.50)
    spread_parser.add_argument("--short-premium", type=float, default=2.75)

    args = parser.parse_args()
    if args.command == "sample-backtest":
        print(json.dumps(run_sample_backtest(args), indent=2))
    elif args.command == "option-spread":
        print(json.dumps(run_option_spread(args), indent=2))


def run_sample_backtest(args: argparse.Namespace) -> dict[str, object]:
    csv_path = Path(args.csv)
    bars = LocalCsvBarProvider(csv_path.parent).get_daily_bars(args.symbol)
    strategy = MovingAverageCrossStrategy(symbol=args.symbol, fast_window=5, slow_window=12)
    risk = RiskManager(
        RiskLimits(
            max_order_notional=95_000,
            max_gross_exposure=100_000,
            max_symbol_weight=1.0,
        )
    )
    result = run_backtest(
        bars=bars,
        strategy=strategy,
        config=BacktestConfig(initial_cash=args.cash),
        risk_manager=risk,
    )
    metrics = result.metrics
    return {
        "metrics": {
            "start_equity": round(metrics.start_equity, 2),
            "end_equity": round(metrics.end_equity, 2),
            "total_return_pct": round(metrics.total_return * 100, 2),
            "max_drawdown_pct": round(metrics.max_drawdown * 100, 2),
            "sharpe": round(metrics.sharpe, 2),
            "trades": metrics.trades,
        },
        "final_cash": round(result.final_portfolio.cash, 2),
        "final_positions": {
            symbol: {
                "quantity": position.quantity,
                "avg_price": round(position.avg_price, 4),
                "multiplier": position.multiplier,
            }
            for symbol, position in result.final_portfolio.positions.items()
        },
        "trades": [
            {
                "timestamp": trade.timestamp.date().isoformat(),
                "symbol": trade.symbol,
                "side": trade.side.value,
                "quantity": trade.quantity,
                "price": round(trade.price, 4),
                "commission": round(trade.commission, 2),
                "reason": trade.reason,
            }
            for trade in result.trades
        ],
    }


def run_option_spread(args: argparse.Namespace) -> dict[str, object]:
    expiration = date.fromisoformat(args.expiration)
    spread = build_vertical_spread(
        underlying=args.underlying,
        expiration=expiration,
        right=OptionRight.from_value(args.right),
        long_strike=args.long_strike,
        short_strike=args.short_strike,
        long_premium=args.long_premium,
        short_premium=args.short_premium,
    )
    low = min(args.long_strike, args.short_strike) - 15
    high = max(args.long_strike, args.short_strike) + 15
    prices = [round(low + step * ((high - low) / 6), 2) for step in range(7)]
    max_profit, max_loss = spread.approximate_max_profit_loss(prices)
    return {
        "name": spread.name,
        "opening_cash_flow": round(spread.opening_cash_flow, 2),
        "debit_paid": round(spread.debit_paid, 2),
        "credit_received": round(spread.credit_received, 2),
        "approx_max_profit": round(max_profit, 2),
        "approx_max_loss": round(max_loss, 2),
        "legs": [
            {
                "occ_symbol": leg.contract.occ_symbol,
                "display": leg.contract.display_name(),
                "quantity": leg.quantity,
                "premium": leg.premium,
            }
            for leg in spread.legs
        ],
        "scenarios": [
            {
                "underlying_price": row["underlying_price"],
                "expiration_value": round(row["expiration_value"], 2),
                "pnl": round(row["pnl"], 2),
            }
            for row in spread.scenario_table(prices)
        ],
    }


if __name__ == "__main__":
    main()
