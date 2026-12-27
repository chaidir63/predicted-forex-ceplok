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
