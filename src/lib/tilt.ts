// how the falling snow is carried sideways when the phone leans: the pure part, without the sensor
// or the page (ui/tilt.ts)

// leaning less than this does nothing, so a phone held a little crooked keeps the snow straight
const DEAD = 5;
// leaning this far or more carries the snow at full speed
const FULL = 65;

// how strongly the snow should go sideways, from -1 (full speed to the left) to 1 (to the right).
// gamma is the left-right lean from a deviceorientation event, in degrees; angle is the screen's
// rotation. Only the upright and upside-down portrait screens drift, a sideways screen never does
export function lean(gamma: number | null | undefined, angle: number): number {
  if (gamma == null || !Number.isFinite(gamma)) return 0;
  const a = ((angle % 360) + 360) % 360;
  if (a !== 0 && a !== 180) return 0;
  const g = a === 180 ? -gamma : gamma;
  const past = Math.min(Math.max(Math.abs(g) - DEAD, 0), FULL - DEAD) / (FULL - DEAD);
  if (past === 0) return 0;
  // eases in, so the first degrees past the dead zone only nudge the snow
  return Math.sign(g) * (1 - Math.cos((past * Math.PI) / 2));
}

// eases the current speed toward the wanted one over about tau seconds, whatever the frame rate,
// so the sensor's jitter and a sudden turn of the phone never jerk the snow
export function ease(now: number, want: number, dt: number, tau: number): number {
  if (dt <= 0) return now;
  return want + (now - want) * Math.exp(-dt / tau);
}

// keeps a layer's offset within one tile, where the pattern repeats
export function wrap(x: number, tile: number): number {
  return ((x % tile) + tile) % tile;
}
