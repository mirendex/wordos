import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setLang } from '../i18n';
import { cardsHere, saveWord, sentenceMeaning, wordMeaning } from './bank';
import { fetchBatch, needWords } from './cards';

// the store, the model and the screen are stand-ins
const mocks = vi.hoisted(() => ({
  S: {} as Record<string, unknown>,
  BANK: {} as Record<string, unknown[]>,
  ask: vi.fn(),
}));
vi.mock('../core/persist', () => ({
  S: mocks.S,
  BANK: mocks.BANK,
  save: () => undefined,
  scheduleBankSave: () => undefined,
}));
vi.mock('../core/paint', () => ({ paint: () => undefined }));
vi.mock('../services/llm', () => ({ ask: mocks.ask }));
vi.mock('../platform/speech', () => ({ speak: () => undefined }));
vi.mock('../ui/windows', () => ({ winByApp: () => null }));

const old = { sentence: 'I ___ you.', ru: 'Я тебя слышу.', word_ru: 'слышать' };

beforeEach(() => {
  Object.keys(mocks.BANK).forEach((k) => delete mocks.BANK[k]);
  mocks.ask.mockReset();
  Object.assign(mocks.S, { words: [], mt: {}, defs: {}, vocab: {}, level: 40 });
});
afterEach(() => setLang('ru'));

describe('cards of two languages', () => {
  it('takes a card from before the choice as a Russian one', () => {
    mocks.BANK.hear = [old];
    expect(cardsHere('hear')).toEqual([old]);
    expect(wordMeaning('hear')).toBe('слышать');
    setLang('en');
    expect(cardsHere('hear')).toEqual([]);
    expect(sentenceMeaning(old)).toBe('');
    expect(wordMeaning('hear')).toBe('');
  });

  it('writes an English card beside the Russian one and keeps the answer out of its clues', async () => {
    mocks.BANK.hear = [old];
    setLang('en');
    mocks.ask.mockResolvedValueOnce({
      cards: [
        {
          w: 'hear',
          sentence: 'Can you ___ me?',
          meaning: 'Do you hear my voice?',
          word_meaning: 'get a sound',
        },
      ],
    });
    expect(await fetchBatch(['hear'])).toBe(1);
    expect(mocks.ask.mock.calls[0][0]).not.toMatch(/[а-яё]/i);
    expect(cardsHere('hear')).toHaveLength(1);
    expect(sentenceMeaning(cardsHere('hear')[0])).toBe('Do you … my voice?');
    setLang('ru');
    expect(cardsHere('hear')).toEqual([old]);
  });

  it('asks for a word again only when it has no card in this language', () => {
    mocks.S.vocab = { srs: { hear: { b: 1, due: '2020-01-01' } } };
    mocks.BANK.hear = [old];
    expect(needWords(20, 0)).toEqual([]);
    setLang('en');
    expect(needWords(20, 0)).toEqual(['hear']);
  });

  it('marks a saved word with the language of its meaning, once', () => {
    setLang('en');
    saveWord('Lake', 'water with land around it');
    saveWord('lake', 'again');
    expect(mocks.S.words).toEqual([{ en: 'Lake', ru: 'water with land around it', lang: 'en' }]);
  });
});
