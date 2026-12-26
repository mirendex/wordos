import { wordForms } from './talk';

// The learner's side of what the model writes: a translation in the Russian interface, simple
// English in the English one. The app keeps it in `ru` (a sentence or a line) and `word_ru` (a
// word), as it always has; asked in English the model calls the same two `meaning` and
// `word_meaning`, so that nothing in the request hints at Russian.
interface Said {
  ru?: unknown;
  meaning?: unknown;
  word_ru?: unknown;
  word_meaning?: unknown;
}

export const meaningOf = (o: Said | null | undefined): string => String((o && (o.ru || o.meaning)) || '');

export const wordMeaningOf = (o: Said | null | undefined): string =>
  String((o && (o.word_ru || o.word_meaning)) || '');

// an explanation in English is also the clue to its word, so the word must not stand in it
export function hideWord(text: string, word: string): string {
  const w = word.trim().toLowerCase();
  if (!text || !/^[a-z' -]+$/.test(w)) return text;
  const forms = w.indexOf(' ') < 0 ? wordForms(w) : [w];
  const re = new RegExp(`\\b(?:${forms.sort((a, b) => b.length - a.length).join('|')})\\b`, 'gi');
  return text.replace(re, '…');
}

// the first sense of an entry of the Free Dictionary (dictionaryapi.dev), cut down to a line
export function firstSense(entry: unknown, max = 90): string {
  const e = (Array.isArray(entry) ? entry[0] : null) as {
    meanings?: { definitions?: { definition?: string }[] }[];
  } | null;
  const defs = (e?.meanings?.[0]?.definitions || [])
    .map((d) => String((d && d.definition) || '').trim())
    .filter(Boolean)
    .slice(0, 3);
  const s = (defs.find((d) => d.length <= max) || defs[0] || '').replace(/\.$/, '');
  if (s.length <= max) return s;
  return s.slice(0, max).replace(/[\s,;:]+\S*$/, '') + '…';
}
