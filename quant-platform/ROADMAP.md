# Quant Platform Roadmap

## Phase 1: local research loop

- [x] Equity OHLCV CSV loader
- [x] Moving-average equity strategy
- [x] Backtest loop with commission and slippage
- [x] Portfolio, paper broker, and risk checks
- [x] OCC option symbol model
- [x] Vertical spread expiration payoff

## Phase 2: real US market data

- [ ] Add provider adapter interface for live vendor clients
- [ ] Add daily and intraday equity bars
- [ ] Add option chain snapshots
- [ ] Store normalized data as Parquet first, then add PostgreSQL/ClickHouse
- [ ] Track split/dividend adjustment metadata

## Phase 3: options research

- [ ] Add option quote model with bid, ask, mark, volume, open interest
- [ ] Add Greeks and implied volatility fields
- [ ] Add expiration and delta filters
- [ ] Add spread scanners: verticals, calendars, covered calls, cash-secured puts
- [ ] Add assignment and early exercise risk flags

## Phase 4: paper trading service

- [ ] Add strategy scheduler
- [ ] Add order state persistence
- [ ] Add daily loss limit and kill switch
- [ ] Add alert sinks: email, Telegram, Slack, or Discord
- [ ] Add reconciliation between expected and broker-reported positions

## Phase 5: live broker adapter

- [ ] Choose broker API: IBKR, Alpaca, Tradier, or Tastytrade
- [ ] Implement account, positions, orders, fills
- [ ] Add dry-run mode for every live order request
- [ ] Add production logging and audit trail
- [ ] Require manual enable flag before real-money trading
