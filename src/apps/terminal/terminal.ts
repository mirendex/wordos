import { T } from '../../i18n';
import { meaningOf } from '../../lib/meaning';
import { esc, cefr } from '../../lib/scale';
import { buildQuest, resolve } from '../../lib/termfs';
import { paint } from '../../core/paint';
import { S, save } from '../../core/persist';
import { ask } from '../../services/llm';
import { node, quest, questAt, QUESTS, termInit } from './state';

export function tprint(x: string, t?: '' | 'cmd' | 'sys' | 'ok'): void {
  termInit().out.push({ t: t || '', x });
  if (S.term.out.length > 140) S.term.out = S.term.out.slice(-140);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function questJson(): Promise<any> {
  const themes = T.ai.questThemes;
  const theme = themes[Math.floor(Math.random() * themes.length)];
  const code = String(Math.floor(Math.random() * 8999) + 1000);
  return ask(T.ai.quest(theme, cefr(S.level), code));
}

let spareBusy = false;

// the next machine is generated while this one is being solved, so "new machine" opens it instantly
export async function spareQuest(): Promise<void> {
  const t = termInit();
  if (t.spare || spareBusy || !navigator.onLine || !(S.cfg && S.cfg.key)) return;
  spareBusy = true;
  try {
    const j = await questJson();
    buildQuest(j);
    t.spare = j;
    save();
  } catch {
    /* it is only a spare */
  }
  spareBusy = false;
}

export async function genQuest(): Promise<void> {
  const t = termInit();
  if (t.gen && t.gen.busy) return;
  t.gen = t.gen || {};
  const spare = t.spare;
  t.spare = null;
  t.gen.busy = !spare;
  t.gen.err = '';
  paint(true);
  try {
    const j = spare || (await questJson());
    const q = buildQuest(j);
    QUESTS.push(q);
    t.saved.push(q);
    if (t.saved.length > 6) t.saved = t.saved.slice(-6);
    t.qi = QUESTS.length - 1;
    t.cwd = '~';
    t.out = q.intro.map((x) => ({ t: 'sys' as const, x }));
    t.gen.busy = false;
    save();
    paint(true);
  } catch (e) {
    t.gen.busy = false;
    t.gen.err = (e as Error).message || T.err.failed;
    tprint(T.term.failed(t.gen.err), 'sys');
    paint(true);
  }
}

export function termView(): string {
  const t = termInit();
  const q = quest();
  return `<div class="sub">${esc(q.title)} · ${T.term.count(t.qi + 1, QUESTS.length)}</div>
    <div class="term" id="termout">${t.out
      .map((l) =>
        l.t === 'cmd'
          ? `<div class="cmd">$ ${esc(l.x)}</div>`
          : l.t === 'sys'
            ? `<div class="sys">${esc(l.x)}</div>`
            : l.t === 'ok'
              ? `<div class="ok">${esc(l.x)}</div>`
              : `<div>${esc(l.x)}</div>`,
      )
      .join('')}</div>
    <div class="termline"><span>${esc(t.cwd)} $</span><input id="tin" autocomplete="off" spellcheck="false" autocapitalize="off"></div>
    <div class="rowb"><button class="btn sm" data-tcmd="help">help</button><button class="btn sm" data-tcmd="ls">ls</button>
    <button class="btn sm" data-tcmd="hint">hint</button><button class="btn sm" data-tr="1">${T.term.translate}</button>
    ${t.qi < QUESTS.length - 1 && t.solved.indexOf(quest().id) >= 0 ? '<button class="btn sm p" data-tcmd="next">next</button>' : ''}
    <button class="btn sm" data-tcmd="new">${t.gen && t.gen.busy ? T.term.building : T.term.newMachine}</button></div>`;
}

export function termRun(raw: string): void {
  const t = termInit();
  const q = quest();
  const line = raw.trim();
  if (!line) return;
  tprint(line, 'cmd');
  const [cmd, ...rest] = line.split(/\s+/);
  const arg = rest.join(' ');
  const cur = node(t.cwd) || node('~')!;
  if (cmd === 'help') tprint(T.term.help);
  else if (cmd === 'pwd') tprint(t.cwd);
  else if (cmd === 'whoami') tprint('guest on ' + q.name);
  else if (cmd === 'clear') S.term.out = [];
  else if (cmd === 'ls') {
    const dirs = (cur.d || []).map((d) => d + '/').join('  ');
    const files = Object.keys(cur.f || {}).join('  ');
    const extra = t.unlocked[q.id]
      ? Object.keys(q.fs)
          .filter((k) => q.fs[k].lock && k.split('/').length === 2 && t.cwd === '~')
          .map((k) => k.slice(2) + '/')
          .join('  ')
      : '';
    tprint([dirs, extra, files].filter(Boolean).join('  ') || '(empty)');
  } else if (cmd === 'cd') {
    const p = resolve(t.cwd, arg);
    const n = node(p);
    if (!n) tprint('no such directory: ' + arg, 'sys');
    else if (n.lock && !t.unlocked[q.id]) tprint('locked. try: unlock <four digits>', 'sys');
    else t.cwd = p;
  } else if (cmd === 'cat') {
    const name = arg.split('/').pop();
    const dir = arg.indexOf('/') >= 0 ? node(resolve(t.cwd, arg.replace(/\/[^/]+$/, ''))) : cur;
    const f = dir && !(dir.lock && !t.unlocked[q.id]) && (dir.f || {})[name!];
    if (!f) {
      const where = Object.keys(q.fs).find(
        (k) => (q.fs[k].f || {})[name!] && (!q.fs[k].lock || t.unlocked[q.id]),
      );
      tprint('no such file: ' + arg + (where ? T.term.itIsIn(where) : ''), 'sys');
    } else {
      tprint(f);
      t.lastFile = f;
      if (dir.lock && t.solved.indexOf(q.id) < 0) {
        t.solved.push(q.id);
        tprint('', '');
        tprint(q.done, 'ok');
        if (q.id === 'atlas') S.egg = Object.assign({}, S.egg || {}, { atlas: 1 });
        if (t.qi >= QUESTS.length - 1) setTimeout(spareQuest, 1000);
      }
    }
  } else if (cmd === 'unlock') {
    if (arg.trim() === q.lock) {
      t.unlocked[q.id] = 1;
      const lockedDir = Object.keys(q.fs).find((k) => q.fs[k].lock);
      tprint('unlocked. cd ' + lockedDir, 'ok');
    } else tprint('wrong code', 'sys');
  } else if (cmd === 'next' || cmd === 'new') {
    if (cmd === 'next' && t.solved.indexOf(q.id) < 0 && t.qi < QUESTS.length - 1) {
      tprint(T.term.notSolved, 'sys');
    } else if (cmd === 'next' && t.qi < QUESTS.length - 1) {
      t.qi++;
      t.cwd = '~';
      S.term.out = questAt(t.qi).intro.map((x) => ({ t: 'sys' as const, x }));
    } else {
      if (!t.spare) tprint(T.term.buildingLong, 'sys');
      genQuest();
    }
  } else if (cmd === 'hint') tprint(t.unlocked[q.id] ? T.term.allOpen(t.cwd) : q.hint, 'sys');
  else if (cmd === 'sudo') tprint(T.term.sudo, 'sys');
  else if (cmd === 'exit') tprint(T.term.exit, 'sys');
  else tprint('unknown command: ' + cmd + '. try help', 'sys');
  save();
  paint(true);
  setTimeout(() => {
    const o = document.getElementById('termout');
    if (o) o.scrollTop = o.scrollHeight;
    const i = document.getElementById('tin');
    if (i) i.focus();
  }, 0);
}

export async function termTranslate(): Promise<void> {
  const t = termInit();
  if (!t.lastFile) {
    tprint(T.term.openFirst, 'sys');
    paint();
    return;
  }
  tprint(T.term.translating, 'sys');
  paint(true);
  try {
    const r = await ask(T.ai.file(t.lastFile, cefr(S.level)));
    S.term.out.pop();
    tprint(meaningOf(r), 'sys');
  } catch {
    S.term.out.pop();
    tprint(T.term.noTranslation, 'sys');
  }
  save();
  paint(true);
}
