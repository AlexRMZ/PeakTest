import type { Box, El } from '../types';
import { center } from './reading';

const isAnswer = (e: El) => e.t === 'comp' && (e.c === 'Radio Button' || e.c === 'Answer Option');
const inside = (b: number[], [x, y]: number[]) => x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3];

/** Empty card edges up to this tall belong to the first and last row. */
const EDGE = 40;

/**
 * The whole row an answer sits in, edge to edge of its card, so a tap anywhere in the row picks it.
 * Rows meet halfway between answers. Undefined when the answer is not in a card.
 */
export function rowArea(els: El[], e: El): Box | undefined {
  const card = els
    .filter((r) => r.t === 'rect' && r.b[2] > 100 && r.b[3] > 100 && inside(r.b, center(e.b)))
    .sort((a, b) => a.b[2] * a.b[3] - b.b[2] * b.b[3])[0];
  if (!card) return undefined;
  const mid = (x: El) => center(x.b)[1];
  const list = els.filter((x) => isAnswer(x) && inside(card.b, center(x.b))).sort((a, b) => mid(a) - mid(b));
  const n = list.indexOf(e);
  if (n < 0) return undefined;
  const y = mid(e);
  const up = n > 0 ? (y - mid(list[n - 1])) / 2 : undefined;
  const down = n < list.length - 1 ? (mid(list[n + 1]) - y) / 2 : undefined;
  const half = up ?? down ?? 22;

  let top = y - (up ?? half);
  if (up === undefined && (top < card.b[1] || top - card.b[1] <= EDGE)) top = card.b[1];
  // An email field can overlap the bottom of the card: it keeps its own taps.
  const field = els.filter((x) => x.t === 'input' && x.b[1] > y).map((x) => x.b[1]);
  const end = Math.min(card.b[1] + card.b[3], ...field);
  let bottom = y + (down ?? half);
  if (down === undefined && (bottom > end || end - bottom <= EDGE)) bottom = end;
  return [card.b[0], top, card.b[2], bottom - top];
}
