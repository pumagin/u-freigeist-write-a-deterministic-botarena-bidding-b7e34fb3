// Deterministic BotArena bidding strategy.
//
// Short note: each moment is judged on its own five numbers, with no
// randomness, clock, or memory between lines, so the same input always
// produces byte-identical output. A bid is only placed when the order
// fits in the capacity left and its ceiling is strictly above the
// delivery cost of 3 points per capacity unit; otherwise we pass.
// When we do bid, we keep a share of the margin between cost and
// ceiling. That share grows when capacity is scarce relative to the
// orders still to come (winning must pay for the units it burns) and
// shrinks late in the duel or when capacity is plentiful (unused
// units are worth nothing at order 30, so we bid keener to win).
// Seat 2 shades its bid down a little because seat 1 wins ties.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

interface Moment {
  order: number;
  size: number;
  ceiling: number;
  capacity: number;
  seat: number;
}

const COST_PER_UNIT = 3;
const TOTAL_ORDERS = 30;

function clamp(value: number, low: number, high: number): number {
  if (value < low) return low;
  if (value > high) return high;
  return value;
}

// Fraction of the available margin (ceiling - cost) that we try to
// keep as profit, before rounding to whole points.
function keptShare(m: Moment, margin: number): number {
  const ordersLeft = TOTAL_ORDERS - m.order + 1;
  // Capacity per remaining order: around 0.8 at the start (24 / 30).
  // Well below that, units are precious; well above, they will expire.
  const unitsPerOrder = m.capacity / ordersLeft;
  let share = 0.42;

  if (unitsPerOrder < 0.45) share += 0.28;
  else if (unitsPerOrder < 0.7) share += 0.16;
  else if (unitsPerOrder > 1.4) share -= 0.18;
  else if (unitsPerOrder > 1.0) share -= 0.09;

  // Big orders tie up more of the fleet, so demand more per win.
  if (m.size >= 4) share += 0.07;
  else if (m.size === 1) share -= 0.04;

  // A fat margin per unit can be shared with the price to win more
  // often; a thin one must be guarded.
  const marginPerUnit = margin / m.size;
  if (marginPerUnit >= 3) share -= 0.1;
  else if (marginPerUnit < 1) share += 0.12;

  // Seat 1 wins equal bids, so seat 2 must undercut to take a tie.
  if (m.seat === 2) share -= 0.08;

  return clamp(share, 0.04, 0.88);
}

// Preserve scarce units for better-paying orders: early in the duel,
// with little capacity left, a one- or two-point margin is not worth
// spending units that a later order might pay several points for.
// Late in the duel this never applies, because saved units expire.
function worthSpending(m: Moment, margin: number): boolean {
  if (m.order > 22) return true;
  if (m.capacity > 8) return true;
  if (margin >= 3) return true;
  // Spending the very last units needs a real margin, not a token one.
  if (m.capacity - m.size === 0 && m.order <= 18) return margin >= 3;
  return margin >= 2;
}

function decide(m: Moment): string {
  const cost = COST_PER_UNIT * m.size;
  if (m.size > m.capacity) return "pass";
  if (m.ceiling <= cost) return "pass";

  const margin = m.ceiling - cost;
  if (!worthSpending(m, margin)) return "pass";
  const share = keptShare(m, margin);
  // Keep at least 1 point above cost and never exceed the ceiling.
  const kept = clamp(Math.round(margin * share), 1, margin);
  return String(cost + kept);
}

function parseMoment(line: string): Moment {
  const parts = line.trim().split(/\s+/).map(Number);
  return {
    order: parts[0],
    size: parts[1],
    ceiling: parts[2],
    capacity: parts[3],
    seat: parts[4],
  };
}

function main(): void {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const inputName = readdirSync(inputDir)
    .filter((name) => name.endsWith(".in"))
    .sort()[0];
  const raw = readFileSync(join(inputDir, inputName), "utf8");
  const lines = raw.split("\n").filter((line) => line.trim() !== "");
  const count = Number(lines[0].trim());
  const answers: string[] = [];
  for (let i = 0; i < count; i++) {
    answers.push(decide(parseMoment(lines[i + 1])));
  }
  mkdirSync(outputDir, { recursive: true });
  const outputName = inputName.replace(/\.in$/, ".out");
  writeFileSync(join(outputDir, outputName), answers.join("\n") + "\n");
}

main();
