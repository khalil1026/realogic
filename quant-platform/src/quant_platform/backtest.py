from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime

from quant_platform.broker import Order, OrderSide, PaperBroker
from quant_platform.market_data import Bar
from quant_platform.metrics import PerformanceMetrics, calculate_metrics
from quant_platform.portfolio import Portfolio
from quant_platform.risk import RiskManager
from quant_platform.strategies.base import Strategy


@dataclass(frozen=True)
class BacktestConfig:
    initial_cash: float = 100_000
    commission_per_share: float = 0.005
    minimum_commission: float = 1.00
    slippage_bps: float = 2.0


@dataclass(frozen=True)
class TradeRecord:
    timestamp: datetime
    symbol: str
    side: OrderSide
    quantity: int
    price: float
    commission: float
    reason: str


@dataclass(frozen=True)
class EquityPoint:
    timestamp: datetime
    equity: float
    cash: float
    market_value: float


@dataclass(frozen=True)
class BacktestResult:
    metrics: PerformanceMetrics
    trades: list[TradeRecord]
    equity_curve: list[EquityPoint]
    final_portfolio: Portfolio


def run_backtest(
    bars: list[Bar],
    strategy: Strategy,
    config: BacktestConfig | None = None,
    risk_manager: RiskManager | None = None,
) -> BacktestResult:
    if not bars:
        raise ValueError("Backtest requires at least one bar.")

    config = config or BacktestConfig()
    portfolio = Portfolio(cash=config.initial_cash)
    broker = PaperBroker(risk_manager=risk_manager)
    trades: list[TradeRecord] = []
    equity_curve: list[EquityPoint] = []

    for bar in sorted(bars, key=lambda item: item.timestamp):
        prices = {bar.symbol: bar.close}
        signals = strategy.on_bar(bar, portfolio, prices)

        for signal in signals:
            slipped_price = apply_slippage(
                price=bar.close,
                side=signal.side,
                slippage_bps=config.slippage_bps,
            )
            commission = calculate_commission(
                quantity=signal.quantity,
                multiplier=signal.multiplier,
                per_unit=config.commission_per_share,
                minimum=config.minimum_commission,
            )
            order = Order(
                symbol=signal.symbol,
                side=signal.side,
                quantity=signal.quantity,
                order_type=signal.order_type,
                limit_price=signal.limit_price,
                multiplier=signal.multiplier,
                reason=signal.reason,
            )
            result = broker.submit_order(
                order=order,
                portfolio=portfolio,
                prices={bar.symbol: slipped_price},
                timestamp=bar.timestamp,
                commission=commission,
            )
            if result.fill:
                trades.append(
                    TradeRecord(
                        timestamp=bar.timestamp,
                        symbol=result.fill.symbol,
                        side=result.fill.side,
                        quantity=result.fill.quantity,
                        price=result.fill.price,
                        commission=result.fill.commission,
                        reason=signal.reason,
                    )
                )

        market_value = portfolio.market_value(prices)
        equity_curve.append(
            EquityPoint(
                timestamp=bar.timestamp,
                equity=portfolio.cash + market_value,
                cash=portfolio.cash,
                market_value=market_value,
            )
        )

    metrics = calculate_metrics([point.equity for point in equity_curve], trades=len(trades))
    return BacktestResult(
        metrics=metrics,
        trades=trades,
        equity_curve=equity_curve,
        final_portfolio=portfolio,
    )


def apply_slippage(price: float, side: OrderSide, slippage_bps: float) -> float:
    adjustment = slippage_bps / 10_000
    if side == OrderSide.BUY:
        return price * (1 + adjustment)
    return price * (1 - adjustment)


def calculate_commission(quantity: int, multiplier: int, per_unit: float, minimum: float) -> float:
    if quantity <= 0:
        return 0.0
    return max(minimum, quantity * multiplier * per_unit)
