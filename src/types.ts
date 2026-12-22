export type Box = [number, number, number, number];

export type FontSpec = {
  /** b = Cocon Bold, r = Cocon Regular */
  w: 'b' | 'r';
  sz: number;
  c: string;
  fam?: 'lato' | 'inter';
  ls?: string;
  lh?: string;
  up?: 1;
  u?: 1;
};

type Base = { b: Box; go?: string; op?: number };

export type TextEl = Base & { t: 'text'; s: string | [string, FontSpec][]; f?: FontSpec; al?: 'C' | 'R' | 'J' };
/** `submit`: the form's button, off until the form is filled in. */
export type ImgEl = Base & { t: 'img'; a: string; submit?: 1 };
export type RectEl = Base & {
  t: 'rect' | 'oval';
  fill?: string;
  st?: [string, number];
  rad?: number | number[];
  vec?: 1;
};
/** `sel`: the card shows when it is selected. The one marked 'on' starts selected. */
export type HitEl = Base & { t: 'hit' | 'row'; rad?: number; sel?: 'on' | 'off' };
/** An answer card: tap to pick it. `multi`: pick several. `not`: the answer it can't be combined with. `plan`: the shared plan choice. */
export type PickEl = Base & { t: 'pick'; label: string; v: string; multi?: 1; not?: string; plan?: 1 };
export type TimerEl = Base & { t: 'timer' };
/** Scrolling text of the Privacy Policy or Terms. */
export type LegalEl = Base & { t: 'legal'; doc: 'privacy' | 'terms' };
export type NavEl = Base & { t: 'next' | 'back'; dis?: 1 };
export type InputEl = Base & { t: 'input'; ph: string; f: FontSpec; overlay?: string; eye?: 1; al?: 'L' };
export type CompEl = Base & {
  t: 'comp';
  c: string;
  v?: string;
  fill?: string;
  tx?: Record<string, string>;
  igo?: Record<string, string>;
  /** Answer Option: top of the dot, the label's [x, y, width] inside `b`, and its font size. */
  dot?: number;
  lb?: [number, number, number];
  sz?: number;
};

export type El = TextEl | ImgEl | RectEl | HitEl | PickEl | TimerEl | LegalEl | NavEl | InputEl | CompEl;

export type ScreenSpec = {
  id: string;
  sec: string;
  header?: { step: number; noBar?: 1; noBack?: 1 };
  bg?: string;
  bgb?: Box;
  fill?: string;
  /** The Answer Options are one question with one answer. Otherwise several can be picked. */
  single?: 1;
  els: El[];
};
