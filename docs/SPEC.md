# פטפוטים: picture-card vocabulary practice for tablets

> Spec v22, 2027-01-02. Describes version 1.12: a family puts its own picture in place of a drawing and keeps everything else, and the app is ready for a voice that comes with it (§4.1, §10.1, §18). This document is public and generic: it describes the app for any family and holds no details about any particular child or family.

## 1. What this is

פטפוטים ("pitputim", Hebrew for chatter) is a Hebrew vocabulary practice app for young children, roughly ages 3–6, who work with a speech-language pathologist (SLP). It runs on a tablet as a home-screen web app, always with a parent sitting next to the child. It was designed on an iPad first, and works on Android tablets and on computers too.

Every week or so the family gets a set of about 10–15 picture cards from the SLP: verbs, nouns or adjectives. The family may also practice with the physical cards. The parent photographs each card, and the child plays short mini-games built from those cards. The app logs every tap, so the parents (and the SLP) can see which words the child knows, which are weak, which words the child confuses with each other, and which mini-games work.

**Goal:** expand vocabulary. Many children understand noticeably more words than they can say, so the app supports both comprehension and production.

**Typical use the design is sized for:** 2–5 sittings a week of 20–30 minutes, each made of several mini-games of up to 5 minutes.

**What the app measures, honestly:** comprehension is measured automatically, from the child's taps. Speech is measured only if a parent writes the words that were said in the journal (§10.3). Without that everything still works, but the data can't show whether the child is saying more words.

### 1.1 Terms

- **Card:** a picture and what is said about it: a word, or a short sentence. Where this document says "word", a sentence is meant too, unless it says otherwise.
- **Mini-game:** one of the twelve games of §9.
- **Run:** one play of a mini-game, from its start to its end screen. Stored as a `Session`.
- **Play day:** a local calendar date with at least one run. Rules count play days, not runs.
- **Sitting:** one occasion of play, made of several runs.
- **Words in play:** the words the engine may use right now (§8.1). Those that are still new are *current*, and those the child already knows are *review*.
- **Selection trial:** a trial where the child hears a word and picks its card: Find, Race, Flashlight, Bubbles and What's missing.

## 2. Non-negotiable principles

1. **The parent is a play partner, not a data clerk.** A parent is always present, but there is no scoring during play. The only parent input that feeds the data is marking words that were said (§10.3), and it is optional.
2. **Invite speech, never make it a condition.** No mini-game waits for the child to speak. The help in every game tells the parent what to ask and when to wait. Many children stop cooperating when talking becomes a demand.
3. **No speech recognition anywhere.**
4. **No concessions after errors.** The app never makes things easier because the child is getting answers wrong: no easy wins, no early endings, no fewer cards. If the child is struggling, the parents adjust the settings.
5. **Mistakes are plain, and never harsh.** The child has to see that an answer was wrong: a small red X, a small shake, a quiet low sound, and then another try. No buzzers, no lost points, and no run that ends in failure.
   **Stickers are earned, or a parent gives them** (§12): the end of every run is a celebration, and a sticker says what it was for.
6. **Short mini-games, the child chooses.** The main screen offers standalone mini-games of a few minutes each, and everybody sees how much is left (§5.2). The child picks; the app only suggests (§5.1).
7. **Log everything, show little.** Every trial is stored from the first day. The progress area shows only numbers that have enough data behind them (§11).
8. **Local-first.** All data, photos and recordings stay in IndexedDB on the device. No network calls after load except service-worker updates. No analytics, no third-party services.
9. **Backup ships in the MVP.** Deleting the home-screen icon can wipe the app's storage.
10. **Ships with drawings, not with cards.** The app comes with a library of drawings, made for this project or based on openly licensed ones (§4.3, §10.1). It never bundles SLP cards or stock photos, for copyright reasons, and never any recordings: every word is in a parent's voice. Nothing from the library is in play until a parent picks it.
11. **Generic and public.** Anyone can set the app up for their own child. Nothing family-specific lives in the code, the docs or the repo history. Hebrew texts are worded without the child's gender.
12. **Worlds.** Racers, celebrations and the first page of the album come from the worlds a parent picks for the child (§12).
13. **The app advises, the parent decides.** Nothing is locked or forced. (A parent who wants to can lock the parent area, §5.4.) Where something works better in a certain way, the app says what and why, and leaves the choice to the parent (§5.1).
14. **Tablets, Hebrew, RTL.** The iPad comes first, and every other tablet and a computer work too. Phones are too small for the pictures: the welcome page says so, and lets whoever wants to in (§5.5). Optimized for landscape, and must not break in portrait.

## 3. Approaches considered

| Approach | Trade-off | Decision |
|---|---|---|
| Home-screen web app (PWA) | Free, installs from a link, works for any family. Must live with iPad web-app limits (storage eviction, audio unlock, share and print quirks), which Phase 0 checks. | **Chosen** |
| Native iPad app, or a PWA wrapped with Capacitor | Avoids the web-app limits, but needs a Mac, a paid Apple developer account, and App Store distribution for other families. Can't be built from a Windows machine. | Rejected |
| Phase 0 as a throwaway test page | Fastest, but doesn't test the real service worker, manifest and deploy pipeline. | Rejected |
| Phase 0 as the real app skeleton with a diagnostics screen | Tests exactly what ships; nothing is thrown away. | **Chosen** |
| Art from CC0 asset packs | More polish, but mixed styles, and vehicles with the moving parts the animations need may not exist. | Rejected for the racers |
| Noto Emoji (Apache License 2.0) for pictures of things, with our own backgrounds and shadows | One clear and calm style for hundreds of things, close to our own drawings. Needs a notice, and can't be used for actions. | **Chosen** for things, since 1.8 |
| Original SVG for vehicles and animations, emoji for stickers, sounds synthesized in code | Moving parts where the animations need them, hundreds of stickers at no cost, no files to license. | **Chosen** |

## 4. Platform and stack

- **Stack:** static PWA with Vite + React + TypeScript. Dexie for IndexedDB. vite-plugin-pwa (Workbox) for offline caching, with a service worker of our own (`src/pwa/sw.ts`) that downloads several files at a time: with hundreds of drawings, one after the other took a minute or two, and until then there was no update and no offline. Vitest for logic, and Playwright for tests that play in the built app like a family does. fflate for backup zips. scanic (MIT, a small WebAssembly module) for finding a card in a photo; it runs on the iPad and ships inside the app (§10.1).
- **Pure logic:** the engine, word scheduling, stage computation, recommendation and stats are pure TypeScript modules with unit tests. That logic is where a bug would silently corrupt the data.
- **Repo and hosting:** public repo `github.com/DavidEran/pitputim`. GitHub Actions checks every push, and deploys to GitHub Pages (§4.4). App URL: `https://davideran.github.io/pitputim/` (Vite `base: '/pitputim/'`). How we work on it is in `CONTRIBUTING.md`.
- **License:** MIT. The drawings of Noto Emoji keep their own, the Apache License 2.0: `public/NOTICE.txt` ships with the app, and the settings page leads to it.
- **Repo hygiene:** never commit real photos, recordings, names, family details or exported data. Tests and screenshots use the app's own drawings. `.gitignore` includes `*.vocabbackup`, `fixtures/private/` and `.env*`. Commits use the GitHub noreply address.
- **Home screen:** a web manifest (`display: standalone`, `name` and `short_name` "פטפוטים", `lang: "he"`, `dir: "rtl"`, `start_url` and `scope` `/pitputim/`, icons at 192 and 512 px plus maskable, theme and background colors), `apple-touch-icon` (180 px), `apple-mobile-web-app-capable`, `apple-mobile-web-app-title` and a status bar style.
- **The link** has a description and a picture (`og:` tags in `index.html`), for whoever gets it in a message.
- **Standalone check:** on an iPad, Safari tabs and the home-screen app have separate storage, and what is stored in a tab doesn't last. So in Safari the app opens on the welcome page with the way to the home screen, at every visit (§5.5).
- **Touch hygiene:** `touch-action: manipulation`, `user-select: none`, `-webkit-touch-callout: none`, `overscroll-behavior: none`. No hover states. Child tap targets are as big as the screen allows, parent controls ≥ 44 pt. Layouts work from a tablet of 8 inches inside a browser (about 960 × 470 pt) up to the largest iPad Pro. On such a small one, what stands at the edges shrinks and the pictures don't (`src/styles/small.css`).
- **Orientation:** designed for landscape. In portrait, a "סובבו את המסך" overlay covers the app, but not the welcome page. The README tells parents to use Guided Access (triple-click) with Motion off, to keep the child inside the app.
- **Updates:** `registerType: 'prompt'`. The update prompt appears only in the parent area, never during a run.
- **Storage:** call `navigator.storage.persist()` when first-run setup ends. Settings shows the result and the space used, and can ask again.
- **Target:** current iPadOS (17 and later), and a current Chrome or Edge on Android tablets and computers.
- **No external resources:** system fonts only, no CDN fonts, no remote images.
- **Response time** runs from the end of the most recent play of the word to the first tap. It isn't recorded when the word was silent (§4.1).

### 4.1 Audio

Only people speak in the app: the parents, in their own recordings, and the person whose voice comes with the app. There is no text-to-speech: Phase 0 showed that the iPad's Hebrew voice works but doesn't sound good enough to model words for a child.

