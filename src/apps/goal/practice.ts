import { T } from '../../i18n';
import { esc } from '../../lib/scale';
import { diffHtml } from '../../lib/text';
import { goalPracticePool } from '../../domain/goal';
import { goalState } from './state';

const EAR = `<svg width="52" height="52" viewBox="0 0 17 17"><path d="M3 6h3l4-3v11l-4-3H3z" fill="#EDE7D8" stroke="#16151A"/><path d="M12 6c1 1 1 4 0 5M14 4c2 2 2 7 0 9" stroke="#39479E" fill="none"/></svg>`;
const MIC = `<svg width="40" height="40" viewBox="0 0 17 17"><path d="M6 3h5v6a2.5 2.5 0 0 1-5 0z" fill="#EDE7D8" stroke="#16151A"/><path d="M4 8a4.5 4.5 0 0 0 9 0M8.5 13v2" stroke="#39479E" fill="none"/></svg>`;

function noGoal(): string {
  return `<p class="sub">${T.goal.planFirst}</p>`;
}

function noPool(): string {
  return `<p class="sub">${T.goal.noPool}</p>`;
}

export function dictView(): string {
  const g = goalState();
  if (!g.cur) return noGoal();
  if (!goalPracticePool().length) return noPool();
  const avg = g.dict.acc.length
    ? Math.round(g.dict.acc.reduce((a: number, b: number) => a + b, 0) / g.dict.acc.length)
    : 0;
  if (!g.dict.cur)
    return `<h3 class="h">${T.goal.tabs.dict}</h3>
    <p class="sub">${T.goal.earSub}</p>
    <div class="tiles">
      <div class="tile acc"><b>${g.dict.done}</b><span>${T.listen.done}</span></div>
      <div class="tile"><b>${avg}%</b><span>${T.common.avgAccuracy}</span></div>
    </div>
    <div class="rowb"><button class="btn p" data-gdictnext="1">${T.common.start}</button></div>`;
  return `<div class="rowsplit"><h3 class="h">${T.listen.listenAndWrite}</h3>
      <span class="sub">${T.listen.stats(g.dict.done, avg)}</span></div>
    <div class="earbox">
      <div class="ear">${EAR}</div>
      <div class="rowb" style="margin:0">
        <button class="btn p" data-say="${esc(g.dict.cur.en)}">${T.common.again}</button>
        <button class="btn" data-gdictslow="1">${T.common.slow}</button>
      </div>
    </div>
    ${
      g.dict.shown
        ? `
      <p class="sub" style="margin-top:12px">${T.listen.legend}</p>
      <div class="diff">${diffHtml(g.dict.text, g.dict.cur.en)}</div>
      <div class="note"><div class="l">${T.listen.accuracy}<b>${g.dict.last}%</b>
        <p>${esc(g.dict.cur.ru || '')}</p></div></div>
      <div class="rowb"><button class="btn p" data-gdictnext="1">${T.listen.nextPhrase}</button></div>`
        : `<textarea class="ta" data-gdict placeholder="${T.listen.whatHeard}"></textarea>
      <div class="rowb"><button class="btn p" data-gdictcheck="1">${T.common.check}</button>
        <button class="btn" data-gdictskip="1">${T.common.show}</button></div>
      ${g.dict.err ? `<div class="note"><div class="l">${esc(g.dict.err)}</div></div>` : ''}`
    }`;
}

export function pronView(): string {
  const g = goalState();
  if (!g.cur) return noGoal();
  if (!goalPracticePool().length) return noPool();
  const avg = g.pron.acc.length
    ? Math.round(g.pron.acc.reduce((a: number, b: number) => a + b, 0) / g.pron.acc.length)
    : 0;
  if (!g.pron.cur)
    return `<h3 class="h">${T.goal.tabs.pron}</h3>
    <p class="sub">${T.goal.pronSub}</p>
    <div class="tiles">
      <div class="tile acc"><b>${g.pron.done}</b><span>${T.voice.saidClean}</span></div>
      <div class="tile"><b>${avg}%</b><span>${T.common.avgAccuracy}</span></div>
    </div>
    <div class="rowb"><button class="btn p" data-gpronnext="1">${T.common.start}</button></div>`;
  const L = g.pron.last;
  return `<div class="rowsplit"><h3 class="h">${T.goal.tabs.pron}</h3>
      <span class="sub">${T.voice.stats(avg, g.pron.done)}</span></div>
    <div class="sentence" style="font-size:17px">${
      L
        ? L.words
            .map(
              (x: { w: string; ok: true | false | 'close' }) =>
                `<em class="sp ${x.ok === true ? 'y' : x.ok === 'close' ? 'm' : 'n'}">${esc(x.w)}</em>`,
            )
            .join(' ')
        : esc(g.pron.cur.en)
    }</div>
    <div class="trans">${esc(g.pron.cur.ru || '')}</div>

    <div class="earbox" style="margin-top:12px">
      <div class="ear">${MIC}</div>
      <div style="flex:1">
        <div class="rowb" style="margin:0">
          <button class="btn" data-say="${esc(g.pron.cur.en)}">${T.common.listen}</button>
          <button class="btn p ${g.pron.rec ? 'r' : ''}" data-gpronsay="1" ${g.pron.rec ? 'disabled' : ''}>${g.pron.rec ? T.voice.listeningNow : T.voice.say}</button>
        </div>
        ${g.pron.heard ? `<div class="sub" style="margin-top:8px">${T.voice.heard}${esc(g.pron.heard)}</div>` : ''}
      </div>
    </div>

    ${
      L
        ? `<div class="note"><div class="l">${T.voice.accuracy}<b>${L.pct}%</b>${' · ' + (L.pct >= 85 ? T.voice.clean : L.pct >= 60 ? T.voice.nearly : T.voice.tryAgain)}
      <p>${T.voice.legend}</p></div>
      <div class="rowb"><button class="btn sm" data-gpronslow="1">${T.common.slow}</button>
        <button class="btn p sm" data-gpronnext="1">${T.voice.nextOne}</button></div></div>`
        : `<div class="rowb"><button class="btn sm" data-gpronslow="1">${T.common.slow}</button>
      <button class="btn sm" data-gpronnext="1">${T.voice.otherPhrase}</button></div>`
    }
    ${g.pron.err ? `<div class="note"><div class="l">${esc(g.pron.err)}</div></div>` : ''}`;
}
