import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

// the brand colour: the desktop the app itself is drawn on, so launcher icon and app
// follow each other without a jump
const DESK = '#3B3560';

// the logo is the app's own window, drawn as pixel art: a thin red title bar with a button,
// a paper body saying "En", and the desktop's arrow pointer resting on its corner. It's kept as
// a pixel map and only ever scaled by whole numbers, so every stroke stays the same width at
// every size
const LOGO = `
KKKKKKKKKKKKKKKKKKKKKKKK...
KRRRRRRRRRRRRRRRRRRbbbRK...
KRRRRRRRRRRRRRRRRRRbbbRK...
KRRRRRRRRRRRRRRRRRRbbbRK...
KKKKKKKKKKKKKKKKKKKKKKKK...
KPPPPPPPPPPPPPPPPPPPPPPK...
KPPPPPPPPPPPPPPPPPPPPPPK...
KPPPKKKKKKPPPPPPPPPPPPPK...
KPPPKKPPPPPPPPPPPPPPPPPK...
KPPPKKPPPPPPPPPPPPPPPPPK...
KPPPKKKKKPPPKKPKKKPPPPPK...
KPPPKKPPPPPPKKKPPKKPPPPK...
KPPPKKPPPPPPKKPPPKKPPPPK...
KPPPKKPPPPPPKKPPPKKPPPPK...
KPPPKKPPPPPPKKPPPKKPPPPK...
KPPPKKKKKKPPKKPPPKKPKPPK...
KPPPPPPPPPPPPPPPPPPPKKPK...
KPPPPPPPPPPPPPPPPPPPKWKK...
KPPPPPPPPPPPPPPPPPPPKWWK...
KPPPPPPPPPPPPPPPPPPPKWWWK..
KPPPPPPPPPPPPPPPPPPPKWWWWK.
KKKKKKKKKKKKKKKKKKKKKWWWWWK
....................KWWKKKK
....................KWK....
....................KK.....
`
  .trim()
  .split('\n');

const PALETTE = {
  K: '#16151A', // ink: frame and lettering
  R: '#C1432C', // title bar
  b: '#EDE7D8', // title bar button
  P: '#EDE7D8', // window body
  W: '#FFFFFF', // pointer
};

// the themed (monochrome) icon has no colours to tell parts apart, so the title bar, the body
// and the pointer stay solid, and the ink — frame and lettering — becomes the gaps
const MONO = 'RbPW';

const W = LOGO[0].length;

// farthest corner of any drawn pixel from the centre, in pixels of the map
const reach = (map) => {
  const w = Math.max(...map.map((r) => r.length));
  return Math.max(
    ...map.flatMap((row, y) =>
      [...row].flatMap((c, x) =>
        c === '.'
          ? []
          : [0, 1].flatMap((dx) => [0, 1].map((dy) => Math.hypot(x + dx - w / 2, y + dy - map.length / 2))),
      ),
    ),
  );
};

// draw the map centred in a `size` px square, scaled by the largest whole number that keeps
// its reach within `radius` px
function place(size, radius, fill, map = LOGO) {
  const w = Math.max(...map.map((r) => r.length));
  const k = Math.max(1, Math.floor(radius / reach(map)));
  const x0 = Math.round((size - w * k) / 2);
  const y0 = Math.round((size - map.length * k) / 2);
  let out = '';
  map.forEach((row, y) => {
    for (let x = 0; x < row.length;) {
      const c = row[x];
      let n = 1;
      while (row[x + n] === c) n++;
      const colour = fill(c);
      if (c !== '.' && colour)
        out += `<rect x="${x0 + x * k}" y="${y0 + y * k}" width="${n * k}" height="${k}" fill="${colour}"/>`;
      x += n;
    }
  });
  return out;
}

