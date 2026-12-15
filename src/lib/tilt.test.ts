import { describe, expect, it } from 'vitest';
import { ease, lean, wrap } from './tilt';

describe('lean', () => {
  it('does nothing while the phone is held about straight', () => {
    expect(lean(0, 0)).toBe(0);
    expect(lean(4.9, 0)).toBe(0);
    expect(lean(-5, 0)).toBe(0);
  });
  it('follows the side the phone leans to', () => {
    expect(lean(30, 0)).toBeGreaterThan(0);
    expect(lean(-30, 0)).toBeLessThan(0);
    expect(lean(-30, 0)).toBeCloseTo(-lean(30, 0));
  });
  it('grows with the lean and stops growing at full speed', () => {
    expect(lean(20, 0)).toBeLessThan(lean(40, 0));
    expect(lean(65, 0)).toBeCloseTo(1);
    expect(lean(89, 0)).toBeCloseTo(1);
  });
  it('turns round on an upside-down screen', () => {
    expect(lean(30, 180)).toBeCloseTo(-lean(30, 0));
  });
  it('never drifts on a sideways screen or without a reading', () => {
    expect(lean(30, 90)).toBe(0);
    expect(lean(30, 270)).toBe(0);
    expect(lean(30, -90)).toBe(0);
    expect(lean(null, 0)).toBe(0);
    expect(lean(undefined, 0)).toBe(0);
    expect(lean(NaN, 0)).toBe(0);
  });
});

describe('ease', () => {
  it('moves part of the way and never past the wanted speed', () => {
    const v = ease(0, 1, 0.1, 0.5);
    expect(v).toBeGreaterThan(0);
    expect(v).toBeLessThan(1);
  });
  it('ends up the same whatever the frame rate', () => {
    let slow = 0;
    let fast = 0;
    for (let i = 0; i < 30; i++) slow = ease(slow, 1, 1 / 30, 0.5);
    for (let i = 0; i < 120; i++) fast = ease(fast, 1, 1 / 120, 0.5);
    expect(slow).toBeCloseTo(fast, 10);
  });
  it('stays put when no time has passed', () => {
    expect(ease(0.3, 1, 0, 0.5)).toBe(0.3);
  });
});

describe('wrap', () => {
  it('keeps an offset within one tile', () => {
    expect(wrap(0, 300)).toBe(0);
    expect(wrap(310, 300)).toBe(10);
    expect(wrap(-10, 300)).toBe(290);
    expect(wrap(-610, 300)).toBe(290);
  });
});
