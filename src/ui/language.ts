import { Lang, LANG, setLang } from '../i18n';
import { paint } from '../core/paint';
import { S, save } from '../core/persist';
import { reworkWhys } from '../domain/today';
import { talkState } from '../domain/talk';
import { goalState } from '../apps/goal/state';
import { notifyPlan } from '../platform/notify';
import { warm } from '../services/warm';
import { forgetWindowNotes } from './windows';

const noMeanings = (pool: unknown) =>
  Array.isArray(pool) ? pool.map((x: { en: string }) => ({ en: x.en, ru: '' })) : pool;

// Switches the interface's language. Progress, notes, goals and finished talks stay as they are;
// what is only on the table right now (a batch of cards, a round of a game, a sentence with its
// meaning) was put there in the other language, so it is cleared and comes back in this one.
export function switchLang(l: Lang): void {
  if (l === LANG) return;
  S.cfg.lang = l;
  setLang(l);

  if (S.vocab) Object.assign(S.vocab, { queue: [], i: 0, shown: false, res: null, hint: 0, err: '' });
  if (S.listen) Object.assign(S.listen, { cur: null, pool: noMeanings(S.listen.pool), err: '' });
  if (S.echo) Object.assign(S.echo, { cur: null, pool: noMeanings(S.echo.pool), last: null, err: '' });
  if (S.order)
    Object.assign(S.order, {
      words: [],
      picked: [],
      src: '',
      msg: '',
      ru: '',
      err: '',
      pool: noMeanings(S.order.pool),
    });
  if (S.diary) S.diary.err = '';
  // the games keep their scores and deal again; a round of FIVE has nothing said in it until it ends
  if (S.five && (S.five.done || S.five.msg)) Object.assign(S.five, S.five.done ? { word: '' } : { msg: '' });
  if (S.hang) S.hang.word = '';
  if (S.pairs) Object.assign(S.pairs, { cards: [], open: [], done: [], ready: false });
  if (S.fw) Object.assign(S.fw, { tiles: [], words: [], found: [], used: [], picked: [], msg: '' });
  // the terminal starts its log again on the same machine, and a machine put together ahead is
  // dropped: its hint is in the other language
  if (S.term) Object.assign(S.term, { out: [], cwd: '~', spare: null });

  // a talk nobody has answered yet is made anew; one that is going on is left to end as it began
  const k = talkState();
  k.err = '';
  if (k.cur && !k.cur.done && !k.cur.turns.some((t) => t.who === 'me')) {
    const { day, format } = k.cur;
    k.cur = null;
    const i = k.played.findIndex((p) => p.day === day && p.format === format);
    if (i >= 0) k.played.splice(i, 1);
  }
  goalState().err = '';
  reworkWhys();

  forgetWindowNotes();
  save();
  notifyPlan();
  paint(true);
  setTimeout(() => warm(true), 500);
}
