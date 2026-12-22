// Design tokens taken from the Components page of "PeakDay Onboarding V2".

export const DESIGN_WIDTH = 414;
export const DESIGN_HEIGHT = 896;

export const colors = {
  purple: '#5e527a',
  purplePressed: '#4d4364',
  lightPurple: '#a496c7',
  yellow: '#f3c16e',
  lavender: '#d7d3e3',
  field: '#f3f2f9',
  plum: '#a24875',
  deepPlum: '#571e4d',
  ink: '#37273d',
  focus: '#7f6fa7',
  error: '#d9534f',
  card: '#faf7f7',
  cardSelected: '#eee9f6',
  save: '#7b6c9c',
  savePressed: '#655980',
  pink: '#e08ca4',
  sand: '#eadab9',
  mint: '#89c3a7',
  white: '#ffffff',
  black: '#000000',
};

export const fonts = {
  bold: 'Cocon-Bold',
  regular: 'Cocon-Regular',
  lato: 'Lato_400Regular',
  latoBold: 'Lato_700Bold',
};

/** Figma "auto" line height for Cocon, measured from the file's text boxes. */
export function autoLineHeight(size: number) {
  return Math.round(size * 1.235);
}
