import { LANG } from '../i18n';
import { S, save } from '../core/persist';
import { firstSense, hideWord } from '../lib/meaning';

// What single words mean, without the model and its key: a translation from MyMemory in the Russian
// interface, a definition from the Free Dictionary in the English one. Each has its own cache.

const cache = (): Record<string, string> => (LANG === 'ru' ? S.mt : S.defs);

// undefined when the word was never looked up, '' when there is nothing on it
export const cachedMeaning = (w: string): string | undefined => cache()[w];

async function translation(w: string): Promise<string> {
  const res = await fetch(
    'https://api.mymemory.translated.net/get?q=' + encodeURIComponent(w) + '&langpair=en|ru',
  );
  const d = await res.json();
  return d && d.responseData && d.responseData.translatedText
    ? String(d.responseData.translatedText).trim()
    : '';
}

async function definition(w: string): Promise<string> {
  const res = await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(w));
  if (res.status === 404) return '';
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return hideWord(firstSense(await res.json()), w);
}

export async function fetchMeaning(w: string): Promise<string> {
  const known = cache();
  if (known[w] !== undefined) return known[w];
  try {
    const t = await (LANG === 'ru' ? translation(w) : definition(w));
    known[w] = t;
    save();
    return t;
  } catch {
    return '';
  }
}
