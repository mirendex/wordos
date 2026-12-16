import { SNOW_LAYERS } from './snowtiles';

// the falling snow of the New Year look (styles/newyear.css), drawn on one canvas the size of the
// desktop. Each layer's tile is drawn once into a small picture of its own, and every frame the
// canvas is cleared and the tiles are laid over it again, moved down by the fall and sideways by
// the sway and the lean (ui/tilt.ts). As three tall moving pictures the snow kept a lot of the
// phone's graphics memory busy, and windows redrawn after a tap could wait for it

// canvas pixels to a css px: two is sharp enough for flakes of 2 css px and keeps the canvas small
// on phones with denser screens
const MAX_SCALE = 2;
// the art pixel of the tiles in css px
const ART = 2;

const motion = matchMedia('(prefers-reduced-motion: reduce)');
const drift = SNOW_LAYERS.map(() => 0);
let on = false;
let installed = false;
let frame = 0;
let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let scale = 1;
let tiles: HTMLCanvasElement[] = [];
let tilesScale = 0;
// the snow's own clock in seconds, kept still while the app is away from the screen
let clock = 0;
let last = 0;

// the sideways drift of layer i in css px, from the phone's lean
export function setDrift(i: number, px: number): void {
  drift[i] = px;
}

function makeTiles(): void {
  tiles = SNOW_LAYERS.map((l) => {
    const t = document.createElement('canvas');
    t.width = Math.round(l.w * ART * scale);
    t.height = Math.round(l.h * ART * scale);
    const c = t.getContext('2d');
    if (c) {
      c.fillStyle = l.fill;
      const s = ART * scale;
      for (let k = 0; k < l.px.length; k += 3) {
        c.globalAlpha = l.px[k + 2];
        c.fillRect(Math.round(l.px[k] * s), Math.round(l.px[k + 1] * s), Math.ceil(s), Math.ceil(s));
      }
    }
    return t;
  });
  tilesScale = scale;
}

// the canvas follows the desktop's size; true when there is something to draw on
function fit(): boolean {
  if (!canvas) canvas = document.getElementById('snow') as HTMLCanvasElement | null;
  if (!canvas) return false;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w || !h) return false;
  scale = Math.min(window.devicePixelRatio || 1, MAX_SCALE);
  const cw = Math.round(w * scale);
  const ch = Math.round(h * scale);
  if (canvas.width !== cw || canvas.height !== ch) {
    canvas.width = cw;
    canvas.height = ch;
    ctx = null;
  }
  if (!ctx) {
    ctx = canvas.getContext('2d');
    if (ctx) ctx.imageSmoothingEnabled = false;
  }
  if (tilesScale !== scale) makeTiles();
  return !!ctx;
}

function mod(a: number, b: number): number {
  return ((a % b) + b) % b;
}

function draw(): void {
  if (!fit() || !canvas || !ctx) return;
  const c = ctx;
  const W = canvas.width;
  const H = canvas.height;
  c.clearRect(0, 0, W, H);
  SNOW_LAYERS.forEach((l, i) => {
    const tile = tiles[i];
    const tw = tile.width;
    const th = tile.height;
    if (!tw || !th) return;
    // the sway eases from one side to the other and back, as the look's own sway did
    const sway = -l.sway * Math.cos((Math.PI * clock) / l.swayT);
    const x0 = mod(Math.round((l.x + sway + drift[i]) * scale), tw) - tw;
    const y0 = mod(Math.round((l.y + clock * l.speed) * scale), th) - th;
    for (let y = y0; y < H; y += th) for (let x = x0; x < W; x += tw) c.drawImage(tile, x, y);
  });
}

function step(t: number): void {
  if (last) clock += Math.min((t - last) / 1000, 0.1);
  last = t;
  draw();
  frame = requestAnimationFrame(step);
}

function sync(): void {
  const run = on && !document.hidden && !motion.matches;
  if (run && !frame) {
    last = 0;
    frame = requestAnimationFrame(step);
  } else if (!run && frame) {
    cancelAnimationFrame(frame);
    frame = 0;
  }
  // without motion the snow stands still, drawn once and again when the desktop changes size
  if (on && motion.matches) draw();
}

// turned on and off together with the theme (ui/season.ts)
export function setSnow(next: boolean): void {
  on = next;
  if (!installed) {
    installed = true;
    document.addEventListener('visibilitychange', sync);
    motion.addEventListener('change', sync);
    window.addEventListener('resize', () => {
      if (on && !frame) draw();
    });
  }
  if (!on && ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
  sync();
}
