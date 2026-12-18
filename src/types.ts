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
export type ImgEl = Base & { t: 'img'; a: string };
export type RectEl = Base & {
  t: 'rect' | 'oval';
  fill?: string;
  st?: [string, number];
  rad?: number | number[];
  vec?: 1;
};
export type HitEl = Base & { t: 'hit' | 'row' };
export type NavEl = Base & { t: 'next' | 'back'; dis?: 1 };
export type InputEl = Base & { t: 'input'; ph: string; f: FontSpec; overlay?: string };
export type CompEl = Base & {
  t: 'comp';
  c: string;
  v?: string;
  fill?: string;
  tx?: Record<string, string>;
  igo?: Record<string, string>;
};

export type El = TextEl | ImgEl | RectEl | HitEl | NavEl | InputEl | CompEl;

export type ScreenSpec = {
  id: string;
  sec: string;
  header?: { step: number; noBar?: 1; noBack?: 1 };
  bg?: string;
  bgb?: Box;
  fill?: string;
  go?: string;
  els: El[];
};
