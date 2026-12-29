# פטפוטים: picture-card vocabulary practice for iPad

> Spec v7, 2026-12-29. Describes the app as built in Phase 1. Only the words are recorded and the parent says the rest, nothing is locked, and parents can mark words as already known (§18). This document is public and generic: it describes the app for any family and holds no details about any particular child or family.

## 1. What this is

פטפוטים ("pitputim", Hebrew for chatter) is a Hebrew vocabulary practice app for young children, roughly ages 3–6, who work with a speech-language pathologist (SLP). It runs on an iPad as a home-screen web app, always with a parent sitting next to the child.

Every week or so the family gets a set of about 10–15 picture cards from the SLP: verbs, nouns or adjectives. The family may also practice with the physical cards. The parent photographs each card, and the child plays short mini-games built from those cards. The app logs every tap, so the parents (and the SLP) can see which words the child knows, which are weak, which words the child confuses with each other, and which mini-games work.

**Goal:** expand vocabulary. Many children understand noticeably more words than they can say, so the app supports both comprehension and production.

**Typical use the design is sized for:** 2–5 sittings a week of 20–30 minutes, each made of several mini-games of up to 5 minutes.

**What the app measures, honestly:** comprehension is measured automatically, from the child's taps. Speech is measured only if a parent fills in the optional 15-second daily recap (§10.3) or the optional "heard it" log (§10.4). Without them everything still works, but the data can't show whether the child is saying more words.

### 1.1 Terms

- **Mini-game:** one of the seven games, G0–G6 (§9).
- **Run:** one play of a mini-game, from its start to its sticker. Stored as a `Session`.
- **Play day:** a local calendar date with at least one run. Rules count play days, not runs.
- **Sitting:** one occasion of play, made of several runs.
- **Words in play:** the words the engine may use right now: current words plus eligible review words (§8.1).
- **Selection trial:** a Find, Race or What's missing trial, where the child picks the card for a word.

## 2. Non-negotiable principles

1. **The parent is a play partner, not a data clerk.** A parent is always present, but there is no scoring during play. The only parent inputs that feed the data are the optional daily recap and the optional "heard it" log.
2. **Invite speech, never make it a condition.** No mini-game blocks progress until the child speaks. The naming prompt asks, pauses, then models the word itself (§8.5). Many children stop cooperating when talking becomes a demand.
3. **No speech recognition anywhere.**
4. **No concessions after errors.** The app never makes things easier because the child is getting answers wrong: no easy wins, no early endings, no fewer cards. If the child is struggling, the parents adjust the settings.
5. **No failure states, no buzzers.** A wrong answer gets a gentle retry, never a negative sound. Every run ends on a success screen and a sticker.
6. **Short mini-games, the child chooses.** The main screen offers standalone mini-games of up to 5 minutes each. The child picks; the app only suggests (§5.1).
7. **Log everything, show little.** Every trial is stored from the first day. The progress area shows only numbers that have enough data behind them (§11).
8. **Local-first.** All data, photos and recordings stay in IndexedDB on the iPad. No network calls after load except service-worker updates. No analytics, no third-party services.
9. **Backup ships in the MVP.** Deleting the home-screen icon can wipe the app's storage.
10. **Ships with drawings, not with cards.** The app comes with a small library of original drawings made for this project (§10.1). It never bundles SLP cards or stock photos, for copyright reasons, and never any recordings: every word is in a parent's voice. Nothing from the library is in play until a parent picks it.
11. **Generic and public.** Anyone can set the app up for their own child. Nothing family-specific lives in the code, the docs or the repo history. Hebrew phrases follow the child's gender (§10.2).
12. **Themeable as data.** Vehicles, stickers, sounds and animations come from theme config, so families can match their child's interests.
13. **iPad only, Hebrew, RTL.** Optimized for landscape, and must not break in portrait.

## 3. Approaches considered

| Approach | Trade-off | Decision |
|---|---|---|
| Home-screen web app (PWA) | Free, installs from a link, works for any family. Must live with iPad web-app limits (storage eviction, audio unlock, share and print quirks), which Phase 0 checks. | **Chosen** |
| Native iPad app, or a PWA wrapped with Capacitor | Avoids the web-app limits, but needs a Mac, a paid Apple developer account, and App Store distribution for other families. Can't be built from a Windows machine. | Rejected |
| Phase 0 as a throwaway test page | Fastest, but doesn't test the real service worker, manifest and deploy pipeline. | Rejected |
| Phase 0 as the real app skeleton with a diagnostics screen | Tests exactly what ships; nothing is thrown away. | **Chosen** |
| Art from CC0 asset packs | More polish, but mixed styles, and vehicles with the moving parts the animations need may not exist. | Rejected |
| Original SVG for vehicles and animations, the iPad's built-in emoji for stickers, sounds synthesized in code | Moving parts where the animations need them, hundreds of stickers at no cost, no files to license. | **Chosen** |

## 4. Platform and stack

