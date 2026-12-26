import { T } from '../i18n';
import { esc, byWordsLevel, cefr, nToPct, SCALE_MARKS, markText } from '../lib/scale';
import { S } from '../core/persist';
import { APPVER } from '../platform/appinfo';
import { available } from '../services/update';
import { cover, freqInit } from '../domain/frequency';
import { myWords, vocabState } from '../domain/vocab';
import { chartSvg, demoHtml } from '../domain/progress';
import { ICONS } from '../ui/icons';
import { langButtons } from './setup';

function introView(): string {
  freqInit();
  const v = vocabState();
  const n = v.n || 0;
  return `<h3 class="h">${T.about.hello}</h3>
      <p class="sub">${T.about.intro}</p>
      <div class="rowb" role="group" aria-label="${T.about.language}">${langButtons()}</div>
      <div class="note" style="margin-top:12px">
        <div class="l"><b>${T.about.step1}</b>
          <p>${T.about.step1Text}</p></div>
        <div class="chart" style="margin-top:8px">${chartSvg(n)}</div>
        <div class="pslider" data-slider>
          <div class="ptrack">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(() => '<i></i>').join('')}</div>
          <div class="pfill" style="width:${(nToPct(n) * 100).toFixed(1)}%"></div>
          <div class="pknob" style="left:${(nToPct(n) * 100).toFixed(1)}%"></div>
        </div>
        <div class="pscale">${SCALE_MARKS.map((x) => `<i style="left:${(nToPct(x) * 100).toFixed(1)}%">${markText(x)}</i>`).join('')}</div>
        <div class="cov" id="covtxt">${T.scale.cover(n, cover(n).toFixed(1))}</div>
        <div class="demo" id="demotxt">${demoHtml(n)}</div>
        <p class="sub" id="lvlpreview" style="margin-top:8px">${T.scale.level(cefr(byWordsLevel(n)))}</p>
        <div class="rowb" style="margin-top:8px"><button class="btn p sm" data-onboardlevel="1">${T.about.startHere}</button></div>
        ${S.onboardedLevel ? `<p class="sub" style="margin-top:8px">${T.about.noted(cefr(S.level), vocabState().base + 1)}</p>` : ''}
      </div>
      <div class="note" style="margin-top:12px">
        <div class="l"><b>${T.about.step2}</b>
          <p>${T.about.step2Text}</p></div>
      </div>
      <div class="rowb" style="margin-top:12px">
        <button class="btn" data-app="setup">${T.about.keyAndModel}</button>
        <button class="btn p" data-intro="1">${T.about.go}</button>
      </div>`;
}

const APP_LIST = [
  ['today', 'TODAY'],
  ['talk', 'TALK'],
  ['vocab', 'WORDS.DB'],
  ['read', 'READER'],
  ['listen', 'LISTEN'],
  ['echo', 'ECHO'],
  ['diary', 'DIARY'],
  ['games', 'GAMES'],
  ['term', 'TERMINAL'],
] as const;

function homeView(): string {
  const upd = available();
  const eggs = S.egg || {};
  return `<h3 class="h">${T.about.title}</h3>
    <p class="sub">${T.about.sub}</p>
    <div class="note applist" style="margin-top:12px">
      ${APP_LIST.map(([id, name]) => `<div class="l approw">${ICONS[id] || ''}<span><b>${name}</b><p>${T.about.apps[id]}</p></span></div>`).join('')}
    </div>
    <div class="note" style="margin-top:12px">
      <div class="l">${T.about.level}<b>${cefr(S.level)}</b> (${Math.round(S.level)}/100)</div>
      <div class="l">${T.about.stock(myWords(), cover(myWords()).toFixed(1))}</div>
      <div class="l">${T.about.notes(S.words.length, S.notes.length)}</div>
    </div>
    <div class="rowb" style="margin-top:12px">
      <button class="btn" data-app="setup">${T.about.keyAndModel}</button>
      <button class="btn sm ${S.cfg && S.cfg.notify ? 'p' : ''}" data-notify="1">${T.about.reminder(S.cfg && S.cfg.notify ? (S.cfg.notifyHour || 19) + ':30' : '')}</button>
    </div>
    ${
      Object.keys(eggs).length
        ? `<div class="note" style="margin-top:12px;background:#E4EDDD">
      <div class="l"><b style="font-family:var(--px);font-size:15px">${T.about.found}</b></div>
      ${(Object.keys(T.about.eggs) as (keyof typeof T.about.eggs)[])
        .filter((k) => eggs[k])
        .map((k) => `<div class="l">${T.about.eggs[k]}</div>`)
        .join('')}
    </div>`
        : ''
    }
    <p class="sub" style="margin-top:12px">${T.about.version}${esc(APPVER || '—')}</p>
    ${upd ? `<p class="sub">${T.about.updateTo}${esc(upd.version)} <button class="btn sm p" data-upd="1">${T.about.update}</button></p>` : ''}`;
}

export function aboutView(): string {
  return S.seenIntro ? homeView() : introView();
}
