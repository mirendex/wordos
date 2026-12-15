import { describe, expect, it } from 'vitest';
import { openBox } from './winbox';

describe('openBox', () => {
  it('keeps the usual window on a computer', () => {
    expect(openBox(1440, 900, 0, false)).toEqual({ x: 40, y: 24, w: 480, h: 460 });
    expect(openBox(1440, 900, 1, false)).toEqual({ x: 66, y: 46, w: 480, h: 460 });
    expect(openBox(1440, 900, 0, false, true).h).toBe(320);
  });
  it('opens a larger window nearer the middle of a tablet', () => {
    const b = openBox(1280, 800, 0, true);
    expect(b.w).toBe(760);
    expect(b.h).toBe(624);
    expect(b.x + b.w / 2).toBeGreaterThan(400);
    expect(b.x + b.w / 2).toBeLessThan(880);
  });
  it('fits a tablet held upright', () => {
    const b = openBox(800, 1280, 0, true);
    expect(b.w).toBe(496);
    expect(b.x).toBeGreaterThanOrEqual(0);
    expect(b.x + b.w).toBeLessThanOrEqual(800);
    expect(b.y + b.h).toBeLessThanOrEqual(1280);
  });
  it('never opens past the screen, however many windows are open', () => {
    for (let n = 0; n < 20; n++) {
      for (const [vw, vh, t] of [
        [1280, 800, true],
        [800, 1280, true],
        [900, 420, true],
        [800, 500, false],
      ] as const) {
        const b = openBox(vw, vh, n, t);
        expect(b.x).toBeGreaterThanOrEqual(0);
        expect(b.y).toBeGreaterThanOrEqual(0);
        expect(b.x + b.w).toBeLessThanOrEqual(vw);
        expect(b.y + b.h).toBeLessThanOrEqual(vh);
      }
    }
  });
});
