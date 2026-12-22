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
/** The review page for testers: everything saved on this journey. Opens from View Chart. */
export const JOURNEY_DATA = 'Journey Data';
export const START = 'M1 Intro';
export const SPANISH_START = 'Spanish Tour 1';

export const keys = {
  radio: (screen: string) => `${screen}:radio`,
  option: (screen: string, i: number) => `${screen}:ao:${i}`,
  choice: (screen: string) => `${screen}:choice`,
  toggle: (screen: string, i: number) => `${screen}:tog:${i}`,
  input: (screen: string, i: number) => `${screen}:in:${i}`,
  pick: (screen: string) => `${screen}:pick`,
  check: (screen: string, i: number) => `${screen}:cb:${i}`,
  date: (screen: string) => `${screen}:date`,
  number: (screen: string, i: number) => `${screen}:num:${i}`,
  year: (screen: string) => `${screen}:year`,
  /** "I'm not sure", chosen instead of a date or a number. */
  unsure: (screen: string) => `${screen}:unsure`,
};

/** Plan and free trial carry over between all the plan screens (D27, D28, T27, T28, T29). */
export const PLAN = 'plan';
export const TRIAL = 'trial';
export type PlanId = 'tracking' | 'monthly' | 'yearly';

export const DEFAULT_BIRTH_YEAR = 1996;
/** Where the number wheels rest at first. Never saved unless the user chooses them. */
export const START_CYCLE_DAYS = 28;
export const START_PERIOD_DAYS = 5;

type Ctx = {
  answers: Answers;
  /** Value of the n-th toggle on this screen (0-based, in layer order); '' until one is picked. */
  toggle: (n: number) => string;
  /** 0-based position of the selected radio button on this screen. */
  radio: () => number;
  /** Screens the user came through to get here. */
  visited: (screen: string) => boolean;
};

type Rule = (ctx: Ctx) => string | undefined;

/** Next-button overrides, keyed by screen name. */
const NEXT_RULES: Record<string, Rule> = {
  // D7: branch by age. Under 18 -> Tracking Only journey (T1); otherwise main path (M5).
  // Only the year is asked, so someone turning 18 this year may still be 17: they count as under 18.
  'D7 New - DOB': ({ answers }) => {
    const year = (answers[keys.year('D7 New - DOB')] as number | undefined) ?? DEFAULT_BIRTH_YEAR;
    return new Date().getFullYear() - year <= 18 ? 'T1 New - Minor' : 'M5 Did you know Intl';
  },
  // SQ5 (Assumed): the Mother-Daughter class (first option) joins Tracking Only at T2.
  'SQ5 Student Q1': ({ radio }) => (radio() === 0 ? 'T2 New - Tracking' : 'SQ6 Student Q2'),
  // SQ10 PM 2 (Assumed): YES (60+ day cycles) or TRUE (irregular) -> PM3; only NO + FALSE -> PM4.
  'SQ10 PM 2': ({ toggle }) => (toggle(0) === 'yes' || toggle(1) === 'true' ? 'SQ10 PM 3' : 'SQ10 PM 4'),
  // Spouse End (Assumed): YES -> New4 Wife's Name; NO -> leave onboarding.
  'SQ: Spouse End': ({ toggle }) => (toggle(0) === 'yes' ? 'New4 - Wifes Name' : EXIT),
  // SQ20 (Assumed): YES -> D5 as a personal user; NO -> leave onboarding.
  'SQ20 - Fertility Coach Medical End': ({ toggle }) => (toggle(0) === 'yes' ? 'D5 New - Woman' : EXIT),
  // D20: only people who use a device see M18 (learn more about devices, with an email box). NO skips it.
  'D20  What device': ({ toggle }) => (toggle(0) === 'no' ? "M19 Let's Talk About Your Health" : 'M18 PeakDay Devices'),
  // All Plans is shared: people on the main path go on to the main checkout, not the Tracking Only one.
  'T29 Tracking Only D31': ({ visited }) => (visited('D27') ? 'D28' : 'T28 Payment Plans'),
};

