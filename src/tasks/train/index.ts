import { getNumber, getString } from '../../core/options';
import type { TaskModule } from '../../core/types';
import { generateTrainTasks, type TrainDirection, type TrainLevel, type TrainTask } from './generator';

const LOCO_W = 36;
const WAGON_W = 28;
const GAP = 4;
const HEIGHT = 36;
const RAIL_Y = 33;
const WAGON_COLORS = ['#bfdbfe', '#bbf7d0', '#fde68a', '#ddd6fe', '#fed7aa'];

const wheel = (x: number, r: number) =>
  `<circle cx="${x}" cy="${RAIL_Y - r}" r="${r}" fill="#fff" stroke="#111" stroke-width="0.8"/>` +
  `<circle cx="${x}" cy="${RAIL_Y - r}" r="0.9" fill="#111"/>`;

/** Locomotive facing left, cab on the right. */
function locomotive(color: boolean): string {
  const body = color ? '#fca5a5' : '#fff';
  const s = 'stroke="#111" stroke-width="0.8"';
  return [
    `<rect x="7" y="3" width="6" height="9" fill="${body}" ${s}/>`,
    `<rect x="5.5" y="1.5" width="9" height="2.5" rx="0.8" fill="${body}" ${s}/>`,
    `<rect x="3" y="12" width="22" height="14" rx="3" fill="${body}" ${s}/>`,
    `<rect x="22" y="4" width="13" height="22" rx="1" fill="${body}" ${s}/>`,
    `<rect x="20.5" y="2" width="16" height="3" rx="1" fill="${body}" ${s}/>`,
    `<rect x="25" y="8" width="7" height="6" fill="#fff" ${s}/>`,
    `<path d="M3 22 L0.5 26 L3 26 Z" fill="${body}" ${s}/>`,
    wheel(9, 4),
    wheel(19, 4),
    wheel(30, 4),
  ].join('');
}

function wagon(x: number, value: number | null, fill: string): string {
  const s = 'stroke="#111" stroke-width="0.8"';
  const label =
    value === null
      ? `<rect x="${x + 3}" y="9" width="${WAGON_W - 6}" height="14" rx="1" fill="#fff" stroke="#111" stroke-width="0.6"/>`
      : `<text x="${x + WAGON_W / 2}" y="20.2" font-size="10" font-weight="bold" text-anchor="middle" fill="#111">${value}</text>`;
  return [
    `<rect x="${x}" y="6" width="${WAGON_W}" height="20" rx="1.5" fill="${fill}" ${s}/>`,
    label,
    wheel(x + 7, 3.5),
    wheel(x + WAGON_W - 7, 3.5),
  ].join('');
}

function trainSvg(t: TrainTask, color: boolean): string {
  const parts = [locomotive(color)];
  let x = LOCO_W + GAP;
  t.values.forEach((v, i) => {
    parts.push(`<line x1="${x - GAP - 0.5}" y1="23" x2="${x + 0.5}" y2="23" stroke="#111" stroke-width="1.2"/>`);
    parts.push(wagon(x, t.hidden[i] ? null : v, color ? WAGON_COLORS[i % WAGON_COLORS.length] : '#fff'));
    x += WAGON_W + GAP;
  });
  const width = x - GAP + 1;
  parts.push(`<line x1="0" y1="${RAIL_Y + 0.6}" x2="${width}" y2="${RAIL_Y + 0.6}" stroke="#111" stroke-width="0.8"/>`);
  return `<svg viewBox="-1 0 ${width + 1} ${HEIGHT}" xmlns="http://www.w3.org/2000/svg" font-family="Arial, Helvetica, sans-serif">${parts.join('')}</svg>`;
}

export const trainModule: TaskModule<TrainTask> = {
  id: 'train',
  name: 'Wagoniki',
  category: 'Matematyka',
  options: [
    {
      type: 'select',
      key: 'direction',
      label: 'Działania',
      choices: [
        { value: 'add', label: 'Dodawanie (liczby rosną)' },
        { value: 'sub', label: 'Odejmowanie (liczby maleją)' },
        { value: 'mixed', label: 'Dodawanie i odejmowanie' },
      ],
      default: 'mixed',
    },
    {
      type: 'select',
      key: 'wagons',
      label: 'Wagonów',
      choices: ['5', '6', '7', '8'].map((v) => ({ value: v, label: v })),
      default: '6',
    },
    {
      type: 'select',
      key: 'level',
      label: 'Puste wagoniki',
      choices: [
        { value: 'easy', label: 'Łatwo — 2 puste' },
        { value: 'medium', label: 'Średnio — połowa' },
        { value: 'hard', label: 'Trudno — tylko 2 sąsiednie wypełnione' },
      ],
      default: 'medium',
    },
    { type: 'number', key: 'minStep', group: 'Co ile (krok)', label: 'od', min: 1, max: 500, default: 1 },
    { type: 'number', key: 'maxStep', group: 'Co ile (krok)', label: 'do', min: 1, max: 500, default: 5 },
    { type: 'number', key: 'minValue', group: 'Liczby', label: 'od', min: 0, max: 1000, default: 0 },
    { type: 'number', key: 'maxValue', group: 'Liczby', label: 'do', min: 0, max: 1000, default: 20 },
  ],
  counts: [6, 8, 10],
  defaultCount: 8,
  numbered: false,

  defaultInstruction: () => 'Uzupełnij brakujące liczby w wagonikach.',

  layout: (count) => ({ columns: 1, rows: count }),

  generate: (rng, count, o) =>
    generateTrainTasks(rng, count, {
      direction: getString(o, 'direction') as TrainDirection,
      wagons: Number(getString(o, 'wagons')),
      level: getString(o, 'level') as TrainLevel,
      step: { min: getNumber(o, 'minStep'), max: getNumber(o, 'maxStep') },
      values: { min: getNumber(o, 'minValue'), max: getNumber(o, 'maxValue') },
    }),

  renderTask: (t, ctx) => `<div class="figure">${trainSvg(t, ctx.color)}</div>`,
};
