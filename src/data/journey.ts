/**
 * What the profile would hold at the end of onboarding, for the team to review.
 *
 * Field names follow the "DATA FIELDS" column of the PeakDay Onboarding Master Sheet. `key` is a
 * suggested database name. Fields marked `added` are asked by the app but are not in that column.
 * Only screens on the path actually taken count: going back and choosing another path drops the
 * answers of the path that was left.
 */
import type { Answers } from '../state/answers';
import { DEFAULT_BIRTH_YEAR, keys, PLAN, TRIAL } from '../navigation/flow';
import type { CompEl } from '../types';
import { countryName, deviceCountry } from './countries';
import { isComp, startsOn, textBeside, toggleDefault, TOGGLES } from './reading';
import { SCREEN_BY_ID } from './screens';

/** `preset`: the answer was already selected on the screen and the user left it as it was. */
type Value = { text?: string; preset?: boolean };

type Reader = {
  /** The screen that came right after this one. */
  next: string;
  toggle: (n: number, words?: [on: string, off: string]) => Value;
  options: () => Value;
  radio: () => Value;
  input: (n: number) => Value;
  checked: () => Value;
  pick: () => Value;
  date: () => Value;
  number: () => Value;
  answer: (key: string) => unknown;
};

type Field = { key: string; label: string; on: string[]; get: (r: Reader) => Value; added?: true };
type Group = { title: string; fields: Field[] };

const ON_WORDS = new Set(['yes', 'knew', 'true']);
const yes = (on: boolean): Value => ({ text: on ? 'Yes' : 'No' });
const QUIZ: [string, string] = ['I knew it!', 'Really?'];
/** Saved as the two-letter code; the name is shown so the team can read it. */
const country = (r: Reader): Value => {
  const set = r.answer(keys.input('D8 What country', 0)) as string | undefined;
  const code = set ?? deviceCountry();
  return { text: code && `${countryName(code)} (${code})`, preset: !!code && set === undefined };
};
const secret = (v: Value): Value => ({ text: v.text ? 'Set (hidden, stored encrypted)' : undefined });

const PLAN_SCREENS = ['D27', 'D28', 'T27 Tracking Only D30', 'T27 Tracking Only Select', 'T28 Payment Plans', 'T29 Tracking Only D31'];
const PLANS: Record<string, string> = {
  tracking: 'Tracking Only, free',
  monthly: 'Premium Monthly, $9.99 per month',
  yearly: 'Premium Yearly, $60 per year',
};

