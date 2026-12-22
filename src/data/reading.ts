import type { CompEl, El } from '../types';

/** What the drawn layers of a screen say, and the answers they start with. */

export const TOGGLES = new Set(['Yes No Toggle', 'Yes No Toggle 2', 'Button / Did You Know', 'True False Toggle']);

export function toggleDefault(c: string) {
  // Nothing is picked until the user taps one.
  if (c === 'Button / Did You Know') return '';
  if (c === 'True False Toggle') return 'false';
  return 'yes';
}

export const isComp = (e: El, c: string): e is CompEl => e.t === 'comp' && e.c === c;
export const startsOn = (e: El) => (e as CompEl).v === 'State=Selected';

export function center(b: number[]) {
  return [b[0] + b[2] / 2, b[1] + b[3] / 2];
}

export function textOf(e: El) {
  if (e.t !== 'text') return '';
  return (typeof e.s === 'string' ? e.s : e.s.map((p) => p[0]).join('')).replace(/\s+/g, ' ').trim();
}

/** The text beside a radio button or checkbox. */
export function textBeside(els: El[], b: number[]) {
  const y = center(b)[1];
  const e = els.find((t) => t.t === 'text' && t.b[0] > b[0] && t.b[1] <= y + 4 && t.b[1] + t.b[3] >= y - 4);
  return e ? textOf(e) : undefined;
}
