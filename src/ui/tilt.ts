import { ease, lean, leanFromGravity, wrap } from '../lib/tilt';

// in the New Year theme the snow is carried sideways the way the phone leans. The fall and the
// sway stay in CSS (styles/newyear.css); here only the sideways drift is kept, per layer, in
// --ny-drift-* on the desktop. The sensor is listened to only while the theme is on, the app is on
// screen and motion is welcome; without a sensor, or where it needs a permission, nothing changes
// and the snow falls straight as before

// tile width of each layer, so the drift can wrap round, and how fast it drifts at full lean in
// css px a second, four times as fast as it falls: nearer flakes fall faster and are carried faster
const LAYERS = [
  { name: '--ny-drift-far', tile: 300, speed: 24 },
  { name: '--ny-drift-mid', tile: 380, speed: 40 },
  { name: '--ny-drift-near', tile: 460, speed: 64 },
];
// seconds the drift takes to catch up with the lean, so it speeds up and slows down softly
const TAU = 0.6;

const motion = matchMedia('(prefers-reduced-motion: reduce)');
let season = false;
let listening = false;
let installed = false;
let want = 0;
let speed = 0;
const at = LAYERS.map(() => 0);
let frame = 0;
let last = 0;
// once the orientation sensor has given a reading the accelerometer is no longer needed
let oriented = false;

function supported(): boolean {
  if (typeof DeviceOrientationEvent === 'undefined') return false;
  // where the sensor needs a permission (iPhone) the snow keeps falling straight rather than ask
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') return false;
  // the sway has to be a registered property for the drift to be added to it
  return typeof CSS !== 'undefined' && typeof CSS.registerProperty === 'function';
}

function angle(): number {
  if (screen.orientation) return screen.orientation.angle;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return Number((window as any).orientation) || 0;
}

function step(t: number): void {
  const dt = last ? Math.min((t - last) / 1000, 0.1) : 0;
  last = t;
  speed = ease(speed, want, dt, TAU);
  if (want === 0 && Math.abs(speed) < 0.002) speed = 0;
  const desk = document.getElementById('desk');
  LAYERS.forEach((l, i) => {
    at[i] = wrap(at[i] + speed * l.speed * dt, l.tile);
    desk?.style.setProperty(l.name, `${at[i].toFixed(2)}px`);
  });
  // the loop runs only while the snow is drifting or still slowing down
  frame = speed !== 0 || want !== 0 ? requestAnimationFrame(step) : 0;
}

// gamma is the left-right lean in degrees, to the right positive
function follow(gamma: number): void {
  document.documentElement.classList.add('tilt');
  want = lean(gamma, angle());
  if (!frame && (want !== 0 || speed !== 0)) {
    last = 0;
    frame = requestAnimationFrame(step);
  }
}

function onOrient(e: DeviceOrientationEvent): void {
  if (e.gamma == null) return;
  oriented = true;
  follow(e.gamma);
}

// phones without an orientation sensor still have an accelerometer, which feels which way is down
function onMotion(e: DeviceMotionEvent): void {
  if (oriented) return;
  const a = e.accelerationIncludingGravity;
  const g = a && leanFromGravity(a.x, a.y, a.z);
  if (g != null) follow(g);
}

function stop(): void {
  if (listening) {
    window.removeEventListener('deviceorientation', onOrient);
    window.removeEventListener('devicemotion', onMotion);
  }
  listening = false;
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
  want = 0;
  speed = 0;
}

function reset(): void {
  document.documentElement.classList.remove('tilt');
  const desk = document.getElementById('desk');
  LAYERS.forEach((l, i) => {
    at[i] = 0;
    desk?.style.removeProperty(l.name);
  });
}

function sync(): void {
  const on = season && !motion.matches && supported();
  if (on && !document.hidden) {
    if (!listening) {
      window.addEventListener('deviceorientation', onOrient);
      window.addEventListener('devicemotion', onMotion);
    }
    listening = true;
    return;
  }
  // away from the screen the snow keeps where it drifted to and starts from rest on return
  stop();
  if (!on) reset();
}

// turned on and off together with the theme (ui/season.ts)
export function setTilt(on: boolean): void {
  season = on;
  if (!installed) {
    installed = true;
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', sync);
  }
  sync();
}
