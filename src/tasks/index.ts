import type { AnyTaskModule } from '../core/types';
import { calendarModule } from './calendar';
import { clockModule } from './clock';
import { elapsedModule } from './elapsed';
import { mathModule } from './math';
import { moneyModule } from './money';
import { rulerModule } from './ruler';
import { scaleModule } from './scale';
import { thermometerModule } from './thermometer';
import { trainModule } from './train';
import { lettersModule } from './writing/letters';
import { patternsModule } from './writing/patterns';
import { spellingModule } from './spelling';

/** All available worksheet types, in picker order (grouped by `category`). Register new task modules here. */
export const modules: AnyTaskModule[] = [
  clockModule,
  elapsedModule,
  calendarModule,
  thermometerModule,
  rulerModule,
  scaleModule,
  mathModule,
  trainModule,
  moneyModule,
  patternsModule,
  lettersModule,
  spellingModule,
];

export function getModule(id: string): AnyTaskModule {
  return modules.find((m) => m.id === id) ?? modules[0];
}