const GROUPS: Group[] = [
  {
    title: 'Account',
    fields: [
      { key: 'user_status', label: 'User Status', on: ['D1 Already a Member?'], get: (r) => ({ text: r.next === 'D2 Login Page' ? 'Existing' : 'New' }) },
      { key: 'name', label: 'Name', on: ['D3 New - Name'], get: (r) => r.input(0) },
      { key: 'first_name', label: 'First Name', on: ['D29', 'T30 Login'], get: (r) => r.input(1) },
      { key: 'last_name', label: 'Last Name', on: ['D29', 'T30 Login'], get: (r) => r.input(2) },
      { key: 'email', label: 'Email', on: ['D29', 'T30 Login'], get: (r) => r.input(3) },
      { key: 'password', label: 'Password', on: ['D29', 'T30 Login'], get: (r) => secret(r.input(0)) },
      { key: 'email', label: 'Email', on: ['D2 Login Page'], get: (r) => r.input(0) },
      { key: 'password', label: 'Password', on: ['D2 Login Page'], get: (r) => secret(r.input(1)) },
      { key: 'email_verified', label: 'Email Verified', on: ['New 3 Email Verification 2 Main', 'T32 Email Verification 2'], get: () => yes(true), added: true },
      { key: 'privacy_agreed', label: 'Privacy', on: ['New1 Privacy Policy'], get: (r) => r.checked() },
      { key: 'terms_agreed', label: 'Terms', on: ['D6 Terms Conditions'], get: (r) => r.checked() },
    ],
  },
  {
    title: 'About the user',
    fields: [
      {
        key: 'user_type',
        label: 'User Type',
        on: ['D4 New - Gender'],
        get: (r) => ({
          text: { 'SQ1 New - Man': 'Spouse or Partner', 'SQ18 - Medical Professional': 'Medical Provider', 'SQ19 - Fertility Coach': 'Fertility Coach / Teacher' }[r.next] ?? 'Woman',
        }),
      },
      {
        key: 'partner_status',
        label: 'Man Status',
        on: ['SQ4 New - Questions'],
        get: (r) => ({
          text: { 'New4 - Wifes Name': 'Setting up together', 'D2 Login Page': 'She already has an account' }[r.next] ?? 'Not sure, remind me later',
        }),
      },
      { key: 'wife_name', label: 'Wife’s Name', on: ['New4 - Wifes Name'], get: (r) => r.input(0) },
      { key: 'medical_use', label: 'Medical Use', on: ['SQ18 - Medical Professional'], get: (r) => r.options() },
      { key: 'medical_email', label: 'Medical Email', on: ['SQ18 - Medical Professional'], get: (r) => r.input(0) },
      { key: 'coach_use', label: 'Coach Use', on: ['SQ19 - Fertility Coach'], get: (r) => r.radio() },
      { key: 'coach_email', label: 'Coach Email', on: ['SQ19 - Fertility Coach'], get: (r) => r.input(0) },
      { key: 'continue_setup', label: 'Continue Setup', on: ['SQ: Spouse End', 'SQ20 - Fertility Coach Medical End'], get: (r) => r.toggle(0) },
      {
        key: 'birth_year',
        label: 'Year of Birth',
        on: ['D7 New - DOB'],
        get: (r) => {
          const y = r.answer(keys.year('D7 New - DOB'));
          return { text: String(y ?? DEFAULT_BIRTH_YEAR), preset: y === undefined };
        },
      },
      { key: 'country', label: 'Country', on: ['D8 What country'], get: country },
      { key: 'heard_about', label: 'Heard About Us', on: ['M8 How did you hear', 'T4 Tracking Only M8'], get: (r) => r.pick() },
    ],
  },
  {
    title: 'Goals and classes',
    fields: [
      { key: 'purpose', label: 'Purpose', on: ['D9 Best Describes'], get: (r) => ({ text: r.next === 'T2 New - Tracking' ? 'Chart My Cycle' : 'Track My Fertility' }) },
      { key: 'tracking_only_confirmed', label: 'Tracking Only', on: ['T2 New - Tracking'], get: (r) => ({ text: r.next === 'M7 Behind App' ? 'Wants Premium' : 'Confirmed' }) },
      { key: 'nfp_class', label: 'NFP Class', on: ['D10 Yes no Class'], get: (r) => yes(r.next === 'SQ5 Student Q1') },
      { key: 'class_info_email', label: 'Class Info Email', on: ['D10 Yes no Class'], get: (r) => r.input(0) },
      { key: 'class_name', label: 'Class', on: ['SQ5 Student Q1'], get: (r) => r.radio() },
      { key: 'marriage_prep_class', label: 'Marriage Prep Class', on: ['SQ6 Student Q2'], get: (r) => r.radio() },
      { key: 'class_format', label: 'Type of Class', on: ['SQ6 Student Q2'], get: (r) => r.options() },
      { key: 'goals', label: 'Goals', on: ['D11 Goals'], get: (r) => r.pick() },
      {
        key: 'special_situation',
        label: 'Special Situation',
        on: ['D12 Goals'],
        get: (r) => ({ text: { 'SQ7 Postpartum 1': 'Postpartum', 'SQ10 PM 1': 'Perimenopause', 'SQ15 Preg 1': 'Pregnant' }[r.next] ?? 'None' }),
      },
    ],
  },
  {
    title: 'Life stage',
    fields: [
      { key: 'baby_birth_date', label: 'Baby’s Birthday', on: ['SQ7 Postpartum 2'], get: (r) => r.date() },
      { key: 'postpartum_info', label: 'Postpartum Info', on: ['SQ7 Postpartum 3', 'SQ16 Preg 3'], get: (r) => r.toggle(0) },
      { key: 'baby_due_date', label: 'Baby’s Due Date', on: ['SQ16 Preg 2'], get: (r) => r.date() },
      { key: 'peri_cycles_60_days', label: 'Cycles 60+ Days', on: ['SQ10 PM 2'], get: (r) => r.toggle(0) },
      { key: 'peri_irregular', label: 'Irregular Cycles', on: ['SQ10 PM 2'], get: (r) => r.toggle(1, ['True', 'False']) },
      { key: 'peri_class_interest', label: 'Perimenopause Class', on: ['SQ10 PM 5'], get: (r) => r.toggle(0) },
    ],
  },
  {
    title: 'Cycle',
    fields: [
      { key: 'last_period_start', label: 'Start of Last Period', on: ['D14  Period date', 'T6 Tracking Only D14'], get: (r) => r.date() },
      { key: 'cycle_length_days', label: 'Days Between Periods', on: ['D15 Period days', 'T7 Tracking Only D15'], get: (r) => r.number() },
      { key: 'period_length_days', label: 'Days Period Lasts', on: ['D16 How long', 'T8 Tracking Only D16'], get: (r) => r.number() },
    ],
  },
  {
    title: 'Feelings and knowledge',
    fields: [
      { key: 'cycle_feeling', label: 'Feelings', on: ['D17 How do you feel', 'T12  Tracking Only D17'], get: (r) => r.radio() },
      { key: 'cycle_knowledge', label: 'Knowledge', on: ['D18  What do you know', 'T13  Tracking Only D18'], get: (r) => r.options() },
      { key: 'tracking_reason', label: 'Reason', on: ['D19  Best describes you'], get: (r) => r.options() },
      { key: 'quiz_hormones', label: 'Quiz 1: Hormones', on: ['M13 Did you know 1', 'T15  Tracking Only M13'], get: (r) => r.toggle(0, QUIZ) },
      { key: 'quiz_phases', label: 'Quiz 2: Cycle Phases', on: ['M14 Did you know 3', 'T16  Tracking Only M14'], get: (r) => r.toggle(0, QUIZ) },
      { key: 'quiz_ovulation', label: 'Quiz 3: Ovulation', on: ['M15 Did you know 3', 'T17  Tracking Only M15'], get: (r) => r.toggle(0, QUIZ) },
      { key: 'start_to_chart', label: 'Start to Chart Video', on: ['M17 Start to Chart', 'T19  Tracking Only M17'], get: (r) => r.toggle(0) },
      { key: 'start_to_chart_email', label: 'Start to Chart Email', on: ['M17 Start to Chart', 'T19  Tracking Only M17'], get: (r) => r.input(0) },
    ],
  },
  {
    title: 'Devices',
    fields: [
      { key: 'device_upgrade', label: 'Device Upgrade', on: ['T20 New - Device Upgrade'], get: (r) => ({ text: r.next === 'D20  What device' ? 'Premium' : 'Tracking Only' }) },
      { key: 'uses_device', label: 'Uses a Device', on: ['D20  What device'], get: (r) => r.toggle(0) },
      // The list has devices already selected, so it only counts when the answer above is Yes.
      { key: 'devices', label: 'Device', on: ['D20  What device'], get: (r) => (r.toggle(0).text === 'Yes' ? r.options() : { text: 'None' }) },
      { key: 'device_info_email', label: 'Learn About Devices Email', on: ['M18 PeakDay Devices'], get: (r) => r.input(0) },
    ],
  },
  {
    title: 'Health check-in',
    fields: [
      { key: 'period_questions', label: 'Interests 1: Periods', on: ['D21  Health question 1', 'T21 Tracking Only D21'], get: (r) => r.options() },
      { key: 'health_topics', label: 'Interests 2: Health Topics', on: ['D22  Health question 2'], get: (r) => r.options() },
      { key: 'cycle_affects_diet', label: 'Cycle Affects Diet', on: ['D23  Health question 3', 'T22 Tracking Only D23'], get: (r) => r.toggle(0) },
      { key: 'mood_effects', label: 'Interests 3: Mood', on: ['D23  Health question 3', 'T22 Tracking Only D23'], get: (r) => r.options() },
      { key: 'cycle_affects_skin', label: 'Skin', on: ['D24  Health question 4'], get: (r) => r.toggle(0) },
      { key: 'cycle_affects_energy', label: 'Energy', on: ['D24  Health question 4'], get: (r) => r.toggle(1) },
      { key: 'cycle_affects_sleep', label: 'Sleep', on: ['D24  Health question 4'], get: (r) => r.toggle(2) },
      { key: 'nutrition_knowledge', label: 'Nutrition', on: ['D25  Nutrition Ninja'], get: (r) => r.options() },
      { key: 'nutrition_learn_more', label: 'Nutrition: Learn More', on: ['D25  Nutrition Ninja'], get: (r) => r.toggle(0) },
    ],
  },
  {
    title: 'Studies',
    fields: [
      { key: 'studies_info', label: 'Studies Info', on: ['D26  Be a part of studies?'], get: (r) => r.toggle(0) },
      { key: 'studies_email', label: 'Studies Email', on: ['D26  Be a part of studies?'], get: (r) => r.input(0) },
      { key: 'studies_take_part', label: 'Part of Studies', on: ['D26  Be a part of studies?'], get: (r) => r.toggle(1) },
    ],
  },
  {
    title: 'Plan',
    fields: [
      { key: 'plan', label: 'Plan', on: PLAN_SCREENS, get: (r) => ({ text: PLANS[r.answer(PLAN) as string] }) },
      { key: 'free_trial', label: 'Free Trial', on: PLAN_SCREENS, get: (r) => yes(!!r.answer(TRIAL)) },
    ],
  },
];