/** Screens that leave onboarding from their main button (no next screen in the file). */
export const EXIT_BUTTONS: Record<string, true> = {
  'D2 Login Page': true,
  'T30 Login': true,
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const MIN_PASSWORD = 8;
const MIN_CODE = 4;

type Fields = { answers: Answers; input: (n: number) => string };

/** Create account form (D29, T30). Inputs in layer order: password, first name, last name, email. */
const accountReady = ({ input }: Fields) =>
  input(0).length >= MIN_PASSWORD && !!input(1).trim() && !!input(2).trim() && EMAIL.test(input(3).trim());
const codeReady = ({ input }: Fields) => new RegExp(`^\\d{${MIN_CODE},}$`).test(input(0).trim());

/** Questions the chart depends on: a date or a number, or "I'm not sure". */
const dated = (screen: string) => ({ answers }: Fields) => !!answers[keys.date(screen)] || !!answers[keys.unsure(screen)];
const counted = (screen: string) => ({ answers }: Fields) => answers[keys.number(screen, 0)] !== undefined || !!answers[keys.unsure(screen)];

/** Two-button questions that decide the next screen: each one needs an answer. */
const chosen = (screen: string, count = 1) => ({ answers }: Fields) =>
  Array.from({ length: count }, (_, n) => answers[keys.toggle(screen, n)]).every(Boolean);

/** Steps that can't be skipped: the screen's way forward stays off (40%) until this is true. */
const REQUIRED: Record<string, (f: Fields) => boolean> = {
  'New1 Privacy Policy': ({ answers }) => !!answers[keys.check('New1 Privacy Policy', 0)],
  'D6 Terms Conditions': ({ answers }) => !!answers[keys.check('D6 Terms Conditions', 0)],
  D29: accountReady,
  'T30 Login': accountReady,
  'D2 Login Page': ({ input }) => EMAIL.test(input(0).trim()) && !!input(1),
  'New 2 Email Verification 1 Main': codeReady,
  'T31 Email Verification 1': codeReady,
  // YES and NO move on by themselves; Next is only for the email choice.
  'D10 Yes no Class': ({ input }) => EMAIL.test(input(0).trim()),
  'D11 Goals': ({ answers }) => !!(answers[keys.pick('D11 Goals')] as string[] | undefined)?.length,
  'D14  Period date': dated('D14  Period date'),
  'T6 Tracking Only D14': dated('T6 Tracking Only D14'),
  'SQ7 Postpartum 2': dated('SQ7 Postpartum 2'),
  'SQ16 Preg 2': dated('SQ16 Preg 2'),
  'SQ10 PM 2': chosen('SQ10 PM 2', 2),
  'SQ: Spouse End': chosen('SQ: Spouse End'),
  'SQ20 - Fertility Coach Medical End': chosen('SQ20 - Fertility Coach Medical End'),
  'D15 Period days': counted('D15 Period days'),
  'D16 How long': counted('D16 How long'),
  'T7 Tracking Only D15': counted('T7 Tracking Only D15'),
  'T8 Tracking Only D16': counted('T8 Tracking Only D16'),
};

export function canLeave(screen: string, answers: Answers) {
  const rule = REQUIRED[screen];
  return !rule || rule({ answers, input: (n) => (answers[keys.input(screen, n)] as string | undefined) ?? '' });
}

/** What is wrong with a finished email or new password, or undefined. */
export function fieldError(screen: string, placeholder: string, value: string) {
  if (!REQUIRED[screen] || !value) return undefined;
  if (placeholder === 'EMAIL' && !EMAIL.test(value.trim())) return 'Enter a valid email address';
  if (placeholder === 'PASSWORD' && screen !== 'D2 Login Page' && value.length < MIN_PASSWORD) return `Use at least ${MIN_PASSWORD} characters`;
  return undefined;
}

/** Days a date question accepts: up to today, or from today on. */
export const DATE_RANGE: Record<string, 'past' | 'future'> = {
  'D14  Period date': 'past',
  'T6 Tracking Only D14': 'past',
  'SQ7 Postpartum 2': 'past',
  'SQ16 Preg 2': 'future',
};

/** The name typed on D3 (or the wife's name, when a partner set up the account with her). First name only. */
export function shownName(answers: Answers, screen: string, visited: (s: string) => boolean) {
  const own = answers[keys.input('D3 New - Name', 0)] as string | undefined;
  const hers = answers[keys.input('New4 - Wifes Name', 0)] as string | undefined;
  const full = visited('New4 - Wifes Name') && screen !== 'M2 Hello Welcome' ? hers : own;
  const first = (full ?? '').trim().split(/\s+/)[0];
  return first.length > 14 ? `${first.slice(0, 13)}…` : first;
}

/** Fills in <<Name>>. With no name the greeting still reads well ("Hello,"). */
export function fillName(text: string, name: string) {
  return name ? text.replace('<<Name>>', name) : text.replace(/,? <<Name>>/, '');
}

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
  ...buildTour('Spanish Tour ', 'spanish_tour_', 11, () => [318, 803]),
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
