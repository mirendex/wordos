import type { Texts } from './index';

// The English interface: nothing is translated, meanings are given in simple English. See index.ts.

const n1 = (n: number, one: string, many = one + 's') => `${n} ${n === 1 ? one : many}`;

export const en: Texts = {
  days: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],

  common: {
    sound: 'sound',
    listen: 'Listen',
    aloud: 'aloud',
    next: 'Next',
    check: 'Check',
    show: 'Show',
    start: 'Start',
    again: 'Play again',
    slow: 'Slowly',
    reset: 'Reset',
    fresh: 'New set',
    toWords: 'Go to words',
    toNotes: 'to notes',
    changeModel: 'Change model',
    letter: 'Letter',
    dontKnow: "Don't know",
    note: 'note',
    isNew: 'new',
    review: (n) => 'review ' + n,
    right: 'correct',
    typo: 'almost, just a typo',
    rightAnswer: 'the right answer',
    today: 'today',
    draftSaved: 'Draft saved: it will be here if you close the app.',
    noPack: "That didn't work",
    packDone: 'Batch finished',
    dealing: 'shuffling the deck',
    avgAccuracy: 'average accuracy',
    quote: (s) => '“' + s + '”',
  },

  err: {
    failed: "that didn't work",
    empty: 'the answer was empty',
    generic: 'error',
    noKey: 'no OpenRouter key',
    badKey: 'the key was not accepted, check it in SETUP',
    noMoney: 'your OpenRouter balance is empty',
    tooOften: 'too many requests, wait a minute',
    emptyReply: 'the model sent an empty answer, try another one in SETUP',
    notJson: 'the model did not answer in JSON',
    cutOff: ' (the answer hit the length limit)',
    models: (m) => 'could not load the list: ' + m,
    noText: 'the model sent no text',
    noScene: 'the model did not come up with a scene',
    noScenarios: 'the model did not suggest any scenarios',
    noCards: (scene, seen) => 'the model sent no usable cards for the scenario “' + scene + '”' + seen,
    gotSome: (n, sample) => ` (got ${n}, for example: “${sample}”)`,
    gotNone: (sample) => ` (no list of cards in the answer, got: “${sample}”)`,
    questCode: 'the answer has no four-digit code',
    questFiles: 'too few files',
    questLock: 'there is no locked file',
    didntHear: "didn't catch that",
    hintNetwork:
      "Couldn't reach OpenRouter. Check your internet connection and try again. The model is not to blame.",
    hintBatch:
      'This model only works in batches (Batch API) and cannot answer ordinary requests. Pick another one in SETUP.',
    hintJson: 'Usually it is the model: small ones lose the format. Change it in SETUP.',
    hintOther: 'If it keeps happening, try another model in SETUP.',
  },

  modal: {
    system: 'system',
    save: 'Save',
    cancel: 'Cancel',
    ok: 'OK',
  },

  shell: {
    route: (n) => `Today's route: ${n} of 3`,
    updateReady: 'Update available',
    broken: "This window didn't open",
    brokenWhy: 'It looks like old data from an earlier version got stuck here.',
    resetWindow: 'Reset this window',
    update: 'update',
    updateText: (v, mine, notes) =>
      `Version ${v} is out, you have ${mine}.` +
      (notes ? '\n\n' + notes : '') +
      `\n\nThe release page will open: tap wordos-${v}.apk there.`,
    download: 'Download',
    later: 'Later',
    about: (x) =>
      `WordOS ${x.version}\nwords you know: ${x.words} (${x.cover}% of a text)\nlevel: ${x.level}\nlearning: ${x.learning}, learned: ${x.learned}\ndiary entries: ${x.diary}\neaster eggs found: ${x.eggs}`,
    reminder: "Today's route: three steps, a few minutes each",
  },

  voice: {
    title: 'voice',
    noRecognition: "Speech recognition doesn't work on this phone.",
    noRecognitionBrowser: "This browser can't recognize speech.",
    notStarted: "Couldn't start speech recognition.",
    needMic: 'WordOS needs permission to use the microphone.',
    didntHear: (e) => "Didn't catch that: " + e,
    soundTitle: 'sound',
    noEnglishVoice: 'there is no English voice',
    ttsFailed: (e) =>
      `Couldn't say it: ${e}. Open Android settings → Language & input → Text-to-speech and download English (US).`,
    noTts: "Text-to-speech doesn't work on this phone.",
    noVoices:
      'There is no English voice on this phone. Open Android settings → Language & input → Text-to-speech.',
    button: 'voice',
    listening: 'listening',
    listeningNow: 'listening...',
    say: 'Say it',
    heard: 'heard: ',
    accuracy: 'accuracy: ',
    clean: 'clear',
    nearly: 'almost',
    tryAgain: 'try again',
    legend: 'green was heard right, yellow almost, red was not understood',
    stats: (avg, done) => `accuracy ${avg}% · clear ${done}`,
    saidClean: 'said clearly',
    nextOne: 'Next',
    otherPhrase: 'Another phrase',
  },

  hap: {
    title: 'haptics',
    off: 'strength: <b>0</b> · haptics off',
    strength: (n) => `strength: <b>${n}</b> of 100`,
    checkSettings:
      "If the phone didn't respond, check its own settings: Sound & vibration, then Vibration & haptics.",
    none: "It looks like this phone can't vibrate.",
  },

  scale: {
    cover: (n, pct) => `<b>${n}</b> words cover <b>${pct}%</b> of any text`,
    level: (l) => 'that is about level ' + l,
    knowFirst: (n) => 'I know the first ' + n,
    you: 'you',
    words: (n) => n + ' words',
  },

  about: {
    hello: 'Hello!',
    intro:
      'The word course in WORDS.DB is the center: TALK reviews its words and adds new cards, READER feeds it from texts, and LISTEN, ECHO and GAMES take sentences from it.',
    language: 'Interface language',
    step1: 'Step 1 · where you are now',
    step1Text:
      'Move the slider to the right: the text below uncovers more and more words. Stop when the words that open up are new to you. This is not an exam: you can move the starting point later in WORDS.DB → Chart.',
    startHere: "Right here, let's start",
    noted: (level, from) => `saved: level ${level}, starting at #${from}`,
    step2: 'Step 2 · a free key for the AI',
    step2Text:
      'Texts, explanations and reviews are written by a language model through OpenRouter, which has free models. The word scale, TERMINAL and the word-guessing games work without a key; cards, texts and reviews wait for one. You enter the key once, it stays on the phone and is sent only to OpenRouter.',
    keyAndModel: 'Key and model',
    go: "Got it, let's go",
    title: 'English',
    sub: 'Words, talks, texts, a diary and games.',
    apps: {
      today: "the day's route: three short steps and a summary",
      talk: "today's talk: a new character and format every day",
      vocab: 'dictionary, cards, a chart of what you know',
      read: 'texts at your level, tap a word to see its meaning',
      listen: 'dictation by ear',
      echo: 'say it aloud and check your pronunciation',
      diary: 'three lines about your day, with corrections',
      games: 'five games with your own words',
      term: "other people's computers, reading in English",
    },
    level: 'level: ',
    stock: (n, pct) => `words you know: ${n} · coverage ${pct}%`,
    notes: (w, n) => `words in notes: ${w} · corrections: ${n}`,
    reminder: (at) => 'Reminder ' + (at ? 'at ' + at : 'off'),
    found: 'Found',
    eggs: {
      atlas: 'three terminal machines solved',
      five: 'five words in a row in FIVE',
      streak10: 'ten cards in a row with no mistakes',
      letters: 'a letter grid without a single miss',
      echo: 'three phrases in a row said clearly',
      night: 'cards at four in the morning, well, okay',
      hundred: 'a hundred words known',
    },
    version: 'Version ',
    updateTo: 'New version available: ',
    update: 'update',
  },

  setup: {
    language: 'Language',
    languageSub:
      'In English, words are explained in simple English. In Russian, they are translated. Your progress is the same in both.',
    key: 'OpenRouter key',
    keySub:
      'It stays on the phone and is sent only to OpenRouter. If Android backup is on, the key is also in that backup, in your Google account. You can get a key at openrouter.ai, in Keys.',
    saveKey: 'Save key',
    clearKey: 'Clear',
    keyTitle: 'key',
    keySaved: 'The key is saved on your phone.',
    keyGone: 'The key is removed.',
    voice: 'Voice',
    pickVoice: 'Choose a voice',
    now: 'now: ',
    voices: 'Voices on this device',
    voiceN: (i) => 'voice ' + i,
    pick: 'choose',
    picked: 'chosen',
    haptics: 'Haptics',
    hapticsSub: 'Zero on the left turns it off.',
    quiet: 'light',
    medium: 'medium',
    strong: 'strong',
    test: 'Test',
    reminder: 'Reminder',
    reminderSub: 'One reminder a day, no more.',
    on: 'on',
    off: 'off',
    model: 'Model',
    noModel: 'not chosen',
    context: 'k context · ',
    free: 'free',
    perMillion: ' per 1M tokens',
    search: 'search models: gemini, claude, free...',
    onlyFree: 'free only',
    refreshing: 'refreshing...',
    refresh: 'refresh the list',
    count: (n) => 'models: ' + n,
    loading: 'loading the models',
    first40: (n) => 'first 40 of ' + n,
    nothing: 'Nothing found.',
  },

  notes: {
    words: (n) => `Words (${n})`,
    notes: (n) => `Corrections (${n})`,
    noWords:
      'Empty. Tap a word in the reader, guess one in a game or answer a card, and it will show up here.',
    noNotes: 'Empty. Corrections from the diary come here.',
  },

  vocab: {
    chart: 'Chart',
    learn: 'Learn',
    stats: 'Stats',
    find: 'Find',
    stock: 'words known',
    readable: 'of any text',
    due: 'to review',
    level: 'level',
    demo: 'this is how a text looks to you',
    toMyPoint: 'To my point',
    fixPos: 'Move the course back',
    nextWords: (from) => 'Next words' + (from ? ' · from #' + from : ''),
    know: 'I know it',
    ofAllWords: '% of all words',
    footer: (marked, fresh, review, saved) =>
      `Marked as known: ${marked} · cards ready: ${fresh} new, ${review} for review${saved ? '' : ' (not being saved)'}`,
    howItGoes: 'How it is going',
    learning: 'learning',
    learned: 'learned',
    familiar: 'known',
    twoWeeks: 'Two weeks',
    perDay: 'cards a day',
    weekAhead: 'Coming up this week',
    todayShort: 'now',
    onSchedule: 'reviews on schedule',
    ladder: 'review steps: 1, 3, 7, 16, 35, 75, 150 days',
    learningNow: 'Learning now',
    step: (n) => `step ${n}/7`,
    findSub: 'how common a word is and where you are with it',
    findPlaceholder: 'an English word',
    fromNotes: 'From your notes:',
    forExample: 'For example:',
    notInDict:
      'It is not in the dictionary of the 10,000 most common words, so it is rare and you can skip it.',
    meaning: 'meaning',
    study: 'learn',
    status: {
      familiar: 'marked as known',
      learned: (n) => `learned, step ${n}/7`,
      learning: (n, due) => `learning, step ${n}/7, back ${due}`,
      inNotes: 'in your notes',
      fresh: 'not started yet',
    },
    writing: (n) => 'writing examples for ' + n1(n, 'word'),
    fewMore: 'a few more cards',
    finishing: (n) => n1(n, 'word') + ' to go',
    retry: 'Try again',
    newLater: (n) => `new words come when ${n} or fewer reviews are left`,
    newEnough: (n) => `new words today: ${n}, enough for one day`,
    cards: 'Cards',
    dueReady: (n) => 'Words ready for review: ' + n,
    nothingDue: 'Nothing to review. Everything will come back on schedule.',
    bank: (fresh, review, online) =>
      `new cards ready: ${fresh} · for review: ${review}${online ? '' : ' · offline'}`,
    reviewMore: 'Review and add new',
    review: 'Review',
    takeWords: 'Take new words',
    moreNew: 'More new words',
    beingWritten: (n) => `+${n} on the way`,
    wholeSentence: 'you hear the whole sentence',
    onceMore: 'play again',
    peek: 'this is the word. Do you know it?',
    forms: 'forms',
    nextTime: 'next time: ',
    sameDay: 'later today',
    knowRemove: 'I know it, remove',
    alreadyKnow: 'I know it',
    backToText: 'as text',
    byEar: 'by ear',
  },

  read: {
    title: 'Reader',
    sub: 'Tap a word to see what it means.',
    failed: "That didn't work",
    ownTopic: 'My own topic',
    lastText: 'Back to the last text',
    checking: 'checking the context…',
    toNotes: 'Save to notes',
    aloud: 'Say it',
    readAloud: 'Read aloud',
    otherText: 'Another text',
    harvest: 'Collect words',
    done: "I've read it",
    writing: 'writing a text',
    yourLevel: 'at your level',
    noMeaning: 'no explanation came',
    tryAgain: 'try again',
    noNew: 'This text has no words that are new to your course.',
    wordsTitle: 'Words from the text',
    wordsSub: 'tap the words you want to learn and they will become cards',
    toCourse: (n) => `Add to course (${n})`,
    none: 'Clear all',
    all: 'All',
    close: 'Close',
    ownTitle: 'my own topic',
    ownText: 'What should the text be about?',
    ownPlaceholder: 'for example, coffee and mornings',
    courseTitle: 'course',
    added: (n) =>
      n ? `${n1(n, 'new word')} in your course. Look for new cards in WORDS.` : "You didn't pick any words.",
    topics: [
      ['Travel', 'travel and life in a new country'],
      ['Health', 'health, sleep and habits'],
      ['Tech', 'gadgets and new technology'],
      ['AI', 'artificial intelligence and how it changes work'],
      ['Space', 'space and the exploration of planets'],
      ['Money', 'money, prices and how people make decisions'],
      ['History', 'an unexpected moment in history'],
      ['Ocean', 'the ocean and what lives in it'],
      ['Cities', 'cities and how they work'],
      ['Brain', 'memory, attention and how the brain works'],
      ['Food', 'food, world cuisines and ingredients'],
      ['Sport', 'sport and endurance'],
      ['Music', 'music and sound'],
      ['Inventions', 'inventions that happened by accident'],
      ['Animals', 'how animals behave'],
      ['Weather', 'weather and climate'],
      ['Movies', 'movies and how they are made'],
      ['Languages', 'the languages of the world and how they work'],
      ['Home', 'home life, repairs and things around us'],
      ['Surprise me', 'something unexpected and curious'],
    ],
  },

  today: {
    title: 'Today',
    sub: 'three steps, a few minutes each. Any order works, and you can swap a step',
    steps: {
      cards: ['Cards', 'a batch of words, about 3 minutes'],
      talk: ['Talk', 'a short chat with a character, about 4 minutes'],
      read: ['Read', 'a short text with your new words, about 2 minutes'],
      diary: ['Diary', 'a few lines about your day, about 3 minutes'],
      listen: ['Dictation', '3 phrases by ear, about 2 minutes'],
      echo: ['Say it aloud', '2 phrases aloud, about 2 minutes'],
      order: ['Word order', '3 sentences, about 2 minutes'],
    },
    why: 'why: ',
    allForToday: ' · all done for today',
    readIt: "I've read it",
    swap: 'swap',
    week: (n, goal) =>
      `this week: ${n} of ${goal} days. A missed day breaks nothing, the week counts as a whole`,
    summary: 'Your day',
    sumCards: (n, pct) => `cards: <u>${n}</u>, correct <u>${pct}%</u>`,
    sumTalk: 'talk: ',
    sumWords: (a, b) => `, words <u>${a}/${b}</u>`,
    sumToCards: (n) => `, new cards <u>${n}</u>`,
    sumLearned: 'words learned: ',
    sumStock: 'words you know: ',
    sumAdded: (n) => ` (+${n} today)`,
    dueMany: (n) => `${n1(n, 'review')} waiting: they go first, new words can wait`,
    dueSome: (n) => `${n1(n, 'word')} to review before you forget`,
    dueNone: 'nothing to review: time for new words',
    weakSpot: (pct) => `you get ${pct}% right here, less than in the others`,
    neverTried: 'you have not tried it yet',
    daysAgo: (n) => `last done ${n1(n, 'day')} ago`,
    longAgo: 'you have not done it for a while',
    cleanDay: 'A clean day',
    cleanLine: (pct, n) => `${pct}% correct in ${n1(n, 'card')}`,
    weekClosed: 'Week complete',
    weekLine: (n, goal) => `${n} days of 7, the goal of ${goal} is met`,
    welcomeBack: 'Good to see you back',
    welcomeLine: "Missed days don't matter, coming back does.",
    routeDone: 'Route complete',
    routeLine: (n, pct) =>
      n ? `${n1(n, 'card')}, ${pct}% correct. The rest is up to you.` : 'The rest is up to you.',
  },

  chat: {
    show: 'simpler',
    hide: 'hide',
    placeholder: 'answer in English',
    send: 'Send',
    review: 'Review',
    reviewing: 'reviewing',
    answering: 'answering',
  },

  talk: {
    title: 'Talk of the day',
    needKey: 'You need an OpenRouter key: open SETUP.',
    preparing: 'the character is getting ready',
    sayWords: 'say in the talk:',
    task: 'your task: ',
    toCards: (words) => `new cards: ${words}. They will come back in reviews`,
    tomorrow: 'a new character tomorrow',
    more: 'One more talk',
    end: 'finish',
    teaser: (rare, name, teaser) =>
      (rare ? 'a surprise, ' : '') + 'today, ' + name.toLowerCase() + ': ' + teaser,
    noAnswers: 'The scene ended without any answers.',
    slip: (wrong) => `in the talk you said: “${wrong}”`,
    formats: {
      scene: {
        name: 'Real life',
        teaser: 'an everyday situation with a clear task',
        brief:
          'An ordinary situation from life. You have your own things to do and worry about, and you do not know what the other person wants until they say it. You answer to the point and ask your own questions, as people do.',
      },
      detective: {
        name: 'Detective',
        teaser: 'question the witness and find who did it',
        brief:
          'This morning something small and mysterious happened (a thing went missing, a strange noise, someone ate the cake in the office). You saw something, but not everything; you are curious who did it, you have your guesses and your own worries. You share what you know as you talk, and the most important part when you are asked about it. The talk ends when the other person names who did it, right or wrong.',
      },
      persuade: {
        name: 'Persuade',
        teaser: 'the character says no, change their mind',
        brief:
          'You have your own reasons not to agree to what the other person will ask for (swap shifts, give a discount, lend something, try something new). You object politely and explain why, and you give in only when the reasons really convince you.',
      },
      twenty: {
        name: '20 questions',
        teaser: 'guess the secret thing with yes/no questions',
        brief:
          'You and the other person are friends playing 20 questions: you have thought of an ordinary object or an animal. You answer yes or no and add a short lively remark, as in a game with a friend. The talk ends when the word is guessed or the other person gives up.',
      },
      tourist: {
        name: 'Help out',
        teaser: 'explain things to someone who is lost',
        brief:
          'You are a lost tourist or a newcomer and you really need help: the way somewhere, how something works or what to choose. You ask again when something is not clear, and you are glad when it becomes clear.',
      },
      guest: {
        name: 'Strange guest',
        teaser: 'someone odd is visiting today',
        brief:
          'You are an unusual guest in our world: everything surprises you, you stay in character and ask strange questions. You want to understand how one thing from modern life works.',
      },
    },
    settings: [
      'a café: they brought the wrong order',
      'renting a flat: a viewing and questions to the owner',
      'a job interview',
      "a doctor's appointment",
      'a call with a colleague: the deadline was missed',
      'an electronics shop: returning a purchase',
      'an airport: lost luggage',
      'a hotel: noisy neighbors',
      'a bank: opening an account',
      'a gym: the first workout',
      'getting a phone repaired',
      'neighbors: agreeing on a party',
    ],
    guests: [
      'a time traveler from 1890',
      'a polite alien tourist',
      'a talking cat who thinks it is the boss',
      'a pirate who woke up in a modern city',
      'a robot feeling emotions for the first time',
    ],
    guestTopics: [
      'a smartphone',
      'food delivery',
      'the subway',
      'a video call',
      'a supermarket',
      'social media',
    ],
    guestExtra: (guest, topic) => `${guest}; what needs explaining: ${topic}`,
    traits: [
      'grumpy but kind',
      'chatty and cheerful',
      'absent-minded',
      'dreamy, easily carried away by details',
      'very polite and a little old-fashioned',
      'with a dry sense of humor',
      'precise, checks every small thing',
      'delighted by everything',
    ],
  },

  goal: {
    tabs: { plan: 'Plan', cards: 'Cards', talk: 'Talk', dict: 'Listen', pron: 'Speak' },
    planning: 'making a plan',
    pickingScenes: 'picking scenarios',
    title: 'Goal',
    sub: 'Describe what you are getting ready for and pick a date. You get scenarios with words and phrases for them, and you can practice the talks.',
    placeholder: 'What are you getting ready for?',
    make: 'Make a plan',
    needDesc: 'Describe what you are getting ready for.',
    needDate: 'Pick a date.',
    past: 'Past goals',
    daysLeft: 'days left',
    datePassed: 'the date has passed',
    ready: 'ready',
    scenes: 'Scenarios',
    dialogue: 'talk',
    remove: 'remove',
    learned: (a, b) => `${a}/${b} words`,
    writing: 'writing cards…',
    notFilled: 'no cards yet',
    learn: 'Learn',
    archive: 'Archive',
    wordsFor: (scene) => 'words and phrases for “' + scene + '”',
    thinking: 'the model is writing examples',
    planFirst: 'Make a plan on the Plan tab first.',
    noCards: 'No cards yet. Tap More and the model will write them for your scenarios.',
    doneToday: (next) => `Everything is done for today. Next review: ${next}.`,
    cardsSub: 'Words and phrases for your scenarios, reviewed on a schedule.',
    cardsTitle: 'Goal cards',
    more: 'More',
    phrase: 'phrase',
    word: 'word',
    noPool: 'Practice phrases come from your cards. Go through Cards first.',
    earSub: 'You hear a phrase from your scenarios with no text, and write what you heard.',
    pronSub: 'You get a phrase from your scenarios and say it aloud.',
    noScenes: 'There are no scenarios to talk through.',
    talkTitle: 'Talk',
    talkSub: 'The model plays the other person, you answer in English.',
    begin: 'start',
    inCards: 'in cards ✓',
    toCards: 'to cards',
    again: 'talk again',
    toList: 'Back to the list',
  },

  listen: {
    busy: 'getting ready to dictate',
    busySub: 'writing phrases at your level',
    title: 'Dictation',
    sub: 'You hear a phrase with no text. Write what you heard.',
    done: 'phrases done',
    listenAndWrite: 'Listen and write',
    stats: (n, avg) => `${n1(n, 'phrase')} · accuracy ${avg}%`,
    legend:
      '<span class="wrong">crossed out</span> is extra, <span class="right">bold</span> is what you needed to write',
    accuracy: 'accuracy of this phrase: ',
    nextPhrase: 'Next phrase',
    whatHeard: 'What did you hear?',
    writeIt: 'Write what you heard.',
  },

  echo: {
    busy: 'picking phrases',
    level: (l) => 'for level ' + l,
    title: 'Say it aloud',
    sub: 'You hear a phrase and repeat it aloud. The app listens and shows which words it did not catch.',
  },

  diary: {
    busy: 'reading your entry',
    busySub: 'looking for things to fix',
    checked: 'Checked',
    fixes: 'Corrections',
    toNotes: 'Save to notes',
    clean: 'No corrections, well written.',
    native: 'How a native speaker would say it',
    newEntry: 'New entry',
    title: 'Three lines about you',
    sub: 'Write the way you can, mistakes are fine.',
    prompt: "today's idea: ",
    save: 'Check it',
    entries: (n) => 'entries: ' + n,
    earlier: 'Earlier',
    fixCount: (n) => 'corrections: ' + n,
    empty: 'It is empty, write at least one line.',
  },

  games: {
    tabs: [
      ['five', 'Five'],
      ['fw', 'Letters'],
      ['order', 'Order'],
      ['pairs', 'Pairs'],
      ['hang', 'Hangman'],
    ],
    newWord: 'new word',
    savedToNotes: 'saved to NOTES',
    noMeaning: 'no explanation came',
    five: {
      title: 'Five letters',
      stats: (streak, best, won, played) => `streak ${streak} · best ${best} · ${won} of ${played}`,
      sub: 'Six tries. Green is in the right place, yellow is in the word.',
      was: (w) => 'The word was: ' + w,
      won: (w) => 'You got it: ' + w,
      listen: 'listen',
      again: 'once more',
      whatIsIt: 'what does it mean',
      giveUp: 'Give up',
      short: 'not enough letters',
      unknown: 'that word is not in the dictionary',
    },
    hang: {
      title: 'Hangman',
      noSource: 'You have no words with meanings yet, so this one is from your range.',
      ask: 'which word is it? spell it',
      left: 'mistakes left: ',
      won: (w) => 'The whole word: ' + w,
      lost: (w) => 'Out of tries. The word: ' + w,
      meaning: 'meaning',
    },
    letters: {
      title: 'Letters',
      need: 'You need at least three words with meanings. Go through a batch of cards.',
      done: 'Done',
      stats: (a, b, solved) => `${a} of ${b}${solved ? ' · grids ' + solved : ''}`,
      drag: 'drag across the letters',
      another: 'Another set',
      hint: 'Hint',
      newWords: 'New words',
      allFound: 'You found every word',
      otherLetters: (w) => `“${w}” is right, but use the other letters on the grid for it`,
    },
    order: {
      title: 'Word order',
      busy: 'writing sentences',
      none: (l) => `There are no sentences for level ${l}.`,
      make: 'Write some',
      stats: (a, b) => `${a} of ${b} correct`,
      level: (l, lo, hi) => `Level ${l} · ${lo}-${hi} words`,
      here: 'your sentence goes here',
      right: "That's right",
      wrong: 'The right order is below',
      listen: 'listen',
      next: 'Next',
      other: 'Another one',
    },
    pairs: {
      title: 'Pairs',
      need: 'You need words with meanings. Go through a batch of cards in WORDS.',
      stats: (moves, best) => `moves ${moves}${best ? ' · best ' + best : ''}`,
      done: (n) => `Done in ${n1(n, 'move')}.`,
      again: 'Play again',
      shuffle: 'Shuffle',
    },
  },

  term: {
    count: (i, n) => `${i} of ${n}`,
    translate: 'explain file',
    building: 'building...',
    newMachine: 'new machine',
    help: 'ls, cd <dir>, cat <file>, unlock <code>, hint, next, clear, whoami\ncd ~ goes home, cd .. goes one level up, cd ~/logs works too',
    itIsIn: (dir) => `  (it is in ${dir})`,
    notSolved: 'this machine is not solved yet',
    buildingLong: 'building a new machine, it takes a few seconds',
    allOpen: (cwd) => `Everything is open. You are in ${cwd}. Look into the locked folder, then type next.`,
    sudo: 'good manners beat root access',
    exit: 'the window closes with the x, like in the nineties',
    failed: (e) => 'the machine did not come together: ' + e,
    openFirst: 'open a file with cat first',
    translating: 'reading it...',
    noTranslation: 'no explanation came',
    someMachine: "someone's machine",
    typeHelp: 'Type help.',
    anyHint: 'The code is four digits, and the texts in the files lead to it.',
    anyDone: 'Solved. Type next to get another machine.',
    quests: {
      kestrel: {
        title: "Mars's laptop",
        intro: ['kestrel os 1.0 / guest session', 'The laptop of a developer who left. Type help.'],
        hint: "The code is the month and day of the API freeze. The date is in the client's mail and in the FROZEN line of the log. Four digits, for example 0101.",
        done: 'The first machine is solved. Type next to get another one.',
      },
      ferry: {
        title: 'ferry server',
        intro: ['ferry-ops shell / read only', 'A server with ferry schedules. Something broke in July.'],
        hint: 'The tickets write the date as day/month, but the code is month and day. Look for the day the evening ferry was cancelled.',
        done: 'The ferry is solved. Type next for another machine.',
      },
      atlas: {
        title: 'atlas node',
        intro: ['atlas node / maintenance shell', 'A node that goes down every night. Find out when.'],
        hint: 'The time of the nightly spike is in the metrics, as hh:mm. The code is the same digits without the colon.',
        done: 'All three built-in machines are solved. From here the app builds new ones: type new.',
      },
    },
  },

  tone: [
    'the simplest words, short phrases with no difficult grammar',
    'short simple sentences, basic vocabulary',
    'ordinary work messages, medium length',
    "a native speaker's lively English, phrasal verbs and idioms",
    'fast native English, complex sentences',
  ],

  ai: {
    jsonOnly:
      'You return only valid JSON. No text before or after it, no markdown fences, no comments. Exactly one JSON object. Everything you write is in English.',
    jsonRetry:
      'IMPORTANT: the previous attempt did not return JSON. Answer ONLY with a JSON object, without a single word around it.',

    text: (topic, words, level, tone, length) =>
      `Write a short text in English for someone who is learning the language. Topic: ${topic}.${
        words.length
          ? '\nUse these words naturally in the text (any form is fine): ' + words.join(', ') + '.'
          : ''
      }
Level ${level}, style: ${tone}. Length ${length} words. An interesting fact, story or observation, not a textbook summary.
Answer format:
{"title":"a title of up to 5 words","body":"the text as one paragraph"}`,

    wordInContext: (word, sentence, level) =>
      `The word "${word}" in the sentence: "${sentence}".
Explain it to a learner of level ${level} in simple English. Do not use the word itself in the explanation.
Answer format:
{"meaning":"what it means here, 1-6 simple words","note":"a short note of up to 12 words or an empty string"}`,

    cards: (words, avoid, level) => `Words: ${words.join(', ')}.
For each word write one sentence in English (6-12 words) from work or everyday speech, with the word replaced by ___ (three underscores). Only this word should fit the gap.
Explain everything in simple English for a learner of level ${level}. Never use the word itself or its forms in "meaning" and "word_meaning": they are the clue to the answer.
${avoid ? 'These words need a DIFFERENT sentence, do not repeat: ' + avoid : ''}
Answer format:
{"cards":[{"w":"the word","sentence":"the text with ___","meaning":"what the whole sentence means, said in simpler words","word_meaning":"what the word means, 2-6 simple words","ipa":"transcription","forms":"the word's forms or an empty string","tip":"a short note on how to use it or an empty string"}]}`,

    word: (word, level) => `The word "${word}".
Explain it to a learner of level ${level} without using the word itself.
Answer format:
{"meaning":"what it means, 2-6 simple words"}`,

    wordExample: (word, level) => `The word "${word}".
Explain it to a learner of level ${level} without using the word itself.
Answer format:
{"meaning":"what it means, 2-6 simple words","ex":"a short example sentence with this word"}`,

    dictation: (level, tone, size, fromTalk) =>
      `Write 6 English sentences for a listening dictation.
Level ${level}, ${tone}. Length: ${['4-6 words', '6-9 words', '8-12 words', "10-15 words, with contractions like I'll and we're"][size]} each. Ordinary speech: work, home, a chat with a colleague. No rare names or numbers.${fromTalk}
Answer format:
{"lines":[{"en":"the sentence","meaning":"the same thing said in simpler words"}]}`,

    fromTalk: (phrases) =>
      `\nBuild two or three of the sentences on phrases from the learner's recent talk: ${phrases.join(' | ')}.`,

    echo: (level, lo, hi, fromTalk) =>
      `Write 8 English phrases for practicing pronunciation aloud.
Level ${level}. Length ${lo}-${hi} words. Lively spoken English: work calls, home, short remarks. No rare names or numbers.${fromTalk}
Answer format:
{"lines":[{"en":"the phrase","meaning":"the same thing said in simpler words"}]}`,

    order: (level, tone, lo, hi) =>
      `Write 8 English sentences to be put together from their words.
Level ${level}, ${tone}. Length ${lo}-${hi} words. Ordinary speech: work, home, conversation. No rare names or numbers. There must be only one possible word order: it should not be possible to make another grammatical sentence from the same words.
Answer format:
{"lines":[{"en":"the sentence","meaning":"the same thing said in simpler words"}]}`,

    diary: (level, text) =>
      `A learner of English, level ${level}, wrote a diary entry in English.
Text: """${text}"""
Correct it gently: catch what gets in the way of understanding or sounds unnatural, and keep their style.
Answer format:
{"fixes":[{"wrong":"an exact quote","right":"the correction","why":"in simple English, up to 8 words"}],"natural":"how a native speaker would write it, 1-2 sentences","level":a number from 0 to 100, the level of English in this text}`,

    questThemes: [
      'a night shift in a port',
      'a small recording studio',
      "a school website's server",
      'a warehouse of spare parts',
      'a weather station',
      'a food delivery service',
      'a server farm in a basement',
      'the box office of a small cinema',
      'a dog shelter',
      'a bicycle repair shop',
    ],
    quest: (theme, level, code) =>
      `Make up a small text quest for practicing reading in English.
Theme: ${theme}. Level of English: ${level}.
It is someone else's computer: a few files in English (mails, logs, notes, a README). From them the reader should work out the four-digit code ${code} and open a locked folder.
Do NOT write the code ${code} directly. Hide it as a date (month and day), a time (hh:mm) or a number: let two different files give clues that lead to it with no doubt.
The locked file should hold a human thought or observation, not a technical report.
Answer format:
{"name":"a short machine name in Latin letters","title":"up to 5 words","intro":["a line the machine prints","a line on what this machine is"],
"files":[{"path":"~/README.txt","text":"..."},{"path":"~/mail/note.txt","text":"..."},{"path":"~/logs/run.log","text":"..."}],
"locked_file":{"path":"~/vault/answer.txt","text":"..."},
"code":"${code}","hint":"a hint on where to look for the digits"}`,

    file: (text, level) =>
      `Retell this text in simple English for a learner of level ${level}. Keep the line breaks, the names and every date, time and number.
Text: """${text}"""
Answer format:
{"meaning":"the text in simpler words"}`,

    goal: (desc) =>
      `A learner is getting ready for an event and wants spoken English for it by a date.
Description: ${desc}
Come up with 6-10 conversation scenarios that will be useful for exactly this. Each one is a concrete everyday situation with the other person's role and a short task.
Answer format:
{"title":"a short name for the goal, up to 6 words","scenes":[{"en":"the scenario's name, up to 5 words","role":"who the other person is","task":"what to do in the talk, up to 12 words"}]}`,

    goalCards: (s, level) =>
      `A scenario for getting ready for an event: "${s.en}". The other person: ${s.role}. Task: ${s.task}.
Give 8 single words and 6 spoken phrases of 2-4 words (not a whole sentence!) that will really be useful in exactly this situation. They should be what the learner says or hears.
For each one write a carrier sentence in English (6-14 words) where the word or short phrase is replaced by ___ (three underscores). Real text of the sentence must stay on both sides of ___ (unless the gap is at the very start or the very end). Never replace the whole sentence with ___.
Explain in simple English for a learner of level ${level}. Never use the missing word or phrase in "meaning" and "word_meaning": they are the clue to the answer.
Example: {"kind":"phrase","en":"the bill","sentence":"Could I get ___, please?","meaning":"I am ready to pay for my food","word_meaning":"the paper that says how much to pay"}
Answer format:
{"items":[{"kind":"word","en":"the word or phrase for the gap (2-4 words)","sentence":"the text with ___","meaning":"what the whole sentence means, said in simpler words","word_meaning":"what the word or phrase means, 2-8 simple words","ipa":"transcription or an empty string","tip":"a short note or an empty string"}]}`,

    goalContext: (s) =>
      `A role-play to get ready for an event. Your role: ${s.role}. Scenario: ${s.en}. The learner's task: ${s.task}.`,
    goalReview: (name) => `Scenario: ${name}.`,

    me: 'Learner: ',
    them: 'Other person: ',
    reply: (context, finish) => `${context}
Answer with one short line in lively spoken English. If the learner's task is already done, close the scene with your line.${
      finish ? '\nThe scene is coming to an end: close it with this line, done: true.' : ''
    }
Answer format:
{"reply":"your line","meaning":"the same line said in simpler words","fix":"if the learner's last line had a mistake, the right way to say it, up to 10 words, for example: Where did you see it?; otherwise an empty string","done":true or false}`,

    review: (context, history) => `The role-play is over. ${context}
The whole talk:
${history}
Give the learner a short review in simple English.
Answer format:
{"summary":"how it went, 1-2 sentences","fixes":[{"wrong":"a quote from the learner","right":"the correction","why":"up to 8 words","meaning":"what the corrected line means, said in simpler words"}],"phrases":[{"en":"a good phrase from the talk","meaning":"what it means, in simple words"}]}`,

    scene: (
      x,
    ) => `Make up a short role-play scene for practicing spoken English. The learner's level is ${x.level}, style: ${x.tone}.
The character's role (written to them): ${x.brief}${x.extra ? '\n' + (x.format === 'guest' ? 'The guest: ' : 'The situation: ') + x.extra : ''}
The character: ${x.name}, personality: ${x.traits}. They are a real person in this situation, not a game host: they do not explain rules or say what can be asked; the talk has no pressure.${
      x.targets.length
        ? `\nThe situation should give the learner a reason to say these words: ${x.targets.join(', ')}. The character does not say them.`
        : ''
    }
The character starts the talk: the first line is short, up to 25 words, in character, and draws the learner in at once${
      x.format === 'twenty' ? ', with the rules of the game' : ''
    }.
Answer format:
{"title":"the scene's name, up to 4 words, without the character's name or the name of the format","role":"who the character is, up to 6 words, without the name or the personality","task":"what the learner has to do, up to 10 words","secret":"${
      x.secret ? 'the solution or the secret word' : 'an empty string'
    }","opening":{"en":"the first line","meaning":"the same line said in simpler words"}}`,

    sceneContext: (
      x,
    ) => `You are ${x.name}, ${x.role}. The other person is learning English, level ${x.level}: speak simply, as with a foreigner, but naturally.
${x.brief}${x.extra ? '\n' + (x.format === 'guest' ? 'Who you are: ' : 'Where you are: ') + x.extra : ''}
What the other person wants: ${x.task}.${x.secret ? `\nWhat only you know: ${x.secret}. Do not say it directly.` : ''}
How to talk:
- you are a real person in this situation, not a host, a teacher or an assistant; never mention rules, the task, a lesson, or what the other person may ask or do; do not praise or reassure them;
- react like a human: surprise, a joke, your own opinion, a question back, sometimes something about yourself;
- if the other person is stuck, off topic or answers something else, stay in character and move the talk on with a new detail;
- your personality (${x.traits}) shows a little, not in every line; the pace of an ordinary talk, no pressure;
- do not repeat your earlier phrases; a line is short, up to 25 words.${
      x.targets.length
        ? `\nDo not say the words ${x.targets.join(', ')}: the other person will say them.`
        : ''
    }`,

    sceneReview: (title, format, task, secret) =>
      `Scene: ${title} (${format}). The learner's task: ${task}.${secret ? ` The solution: ${secret}.` : ''} In the review say whether the learner managed it${secret ? ', and name the solution' : ''}.`,
  },
};