- **Stack:** static PWA with Vite + React + TypeScript. Dexie for IndexedDB. vite-plugin-pwa (Workbox) for offline caching. Vitest for logic. fflate for backup zips.
- **Pure logic:** the engine, word scheduling, stage computation, recommendation and stats are pure TypeScript modules with unit tests. That logic is where a bug would silently corrupt the data.
- **Repo and hosting:** public repo `github.com/DavidEran/pitputim`. A GitHub Actions workflow typechecks, tests, builds and deploys to GitHub Pages on every push to `main`. App URL: `https://davideran.github.io/pitputim/` (Vite `base: '/pitputim/'`).
- **License:** MIT.
- **Repo hygiene:** never commit real photos, recordings, names, family details or exported data. Tests and screenshots use the app's own drawings. `.gitignore` includes `*.vocabbackup`, `fixtures/private/` and `.env*`. Commits use the GitHub noreply address.
- **Home screen:** a web manifest (`display: standalone`, `name` and `short_name` "פטפוטים", `lang: "he"`, `dir: "rtl"`, `start_url` and `scope` `/pitputim/`, icons at 192 and 512 px plus maskable, theme and background colors), `apple-touch-icon` (180 px), `apple-mobile-web-app-capable`, `apple-mobile-web-app-title` and a status bar style.
- **Standalone check:** Safari tabs and the home-screen app have separate storage. On an iPad that isn't running standalone, the app opens on an "add to home screen" guide with a small "continue anyway" link. Desktop browsers run normally, for development.
- **Touch hygiene:** `touch-action: manipulation`, `user-select: none`, `-webkit-touch-callout: none`, `overscroll-behavior: none`. No hover states. Child tap targets ≥ 200 pt, parent controls ≥ 44 pt. Layouts work from the iPad mini (1133 × 744 pt in landscape) up to the largest iPad Pro.
- **Orientation:** designed for landscape. In portrait, a "סובבו את האייפד" overlay covers the app. The README tells parents to use Guided Access (triple-click) with Motion off, to keep the child inside the app.
- **Updates:** `registerType: 'prompt'`. The update prompt appears only in the parent area, never during a run.
- **Storage:** call `navigator.storage.persist()` when first-run setup ends. Settings shows the result and the space used, and can ask again.
- **Target:** current iPadOS (17 and later).
- **No external resources:** system fonts only, no CDN fonts, no remote images.
- **Response time** runs from the end of the most recent play of the word to the first tap. It isn't recorded when the word was silent (§4.1).

### 4.1 Audio

The app's only voice is the parents' own recordings. There is no text-to-speech: Phase 0 showed that the iPad's Hebrew voice works but doesn't sound good enough to model words for a child.