A word that nobody recorded is **silent**, and stays in play: the parent says it. A line next to the corner buttons tells the parent what to say: "אִמרו: תפוח" (the child isn't expected to read). The ear button is hidden for a silent word.

- **Recording:** `getUserMedia` + `MediaRecorder`, with the mimeType picked by `MediaRecorder.isTypeSupported` (Safari: `audio/mp4`). Hold to record, then play back to confirm or re-record. At most 4 s for a word, and 9 s for a sentence. Recording goes on for 0.3 s after the button is let go, so the end of a word isn't lost. Anything still playing stops first. Release the microphone after each recording. Echo cancellation and noise suppression are off: they are meant for calls, and are suspected of making recordings quiet on the iPad.
- **Leveling:** the iPad's raw recordings peak at full scale but sound very quiet, so every recording is leveled before it is stored. Silence and clicks at both ends are trimmed, but a short burst right after the word is kept, since it can be its last consonant (ת, ק, ט), and 0.3 s are left after the word. The same goes for a short sound right before the word: a quick "צו" in צוחק is too short to count as speech by itself. When speech is already under way as the recording starts, the parent is told that the beginning may be missing. The level of the speech itself is brought to −15 dB (a boost of at most 30 dB), and a limiter keeps peaks below −1 dB. The result is stored as mono WAV, about 190 KB for 4 s. If leveling fails, the recording is kept as it was.
- **Playback** must start without a tap of its own, since games play words in sequence. Recordings and synthesized sounds play through one shared audio element that is primed inside a tap: on the iPad it was heard after a recording, while the Web Audio context was silent. The context is only the fallback, for when the element refuses to play.
- **The ready-made voice** (`voice/`, `src/library/voice.ts`) is one person who says the cards of the library, recorded once for everybody, with a clip for each card. It is there so that a new family can play at once, and nobody has to record hundreds of words. The app uses the clips that are in `voice/clips/`, and keeps them on the device like the drawings. Without clips it is as if there were no such voice.
- **Whose voice is heard:** what the parent chose for this card, then the family's recording, then the ready-made voice, and otherwise the word is silent. The ready-made voice says a card if it has a clip of it: a drawing, also when a photo stands in its place, or a photo with exactly the same name. Nothing is guessed: "שותה" may be he or she, and "אוכל" may be food. For a card with a name of its own, such as the family's dog, the parent can choose a voice from the library (§10.1).
- **Only what is on the cards is recorded:** words, short sentences and the sentences of a story. There are no recorded questions or praise. The parent says those, and the "?" in every game suggests what to say (§5.2).
- **Audio unlock:** iOS needs a user gesture before audio can play. The first tap on the main screen unlocks both engines (play a silent buffer, prime the audio element). Unlock again after the app returns from the background, and after a recording, which also needs a fresh audio context.
- **One audio module** plays clips and synthesized sounds, and returns a promise that resolves when playback ends, so sequencing and response times are exact.

### 4.2 Camera

Two buttons: "לצלם", an `<input type="file" accept="image/*" capture="environment">`, and "מהתמונות", the same without `capture`. Respect EXIF orientation (`createImageBitmap(file, { imageOrientation: 'from-image' })`) and offer a button that turns the photo by 90°. The card is found, straightened and cropped by itself (§10.1), and one crop box with a free aspect ratio does it by hand. Downscale stored images to max 1024 px on the long side, JPEG quality ≈ 0.85. The whole photo is kept next to a cropped one, at 1400 px.

### 4.3 Art and sound

- **Card library:** 509 SVG drawings: 377 words (53 verbs, 271 nouns, and 53 adjectives, among them 7 feelings, 10 colors and 18 pairs of opposites), 53 sentences, and 11 stories of three pictures. Verbs and feelings are drawn twice, as a boy and as a girl. They are listed in `art/cards.json` and drawn by the scripts in `art/`. A picture has to be understood at a glance: one object or one action, natural proportions, a plain background. An adjective is drawn as a pair of opposites with the same object in both, or as one picture of the pair with the other one faded. The drawings ship inside the app and work offline: 6.1 MB in all, about a quarter of it to download.
- **Where the drawings come from:** people, actions, feelings, opposites, sentences and stories are our own. Most of the things are from Noto Emoji by Google, changed and combined with our backgrounds (`art/README.md`). The same boy, girl and mother are in all the sentences and stories. Before a drawing counts as done, it is looked at large and by itself: where arms and legs join the body and bend, whether a hand really holds the thing, and whether anything floats or hides a face.
- Racers, backgrounds and the child's figure are original SVG made for this project, with separately animatable parts (for example the garbage truck's wheels). Motion uses CSS. A racer is drawn from the side, and one that drives (or has wings) also from above, for the way up in Race.
- **The album:** 14 wide pictures of places, our own (`art/places.py`), and 238 stickers from Noto Emoji. The racers are stickers too, in six colors, and in gold for the special one (§12). Stickers have a white outline and a shadow. Those from before 1.9 may be the iPad's own emoji.
- Sounds (right, wrong, whoosh, celebration) are synthesized in code. No audio files.

### 4.4 Two addresses

- **Live:** `/pitputim/`, what families use. It changes only when `main` does.
- **Trial:** `/pitputim/next/`, the last version that was pushed to any branch and passed the checks. It is where a new version is tried on a real tablet before it goes live.
- The trial is an app of its own, with another name ("פטפוטים ניסיון"), a blue icon and its own manifest, service worker, database and storage keys (`src/platform/address.ts`): the two share one origin, and a version that is only being tried must never touch a family's data. It is the same code, built with `--mode next`.
- They are one site on GitHub Pages, so every deployment builds both. The live one is always built from the commit that the tag `live` marks.

## 5. App structure

### 5.1 Main screen (child)

- Big picture buttons with a name, one per mini-game. The child doesn't need to read the names.
- At the top: the child who plays now, with the child's figure, or the racer until there is a figure (§10.4). With one child a tap opens the figure, and with more of them it asks who plays, with the figure as another choice. Next to it the sticker album with the number of new stickers that wait in it, "איך משחקים יחד?", which opens a bubble with short tips, and the parent area.
- Twelve buttons in three rows, each at least 170 pt high. Every game keeps its place: a child who doesn't read finds it there.
- **Nothing is locked.** The app says what it advises and why, and the parent decides. A game that had better wait has its usual colors and a small light bulb. The first tap opens a bubble with the advice, "לשחק עכשיו", and a button to the page that helps (marking known words, or adding cards). Whoever chooses to play is not asked again: the choice is kept for that child and that game (`playAnyway`). The advice can still be read in the "?" of the game.
- A game is grey, with a plus, only when there are too few cards for a single question. Tapping it says how many are missing and leads to adding cards.

