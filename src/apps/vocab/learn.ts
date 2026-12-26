import { T } from '../../i18n';
import { sameLang, sentenceMeaning, wordMeaning } from '../../domain/bank';
import { esc } from '../../lib/scale';
import { errHint } from '../../lib/json';
import { mask } from '../../lib/text';
import { DAY } from '../../core/util';
import { SR } from '../../platform/speech';
import { RANK } from '../../domain/frequency';
import { dueWords, newToday, vocabState } from '../../domain/vocab';
import { BATCH, newInBatch } from '../../lib/srs';
import { bankSplit, dealingWords } from '../../domain/cards';
import { dealHtml } from '../../ui/deal';
import { Win } from '../../ui/windows';

export function learnView(w: Win): string {
  const v = vocabState();
  const dealing = dealingWords();
  if (w.data.busy) return dealHtml(T.common.dealing, T.vocab.writing(dealing.length));
  const c = v.queue[v.i];
  if (!c && dealing.length) return dealHtml(T.vocab.fewMore, T.vocab.finishing(dealing.length));
  if (!c) {
    const due = dueWords().length;
    if (v.err) {
      const hint = errHint(v.err);
      return `<h3 class="h">${T.common.noPack}</h3>
      <p class="sub">${esc(v.err)}</p>
      ${hint ? `<p class="sub" style="margin-top:8px">${esc(hint)}</p>` : ''}
      <div class="rowb"><button class="btn p" data-more="1">${T.vocab.retry}</button>
        <button class="btn" data-app="setup">${T.common.changeModel}</button></div>`;
    }
    const fresh = newInBatch(due, newToday());
    const bank = bankSplit();
    const why = due > BATCH ? T.vocab.newLater(BATCH) : !due && !fresh ? T.vocab.newEnough(newToday()) : '';
    return `<h3 class="h">${v.queue.length ? T.common.packDone : T.vocab.cards}</h3>
      <p class="sub">${due ? T.vocab.dueReady(due) : T.vocab.nothingDue}</p>
      ${why ? `<p class="sub">${why}</p>` : ''}
      <p class="sub">${T.vocab.bank(bank.fresh, bank.review, navigator.onLine)}</p>
      <div class="rowb">${
        due
          ? `<button class="btn p" data-more="1">${fresh ? T.vocab.reviewMore : T.vocab.review}</button>`
          : fresh
            ? `<button class="btn p" data-more="1">${T.vocab.takeWords}</button>`
            : `<button class="btn" data-more="new">${T.vocab.moreNew}</button>`
      }
        <button class="btn" data-vtab="stats">${T.vocab.stats}</button></div>`;
  }
  const parts = String(c.sentence || '').split('___');
  const s2 = v.srs[c.w];
  const tip = sameLang(c) ? c.tip : '';
  const audio = v.mode === 'audio' && !v.shown;
  const prog = Math.round((v.i / Math.max(1, v.queue.length)) * 100);
  return `
  <div class="cardhead">
    <div class="cprog"><i style="width:${prog}%"></i></div>
    <div class="crow">
      <span class="ctag ${c.rev ? 'rev' : 'new'}">${c.rev ? T.common.review(s2 ? s2.reps : 1) : T.common.isNew}</span>
      <span class="ctag">#${RANK![c.w] || '?'}</span>
      ${dealing.length ? `<span class="ctag wip">${T.vocab.beingWritten(dealing.length)}</span>` : ''}
      <span class="cnum">${v.i + 1}/${v.queue.length}</span>
    </div>
  </div>

  ${
    audio
      ? `<div class="earbox" style="margin-top:12px">
      <div class="ear"><svg width="44" height="44" viewBox="0 0 17 17"><path d="M3 6h3l4-3v11l-4-3H3z" fill="#EDE7D8" stroke="#16151A"/><path d="M12 6c1 1 1 4 0 5M14 4c2 2 2 7 0 9" stroke="#39479E" fill="none"/></svg></div>
      <div><div class="sub">${T.vocab.wholeSentence}</div>
      <div class="rowb" style="margin-top:8px"><button class="btn sm" data-say="${esc(String(c.sentence || '').replace('___', c.w))}">${T.vocab.onceMore}</button></div></div>
    </div>`
      : `<div class="sentence">${esc(parts[0] || '')}${
          v.shown
            ? `<em>${esc(c.w)}</em>`
            : `<input class="inline" id="vans" size="${Math.max(4, c.w.length)}" style="width:${Math.max(4, c.w.length) + 1}ch"
          placeholder="${esc(mask(c.w, v.hint || 0).replace(/ /g, ''))}" autocomplete="off" spellcheck="false"
          autocapitalize="off" autocorrect="off" enterkeyhint="done">`
        }${esc(parts[1] || '')}</div>
    <div class="trans">${esc(sentenceMeaning(c))}</div>`
  }

  ${
    v.shown
      ? `
    <div class="answer ${v.res === 'no' ? 'bad' : v.res === 'peek' ? '' : 'good'}">
      <div class="aword">${esc(c.w)}${c.ipa ? ` <span class="ipa">[${esc(c.ipa)}]</span>` : ''}
        <button class="btn sm" data-speak="${esc(c.w)}">${T.common.sound}</button></div>
      <div class="aru">${esc((sameLang(c) && c.word_ru) || wordMeaning(c.w))}</div>
      <div class="averdict">${v.res === 'ok' ? T.common.right : v.res === 'typo' ? T.common.typo : v.res === 'peek' ? T.vocab.peek : T.common.rightAnswer}</div>
    </div>
    ${
      c.forms || tip
        ? `<div class="grammar">
      ${c.forms ? `<div><span>${T.vocab.forms}</span>${esc(c.forms)}</div>` : ''}
      ${tip ? `<div><span>${T.common.note}</span>${esc(tip)}</div>` : ''}</div>`
        : ''
    }
    ${
      v.mode === 'audio'
        ? `<div class="sentence sm">${esc(String(c.sentence || '').replace('___', c.w))}</div>
      <div class="trans">${esc(sentenceMeaning(c))}</div>`
        : ''
    }
    ${v.res === 'peek' ? '' : `<div class="sub" style="margin-top:10px">${T.vocab.nextTime}${v.srs[c.w] ? (v.srs[c.w].due === DAY() ? T.vocab.sameDay : v.srs[c.w].due) : ''}</div>`}
    <div class="actions">
      ${
        v.res === 'peek'
          ? `<button class="btn p big" data-vknow="1">${T.vocab.knowRemove}</button>
          <button class="btn" data-vnotknow="1">${T.common.dontKnow}</button>`
          : `<button class="btn p big" data-vnext="1">${T.common.next}</button>
          <button class="btn" data-speak="${esc(String(c.sentence || '').replace('___', c.w))}">${T.common.sound}</button>`
      }
    </div>`
      : `<div class="actions">
      <button class="btn p big" data-vcheck="1">${T.common.check}</button>
      <button class="btn" data-vhint="1">${T.common.letter}</button>
      ${SR ? '<button class="btn" data-voice="1">' + (v.rec ? T.voice.listening : T.voice.button) + '</button>' : ''}
    </div>
    <div class="minor">
      <button class="btn sm" data-vskip="1">${T.common.dontKnow}</button>
      <button class="btn sm" data-vpeek="1">${T.vocab.alreadyKnow}</button>
      <button class="btn sm ${v.mode === 'audio' ? 'p' : ''}" data-vmode="${v.mode === 'audio' ? 'text' : 'audio'}">${v.mode === 'audio' ? T.vocab.backToText : T.vocab.byEar}</button>
    </div>`
  }`;
}
