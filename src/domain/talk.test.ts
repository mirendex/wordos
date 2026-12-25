import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DAY, PLUS } from '../core/util';
import { newSrsCard } from '../lib/srs';
import type { TalkScene } from './talk';
import { endTalk, talkSend } from './talk';

// the model, the store and the screen are stand-ins: what's under test is what a talk changes in
// the cards of WORDS.DB
const mocks = vi.hoisted(() => ({
  S: { words: [], mt: {} } as Record<string, unknown>,
  BANK: {} as Record<string, unknown[]>,
  chatReply: vi.fn(),
  chatReview: vi.fn(),
}));
vi.mock('../core/persist', () => ({
  S: mocks.S,
  BANK: mocks.BANK,
  save: () => undefined,
  scheduleBankSave: () => undefined,
}));
vi.mock('../core/paint', () => ({ paint: () => undefined }));
vi.mock('../services/llm', () => ({ ask: vi.fn() }));
vi.mock('../platform/speech', () => ({ speak: () => undefined }));
vi.mock('../platform/haptics', () => ({ haptic: () => undefined }));
vi.mock('../ui/windows', () => ({ winByApp: () => null }));
vi.mock('../ui/chat', () => ({ showChatStream: () => undefined }));
vi.mock('./chat', () => ({
  attachFix: () => undefined,
  chatReply: mocks.chatReply,
  chatReview: mocks.chatReview,
}));
vi.mock('./progress', () => ({ recalcLevel: () => undefined }));

const scene = (targets: string[]): TalkScene => ({
  id: 't',
  day: DAY(),
  format: 'scene',
  title: 'Регистрация',
  role: 'сотрудник стойки',
  task: 'зарегистрироваться',
  name: 'Ann',
  traits: '',
  extra: '',
  secret: '',
  targets,
  used: {},
  turns: [],
});

type Card = ReturnType<typeof newSrsCard>;
const srs = () => (mocks.S.vocab as { srs: Record<string, Card> }).srs;

vi.stubGlobal('document', { querySelector: () => null });

beforeEach(() => {
  Object.keys(mocks.BANK).forEach((w) => delete mocks.BANK[w]);
  mocks.S.vocab = {
    srs: {
      window: { ...newSrsCard(DAY()), b: 2, reps: 2 },
      ticket: { ...newSrsCard(DAY()), b: 2, reps: 2, due: PLUS(4) },
    },
  };
  mocks.S.talk = undefined;
  mocks.chatReply.mockResolvedValue({ reply: 'Sure.', ru: 'Конечно.' });
});

const start = (targets: string[]) => {
  mocks.S.talk = { cur: scene(targets), plan: null, played: [], done: 0, phrases: [] };
};

describe('what a talk does to the cards', () => {
  it('counts a due word said in it as its review', async () => {
    start(['window']);
    await talkSend('Could I sit by the window?');
    expect(srs().window.reps).toBe(3);
    expect(srs().window.due > DAY()).toBe(true);
  });

  it('leaves alone a word that is not due yet', async () => {
    start(['ticket']);
    const before = { ...srs().ticket };
    await talkSend('Here is my ticket.');
    expect(srs().ticket).toEqual(before);
  });

  it('makes cards of one-word fixes only, three at most', async () => {
    start([]);
    await talkSend('I go there yesterday.');
    mocks.chatReview.mockResolvedValue({
      summary: '',
      phrases: [],
      fixes: [
        { wrong: 'He want big house now', right: 'He wanted a very large house yesterday' },
        { wrong: 'I make a photo of it', right: 'I take a photo of it' },
        { wrong: 'She said me the truth', right: 'She told me the truth' },
        { wrong: 'I am here since Monday', right: 'I stayed here since Monday' },
        { wrong: 'He is good in chess', right: 'He is good at chess' },
      ],
    });
    await endTalk();
    const made = Object.keys(srs()).filter((w) => w !== 'window' && w !== 'ticket');
    expect(made).toEqual(['take', 'told', 'stayed']);
    expect(made.every((w) => srs()[w].due === DAY())).toBe(true);
  });
});