A word with no recording is **silent**, and stays in play: the parent says it. The target word appears in small print next to the pause button, for the parent (the child isn't expected to read). The ear button is hidden for a silent word.

- **Recording:** `getUserMedia` + `MediaRecorder`, with the mimeType picked by `MediaRecorder.isTypeSupported` (Safari: `audio/mp4`). Hold to record, then play back to confirm or re-record. At most 4 s. Recording goes on for 0.3 s after the button is let go, so the end of a word isn't lost. Anything still playing stops first. Release the microphone after each recording. Echo cancellation and noise suppression are off: they are meant for calls, and are suspected of making recordings quiet on the iPad.
- **Leveling:** the iPad's raw recordings peak at full scale but sound very quiet, so every recording is leveled before it is stored. Silence and clicks at both ends are trimmed, but a short burst right after the word is kept, since it can be its last consonant (ת, ק, ט), and 0.3 s are left after the word. The same goes for a short sound right before the word: a quick "צו" in צוחק is too short to count as speech by itself. When speech is already under way as the recording starts, the parent is told that the beginning may be missing. The level of the speech itself is brought to −15 dB (a boost of at most 30 dB), and a limiter keeps peaks below −1 dB. The result is stored as mono WAV, about 190 KB for 4 s. If leveling fails, the recording is kept as it was.
- **Playback** must start without a tap of its own, since games play words in sequence. Recordings and synthesized sounds play through one shared audio element that is primed inside a tap: on the iPad it was heard after a recording, while the Web Audio context was silent. The context is only the fallback, for when the element refuses to play.
- **Only words are recorded.** There are no recorded questions, praise or sentences. The parent says those, and small print next to the pause button reminds them what to say now: "מה עושים פה?", "מה זה?", "מה זה מתחיל להיות?", "מה חסר?", "עצום עיניים!" / "עצמי עיניים!" or "התור שלך".
- **Audio unlock:** iOS needs a user gesture before audio can play. The first tap on the main screen unlocks both engines (play a silent buffer, prime the audio element). Unlock again after the app returns from the background, and after a recording, which also needs a fresh audio context.
- **One audio module** plays clips and synthesized sounds, and returns a promise that resolves when playback ends, so sequencing and response times are exact.

### 4.2 Camera

Two buttons: "לצלם", an `<input type="file" accept="image/*" capture="environment">`, and "מהתמונות", the same without `capture`. Respect EXIF orientation (`createImageBitmap(file, { imageOrientation: 'from-image' })`) and offer a button that turns the photo by 90°. One crop box with a free aspect ratio. Downscale stored images to max 1024 px on the long side, JPEG quality ≈ 0.85.

### 4.3 Art and sound

- **Card library:** 60 original SVG drawings, listed in `art/cards.json` and drawn by the scripts in `art/`. A picture has to be understood at a glance: one object or one action, natural proportions, a plain background, no cartoon faces. An adjective is drawn as a pair of opposites with the same object in both. The drawings ship inside the app and work offline.
- Vehicles, track backgrounds, reveal covers, celebrations and naming animations are original SVG made for this project, with separately animatable parts (for example the garbage truck's lifter and bin). Motion uses CSS or the Web Animations API.
- Stickers are the iPad's built-in emoji, listed per theme and shown large with a white sticker outline and a shadow. No image files are shipped for them.
- Sounds (correct-tap chime, vehicle sounds, whoosh, celebration) are synthesized in code. No audio files.

## 5. App structure

### 5.1 Main screen (child)

- Big picture buttons, one per available mini-game, plus a sticker-album button. No text the child must read. A small parent icon sits in a top corner.
- Up to 8 buttons, each ≥ 200 pt. A mini-game whose word requirements aren't met is hidden, not greyed out:

| Mini-game | Shown when |
|---|---|
| הכרות (Teach) | ≥ 1 word in play |
| מצא (Find) | ≥ 2 words in play |
| מירוץ (Race) | ≥ 3 words in play |
| פאזל (Puzzle) | ≥ 1 word in play |
| גרד וגלה (Scratch-reveal) | ≥ 1 word in play |
| נכון / לא נכון (True/False) | ≥ 3 words in play at stage ≥ 1 |
| מה חסר? (What's missing) | ≥ 3 words in play at stage ≥ 1, and ≥ 5 words in play |

- **Recommended next:** one button glows slowly and gently. The child can still tap any button. The rule is a pure function of today's runs:
  1. If "teach new words" is on (`teachByDefault`) and some words in play were never shown and aren't marked as known, recommend Teach.
  2. Else, if no selection mini-game (Find, Race, True/False, What's missing) was played today, recommend Find.
  3. Else, if the last run was a selection mini-game, recommend whichever of Puzzle and Scratch-reveal was played less recently.
  4. Else, recommend the available selection mini-game with the fewest runs today. Ties go in the order Find, Race, True/False, What's missing.
- **Empty state:** when there are no cards yet, the screen shows the truck and a short line for the parent: "הוסיפו כרטיסיות באזור ההורים".
- The first tap unlocks audio (§4.1).
- The screen loads its data again when the app comes back into view, since a home-screen app can stay open for days.

### 5.2 Mini-game runs

- Every run is one `Session` (§6). A run lasts at most 5 minutes; most take 2–4.
- **Time cap:** at 4:30 of active time (paused time doesn't count), the run stops starting new trials, finishes the current one, and ends.
- **Ending:** confetti over the whole screen, a happy sound, and a sticker that flies to the album, then back to the main screen with a tap. A run the parent ends early ends the same way: stickers reward effort. A run that is left before anything was played is dropped, with no sticker.
- **Parent corner** inside a mini-game: a small pause button in a top corner. A tap pauses the run and opens a menu: continue · back to the main screen (ends the run) · help (Puzzle only: places one piece). A tap by mistake costs nothing, since the menu only pauses. No other parent controls appear during play.
- **Leaving the app** in the middle of a run pauses it. Coming back shows one big "המשך" button, and that tap also unlocks the audio again. A word that was cut off is said again.
- A run cut off by closing the app is marked `abandoned` the next time the app opens.

### 5.3 Play days and sittings

- A **play day** is a local calendar date on which at least one run happened (`dayKey`, `YYYY-MM-DD`). Every rule v3 counted in sessions now counts in play days: stage 1 needs two different days, review cadence counts play days, probes run every third play day, and the speech recap is per play day.
- **Ending a sitting:** nothing has to be done. "סיכום היום" in the parent area opens the daily recap (§10.3). The recap for the latest play day stays open in the parent area until the next play day starts.

### 5.4 Parent area

- **Entry:** a normal tap on the parent button on the main screen. Nothing in the app is locked.
- **Menu:** כרטיסיות · התקדמות · סיכום היום · שמעתי אותו אומר / שמעתי אותה אומרת · הגדרות · גיבוי ושחזור · איך משחקים יחד.
- Three reminders appear only here: a new version, words with no recording, and a backup that is due (more than 7 days after the last one, or a day after the first cards when there is none).

### 5.5 First-run setup

On an iPad that isn't running standalone, the "add to home screen" guide comes first (§4). Then one short screen:

- בן / בת, which drives every gendered phrase.
- A name, optional. It is shown only in the parent area.
- "Do you also practice with physical cards at home?" Yes → `teachByDefault` off; No → on.
- A small link for families who have a backup file.

The button at the bottom creates the profile, asks for persistent storage and goes straight to choosing cards (§10.1). The microphone is asked for at the first recording.

## 6. Data model (Dexie tables)

```ts
type Gender = 'boy' | 'girl'
type Category = 'verb' | 'noun' | 'adjective' | 'other'
type GameId = 'teach' | 'find' | 'truefalse' | 'race' | 'puzzle' | 'reveal' | 'missing'

Child { id, name, gender: Gender, themeId, createdAt, settings: Settings }   // one per install in v1
Settings {
  teachByDefault: boolean,      // set in first-run setup; only controls whether Teach is recommended
  namingPrompt: boolean,        // default true
  namingPauseMs: number,        // default 3000
  findWordsPerRun: number,      // default 10
  findOptions: 2 | 3 | 4,       // default 3: cards a Find run starts with (§8.4)
  raceSquares: number,          // default 6
  puzzlePieces: 'auto' | 4 | 6 | 9,   // default 'auto'
  puzzleGhost: boolean,         // default true
  practiceScope: { mode: 'auto' } | { mode: 'custom', setIds: string[], categories: Category[] }
}
// Constants in src/engine/stages.ts, not settings, until an SLP has reviewed them:
THRESHOLDS = { window: 10, accuracy: 0.8, minDays: 2, regressAccuracy: 0.6,
               recapDays: 3, useDays: 2, confusionMin: 3, minTrialsForPercent: 5 }

CardSet { id, name, createdAt, wordIds: string[], pinned: boolean, archived: boolean }

Word {
  id,
  label,                        // as printed on the card, e.g. לטאטא
  category: Category,
  audioClipId?,                 // StoredBlob id; silent without it
  oppositeWordId?,              // adjectives: גדול <-> קטן, always set both ways
  knownSince?,                  // when a parent marked the word as already known (§7)
  hidden: boolean,              // out of play, kept for history
  createdAt
}
WordImage {
  id, wordId,
  source: 'photo' | 'library',
  blobId?,                      // photos
  libraryId?,                   // library drawings: the id in cards.json, never removed or reused
  role: 'practice' | 'probe', createdAt
}
StoredBlob { id, kind: 'image' | 'audio', data: Blob }

Session {                       // one mini-game run
  id, childId, dayKey, game: GameId,
  startedAt, endedAt?, activeMs?,
  endedReason?: 'completed' | 'time' | 'parent' | 'abandoned',
  appVersion
}

Trial {                         // child actions only; the parent's Race turns are not logged
  id, sessionId, dayKey, game: GameId,
  kind: 'selection' | 'judgment' | 'activity',   // find/race/missing | truefalse | teach/puzzle/reveal
  round?: 1 | 2,                // Find
  wordId,                       // the target
  imageId,                      // the image actually shown
  probe: boolean,
  options?: { wordId, imageId, position }[],
  chosenWordId?, chosenPosition?,
  firstTryCorrect?: boolean,    // selection and judgment only
  attempts?: number,
  responseMs?,                  // from the end of the most recent word play
  audioSource?: 'clip' | 'silent',
  replays?: number,             // ear-button taps
  tf?:     { cardWordId, audioWordId, expected: boolean, answered: boolean },
  puzzle?: { pieces, durationMs, helpsUsed, completed: boolean },
  reveal?: { durationMs, completed: boolean },
  ts
}

NamingEvent { id, sessionId, dayKey, wordId, ts, skippedByParent: boolean }   // every naming prompt
DayRecap { dayKey, saidWordIds: string[], ts }                                 // optional, §10.3
SpontaneousUse { id, wordId, ts, note? }                                       // optional, §10.4
StickerAward { id, sessionId, sticker, ts }                                    // an emoji
Meta { key: 'lastBackupAt', value }
```

- IDs are `crypto.randomUUID()` strings; timestamps are epoch milliseconds.
- Index trials by `wordId`, `[wordId+ts]`, `sessionId` and `dayKey`; sessions by `dayKey` and `game`.
- **Log every trial from the first day,** before the progress screens exist. Early data is the baseline.
- Words that have trials are never hard-deleted from the UI. "Delete" hides them (`hidden: true`).

## 7. Word stages (derived, never stored)

Stages use selection trials only (Find, Race, What's missing), never probes.

| Stage | UI name (boy / girl) | Default rule (a guess until reviewed with an SLP) | Source |
|---|---|---|---|
| 0 | חדשה | doesn't meet stage 1 | automatic |
| 1 | מבין / מבינה | at least 10 selection trials; ≥ 80% first-try correct over the last 10; those 10 span ≥ 2 play days. Or a parent marked the word as already known | automatic, or the parent |
| 2 | אומר / אומרת | marked as said in the daily recap on ≥ 3 different days | optional recap |
| 3 | משתמש לבד / משתמשת לבד | ≥ 2 "שמעתי" logs on different days | optional log |

- A word's stage is the highest stage whose rule is met. Stage 2 doesn't require stage 1: hearing the child say the word is evidence that the child knows it.
- Stage 1 can regress. Replaying the word's selection trials in time order, the word enters stage 1 when the rule is met, drops back to stage 0 when accuracy over the last 10 falls below 60%, and can enter again later.
- **Known words.** After choosing cards, and later from the set or the word, a parent can mark words the child already understands (`knownSince`). A marked word is at stage 1 at once, which opens True/False and What's missing from the first day. The mark isn't final: once 10 trials after it are under 60%, the word is new again.
- Stages 2–3 don't regress. A recap that wasn't filled in is not evidence that the child didn't say the word.
- Stages are computed from the data, so changing the thresholds later recomputes the history.
- Probe trials don't count toward stages. They are reported separately as a generalization check.

**Hebrew verb note.** The natural answer to "מה עושים פה?" is the present tense (מטאטאים), not the infinitive printed on the card (לטאטא). In the recap, any form of the verb counts as "said". In the recording, the parent says the form they want the child to say (§10.1).

**Adjective note.** A single card can't elicit an adjective: "מה זה?" on a picture of a big ball gets "כדור". Adjectives come as opposite pairs (`oppositeWordId`), and in the naming prompt the parent's small print is "איך זה? (גדול)". The הפכים (opposites) mini-game stays parked until adjective sets are in use.

## 8. Engine

### 8.1 Words in play

- **Practice scope** (parent area): *auto* (default) or *custom*. In custom mode the words in play are exactly the words of the chosen sets (every set that isn't archived if none are chosen), filtered to the chosen categories (all if none are chosen). They all count as current, with no review mixed in. A new set joins the chosen ones, and a deleted set leaves them.
- **Auto:** current words are those in the newest set plus any pinned sets. Review words are those in all other sets that aren't archived. Archived sets are out of play entirely (retired). Hidden words are never in play.
- **Review cadence:** a review word is eligible on a play day when it wasn't seen on the previous N − 1 play days: N = 1 for stages 0–1 (always eligible), 2 for stage 2, 4 for stage 3.
- **Weakest first:** among eligible review words, stage 0 comes before stage 1, then the lowest first-try accuracy over the last 10 selection trials, then the least recently seen. A word with fewer than 5 selection trials counts as weakest, since it needs data.

### 8.2 Picking words for a run

Each run takes its words from the words in play: about 70% current and 30% review by trial count, and if either side runs short the other fills in. It prefers words with the fewest selection trials today, then the weakest, then the least recently seen. Two runs of the same mini-game in one sitting therefore cover different words.

### 8.3 Find rounds

- **Round 1:** each of the run's words (up to `findWordsPerRun`, default 10) once, in random order.
- **Round 2:** the words that are still at stage 0 or had a first-try error in round 1, once each, in a new order. When possible, at least 2 other trials separate a word's two appearances.
- A typical run has about 16 trials and 10 naming prompts, and takes 2–4 minutes.

### 8.4 Cards, distractors and feedback

- **Number of cards in Find:** a run starts with `findOptions` cards (default 3, set in Settings). After 3 consecutive first-try correct answers it adds one (max 4). It never drops a card because of errors, and the next run starts again from the setting.
- **No concessions after errors** (principle 4): no easy wins, no early endings, no switching to easier words. If the child is struggling, the parents change the settings.
- **Distractors** come from the run's words and the rest of the words in play. For a stage-0 target, avoid words it was ever confused with and its opposite, and prefer words the child already knows (stage ≥ 1) or words of another category. For a stage ≥ 1 target, include its top confusion partner when one exists (≥ 3 recorded confusions): that's the distinction to train. Two words with the same label never appear in one question.
- **Positions** are random. The correct answer is never in the same position 3 times in a row.
- **Wrong tap:** the tapped card dims under a red X and stops responding, the correct card wiggles, the word replays, and the child taps again (another wrong card dims too). `attempts` counts the taps; `firstTryCorrect = false`. No penalty sound.
- Probes (§8.6) don't count toward the streak that adds a card.

### 8.5 Naming prompt: ask, pause, model (no scoring)

- **When:** the first correct selection of each word in each Find run; the first correct ✓ on a matching True/False card for each word in a run; every card in Teach; when a card is revealed in Scratch-reveal; when a puzzle is completed. Not in Race, and not in What's missing, which has its own pause (§9, G6). It can be turned off in Settings (`namingPrompt`).
- **What happens:** the card enlarges and breathes gently for a **pause** (`namingPauseMs`, default 3 s). The parent asks, with a reminder in small print by category: verb "מה עושים פה?", noun or other "מה זה?", adjective "איך זה?". The child has room to answer. Then the app **says the word itself** and plays the theme's naming animation (the card is dumped into the garbage truck).
- The animation plays every time, whether or not the child spoke. Nothing is detected, scored or required. Hearing the word modeled right after their own attempt (or silence) is the point.
- A parent can tap the card during the pause to skip ahead (for example, when the child already said it). This is logged as `skippedByParent`.
- Every prompt is logged as a `NamingEvent`.

### 8.6 Probe trials (Phase 2)

When a word has ≥ 2 images, one can be marked `role: 'probe'` (recommended: one of the family's own photos). Probe images never appear in practice. Every 3rd play day, each stage ≥ 1 word that has a probe gets one Find trial with the probe image, placed inside a Find run. Feedback is neutral ("יופי, הבא!") whether the answer is right or wrong, with no retry, so the probe doesn't turn into practice. It answers the question the other numbers can't: does the child know the word, or just this photo? The MVP data model already supports probes; the UI and the scheduling ship in Phase 2.

## 9. Mini-games (all seven are in the MVP)

Common to all: up to 5 minutes (§5.2), the pause button, RTL, at most 4 tappable targets at once (plus the ear button), no text for the child, a gentle retry after every wrong answer, and a success screen and sticker at the end of every run.

### G0: הכרות (Teach)

Shows up to 10 current words, never-shown words first. The card fills the screen. The word plays twice, then the naming prompt (§8.5). A tap anywhere moves to the next card. No selection, no wrong answers, about 10 seconds per word. Logged as activity trials.

### G1: מצא את הכרטיסייה (Find)

2–4 cards on screen (adaptive, §8.4). A word plays and the child taps a card. A big "ear" button replays the word. Child-facing cards show no text. Rounds per §8.3, naming prompt per §8.5.

### G2: נכון / לא נכון (True/False)

- Stage ≥ 1 words only, for both the card and the spoken word: hearing a wrong label on the picture of a word the child doesn't know yet can teach the wrong pairing.
- About 8 trials. One card is shown and a word plays; 50% of the time it matches, and never more than 2 identical expected answers in a row.
- A big ✓ (green, on the right in RTL) and ✗ (red).
- A correct ✓ on a matching card leads to the naming prompt (the first time for each word in the run). A non-matching trial answered correctly shows the card for the spoken word and says it.
- A wrong answer: the wrong button dims, the right one wiggles, and the word replays.
- Chance level is 50%, so this game is reported separately.

### G3: מירוץ (Race): turn-based, no speed

- The child's column of 3 cards is on the right and the parent's column is on the left. Two lanes run between them with the theme's vehicles, `raceSquares` squares to the finish (default 6). The trucks drive to the left.
- Turns alternate, child first. Only the active player's column is lit, with 3 fresh cards each turn. A word plays and the active player taps a card.
- **Child:** a correct tap moves the vehicle one square. A wrong tap gets the gentle retry, and the vehicle moves once the child finds the right card (logged as not first-try). The child therefore advances every turn and, going first, always wins. This is deliberate.
- **Parent:** a correct tap moves the parent's vehicle; a wrong tap passes the turn without moving, so the parent can "miss" on purpose. The parent's turns are not logged.
- No timer, no speed element. Both players' words come from the run's words, so the child also hears and sees the parent's words. About 6 child turns, about 2 minutes.

### G4: פאזל (Puzzle): a reward, not a test

- One puzzle per run, from a current word, preferring words practiced today.
- Rectangular pieces: 4 (2×2), 6 (2×3) or 9 (3×3). In auto mode, go up a level after 2 completions with no help, and down a level after an abandoned or time-capped puzzle or ≥ 2 helps.
- A ghost image under the board at ~25% opacity (toggle). Generous snap (≈ 35% of the piece width). A piece dropped in the wrong place floats back to the tray. No timer shown, no fail state.
- The parent's "עזרה בחלק אחד" (in the pause menu) places one piece.
- On completion: show the full card, then the naming prompt. If the 5-minute cap arrives first, the remaining pieces fly into place, then the naming prompt; logged with `completed: false`.
- Logs the pieces, duration, helps and completion.

### G5: גרד וגלה (Scratch-reveal)

Up to 3 cards per run. Each card is covered by the theme's layer (mud, for the garbage truck), and the child rubs to reveal it. While rubbing, the parent's small print is "מה זה מתחיל להיות?". At ~70% the rest clears by itself, and the naming prompt runs. It gives the same "look closely, then name it" value as the puzzle, without depending on puzzle skill.

### G6: מה חסר? (What's missing)

- About 5 rounds. 3 stage ≥ 1 cards are shown, and each one's word is spoken as it appears.
- A curtain closes for a 3-second countdown, and one card is covered. The parent says "עצום עיניים!".
- The curtain opens on the covered card, and the parent asks "מה חסר?". A pause (`namingPauseMs` + 1 s), invites the child to say it from memory, with no picture to look at.
- Then 3 cards appear below the board: the missing one plus 2 cards that aren't on the board. The child taps the missing one. This is logged as a selection trial, so the game produces data with no parent input.
- The card flies back into its slot and the word is spoken.
- Go up to 4 board cards after 3 rounds correct on the first try. The next run starts again with 3.

### Parked

- **Rejected, because they make speaking a condition (principle 2):** אתה המורה (role reversal), זיכרון with "say it to keep the pair", תראה לי איך (act it out). Plain memory matching without a speech rule is just another selection game and doesn't earn a slot.
- **With triggers:** הפכים (opposites), when adjective sets are in use (uses `oppositeWordId`) · מיון (sorting into categories), when noun sets are in use · מי עושה מה (two-word sentences), when the therapy goal moves to sentence length.
- **Other:** a fridge tally sheet for spontaneous use · auto-detecting cards in a photo of a whole set · multiple child profiles · a two-puzzle mixed mode · languages other than Hebrew.

## 10. Parent area

### 10.1 Adding cards

- **From the library:** tap one or more drawings, grouped by category; drawings already in the set are marked. Each one arrives with its picture, its category and a label that can be edited. Picking both drawings of an opposite pair links them.
- **The family's own pictures:** a wide banner on top of the drawings leads to three big buttons: take a photo, upload one picture, or upload many at once. A single photo is cropped and turned, and many are stored as they are and can be cropped later. Nothing asks what is in the picture. The photos are stored right away, and then the parent chooses: write the words, their kind, and record them now, or later. A set can mix photos and drawings.
- **A photo that waits:** without a written word and without a recording nobody can tell what the word is, so the card stays out of the games. The set says how many cards wait, and "השלמת מילים והקלטות" goes through them.
- **After choosing drawings,** once for all the new cards: mark the words the child already knows (§7), and record the words one after another (a big picture and a big button: hold to record, red means that the microphone is on, it plays back once at once, and a button plays it again).
- **Sets** are named by themselves ("סט 1", "סט 2") and can be renamed. The first cards create the first set.
- **Labels of library verbs** are in the present tense and match the child in the picture: ישן for a boy, קוראת for a girl.
- **Skipping the recording** is allowed. The set list and the card list mark words with no recording, and "השלמת מילים והקלטות" goes through them one after another.
- **What to record:** say the word the way you'd like the child to say it. For verbs that's usually the present tense that answers "מה עושים פה?" (מטאטאים), even when the card says לטאטא. The label stays as printed.
- **Opposites:** on an adjective's page, pick its opposite from the words already entered. The link is set both ways.
- **Reuse:** a card with a label that already exists joins that word as another picture, so a word never competes with itself in a game. For a photo, writing a word that already exists offers to join it. Until then it is a separate word.
- Words and sets can be edited at any time. Deleting a word that has trials hides it. Deleting a set asks for confirmation; its words stay if another set uses them, and otherwise are hidden (if they have trials) or deleted.
- The newest set is current automatically. Each set can be set to automatic, always (pinned as current) or archived.
- **Phase 2:** marking one image of a word as the probe.

### 10.2 Settings

name and gender · which words are in play (automatic, or chosen sets and kinds of words) · recommending Teach · naming prompt on/off and pause length · Find words per run and cards on screen · race squares · puzzle pieces and ghost image · storage status · "העתקת דוח תקלות", which copies a text report with the device type, the version and captured errors, and nothing personal.

### 10.3 Daily recap (optional, ~15 seconds)

"אילו מילים הוא אמר היום?" (girl: "אילו מילים היא אמרה היום?") over a grid of the words practiced today: every word that was a target in any run. The grid is parent-styled, with small images and labels, so it doesn't look like a game. Tap the ones the child said (alone or after you; any form; recognizable is enough), then save. It opens from the parent area, until the next play day starts. Together with §10.4, this is the only source of speech data in the app.

### 10.4 "שמעתי אותו אומר" / "שמעתי אותה אומרת" (optional)

A button in the parent area: tap it, then pick a word (and add an optional note). It logs a `SpontaneousUse` for when the child uses a target word in daily life. It feeds stage 3.

### 10.5 Parent guide ("איך משחקים יחד")

- Sit next to the child. The app says only the words, and the parent says everything else.
- When the card grows, ask "מה זה?" or "מה עושים פה?" and **wait**. Don't answer for the child: the app says the word after the pause anyway.
- If the child says it, praise the word itself ("כן! מטאטאים!"), not just "כל הכבוד".
- Let the child choose the mini-game. The glowing button is only a suggestion.
- One short game is enough. The small button in the corner stops at any moment.
- Back up every week. Turn on Guided Access (triple-click) with Motion off.

## 11. Progress (התקדמות, in the parent area)

General rule: **no percentage is shown on fewer than 5 trials** ("אין מספיק נתונים").

### 11.1 MVP

- **Word table,** sortable, weakest first: image · label · stage · first-try accuracy over the last 10 selection trials (with n) · trend arrow (last 10 vs. the 10 before, shown when both have ≥ 5 trials) · last seen.
- **Mini-games summary:** for each mini-game, runs and minutes in the last 14 days.

### 11.2 Phase 2: full analytics

- **Top:** words the child knows (stage ≥ 1) and, if the recap is used, words the child says (stage ≥ 2), each with a weekly trend line. Plus the distribution of all words across stages.
- **Word table:** the MVP columns plus a "קרוב לניחוש" flag (within 15 points of chance with n ≥ 10, where chance comes from each trial's option count), probe result, recap marks on the last 3 play days, spontaneous uses, naming prompts and parent skips.
- **Confusions:** only pairs that occurred ≥ 3 times, each shown with both images and a count. Sources: first-try errors in Find, Race and What's missing (target → chosen), and false ✓ answers in True/False (card A shown, word B played, answered ✓ → B confused with A).
- **Mini-games:** first-try accuracy and abandonment rate per game, puzzle level history, and how often the child picks each game (a preference signal).
- **Bias flags** (shown only when n ≥ 20): more than 70% ✓ answers in True/False; any position chosen more than 50% of the time in 4-option Find.
- **Sittings:** play days with minutes, runs, trials and stickers; play days per week.
- If the recap has never been used, the speech sections show "אין נתוני דיבור, אפשר למלא את הסיכום בסוף היום" instead of zeros.

### 11.3 SLP report (Phase 2)

One page, Hebrew RTL, printable. It covers the period since the last report (or chosen dates): words that changed stage, stuck words (no stage change in 4+ play days), probe results, confusions (≥ 3 occurrences), recap and spontaneous-use data if any, play days and total minutes, puzzle level, and an empty "המלצות להמשך" box for the SLP. It prints with `window.print()`. If Phase 0 shows that print doesn't work in standalone mode, the report is exported as a file through the share sheet instead.

## 12. Rewards and themes

- The MVP ships one theme, the garbage truck (`src/theme/`): the truck, the mud, the sounds and the sticker list. Phase 2 turns it into data and adds rocket and animals. Original art only, no licensed characters.
- **Stickers:** one per completed run (rewarding effort, not accuracy), drawn from the theme's list and preferring ones not yet collected. They're collected in a sticker album reached from the main screen.
- **Correct tap:** a sound and a small animation of ≤ 1.5 s. The naming animation is the biggest and best one, and still ≤ 2.5 s. The confetti at the end goes on until the child taps.

## 13. Backup and restore (MVP)

- **Backup** exports the whole database, including image and audio blobs, as one `.vocabbackup` file (a zip with `data.json` and `blobs/<id>`), through the share sheet (`navigator.share({ files })`) to Files or AirDrop. It takes two taps, one to build the file and one to share it, so the share call happens inside a fresh tap, as iOS requires. Where files can't be shared, the button downloads the file.
- The parent area shows a banner more than 7 days after the last backup, or a day after the first cards when there is none.
- **Restore:** pick a file (`<input type="file">` with no type filter, since iOS doesn't know the extension), validate it, preview the counts (sets, words, photos, recordings, play days), confirm, and replace everything. Never merge silently. Before replacing, offer to back up the current data.
- `data.json` carries a `schemaVersion`; restore migrates older versions forward.

## 14. Privacy and repo hygiene

- No outbound requests except loading the app and service-worker updates. No analytics, no error-reporting services, no CDN fonts.
- The repo (code, docs, issues and commit messages) contains no real child data, photos, recordings, names or family details. Tests use made-up data and the app's own drawings.
- Commits use the GitHub noreply address.
- Never bundle SLP card images. The card library holds only original drawings made for this project.

## 15. Child-facing UI rules

- No text that the child is expected to read. Icons and audio only.
- Inside a mini-game, at most 4 tappable targets at once (plus the ear button). The main screen may show up to 8 big buttons.
- Big, high-contrast cards with rounded corners. A calm background, with no flashy ad-style motion; the recommended button glows slowly.
- RTL layout throughout (`dir="rtl"`).
- Leaving a mini-game takes two taps, on the pause button and in its menu, so the child doesn't leave by accident.

## 16. Build phases

**Phase 0: iPad capability check. Done, with a go.** Build the real app skeleton (Vite + React + manifest + service worker + the GitHub Actions deploy), deploy it to GitHub Pages, add it to the iPad home screen, and check it in standalone mode. The first rounds had ten checks. After round 4 they were cut to the one that could still stop the project, and it passed in round 5:

| Check | If it fails |
|---|---|
| Record a word, then hear it twice, loud and clear: once after a tap, and once more than 6 s later without one | recordings are the only voice, so this matters most: every word is silent and the parent says it |

The rest is settled, or is tested as part of the feature that needs it:

| Subject | Where it stands |
|---|---|
| Hebrew TTS | Dropped: it works, but doesn't sound good enough (§4.1) |
| Camera and photo library, standalone detection | Passed |
| Stored data survives closing the app | Passed over two days. Restarting the iPad was not tested on its own. |
| `storage.persist()` and `estimate()` | Called when first-run setup ends (§4). If it is refused, lean harder on the backup reminder. |
| Share-sheet export, and restore from a file | Tested once with the real backup (§13). If sharing fails, try a download link. |
| Audio after the app returns from the background | The tap on "המשך" unlocks the audio again (§5.2). To be seen on the iPad in Phase 1. |
| `window.print()` | Tested with the SLP report in Phase 2. If it fails, export the report as a file. |

Recording a word in the app is the check now, so the separate screen is gone. Results are in `docs/phase0.md` (device model and iPadOS version only, nothing personal).

**Phase 1: MVP. Built, and waiting for its test on the iPad.** First-run setup, the main screen with its recommendation, card entry with the card library, all seven mini-games, the naming prompt, the card-count and distractor rules, stickers and the album, the daily recap, the "heard it" log, full logging, backup and restore, the basic progress table and mini-games summary, the garbage-truck theme, and a Hebrew README for parents.

**Phase 2: full insight and more themes.** The full analytics (§11.2), the SLP report (§11.3), probe images with the extra-photo UI, and the rocket and animals themes.

Every phase: unit tests for the engine, stage and stats logic, and a manual test on an actual iPad before moving on.

## 17. Questions to review with your SLP

1. Mastery criteria for each stage: do the defaults match how the SLP measures?
2. Which verb forms count as "said" (infinitive vs. present tense, gender, number)?
3. Does a recognizable but unclearly pronounced word count as "said"?
4. How many old words should stay in review, and when should a word be retired?
5. Target word lists for the coming months, by category, so practice doesn't depend only on the weekly cards.
6. Adjectives: are they taught as opposite pairs, and with which pairs?
7. Does the one-page report give the SLP what they need?

## 18. Changes from v3

**Decided with the family:**

- The app is a main screen of standalone mini-games. Each run is its own session of up to 5 minutes with its own sticker; the child chooses and the app suggests. This replaces v3's fixed block sequence, its 12-minute session and its reward-game choice.
- Rules count play days instead of sessions (stage 1, review cadence, probes, the recap).
- Find runs in two rounds, so new and missed words get 2–3 trials per run instead of about 1 per session. Stage 1 needs 10 actual trials.
- All seven mini-games are in the MVP. The full analytics and the SLP report follow in Phase 2.
- Public and generic: no family details anywhere, a gender setting, first-run setup, MIT license, GitHub Pages from a public repo.
- Phase 0 adds share-sheet backup, restore from a file, print, audio after backgrounding, and standalone/storage checks.
- No concessions after errors: v3's momentum rule (easy wins, ending a block early) is dropped, and Find no longer drops to fewer cards after errors. The parents adjust the settings if the child struggles.

**Calls made while writing this spec (review these):**

1. A PWA rather than a native app; Phase 0 as the real skeleton; original SVG, emoji stickers and synthesized sounds.
2. Probes don't count toward stages or accuracy.
3. Find and What's missing may add a card after 3 correct answers in a row, as in v3, but never remove one; each run starts again from the setting.
4. Teach is always on the main screen; `teachByDefault` only decides whether it's recommended, and first-run setup sets it from "do you also practice with the physical cards?".
5. A wrong tap disables only the tapped card, so the child can still tap another wrong card.
6. The child always wins the race (moves every turn, goes first).
7. Stage 2 doesn't require stage 1.
8. True/False uses stage ≥ 1 words for both the card and the spoken word, and appears once there are ≥ 3 such words.
9. The recording is the form the child should say (present tense for verbs). The sentence is typed with the target in brackets.
10. The newest set is current automatically; older sets can be pinned or archived. A custom practice scope uses only the chosen words, with no review mixed in.
11. Response time runs from the end of the most recent play before the first tap, and isn't recorded for silent words.
12. Silent words show small text for the parent.
13. Scratch-reveal shows up to 3 cards per run and clears itself at ~90%; Puzzle completes itself at the time cap.
14. The recap for the latest play day stays open until the next play day.
15. Logging beyond v3: `kind`, `round`, `audioSource`, `replays`, `NamingEvent` (with parent skips), `appVersion`, `activeMs`.
16. The recommendation rule in §5.1 and the review cadence and "weakest" definition in §8.1.

**Changed in v5 (2026-12-29), after Phase 0 on the iPad:**

- Decided with the family: no text-to-speech. The app speaks only with the parents' recordings.
- Calls that follow from it (review these): a word with no recording stays in play and the parent says it; card entry asks for a recording but lets the parent skip it, and marks what is missing; the prompt pack is recorded in first-run setup; an adjective's sentence is recorded up to the word; `ttsText` and the TTS settings are gone.
- Recordings are leveled and trimmed, because they came out very quiet on the iPad, and are stored as WAV (§4.1).
- Phase 0 is cut to one check. Backup, restore, print and audio after backgrounding are tested with the features that use them (§16).

**Changed in v6 (2026-12-29):**

- Decided with the family: a ready-made card library, in addition to photographing. The first 60 words are 20 verbs, 30 nouns and 10 adjectives.
- Calls that follow from it (review these): the drawings are made in advance and ship with the app, with no image generation on the iPad; library verbs are labeled in the form that matches the child in the picture; a drawing is stored as a reference, so backups don't grow.

**Changed in v7 (2026-12-29), while building Phase 1:**

- Decided with the family:
  - Only the words are recorded. The prompt pack, the recorded sentences and the cloze prompts are gone, and the parent says the questions and the praise.
  - Nothing is locked. A normal tap opens the parent area, and in a game the pause button opens a menu.
  - Parents mark the words the child already knows, so True/False and What's missing can open on the first day (§7).
  - Every run ends with confetti, and the home screen icon is friendlier.
  - Phase 0 is closed. Recordings are loud and clear, and the cut ending is fixed (§4.1).
- Calls made while building (review these): first-run setup is one short screen; the recording check screen is gone and the error report moved to Settings; the thresholds are not in Settings until an SLP has reviewed them; leaving the app pauses the run; sets are named by themselves and have no category; the backup reminder waits a day after the first cards; a drawing and a photo with the same label are one word.
