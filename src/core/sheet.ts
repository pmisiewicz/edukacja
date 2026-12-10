import { escapeHtml } from './options';
import { createRng, hashSeed } from './rng';
import type { AppState } from './state';
import type { AnyTaskModule, GridLayout, RenderContext } from './types';

/** Page geometry in mm (see .page / .grid in styles.css). */
const GRID_W = 210 - 2 * 12;
const GRID_H = 244; // A4 height minus padding, header and footer
const GAP = 4;

export function cellAspect(layout: GridLayout): number {
  const w = (GRID_W - GAP * (layout.columns - 1)) / layout.columns;
  const h = (GRID_H - GAP * (layout.rows - 1)) / layout.rows;
  return w / h;
}

/** Renders the worksheet as an A4 page. */
export function renderSheets(m: AnyTaskModule, state: AppState): string {
  const ts = state.perTask[m.id];
  const rng = createRng(hashSeed(`${state.seed}:${m.id}`));
  const tasks = m.generate(rng, ts.count, ts.options);
  const layout = m.layout(ts.count, ts.options);
  const ctx: RenderContext = { color: state.color, options: ts.options, cellAspect: cellAspect(layout) };
  const instruction = escapeHtml(ts.instruction.trim() || m.defaultInstruction(ts.options));
  const gridStyle = `--cols:${layout.columns};--rows:${layout.rows}`;
  const footer = `<footer class="sheet-footer">Kod karty: ${escapeHtml(state.seed)}</footer>`;

  const cells =
    tasks.length === 0
      ? '<p class="sheet-message">Nie da się ułożyć zadań dla tych ustawień — sprawdź zakresy w panelu (np. czy „od” nie jest większe niż „do”).</p>'
      : tasks
      .map(
        (t, i) =>
          `<div class="cell">${m.numbered === false ? '' : `<span class="cell-no">${i + 1}.</span>`}${m.renderTask(t, ctx)}</div>`,
      )
      .join('');

  return `
    <section class="page">
      <header class="sheet-header">
        <div class="fields">
          <span>Imię i nazwisko: <span class="line"></span></span>
          <span>Data: <span class="line short"></span></span>
        </div>
        <h1 class="instruction">${instruction}</h1>
      </header>
      <div class="grid" style="${gridStyle}">${cells}</div>
      ${footer}
    </section>`;
}
