import { LANG } from '../i18n';
import { BANK, S } from '../core/persist';
import { cachedMeaning } from '../services/translate';

// Cards and saved words carry the language their meanings are in. One without a mark is from
// before the interface had a choice, so it is Russian. Both sets stay in the bank: switching the
// language and back asks the model for nothing twice.

export const sameLang = (x: { lang?: string } | null | undefined): boolean =>
  !!x && (x.lang || 'ru') === LANG;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const cardsHere = (w: string): any[] => (BANK[w] || []).filter(sameLang);

// what a card's sentence means, or nothing when the card was written in the other language
export const sentenceMeaning = (c: { lang?: string; ru?: string }): string => (sameLang(c) && c.ru) || '';

// what a word means, from its card or the free dictionary, as far as it is already known
export const wordMeaning = (w: string): string => (cardsHere(w)[0] || {}).word_ru || cachedMeaning(w) || '';

export function saveWord(en: string, ru: string): void {
  if (S.words.find((x: { en: string }) => x.en.toLowerCase() === en.toLowerCase())) return;
  S.words.push({ en, ru, lang: LANG });
}
