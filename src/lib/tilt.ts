// how the falling snow is carried sideways when the phone leans: the pure part, without the sensor
// or the page (ui/tilt.ts)

// leaning less than this does nothing, so a phone held a little crooked keeps the snow straight
const DEAD = 3;
// leaning this far or more carries the snow at full speed
const FULL = 40;

// how strongly the snow should go sideways, from -1 (full speed to the left) to 1 (to the right).
// gamma is the left-right lean from a deviceorientation event, in degrees; angle is the screen's
// rotation. gamma is the device's own left-right, which is the screen's only when it stands upright
// or upside down, so a sideways screen gives nothing here and its lean comes from leanFromGravity
export function lean(gamma: number | null | undefined, angle: number): number {
  if (gamma == null || !Number.isFinite(gamma)) return 0;
  const a = ((angle % 360) + 360) % 360;
  if (a !== 0 && a !== 180) return 0;
  const g = a === 180 ? -gamma : gamma;
  const past = Math.min(Math.max(Math.abs(g) - DEAD, 0), FULL - DEAD) / (FULL - DEAD);
  if (past === 0) return 0;
  // a small lean already shows, and the last degrees before full speed add little
  return Math.sign(g) * Math.sin((past * Math.PI) / 2);
}

// the left-right lean of the screen as shown, in degrees, worked out from the accelerometer's
// reading of gravity (devicemotion's accelerationIncludingGravity, in the device's own axes) and
// the screen's rotation, so it holds on a sideways phone or tablet too. Leaning to the right gives
// a positive angle. Null when the reading is missing or the device is being shaken too hard to tell
export function leanFromGravity(
  x: number | null | undefined,
  y: number | null | undefined,
  z: number | null | undefined,
  angle = 0,
): number | null {
  if (x == null || y == null || z == null) return null;
  const g = Math.hypot(x, y, z);
  if (!Number.isFinite(g) || g < 4 || g > 16) return null;
  // the device's x axis turned to the screen's, as Android turns it for the display's rotation
  const a = ((Math.round(angle / 90) % 4) + 4) % 4;
  const sx = a === 1 ? -y : a === 2 ? -x : a === 3 ? y : x;
  return (Math.asin(Math.max(-1, Math.min(1, -sx / g))) * 180) / Math.PI;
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