function readerFor(screen: string, path: string[], answers: Answers): Reader {
  const els = SCREEN_BY_ID[screen].els;
  const text = (key: string): Value => ({ text: ((answers[key] as string | undefined) ?? '').trim() || undefined });
  return {
    next: path[path.lastIndexOf(screen) + 1] ?? '',
    answer: (key) => answers[key],
    input: (n) => text(keys.input(screen, n)),
    checked: () => ({ text: answers[keys.check(screen, 0)] ? 'Agreed' : 'Not agreed' }),
    toggle: (n, words = ['Yes', 'No']) => {
      const drawn = els.filter((e) => e.t === 'comp' && TOGGLES.has(e.c))[n] as CompEl;
      const set = answers[keys.toggle(screen, n)] as string | undefined;
      const value = set ?? toggleDefault(drawn.c);
      if (!value) return {};
      return { text: ON_WORDS.has(value) ? words[0] : words[1], preset: set === undefined };
    },
    options: () => {
      const all = els.map((e, i) => ({ e, i })).filter((x) => isComp(x.e, 'Answer Option'));
      const on = all.filter((x) => (answers[keys.option(screen, x.i)] as boolean | undefined) ?? startsOn(x.e));
      return {
        text: on.map((x) => (x.e as CompEl).tx?.Label.replace(/^\d\s*-\s*/, '')).join('\n') || undefined,
        preset: all.every((x) => answers[keys.option(screen, x.i)] === undefined),
      };
    },
    radio: () => {
      const all = els.filter((e) => isComp(e, 'Radio Button'));
      const set = answers[keys.radio(screen)] as number | undefined;
      const n = set ?? Math.max(0, all.findIndex(startsOn));
      // SQ5 keeps "Other" outside its list of radio buttons.
      return { text: n === -1 ? 'Other' : textBeside(els, all[n].b), preset: set === undefined };
    },
    pick: () => {
      const set = answers[keys.pick(screen)] as string | string[] | undefined;
      const list = Array.isArray(set) ? set : set ? [set] : [];
      return { text: els.flatMap((e) => (e.t === 'pick' && list.includes(e.v) ? [e.label] : [])).join('\n') || undefined };
    },
    date: () => {
      if (answers[keys.unsure(screen)]) return { text: 'Not sure' };
      const d = answers[keys.date(screen)] as { y: number; m: number; d: number } | undefined;
      return { text: d && [d.y, d.m + 1, d.d].map((n) => String(n).padStart(2, '0')).join('-') };
    },
    number: () => {
      if (answers[keys.unsure(screen)]) return { text: 'Not sure' };
      const set = answers[keys.number(screen, 0)] as number | undefined;
      return { text: set === undefined ? undefined : String(set) };
    },
  };
}