// The New Year icon, from 15 December to 10 January (src/lib/season.ts): the logo on the season's
// night blue, with snow heaped over the window's bottom edge and a small snowman beside it, the same
// as the launch screen draws them (src/ui/snowcap.ts). The app switches to it by itself
// (SeasonIconPlugin.java)
const NEW_YEAR_DESK = '#1F2B52';
const SNOW = `
...KKK....................
...KKK....................
..KKKKK...................
...SSS....................
..SKSKS...................
..SSOSS...................
...CCC....................
..SSSSS...................
.SSSKSSS..................
.SSSSSSS..................
.SSSKSSSKKKKK.............
..SSSSSKSSSSSKK.....KKKK..
KKSSSSSSSSSSSSSKKKKKSSSSKK
SSSSSSSSSSSSSSSSSSSSSSSSSS
hhhhhhhhhhhhhhhhhhhhhhhhhh
`
  .trim()
  .split('\n');
const SNOW_AT = [-8, 8]; // from the window's top left corner
Object.assign(PALETTE, {
  S: '#FFFFFF', // snow
  h: '#B8C6DC', // snow in its own shadow
  O: '#F08A2A', // the snowman's nose
  C: '#D9462F', // and scarf
});
// the snow lies over the window's bottom edge, left of the pointer
const SNOWY = (() => {
  const left = -SNOW_AT[0];
  const cols = left + W;
  const map = LOGO.map((row) => [...('.'.repeat(left) + row.padEnd(W, '.'))]);
  SNOW.forEach((row, j) =>
    [...row].forEach((c, i) => {
      const x = left + SNOW_AT[0] + i;
      const y = SNOW_AT[1] + j;
      if (c !== '.') map[y][x] = c;
    }),
  );
  return map.map((r) => r.join('').padEnd(cols, '.'));
})();
const MONO_NEW_YEAR = MONO + 'ShOC';

const colour = (c) => PALETTE[c];
const mono = (c) => (MONO.includes(c) ? '#fff' : null);
const monoNewYear = (c) => (MONO_NEW_YEAR.includes(c) ? '#fff' : null);

// one proportion everywhere: an adaptive icon is a 108dp canvas of which launchers show the
// inner 72dp, and the logo reaches 33dp out, so it spans the same share of every icon shape
const SHARE = 33 / 72;
// legacy and round icons draw their own shape, inset by 1/34 of the canvas like the system's
const INSET = 1 / 34;

const svg = (size, view, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${view}" shape-rendering="crispEdges">${body}</svg>`;

const px = (s, body) => svg(s, `0 0 ${s} ${s}`, body);

const square = (s, desk = DESK) =>
  `<rect x="${s * INSET}" y="${s * INSET}" width="${s * (1 - 2 * INSET)}" height="${s * (1 - 2 * INSET)}" rx="${s * 6 * INSET}" fill="${desk}"/>`;
const circle = (s, desk = DESK) =>
  `<circle cx="${s / 2}" cy="${s / 2}" r="${s * (0.5 - INSET)}" fill="${desk}"/>`;

const variants = {
  foreground: (s) => px(s, place(s, (s * 33) / 108, colour)),
  monochrome: (s) => px(s, place(s, (s * 33) / 108, mono)),
  legacy: (s) => px(s, square(s) + place(s, s * (1 - 2 * INSET) * SHARE, colour)),
  round: (s) => px(s, circle(s) + place(s, s * (1 - 2 * INSET) * SHARE, colour)),
  newYearForeground: (s) => px(s, place(s, (s * 33) / 108, colour, SNOWY)),
  newYearMonochrome: (s) => px(s, place(s, (s * 33) / 108, monoNewYear, SNOWY)),
  newYearLegacy: (s) =>
    px(s, square(s, NEW_YEAR_DESK) + place(s, s * (1 - 2 * INSET) * SHARE, colour, SNOWY)),
  newYearRound: (s) => px(s, circle(s, NEW_YEAR_DESK) + place(s, s * (1 - 2 * INSET) * SHARE, colour, SNOWY)),
  // a maskable web icon is cropped by the platform, so it's full-bleed and keeps the logo
  // inside the 40% safe circle
  maskable: (s) => px(s, `<rect width="${s}" height="${s}" fill="${DESK}"/>` + place(s, s * 0.4, colour)),
  // iOS rounds the corners itself and doesn't allow transparency
  touch: (s) => px(s, `<rect width="${s}" height="${s}" fill="${DESK}"/>` + place(s, s * SHARE, colour)),
  favicon: (s) => px(s, place(s, s / 2, colour)),
  stat: (s) => svg(s, '0 0 24 24', stat()),
};

// the status-bar icon is a white silhouette inside the 20dp live area of the 24dp grid: the
// window with a 1dp frame, its title bar solid with the button cut out, "En" inside, and the
// pointer on the corner with a clear 1dp halo so it reads as sitting on top
const STAT = `
........................
........................
........................
..##################....
..#############..###....
..#############..###....
..##################....
..#................#....
..#.#####..........#....
..#.##.............#....
..#.##....##.##....#....
..#.####..###.##...#....
..#.##....##..##...#....
..#.##....##..##.#......
..#.#####.##..##.##.....
..#..............###....
..#..............####...
..##############.#####..
.................###....
.................#.##...
...................##...
........................
........................
........................
`
  .slice(1, -1)
  .split('\n');

const stat = () =>
  STAT.flatMap((row, y) =>
    [...row].map((c, x) => (c === '#' ? `<rect x="${x}" y="${y}" width="1" height="1" fill="#fff"/>` : '')),
  ).join('');

const RES = 'android/app/src/main/res';
const DENSITIES = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };

