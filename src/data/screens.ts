import data from './screens.json';
import type { ScreenSpec } from '../types';
import { EXIT, TOURS } from '../navigation/flow';

/** All onboarding screens, generated from the Figma journey sections. */
export const SCREENS = (data as unknown as { screens: ScreenSpec[] }).screens;

export const SCREEN_BY_ID: Record<string, ScreenSpec> = Object.fromEntries(SCREENS.map((s) => [s.id, s]));

/** Every route name the navigator knows about. */
export const ROUTES = new Set<string>([...SCREENS.map((s) => s.id), ...TOURS.map((t) => t.route), EXIT]);