function nameOf(has: (route: string) => boolean) {
  if (has('D2 Login Page')) return has('SQ1 New - Man') ? 'Partner + Existing User Journey' : 'Existing User Journey';
  const who = has('SQ1 New - Man') ? 'Partner' : has('SQ18 - Medical Professional') ? 'Doctor' : has('SQ19 - Fertility Coach') ? 'Fertility Coach' : '';
  const stage = has('SQ10 PM 1') ? 'Perimenopause' : has('SQ7 Postpartum 1') ? 'Postpartum' : has('SQ15 Preg 1') ? 'Pregnancy' : '';
  const track = has('Tour 1') ? 'Tracking Only' : has('Main Tour 1') ? 'Main' : '';
  const name = [who, stage || track].filter(Boolean).join(' + ');
  if (name) return `${name} Journey`;
  return has('Spanish Tour 1') ? 'Spanish Tour Journey' : 'No journey yet';
}

function endOf(has: (route: string) => boolean) {
  if (has('D2 Login Page')) return 'Logged in';
  if (has('Main Tour 1')) return has('T20 New - Device Upgrade') ? 'Moved from Tracking Only to Premium' : 'Finished the Premium path';
  if (has('Tour 1')) return has('T1 New - Minor') ? 'Finished the Tracking Only path (under 18)' : 'Finished the Tracking Only path';
  if (has('Spanish Tour 1')) return 'Finished the Spanish tour';
  return 'Left before creating an account';
}

export type JourneyField = { key: string; label: string; screen: string; text?: string; preset?: boolean; added?: boolean };
export type Journey = { name: string; end: string; groups: { title: string; fields: JourneyField[] }[]; count: number };

/** `path`: the screens on the way here, in order. */
export function readJourney(path: string[], answers: Answers): Journey {
  const has = (route: string) => path.includes(route);
  const groups = GROUPS.map(({ title, fields }) => ({
    title,
    fields: fields.flatMap(({ key, label, on, get, added }): JourneyField[] => {
      // The last screen that asked is the one that counts.
      const screen = [...path].reverse().find((r) => on.includes(r));
      return screen ? [{ key, label, screen, added, ...get(readerFor(screen, path, answers)) }] : [];
    }),
  })).filter((g) => g.fields.length);
  return { name: nameOf(has), end: endOf(has), groups, count: groups.reduce((n, g) => n + g.fields.length, 0) };
}
