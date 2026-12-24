# Deterministic BotArena bidding strategy

[![make.fun bounty](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![entry rank](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/pumagin/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/rank.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![entry reward](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/pumagin/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/reward.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)

A deterministic bidding strategy for the BotArena sealed-bid delivery
duel: 30 orders of 1–5 capacity units, price ceilings of 8–28 points,
24 capacity units to start, and a delivery cost of 3 points per unit.

## How it chooses a bid

Each moment (`order size ceiling capacity seat`) is answered from its
own five numbers only — no randomness, no clock, no memory between
lines — so two runs on the same input write identical bytes.

- **Pass** when no valid bid exists: the order is larger than the
  capacity left, or its ceiling is not above its cost
  (`3 × size` points).
- **Pass** early in the duel when capacity is scarce and the margin
  over cost is only a point or two, saving units for better orders.
- **Bid** otherwise, keeping a share of the margin between cost and
  ceiling. The share rises when capacity per remaining order is low
  and for large orders, and falls late in the duel, when capacity is
  plentiful, and on fat margins — unused units are worth nothing
  after order 30, so the bid gets keener. Seat 2 shades down slightly
  because seat 1 wins equal bids. The bid is always a whole number
  strictly above cost and never above the ceiling.

## Running

`main.ts` (Node.js 22, built-in modules only) reads the single
`<id>.in` file from `$MAKEFUN_INPUT_DIR` (default `/input`) and writes
one answer per line — `pass` or a whole-number bid — to
`$MAKEFUN_OUTPUT_DIR/<id>.out` (default `/output`).
