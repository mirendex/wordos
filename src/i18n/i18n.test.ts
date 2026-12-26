import { afterEach, describe, expect, it } from 'vitest';
import { FORMATS, FormatId } from '../lib/talk';
import { en } from './en';
import { LANG, setLang, startLang, T, Texts } from './index';
import { ru } from './ru';

const CYRILLIC = /[а-яё]/i;

// every text of a language as [path, text]; a function is called with stand-ins, so that the words
// around its values are looked at too
function texts(x: unknown, path = ''): [string, string][] {
  if (typeof x === 'string') return [[path, x]];
  if (typeof x === 'function') {
    const any = new Proxy({} as Record<string, unknown>, {
      get: (_t, k) => (k === 'targets' ? ['word'] : k === Symbol.toPrimitive ? () => 'x' : 'x'),
    });
    const calls = [
      [2, 2, 2, 2],
      [1, 1, 1, 1],
      ['x', 'x', 'x', 'x'],
      [any, any, any, any],
      ['x', ['word'], 'x', 'x', 'x'],
      [['word'], 'x', 'x'],
    ];
    const out: [string, string][] = [];
    calls.forEach((args) => {
      try {
        out.push([path + '()', String((x as (...a: unknown[]) => unknown)(...args))]);
      } catch {
        /* not the arguments this one takes */
      }
    });
    return out;
  }
  if (x && typeof x === 'object')
    return Object.entries(x).flatMap(([k, v]) => texts(v, path ? path + '.' + k : k));
  return [];
}

const shape = (x: unknown): unknown => {
  if (Array.isArray(x)) return x.length;
  if (x && typeof x === 'object')
    return Object.fromEntries(
      Object.entries(x)
        .map(([k, v]) => [k, shape(v)] as const)
        .sort((a, b) => a[0].localeCompare(b[0])),
    );
  return typeof x;
};

describe('the texts', () => {
  it('have the same keys and lists in both languages', () => {
    expect(shape(en)).toEqual(shape(ru));
  });

  it('leave no Russian in the English interface, the requests to the model included', () => {
    expect(texts(en).filter(([, t]) => CYRILLIC.test(t))).toEqual([]);
  });

  it('look at every text: a function no stand-in fits would hide its words', () => {
    const functions = (x: unknown): number =>
      typeof x === 'function'
        ? 1
        : x && typeof x === 'object'
          ? Object.values(x).reduce((a, v) => a + functions(v), 0)
          : 0;
    const seen = new Set(
      texts(en)
        .filter(([p]) => p.endsWith('()'))
        .map(([p]) => p),
    );
    expect(seen.size).toBe(functions(en));
  });

  it('name every kind of talk', () => {
    (Object.keys(FORMATS) as FormatId[]).forEach((f) => {
      [ru, en].forEach((t: Texts) => expect(t.talk.formats[f].name && t.talk.formats[f].brief).toBeTruthy());
    });
  });

  it('count in English', () => {
    expect(en.vocab.writing(1)).toBe('writing examples for 1 word');
    expect(en.vocab.writing(6)).toBe('writing examples for 6 words');
    expect(en.today.daysAgo(1)).toBe('last done 1 day ago');
  });
});

describe('startLang', () => {
  it('keeps the language that was chosen', () => {
    expect(startLang('en', true, ['ru-RU'])).toBe('en');
    expect(startLang('ru', false, ['en-US'])).toBe('ru');
  });

  it('leaves Russian to those who used the app before it had a choice', () => {
    expect(startLang(undefined, true, ['en-US'])).toBe('ru');
  });

  it('follows the phone the first time', () => {
    expect(startLang(undefined, false, ['ru-KZ', 'en-US'])).toBe('ru');
    expect(startLang(undefined, false, ['kk-KZ', 'ru-KZ'])).toBe('ru');
    expect(startLang(undefined, false, ['en-US'])).toBe('en');
    expect(startLang(undefined, false, [])).toBe('en');
  });
});

describe('setLang', () => {
  afterEach(() => setLang('ru'));

  it('switches the texts for everyone who reads them', () => {
    expect(T.common.next).toBe('Дальше');
    setLang('en');
    expect(LANG).toBe('en');
    expect(T.common.next).toBe('Next');
  });
});
