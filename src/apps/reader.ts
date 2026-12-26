import { T } from '../i18n';
import { meaningOf } from '../lib/meaning';
import { wordMeaning } from '../domain/bank';
import { esc, cefr, tone } from '../lib/scale';
import { errHint, partialField } from '../lib/json';
import { paint } from '../core/paint';
import { S, save } from '../core/persist';
import { ask, askStream } from '../services/llm';
import { fetchMeaning } from '../services/translate';
import { freqInit, RANK } from '../domain/frequency';
import { coursePos, vocabState } from '../domain/vocab';
import { readStepOpen } from '../domain/today';
import { winByApp, Win } from '../ui/windows';

export function textWords(body: string): { w: string; r: number }[] {
  freqInit();
  const v = vocabState();
  const seen: Record<string, 1> = {};
  const out: { w: string; r: number }[] = [];
  String(body || '')
    .split(/\s+/)
    .forEach((raw) => {
      const c = raw.replace(/[^A-Za-z']/g, '').toLowerCase();
      if (!c || c.length < 3 || seen[c]) return;
      seen[c] = 1;
      const r = RANK![c];
      if (!r) return; // outside the dictionary: too rare
      if (v.known[c] || v.srs[c]) return; // already known
      if (r <= coursePos()) return; // the course has already covered it
      out.push({ w: c, r });
    });
  return out.sort((a, b) => a.r - b.r).slice(0, 14);
}

export function harvestHtml(w: Win): string {
  const list = w.data.harvest || [];
  const picked = w.data.hpick || {};
  if (!list.length) return `<div class="note"><div class="l">${T.read.noNew}</div></div>`;
  const chosen = Object.keys(picked).filter((k) => picked[k]).length;
  return `<div class="note" style="margin-top:12px">
    <b style="font-family:var(--px);font-size:15px">${T.read.wordsTitle}</b>
    <div class="sub">${T.read.wordsSub}</div>
    <div class="chips" style="margin-top:10px">${list
      .map(
        (x: { w: string; r: number }, i: number) =>
          `<button class="chip" data-hpick="${i}" aria-pressed="${picked[i] ? 'true' : 'false'}">${esc(x.w)} <span style="color:var(--grey);font-size:11px">#${x.r}</span></button>`,
      )
      .join('')}</div>
    <div class="rowb"><button class="btn p sm" data-hadd="1"${chosen ? '' : ' disabled'}>${T.read.toCourse(chosen)}</button>
      <button class="btn sm" data-hall="1">${chosen === list.length ? T.read.none : T.read.all}</button>
      <button class="btn sm" data-hclose="1">${T.read.close}</button></div></div>`;
}

export function readView(w: Win): string {
  const t = w.data.text;
  if (w.data.stream) return `<div data-stream>${streamHtml(w.data.stream)}</div>`;
  if (!t)
    return `${
      w.data.err
        ? `<div class="note"><b style="font-family:var(--px);font-size:15px">${T.read.failed}</b>
      <div class="l">${esc(w.data.err)}</div>
      ${errHint(w.data.err) ? `<div class="l" style="color:var(--grey)">${esc(errHint(w.data.err))}</div>` : ''}
      <div class="rowb"><button class="btn sm" data-app="setup">${T.common.changeModel}</button></div></div>`
        : ''
    }
      <h3 class="h">${T.read.title}</h3><p class="sub">${T.read.sub}</p>
      <div class="chips">${T.read.topics.map((t) => `<button class="chip" data-topic="${esc(t[1])}">${esc(t[0])}</button>`).join('')}</div>
      <div class="rowb"><button class="btn sm" data-owntopic="1">${T.read.ownTopic}</button>
      ${S.read.last ? `<button class="btn sm" data-again="1">${T.read.lastText}</button>` : ''}</div>`;
  return `<h3 class="h">${esc(t.title || '')}</h3>
      <div class="read" style="margin-top:10px">${t.body
        .split(/\s+/)
        .map(
          (word: string, i: number) =>
            `<w data-w="${i}" class="${S.words.find((x: { en: string }) => x.en.toLowerCase() === word.replace(/[^A-Za-z'-]/g, '').toLowerCase()) ? 'saved' : ''}">${esc(word)}</w>`,
        )
        .join(' ')}</div>
      ${
        w.data.pop
          ? `<div class="pop"><b>${esc(w.data.pop.en)}</b> · ${esc(w.data.pop.ru)}
        <p class="sub" style="margin-top:4px">${esc(w.data.pop.note || (w.data.pop.wip ? T.read.checking : ''))}</p>
        <div class="rowb"><button class="btn sm" data-saveword="1">${T.read.toNotes}</button>
        <button class="btn sm" data-speak="${esc(w.data.pop.en)}">${T.read.aloud}</button></div></div>`
          : ''
      }
      <div class="rowb"><button class="btn sm" data-speak="${esc(t.body)}">${T.read.readAloud}</button>
      <button class="btn sm" data-newtext="1">${T.read.otherText}</button>
      <button class="btn p sm" data-harvest="1">${T.read.harvest}</button>
      ${readStepOpen() ? `<button class="btn sm" data-tread="1">${T.read.done}</button>` : ''}</div>
      ${w.data.harvest ? harvestHtml(w) : ''}`;
}

export function randomTopic(): string {
  return T.read.topics[Math.floor(Math.random() * T.read.topics.length)][1];
}

function textPrompt(topic: string, words: string[] = []): string {
  const length = S.level < 42 ? '50-70' : S.level < 60 ? '80-110' : S.level < 75 ? '110-140' : '140-180';
  return T.ai.text(topic, words, cefr(S.level), tone(S.level), length);
}

// the text as it is being written, the title first and then the body, with a caret at its end;
// until the first words come, the usual loading box
function streamHtml(st: { title: string; body: string }): string {
  if (!st.title && !st.body)
    return `<div class="loadbox"><div class="pix"><i></i><i></i><i></i><i></i><i></i></div>
      <b>${T.read.writing}</b><span>${T.read.yourLevel}</span><div class="scan"></div></div>`;
  return `<h3 class="h">${esc(st.title)}${st.body ? '' : '<span class="caret"></span>'}</h3>
      <div class="read" style="margin-top:10px">${st.body ? esc(st.body) + '<span class="caret"></span>' : ''}</div>`;
}

// puts the growing text straight into the window, so the rest of the screen isn't redrawn with
// every word
function showStream(w: Win): void {
  const el = document.querySelector(`.win[data-k="${CSS.escape(w.key)}"] [data-stream]`);
  if (el) el.innerHTML = streamHtml(w.data.stream);
  else paint();
}

export async function getText(topic: string, words: string[] = []): Promise<void> {
  const w = winByApp('read')!;
  w.data.err = '';
  w.data.pop = null;
  w.data.harvest = null;
  w.data.text = null;
  w.data.stream = { title: '', body: '' };
  paint();
  try {
    const r = await askStream(textPrompt(topic, words), (raw) => {
      if (!w.data.stream) return;
      w.data.stream.title = partialField(raw, 'title') || '';
      w.data.stream.body = partialField(raw, 'body') || '';
      showStream(w);
    });
    if (!r || !r.body) throw new Error(T.err.noText);
    w.data.text = r;
    S.read.last = r;
    save();
  } catch (e) {
    w.data.err = (e as Error).message || T.err.failed;
  }
  w.data.stream = null;
  paint();
}

// The word shows up at once with whatever translation is already known (the cards, the free
// dictionary), and the model's reading of it in this very sentence replaces it when it comes
export async function lookup(word: string, sentence: string): Promise<void> {
  const w = winByApp('read')!;
  const clean = word.replace(/[^A-Za-z'-]/g, '');
  if (!clean) return;
  const lc = clean.toLowerCase();
  const known = wordMeaning(lc);
  w.data.pop = { en: clean, ru: known || '...', note: '', wip: true };
  paint();
  const same = () => w.data.pop && w.data.pop.en === clean;
  if (!known)
    fetchMeaning(lc).then((t) => {
      if (t && same() && w.data.pop.wip) {
        w.data.pop.ru = t;
        paint();
      }
    });
  try {
    const r = await ask(T.ai.wordInContext(clean, sentence, cefr(S.level)));
    if (same()) w.data.pop = { en: clean, ru: meaningOf(r) || w.data.pop.ru, note: r.note || '' };
  } catch {
    if (same())
      w.data.pop =
        w.data.pop.ru && w.data.pop.ru !== '...'
          ? { en: clean, ru: w.data.pop.ru, note: '' }
          : { en: clean, ru: T.read.noMeaning, note: T.read.tryAgain };
  }
  paint();
}