const jobs = [];
for (const [d, k] of Object.entries(DENSITIES)) {
  jobs.push([`${RES}/mipmap-${d}/ic_launcher.png`, 'legacy', 48 * k]);
  jobs.push([`${RES}/mipmap-${d}/ic_launcher_round.png`, 'round', 48 * k]);
  jobs.push([`${RES}/mipmap-${d}/ic_launcher_foreground.png`, 'foreground', 108 * k]);
  jobs.push([`${RES}/mipmap-${d}/ic_launcher_monochrome.png`, 'monochrome', 108 * k]);
  jobs.push([`${RES}/drawable-${d}/ic_stat_en.png`, 'stat', 24 * k]);
  jobs.push([`${RES}/mipmap-${d}/ic_launcher_newyear.png`, 'newYearLegacy', 48 * k]);
  jobs.push([`${RES}/mipmap-${d}/ic_launcher_newyear_round.png`, 'newYearRound', 48 * k]);
  jobs.push([`${RES}/mipmap-${d}/ic_launcher_newyear_foreground.png`, 'newYearForeground', 108 * k]);
  jobs.push([`${RES}/mipmap-${d}/ic_launcher_newyear_monochrome.png`, 'newYearMonochrome', 108 * k]);
}
jobs.push(['public/icon-192.png', 'legacy', 192]);
jobs.push(['public/icon-512.png', 'legacy', 512]);
jobs.push(['public/icon-maskable-512.png', 'maskable', 512]);
jobs.push(['public/apple-touch-icon.png', 'touch', 180]);
jobs.push(['public/favicon-32.png', 'favicon', 32]);

// the launch animation flies the arrow pointer around the window, so the logo comes as two SVG
// layers over the same box: the window with the pointer taken off, and the pointer alone. Laid
// over each other they are exactly the logo, which is checked here.
const POINTER = [
  'K.....',
  'KK....',
  'KWK...',
  'KWWK..',
  'KWWWK.',
  'KWWWWK',
  'KWWWWWK',
  'KWWKKKK',
  'KWK....',
  'KK.....',
];
const POINTER_AT = [20, 15];
const WINDOW_SIZE = [24, 22];

// The system splash is the first half of the launch animation: the logo's window stands still and
// the pointer glides in and comes to rest on its corner. The web part starts from that very frame
// with the click and the window opening into the app. The window is centred in the icon, whose
// units are pixels of the logo. Each colour of the pixel map is one path of 1x1 cells.
const SPLASH_MS = 380; // AppActivity keeps the splash up this long
const TIP = [POINTER_AT[0] + 0.5, POINTER_AT[1] + 0.5];
const VIEW = 72; // the splash crops its icon to the middle two thirds

