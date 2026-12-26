import { describe, expect, it } from 'vitest';
import { firstSense, hideWord, meaningOf, wordMeaningOf } from './meaning';

describe('meaningOf', () => {
  it('reads both names the model gives it', () => {
    expect(meaningOf({ ru: 'перевод' })).toBe('перевод');
    expect(meaningOf({ meaning: 'said simply' })).toBe('said simply');
    expect(wordMeaningOf({ word_meaning: 'hard work' })).toBe('hard work');
    expect(meaningOf(null)).toBe('');
  });
});

describe('hideWord', () => {
  it('takes the answer and its forms out of its own clue', () => {
    expect(hideWord('to worry about things', 'worry')).toBe('to … about things');
    expect(hideWord('He worried. Worries grow.', 'worry')).toBe('He …. … grow.');
  });

  it('leaves other words alone', () => {
    expect(hideWord('a catalogue of cats', 'cat')).toBe('a catalogue of …');
    expect(hideWord('the paper with the price', 'the bill')).toBe('the paper with the price');
  });

  it('takes out a phrase as a whole', () => {
    expect(hideWord('ask for the bill', 'the bill')).toBe('ask for …');
  });
});

describe('firstSense', () => {
  const entry = (...defs: string[]) => [
    { meanings: [{ definitions: defs.map((definition) => ({ definition })) }] },
  ];

  it('takes the first definition short enough for a line', () => {
    expect(firstSense(entry('x'.repeat(120), 'A large body of water.', 'Another.'))).toBe(
      'A large body of water',
    );
  });

  it('cuts a long one at a word', () => {
    const s = firstSense(entry('one two three four five six'), 11);
    expect(s).toBe('one two…');
  });

  it('gives nothing for an entry it cannot read', () => {
    expect(firstSense({ title: 'No Definitions Found' })).toBe('');
    expect(firstSense([{ meanings: [] }])).toBe('');
  });
});
