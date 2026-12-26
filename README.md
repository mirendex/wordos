<div align="center">

<img src="public/icon-512.png" alt="WordOS logo" width="112" height="112">

# WordOS

**Learn English inside a tiny pixel-art desktop OS.**
Vocabulary with spaced repetition, LLM-written texts and cards, word games, dictation and a
text adventure, each one a window on your phone's desktop.

[![Build APK](https://github.com/mirendex/wordos/actions/workflows/build-apk.yml/badge.svg)](https://github.com/mirendex/wordos/actions/workflows/build-apk.yml)
[![Release](https://img.shields.io/github/v/release/mirendex/wordos?sort=semver&label=release&color=3B3560)](https://github.com/mirendex/wordos/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-C1432C)](LICENSE)
![Platform: Android](https://img.shields.io/badge/platform-Android-3DDC84?logo=android&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Capacitor 8](https://img.shields.io/badge/Capacitor-8-119EFF?logo=capacitor&logoColor=white)

**English** · [Русский](README.ru.md)

<img src="docs/screenshots/tablet-desktop.png" alt="WordOS on a tablet: WORDS.DB, TERMINAL and GAMES windows on the desktop" width="860">

<table>
  <tr>
    <td><img src="docs/screenshots/phone-desktop.png" alt="Desktop" width="230"></td>
    <td><img src="docs/screenshots/phone-today.png" alt="TODAY: the route of the day" width="230"></td>
    <td><img src="docs/screenshots/phone-words.png" alt="A card in WORDS.DB with the meaning in simple English" width="230"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/phone-talk.png" alt="TALK: a role-play with a waiter" width="230"></td>
    <td><img src="docs/screenshots/phone-games.png" alt="Five-letter game" width="230"></td>
    <td><img src="docs/screenshots/phone-terminal.png" alt="Terminal quest" width="230"></td>
  </tr>
</table>

</div>

## About

WordOS is an Android app for learning English on your own material. Instead of a feed of
lessons, it is a small desktop operating system running in a single WebView: apps are icons,
everything opens in windows you can drag, resize, maximize and minimize to the taskbar.

The word course in WORDS.DB is the center, and several apps feed it or draw on it:

- **TALK** gives you words from your cards to say. A word that is due and gets said counts as
  reviewed, and up to three one-word slips per talk become cards.
- **READER** knows which words you have met and can add the new ones you pick to the course.
- **LISTEN**, **ECHO** and the sentence order game use sentences from your cards, and a word you
  guess in the five-letter game or hangman is saved to NOTES. A dictation or a game keeps its own
  score and doesn't count as a review.
- **GOAL** has its own cards and review schedule, and **TERMINAL** is reading practice that
  changes nothing in the course.

Good to know:

- The interface is in **English and Russian**, switched in SETUP or on the first screen; a new
  install follows the phone's language. In English, words and sentences are explained in simple
  English; in Russian, they are translated. Switching keeps your progress and your cards.
- Texts, cards, dialogues and checks are written by an LLM through
  [OpenRouter](https://openrouter.ai/) with **your own API key**; pick any model you like.
- No account and no backend of its own: progress is stored on the device (see [Privacy](#privacy)).

## Features

| App          | What it does                                                                                                                                                                                                                       |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **TODAY**    | The day's route: three short steps picked from the other apps, a summary and a week row.                                                                                                                                           |
| **WORDS.DB** | The 10,000 most frequent English words with spaced repetition (SRS) and generated cards: example sentence, meaning, word forms.                                                                                                    |
| **TALK**     | A short role-play every day with a new character and a new kind of scene (a detective case, persuading someone, 20 questions, now and then a strange guest), using words from your cards; up to three one-word slips become cards. |
| **GOAL**     | Prepare for a trip, an interview or a move by a date: scenario vocabulary and phrases, sessions sized by the days left, and role-play dialogues.                                                                                   |
| **READER**   | Texts on a chosen topic at your level (CEFR), streamed as they are written, and a tap on any word shows what it means.                                                                                                             |
| **DIARY**    | Write in English and get your text checked, corrected and explained.                                                                                                                                                               |
| **LISTEN**   | Listening dictation with text-to-speech.                                                                                                                                                                                           |
| **ECHO**     | Read-aloud practice scored with speech recognition.                                                                                                                                                                                |
| **GAMES**    | Five-letter word game, word search, sentence order, pairs and hangman.                                                                                                                                                             |
| **TERMINAL** | A text adventure: explore a departed developer's laptop with `ls`, `cd` and `cat` to find the code.                                                                                                                                |
| **NOTES**    | Your saved words and the diary corrections you choose to keep.                                                                                                                                                                     |
| **SETUP**    | Interface language, OpenRouter key and model, voice, haptics strength and review reminders.                                                                                                                                        |

**Under the hood**

- A small window manager: drag, resize from the corner, maximize/restore, minimize to the
  taskbar, marquee selection, with mouse and touch; on phones (≤ 760 px) windows go fullscreen.
  Windows come back where you left them.
- Android's predictive back gesture animates the top window closed (custom `BackGate` plugin).
- A launch animation that continues the system splash frame-for-frame.
- Haptics with real amplitude control on supported phones (custom `Vibe` plugin), TTS/STT and
  local reminders.
- While the app is open, the model is asked ahead for the next cards, today's talk and the goal's
  scenes, and for dictation phrases and a new terminal machine once you use those, so they are
  usually ready when you open them. Reader texts are written when you ask for one.

## Install

1. Download `wordos-<version>.apk` from the [latest release](https://github.com/mirendex/wordos/releases/latest)
   and install it (allow installing from unknown sources if asked).
2. Get an API key at [openrouter.ai/keys](https://openrouter.ai/keys).
3. Open **SETUP** in the app, paste the key and choose a model.

## Development

**Requirements:** Node.js 22+; for the APK also JDK 21 and the Android SDK.

```bash
git clone https://github.com/mirendex/wordos.git
cd wordos
npm install
npm run dev
```

| Command                  | What it does                                                |
| ------------------------ | ----------------------------------------------------------- |
| `npm run dev`            | Dev server with hot reload                                  |
| `npm run build`          | Typecheck and build the web part into `www/`                |
| `npm run typecheck`      | TypeScript in strict mode                                   |
| `npm run lint`           | ESLint                                                      |
| `npm run format`         | Prettier                                                    |
| `npm test`               | Vitest unit tests                                           |
| `node scripts/smoke.mjs` | End-to-end run in headless Chromium (after `npm run build`) |
| `npm run screenshots`    | Regenerate the README screenshots into `docs/screenshots/`  |
| `npm run icons`          | Regenerate launcher icons, splash and boot logo             |

### Building the APK

```bash
npm run copy   # build the web part and sync it into android/
npm run open   # open the project in Android Studio
npm run apk    # build a debug APK with Gradle
```

### CI and releases

[`build-apk.yml`](.github/workflows/build-apk.yml) runs on every push to `master`: lint,
typecheck and tests, then the web build and a signed release APK, uploaded as a workflow
artifact. Signing uses the repository secrets `ANDROID_KEYSTORE_BASE64` (a base64-encoded
keystore) and `ANDROID_KEYSTORE_PASSWORD`; the key alias must be `wordos` (see
`android/app/build.gradle`). The signing and release steps run only in the upstream repository,
so forks still get lint, tests and the web build. The smoke run takes about two minutes and is
run by hand.

### Releasing a new version

The version lives in one place, `package.json`; Android's `versionName` and `versionCode` are
derived from it (`1.5.0` → `10500`). A release is published only when the version changes:

```bash
npm version minor --no-git-tag-version   # or patch / major
git commit -am "Release <version>"
git push
```

When CI sees a version with no `v<version>` tag yet, it creates the tag and a
[GitHub release](https://github.com/mirendex/wordos/releases) `WordOS <version>` with
`wordos-<version>.apk` and the commit subjects since the previous version as notes. The installed
app checks for a newer release a couple of times a day and offers it quietly: a `↑ <version>`
button in the taskbar and a line in ABOUT. Pushes without a version change only
build the APK.

### The frequency dictionary

`src/data/freq.txt` holds the 10,000 most frequent English words with their share of all text. The
data is from the [wordfreq](https://github.com/rspeer/wordfreq) project; the file is rebuilt with
[`scripts/gen-freq.mjs`](scripts/gen-freq.mjs) (see its header for how).

## Architecture

Framework-free TypeScript: rendering is template strings, with no virtual DOM. `paint()`
redraws the desktop and windows on every state change. The circular "everything calls paint,
paint calls everything" dependency is broken by `core/paint.ts`, which knows nothing about the
screens and only holds the current render function (`setPainter`) that `ui/render.ts` supplies
at startup. Pure logic lives in `src/lib/` and is what most of the unit tests cover; the goal and
the talk are also tested with a fake model.

<details>
<summary>Project structure</summary>

```
index.html               entry point, desktop markup
src/
  main.ts                bootstrap: gestures, keyboard, clicks, load() → boot()
  env.d.ts               global declarations (window.storage, *.txt?raw)
  styles/                CSS, split by interface section
  lib/                   pure functions, covered by tests: json.ts (parsing cut-off JSON from
                         the LLM), scale.ts (level scale, CEFR), text.ts (Levenshtein distance,
                         answer checking, diff), five.ts, termfs.ts (quest filesystem),
                         grid.ts (word search layout), srs.ts (spaced-repetition ladder),
                         plan.ts (countdown, daily quota, goal progress), meaning.ts (what a word
                         means, from a model's answer or a dictionary entry)
  i18n/                  every text of the interface and every prompt: en.ts, ru.ts, and index.ts
                         with the current language; a text missing in one of them is a type error
  data/                  frequency dictionary (freq.txt, 10,000 words)
  core/                  persist.ts (state, card bank, load/save), paint.ts, storage.ts
                         (localStorage shim), util.ts, keys.ts
  platform/              Capacitor wrappers: haptics.ts, speech.ts (TTS/STT), appinfo.ts,
                         notify.ts
  services/              llm.ts (OpenRouter), models.ts, translate.ts, warm.ts (background
                         prefetch)
  domain/                frequency.ts, vocab.ts, progress.ts, cards.ts, bank.ts (cards in the
                         language on screen), goal.ts, talk.ts, chat.ts, today.ts
  ui/                    windows.ts (window manager + back gesture), render.ts (paint + screen
                         router), language.ts, icons.ts, modal.ts, gestures.ts, keyboard.ts, actions.ts,
                         deal.ts (card-dealing loader), bootanim.ts + bootlogo.ts (launch
                         animation; bootlogo.ts is generated)
  apps/                  one module per app: about, reader, notes, setup, talk, today, diary/, echo/,
                         listen/, terminal/, vocab/, goal/, games/
scripts/
  smoke.mjs              headless run of every window, game, persistence and window management
  screenshots.mjs        README screenshots
  gen-icons.mjs          icons, splash and boot logo from one pixel map
android/                 native Android project (Capacitor)
  app/src/main/java/dev/mirendex/diffen/
    AppActivity.java     registers the plugins, hands the splash over to the web part
    SeasonIconPlugin.java  swaps the launcher icon for the New Year season
    BackGatePlugin.java  predictive back gesture, in sync with the window state in JS
    SplashGatePlugin.java  lets the web part say when the splash can go
    VibePlugin.java      haptic pulses with their own amplitude
```

</details>

## Privacy

Progress, cards and settings, including your API key, are kept in the app's local storage. There
is no WordOS server. Data leaves the device in these cases:

- [OpenRouter](https://openrouter.ai/) gets the prompts for texts, cards, checks and dialogues,
  sent with your key. Your diary entries and talk lines are part of them;
- single words to look up (READER, word search, games) go to the
  [Free Dictionary](https://dictionaryapi.dev/) when the interface is in English and to
  [MyMemory](https://mymemory.translated.net/) when it is in Russian;
- the phone's own speech service gets your voice when you use the microphone, and may process it
  online;
- the GitHub API is asked about a newer release, at most twice a day;
- Google Fonts serves the interface fonts;
- Android's backup, if it is on in the phone's settings, can copy the app's data to your Google
  account, the API key included.

## License

[MIT](LICENSE) © mirendex

The word frequencies in `src/data/freq.txt` are derived from [wordfreq](https://github.com/rspeer/wordfreq)
by Robyn Speer and are used under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