function cells(map, name) {
  const byColour = new Map();
  map.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c === '.') return;
      if (!byColour.has(c)) byColour.set(c, []);
      byColour.get(c).push(`M${x},${y}h1v1h-1z`);
    }),
  );
  return [...byColour].map(
    ([c, d]) =>
      `<path${name ? ` android:name="${name}${c}"` : ''} android:fillColor="${PALETTE[c]}" android:pathData="${d.join('')}"/>`,
  );
}

function layers() {
  const cols = Math.max(...LOGO.map((r) => r.length));
  const blank = () => LOGO.map((r) => '.'.repeat(r.length));
  const win = blank().map((r) => [...r]);
  const ptr = blank().map((r) => [...r]);
  LOGO.forEach((row, y) => [...row].forEach((c, x) => (win[y][x] = c)));
  POINTER.forEach((row, j) =>
    [...row].forEach((c, i) => {
      if (c === '.') return;
      const x = POINTER_AT[0] + i;
      const y = POINTER_AT[1] + j;
      ptr[y][x] = c;
      // what the pointer covers: the window's paper, its right and bottom edge, or nothing
      const inside = x < WINDOW_SIZE[0] && y < WINDOW_SIZE[1];
      win[y][x] = inside ? (x === WINDOW_SIZE[0] - 1 || y === WINDOW_SIZE[1] - 1 ? 'K' : 'P') : '.';
    }),
  );
  LOGO.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if ((ptr[y][x] !== '.' ? ptr[y][x] : win[y][x]) !== c)
        throw new Error(`the two logo layers differ from the logo at ${x},${y}`);
    }),
  );
  return { cols, rows: LOGO.length, win: win.map((r) => r.join('')), ptr: ptr.map((r) => r.join('')) };
}

// the same two layers for the web part, which plays the animation from the splash's frame
function writeWebLogo({ cols, rows, win, ptr }) {
  const svg = (map) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cols} ${rows}" shape-rendering="crispEdges">` +
    map
      .flatMap((row, y) => {
        const out = [];
        for (let x = 0; x < row.length;) {
          let n = 1;
          while (row[x + n] === row[x]) n++;
          if (row[x] !== '.')
            out.push(`<rect x="${x}" y="${y}" width="${n}" height="1" fill="${PALETTE[row[x]]}"/>`);
          x += n;
        }
        return out;
      })
      .join('') +
    '</svg>';
  const file = 'src/ui/bootlogo.ts';
  writeFileSync(
    resolve(file),
    [
      "// generated by scripts/gen-icons.mjs: the logo's pixel map as two SVG layers, the window and the pointer",
      `export const BOOT_WINDOW = '${svg(win)}';`,
      `export const BOOT_POINTER = '${svg(ptr)}';`,
      `export const BOOT_COLS = ${cols};`,
      `export const BOOT_ROWS = ${rows};`,
      `export const BOOT_WIN_COLS = ${WINDOW_SIZE[0]};`,
      `export const BOOT_WIN_ROWS = ${WINDOW_SIZE[1]};`,
      `export const BOOT_TIP = [${TIP[0]}, ${TIP[1]}];`,
      `export const BOOT_ICON = ${VIEW}; // the splash icon, in pixels of the logo, with the window centred in it`,
      '',
    ].join('\n'),
  );
  execFileSync('npx', ['prettier', '--write', file], { stdio: 'ignore' });
  console.log(file);
}

