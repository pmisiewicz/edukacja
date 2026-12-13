import { describe, expect, it } from 'vitest';
import { createRng } from '../../core/rng';
import { feasibleSteps, generateTrainTasks, hiddenCount, type TrainSettings } from './generator';

const base: TrainSettings = {
  direction: 'mixed',
  step: { min: 1, max: 5 },
  values: { min: 0, max: 20 },
  wagons: 6,
  level: 'medium',
};

const stepOf = (v: number[]) => v[1] - v[0];

describe('train generator', () => {
  it('builds arithmetic sequences within the ranges', () => {
    for (const wagons of [5, 6, 7, 8]) {
      for (const t of generateTrainTasks(createRng(wagons), 40, { ...base, wagons })) {
        expect(t.values).toHaveLength(wagons);
        const d = stepOf(t.values);
        expect(Math.abs(d)).toBeGreaterThanOrEqual(1);
        expect(Math.abs(d)).toBeLessThanOrEqual(5);
        for (let i = 1; i < wagons; i++) expect(t.values[i] - t.values[i - 1]).toBe(d);
        for (const v of t.values) {
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v).toBeLessThanOrEqual(20);
        }
      }
    }
  });

  it('respects the direction', () => {
    expect(generateTrainTasks(createRng(1), 20, { ...base, direction: 'add' }).every((t) => stepOf(t.values) > 0)).toBe(true);
    expect(generateTrainTasks(createRng(1), 20, { ...base, direction: 'sub' }).every((t) => stepOf(t.values) < 0)).toBe(true);
    const mixed = generateTrainTasks(createRng(1), 10, base);
    expect(mixed.filter((t) => stepOf(t.values) > 0)).toHaveLength(5);
  });

  it('always leaves two neighbouring wagons visible', () => {
    for (const level of ['easy', 'medium', 'hard'] as const) {
      for (const wagons of [5, 8]) {
        for (const t of generateTrainTasks(createRng(3), 30, { ...base, level, wagons })) {
          expect(t.hidden.filter(Boolean)).toHaveLength(hiddenCount(wagons, level));
          expect(t.hidden.some((h, i) => !h && i + 1 < wagons && !t.hidden[i + 1])).toBe(true);
        }
      }
    }
  });

  it('counts empty wagons per level', () => {
    expect(hiddenCount(6, 'easy')).toBe(2);
    expect(hiddenCount(7, 'medium')).toBe(3);
    expect(hiddenCount(8, 'hard')).toBe(6);
  });

  it('falls back to a fitting step when the chosen ones are too big', () => {
    expect(feasibleSteps({ min: 10, max: 10 }, { min: 0, max: 20 }, 8)).toEqual([2]);
    expect(feasibleSteps({ min: 1, max: 5 }, { min: 0, max: 20 }, 6)).toEqual([1, 2, 3, 4]);
    expect(feasibleSteps({ min: 5, max: 5 }, { min: 0, max: 3 }, 8)).toEqual([1]);
    const t = generateTrainTasks(createRng(2), 5, { ...base, step: { min: 10, max: 10 }, wagons: 8 });
    expect(t.every((x) => Math.abs(stepOf(x.values)) === 2)).toBe(true);
  });

  it('avoids repeated trains when enough exist', () => {
    const tasks = generateTrainTasks(createRng(9), 10, { ...base, values: { min: 0, max: 100 } });
    expect(new Set(tasks.map((t) => t.values.join())).size).toBe(10);
  });
});
