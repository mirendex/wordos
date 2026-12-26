import { T } from '../../i18n';
import { toLines } from '../listen/listen';
import { esc, cefr, tone } from '../../lib/scale';
import { paint } from '../../core/paint';
import { S, save } from '../../core/persist';
import { ask } from '../../services/llm';
import { haptic } from '../../platform/haptics';
import { logSkill } from '../../domain/today';
import { winByApp, Win } from '../../ui/windows';
import { orderSource } from './sources';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function orderState(): any {
  if (!S.order || typeof S.order !== 'object')
    S.order = { pool: [], src: '', words: [], picked: [], done: 0, perfect: 0, msg: '', ru: '', err: '' };
  if (!Array.isArray(S.order.pool)) S.order.pool = [];
  if (!Array.isArray(S.order.words)) S.order.words = [];
  if (!Array.isArray(S.order.picked)) S.order.picked = [];
  return S.order;
}

export function orderRange(): [number, number] {
  const v = S.level;
  if (v < 42) return [4, 7];
  if (v < 60) return [5, 9];
  if (v < 75) return [7, 12];
  return [9, 16];
}

export async function orderGen(): Promise<void> {
  const w = winByApp('games')!;
  const g = orderState();
  const [lo, hi] = orderRange();
  w.data.busy = true;
  g.err = '';
  paint(true);
  try {
    const lines = toLines(await ask(T.ai.order(cefr(S.level), tone(S.level), lo, hi)));
    if (!lines.length) throw new Error(T.err.empty);
    g.pool = lines;
    save();
    orderNew();
  } catch (e) {
    g.err = (e as Error).message || T.err.failed;
  }
  w.data.busy = false;
  paint(true);
}

export function orderNew(): boolean {
  const g = orderState();
  let src = orderSource();
  if (!src.length) {
    g.words = [];
    g.src = '';
    return false;
  }
  if (src.length > 1 && g.src) src = src.filter((x) => x.en !== g.src);
  const p = src[Math.floor(Math.random() * src.length)];
  g.src = p.en;
  g.ru = p.ru;
  g.words = p.en
    .trim()
    .split(/\s+/)
    .map((t: string, i: number) => ({ i, t }))
    .sort(() => Math.random() - 0.5);
  g.picked = [];
  g.msg = '';
  save();
  return true;
}

export function orderTap(i: number): void {
  const g = orderState();
  if (g.msg) return;
  const at = g.picked.indexOf(i);
  if (at >= 0) {
    g.picked.splice(at, 1);
    haptic('soft');
    paint();
    return;
  }
  g.picked.push(i);
  haptic('type');
  if (g.picked.length === g.words.length) {
    const said = g.picked.map((k: number) => g.words[k].t).join(' ');
    const ok = said === g.src.trim();
    g.done++;
    logSkill('order', ok ? 100 : 0);
    if (ok) {
      g.perfect++;
      g.msg = T.games.order.right;
      haptic('win');
    } else {
      g.msg = T.games.order.wrong;
      haptic('no');
    }
  }
  save();
  paint();
}

export function orderView(w?: Win): string {
  const g = orderState();
  if (w && w.data.busy)
    return `<div class="loadbox"><div class="pix"><i></i><i></i><i></i><i></i><i></i></div>
    <b>${T.games.order.busy}</b><span>${T.echo.level(cefr(S.level))}</span><div class="scan"></div></div>`;
  if (!g.words.length && !orderNew())
    return `<h3 class="h">${T.games.order.title}</h3>
    <p class="sub">${T.games.order.none(cefr(S.level))}</p>
    ${g.err ? `<div class="note"><div class="l">${esc(g.err)}</div></div>` : ''}
    <div class="rowb"><button class="btn p" data-ogen="1">${T.games.order.make}</button>
      <button class="btn" data-go="vocab">${T.common.toWords}</button></div>`;
  const picked = g.picked.map((k: number) => g.words[k].t);
  return `<div class="rowsplit"><h3 class="h">${T.games.order.title}</h3>
      <span class="sub">${T.games.order.stats(g.perfect, g.done)}</span></div>
    <p class="sub">${T.games.order.level(cefr(S.level), ...orderRange())}</p>
    <div class="oline">${
      picked.length
        ? g.picked
            .map(
              (k: number, pos: number) =>
                `<button class="otok" data-oback="${pos}">${esc(g.words[k].t)}</button>`,
            )
            .join('')
        : `<i>${T.games.order.here}</i>`
    }</div>
    <div class="obank">${g.words
      .map((x: { t: string }, i: number) =>
        g.picked.indexOf(i) >= 0 ? '' : `<button class="otile" data-otap="${i}">${esc(x.t)}</button>`,
      )
      .join('')}</div>
    ${
      g.msg
        ? `<div class="note"><div class="l"><b>${esc(g.msg)}</b>
        <p style="font-family:var(--mo);color:var(--ink);font-size:14px;margin-top:6px">${esc(g.src)}</p>
        ${g.ru ? '<p>' + esc(g.ru) + '</p>' : ''}</div>
      <div class="rowb"><button class="btn sm" data-speak="${esc(g.src)}">${T.games.order.listen}</button>
        <button class="btn p sm" data-onew="1">${T.games.order.next}</button></div></div>`
        : `<div class="rowb"><button class="btn sm" data-oclear="1">${T.common.reset}</button>
      <button class="btn sm" data-onew="1">${T.games.order.other}</button>
      <button class="btn sm" data-ogen="1">${T.common.fresh}</button></div>`
    }`;
}
