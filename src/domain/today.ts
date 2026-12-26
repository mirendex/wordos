import { T } from '../i18n';
import { DAY } from '../core/util';
import { S, save } from '../core/persist';
import { freqInit } from './frequency';
import { dueWords, myWords, newToday, vocabState } from './vocab';
import { newInBatch } from '../lib/srs';
import { balloon, pingStep } from '../ui/tray';
import { talkTeaser } from './talk';
import {
  TARGET,
  Counters,
  Route,
  Step,
  StepKind,
  emptyCounters,
  newRoute,
  pickSteps,
  pickCelebration,
  gapSince,
  Celebration,
  Skills,
  SkillInfo,
  stepDone,
  swapStep,
  weekDays,
  WEEK_GOAL,
} from '../lib/today';

export { WEEK_GOAL };

function counters(): Counters {
  const v = vocabState();
  const total = Object.keys(v.log).reduce((a, d) => a + (v.log[d].n || 0) + (v.log[d].r || 0), 0);
  return {
    ...emptyCounters(),
    // cards answered ever, so only the ones after the route was made count
    cards: total,
    listen: (S.listen && S.listen.done) || 0,
    echo: (S.echo && S.echo.done) || 0,
    order: (S.order && S.order.done) || 0,
    diary: ((S.diary && S.diary.items) || []).length,
    talk: (S.talk && S.talk.done) || 0,
  };
}

// What is known of how each kind of work goes (see SkillInfo). A first look at the state fills it
// from what the programs already kept, so the first day's choice has something to go on.
export function skills(): Skills {
  if (!S.skills || typeof S.skills !== 'object') {
    const seed: Skills = {};
    const scores = (a: unknown): number[] =>
      Array.isArray(a) ? a.filter((x) => typeof x === 'number').slice(-20) : [];
    const items = ((S.diary && S.diary.items) || []) as { date?: string; n?: number }[];
    seed.listen = {
      last: null,
      count: scores(S.listen && S.listen.acc).length,
      scores: scores(S.listen && S.listen.acc),
    };
    seed.echo = {
      last: null,
      count: scores(S.echo && S.echo.acc).length,
      scores: scores(S.echo && S.echo.acc),
    };
    seed.diary = {
      last: items.length ? items[items.length - 1].date || null : null,
      count: items.length,
      scores: items.map((x) => diaryScore(x.n || 0)),
    };
    S.skills = seed;
  }
  return S.skills;
}

// a diary entry that needed no fixes is 100, and each fix takes 15 off, down to 30
export function diaryScore(fixes: number): number {
  return Math.max(30, 100 - fixes * 15);
}

// Notes that a kind of work was done, with how it went when it has a score. Said by the programs
// where the work is checked; the day's route and its reasons are built from it.
export function logSkill(kind: StepKind, score?: number): void {
  const all = skills();
  const k: SkillInfo = all[kind] || (all[kind] = { last: null, count: 0, scores: [] });
  k.last = DAY();
  k.count++;
  if (typeof score === 'number' && isFinite(score)) {
    k.scores.push(Math.round(score));
    if (k.scores.length > 20) k.scores = k.scores.slice(-20);
  }
  save();
}

// a step found done as the day's route is made, like the cards when nothing is due, is not a
// moment to mark
let quietUntil = 0;
// the step just filled, for the Today window to show it
let justDone = -1;

export function takeJustDone(): number {
  const i = justDone;
  justDone = -1;
  return i;
}

export function route(): Route {
  const t = S.today as Route | undefined;
  if (t && t.day === DAY() && Array.isArray(t.steps) && t.steps.length === 3) return t;
  quietUntil = Date.now() + 2500;
  freqInit();
  S.today = newRoute(DAY(), counters(), myWords(), pickSteps(skills(), DAY(), talkTeaser()));
  if (!Array.isArray(S.daysDone)) S.daysDone = [];
  save();
  return S.today;
}

// says the reasons of the steps again, in the language the interface has just been switched to
export function reworkWhys(): void {
  const r = route();
  const fresh = pickSteps(skills(), DAY(), talkTeaser());
  r.steps.forEach((s, i) => {
    if (s.why) s.why = fresh[i].kind === s.kind ? fresh[i].why : '';
  });
  save();
}

export function daysDone(): string[] {
  if (!Array.isArray(S.daysDone)) S.daysDone = [];
  return S.daysDone;
}

// how far a step is: what was done since the route was made and what fills it
export function progress(s: Step): { did: number; target: number } {
  const r = route();
  const did = Math.max(
    0,
    (counters()[s.kind as keyof Counters] || 0) - (r.base[s.kind as keyof Counters] || 0),
  );
  return { did: Math.min(did, TARGET[s.kind]), target: TARGET[s.kind] };
}

