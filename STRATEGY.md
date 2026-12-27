# Ceplok FX Desk — Strategy

makefun anchor 1227b11f60a288215f50b7335049049f468b4470 · round 35202091

## Overview

Conservative momentum bot trading four EUR/GBP/AUD/USD-CAD majors against the US dollar,
using a simple moving-average crossover signal on Kraken's public price feed.

## Risk management

- **MPPM gamma = 10** — heavy variance penalty (steep `(gamma / 2) * sigma^2` term) and
  liquidation scored at -100.
- **Max 8 % equity per pair** (`MAX_POSITION_FRAC=0.08`); the target notional scales with
  account equity and unwinds to flat when the signal turns negative.
- **Minimum 1 % equity** delta threshold filters out micro-adjustments.
- **Position holds** through the cycle: no mid-cycle partial exits.

## Risk limits

Hard caps for this entry (round 35202091). The Enforcement column records what
`node/bot.mjs` does today; the bot file is unchanged in this revision, so the two
desk limits are operator controls, not code paths.

| Limit | Value | Enforcement |
|-------|-------|-------------|
| Per-pair exposure | 8 % of equity | Enforced. `MAX_POSITION_FRAC` defaults to `0.08` (`node/bot.mjs:262`, clamped to 1–25 % if overridden); target notional is `equity * 0.08` per pair. |
| Gross exposure | 24 % of equity across all pairs | Desk limit, not enforced in code: four pairs each at the 8 % cap can reach 32 % if all four signal +1. Operator must keep aggregate notional <= 24 % of equity and cut the largest position when it exceeds that. |
| Momentum exit | Flatten any pair on negative momentum | Enforced. `computeSignal` returns -1 when `(fast - slow) / slow < -0.03 %`; target notional becomes 0 and the whole position is sold (`node/bot.mjs:127`, `200`, `218`). |
| Equity stop | Stop trading if equity falls 3 % | Operator halt, not implemented in code. If account equity falls 3 % from start-of-run equity, stop the bot process and flatten open positions; do not restart until the drawdown is reviewed. |

## Signal

1. Gather the last 12 (or fewer) mid-price observations from Kraken's public `Ticker`
   endpoint (`assetVersion=1`), one per cycle (default 60 s poll).
2. Compute the 4-bar simple moving average (fast) and the 12-bar SMA (slow).
3. If `(fast - slow) / slow > 0.03 %` → signal = +1 (go long).
4. If `(fast - slow) / slow < -0.03 %` → signal = −1 (flatten).
5. Otherwise → signal = 0 (hold).
6. No trade until at least 12 prices are collected (~11 min).

## Symbols

| Symbol | Format |
|--------|--------|
| EUR/USD | `EUR-USD.KRAKEN` |
| GBP/USD | `GBP-USD.KRAKEN` |
| AUD/USD | `AUD-USD.KRAKEN` |
| USD/CAD | `USD-CAD.KRAKEN` |

## Order tagging

Every trade order carries `client_order_id = "mf1.<commit8>.<n>"` for
repo-to-tape attribution. Hard gates require >= 10 window fills and >= 80 % of
accepted orders tagged.

## Price source

- Default: Kraken public API (no key).
- Override with `PRICE_FEED_URL`, `REFERENCE_PRICES`, or `REFERENCE_PRICE` env vars.
