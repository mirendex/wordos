import { ease, lean, leanFromGravity, wrap } from '../lib/tilt';

// in the New Year theme the snow is carried sideways the way the phone or tablet leans, held
// upright or sideways. The fall and the sway stay in CSS (styles/newyear.css); here only the
// sideways drift is kept, per layer, and set as a transform on that layer's holder in #snow, so
// each frame moves three elements and nothing else on the page is restyled. In the Android app the lean
// comes from the app's own sensor reading (TiltPlugin.java), since the web view's motion events
// don't reach the page on every phone; in a browser it comes from those events. The sensor is read
// only while the theme is on, the app is on screen and motion is welcome; without a sensor, or
// where it needs a permission, nothing changes and the snow falls straight as before

// tile width of each layer, so the drift can wrap round, and how fast it drifts at full lean in
// css px a second, four times as fast as it falls: nearer flakes fall faster and are carried faster
const LAYERS = [
  { name: 'far', tile: 300, speed: 24 },
  { name: 'mid', tile: 380, speed: 40 },
  { name: 'near', tile: 460, speed: 64 },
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
// once the orientation sensor has given a reading the accelerometer is needed only on a sideways
// screen, where the orientation sensor's left-right isn't the screen's
let oriented = false;

// the app's own sensor reading, where the page runs in the Android app
interface TiltNative {
  start(): Promise<{ sensor?: boolean }>;
  stop(): Promise<void>;
  addListener(event: 'lean', cb: (e: { deg?: number }) => void): Promise<unknown> | unknown;
}
function native(): TiltNative | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const P = (window as any).Capacitor && (window as any).Capacitor.Plugins;
  return P && P.Tilt && typeof P.Tilt.start === 'function' ? (P.Tilt as TiltNative) : null;
}
// 'native' once the app's sensor is known to work, 'web' once it is known not to
let source: 'native' | 'web' | null = null;
let nativeHooked = false;

// each layer's holder in #snow (index.html), which the drift moves sideways
function holders(): (HTMLElement | null)[] {
  return LAYERS.map((l) => document.querySelector<HTMLElement>(`#snow > .${l.name}`));
}

function webSupported(): boolean {
  if (typeof DeviceOrientationEvent === 'undefined') return false;
  // where the sensor needs a permission (iPhone) the snow keeps falling straight rather than ask
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return typeof (DeviceOrientationEvent as any).requestPermission !== 'function';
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
  const h = holders();
  LAYERS.forEach((l, i) => {
    at[i] = wrap(at[i] + speed * l.speed * dt, l.tile);
    const el = h[i];
    if (el) el.style.transform = `translate3d(${at[i].toFixed(2)}px, 0, 0)`;
  });
  // the loop runs only while the snow is drifting or still slowing down
  frame = speed !== 0 || want !== 0 ? requestAnimationFrame(step) : 0;
}

// deg is the screen's left-right lean in degrees, to the right positive
function follow(deg: number): void {
  document.documentElement.classList.add('tilt');
  want = lean(deg, 0);
  if (!frame && (want !== 0 || speed !== 0)) {
    last = 0;
    frame = requestAnimationFrame(step);
  }
}

function upright(): boolean {
  const a = ((angle() % 360) + 360) % 360;
  return a === 0 || a === 180;
}

function onOrient(e: DeviceOrientationEvent): void {
  if (e.gamma == null || !upright()) return;
  oriented = true;
  const a = ((angle() % 360) + 360) % 360;
  follow(a === 180 ? -e.gamma : e.gamma);
}

// phones without an orientation sensor still have an accelerometer, which feels which way is down;
// it also gives the lean of a sideways screen
function onMotion(e: DeviceMotionEvent): void {
  if (oriented && upright()) return;
  const a = e.accelerationIncludingGravity;
  const g = a && leanFromGravity(a.x, a.y, a.z, angle());
  if (g != null) follow(g);
}

function onNative(e: { deg?: number }): void {
  if (source === 'native' && listening && typeof e.deg === 'number') follow(e.deg);
}

function listenWeb(): void {
  window.addEventListener('deviceorientation', onOrient);
  window.addEventListener('devicemotion', onMotion);
}

function start(): void {
  listening = true;
  const n = native();
  if (!n || source === 'web') {
    if (webSupported()) listenWeb();
    return;
  }
  if (!nativeHooked) {
    nativeHooked = true;
    Promise.resolve(n.addListener('lean', onNative)).catch(() => {});
  }
  n.start()
    .then((r) => {
      if (r && r.sensor) {
        source = 'native';
        if (!listening) n.stop().catch(() => {});
        return;
      }
      throw new Error('no sensor');
    })
    .catch(() => {
      // the app's reading isn't there: fall back to the web view's own events
      source = 'web';
      if (listening && webSupported()) listenWeb();
    });
}

function stop(): void {
  if (listening) {
    window.removeEventListener('deviceorientation', onOrient);
    window.removeEventListener('devicemotion', onMotion);
    if (source === 'native')
      native()
        ?.stop()
        .catch(() => {});
  }
  listening = false;
  oriented = false;
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
  want = 0;
  speed = 0;
}

function reset(): void {
  document.documentElement.classList.remove('tilt');
  const h = holders();
  LAYERS.forEach((_, i) => {
    at[i] = 0;
    h[i]?.style.removeProperty('transform');
  });
}

function sync(): void {
  const on = season && !motion.matches;
  if (on && !document.hidden) {
    if (!listening) start();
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
