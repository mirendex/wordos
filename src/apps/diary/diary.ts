import { T } from '../../i18n';
import { esc, cefr } from '../../lib/scale';
import { DAY } from '../../core/util';
import { paint } from '../../core/paint';
import { S, save } from '../../core/persist';
import { ask } from '../../services/llm';
import { recalcLevel } from '../../domain/progress';
import { diaryScore, logSkill } from '../../domain/today';
import { winByApp, Win } from '../../ui/windows';
import { diaryState } from './state';

const DTOPIC = [
  'what you worked on today',
  'something that annoyed you',
  'a small win',
  'what you plan tomorrow',
  'a person you talked to',
  'something you learned',
  'what you would change about your work',
  'a place you want to visit',
];

export function diaryView(w: Win): string {
  const d = diaryState();
  if (w.data.busy)
    return `<div class="loadbox"><div class="pix"><i></i><i></i><i></i><i></i><i></i></div>
    <b>${T.diary.busy}</b><span>${T.diary.busySub}</span><div class="scan"></div></div>`;
  if (w.data.res) {
    const r = w.data.res;
    return `<h3 class="h">${T.diary.checked}</h3>
      <div class="letter"><div class="txt">${esc(r.text)}</div></div>
      ${
        (r.fixes || []).length
          ? `<div class="note"><b style="font-family:var(--px);font-size:15px">${T.diary.fixes}</b>
        ${r.fixes.map((f: { wrong: string; right: string; why?: string }) => `<div class="l"><s>${esc(f.wrong)}</s> → <em>${esc(f.right)}</em><p>${esc(f.why || '')}</p></div>`).join('')}
        <div class="rowb"><button class="btn sm" data-dsave="1">${T.diary.toNotes}</button></div></div>`
          : `<div class="note">${T.diary.clean}</div>`
      }
      ${
        r.natural
          ? `<div class="note" style="background:#E4EDDD"><b style="font-family:var(--px);font-size:15px">${T.diary.native}</b>
        <div class="l">${esc(r.natural)}</div>
        <div class="rowb"><button class="btn sm" data-speak="${esc(r.natural)}">${T.common.aloud}</button></div></div>`
          : ''
      }
      <div class="rowb"><button class="btn p" data-dnew="1">${T.diary.newEntry}</button></div>`;
  }
  const topic = DTOPIC[new Date().getDate() % DTOPIC.length];
  return `<h3 class="h">${T.diary.title}</h3>
    <p class="sub">${T.diary.sub}</p>
    <div class="note" style="margin-top:10px"><div class="l">${T.diary.prompt}<b>${esc(topic)}</b></div></div>
    <textarea class="ta" data-diary placeholder="Write a few lines in English">${esc(d.draft || '')}</textarea>
    ${d.draft ? `<p class="sub">${T.common.draftSaved}</p>` : ''}
    <div class="rowb"><button class="btn p" data-dcheck="1">${T.diary.save}</button>
      <span class="sub" style="align-self:center">${T.diary.entries(d.items.length)}</span></div>
    ${d.err ? `<div class="note"><div class="l">${esc(d.err)}</div></div>` : ''}
    ${
      d.items.length
        ? `<h3 class="h" style="margin-top:18px">${T.diary.earlier}</h3>
      ${d.items
        .slice(-5)
        .reverse()
        .map(
          (x: { text: string; date: string; n: number }) =>
            `<div class="item"><div>
        <span class="en">${esc(x.text.slice(0, 90))}${x.text.length > 90 ? '...' : ''}</span>
        <div class="ru">${esc(x.date)} · ${T.diary.fixCount(x.n)}</div></div></div>`,
        )
        .join('')}`
        : ''
    }`;
}

export async function diaryCheck(): Promise<void> {
  const w = winByApp('diary')!;
  const d = diaryState();
  const ta = document.querySelector('textarea[data-diary]') as HTMLTextAreaElement | null;
  const text = (ta ? ta.value : '').trim();
  if (!text) {
    d.err = T.diary.empty;
    paint(true);
    return;
  }
  if (ta) ta.blur();
  w.data.busy = true;
  d.err = '';
  paint(true);
  try {
    const r = await ask(T.ai.diary(cefr(S.level), text));
    const fixes = (Array.isArray(r.fixes) ? r.fixes : []).filter(
      (f: { wrong?: string; right?: string }) => f && f.wrong && f.right,
    );
    const lvl =
      typeof r.level === 'number' && isFinite(r.level)
        ? Math.max(0, Math.min(100, Math.round(r.level)))
        : null;
    d.items.push({ date: DAY(), text, n: fixes.length, level: lvl });
    logSkill('diary', diaryScore(fixes.length));
    if (d.items.length > 40) d.items = d.items.slice(-40);
    w.data.res = { text, fixes, natural: r.natural || '' };
    d.draft = '';
    recalcLevel();
    save();
  } catch (e) {
    d.err = (e as Error).message || T.err.failed;
  }
  w.data.busy = false;
  paint();
}
