/**
 * Routing for the onboarding.
 *
 * Most links come straight from the Figma prototype and live in `screens.json` (`go` on
 * Next buttons, hit areas, rows and buttons). This file adds the branches described in the
 * Dev Mode notes, which the prototype can't express. Notes marked "Assumed" or "OPEN" in Figma
 * are implemented as written there and flagged below.
 */
import type { Answers } from '../state/answers';

/** Where onboarding ends (exits, and the end of every tour). */
export const EXIT = 'App Home';
export const START = 'M1 Intro';
export const SPANISH_START = 'Spanish Tour 1';

export const keys = {
  radio: (screen: string) => `${screen}:radio`,
  option: (screen: string, i: number) => `${screen}:ao:${i}`,
  choice: (screen: string) => `${screen}:choice`,
  toggle: (screen: string, i: number) => `${screen}:tog:${i}`,
  input: (screen: string, i: number) => `${screen}:in:${i}`,
  plan: (screen: string) => `${screen}:plan`,
  trial: (screen: string, i: number) => `${screen}:trial:${i}`,
  check: (screen: string, i: number) => `${screen}:cb:${i}`,
  date: (screen: string) => `${screen}:date`,
  number: (screen: string, i: number) => `${screen}:num:${i}`,
  year: (screen: string) => `${screen}:year`,
};

export const DEFAULT_BIRTH_YEAR = 1996;

type Ctx = {
  answers: Answers;
  /** Value of the n-th toggle on this screen (0-based, in layer order), or its design default. */
  toggle: (n: number) => string;
  /** 0-based position of the selected radio button on this screen. */
  radio: () => number;
};

type Rule = (ctx: Ctx) => string | undefined;

/** Next-button overrides, keyed by screen name. */
const NEXT_RULES: Record<string, Rule> = {
  // D7: branch by age. Under 18 -> Tracking Only journey (T1); otherwise main path (M5).
  'D7 New - DOB': ({ answers }) => {
    const year = (answers[keys.year('D7 New - DOB')] as number | undefined) ?? DEFAULT_BIRTH_YEAR;
    return new Date().getFullYear() - year < 18 ? 'T1 New - Minor' : 'M5 Did you know Intl';
  },
  // SQ5 (Assumed): the Mother-Daughter class (first option) joins Tracking Only at T2.
  'SQ5 Student Q1': ({ radio }) => (radio() === 0 ? 'T2 New - Tracking' : 'SQ6 Student Q2'),
  // SQ10 PM 2 (Assumed): YES (60+ day cycles) or TRUE (irregular) -> PM3; only NO + FALSE -> PM4.
  'SQ10 PM 2': ({ toggle }) => (toggle(0) === 'yes' || toggle(1) === 'true' ? 'SQ10 PM 3' : 'SQ10 PM 4'),
  // Spouse End (Assumed): YES -> New4 Wife's Name; NO -> leave onboarding.
  'SQ: Spouse End': ({ toggle }) => (toggle(0) === 'yes' ? 'New4 - Wifes Name' : EXIT),
  // SQ20 (Assumed): YES -> D5 as a personal user; NO -> leave onboarding.
  'SQ20 - Fertility Coach Medical End': ({ toggle }) => (toggle(0) === 'yes' ? 'D5 New - Woman' : EXIT),
  // Alternate T27 layout with no prototype link: same destination as T27.
  'T27 Tracking Only Select': () => 'T28 Payment Plans',
};

/** Screens that leave onboarding from their main button (no next screen in the file). */
export const EXIT_BUTTONS: Record<string, true> = {
  'D2 Login Page': true,
  'T30 Login': true,
};

export function resolveNext(screen: string, ctx: Ctx, fallback?: string): string | undefined {
  const rule = NEXT_RULES[screen];
  return rule?.(ctx) ?? fallback;
}

/**
 * Progress Bar step rules from the M1 note. The design's own Step values already follow these for
 * onboarding screens; tours restart the bar.
 */
export function mainPathStep(i: number) {
  return Math.round((i / 60) * 31);
}

export type TourDef = {
  route: string;
  image: string;
  next: string;
  /** Next button position in the design. */
  nextAt: [number, number];
  /** Extra tap targets drawn into the tour image. */
  hits?: { b: [number, number, number, number]; go: string; label: string }[];
  step: number;
};

function buildTour(prefix: string, imagePrefix: string, count: number, nextAt: (k: number) => [number, number]): TourDef[] {
  const out: TourDef[] = [];
  for (let k = 1; k <= count; k++) {
    out.push({
      route: `${prefix}${k}`,
      image: `${imagePrefix}${k}`,
      next: k < count ? `${prefix}${k + 1}` : EXIT,
      nextAt: nextAt(k),
      step: Math.round((k / count) * 31),
    });
  }
  return out;
}

export const TOURS: TourDef[] = [
  ...buildTour('Main Tour ', 'main_tour_', 11, () => [318, 830]),
  ...buildTour('Spanish Tour ', 'spanish_tour_', 11, (k) => (k <= 3 ? [318, 830] : [318, 803])),
  ...buildTour('Tour ', 'tracking_tour_', 10, () => [318, 830]),
];

// The first screen of each tour has a banner button ("YES! START THE TOUR!") that also starts it.
for (const [route, b, label] of [
  ['Main Tour 1', [45, 426, 323, 56], 'Yes! Start the tour!'],
  ['Spanish Tour 1', [45, 400, 323, 56], 'Sí, quiero empezar'],
  ['Tour 1', [45, 426, 323, 56], 'Yes! Start the tour!'],
] as const) {
  const t = TOURS.find((x) => x.route === route)!;
  t.hits = [{ b: [...b] as [number, number, number, number], go: t.next, label }];
}
