from __future__ import annotations

from dataclasses import dataclass
from math import sqrt


@dataclass(frozen=True)
class PerformanceMetrics:
    start_equity: float
    end_equity: float
    total_return: float
    max_drawdown: float
    sharpe: float
    trades: int


def calculate_metrics(equity_curve: list[float], trades: int) -> PerformanceMetrics:
    if not equity_curve:
        return PerformanceMetrics(0.0, 0.0, 0.0, 0.0, 0.0, trades)

    start = equity_curve[0]
    end = equity_curve[-1]
    total_return = (end / start - 1) if start else 0.0
    return PerformanceMetrics(
        start_equity=start,
        end_equity=end,
        total_return=total_return,
        max_drawdown=max_drawdown(equity_curve),
        sharpe=sharpe_ratio(equity_curve),
        trades=trades,
    )


def max_drawdown(equity_curve: list[float]) -> float:
    peak = float("-inf")
    worst = 0.0
    for equity in equity_curve:
        peak = max(peak, equity)
        if peak <= 0:
            continue
        drawdown = equity / peak - 1
        worst = min(worst, drawdown)
    return worst


def sharpe_ratio(equity_curve: list[float], periods_per_year: int = 252) -> float:
    returns = []
    for previous, current in zip(equity_curve, equity_curve[1:]):
        if previous:
            returns.append(current / previous - 1)

    if len(returns) < 2:
        return 0.0

    mean_return = sum(returns) / len(returns)
    variance = sum((item - mean_return) ** 2 for item in returns) / (len(returns) - 1)
    volatility = sqrt(variance)
    if volatility == 0:
        return 0.0
    return mean_return / volatility * sqrt(periods_per_year)
