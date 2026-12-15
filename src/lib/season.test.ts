import { describe, expect, it } from 'vitest';
import { isNewYear } from './season';

// local dates, the way the device sees them
const at = (y: number, m: number, d: number, h = 12, min = 0) => new Date(y, m - 1, d, h, min);

describe('isNewYear', () => {
  it('starts on 15 December at midnight', () => {
    expect(isNewYear(at(2026, 12, 14, 23, 59))).toBe(false);
    expect(isNewYear(at(2026, 12, 15, 0, 0))).toBe(true);
  });
  it('stays on over the turn of the year', () => {
    expect(isNewYear(at(2026, 12, 31, 23, 59))).toBe(true);
    expect(isNewYear(at(2027, 1, 1, 0, 0))).toBe(true);
  });
  it('ends after the whole of 10 January', () => {
    expect(isNewYear(at(2027, 1, 10, 23, 59))).toBe(true);
    expect(isNewYear(at(2027, 1, 11, 0, 0))).toBe(false);
  });
  it('is off the rest of the year', () => {
    expect(isNewYear(at(2027, 2, 1))).toBe(false);
    expect(isNewYear(at(2027, 6, 15))).toBe(false);
    expect(isNewYear(at(2027, 11, 30))).toBe(false);
  });
  it('comes back the next winter', () => {
    expect(isNewYear(at(2027, 12, 20))).toBe(true);
  });
});
