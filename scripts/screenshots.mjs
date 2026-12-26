// Takes the README screenshots from a production build (`npm run screenshots`) into docs/screenshots/.
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import http from 'node:http';

const PORT = 4320;
const URL = `http://localhost:${PORT}`;
const OUT = 'docs/screenshots';

// an ordinary day outside the New Year season, so the pictures look the same whenever they are taken
const NOW = new Date('2026-10-14T10:24:00');

function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const tryOnce = () => {
      http
        .get(url, (res) => {
          res.resume();
          resolve();
        })
        .on('error', () => {
          if (Date.now() - start > timeoutMs) reject(new Error('server did not start in time'));
          else setTimeout(tryOnce, 300);
        });
    };
    tryOnce();
  });
}

function day(n) {
  const d = new Date(NOW);
  d.setDate(d.getDate() + n);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, '0')).join('-');
}

// cards as a model writes them: the sentence, its meaning, the word's meaning, transcription, forms, tip
const CARDS = {
  approach: [
    "Let's try a different ___ to this problem.",
    'We should do it another way',
    'a way of doing something',
    'əˈproʊtʃ',
    'approaches, approached',
    'an approach to something',
  ],
  secret: [
    'Can you keep a ___?',
    'Will you tell nobody about it?',
    'something only a few people know',
    'ˈsiːkrət',
    'secrets, secretly',
    'keep a secret = tell nobody',
  ],
  cash: [
    'The taxi driver only takes ___.',
    'You cannot pay him with a card',
    'paper money and coins',
    'kæʃ',
    '',
    'pay in cash',
  ],
  effort: [
    'Learning a language takes time and ___.',
    'It is slow and you have to work at it',
    'hard work',
    'ˈefərt',
    'efforts',
    'make an effort',
  ],
};

// today's talk, halfway through
const TALK = {
  id: 'readme',
  day: day(0),
  format: 'scene',
  title: 'The wrong lunch',
  role: 'a waiter, first day at work',
  task: 'get the lunch you ordered',
  name: 'Leo',
  traits: '',
  extra: '',
  secret: '',
  targets: ['cash', 'secret', 'effort'],
  used: { cash: 1 },
  turns: [
    {
      who: 'them',
      en: 'Here you go, one fish soup! Wait, why are you looking at me like that?',
      ru: 'This is your soup. Is something wrong?',
    },
    { who: 'me', en: 'Sorry, I think this is not my order. I asked for a sandwich.' },
    {
      who: 'them',
      en: 'Oh no. It is my first day and I mixed up the tables. Can you wait ten minutes?',
      ru: 'I made a mistake. Do you have ten minutes?',
    },
    { who: 'me', en: 'No problem. Can I pay in cash?' },
    {
      who: 'them',
      en: 'Of course! And the bread is on me. Do I have to tell my boss about this?',
      ru: 'You can, and the bread is free. Should my boss know?',
    },
  ],
};

// a learner a few weeks in: past the intro, ~1200 words known and a few dozen in review, so the
// windows show something other than empty states
function demoState() {
  const words = readFileSync('src/data/freq.txt', 'utf8')
    .split('|')
    .map((s) => s.split(' ')[0]);
  const srs = {};
  words.slice(1200, 1260).forEach((w, i) => {
    srs[w] = { b: i % 6, due: day((i % 5) + 1), reps: 1 + (i % 6), lapses: i % 3 ? 0 : 1, first: day(-20) };
  });
  Object.keys(CARDS).forEach((w) => {
    srs[w] = { b: 2, due: day(0), reps: 3, lapses: 0, first: day(-9) };
  });
  return {
    v: 2,
    level: 40,
    seenIntro: true,
    words: [],
    notes: [],
    read: {},
    mt: {},
    cfg: { key: 'demo', model: 'openai/gpt-4o-mini', haptic: true, lang: 'en' },
    vocab: {
      base: 1200,
      n: 1260,
      touched: 1,
      srs,
      known: {},
      log: {},
      seen: {},
      queue: [],
      i: 0,
      tab: 'chart',
    },
    talk: { cur: TALK, plan: { day: day(0), format: 'scene' }, played: [], done: 6 },
    five: {
      word: 'could',
      rows: [],
      cur: '',
      done: 0,
      streak: 2,
      best: 5,
      played: 11,
      won: 9,
      msg: '',
      ru: '',
    },
  };
}