// In the New Year season the splash draws the logo with its snow and snowman (the same pixels the
// web part shows, src/ui/snowcap.ts) on the season's desk colour. The window stays where it is in
// the icon and the snow reaches 8 pixels past it on the left, which AppActivity allows for when it
// tells the web part where the logo is.
function writeSplash(suffix = '', snow = false) {
  const l = layers();
  const at = [(VIEW - WINDOW_SIZE[0]) / 2, (VIEW - WINDOW_SIZE[1]) / 2];
  const drift = snow
    ? `
    <group android:translateX="${SNOW_AT[0]}" android:translateY="${SNOW_AT[1]}">
      ${cells(SNOW).join('\n      ')}
    </group>`
    : '';
  const vector = `<?xml version="1.0" encoding="utf-8"?>
<!-- generated by scripts/gen-icons.mjs: the logo, as the launch animation's splash draws it${snow ? ' in the New Year season' : ''} -->
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="${VIEW}dp" android:height="${VIEW}dp"
    android:viewportWidth="${VIEW}" android:viewportHeight="${VIEW}">
  <group android:translateX="${at[0]}" android:translateY="${at[1]}">
    ${cells(l.win).join('\n    ')}${drift}
    <group android:name="ptr">
      ${cells(l.ptr, 'ptr').join('\n      ')}
    </group>
  </group>
</vector>
`;
  // A key is [ms, value, curve]; the curve shapes the way into that key
  const CURVE = {
    glide: '@android:interpolator/overshoot',
    fade: '@android:interpolator/decelerate_cubic',
  };
  const animator = (prop, keys) =>
    `<objectAnimator android:duration="${SPLASH_MS}">` +
    `<propertyValuesHolder android:propertyName="${prop}" android:valueType="floatType">` +
    keys
      .map(
        ([ms, v, c]) =>
          `<keyframe android:fraction="${(ms / SPLASH_MS).toFixed(4)}" android:value="${v}"` +
          `${c ? ` android:interpolator="${CURVE[c]}"` : ''}/>`,
      )
      .join('') +
    '</propertyValuesHolder></objectAnimator>';
  const target = (name, anims) =>
    `  <target android:name="${name}">
    <aapt:attr name="android:animation">
      <set>${anims.join('')}</set>
    </aapt:attr>
  </target>`;
  // the pointer comes in from below right, a little past its place and back, and rests there
  // it starts once the phone has opened the app out of its icon, so it is seen coming in
  const START = 80;
  const REST = 370;
  const fade = [
    [0, 0],
    [START, 0],
    [START + 100, 1, 'fade'],
    [SPLASH_MS, 1],
  ];
  const avd = `<?xml version="1.0" encoding="utf-8"?>
<!-- generated by scripts/gen-icons.mjs: the launch animation's first half, played by the splash -->
<animated-vector xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:aapt="http://schemas.android.com/aapt"
    android:drawable="@drawable/splash_logo${suffix}_vector">
${target('ptr', [
  animator('translateX', [
    [0, 11],
    [START, 11],
    [REST, 0, 'glide'],
    [SPLASH_MS, 0],
  ]),
  animator('translateY', [
    [0, 13],
    [START, 13],
    [REST, 0, 'glide'],
    [SPLASH_MS, 0],
  ]),
])}
${target('ptrK', [animator('fillAlpha', fade)])}
${target('ptrW', [animator('fillAlpha', fade)])}
</animated-vector>
`;
  if (!snow) writeWebLogo(l);
  const dir = 'android/app/src/main/res/drawable';
  writeFileSync(resolve(dir, `splash_logo${suffix}_vector.xml`), vector);
  writeFileSync(resolve(dir, `splash_logo${suffix}.xml`), avd);
  console.log(`${dir}/splash_logo${suffix}.xml`);
}

// `node scripts/gen-icons.mjs stat` redraws just the given kinds
const only = process.argv.slice(2);
if (!only.length || only.includes('splash')) {
  writeSplash();
  writeSplash('_newyear', true);
}

const browser = await chromium.launch(
  process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
);
const page = await browser.newPage();
for (const [out, kind, size] of jobs) {
  if (only.length && !only.includes(kind)) continue;
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<body style="margin:0;background:transparent">${variants[kind](size)}</body>`);
  writeFileSync(resolve(out), await page.locator('svg').screenshot({ omitBackground: true }));
  console.log(out, size);
}
await browser.close();
