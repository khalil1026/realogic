# Quant Platform MVP

一个面向美股正股和期权的量化交易软件起点。当前版本专注于：

- 美股正股 K 线回测
- 期权合约建模和 OCC 代码解析
- 简单期权价差组合估值
- 模拟盘账户和订单成交
- 基础风控规则
- CLI 样例和可选 FastAPI 入口

> 这不是投资建议，也不是可直接实盘的系统。第一阶段目标是把研究、回测、风控、模拟执行的闭环做正确。

## 快速运行

在仓库根目录执行：

```bash
cd quant-platform
PYTHONPATH=src python -m quant_platform.cli sample-backtest
PYTHONPATH=src python -m quant_platform.cli option-spread
python -m pytest
```

如果你想启动 API：

```bash
python -m venv .venv
source .venv/bin/activate
pip install -e ".[api,dev]"
uvicorn quant_platform.api:create_app --factory --reload
```

## 当前架构

```text
src/quant_platform/
  instruments.py        # Equity / OptionContract / OCC symbol
  market_data.py        # CSV K-line loader
  providers.py          # Data provider interface, local CSV implementation
  portfolio.py          # Cash, positions, market value
  broker.py             # PaperBroker, market/limit orders
  risk.py               # Exposure, order notional, shorting controls
  backtest.py           # Equity backtest loop
  metrics.py            # Return, drawdown, Sharpe
  options.py            # Option legs and spread payoff
  strategies/
    moving_average.py   # First stock strategy
  cli.py                # Local command runner
  api.py                # Optional FastAPI app
```

## 下一阶段

1. 接入真实历史数据源：Polygon、Alpaca、Tradier、Tiingo、NASDAQ Data Link 等。
2. 为期权加入完整 option chain 快照、Greeks、IV、到期日筛选。
3. 加数据库：PostgreSQL 存策略配置和订单，Parquet/ClickHouse 存行情。
4. 加实盘适配器：IBKR / Alpaca / Tastytrade / Tradier。
5. 加监控：订单失败、风控触发、PnL、持仓漂移告警。
