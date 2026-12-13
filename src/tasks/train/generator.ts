import { randomInt, shuffle, type Rng } from '../../core/rng';

export type TrainDirection = 'add' | 'sub' | 'mixed';
export type TrainLevel = 'easy' | 'medium' | 'hard';

export interface Range {
  min: number;
  max: number;
}

export interface TrainSettings {
  direction: TrainDirection;
  /** Difference between neighbouring wagons. */
  step: Range;
  /** Every number in the train stays in this range (when the settings allow it). */
  values: Range;
  wagons: number;
  level: TrainLevel;
}

export interface TrainTask {
  /** Numbers in the wagons, left to right. */
  values: number[];
  /** Which wagons are empty for the pupil to fill in. */
  hidden: boolean[];
}

const ordered = (r: Range): Range => (r.min <= r.max ? r : { min: r.max, max: r.min });

/** How many wagons are empty: always leaves two neighbours visible so the step can be read. */
export function hiddenCount(wagons: number, level: TrainLevel): number {
  const most = Math.max(0, wagons - 2);
  const wanted = level === 'easy' ? 2 : level === 'hard' ? most : Math.floor(wagons / 2);
  return Math.min(wanted, most);
}

/**
 * Steps whose whole train fits in the value range. When none fits, the largest step that
 * does (at least 1) — the sheet always generates, even if the numbers then exceed the range.
 */
export function feasibleSteps(step: Range, values: Range, wagons: number): number[] {
  const s = ordered(step);
  const span = values.max - values.min;
  const out: number[] = [];
  for (let k = Math.max(1, s.min); k <= s.max; k++) if (k * (wagons - 1) <= span) out.push(k);
  return out.length ? out : [Math.max(1, Math.floor(span / (wagons - 1)))];
}

function makeTask(rng: Rng, up: boolean, steps: number[], values: Range, wagons: number, blanks: number): TrainTask {
  const step = steps[randomInt(rng, 0, steps.length - 1)];
  const length = step * (wagons - 1);
  const lowest = randomInt(rng, values.min, Math.max(values.min, values.max - length));
  const first = up ? lowest : lowest + length;
  const seq = Array.from({ length: wagons }, (_, i) => first + (up ? i : -i) * step);

  // Two neighbouring wagons stay visible; the empty ones are drawn from the rest.
  const anchor = randomInt(rng, 0, wagons - 2);
  const others = Array.from({ length: wagons }, (_, i) => i).filter((i) => i !== anchor && i !== anchor + 1);
  const empty = new Set(shuffle(rng, others).slice(0, blanks));
  return { values: seq, hidden: seq.map((_, i) => empty.has(i)) };
}

const key = (t: TrainTask) => t.values.map((v, i) => (t.hidden[i] ? '_' : v)).join(',');

export function generateTrainTasks(rng: Rng, count: number, s: TrainSettings): TrainTask[] {
  const values = ordered(s.values);
  const steps = feasibleSteps(s.step, values, s.wagons);
  const blanks = hiddenCount(s.wagons, s.level);

  // Mixed: half up, half down, in random order.
  const dirs =
    s.direction === 'mixed'
      ? shuffle(
          rng,
          Array.from({ length: count }, (_, i) => i % 2 === 0),
        )
      : Array.from({ length: count }, () => s.direction === 'add');

  const out: TrainTask[] = [];
  const seen = new Set<string>();
  for (const up of dirs) {
    let task = makeTask(rng, up, steps, values, s.wagons, blanks);
    for (let tries = 0; tries < 30 && seen.has(key(task)); tries++) task = makeTask(rng, up, steps, values, s.wagons, blanks);
    seen.add(key(task));
    out.push(task);
  }
  return out;
}