| Mini-game | Advised with | Can be played with |
|---|---|---|
| הכרות (Teach) | 1 word in play | 1 word |
| מצא (Find) | 2 words in play | 2 words |
| מירוץ (Race) | 3 words in play | 2 words |
| פאזל (Puzzle) | 1 word in play | 1 word |
| זיכרון (Memory) | 3 words in play, and 6 or 8 for the bigger boards | 2 words |
| פנס בחושך (Flashlight) | 5 words in play | 2 words |
| בועות (Bubbles) | 3 words in play | 2 words |
| מי מסתתר? (Who's hiding) | 3 words in play | 2 words |
| מה שייך לאן? (What belongs where) | 3 words in play of each of two kinds that can stand side by side (G10) | 1 word of each of two kinds |
| נכון / לא נכון (True/False) | 3 words in play that are known well | 2 words |
| מה חסר? (What's missing) | 3 known words in play, and 5 words in play | 3 words |
| סיפור (Story) | always: it brings its own pictures | 1 story in the game |

- With fewer than 3 known words, True/False and What's missing fill up to 5 words with others in play, the most familiar first.
- **Known, for What's missing:** a word at stage ≥ 1, or one that was right at the first try in its last 2 selection trials.
- **Known well, for True/False:** a word at stage ≥ 1, or one that was right at the first try in its last 3 selection trials, on 2 play days or more. This game also says wrong names, so a word shouldn't get in by luck. A word that a parent marked as known is at stage 1 at once.
- Words that can't share a question (§8.4) count as one.
- **Recommended next:** one button glows slowly and gently. The child can still tap any button. The rule is a pure function of the runs so far:
  1. Only games that are advised now are recommended. If some words in play were never shown and aren't marked as known, recommend Teach.
  2. Else, if no listening game (Find, Race, Flashlight, Bubbles, True/False, What's missing) was played today, recommend Find.
  3. Else, word games (Teach and the listening games) and rewards (Puzzle, Memory, Who's hiding, What belongs where) take turns, also from one day to the next. The first game of each day is left out of the count: with two games a day, every second one would be a reward.
  4. For a child whose plan is about telling (§10.6), a story comes once a day, after the first game. Otherwise a story is never recommended, and is always there to choose.
  5. The reward is the one that was played longest ago. The word game is the one with the fewest runs today, and among equals the one that was played longest ago.
- **Empty state:** with no words in play, the screen shows the child's racer, a story to play meanwhile, one line, and a button to the page that helps: adding cards, or choosing sets.
- The first tap unlocks audio (§4.1).
- The screen loads its data again when the app comes back into view, since a home-screen app can stay open for days.

### 5.2 Mini-game runs

- Every run is one `Session` (§6). Most take 2–4 minutes.
- **Length:** one setting for all the games, by the number of questions in a quick game: short (8, the default), medium (14), long (18), or any number from 4 to 20. Slow games get fewer in the same proportion (`src/engine/length.ts`):

| | short | medium | long |
|---|---|---|---|
| Find, Bubbles, Flashlight, True/False, What belongs where | 8 | 14 | 18 |
| Teach (cards) | 8 | 10 | 12 |
| What's missing, Who's hiding | 5 | 8 | 10 |
| Race (steps) | 5 | 7 | 9 |

  With only a few words a game is shorter: no word is asked more than twice. The settings page shows what the choice means for every game, and that a longer game is harder to finish without a mistake.
- **The road at the top:** the child's racer drives to a flag, one step after every question. It shows how much is left and not how well it goes, so it moves after a mistake too, and only between questions, to keep the eyes on the word. Race, Memory and Puzzle have no road: their own board shows it.
- **Time cap:** only in Race and Memory, whose length isn't known in advance. At 4:30 of active time (paused time doesn't count), the run stops starting new trials, finishes the current one, and ends. Everywhere else the number of questions is the limit, so nobody who waits patiently for an answer is cut off.
- **The end screen,** which stays until someone taps (its first second ignores taps, since a child may still be tapping): a celebration from the child's world (its racer crosses the screen in confetti), "8 מתוך 10 נכון בפעם הראשונה", the words of the run with a V or an X, and any sticker with the reason for it. A tap on the sticker opens the album, where it waits. Three buttons: "עוד פעם", "למסך הראשי" and "מדבקה מההורה" (§12). A run the parent ends early gets the same summary without the celebration. A run that is left before anything was played is dropped.
- **Corner buttons** in every mini-game, always visible and big (76 pt): pause and "?". In Race they are in the middle, away from both players. Pause opens a menu of big buttons: continue · from the beginning (ends this run, keeps what was answered, and starts the same game again) · back to the main screen (ends the run) · help (Puzzle only: places one piece). The "?" stops the run and opens a bubble: how to play, and what to say meanwhile. A tap by mistake costs nothing.
- **Leaving the app** in the middle of a run pauses it. Coming back shows one big "המשך" button, and that tap also unlocks the audio again. A word that was cut off is said again.
- A run cut off by closing the app is marked `abandoned` the next time the app opens.

### 5.3 Play days and sittings

- A **play day** is a local calendar date on which at least one run happened (`dayKey`, `YYYY-MM-DD`). Every rule v3 counted in sessions now counts in play days: stage 1 needs two different days, and probes run every third play day.
- **Ending a sitting:** nothing has to be done.

### 5.4 Parent area

- **Entry:** a normal tap on the parent button on the main screen. Nothing in the app is locked, unless a parent turns on the lock in the settings (off by default, for the whole iPad). Then every button that leads to the parent area has to be held for two seconds, while a ring fills up.
- **Menu:** כרטיסיות · סיפורים · מאיפה מתחילים? · התקדמות · ילדים · הגדרות · גיבוי ושחזור.
- Every page starts with one sentence that says what it shows and what to do there.
- Four reminders appear only here: a new version, words that nobody says (unless the parent chose to say them, §10.2), a backup that is due (more than 7 days after the last one, or a day after the first cards when there is none), and a plan that is due for a check (§10.6).

### 5.5 First-run setup

**The welcome page** is for whoever got a link and doesn't know what this is: what it does, for whom, four pictures of it, and what is good to know (everything stays on the device, a parent sits next to the child, and it is practice, not a diagnosis and not a therapist). What to do next depends on the device:

| Opened in | What comes first |
|---|---|
| The icon on the home screen | The app |
| A browser on an iPad | The welcome page, at every visit, with three drawn steps to the home screen, and a link to try it right there. In browsers other than Safari, also a button that copies the link. |
| A browser on another tablet or a computer | The welcome page with "מתחילים" until somebody has played there, and after that the app. Where the browser offers to install it, a button for that. |
| A phone | The same, but it says that the games need a bigger screen, with a button that sends the link, and a small one to open it anyway |

It is a small script of its own, so that a phone doesn't download the app to read it. The app is downloaded meanwhile where it will probably be opened.

**The first screen of the app** asks for:

- A name, optional.
- What the child likes: one or more worlds (§12), optional.
- A small link for families who have a backup file.

**"מתחילים עכשיו"** is the main button. It brings six words that are easy to tell apart and to do together (כלב, ילד אוכל, אוטו, ילד קופץ, כדור, ילד ישן; `src/library/starter.ts`), goes straight to recording them, and from there into the first game (G0). Once the ready-made voice says all six, there is nothing to record and the first game opens at once. Every other choice waits in the parent area. "לבחור כרטיסיות לבד" next to it goes to choosing cards (§10.1).

Either button creates the profile and asks for persistent storage. The microphone is asked for at the first recording.

## 6. Data model (Dexie tables)

```ts
type Category = 'verb' | 'noun' | 'adjective' | 'sentence' | 'other'
type GameId = 'teach' | 'find' | 'race' | 'light' | 'bubbles' | 'truefalse' | 'missing'
            | 'peek' | 'memory' | 'sort' | 'puzzle' | 'story'
type PlayedGame = GameId | 'reveal'   // scratch and reveal, until version 1.1
type WordKind = 'animals' | 'food' | 'dishes' | 'clothes' | 'home' | 'toys' | 'vehicles' | 'nature' | 'body'
              | 'people' | 'places' | 'shapes'
type VerbForm = 'm' | 'f'       // "he does" and "she does"
type Paint = 'green' | 'orange' | 'blue' | 'pink' | 'purple' | 'red'
type WorldId = 'vehicles' | 'space' | 'heroes' | 'animals' | 'dinosaurs' | 'fairy' | 'sea' | 'sport'
type RacerId = WorldId | 'fire' | 'helicopter' | 'plane' | 'tractor'   // the first racer of a world has its name
type Cloth = 'red' | 'orange' | 'yellow' | 'green' | 'teal' | 'blue' | 'purple' | 'pink'

Child { id, name, worlds: WorldId[], setsOff: string[], createdAt, settings: Settings, avatar?: AvatarLook, start?: Start,
        album?: PlaceId[] }     // the place of every page of the sticker album (§12)
  // start (§10.6): { answers, plan?: { setId, goal, scenes, fresh, recall, known, madeAt }, checks[] }. Words are keys: the id of a drawing, or of a word without one.
                                // setsOff: sets that are out of play; a new set is in play
AvatarLook {                    // the child's figure (§12)
  skin: 'light' | 'tan' | 'brown' | 'dark',
  hair: 'short' | 'spiky' | 'curls' | 'long' | 'pony' | 'buns', hairColor: 'black' | 'brown' | 'blond' | 'red',
  glasses: 'none' | 'round' | 'square' | 'sun', glassesColor: Cloth,
  hat: 'none' | 'cap' | 'beanie' | 'helmet' | 'crown' | 'bow', hatColor: Cloth,
  shirt: 'plain' | 'stripes' | 'star', shirtColor: Cloth
}
Settings {
  verbForms: VerbForm | 'both', // default 'm'
  teachSays: 'tap' | 'auto',    // default 'tap': when Teach says a word that was met before (§9, G0)
  length: number,               // default 8: questions in a quick game, 4 to 20 (§5.2)
  findOptions: 2 | 3 | 4,       // default 3: cards a Find run starts with (§8.4)
  raceSide: 'right' | 'left',   // the child's side of the screen, default 'right'
  racers: RacerId[],            // the child's own; more than one: another one in every game; none: the first of the first world
  paint?: Paint, rivalPaint?: Paint,  // the child's color and the parent's; the first race asks for them
  puzzlePieces: 4 | 9 | 16,     // the last choice, default 4; a wide or a tall picture gets 6, 12 or 20
  puzzleGhost: boolean,         // default true
  memoryPairs: 2 | 3 | 6 | 8,   // the last choice, default 3; 2 only when there are no more words
  playAnyway: GameId[],         // games a parent chose to play before they are advised (§5.1)
  readyVoice: boolean           // default true: the ready-made voice says what the family didn't record; otherwise the parent does (§4.1)
}
// Constants in src/engine/stages.ts, not settings, until an SLP has reviewed them:
THRESHOLDS = { window: 10, accuracy: 0.8, minDays: 2, regressAccuracy: 0.6,
               recapDays: 3, useDays: 2, confusionMin: 3, minTrialsForPercent: 5 }

// Shared by all the children on the iPad:
CardSet { id, name, createdAt, wordIds: string[],
          story? }               // a story of three pictures in order (§10.7): the id of a ready-made one, or 'own'
Word {
  id,
  label,                        // as printed on the card, e.g. לטאטא; empty for a photo that waits (§10.1)
  category: Category,
  audioClipId?,                 // the family's recording: a StoredBlob id
  voice?,                       // a ready-made voice that the parent chose for this card: the id of a card of the library (§4.1)
  prefers?: 'own' | 'ready',    // what the parent wants to hear; without it, the family's recording comes first
  oppositeWordId?,              // adjectives: גדול <-> קטן, always set both ways
  form?: VerbForm, verb?,       // verbs and feelings: ילד ישן and ילדה ישנה are two words with the same `verb`
  kind?: WordKind,              // nouns: a drawing brings its own (cards.json), and for a photo the parent chooses
  hidden: boolean,              // deleted, kept for history
  createdAt
}
WordImage {
  id, wordId,
  source: 'photo' | 'library',
  blobId?,                      // photos
  originalBlobId?,              // the whole photo, if it was cropped by itself or later (§10.1)
  libraryId?,                   // library drawings: the id in cards.json, never removed or reused
  role: 'practice' | 'probe'
      | 'aside',                // another picture was put in its place, and it waits (§10.1)
  createdAt
}
StoredBlob { id, kind: 'image' | 'audio', data: Blob }

// Each child's own:
WordMark { childId, wordId, knownSince?, hidden? }   // marked as known (§7), or out of play
Session {                       // one mini-game run
  id, childId, dayKey, game: PlayedGame,
  startedAt, endedAt?, activeMs?,
  endedReason?: 'completed' | 'time' | 'parent' | 'abandoned',
  story?: { setId, told?: 'alone' | 'together' },   // without `told` nobody got to the end
  appVersion
}
Trial {                         // child actions only; the parent's taps in Race are not logged
  id, childId, sessionId, dayKey, game: PlayedGame,
  kind: 'selection' | 'judgment' | 'activity',
                                // find/race/light/bubbles/missing | truefalse/peek/sort, the order of a story | teach/puzzle/memory, hearing a story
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
  peek?:   { uncovered: number },                // covers that were off at the first guess
  sort?:   { kinds: WordKind[], chosen: WordKind },   // the baskets, and the one that was tried first
  memory?: { pairs: number, by: 'child' | 'parent' },
  ts
}
Said { id, childId, wordId, dayKey, ts, sessionId?, outside?: boolean, note?,     // optional, §10.3; sessionId until 1.3
       how?: 'alone' | 'hint' | 'repeat' }             // missing in marks from before 1.3
StickerAward { id, childId, sessionId, sticker, reason: 'perfect' | 'race' | 'set' | 'gift' | 'parent', setId?, ts,
               at?: { page, x, y } }   // where it was stuck, as parts of the page (§12); until then it waits
                                // sticker: 'pic:bus', 'art:space-blue' for a drawn racer, 'art:space-gold' for a special one, or an emoji from before 1.9
                                // 'parent': given by a parent (§12); 'gift' is from before stickers had to be earned

Meta { key: 'lastBackupAt' | 'activeChild' | 'parentLock', value }
```

- IDs are `crypto.randomUUID()` strings; timestamps are epoch milliseconds.
- What belongs to a child is indexed by `childId`.
- This is version 3 of the stored data. `src/db/migrate.ts` turns older ones into it, both when the app is updated and when an old backup is restored. From version 1, both verb forms are in play until the parent chooses, so no recorded word disappears. From version 2, the drawings of verbs and feelings get their new names: "ישן" becomes "ילד ישן". A card that the family recorded or named keeps the name it has, so that what is written is still what is heard.
- What came with 1.12 (`voice`, `prefers`, `aside`, `readyVoice`) is optional, so the version of the stored data is still 3.
- The ready-made stories are stored as sets with fixed ids (`story-tower`, `t_tower_1`), so they can be recorded and backed up like everything else. They are added when the app opens and after a restore, if they aren't there. A picture that is only in a story is no word of the games, and isn't counted or listed anywhere else.
- Settings from before 1.4 had a number of words for Find and a number of steps for Race. 12 words become the medium length, and fewer the short one.
- **Log every trial from the first day,** before the progress screens exist. Early data is the baseline.
- Words that have trials are never hard-deleted from the UI. "Delete" hides them (`hidden: true`).

## 7. Word stages (derived, never stored)

Stages use selection trials only (§1.1), never probes.

| Stage | Meaning | Default rule (a guess until reviewed with an SLP) | Source |
|---|---|---|---|
| 0 | new | doesn't meet stage 1 | automatic |
| 1 | understands | at least 10 selection trials; ≥ 80% first-try correct over the last 10; those 10 span ≥ 2 play days. Or a parent marked the word as already known | automatic, or the parent |
| 2 | says | said on ≥ 3 different days, alone or after a hint | the parent's marks (§10.3) |
| 3 | uses alone | said outside the games on ≥ 2 different days, alone or after a hint | the parent's marks (§10.3) |

- The parent area shows three groups: "חדשות" (stage 0), "מוכרות" (stage 1) and "נאמרות בקול" (stages 2 and 3).
- A word's stage is the highest stage whose rule is met. Stage 2 doesn't require stage 1: hearing the child say the word is evidence that the child knows it.
- Stage 1 can regress. Replaying the word's selection trials in time order, the word enters stage 1 when the rule is met, drops back to stage 0 when accuracy over the last 10 falls below 60%, and can enter again later.
- **Known words.** After choosing cards, and later from the set or the word, a parent can mark words the child already understands (`knownSince`). A marked word is at stage 1 at once, so True/False and What's missing can be advised from the first day. The mark isn't final: once 10 trials after it are under 60%, the word is new again.
- Repeating a word right after the parent is kept in the journal, but doesn't count for stages 2 and 3. Marks from before 1.3 don't say how the word was said, and count as they always did.
- Stages 2–3 don't regress. A word that nobody marked is not evidence that the child didn't say the word.
- Stages are computed from the data, so changing the thresholds later recomputes the history.
- Probe trials don't count toward stages. They are reported separately as a generalization check.

**Hebrew verb note.** The natural answer to "מה הילד עושה?" or "מה עושים פה?" is the present tense (מטאטא, מטאטאים), not the infinitive printed on the card (לטאטא). Any form of the verb counts as "said", and so does the verb without "ילד". In the recording, the parent says the form they want the child to say (§10.1).

**Adjective note.** A single card can't elicit an adjective: "מה זה?" on a picture of a big ball gets "כדור". Adjectives come as opposite pairs (`oppositeWordId`), and the parent asks "איך זה?". The הפכים (opposites) mini-game stays parked until adjective sets are in use.

## 8. Engine

### 8.1 Words in play

- The words in play are the words of the sets that are in play for this child. Each set has one switch, "במשחק / לא במשחק", and a new set starts in play.
- **Left out:** words that are hidden for this child, verbs and feelings in a form the child doesn't practice (`verbForms`), photos that wait for a word or a recording (§10.1), and the pictures of stories.
- **Current** words are those still at stage 0, and **review** words are those at stage ≥ 1.
- **Weakest first:** stage 0 comes before stage 1, then the lowest first-try accuracy over the last 10 selection trials, then the least recently seen. A word with fewer than 5 selection trials counts as weakest, since it needs data.

### 8.2 Picking words for a run

Each run takes its words from the words in play: about 70% current and 30% review by trial count, and if either side runs short the other fills in. It prefers words with the fewest selection trials today, then the weakest, then the least recently seen. Two runs of the same mini-game in one sitting therefore cover different words.

### 8.3 Find rounds

- The number of questions is set by the length of the games (§5.2), 8 by default. Five of every eight are round 1.
- **Round 1:** different words, once each, in random order.
- **Round 2,** until the number is full: first the words that were missed in round 1, then the ones that are still at stage 0, then words that weren't asked yet. Only when there are few words does a known word that was right come again. When possible, at least 2 other trials separate a word's two appearances. What didn't come up is among the first in the next run (§8.2).

### 8.4 Cards, distractors and feedback

- **Number of cards in Find:** a run starts with `findOptions` cards (default 3, set in Settings). After 3 consecutive first-try correct answers it adds one (max 4). It never drops a card because of errors, and the next run starts again from the setting.
- **No concessions after errors** (principle 4): no easy wins, no early endings, no switching to easier words. If the child is struggling, the parents change the settings.
- **Distractors** come from the run's words and the rest of the words in play. For a stage-0 target, avoid words it was ever confused with and its opposite, and prefer words the child already knows (stage ≥ 1) or words of another category. But one of the wrong cards is always another new word, if there is one (never the opposite, and a word it was confused with only when no other new word is left). Otherwise the answer would be the only card the child can't name, and could be found by ruling out the rest. For a stage ≥ 1 target, include its top confusion partner when one exists (≥ 3 recorded confusions): that's the distinction to train. Two words with the same label, or the two forms of one verb, never appear in one question, and neither does "רקסי" that is heard as "כלב" next to "כלב" (`also`): about such a card the app knows what it knows about a dog. In Flashlight and Bubbles the pictures stay for several words, so the wrong ones are only kept apart by this last rule and the next one.
- **Next to "ילד ישן"** stand other boys, and next to "ילדה ישנה" other girls (`isAlone` and `isCompany` in `src/engine/shown.ts`). If he were the only boy, hearing "ילד" would be enough to find him, and the verb would teach nothing. This holds for verbs and feelings in Find, Race, What's missing and the check at the start. In True/False a wrong name is taken from the same "who" first, among the bubbles a boy is asked while another one is still in the air, and on the dark wall one of the other pictures is changed if he is alone. Only when nobody else like him is in play do things stand next to him.
- **Next to a sentence** stand sentences that differ from it in one part only, and each in another part (`besideSentence`): next to "הילד אוכל תפוח" the girl with an apple and the boy with a banana. Hearing one word of it is not enough. This is how word combinations are taught with a grid of parts that change one at a time. In a small study with four preschoolers with a developmental delay, who didn't join two words yet, it helped them to understand combinations that nobody had taught, and saying them took only a little more practice ([Mineo & Goldstein 1990](https://pubs.asha.org/doi/10.1044/jshd.5504.665)). Until the sentence was right once, the others are as different as they get, and after that they stay close, whatever happens. The parts of a library sentence are in `parts`, and about another sentence the app compares the words.
- **A word that is in another picture:** a child who kicks a ball next to a ball makes two right answers to "ball". `shows` in `art/cards.json` names what else is clearly in a drawing, and it holds for a photo with the same name too. About any other photo the app knows only the name, so names are compared without their endings and vowel letters: "מעיל" is in "לובש מעיל", and "לובש", "לובשת" and "מתלבש" are one. Between two cards of the library only `shows` counts, since "רכבת" and "רוכבת" would be one that way. A sentence fits every picture in which all its parts are. Such a pair stands side by side only when there is nothing else.
- **What True/False calls wrong** (`wrongAbout` in `src/engine/shown.ts`): a child who is right must never hear that it was a mistake. A word that fits the picture, by the list above or by its name, is never asked as a "no", and neither is a photo that has only a recording. Words that may fit come only when there is nothing surer: clothes and parts of the body about a person or an animal, "עומד", "יושב" and "צוחק", an adjective that isn't the opposite, a person or a place about somebody who does something, and anything about a photo that nobody said what it is. One color is surely wrong about another, and one feeling about another, but a color is never asked about anything else: an apple is red too. A wrong sentence is one that differs in one part. Without a word that is wrong, the answer is yes. The wrong words take turns.
- **Positions** are random. The correct answer is never in the same position 3 times in a row.
- **Green and red** mean right and wrong everywhere: on the cards, on the buttons of True/False and on the end screen. It is one soft red, and what keeps it gentle is that the X is small and calm.
- **Right tap:** a green frame, a small dance and a pleasant sound. A big V pops up under the finger and floats to the upper edge of the card, above the hand and beside the picture. Then the word is said once more, and the next question comes as soon as it ends. Race and Bubbles are quick, so there the word is not repeated after a right answer, unless the tap came before the word was over, or after a mistake.
- **Wrong tap:** clear, but not frightening. A small X fades in at the upper corner of the card, with a frame in the same red, a small shake and a quiet low sound. The card stops responding and it is quiet: the word doesn't repeat by itself, the ear button glows, and a tap on it says the word again. The child taps again. After a mistake the word is always heard together with the right card, in every game. A tap in the middle of the word doesn't cut it off, and then there is only the X. After the second mistake the right card wiggles. `attempts` counts the taps; `firstTryCorrect = false`.
- Probes (§8.6) don't count toward the streak that adds a card.

### 8.5 Room to speak

The app never waits for the child to speak, and never detects it. The games leave room for it: a word the child met before comes in quiet in Teach, until the parent taps to hear it, What's missing gives 10 seconds and a hint before the answers appear, and a pause is always one tap away. The "?" tells the parent what to ask in each game.

In both quiet moments a monkey listens, with a hand behind its ear and sound waves on their way in. It tells a child who can't read that now is the time to say the word, and it leaves when the word is heard or the answers appear. What matters is that it reads as listening at a glance. No microphone is shown: it would look as if the app listens.

### 8.6 Probe trials (Phase 2)

When a word has ≥ 2 images, one can be marked `role: 'probe'` (recommended: one of the family's own photos). Probe images never appear in practice. Every 3rd play day, each stage ≥ 1 word that has a probe gets one Find trial with the probe image, placed inside a Find run. Feedback is neutral ("יופי, הבא!") whether the answer is right or wrong, with no retry, so the probe doesn't turn into practice. It answers the question the other numbers can't: does the child know the word, or just this photo? The MVP data model already supports probes; the UI and the scheduling ship in Phase 2.

## 9. Mini-games

Common to all: the length of §5.2, the pause button, RTL, at most 4 cards to choose from at once (6 in Race, where each player has 3, and up to 6 hidden ones in Flashlight), no text the child must read, another try after every wrong answer (§8.4), and the end screen (§5.2).

### G0: הכרות (Teach)

- Current words, never-shown words first, 8 cards by default (§5.2). One big card at a time, with a line for the parent below it.
- **A new word** plays at once, twice. The child can't remember a word that was never heard.
- **A word the child met before,** in any game or because it was marked as known, comes without its word first. The line says what to ask, by the kind of word: "מה זה?", "מה הילד עושה?" (on a photo "מה עושים פה?") or "איך זה?", and that the word is heard after a tap. A tap on the speaker button, or anywhere on the picture, plays the word once. So the parent decides how long to wait, and the full word confirms whatever was said, without right or wrong. After 5 seconds the button starts to pulse gently. For a word with no recording, the tap shows the parent the word to say.
- **A setting** (`teachSays`) also lets the word come by itself: the speaker button fills up for 5 seconds, and then the word plays. A tap still plays it at once.
- For a verb, the line then suggests to do the movement together while saying the word.
- After the word, the card stays for as long as it takes to talk about it. A tap, or the arrow at the side, moves to the next card.
- No selection and no wrong answers. Logged as activity trials.

### G1: מצא את הכרטיסייה (Find)

2–4 cards on screen (adaptive, §8.4). A word plays and the child taps a card. A big "ear" button replays the word, in every game, if the word has a recording. Without one, the screen tells the parent which word to say. Child-facing cards show no text. Rounds per §8.3.

### G2: נכון / לא נכון (True/False)

- Best with words that are known well (§5.1), for both the card and the spoken word: hearing a wrong label on the picture of a word the child doesn't know yet can teach the wrong pairing. The app explains this before the first game, and the parent decides.
- One card is shown and a word plays; 50% of the time it matches, and never more than 2 identical expected answers in a row.
- A big green V (on the right in RTL) and a big red X. The answer is marked on the button itself: the right one lights up and jumps with a green halo, also when it is the X, since "no" is often right, and a wrong one shakes and fades. So no X ever lands on a right answer.
- The buttons are pale until the word is said, and then wait for an answer.
- After the right answer the same picture stays and gets a green frame. After a "yes" the game goes on at once, since the word was just heard (it is said again only if the tap cut it off). After a "no" the buttons leave, and the picture's own name is said and stands under it, so the last thing seen and heard belong together. An X next to the right name would look like a "no" to it.
- A wrong answer: the button shakes and fades, the card gets the frame of a mistake, and the ear button glows.
- Chance level is 50%, so this game is reported separately.

### G3: מירוץ (Race): the child against the parent

- Both play at the same time. Each has one side of the screen, with the same word and the same 3 cards in a different order, so nobody finds the card by looking at the other side. Two tall lanes stand between them, each next to its player. The racers from the child's world climb from the bottom to the finish line at the top, 5 steps by default (§5.2). Every step is marked, and lights up when it is passed. Racers head where they are going: vehicles on a road and the plane are seen from above, whatever else flies, swims or rolls goes up nose first, the helicopter rises as it is, and animals hop from floor to floor. The button on the main screen shows the same lanes.
- **Names and colors:** each side has its player's name in big letters, and the child's figure next to the child's name. Before the first race both players choose a color, never the same one, and a button next to the one that swaps the sides changes them later. It matters who sits where: only the child's side is logged as the child.
- The first to tap the right card climbs a step, and the next word comes. A wrong tap gets the X and locks that side for 2 seconds.
- The first to reach the finish wins, and the parent can win too. A small button swaps the sides, and the choice is kept.
- Only the child's taps are logged. When the parent was faster, the round is logged as an activity, since the child gave no answer.

### G4: פאזל (Puzzle): a reward, not a test

- One puzzle per run, from a current word, preferring words practiced today.
- Before every puzzle someone picks about 4 (2×2), 9 (3×3) or 16 (4×4) pieces. The last choice is marked. A wide or a tall picture gets 6, 12 or 20, so that the pieces stay nearly square.
- **Real pieces:** they have tabs and holes that fit into each other, a shadow and an edge that catches the light. The whole picture is seen first, and then it falls apart into a pile on both sides of the board: a piece in the pile is as large as on the board, a little turned, and may lie over another. A piece that is picked up straightens and is on top.
- **A piece stays where it is put,** but never off the screen or under the buttons. Near its place it snaps in with a click and a sparkle. Nothing flies back, and nothing is wrong.
- The board shows the outlines of the pieces, and under them the picture at ~25% opacity (toggle).
- Two pieces that look the same fit in each other's place only if they are also cut the same.
- A drawing from the library is enlarged and gets a colorful background, so no piece is empty. A photo fills the board as it is.
- The parent's "עזרה בחלק אחד" (in the pause menu) places one piece.
- At the end the lines disappear, the picture jumps and the word is said. There is no clock and no time cap, and the app never finishes the puzzle for the child.
- Logs the pieces, duration, helps and completion.

### G6: מה חסר? (What's missing)

- 5 rounds by default (§5.2). 3 cards, known ones if there are enough (§5.1), are shown, and each one's word is spoken as it appears.
- A curtain closes for a 3-second countdown, and one card is covered. The screen says "עוצמים עיניים".
- The curtain opens on the covered card, and the parent asks "מה חסר?". The child has three steps to say it from memory, with no picture to look at:
  1. 5 seconds of quiet.
  2. A line for the parent, "רמז: אומרים רק את תחילת המילה" and the word, and 5 more seconds.
  3. The answers: 3 cards below the board, the missing one plus 2 cards that aren't on the board. With only 3 words there are 2 cards on the board and 2 answers. The child taps the missing one.
- Was the word said already? A tap on the covered card goes straight to the answers.
- The ear button appears only after a mistake, since before that it would give the answer away.
- The board keeps its place and size for the whole round, and the answers have their own place below it. They take no taps in the first half second, so a finger that is already there doesn't answer.
- This is logged as a selection trial, so the game produces data with no parent input.
- The card flies back into its slot and the word is spoken.
- Go up to 4 board cards after 3 rounds correct on the first try. The next run starts again with 3.

### G7: פנס בחושך (Flashlight)

- Six pictures (fewer when there are no more words) hang on a dark wall. A word is said, and the child looks for its picture with a round light that follows the finger.
- Only what is already lit can be tapped. A tap in the dark moves the light there, so a hidden picture is never a mistake.
- A picture that was found stays lit and is not asked about again. When the last word of a wall is said, three pictures are still hidden, so it can't be found without listening.
- Walls with four words each (fewer with fewer pictures), until the number of questions is full: two walls by default. A new wall starts with words that weren't asked yet. Logged as selection trials.
- The hint after two mistakes is a glow through the dark.

### G8: בועות (Bubbles)

- Four pictures (fewer when there are no more words) float up slowly in bubbles, one in every column. A bubble that leaves at the top comes back from below. It passes both edges fast, so the asked picture is nearly always whole and in view. The columns stay clear of the buttons and of the line that tells the parent which word to say.
- A word is said, and the child pops its bubble. A wrong bubble gets an X, doesn't pop and floats on.
- A new picture comes up instead of the popped one. It is never the next answer, since it takes a while to be seen.
- 8 words in a run by default (§5.2). Logged as selection trials.

### G9: מי מסתתר? (Who's hiding)

- A big picture lies under nine covers, and every tap takes one off. Next to it are 3 cards to choose from. A guess counts once at least one cover is off.
- Nobody says the word before it is found: not at the start, and not after a mistake. That leaves the guessing, and the naming, to the child and the parent.
- Found at the first guess with only 1, 2 or 3 covers off: before the picture shows, the covers that are left turn green with a star and jump, one after the other. The fewer were taken off, the higher they jump.
- 5 pictures in a run by default (§5.2). It can be solved by looking alone, so it is logged as a judgment with the number of covers that were off, and doesn't count for understanding.

### G10: מה שייך לאן? (What belongs where)

- A card and two baskets, such as animals and food. The word is said, and the child drags the card to its basket. A card that is let go anywhere else goes back, and that is no mistake. After a wrong basket, the card goes back too and the basket gets an X.
- 8 cards by default (fewer when there are no more words), as many for each basket, and never more than two of one kind in a row. The baskets change from game to game when there are enough words.
- **Kinds:** animals, food, dishes, clothes, home, toys and books, vehicles, nature, body parts. Every drawn noun has one in `art/cards.json`. For a photo the parent chooses it on the word's page.
- Kinds that share things stand side by side only if the parent chose to play and there is nothing else: dishes with food or home, toys with home, nature with food or animals, body parts with clothes.
- Logged as a judgment: it shows what the child knows about the thing, and not whether the word was understood by ear.

### G11: זיכרון (Memory): the child and the parent

- Before every game someone picks 3, 6 or 8 pairs (or 2, with only two words). The last choice is marked, and a size that needs more words says so.
- Every card that is turned over says its word. Two of the same stay with whoever found them, who then goes on. Two different ones turn back, and it's the other player's turn. The child starts.
- Each player has a side of the screen, the same as in Race, with a racer, a name (the child's with the figure) and the pairs that were collected. Whoever has more pairs wins, and it can be a tie. The winner gets no sticker, since luck decides a part of it.
- Every pair is logged as an activity with the player who found it.

### G12: סיפור (Story): three pictures, like a comic strip

- **Why:** in groups of trials with preschoolers and schoolchildren, children who were taught with stories told better ones afterwards, about half a standard deviation above the others ([Pico 2021](https://pubs.asha.org/doi/10.1044/2021_LSHSS-20-00160), 40 studies). What these programs share is the structure of a story, pictures, help that gets smaller, and **telling it again**. We found no study in which putting pictures in order teaches language by itself, so here it only helps to remember, and the game leads to the telling.
- **Choosing:** the covers of the stories that are in the game, the family's own first. With only one it starts at once. A star marks a story that was told alone.
- **Hearing:** the strip fills up from right to left. Each picture comes with its sentence, in the recording or in the parent's voice, and with the text below it. The arrow moves on. A tap on a picture says it again.
- **The order:** the pictures get mixed up, never in the right order. "מה קרה קודם?", then "ומה קרה אחר כך?" and "ומה קרה בסוף?": a tap on the right picture puts it in its place and says its sentence. The last one waits for a tap as well, for as long as it takes: how it ended is the best part to talk about, before the sentence is heard. V, X and the ear as in every game (§8.4). The answers are kept as judgments and never make a word known, and the last picture is no answer, since there is nothing to choose from.
- **Telling:** all three pictures with a question below each, for the parent to ask ("מה קרה למגדל? איך הוא מרגיש?"). A tap on a picture says its sentence, as help. It ends with "סיפרנו ביחד" or "סופר לבד!", two buttons that look alike, and this is what the journal keeps.
- **The end** has a question that leads from the story to the child ("קרה לך פעם שמשהו נפל?"). No sticker of its own: two questions can be right by luck, and nobody but the parent can tell how it was told. So the sticker from the parent fits here.

### Retired: גרד וגלה (Scratch-reveal), G5

Until version 1.1 the child rubbed mud off a card. Flashlight and Who's hiding took its place. What was played stays in the journal.

### Parked

- **Rejected, because they make speaking a condition (principle 2):** אתה המורה (role reversal), זיכרון with "say it to keep the pair", תראה לי איך (act it out).
- **With triggers:** הפכים (opposites), when adjective sets are in use (uses `oppositeWordId`).
- **Other:** a fridge tally sheet for spontaneous use · finding several cards in one photo of a whole set · a two-puzzle mixed mode · languages other than Hebrew.

## 10. Parent area

### 10.1 Adding cards

- **A new set** gets a name ("סט 1" is suggested), and then its cards: from the drawings, from the family's pictures, or from cards of other sets.
- **From the library** (`src/library/library.ts`): nine groups, such as actions, food, animals and sentences, and one of them is open at a time. A group has ready-made sets by topic, each with 5 to 10 cards (verbs and feelings twice, if both forms are practiced), and every card is in at least one of them. One button marks a whole topic, and a tap on a drawing marks it alone. A search finds a word in any group, and each group says how many of its cards are chosen. A new set that nobody named gets the name of its topic. Drawings already in the set are marked. The setting for verb forms is here too, and decides which verbs are shown. Each drawing arrives with its picture, its category and a label that can be edited. Picking both drawings of an opposite pair links them.
- **The family's own pictures:** a wide banner on top of the drawings leads to three big buttons: take a photo, upload one picture, or upload many at once. Nothing asks what is in the picture. The photos are stored right away, and then the parent chooses: write the words, their kind, and record them now, or later. A set can mix photos and drawings.
- **Photos are cropped by themselves.** The app looks for the card in every new photo, straightens it and cuts the table away, all on the iPad (`src/media/card.ts`). It crops only when all four sides of the card are clear, since a wrong crop is worse than none; otherwise a single photo opens for cropping by hand, and one of many stays whole and is marked. A board then shows all the results: a tap on one opens cropping by hand, and a button turns a card that lies on its side, which can't be known without understanding the picture. Glare, a table in the color of the card and a card that runs out of the photo are the usual reasons for a photo that stays whole.
- **Photos that are already in a set:** when some were never cropped, the set offers to go through them. It shows each one before and after, and replaces only what the parent approves. A card that was small in its photo would come out blurry, so it isn't chosen in advance.
- **The whole photo is kept** next to the cropped one, and the page for cropping can go back to it.
- **A name is a must** (since 1.6.1). About a photo the app knows only its name, and the games need it to know which words fit the picture (§8.4). So the page after the photos asks for the name first, says why in a sentence, and asks for all of it ("לובש מעיל", not only "לובש"). The recorder opens once there is a name. Whoever doesn't like to type can dictate with the microphone of the iPad's own keyboard: the app has no speech recognition of its own, since the one that Safari offers isn't reliable in an app on the home screen and may send the voice to Apple.
- **A picture or a voice of one's own.** The page of a card starts with two questions, side by side: "איזו תמונה?" (the ready-made drawing, or ours) and "איזה קול?" (the ready-made voice, or ours). Whoever has no picture or recording yet is taken to make one. The name, the progress, the sets and the other half of the card stay, and the drawing and the ready-made voice come back with one tap. Nothing is deleted: what isn't used waits. With a drawing and a photo there is a third answer, "שתיהן": once this one appears, and once the other. A photo can be replaced by another photo, and then the old one is deleted.
- **A ready-made voice for a photo:** a photo with the name of a card has that voice by itself. For any other name, "לבחור קול מוכן" opens the library: a tap says the word, the likely ones come first, and one button takes the voice. The recorder stays there for whoever wants it.
- **A photo that waits:** without a name the card stays out of the games. The set says how many cards wait, and "השלמת שמות והקלטות" goes through them. Cards from before 1.6.1 that have a recording and no name stay in the games, and the set asks to complete them.
- **After choosing drawings,** once for all the new cards: mark the words the child already knows (§7), and record the words one after another (a big picture and a big button: hold to record, red means that the microphone is on, it plays back once at once, and a button plays it again).
- **Sentences** are cards like words: a picture, a sentence and a recording. The ready-made ones come in grids (who eats what, who holds what, where the bear is, which color, big or small), so that the games can change one part at a time (§8.4). The place words (על, מתחת, ליד, מאחורי, בתוך) are learned in them. A photo can be a sentence too: the parent picks "משפט" as its kind.
- **Verbs and feelings in two forms:** "ילד ישן" and "ילדה ישנה" are two words, each with its own recording and progress. A setting per child decides which are in play: only "he", only "she", or both. A new child starts with "he".
- **Labels of library verbs and feelings** say who it is about, in the present tense: "ילד מתעורר", "ילדה מתעוררת". A verb alone sounds cut off, and this way the two forms are heard together with who they belong to. `word` in `art/cards.json` has the verb by itself. The app knows a card by both names, for example when a photo that is called "ישן" and the drawing become one word.
- **Skipping the recording** is allowed. The set list and the card list mark words that nobody says, and "השלמת שמות והקלטות" goes through them one after another. When there are none, the same place offers to record those that have only the ready-made voice.
- **What to record:** say the word the way you'd like the child to say it. For verbs that's usually the present tense that answers "מה עושים פה?" (מטאטאים), even when the card says לטאטא. The label stays as printed.
- **Kinds:** on the page of a photographed noun, pick what it belongs to, for the game "מה שייך לאן?" (G10).
- **Opposites:** on an adjective's page, pick its opposite from the words already entered. The link is set both ways.
- **Reuse:** a card with a label that already exists joins that word as another picture, so a word never competes with itself in a game. For a photo, writing a word that already exists offers to put it in place of the drawing, or next to it. Until then it is a separate word.
- Words and sets can be edited at any time. The cards are shared by all the children, and the page says so before deleting. Deleting a word that has history keeps it out of sight. Deleting a set asks for confirmation; its words stay if another set uses them.
- **Several cards at once:** choose cards in a set, and then hide them (for this child only), move or copy them to another set, or take them out of the set.
- Each set has one switch, in play or not, for the child who plays now.
- **Phase 2:** marking one image of a word as the probe.

### 10.2 Settings

For the child who plays now: verbs and feelings as "he", "she" or both · when Teach says a word that was met before, after a tap or also by itself · the length of the games (§5.2) · cards on screen in Find · the puzzle's ghost image · who says a card that the family didn't record, the ready-made voice or the parent (only when there is such a voice). For the device: a lock for the parent area (§5.4) · storage status · "העתקת דוח תקלות", which copies a text report with the device type, the version and captured errors, and nothing personal · where to write to, once there is an address (`src/contact.ts`).

### 10.3 Progress and journal

"התקדמות" has three tabs, and opens on the first.

- **סיכום:** everything at a glance (§11.1).
- **מילים:** the words in three groups (§7): new, known, said aloud. The last group says what a word needs to get there, and which words are on their way ("תפוח (1 מתוך 3 ימים)"). A tap on a word opens its details (§11.1).
- **יומן:** every day with its games: which words were right at the first try and which weren't, and what was said aloud, how and where. A word that was said can be added to any day, with how it was said, whether in a game or outside of it, and a note. It can be removed again. A game can be deleted too, after a question: one that somebody else played, for example, or a race before 1.4 where the parent's answers were stored as the child's. Its answers no longer count anywhere. Stickers are never taken back, and words that were said stay.

How it was said: **לבד** (nobody said the word first), **אחרי רמז** (for example, after its beginning) or **אחרי ההורה** (repeating a word that was just heard; it is kept in the journal and doesn't count as progress). Any form of the word counts, and recognizable is enough. This is the only source of speech data in the app. Until 1.3 words were marked on the end screen of every game, which is easy to miss: at that moment everybody wants to go on.

### 10.4 Children

Several children can share an iPad. The cards and the recordings are shared. Progress, journal, stickers, settings, worlds, the sets in play and hidden cards belong to one child. The picture at the top of the main screen switches between them. A profile has a name, worlds, a figure (§12), and the child's own racers and color. A parent ticks which racers of the chosen worlds appear: with one it is always the same, and with more it is another one in every game. The racer is on the road at the top of every game, in Race, in Memory and in the celebration at the end, and never on the cards or in the middle of a question, where the eyes belong on the word. A profile can be deleted with everything that belongs to it, as long as another one stays.

### 10.5 Tips ("איך משחקים יחד?", a bubble on the main screen)

- Sit next to the child. The app says only the words, and the parent says everything else.
- Ask "מה זה?" or "מה עושים פה?" and **wait** a few seconds before answering for the child.
- If the child says it, praise the word itself ("כן! מטאטאים!"), not just "כל הכבוד".
- Help in steps: quiet first, then only the beginning of the word, and the whole word last.
- Do the verb: jump, drink from a cup or brush teeth together, and say the word.
- Tell a story, and come back to the same one for a few days.
- Surprise with a sticker, and say aloud what it is for. Don't promise it in advance.
- Stick the new stickers together, and ask where each of them goes. Tell what happens on a full page.
- Let the child choose the mini-game. The glowing button is only a suggestion.
- One short game is enough. The small button in the corner stops at any moment.
- Back up every week. Turn on Guided Access (triple-click) with Motion off.

### 10.6 Where do we start? ("מאיפה מתחילים?")

Helps a parent to choose words, and to know where each of them starts. **It is not a diagnosis, and it says so** on its first page and on the page for the therapist: it gives no score and never says that a child does or doesn't have a disorder. Even a validated questionnaire for parents missed 11 of 29 children with a language problem ([Visser-Bochane 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7782443/)). All of it is advice, and the parent can skip or change every part. Nothing leaves the iPad unless the parent sends the page.

**The way:** is there a therapist → how we talk today → signs → (who to see) → scenes → what is clear already → a check with the child → the plan. Every answer is saved at once, so leaving in the middle loses nothing. A child who is in treatment skips the signs, since the therapist sets the goals.

- **The goal** comes from two answers: whether a simple request is understood when nobody points, and how many words the longest sentence of the week had. Hardly understood: understand words. None or one: say words. Two or three: join words. Four or more: tell. The longest sentence that parents report goes well with a language test, though it can't tell who has a disorder ([Guiberson 2020](https://pmc.ncbi.nlm.nih.gov/articles/PMC7802880/)). In a trial with 108 children vocabulary reached the average range and grammar didn't, so a plan doesn't stay with single words ([Hadley 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13371947/)).
- **Signs** by age, in our own words after the CATALISE consensus ([Bishop 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4938414/)). They are what experts agreed on, and were not tested against a diagnosis. One is enough, and so is a worry. A short sentence counts by itself (age 2: no words, 3: up to two words, 4 and older: up to three) and isn't asked twice. Then the parent reads who to see: a doctor, a full hearing test, a speech-language pathologist. Playing goes on.
- **Scenes** (`src/library/scenes.ts`): one or two of meal, dressing, bedtime, garden, home, play, street and animals, or the family's own photos. Unlike a topic, a scene has actions, things and what they are like, so its words make a sentence.
- **What is clear already:** not sure, understood, or also said, starting from what the games know. Parents tend to mark too much, so a check follows: up to 10 words, each twice, among four pictures of the same kind of word. Right twice by luck happens once in 16. A word that was wrong once isn't asked again. No V, no X and no help, and "לא יודעים" is an answer.
- **The plan:** 8 words to practice and 4 that are clear, or 5 and 3 when there are hardly any words yet, requests are hardly understood, or the last check found that almost nothing was learned. At least three verbs wherever there is talking, and opposites only in pairs. Whoever joins words gets four sentences of the scene among the eight, and whoever learns to tell gets feelings. A tap on a word takes it out, and another one comes. With 8 new words each is heard 36 times after about 9 days of play, and with 20 after about 22 (simulated with this engine). 36 is the amount that worked best in one study.
- **Where a word starts depends on the word, and not on the child.** Not understood: "פוגשים", with Teach and then Find, from two pictures. Understood and not said: "נזכרים", with What's missing and Who's hiding. So the plan marks it as known (§7), and it gets to those games.
- **Making it** creates a set, or changes the set of the last plan if the scenes are the same (cards that the parent added stay), and goes on to the recordings. By default the other sets leave the games for now, since more words in play means fewer repetitions of each. A switch on the page says so, and keeps them.
- **A story** goes with the last two goals: one that happens in the chosen scene. For telling it is the main thing, every day of play, until it was told alone twice. Then the next one comes. For joining words, once or twice a week is enough.
- **At home:** one sentence made of the words of the plan (offer a choice and wait, or add one word), and three words for today.
- **After 8 days on which the plan's words were played** a reminder asks for the next check. First the words that were new are found among pictures, with up to four that were learned in earlier plans. Then every word of the plan is said: the parent shows the picture, asks and waits, and marks whether it was said now, is said at home, or not yet. A new word is learned when it is found twice, and one that was understood from the start when it is said. Finding it again would prove nothing.
- **What comes next:** three quarters learned: a new scene. More than a quarter: the same scene, with new words in place of those that were learned. Less: no new words, and only five. Twice in a row less: show the page to a therapist. What was not learned always comes along, and what was learned comes back as the known words of the next plan and in the next checks.
- **The page for the therapist** lists the answers, what the parents thought against what the child showed, the plan and the checks, with room for advice. It has no name on it. The parent shows it, or sends it as text with the share sheet.
- The numbers here (8 words, 8 days, 8 of 10, the quarters) are our decisions. They are for a speech-language pathologist to review (§17).

### 10.7 Stories ("סיפורים")

- **The ready-made ones** (`src/library/stories.ts`), in two groups. Six in which one thing follows another: the ice cream truck, bedtime, a birthday, a flower that grows, muddy hands, rain. Five in which **something happens**: a problem, a feeling and a way out: the ice cream that fell, the tower, the lost bear, a fall from the bicycle, the cat in the tree. The second kind is harder, and there is more to tell.
- **Our own story:** three photos of something that happened to the family, in order, with a sentence for each. They are not cropped by themselves, since they are no cards. Deleting such a story deletes its photos and recordings for good.
- **Each story has a page:** its pictures, the sentences (which can be changed), the recordings, whose voice tells it when there are both, a switch that takes it out of the game for the child who plays now, and how to tell it together.
- **The same story for a few days,** and not a new one every time. Three-year-olds who heard the same books again and again remembered the new words in them, and those who heard the words as often in different books didn't ([Horst 2011](https://www.frontiersin.org/articles/10.3389/fpsyg.2011.00017/full)). This was about words in books that were read aloud. We found no study that compares the same story with new ones for telling.

## 11. Progress (התקדמות, in the parent area)

General rule: **no percentage is shown on fewer than 5 trials** ("אין מספיק נתונים").

### 11.1 What there is

- **At a glance** (`src/engine/summary.ts`), in three parts. It says what was seen in the games, and no more than that:
  - **The last seven days:** days and minutes, and those of the seven days before. Not a calendar week, which would show zero every Sunday. A game that was cut off lasts as long as its answers took, with at most two minutes for each, since the iPad may have been put down in between.
  - **Words:** how many are **recognized well** (8 of 10 on two days, §7), how many are said aloud (from stage 2 on, only if there are any, and also when a parent had marked them), how many are still being learned (in play and met), and how many a parent **marked** as known. The page doesn't call the first ones "learned": the child may have known some of them all along, and a chart of them rises anyway while the answers add up. What does show learning is said in words: how many of them were hard at first (under 4 of the first 5 answers right). A word that was deleted later still counts. The chart shows how many were recognized a week ago, two weeks ago and so on, for up to eight weeks, once there is something to show.
  - **What to practise now:** up to five words in play that were met and aren't known: first the hard ones (at least 5 answers, under 80%), then those with few answers, then those that are nearly there.
- **Words,** weakest first, in the three groups of §10.3. Each shows its picture, its name, and an arrow when it is getting better or worse (the last 10 selection trials against the 10 before, when both have ≥ 5).
- **A word's page:** first-try accuracy over the last 10 selection trials (with n), when it was last seen, and the days it was said aloud.
- **Journal** (§10.3).

### 11.2 Phase 2: full analytics

- **Top:** words the child knows (stage ≥ 1) and, if words are marked as said, words the child says (stage ≥ 2), each with a weekly trend line. Plus the distribution of all words across stages.
- **Word table:** the MVP columns plus a "קרוב לניחוש" flag (within 15 points of chance with n ≥ 10, where chance comes from each trial's option count), probe result, and the days a word was said.
- **Confusions:** pairs that were mixed up more often than guessing explains, each shown with both images and a count. A plain count isn't enough: with 6–12 words in play, guessing alone gives pairs with 3 and more. The other wrong cards that were shown (`options`) say what to expect from guessing, and a card the child already knows is no candidate. Sources: first-try errors in Find, Race and What's missing (target → chosen), and false ✓ answers in True/False (card A shown, word B played, answered ✓ → B confused with A).
- **Mini-games:** first-try accuracy and abandonment rate per game, puzzle level history, and how often the child picks each game (a preference signal).
- **Bias flags** (shown only when n ≥ 20): more than 70% ✓ answers in True/False; any position chosen more than 50% of the time in 4-option Find.
- **Sittings:** play days with minutes, runs, trials and stickers; play days per week.
- If no word was ever marked as said, the speech sections say so instead of showing zeros.

### 11.3 SLP report (Phase 2)

One page, Hebrew RTL, printable. It covers the period since the last report (or chosen dates): words that changed stage, stuck words (no stage change in 4+ play days), probe results, confusions (≥ 3 occurrences), words that were said, if marked, play days and total minutes, puzzle level, and an empty "המלצות להמשך" box for the SLP. It prints with `window.print()`. If Phase 0 shows that print doesn't work in standalone mode, the report is exported as a file through the share sheet instead.

## 12. Worlds and rewards

- **Worlds:** a parent picks one or more for each child: כלי רכב · חלל ורקטות · גיבורי על · חיות · דינוזאורים · נסיכות ופיות · ים · ספורט ומוזיקה. Each has at least one racer, its own celebration (`src/theme/worlds.tsx`) and at least one place in the album. Vehicles have five racers: a garbage truck, a fire engine, a helicopter, a plane and a tractor. Which ones appear is the parent's choice (§10.4). Original art only, no licensed characters.
- **The child's figure** ("האווטאר", `src/theme/Avatar.tsx`): skin, hair, glasses, a hat and a shirt, with their colors. The choices are big pictures of the child's own figure, which changes at once. There is no right or wrong, the child leads, and each choice has a question a parent can ask aloud ("איזה כובע?", "איזה צבע שיער?"). Everything is open from the start: no clothes are locked behind achievements. The figure stands next to the name, sits in the window of the vehicles and of the rocket, and celebrates at the end of a game.
- **Stickers are earned,** and the end screen says for what:
  - a game without mistakes: Find, Flashlight, Bubbles, True/False, What's missing or What belongs where, played to its end with at least 5 answers (4, when that is the length the parent chose);
  - winning the race;
  - a completed set, with a special sticker: every word of the set that is in play became known, at least 3 of them, and the last one in a game rather than by a parent's mark. Once per set.
- The other games end with a celebration and no sticker.
- **"מדבקה מההורה":** a parent can give a sticker at the end of any game, once, and in the album at any time. The button has to be held for a second, so that a child doesn't take one. It asks nothing: the parent says aloud what the sticker is for. Rewards that are promised in advance can lower a child's own interest, and surprising ones don't seem to, so the tips advise against promising.
- **The album is made of pages, and each page is a place:** a city, a building site, a city at night, the sea, space, a playground, a farm, a jungle, the land of the dinosaurs, a castle, a sports field, a stage, a room and a snowy day (`art/places.json`, `src/theme/album.ts`). The first one comes from the child's worlds.
  - A new sticker waits at the side. The child drags it to any spot on the page, or taps it and then the spot. It can be moved later, and no spot is wrong. A tap on a sticker that is stuck says what it was for.
  - With 12 stickers the page is full: confetti, and the child chooses where to go next from three places, new ones first and one of them from the child's own worlds. Full pages stay, and more can be stuck on them. A place can come again, so the album has no end, and a second bus is no disappointment on a street.
  - Under the page is a question for the parent, another one after every sticker: "על הגג או על הספסל?". On a full page: what is happening here? **This is what the pages are for.** Sticking together is a talk about on, under, next to and in, led by the child and without right or wrong. In a study of playing with blocks, parents and children used more location words when the play was guided than in free play ([Ferrara 2011](https://www.academia.edu/75515938/Block_Talk_Spatial_Language_During_Block_Play), read as an abstract). Nobody has tested it with stickers.
  - An ordinary sticker belongs to the page that is being filled: after two pictures comes a racer in one of its colors, and nothing comes twice on a page. When what waits is enough to fill the page, the next ones come from what the child likes.
- **Stickers are not harder to get than before.** Until 1.8 the album had 24 places and was full after about a week of playing. Making stickers rare was the other way to solve it. In a study with 45 children of about 4 and 53 of about 6, effort made attractive stickers worth more for the older ones, and not for the younger ones ([Benozio & Diesendruck 2015](https://cris.biu.ac.il/en/publications/from-effort-to-value-preschool-childrens-alternative-to-effort-ju-3/), read as an abstract).
- **Two kinds only.** Every fifth sticker is a special one, whatever it was given for: a racer of the child in gold, first the ones that are ticked and then the others of the child's worlds. A completed set brings a special one too. There are no levels and no effects.
- **Nothing announces the special one:** no countdown and no picture of what comes next. The album doesn't count either: a page gets fuller, and nothing says how many are missing. A reward that is expected can lower a child's own interest, and collecting shouldn't become the point of playing. It doesn't depend on luck either.
- **Right tap:** a sound and a small dance (§8.4). The celebration at the end of a run is the biggest one, and the confetti ends by itself after a few seconds.

## 13. Backup and restore (MVP)

- **Backup** exports the whole database, including image and audio blobs, as one `.vocabbackup` file (a zip with `data.json` and `blobs/<id>`), through the share sheet (`navigator.share({ files })`) to Files or AirDrop. It takes two taps, one to build the file and one to share it, so the share call happens inside a fresh tap, as iOS requires. Where files can't be shared, the button downloads the file.
- The parent area shows a banner more than 7 days after the last backup, or a day after the first cards when there is none.
- The ready-made stories are in the backup with their recordings, and don't count as sets or words. They alone don't bring the reminder.
- **Restore:** pick a file (`<input type="file">` with no type filter, since iOS doesn't know the extension), validate it, preview the counts (sets, words, photos, recordings, play days), confirm, and replace everything. Never merge silently. Before replacing, offer to back up the current data.
- `data.json` carries a `schemaVersion`; restore migrates older versions forward (§6).

## 14. Privacy and repo hygiene

- No outbound requests except loading the app and service-worker updates. No analytics, no error-reporting services, no CDN fonts.
- The repo (code, docs, issues and commit messages) contains no real child data, photos, recordings, names or family details. Tests use made-up data and the app's own drawings.
- Commits use the GitHub noreply address.
- Never bundle SLP card images. The card library holds only drawings made for this project, and drawings with an open license and a notice (§4).

## 15. Child-facing UI rules

- No text that the child is expected to read. Names and short lines are there for the parent.
- Inside a mini-game, few targets at once (§9). The main screen shows 12 big buttons.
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

**Phase 1: MVP. Done (version 1.0), and played on an iPad.** First-run setup, the main screen with its recommendation, card entry with the card library, the first seven mini-games, stickers and the album, full logging, backup and restore, basic progress, and a Hebrew README for parents.

**Version 1.1: what the first rounds of play asked for** (§18, v8).

**Version 1.2: five new games** (§18, v9).

**Version 1.2.1: clearer answers and a race that climbs** (§18, v10).

**Version 1.3: time to remember, and fewer lucky answers** (§18, v11).

**Version 1.3.1: the parent decides when the word is heard** (§18, v12).

**Version 1.4: what a first full session with a child showed** (§18, v13).

**Version 1.5: whom the child loves, and who the child is** (§18, v14).

**Version 1.6: progress at a glance** (§18, v15).

**Version 1.7: where do we start?** (§18, v17).

**Version 1.8: many more cards, sentences and stories** (§18, v18).

**Version 1.9: a sticker album to play and talk in** (§18, v19).

**Version 1.10: the entrance** (§18, v20).

**Version 1.12: a picture or a voice of one's own** (§18, v22).

**Now: the ready-made voice** (§4.1). One person records the 523 cards once. First six words, to hear them in the games, and only if they sound good the rest. With all of them, the welcome page and the README say so too.

**Next, agreed: no new features.** A trial with a few families and two therapists, to see what they do and where they stop.

**Next, agreed:** one more racer for each of the other worlds, once its drawing is approved.

**Phase 2: full insight.** The full analytics (§11.2), the SLP report (§11.3), and probe images with the extra-photo UI.

Every phase: unit tests for the engine, stage and stats logic, and a manual test on an actual iPad before moving on.

## 17. Questions to review with your SLP

1. Mastery criteria for each stage: do the defaults match how the SLP measures?
2. Which verb forms count as "said" (infinitive vs. present tense, gender, number)?
3. Does a recognizable but unclearly pronounced word count as "said"?
4. How many old words should stay in review, and when should a word be retired?
5. Target word lists for the coming months, by category, so practice doesn't depend only on the weekly cards.
6. Adjectives: are they taught as opposite pairs, and with which pairs?
7. Does the one-page report give the SLP what they need?
8. "Where do we start?" (§10.6): are the signs and their wording right, is the longest sentence a fair way to set a goal, and do 8 words with three verbs, and a check after 8 days of play, fit the way the SLP works?
9. Sentences and stories (§8.4, §9 G12): are these the right parts to change one at a time, are six stories in order and five with a problem the right steps, and does "told alone twice" say that it is time for another one?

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

**Changed in v8 (2026-12-29), versions 1.0.1 to 1.1, after playing on the iPad:**

- Decided with the family:
  - Right and wrong are plain to see and hear: a V and an X, green and red, and a low sound. The game goes on at once after a right answer. The naming prompt, its pause and the truck that took the word are gone.
  - The race is a real one: both play at the same time, and the parent can win.
  - Stickers are earned, for a game without mistakes, a won race and a completed set. The end screen sums up the run.
  - Worlds decide the stickers, the racers and the celebration.
  - Several children can share an iPad, with shared cards and recordings. There is no more בן / בת.
  - Every verb has two forms, and a setting decides which are in play.
  - The daily recap and "שמעתי אותו אומר" are gone: words are marked at the end of each game, and the journal shows them.
  - Photos are added one at a time or many at once, and are named and recorded then or later.
  - A puzzle has 4, 9 or 16 pieces, chosen each time.
- Calls made while building (review these): one switch per set replaces the practice scope, pinning and archiving, and with it the review cadence; a game that can't be played yet is shown with a lock (until 1.3); a word that was right twice in a row counts as known for opening a game; the wiggle of the right card waits for the second mistake; a round of the race that the parent won is not counted for or against the child; a set that a parent's mark completed earns no sticker; words from version 1.0 stay in play in both verb forms until the parent chooses.

**Changed in v9 (2026-12-29), version 1.2:**

- Decided with the family: memory, with 3, 6 or 8 pairs, played in turns; a flashlight in the dark and who's hiding instead of scratch and reveal; what belongs where; bubbles. A game without mistakes earns a sticker in Flashlight, Bubbles and What belongs where.
- Calls made while building (review these): in Memory whoever finds a pair goes on, and the winner gets no sticker; the flashlight only lets the child tap what is lit; Who's hiding says the word only at the end; What belongs where and Who's hiding don't count for understanding; some kinds never stand side by side; the main screen has three rows.

**Changed in v10 (2026-12-29), version 1.2.1:**

- Asked by the family: a V and an X that can't be missed in every game, the race from the bottom to the top, a celebration for finding who's hiding with few covers off, no repeated word after a right answer in Race and Bubbles, and a new picture for Teach.
- Fixed: in True/False, after a correct "no" another picture came with its word and without buttons. It looked like a question that was skipped.
- Found while playing: puzzle pieces that look the same fit in each other's place; bubbles don't wait half hidden at the edges; "מה חסר?" is not covered by the cards that move up.

**Changed in v11 (2026-12-29), version 1.3:**

- Asked by the family: a gentler X. It is smaller, stands in the corner and has no red. No Russian and no work on pronunciation for now.
- Fixed: in What's missing, the answers used to jump under the finger, and a tap on the question mark at that moment counted as a mistake. The bubble with the explanations flew over the screen when it opened (since 1.2).
- Remembering before hearing: a moment of quiet in Teach for words that were met before, a hint in What's missing, and the glowing button offers both games more often.
- Fewer lucky answers. Next to a new word there is always another new one, and True/False is advised after three right answers in a row over two days. A simulated child who always rules out the known pictures used to pass for knowing 66% of the words, and now about 10%. A child who does know the words gets there on the second or third play day.
- How a word was said: alone, after a hint, or after the parent. Only the first two count as progress.
- Two more drawings: a garbage truck and a spaceship.
- Asked by the family: the trucks in the race drive up a road, nose first, and the button of the race looks like the game.
- Asked by the family: no locks. The app explains what it advises, and the parent decides (§5.1). This is a rule for the whole app, also for what comes next.
- Explained where it was missing: the empty album, how a word gets to "נאמרות בקול", and when the ear button is there.

**Changed in v12 (2026-12-29), version 1.3.1:**

- Teach: a word that was met before waits for a tap instead of a timer, and a setting brings the timer back. A monkey with a hand behind its ear marks the quiet, in Teach and in What's missing.
- True/False goes on at once after a right "yes".
- Explained: "אחרי ההורה" is kept and doesn't count as progress, and why Find asks more questions than it has words.
- Next, after seeing how children play with this version: a small book of the words, and words for people, body and places.
- Also agreed for a later version, not designed or built yet:
  - **A funny or surprising picture.** The child puts cards into a scene, for example a dog that drives a bus, and the parent asks what is going on. No right or wrong answer, and the app stays quiet.
  - **Several pictures for one word, gradually.** A new word starts with one picture, and others join once it starts to be familiar. For a verb, the child and the action stay the same at first.

**Changed in v13 (2026-12-29), version 1.4, after a first full session with a child:**

- Asked by the family:
  - Nobody knew when a game would end, and Find went up to 20 questions. One length for all the games, short by default, and a road at the top that shows how much is left (§5.2).
  - V and X as the buttons of True/False, green and red everywhere, and quiet after a mistake: the word doesn't repeat by itself any more.
  - The racer the child loves is in every game and not only in the race, and the players choose their colors.
  - The puzzle was rectangles that flew back to a tray. It was built again, with pieces that fit into each other and stay where they are put.
  - Photos are cropped by themselves, and those that are already there can be cropped too.
  - Bigger corner buttons, a way to start again, a sticker from the parent, and a lock for the parent area for those who want one.
  - The line about words that were said is gone from the end screen. The journal takes them.
- Fixed: whoever sat on the green side of the race was logged as the child. The names are now big, and the players choose their colors, so it is clear who sits where.
- Calls made while building (review these): the time cap stays only in Race and Memory; a mistake in the middle of the word doesn't cut the word off; a photo is cropped only when all four sides of the card are clear; the whole photo is kept, which makes backups of photographed cards larger; the first race asks for the colors, and the color screen has a way back to the main screen.
- Ideas only, neither agreed nor designed: a moment to say the word before or after tapping in Find, and another layout and new pictures for the main screen.

**Changed in v14 (2026-12-29), version 1.5:**

- Asked by the family:
  - More to love than one truck: a fire engine, a helicopter, a plane and a tractor. The parent ticks which racers appear, instead of choosing one or "a surprise in every game".
  - A figure of the child's own, which also gives something to talk about: clothes, hair, colors (§12).
  - Some stickers that are cooler than others: every fifth one is special. It was built with five levels, effects, a countdown and a silhouette of the next one, and reduced to one golden sticker before it went live. The family asked whether it was too much, and it was: the countdown promised a reward in advance.
  - More ready-made cards, like the sets speech-language pathologists use: 12 verbs, 8 parts of the body and 5 pairs of opposites, and all the words in sets by topic (§10.1). The words were chosen by what such sets have in common: things a child does, sees and feels every day. No pictures of a commercial set were copied, and no words were taken from a language test.
- Calls made while building (review these): a sixth color, red, since a fire engine is red; a child who collected at least four stickers before this version gets a special one next; the figure appears next to the name once someone opened its screen, and until then the racer stands there.
- Next for the library: people and their jobs, places, feelings. Words such as "on" and "under" need games of their own first.
- New worlds wait: it is better to deepen what a child already likes.

**Changed in v15 (2026-12-29), version 1.6:**

- Asked by the family: one simple page that shows how it is going. It is now the first tab of the progress page (§11.1). Words that a parent marked are counted apart, so the page never shows a mark as progress.
- Also asked for: deleting a game from the journal (§10.3).
- Changed after a critical review, before it went live. In simulations of children whose knowledge never changes, a chart of "learned" words climbed from 0 to 20, so the page now speaks of words that are recognized well. A list of pairs that are mixed up came out: it showed pairs for children who only guess, in 40 of 40 simulations with 6–12 words. Told apart from guessing, it may come back with the full analytics (§11.2). A game that was left open for ten hours counted as ten hours.
- Calls made while building (review these): seven days instead of a calendar week; at most two minutes for an answer in a game that was cut off; one chart and no percentages.

**Changed in v17 (2027-01-01), version 1.7:**

- "Where do we start?": a goal, a few words, and where each of them starts, from a few questions and a short check with the child (§10.6). Asked by the family, who approved a mock-up first. They asked for a diagnosis. It is called something else, since a questionnaire for parents can't give one and a wrong "all is well" could delay help.
- Changed since the mock-up: the second check also asks the child to say the words. A word that was understood from the start would have counted as learned without being learned.
- Changed since the mock-up: what was learned comes back with the next plan and the next check, and not after a week, two weeks and a month. Studies support breaks between repetitions, but none says how many days.
- Still open: location words (on, under, next to, in) are expected at the age of 4 to 5 and are not in the library. They need a game of their own.

**Changed in v16 (2027-01-01), version 1.6.1:**

- From the family: in True/False a right "yes" was refused, about a photo of their own of a child with a coat. The app knew only the name of the photo, so it could call any other word wrong, also one that fits. It now compares names, and asks only what is surely wrong if it can (§8.4).
- The same check of our own drawings found more pairs: "אוכל" about bread, "דלת" about the house, "יושב" about a child who reads.
- After the answer, the name of the picture was said next to a glowing X, which looked like a "no" to the right name. The buttons now leave before it, and the name is written under the picture (§9, G2).
- A name is now a must for every card, and the app says why (§10.1). Asked by the family.
- Still open: a photo that is called only "לובש" says nothing about the coat in it. A full name ("לובש מעיל") solves it, and choosing what kind of word each of them is helps.

**Changed in v18 (2027-01-01), version 1.8:**

- Asked by the family:
  - A look at every drawing, and fixing those that weren't clear. The cow, the apple, the eye, the ear, the nose and the mouth have new pictures, and cutting, getting dressed, combing and the turtle were drawn again.
  - Many more cards: 377 words instead of 92. People and their jobs, places, feelings, colors, shapes, weather and more animals, food and things.
  - Sentences as cards, with pictures that differ in one part (§8.4).
  - Stories in three pictures, like the ones a speech-language pathologist works with, and a game for them (§9, G12). Suggested by the family: children go to the ice cream truck, choose, and get ice cream. Challenged: that is a sequence of actions, and the studies that helped children to tell used stories in which something happens. So there are both kinds, and the order of the pictures is only a step on the way to telling.
- More cards don't mean faster learning: a plan still has about 8 at a time. The choice is there so that the words can be those of the child's own day.
- Calls made while building (review these): things are based on Noto Emoji, which needs a notice (§4); the album moved from the grid to the top of the screen, so that no game had to move; location words are learned in sentences and not as single cards; no sticker for a story; the plan for telling has no sentences, since the story has them.
- Two words that only sound alike no longer count as one when both are in the library. About a photo they still do.
- Still open: a game of its own for opposites, and longer stories.

**Changed in v19 (2027-01-01), version 1.9:**

- From the family: the album was full after a week of playing two or three times. It had 24 places, and seven of the eight worlds had only 18 to 24 different stickers. They asked whether the stickers need another look.
- Advised against: making stickers harder to get (§12). Instead the album became pages of places, and the child sticks every sticker by hand. The family approved a sketch first.
- It replaces the old album and adds no screen. There are still two kinds of stickers, they are earned the same way, and nothing counts down.
- Stickers that were collected before have their pages already, 12 on each, in the places of the child's worlds first. Exactly full pages leave the next choice to the child.
- Calls made while building (review these): a full page is not locked, so a child can stick a thirteenth one on it; the page's place, and not the child's worlds, decides which pictures come; the special one is still the child's own racer, also in the sea; the number of waiting stickers is on the album's button.
- **1.9.1:** an update is there after seconds, and not after a minute or two. On a network where every answer takes 60 ms, the first visit was ready for offline after 17 seconds instead of 52, and the update from 1.8 after 6. If a file can't be downloaded the old version stays, and the next try downloads only what is missing.

**Changed in v20 (2027-01-01), version 1.10:**

- From a review of the whole project, before telling other families about it: the games were ready and the way in was not. On a phone, where most links are opened, there was only "turn the iPad". A link had no picture and no description. The way to the home screen was three lines without a picture, hidden on an iPad that was held upright. And there were five decisions before the first card.
- So: the welcome page, a picture for the link, drawn steps, and six words with one button (§5.5). The app speaks of "the device" now, and not of "the iPad".
- From the family: say that it works on every tablet. Checked at the sizes of Android tablets of 8 and 10 inches, in the engine of Chrome, and not yet on a real one.
- From the family: new features stop until after a trial. A ready voice comes later, recorded by a person: the robotic one stays out (§4.1).
- The trial address, and tests that play in the built app before every deployment (§4.4).
- Workbox no longer deletes the caches of older versions of itself: the live app would have deleted those of the trial, whose address is inside its own. There never was an older one.
- Calls made while building (review these): the six words; the welcome page comes back on an iPad at every visit in the browser; a tablet or a computer goes straight into the app once it was opened there; whoever taps "play" after the six recordings lands in הכרות and not on the main screen.

**Changed in v21 (2027-01-02), version 1.11:**

- From the family, before the cards are recorded for everyone: many of the drawings of people looked unnatural. Arms and legs grew out of odd places, hands didn't hold what they held, letters and pictures were the wrong way around for the child who wrote and drew them, and things were hard to make out (juice, a microphone, a blanket). Nearly all verbs, feelings, colors, sentences and stories were drawn again, and so were the people of the library, six animals and about thirty things and places. Every picture was then looked at large, one by one, in several rounds.
- Also from the family: should a verb say "ילד" or "ילדה"? Yes (§10.1). In the studies we found, toddlers learn a verb better inside a whole sentence with its nouns ([Arunachalam & Waxman 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3214969)), and for children with a language delay whole phrases were at least as good as single words ([van Kleeck et al. 2010](https://pubs.asha.org/doi/abs/10.1044/1058-0360%282009/08-0075%29)). They are small, and none of them is in Hebrew. None shows that it teaches the difference between "he" and "she", so the app doesn't promise that.
- It has a price, and a rule for it: next to "ילד ישן" there has to be another boy (§8.4).
- "רוכב" is now "ילד רוכב על אופניים", as the family asked.
- Calls made while building (review these): a card that was already recorded keeps its old name, so a family that started before this version may have both kinds; about a drawing the line for the parent asks about "הילד" or "הילדה", and about a photo it asks as before; the hint in What's missing says the verb alone.

**Changed in v22 (2027-01-02), version 1.12:**

- From the family: the recordings of one person become the default for everyone, and whoever prefers another picture to the drawing should still get that voice easily. Then: it has to be clear, and as easy to replace the recording as the drawing.
- So the page of a card starts with the two questions (§10.1), a photo gets the voice of the card with its name, and any other card can choose one (§4.1). Before, a photo could only stand next to a drawing, and not in its place.
- The booth where the voice is recorded, and what makes clips of the recordings, are in `voice/`. There are no clips yet, and until then the app says so nowhere.
- From the family: the last picture of a story went to its place by itself, and that took away the moment to talk about the end. Now the child puts it there (§9, G12). No other game makes the last move: the last pair, the last card and the last piece are all left to the child.
- Repaired on the way: on a low tablet the picture on the page for recording was as small as a stamp, and its button covered it.
- Calls made while building (review these): an own recording comes before the ready-made voice until the parent says otherwise; recording again brings it back; a photo is matched only by its exact name; choosing a voice for a photo without a name gives it that name; the newest picture stands for a card in the lists.
