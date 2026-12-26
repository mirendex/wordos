import { LANG, LANGS, T } from '../i18n';
import { esc } from '../lib/scale';
import { S } from '../core/persist';
import { HAP_STEPS, hapStep, hapText } from '../platform/haptics';
import { MERR, MFREE, MLOAD, MODELS, MQ } from '../services/models';
import { Win } from '../ui/windows';

// the language switch, in SETUP and on the first screen
export function langButtons(): string {
  return LANGS.map(
    ([l, name]) =>
      `<button class="btn sm ${l === LANG ? 'p' : ''}" lang="${l}" aria-pressed="${l === LANG}" data-lang="${l}">${name}</button>`,
  ).join('');
}

export function setupView(w: Win): string {
  const cfg = S.cfg || {};
  const vl = (w && w.data && w.data.voices) || null;
  const q = MQ.trim().toLowerCase();
  let list = MODELS;
  if (MFREE) list = list.filter((m) => (m.pin === 0 && m.pout === 0) || m.id.indexOf(':free') >= 0);
  if (q)
    list = list.filter((m) => m.id.toLowerCase().indexOf(q) >= 0 || m.name.toLowerCase().indexOf(q) >= 0);
  const cur = MODELS.find((m) => m.id === cfg.model);
  return `<h3 class="h">${T.setup.language}</h3>
    <div class="rowb">${langButtons()}</div>
    <p class="sub">${T.setup.languageSub}</p>

    <h3 class="h" style="margin-top:18px">${T.setup.key}</h3>
    <p class="sub">${T.setup.keySub}</p>
    <input class="answ" id="orkey" value="${esc(cfg.key || '')}" placeholder="sk-or-v1-..." autocomplete="off" spellcheck="false">
    <div class="rowb"><button class="btn p" data-savekey="1">${T.setup.saveKey}</button>
      ${cfg.key ? `<button class="btn sm" data-clearkey="1">${T.setup.clearKey}</button>` : ''}</div>

    <h3 class="h" style="margin-top:18px">${T.setup.voice}</h3>
    <div class="rowb">
      <button class="btn sm" data-speak="This is how the voice sounds.">${T.common.listen}</button>
      <button class="btn sm" data-voices="1">${T.setup.pickVoice}</button>
      ${[0.8, 0.9, 1.0, 1.1].map((r) => `<button class="btn sm ${(cfg.rate || 1.0) === r ? 'p' : ''}" data-rate="${r}">${r.toFixed(1)}x</button>`).join('')}
    </div>
    ${cfg.voice ? `<p class="sub">${T.setup.now}${esc(cfg.voice)}</p>` : ''}
    ${
      vl
        ? `<div class="note"><b style="font-family:var(--px);font-size:15px">${T.setup.voices}</b>
      ${vl
        .map(
          (v: { name?: string; voiceURI?: string; lang?: string }, i: number) =>
            `<div class="wrow"><b>${esc(v.name || v.voiceURI || T.setup.voiceN(i))}</b>
        <div class="acts"><button class="btn sm" data-pickvoice="${i}">${T.setup.pick}</button></div>
        <span>${esc(v.lang || '')}</span></div>`,
        )
        .join('')}</div>`
        : ''
    }

    <h3 class="h" style="margin-top:18px">${T.setup.haptics}</h3>
    <p class="sub">${T.setup.hapticsSub}</p>
    <div class="pslider" data-slider="hap">
      <div class="ptrack">${'<i></i>'.repeat(10)}</div>
      <div class="pfill" style="width:${(hapStep() / HAP_STEPS) * 100}%"></div>
      <div class="pknob" style="left:${(hapStep() / HAP_STEPS) * 100}%"></div>
    </div>
    <div class="pscale"><i style="left:0%">${T.setup.quiet}</i><i style="left:50%">${T.setup.medium}</i><i style="left:100%">${T.setup.strong}</i></div>
    <div class="cov" id="haptxt">${hapText()}</div>
    <div class="rowb"><button class="btn sm" data-haptest="1">${T.setup.test}</button>
      <button class="btn sm" data-hapdef="1">${T.common.reset}</button></div>

    <h3 class="h" style="margin-top:18px">${T.setup.reminder}</h3>
    <p class="sub">${T.setup.reminderSub}</p>
    <div class="rowb">
      <button class="btn sm ${cfg.notify ? 'p' : ''}" data-notify="1">${cfg.notify ? T.setup.on : T.setup.off}</button>
      ${[9, 13, 19, 21].map((x) => `<button class="btn sm ${(cfg.notifyHour || 19) === x ? 'p' : ''}" data-nhour="${x}">${x}:30</button>`).join('')}
    </div>

    <h3 class="h" style="margin-top:18px">${T.setup.model}</h3>
    <div class="note"><div class="l">${T.setup.now}<b style="font-family:var(--mo)">${esc(cfg.model || T.setup.noModel)}</b>
      ${cur ? `<p>${cur.ctx ? Math.round(cur.ctx / 1000) + T.setup.context : ''}${cur.pin === 0 && cur.pout === 0 ? T.setup.free : '$' + cur.pin.toFixed(2) + ' / $' + cur.pout.toFixed(2) + T.setup.perMillion}</p>` : ''}</div></div>
    <input class="answ" id="mq" value="${esc(MQ)}" placeholder="${T.setup.search}" autocomplete="off" data-msearch>
    <div class="rowb">
      <button class="btn sm ${MFREE ? 'p' : ''}" data-mfree="1">${T.setup.onlyFree}</button>
      <button class="btn sm" data-mreload="1">${MLOAD ? T.setup.refreshing : T.setup.refresh}</button>
      <span class="sub" style="align-self:center">${MODELS.length ? T.setup.count(MODELS.length) : ''}</span>
    </div>
    ${MERR ? `<div class="note" style="margin-top:10px"><div class="l">${esc(MERR)}</div></div>` : ''}
    ${
      MLOAD && !MODELS.length
        ? `<div class="loadbox"><div class="pix"><i></i><i></i><i></i><i></i><i></i></div>
      <b>${T.setup.loading}</b><span>openrouter.ai</span><div class="scan"></div></div>`
        : ''
    }
    <div style="margin-top:10px">${list
      .slice(0, 40)
      .map(
        (m) => `<div class="wrow">
      <b style="min-width:0;flex:1">${esc(m.name)}<div class="sub" style="font-size:11px">${esc(m.id)}</div></b>
      <span>${m.ctx ? Math.round(m.ctx / 1000) + 'k · ' : ''}${m.pin === 0 && m.pout === 0 ? 'free' : '$' + m.pin.toFixed(2) + '/$' + m.pout.toFixed(2)}</span>
      <button class="btn sm ${cfg.model === m.id ? 'p' : ''}" data-pickmodel="${esc(m.id)}">${cfg.model === m.id ? T.setup.picked : T.setup.pick}</button>
    </div>`,
      )
      .join('')}</div>
    ${list.length > 40 ? `<p class="sub">${T.setup.first40(list.length)}</p>` : ''}
    ${!list.length && MODELS.length ? `<p class="sub">${T.setup.nothing}</p>` : ''}`;
}
