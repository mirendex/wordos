import { T } from '../../i18n';
import { wordMeaning } from '../../domain/bank';
import { cachedMeaning } from '../../services/translate';
import { esc, cefr, nToPct, SCALE_MARKS, markText } from '../../lib/scale';
import { norm } from '../../lib/text';
import { DAY, PLUS } from '../../core/util';
import { S } from '../../core/persist';
import { cover, freqInit, FREQ, RANK } from '../../domain/frequency';
import {
  coursePos,
  dueWords,
  forecast,
  inProgress,
  learnedWords,
  myWords,
  nextNew,
  vocabState,
} from '../../domain/vocab';
import { chartSvg, demoHtml } from '../../domain/progress';
import { bankSplit, wordStatus } from '../../domain/cards';
import { isBankPersisted } from '../../core/persist';
import { dueCount } from '../../ui/icons';
import { Win } from '../../ui/windows';
import { learnView } from './learn';

export function vocabView(w: Win): string {
  freqInit();
  const v = vocabState();
  const due = dueWords().length;
  const tabs = `<div class="rowb" style="margin:0 0 10px">
    <button class="btn sm ${v.tab === 'chart' ? 'p' : ''}" data-vtab="chart">${T.vocab.chart}</button>
    <button class="btn sm ${v.tab === 'learn' ? 'p' : ''}" data-vtab="learn">${T.vocab.learn}${due ? ' (' + due + ')' : ''}</button>
    <button class="btn sm ${v.tab === 'stats' ? 'p' : ''}" data-vtab="stats">${T.vocab.stats}</button>
    <button class="btn sm ${v.tab === 'find' ? 'p' : ''}" data-vtab="find">${T.vocab.find}</button></div>`;
  if (v.tab === 'learn') return tabs + learnView(w);
  if (v.tab === 'stats') return tabs + statsView();
  if (v.tab === 'find') return tabs + findView();
  const n = v.n;
  const pct = cover(n);
  const me = myWords();
  const next = nextNew(10).map((x) => ({ w: x.w, f: (FREQ![x.r - 1] || {}).f || 0, r: x.r }));
  const marked = Object.keys(v.srs).filter((w) => v.srs[w].skip).length;
  const bank = bankSplit();
  return (
    tabs +
    `
    <div class="tiles">
      <div class="tile acc"><b>${me}</b><span>${T.vocab.stock}</span></div>
      <div class="tile"><b>${cover(me).toFixed(0)}%</b><span>${T.vocab.readable}</span></div>
      <div class="tile"><b>${dueCount()}</b><span>${T.vocab.due}</span></div>
      <div class="tile"><b>${cefr(S.level)}</b><span>${T.vocab.level}</span></div>
    </div>
    <div class="chart">${chartSvg(n)}</div>
    <div class="pslider" data-slider>
      <div class="ptrack">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(() => `<i></i>`).join('')}</div>
      <div class="pfill" style="width:${(nToPct(n) * 100).toFixed(1)}%"></div>
      <div class="pknob" style="left:${(nToPct(n) * 100).toFixed(1)}%"></div>
    </div>
    <div class="pscale">${SCALE_MARKS.map((x) => `<i style="left:${(nToPct(x) * 100).toFixed(1)}%">${markText(x)}</i>`).join('')}</div>
    <div class="cov" id="covtxt">${T.scale.cover(n, pct.toFixed(1))}</div>
    <p class="demolabel">${T.vocab.demo}</p>
    <div class="demo" id="demotxt">${demoHtml(n)}</div>
    <div class="rowb"><button class="btn sm" data-setbase="1">${T.scale.knowFirst(n)}</button>
      ${me ? `<button class="btn sm" data-tome="1">${T.vocab.toMyPoint}</button>` : ''}
      <button class="btn p sm" data-learn="1">${T.vocab.learn}</button>
      ${coursePos() > myWords() + 200 ? `<button class="btn sm r" data-fixpos="1">${T.vocab.fixPos}</button>` : ''}</div>

    <h3 class="h" style="margin-top:20px">${T.vocab.nextWords(next.length ? next[0].r : 0)}</h3>
    <div style="margin-top:8px">${next
      .map(
        (x) => `<div class="wrow">
      <b>${esc(x.w)}</b>
      <div class="acts"><button class="btn sm" data-speak="${esc(x.w)}">${T.common.sound}</button>
      <button class="btn sm" data-know="${esc(x.w)}">${T.vocab.know}</button></div>
      <span>#${x.r} · ${(x.f / 1e4).toFixed(3)}${T.vocab.ofAllWords}</span></div>`,
      )
      .join('')}</div>
    <p class="sub" style="margin-top:12px">${T.vocab.footer(marked, bank.fresh, bank.review, isBankPersisted())}</p>`
  );
}

function statsView(): string {
  const v = vocabState();
  const learned = learnedWords().length;
  const prog = inProgress().length;
  const days: { d: string; n: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = PLUS(-i);
    const l = v.log[d] || { n: 0, r: 0, ok: 0 };
    days.push({ d, n: l.n + l.r });
  }
  const max = Math.max(4, ...days.map((x) => x.n));
  const fc = forecast();
  const maxf = Math.max(4, ...fc.map((x) => x.n));
  return `<h3 class="h">${T.vocab.howItGoes}</h3>
    <div class="tiles">
      <div class="tile"><b>${prog}</b><span>${T.vocab.learning}</span></div>
      <div class="tile acc"><b>${learned}</b><span>${T.vocab.learned}</span></div>
      <div class="tile"><b>${dueWords().length}</b><span>${T.common.today}</span></div>
      <div class="tile"><b>${Object.keys(v.srs).filter((w) => v.srs[w].skip).length}</b><span>${T.vocab.familiar}</span></div>
    </div>
    <h3 class="h" style="margin-top:16px">${T.vocab.twoWeeks}</h3>
    <div class="bars">${days.map((x) => `<div class="bar ${x.n ? '' : 'z'}" style="height:${x.n ? Math.max(8, Math.round((x.n / max) * 50)) : 3}px" title="${x.d}: ${x.n}"></div>`).join('')}</div>
    <div class="barlab">${days.map((x, i) => `<span>${i === 0 || i === 7 || i === 13 ? new Date(x.d + 'T12:00').getDate() : ''}</span>`).join('')}</div>
    <p class="sub">${T.vocab.perDay}</p>
    <h3 class="h" style="margin-top:16px">${T.vocab.weekAhead}</h3>
    <div class="bars">${fc.map((x) => `<div class="bar ${x.n ? 'f' : 'z'}" style="height:${x.n ? Math.max(8, Math.round((x.n / maxf) * 50)) : 3}px" title="${x.d}: ${x.n}"></div>`).join('')}</div>
    <div class="barlab">${fc.map((x, i) => `<span>${i ? T.days[new Date(x.d + 'T12:00').getDay()] : T.vocab.todayShort}</span>`).join('')}</div>
    <p class="sub">${T.vocab.onSchedule}</p>
    <p class="sub" style="margin-top:10px">${T.vocab.ladder}</p>
    ${
      prog
        ? `<h3 class="h" style="margin-top:16px">${T.vocab.learningNow}</h3>
      <div>${inProgress()
        .slice(0, 14)
        .map(
          (w) =>
            `<div class="wrow"><b>${esc(w)}</b>\n        <span>${T.vocab.step(v.srs[w].b + 1)} · ${v.srs[w].due <= DAY() ? T.common.today : v.srs[w].due}</span></div>`,
        )
        .join('')}</div>`
        : ''
    }`;
}

export function findView(): string {
  freqInit();
  const v = vocabState();
  const q = norm(v.q || '');
  const pre = q
    ? FREQ!
        .map((x, i) => ({ w: x.w, f: x.f, r: i + 1 }))
        .filter((x) => x.w.indexOf(q) === 0)
        .slice(0, 14)
    : [];
  const any =
    q && !pre.length
      ? FREQ!
          .map((x, i) => ({ w: x.w, f: x.f, r: i + 1 }))
          .filter((x) => x.w.indexOf(q) >= 0)
          .slice(0, 10)
      : [];
  const list = pre.length ? pre : any;
  const recent = S.words
    .slice(-8)
    .reverse()
    .map((x: { en: string }) => String(x.en).toLowerCase())
    .filter((x: string) => RANK![x]);
  return `<p class="sub">${T.vocab.findSub}</p>
    <input class="answ" id="vq" value="${esc(v.q || '')}" placeholder="${T.vocab.findPlaceholder}" autocomplete="off" spellcheck="false" autocapitalize="off" data-vsearch>
    ${
      !q
        ? `<div style="margin-top:12px">
      <p class="sub">${recent.length ? T.vocab.fromNotes : T.vocab.forExample}</p>
      <div class="chips">${(recent.length ? recent : ['time', 'people', 'work', 'money', 'change', 'hard', 'question', 'morning']).map((x: string) => `<button class="chip" data-vpick="${esc(x)}">${esc(x)}</button>`).join('')}</div>
    </div>`
        : ''
    }
    ${q && !list.length ? `<p class="sub" style="margin-top:10px">${T.vocab.notInDict}</p>` : ''}
    <div style="margin-top:10px">${list
      .map((x) => {
        const ru = wordMeaning(x.w);
        const tr = ru
          ? `<b class="wru">${esc(ru)}</b>`
          : cachedMeaning(x.w) === ''
            ? ''
            : `<button class="btn sm" data-vtranslate="${esc(x.w)}">${T.vocab.meaning}</button>`;
        return `<div class="wrow">
      <b>${esc(x.w)}</b> ${tr}
      <div class="acts"><button class="btn sm" data-speak="${esc(x.w)}">${T.common.sound}</button>
        ${v.srs[x.w] ? '' : `<button class="btn sm" data-know="${esc(x.w)}">${T.vocab.know}</button>`}
        ${v.srs[x.w] ? '' : `<button class="btn sm" data-jump="${esc(x.w)}">${T.vocab.study}</button>`}</div>
      <span>#${x.r} · ${(x.f / 1e4).toFixed(3)}% · ${esc(wordStatus(x.w))}</span></div>`;
      })
      .join('')}</div>`;
}
