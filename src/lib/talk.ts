// The day's conversation: what kind of scene it is, who the character is, and the checks on what
// the learner writes. Kept free of state so it can be tested.

export type FormatId = 'scene' | 'detective' | 'persuade' | 'twenty' | 'tourist' | 'guest';

export interface Format {
  id: FormatId;
  secret?: boolean; // the model keeps an answer the learner has to find
  rare?: boolean;
}

// what each is called and what the model is told of it are in the texts, T.talk.formats
export const FORMATS: Record<FormatId, Format> = {
  scene: { id: 'scene' },
  detective: { id: 'detective', secret: true },
  persuade: { id: 'persuade' },
  twenty: { id: 'twenty', secret: true },
  tourist: { id: 'tourist' },
  guest: { id: 'guest', rare: true },
};

export const COMMON: FormatId[] = ['scene', 'detective', 'persuade', 'twenty', 'tourist'];

export const RARE_MIN = 7; // a rare guest comes no sooner than this many days after the last one
export const RARE_SURE = 10; // and surely by this many

export interface Played {
  day: string;
  format: FormatId;
}

function days(a: string, b: string): number {
  return Math.round((new Date(b + 'T12:00:00').getTime() - new Date(a + 'T12:00:00').getTime()) / 86400000);
}

// The kind of today's scene. Never the same as the last one; among the rest the ones not seen for
// longest come first. A rare guest comes now and then: not on the first days, not sooner than
// RARE_MIN days after the last one, and surely by RARE_SURE.
export function pickFormat(today: string, played: Played[], rnd: () => number = Math.random): FormatId {
  const before = played.filter((p) => p.day < today);
  const last = before.length ? before[before.length - 1].format : null;
  if (before.length >= 3) {
    const guests = before.filter((p) => p.format === 'guest');
    const since = days(guests.length ? guests[guests.length - 1].day : before[0].day, today);
    if (last !== 'guest' && (since >= RARE_SURE || (since >= RARE_MIN && rnd() < 0.5))) return 'guest';
  }
  const seen = (f: FormatId): number => {
    for (let i = before.length - 1; i >= 0; i--) if (before[i].format === f) return i;
    return -1;
  };
  const pool = COMMON.filter((f) => f !== last);
  const oldest = Math.min(...pool.map(seen));
  const fresh = pool.filter((f) => seen(f) === oldest);
  return fresh[Math.floor(rnd() * fresh.length)] || 'scene';
}

export const NAMES = [
  'Sam',
  'Mia',
  'Leo',
  'Nora',
  'Max',
  'Ruby',
  'Omar',
  'Ivy',
  'Jack',
  'Zoe',
  'Ben',
  'Ella',
];

export function pick<T>(a: T[], rnd: () => number = Math.random): T {
  return a[Math.floor(rnd() * a.length)];
}

// The forms a word may take in what the learner writes: plurals, past and -ing, with the usual
// spelling changes. Irregular forms are not guessed.
export function wordForms(word: string): string[] {
  const w = word.toLowerCase();
  const out = new Set([w, w + 's', w + 'es', w + 'ed', w + 'd', w + 'ing', w + "'s"]);
  if (w.endsWith('e')) out.add(w.slice(0, -1) + 'ing');
  if (/[^aeiou]y$/.test(w)) {
    out.add(w.slice(0, -1) + 'ies');
    out.add(w.slice(0, -1) + 'ied');
  }
  if (/[^aeiou][aeiou][bdgklmnprt]$/.test(w)) {
    const d = w + w.slice(-1);
    out.add(d + 'ed');
    out.add(d + 'ing');
  }
  return [...out];
}

export function tokens(text: string): string[] {
  return String(text || '')
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .split(/[^a-z']+/)
    .map((t) => t.replace(/^'+|'+$/g, ''))
    .filter(Boolean);
}

export function usedWord(word: string, text: string): boolean {
  const forms = new Set(wordForms(word));
  return tokens(text).some((t) => forms.has(t));
}

// A fix the learner can practise as a card: the one word the right version has where the wrong one
// had something else, and the right version with that word left out. Null when the fix is not a
// single word that `known` accepts (a word of the frequency list) or leaves too little around it.
export function fixGap(
  wrong: string,
  right: string,
  known: (w: string) => boolean,
): { word: string; sentence: string } | null {
  const had = new Set(tokens(wrong));
  const fresh = tokens(right).filter((t) => !had.has(t) && /^[a-z]+$/.test(t) && known(t));
  if (fresh.length !== 1) return null;
  const word = fresh[0];
  const re = new RegExp(`\\b${word}\\b`, 'i');
  if (!re.test(right)) return null;
  const sentence = right.replace(re, '___').trim();
  if (sentence.replace('___', '').replace(/[^A-Za-z]/g, '').length < 4) return null;
  return { word, sentence };
}

export const MAX_TURNS = 8; // the learner's lines, after which the character closes the scene

// whether a scene's title only says again what its kind does: a word of the kind's name, from its
// stem, shows up in it ("Двадцать вопросов с Эллой" under "20 вопросов")
export function titleRepeats(title: string, name: string): boolean {
  const stems = name
    .toLowerCase()
    .split(/[^a-zа-яё]+/)
    .filter((w) => w.length > 3)
    .map((w) => w.slice(0, 5));
  const words = title.toLowerCase().split(/[^a-zа-яё]+/);
  return !title.trim() || stems.some((s) => words.some((w) => w.startsWith(s)));
}
