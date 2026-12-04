/** Round 5 (D-072): recording a starting point on a ladder (starting check or Start from the beginning). */
import type { Ladder } from '../core/content-types';
import { startText } from '../core/engine/ladder';
import { confirmAsync } from '../ui/confirm';
import { addEvent } from './store';

export function recordStart(childId: string, subject: string, stepId: string) {
  addEvent({ childId, type: 'step', text: startText(subject, stepId), by: 'parent' });
}

export async function startFromBeginning(t: (k: string, v?: any) => string, childId: string, ladder: Ladder): Promise<boolean> {
  const first = ladder.steps[0];
  if (!first) return false;
  if (!(await confirmAsync(t('ladder.beginningConfirm', { step: first.title }), t('ladder.beginning'), t('common.cancel')))) return false;
  recordStart(childId, ladder.subject, first.id);
  return true;
}
