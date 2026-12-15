import { describe, expect, it } from 'vitest';
import { ease, lean, leanFromGravity, wrap } from './tilt';

describe('lean', () => {
  it('does nothing while the phone is held about straight', () => {
    expect(lean(0, 0)).toBe(0);
    expect(lean(2.9, 0)).toBe(0);
    expect(lean(-3, 0)).toBe(0);
  });
  it('follows the side the phone leans to', () => {
    expect(lean(30, 0)).toBeGreaterThan(0);
    expect(lean(-30, 0)).toBeLessThan(0);
    expect(lean(-30, 0)).toBeCloseTo(-lean(30, 0));
  });
  it('grows with the lean and stops growing at full speed', () => {
    expect(lean(10, 0)).toBeLessThan(lean(25, 0));
    expect(lean(40, 0)).toBeCloseTo(1);
    expect(lean(89, 0)).toBeCloseTo(1);
  });
  it('shows plainly at the lean a phone is usually held at', () => {
    expect(lean(15, 0)).toBeGreaterThan(0.4);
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

describe('leanFromGravity', () => {
  it('reads a phone held straight up as no lean', () => {
    expect(leanFromGravity(0, 9.81, 0)).toBeCloseTo(0);
  });
  it('reads the right edge down as a lean to the right', () => {
    const a = (30 * Math.PI) / 180;
    expect(leanFromGravity(-9.81 * Math.sin(a), 9.81 * Math.cos(a), 0)).toBeCloseTo(30);
    expect(leanFromGravity(9.81 * Math.sin(a), 9.81 * Math.cos(a), 0)).toBeCloseTo(-30);
  });
  it('reads the lean of the screen as shown when it is turned sideways or upside down', () => {
    const a = (30 * Math.PI) / 180;
    const s = 9.81 * Math.sin(a);
    const c = 9.81 * Math.cos(a);
    // turned a quarter to the left (landscape): the screen's right edge is the device's bottom
    expect(leanFromGravity(0, s, c, 90)).toBeCloseTo(30);
    expect(leanFromGravity(0, -s, c, 90)).toBeCloseTo(-30);
    // turned a quarter to the right: the screen's right edge is the device's top
    expect(leanFromGravity(0, -s, c, 270)).toBeCloseTo(30);
    expect(leanFromGravity(0, -s, c, -90)).toBeCloseTo(30);
    // upside down
    expect(leanFromGravity(s, -c, 0, 180)).toBeCloseTo(30);
    // lying flat on a table it leans nowhere
    expect(leanFromGravity(0, 0, 9.81, 90)).toBeCloseTo(0);
  });
  it('gives nothing without a reading or while the phone is shaken', () => {
    expect(leanFromGravity(null, 9.81, 0)).toBeNull();
    expect(leanFromGravity(0, 0, 0)).toBeNull();
    expect(leanFromGravity(0, 30, 0)).toBeNull();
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