function demoBank() {
  return Object.fromEntries(
    Object.entries(CARDS).map(([w, [sentence, ru, word_ru, ipa, forms, tip]]) => [
      w,
      [{ sentence, ru, word_ru, ipa, forms, tip, lang: 'en' }],
    ]),
  );
}

// an empty window list restores as no windows at all: just the desktop
async function openPage(browser, viewport, wins = []) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 2 });
  await page.clock.setFixedTime(NOW);
  // everything the pictures show is prepared above: no model, no dictionary, no release check
  await page.route(/openrouter\.ai|dictionaryapi\.dev|mymemory|api\.github\.com/, (r) => r.abort());
  await page.addInitScript(
    (data) => {
      if (localStorage.getItem('os:state')) return;
      Object.entries(data).forEach(([k, v]) => localStorage.setItem(k, v));
    },
    {
      'os:state': JSON.stringify(demoState()),
      'os:bank': JSON.stringify(demoBank()),
      'os:wins': JSON.stringify(wins),
    },
  );
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.waitForSelector('#icons .ic', { timeout: 10000 });
  // the launch animation hands over to the desktop on its own; wait until it is gone
  await page
    .waitForFunction(() => !document.querySelector('.boot'), null, { timeout: 10000 })
    .catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  // the first start of a day opens TODAY on top of the windows
  await page.click('.win[data-k="today:"] [data-close]', { force: true });
  await page.waitForTimeout(600);
  return page;
}

async function open(page, app) {
  await page.click(`#icons [data-app="${app}"]`, { force: true });
  await page.waitForTimeout(400);
}

// a card answered right, with the word's meaning, transcription and forms under it
async function answer(page) {
  await page.click('[data-vtab="learn"]', { force: true });
  await page.click('[data-more]', { force: true });
  await page.waitForSelector('[data-vcheck]');
  const shown = await page.textContent('#wins .win:last-child .body');
  const word = Object.keys(CARDS).find((w) => shown.includes(CARDS[w][1]));
  await page.fill('#wins .win:last-child .body input', word);
  await page.click('[data-vcheck]', { force: true });
  await page.waitForTimeout(400);
}

// a couple of guesses in the five-letter game, so its grid is not blank
async function guess(page) {
  for (const word of ['house', 'cloud']) {
    for (const c of word + '+') {
      await page.click(`#wins .win:last-child [data-fkey="${c}"]`, { force: true });
      await page.waitForTimeout(60);
    }
    await page.waitForTimeout(400);
  }
}

// a few commands in the terminal quest, so it shows a session in progress
async function explore(page) {
  for (const cmd of ['ls', 'cat README.txt']) {
    await page.fill('#tin', cmd);
    await page.press('#tin', 'Enter');
    await page.waitForTimeout(250);
  }
}

async function shot(page, name) {
  await page.mouse.move(1, 1);
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log(`${OUT}/${name}.png`);
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], {
    stdio: 'ignore',
    shell: true,
    detached: true,
  });
  try {
    await waitForServer(URL);
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

    const phone = { width: 390, height: 844 };
    for (const [name, setup] of [
      ['phone-desktop', async () => {}],
      ['phone-today', (p) => open(p, 'today')],
      ['phone-words', (p) => open(p, 'vocab').then(() => answer(p))],
      ['phone-talk', (p) => open(p, 'talk')],
      ['phone-games', (p) => open(p, 'games').then(() => guess(p))],
      ['phone-terminal', (p) => open(p, 'term').then(() => explore(p))],
    ]) {
      const page = await openPage(browser, phone);
      await setup(page);
      await shot(page, name);
      await page.close();
    }

    const win = (app, z, x, y, w, h) => ({ key: app + ':', app, z, x, y, w, h });
    const tablet = await openPage(browser, { width: 1280, height: 800 }, [
      win('vocab', 11, 40, 200, 520, 550),
      win('term', 12, 600, 190, 460, 330),
      win('games', 13, 770, 290, 470, 460),
    ]);
    await explore(tablet);
    await guess(tablet);
    // pressing the on-screen keys scrolls the game window down to them; show its grid instead
    await tablet.$$eval('#wins .win:last-child *', (els) => els.forEach((e) => (e.scrollTop = 0)));
    await shot(tablet, 'tablet-desktop');

    await browser.close();
  } finally {
    try {
      process.kill(-server.pid);
    } catch {
      server.kill();
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
