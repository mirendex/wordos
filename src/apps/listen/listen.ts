import { T } from '../../i18n';
import { meaningOf } from '../../lib/meaning';
import { sentenceMeaning } from '../../domain/bank';
import { esc, cefr, tone } from '../../lib/scale';
import { diffHtml } from '../../lib/text';
import { paint } from '../../core/paint';
import { BANK, S, save } from '../../core/persist';
import { ask } from '../../services/llm';
import { speak } from '../../platform/speech';
import { logSkill } from '../../domain/today';
import { recentTalkPhrases } from '../../domain/talk';
import { winByApp, Win } from '../../ui/windows';
import { listenState } from './state';

const norm2 = (s: unknown) =>
  String(s || '')
    .toLowerCase()
    .replace(/[^a-z' ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export function listenPick(): boolean {
  const l = listenState();
  const pool = Object.keys(BANK).filter((w) => (BANK[w] || []).length);
  if (pool.length) {
    const build = (w: string) => {
      const card = BANK[w][0];
      return { sentence: String(card.sentence || '').replace('___', w), ru: sentenceMeaning(card) };
    };
    let w = pool[Math.floor(Math.random() * pool.length)];
    let next = build(w);
    if (pool.length > 1 && l.cur && next.sentence === l.cur.sentence) {
      w = pool.filter((x) => x !== w)[Math.floor(Math.random() * (pool.length - 1))];
      next = build(w);
    }
    l.cur = next;
    l.shown = false;
    l.text = '';
    l.err = '';
    return true;
  }
  return false;
}

// lines from the last talk come back on the ear, a little changed if needed
export function talkLine(): string {
  const p = recentTalkPhrases();
  return p.length ? T.ai.fromTalk(p) : '';
}

function listenPrompt(): string {
  const lvl = S.level;
  const size = lvl < 42 ? 0 : lvl < 60 ? 1 : lvl < 75 ? 2 : 3;
  return T.ai.dictation(cefr(lvl), tone(lvl), size, talkLine());
}

// the sentences of an answer, each with what it means
export function toLines(r: { lines?: unknown }): { en: string; ru: string }[] {
  return (Array.isArray(r.lines) ? r.lines : [])
    .filter((x: { en?: string }) => x && x.en)
    .map((x: { en: string }) => ({ en: x.en, ru: meaningOf(x as { ru?: string }) }));
}

async function listenLines(): Promise<{ en: string; ru: string }[]> {
  const r = await ask(listenPrompt());
  const lines = toLines(r);
  if (!lines.length) throw new Error(T.err.empty);
  return lines;
}

export async function listenGen(): Promise<void> {
  const w = winByApp('listen')!;
  const l = listenState();
  w.data.busy = true;
  l.err = '';
  paint();
  try {
    const lines = await listenLines();
    l.pool = lines;
    l.cur = { sentence: lines[0].en, ru: lines[0].ru || '' };
    l.poolI = 0;
    l.shown = false;
    l.text = '';
    save();
  } catch (e) {
    l.err = (e as Error).message || T.err.failed;
  }
  w.data.busy = false;
  paint();
  if (l.cur) setTimeout(() => speak(l.cur.sentence), 250);
}

let topping = false;

// the next phrases are written while the last few of these are still being played, so the
// dictation goes on without a pause
export async function listenTopUp(): Promise<void> {
  const l = listenState();
  if (topping || !navigator.onLine || !(S.cfg && S.cfg.key)) return;
  if (l.pool && l.pool.length - 1 - (l.poolI || 0) > 2) return;
  topping = true;
  try {
    const lines = await listenLines();
    const rest = l.pool && l.pool.length ? l.pool.slice(l.poolI || 0) : [{ en: l.cur ? l.cur.sentence : '' }];
    l.pool = rest.concat(lines);
    l.poolI = 0;
    save();
  } catch {
    /* the bank still has phrases, and the next tap will try again */
  }
  topping = false;
}

export function listenNext(): void {
  const l = listenState();
  if (l.pool && l.poolI < l.pool.length - 1) {
    l.poolI++;
    const x = l.pool[l.poolI];
    l.cur = { sentence: x.en, ru: x.ru || '' };
    l.shown = false;
    l.text = '';
    paint();
    setTimeout(() => speak(l.cur.sentence), 200);
    listenTopUp();
    return;
  }
  if (listenPick()) {
    paint();
    setTimeout(() => speak(l.cur.sentence), 200);
    listenTopUp();
    return;
  }
  listenGen();
}

export function listenCheck(): void {
  const l = listenState();
  const ta = document.querySelector('textarea[data-listen]') as HTMLTextAreaElement | null;
  const said = (ta ? ta.value : '').trim();
  if (!said) {
    l.err = T.listen.writeIt;
    paint();
    return;
  }
  if (ta) ta.blur();
  l.text = said;
  l.shown = true;
  const a = norm2(said).split(' ').filter(Boolean);
  const b = norm2(l.cur.sentence).split(' ').filter(Boolean);
  let hit = 0;
  b.forEach((x, i) => {
    if (a[i] === x) hit++;
  });
  l.last = Math.round((hit / Math.max(1, b.length)) * 100);
  l.acc.push(l.last);
  logSkill('listen', l.last);
  if (l.acc.length > 50) l.acc = l.acc.slice(-50);
  l.done++;
  save();
  paint();
}

export function listenView(w: Win): string {
  const l = listenState();
  if (w.data.busy)
    return `<div class="loadbox"><div class="pix"><i></i><i></i><i></i><i></i><i></i></div>
    <b>${T.listen.busy}</b><span>${T.listen.busySub}</span><div class="scan"></div></div>`;
  const avg = l.acc.length ? Math.round(l.acc.reduce((a: number, b: number) => a + b, 0) / l.acc.length) : 0;
  if (!l.cur)
    return `<h3 class="h">${T.listen.title}</h3>
    <p class="sub">${T.listen.sub}</p>
    <div class="tiles">
      <div class="tile acc"><b>${l.done}</b><span>${T.listen.done}</span></div>
      <div class="tile"><b>${avg}%</b><span>${T.common.avgAccuracy}</span></div>
    </div>
    <div class="rowb"><button class="btn p" data-lnext="1">${T.common.start}</button></div>
    ${l.err ? `<div class="note"><div class="l">${esc(l.err)}</div></div>` : ''}`;
  return `<div class="rowsplit"><h3 class="h">${T.listen.listenAndWrite}</h3>
      <span class="sub">${T.listen.stats(l.done, avg)}</span></div>
    <div class="earbox">
      <div class="ear">${'<svg width="52" height="52" viewBox="0 0 17 17"><path d="M3 6h3l4-3v11l-4-3H3z" fill="#EDE7D8" stroke="#16151A"/><path d="M12 6c1 1 1 4 0 5M14 4c2 2 2 7 0 9" stroke="#39479E" fill="none"/></svg>'}</div>
      <div class="rowb" style="margin:0">
        <button class="btn p" data-lsay="1">${T.common.again}</button>
        <button class="btn" data-lslow="1">${T.common.slow}</button>
      </div>
    </div>
    ${
      l.shown
        ? `
      <p class="sub" style="margin-top:12px">${T.listen.legend}</p>
      <div class="diff">${diffHtml(l.text, l.cur.sentence)}</div>
      <div class="note"><div class="l">${T.listen.accuracy}<b>${l.last}%</b>
        <p>${esc(l.cur.ru || '')}</p></div>
        <div class="rowb"><button class="btn sm" data-lsave="1">${T.common.toNotes}</button></div></div>
      <div class="rowb"><button class="btn p" data-lnext="1">${T.listen.nextPhrase}</button></div>`
        : `<textarea class="ta" data-listen placeholder="Type what you hear"></textarea>
      <div class="rowb"><button class="btn p" data-lcheck="1">${T.common.check}</button>
        <button class="btn" data-lskip="1">${T.common.show}</button></div>
      ${l.err ? `<div class="note"><div class="l">${esc(l.err)}</div></div>` : ''}`
    }`;
}