// the reading step is waiting to be marked
export function readStepOpen(): boolean {
  return route().steps.some((s) => s.kind === 'read' && !s.done);
}

let seenDay: string | null | undefined;

// true once for each day, the first time it is asked: the day the app was last used on is
// taken from the saved route, so it must be asked before anything paints
export function newDay(): boolean {
  if (seenDay === undefined) seenDay = (S.today && S.today.day) || null;
  const day = DAY();
  const fresh = seenDay !== day;
  seenDay = day;
  route();
  return fresh;
}

export function isFinished(): boolean {
  return route().steps.every((s) => s.done);
}

export function stepsDone(): number {
  return route().steps.filter((s) => s.done).length;
}

// whether there is nothing to do in the cards step today: no reviews due and the day's new
// words are all taken
export function cardsAllDone(): boolean {
  return !dueWords().length && !newInBatch(0, newToday());
}

// Marks the steps the counters have filled. Cheap and safe to call on every paint: it changes
// nothing and saves nothing unless a step has just been filled.
export function syncToday(): void {
  const r = route();
  const now = counters();
  const v = vocabState();
  const queueDone = v.queue.length > 0 && v.i >= v.queue.length;
  let filled = -1;
  r.steps.forEach((s, i) => {
    if (s.done) return;
    const ok =
      s.kind === 'cards'
        ? cardsAllDone() || stepDone('cards', now, r.base, queueDone)
        : stepDone(s.kind, now, r.base);
    if (ok) {
      s.done = true;
      filled = i;
    }
  });
  if (filled >= 0) finish(r, filled);
}

// A step has just been filled. When it was the last, the day is marked as finished and the route
// is celebrated; otherwise the step gets its note.
function finish(r: Route, i: number): void {
  const days = daysDone();
  const all = r.steps.every((s) => s.done);
  const first = all && days.indexOf(r.day) < 0;
  if (first) {
    days.push(r.day);
    if (days.length > 30) S.daysDone = days.slice(-30);
  }
  save();
  if (Date.now() < quietUntil) return;
  justDone = i;
  if (first) {
    const sum = summary();
    const kind: Celebration = pickCelebration({
      weekCount: weekCount(),
      gap: gapSince(days, r.day),
      cards: sum.cards,
      right: sum.right,
    });
    setTimeout(() => balloon(kind, celebrationText(kind)), 600);
  } else if (!all) {
    pingStep(i);
  }
}

// the words in the balloon
export function celebrationText(kind: Celebration): { title: string; line: string; cells?: boolean[] } {
  const sum = summary();
  const cards = sum.cards;
  const pct = sum.cards ? Math.round((sum.right / sum.cards) * 100) : 0;
  if (kind === 'sparkle') return { title: T.today.cleanDay, line: T.today.cleanLine(pct, cards) };
  if (kind === 'wave')
    return {
      title: T.today.weekClosed,
      line: T.today.weekLine(weekCount(), WEEK_GOAL),
      cells: weekRow().map((x) => x.done),
    };
  if (kind === 'sunrise') return { title: T.today.welcomeBack, line: T.today.welcomeLine };
  return {
    title: T.today.routeDone,
    line: T.today.routeLine(cards, pct),
  };
}

// the reader's "read it" button: the reading step has no counter of its own
export function markRead(): void {
  const r = route();
  const s = r.steps.find((x) => x.kind === 'read');
  if (!s || s.done) return;
  s.done = true;
  logSkill('read');
  finish(r, r.steps.indexOf(s));
}

export function swap(i: number): void {
  const r = route();
  if (!r.steps[i]) return;
  r.steps[i] = swapStep(r.steps[i]);
  save();
}

export function weekRow(): { day: string; done: boolean }[] {
  return weekDays(daysDone(), DAY());
}

export function weekCount(): number {
  return weekRow().filter((x) => x.done).length;
}

// what the day came to
export function summary(): { cards: number; right: number; learned: number; words: number; added: number } {
  const v = vocabState();
  const l = v.log[DAY()] || { n: 0, r: 0, ok: 0, up: 0 };
  const words = myWords();
  return {
    cards: (l.n || 0) + (l.r || 0),
    right: l.ok || 0,
    learned: l.up || 0,
    words,
    // a route saved before the day's first count was kept has nothing to compare with
    added: Math.max(0, words - (route().words0 ?? words)),
  };
}

// the words started most recently and not yet learned, to be worked into the day's text
export function recentWords(limit = 5): string[] {
  const v = vocabState();
  return Object.keys(v.srs)
    .filter((w) => !v.srs[w].skip && v.srs[w].b < 4 && /^[a-z']+$/.test(w))
    .sort((a, b) => String(v.srs[b].first).localeCompare(String(v.srs[a].first)))
    .slice(0, limit);
}

export type { Step, StepKind };
