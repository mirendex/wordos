import { en } from './en';
import { ru } from './ru';

// The interface's language. Every text the user reads and every request to the model lives in
// ru.ts and en.ts, which have the same shape (Texts), so a text missing from one of them is a type
// error. `T` is a live binding: read it where the text is used, never keep a copy of it at the top
// of a module.

export type Lang = 'ru' | 'en';
export type Texts = typeof ru;

export const LANGS: [Lang, string][] = [
  ['en', 'English'],
  ['ru', 'Русский'],
];

const ALL: Record<Lang, Texts> = { ru, en };

export let LANG: Lang = 'ru';
export let T: Texts = ru;

export function setLang(l: Lang): void {
  LANG = l;
  T = ALL[l];
  if (typeof document !== 'undefined') document.documentElement.lang = l;
}

export function isLang(x: unknown): x is Lang {
  return x === 'ru' || x === 'en';
}

// The language to start in. Someone who used the app before it had a choice keeps Russian; on a
// new phone it follows the phone: Russian if that is among its languages, English otherwise.
export function startLang(saved: unknown, usedBefore: boolean, device: readonly string[]): Lang {
  if (isLang(saved)) return saved;
  if (usedBefore) return 'ru';
  return device.some((d) => /^ru\b/i.test(d)) ? 'ru' : 'en';
}
