import { T } from '../i18n';
import { esc } from '../lib/scale';
import { SLOTS } from '../lib/today';
import {
  cardsAllDone,
  progress,
  recentWords,
  route,
  stepsDone,
  summary,
  takeJustDone,
  weekCount,
  weekRow,
  WEEK_GOAL,
} from '../domain/today';
import { DAY } from '../core/util';
import { paint } from '../core/paint';
import { loadCards } from '../domain/cards';
import { dueWords, vocabState } from '../domain/vocab';
import { BATCH } from '../lib/srs';
import { open, winByApp } from '../ui/windows';
import { getText, randomTopic } from './reader';
import { listenNext } from './listen/listen';
import { listenState } from './listen/state';
import { echoGen, echoPick } from './echo/echo';
import { echoState } from './echo/state';
import { ensureScene, talkSummary } from '../domain/talk';

function weekHtml(): string {
  const today = DAY();
  return `<div class="tweek">${weekRow()
    .map(
      (x) =>
        `<div class="tday ${x.done ? 'on' : ''} ${x.day === today ? 'now' : ''}"><i></i><span>${T.days[new Date(x.day + 'T12:00').getDay()]}</span></div>`,
    )
    .join('')}</div>
    <p class="sub">${T.today.week(weekCount(), WEEK_GOAL)}</p>`;
}

function summaryHtml(): string {
  const s = summary();
  const pct = s.cards ? Math.round((s.right / s.cards) * 100) : 0;
  const t = talkSummary();
  return `<div class="note tsum">
    <span class="tt">${T.today.summary}</span>
    ${s.cards ? `<div class="l">${T.today.sumCards(s.cards, pct)}</div>` : ''}
    ${t ? `<div class="l">${T.today.sumTalk}<u>${esc(t.name.toLowerCase())}</u>${t.targets ? T.today.sumWords(t.used, t.targets) : ''}${t.cards ? T.today.sumToCards(t.cards) : ''}</div>` : ''}
    <div class="l">${T.today.sumLearned}<u>${s.learned}</u></div>
    <div class="l">${T.today.sumStock}<u>${s.words}</u>${s.added ? T.today.sumAdded(s.added) : ''}</div>
  </div>`;
}

// why the cards come first, said from what is due now
function cardsWhy(): string {
  const due = dueWords().length;
  if (due > BATCH) return T.today.dueMany(due);
  if (due) return T.today.dueSome(due);
  return cardsAllDone() ? '' : T.today.dueNone;
}

export function todayView(): string {
  const r = route();
  const n = stepsDone();
  const active = r.steps.findIndex((s) => !s.done);
  const fresh = takeJustDone();
  const rows = r.steps
    .map((s, i) => {
      const [name, hint] = T.today.steps[s.kind];
      const slot = SLOTS.find((x) => x.indexOf(s.kind) >= 0)!;
      const p = s.kind === 'read' || s.kind === 'cards' ? null : progress(s);
      const prog = p && p.did && !s.done ? ` · ${p.did}/${p.target}` : '';
      const auto = s.kind === 'cards' && s.done && cardsAllDone() ? T.today.allForToday : '';
      const cls = (s.done ? 'done' : i === active ? 'cur' : '') + (i === fresh ? ' fresh' : '');
      const why = s.done ? '' : s.kind === 'cards' ? cardsWhy() : s.why || '';
      return `<div class="tstep ${cls}">
        <div class="tmark">${s.done ? '✓' : i + 1}</div>
        <div class="tbody"><b>${name}</b><span>${esc(hint)}${prog}${auto}</span>
          ${why ? `<span class="why" data-l="${T.today.why}">${esc(why)}</span>` : ''}
          ${
            s.done
              ? ''
              : `<div class="rowb">
            <button class="btn sm ${i === active ? 'p' : ''}" data-tstart="${i}">${T.common.start}</button>
            ${s.kind === 'read' && winByApp('read')?.data.text ? `<button class="btn sm" data-tread="1">${T.today.readIt}</button>` : ''}
            ${slot.length > 1 ? `<button class="btn sm" data-tswap="${i}">${T.today.swap}</button>` : ''}</div>`
          }</div></div>`;
    })
    .join('');
  return `<h3 class="h">${T.today.title}</h3>
    <p class="sub">${T.today.sub}</p>
    <div class="cprog" style="margin-top:10px"><i style="width:${Math.round((n / 3) * 100)}%"></i></div>
    <div class="tsteps">${rows}</div>
    ${n === 3 ? summaryHtml() : ''}
    <div style="margin-top:14px">${weekHtml()}</div>`;
}

// opens the program of the step and gets it going, so the step starts with something to do
export function startStep(i: number): void {
  const s = route().steps[i];
  if (!s) return;
  if (s.kind === 'cards') {
    open('vocab');
    const v = vocabState();
    // a batch that is already going is carried on, not thrown away
    if (v.queue.length && v.i < v.queue.length) {
      v.tab = 'learn';
      paint();
    } else loadCards();
  } else if (s.kind === 'talk') {
    open('talk');
    ensureScene();
  } else if (s.kind === 'read') {
    open('read');
    if (!winByApp('read')!.data.text) getText(randomTopic(), recentWords(5));
  } else if (s.kind === 'diary') {
    open('diary');
  } else if (s.kind === 'listen') {
    open('listen');
    if (!listenState().cur) listenNext();
  } else if (s.kind === 'echo') {
    open('echo');
    if (!echoState().cur && !echoPick()) echoGen();
  } else {
    open('games');
    winByApp('games')!.data.tab = 'order';
    paint();
  }
}
