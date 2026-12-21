# Phase 0: iPad Capability Check, Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the real app skeleton to GitHub Pages with a diagnostics screen that runs checks a–j of spec §16 on an iPad and produces a copyable text report.

**Architecture:** A static Vite + React + TypeScript PWA served from `/pitputim/`. Screens switch through a small state machine in `App.tsx` (no router). Each capability probe is a thin browser wrapper around pure, unit-tested helpers. Diagnostic results persist in `localStorage`, so they survive closing the app and restarting the iPad. Check d's test data lives in its own IndexedDB database (`pitputim-diagnostics`), apart from the app's future data, so it never ends up in a backup.

**Tech Stack:** Vite 8, React 19, TypeScript 7, vite-plugin-pwa 2 (Workbox), Vitest 5, Dexie 4 (check d), fflate (checks f–g), GitHub Actions → GitHub Pages.

**Spec:** `docs/SPEC.md` (v4): §4 platform, §4.1 audio, §4.2 camera, §5.1 and §5.4 main screen and parent entry, §13 backup format, §16 Phase 0.

## Global Constraints

- Vite `base: '/pitputim/'`; app URL `https://davideran.github.io/pitputim/`.
- Manifest: `display: standalone`, `name` and `short_name` "פטפוטים", `lang: "he"`, `dir: "rtl"`, `start_url` and `scope` `/pitputim/`, icons at 192 and 512 px plus maskable, theme and background colors. Also `apple-touch-icon` (180 px), `apple-mobile-web-app-capable`, `apple-mobile-web-app-title` and a status bar style.
- `registerType: 'prompt'`. The update prompt appears only in the parent area (the diagnostics screen counts as parent area).
- Touch hygiene: `touch-action: manipulation`, `user-select: none`, `-webkit-touch-callout: none`, `overscroll-behavior: none`. No hover states. Child tap targets ≥ 200 pt, parent controls ≥ 44 pt.
- On an iPad that isn't running standalone, the app opens on an "add to home screen" guide with a small "continue anyway" link. Desktop browsers run normally.
- Portrait shows a "סובבו את האייפד" overlay. (Call: only on coarse pointers, so desktop development isn't blocked.)
- Parent area entry: a 2-second long press on the parent icon.
- Hebrew RTL everywhere (`<html lang="he" dir="rtl">`). System fonts only. No CDN, no remote resources, no requests after load except service-worker updates, no analytics.
- Target iPadOS 17 and later.
- The repo is public: no real photos, recordings, names or family details. `docs/phase0.md` records only the device model and iPadOS version.
- Commits use the repo-local identity `DavidEran <44134614+DavidEran@users.noreply.github.com>` (already configured). Every commit message ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Versions: vite ^8.4, @vitejs/plugin-react ^6.3, react and react-dom ^19.3, typescript ^7.1, vite-plugin-pwa ^2.0 with workbox-window and workbox-build ^7.4, vitest ^5.1, @types/react ^19.3, @types/react-dom ^19.3, @types/node ^24, dexie ^4.4, fflate ^0.8.4. CI uses Node 24 and actions/checkout@v7, actions/setup-node@v7, actions/configure-pages@v6, actions/upload-pages-artifact@v5, actions/deploy-pages@v5.

## Review Focus

1. **A check that throws, is denied or never finishes** (TTS `onend` never fires on iOS, mic permission denied, share sheet cancelled): the screen stays usable and the card says what happened. Pinned by the `speakWith` timeout and error tests (Task 5), `classifyShareError` (Task 8) and a per-card error boundary (Task 4).
2. **Results survive closing the app and restarting the iPad, and damaged saved state doesn't break the screen.** Pinned by the store round-trip, corrupt-JSON and missing-check tests (Task 4).
3. **Picking the wrong file in restore** (a photo, a truncated or different zip) gives a clear reason and never crashes. Pinned by the `verifyTestBackup` failure tests (Task 8).
4. **Hebrew voices load asynchronously** (the first `getVoices()` call is often empty). Pinned by the `loadVoices` tests (Task 5).
5. **A short tap or a drag on the parent icon must not open the parent area**, and a held press opens it exactly once. Pinned by the long-press controller tests (Task 3).

## File map

```
.gitattributes  .github/workflows/deploy.yml  index.html  package.json  tsconfig.json  vite.config.ts
public/icon.svg (+ generated favicon.ico, pwa-64x64.png, pwa-192x192.png, pwa-512x512.png,
                   maskable-icon-512x512.png, apple-touch-icon-180x180.png)
src/main.tsx              boot: error capture, launch log, audio unlock, render
src/App.tsx               screen state machine, SW registration, portrait overlay
src/styles.css            RTL, system font, touch hygiene, print rules
src/vite-env.d.ts         build constants, PWA types
src/pwa/manifest.ts       manifest, colors, BASE (imported by vite.config.ts)
src/platform/device.ts    iPad and standalone detection
src/platform/kv.ts        KeyValueStore interface and localStorage accessor
src/platform/errors.ts    persisted ring buffer of runtime errors
src/ui/                   longPress.ts, LongPressButton.tsx, UpdateBanner.tsx, ErrorBoundary.tsx
src/screens/              InstallGuide.tsx, PortraitOverlay.tsx, MainScreen.tsx, ParentArea.tsx
src/audio/                speech.ts (voices, speak with watchdog), audio.ts (the one audio module),
                          unlock.ts (gesture unlock), recorder.ts (hold to record)
src/media/image.ts        EXIF-aware decode, downscale to 1024 px JPEG
src/diagnostics/          checks.ts, store.ts, report.ts, useDiagnostics.tsx, CheckCard.tsx,
                          DiagnosticsScreen.tsx, payload.ts, diagDb.ts, idbTest.ts, testBackup.ts,
                          share.ts, checks/<Name>Check.tsx
docs/phase0.md            results
```

Tests sit next to their module as `*.test.ts`. Run one file with `npx vitest run <path>`.

---

### Task 1: Build pipeline, installable manifest, Pages deploy

**Files:**
- Create: `package.json`, `package-lock.json` (via npm), `tsconfig.json`, `vite.config.ts`, `index.html`, `.gitattributes`, `src/main.tsx`, `src/App.tsx`, `src/styles.css`, `src/vite-env.d.ts`, `src/pwa/manifest.ts`, `public/icon.svg` and the generated icons, `.github/workflows/deploy.yml`
- Modify: `.gitignore` (add `.claude/`)
- Test: `src/pwa/manifest.test.ts`

**Interfaces:**
- Produces: `BASE = '/pitputim/'`, `THEME_COLOR = '#3A7D44'`, `BACKGROUND_COLOR = '#FFF8EC'` and `manifest` from `src/pwa/manifest.ts`. Global constants `__APP_VERSION__` (package.json version, `0.0.1`) and `__BUILD_SHA__` (first 7 chars of `GITHUB_SHA`, else `'dev'`), declared in `src/vite-env.d.ts`.

- [ ] **Step 1: Scaffold.** `package.json` with `"name": "pitputim"`, `"private": true`, `"version": "0.0.1"`, `"type": "module"`, `"license": "MIT"` and scripts `dev: vite`, `build: vite build`, `preview: vite preview`, `typecheck: tsc --noEmit`, `test: vitest run`. Install the Global Constraints versions except dexie and fflate (Tasks 7 and 8 add those). `tsconfig.json`: strict, `noEmit`, `target ES2022`, `module ESNext`, `moduleResolution bundler`, `jsx react-jsx`, `lib [ES2023, DOM, DOM.Iterable]`, `types [vite/client, node]`, `skipLibCheck`, `isolatedModules`, `noUnusedLocals`, `noUnusedParameters`, `include [src, vite.config.ts]`. `.gitattributes`: `* text=auto eol=lf`, `*.png binary`, `*.ico binary`.

- [ ] **Step 2: Write the failing test** `src/pwa/manifest.test.ts`:

```ts
test('manifest matches spec §4', () => {
  expect(BASE).toBe('/pitputim/')
  expect(manifest).toMatchObject({
    id: '/pitputim/', name: 'פטפוטים', short_name: 'פטפוטים', lang: 'he', dir: 'rtl',
    display: 'standalone', start_url: '/pitputim/', scope: '/pitputim/',
    theme_color: THEME_COLOR, background_color: BACKGROUND_COLOR,
  })
  expect(manifest.icons).toEqual([
    { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
    { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
    { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ])
})
```

- [ ] **Step 3: Run it.** `npx vitest run src/pwa/manifest.test.ts`. Expected: FAIL, cannot resolve `./manifest`.

- [ ] **Step 4: Implement `src/pwa/manifest.ts`** with the values above, typed `satisfies Partial<ManifestOptions>` (from `vite-plugin-pwa`).

- [ ] **Step 5: Run it.** Expected: PASS.

- [ ] **Step 6: Config, page and icons.**
  - `vite.config.ts`: `base: BASE`, plugins `react()` and `VitePWA({ registerType: 'prompt', injectRegister: false, includeAssets: ['favicon.ico', 'apple-touch-icon-180x180.png', 'icon.svg'], manifest, workbox: { globPatterns: ['**/*.{js,css,html,ico,png,svg,webmanifest}'] } })`, `define` for the two build constants, and `test: { environment: 'node', include: ['src/**/*.test.ts'] }` (with `/// <reference types="vitest/config" />`).
  - `index.html`: `<html lang="he" dir="rtl">`. Viewport `width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover`. `theme-color`, `apple-mobile-web-app-capable=yes`, `mobile-web-app-capable=yes`, `apple-mobile-web-app-title=פטפוטים`, `apple-mobile-web-app-status-bar-style=default`. `<link rel="apple-touch-icon" href="%BASE_URL%apple-touch-icon-180x180.png">`, `<link rel="icon" href="%BASE_URL%favicon.ico">`, `<title>פטפוטים</title>`.
  - `src/styles.css`: system font stack, cream background, the touch-hygiene rules on `body` (plus `-webkit-tap-highlight-color: transparent`), `user-select: text` re-enabled on `input` and `textarea`, and safe-area padding with `env(safe-area-inset-*)`.
  - `src/main.tsx` renders `<App/>` in `StrictMode`. `src/App.tsx` renders a placeholder `<main>` that Task 2 replaces.
  - `public/icon.svg`: original art with no text. A green (`#3A7D44`) rounded square, a white speech bubble and three green dots, all inside the central 80% (maskable safe zone). Generate the icons with `npx --yes @vite-pwa/assets-generator@2.0.0 --preset minimal-2023 public/icon.svg` and check that the six output names match the file map.

- [ ] **Step 7: Deploy workflow** `.github/workflows/deploy.yml`. Triggers: `push` to `main`, and `workflow_dispatch`. Permissions: `contents: read`, `pages: write`, `id-token: write`. Concurrency group `pages`. One job with environment `github-pages`, running: checkout@v7, setup-node@v7 (`node-version: 24`, `cache: npm`), `npm ci`, `npm run typecheck`, `npm test`, `npm run build`, configure-pages@v6, upload-pages-artifact@v5 (`path: dist`), deploy-pages@v5 (id `deployment`).

- [ ] **Step 8: Verify.** Run `npm run typecheck && npm test && npm run build`. Expected: all pass. `dist/manifest.webmanifest` contains `"start_url":"/pitputim/"`, `dist/sw.js` exists, and `dist/index.html` contains `/pitputim/apple-touch-icon-180x180.png` and `rel="manifest"`. If TypeScript 7's `tsc` rejects a config option, fix the option; pin `typescript@^6` only if TS 7 itself is the blocker.

- [ ] **Step 9: Commit:** "Set up Vite, React and the installable app manifest, with GitHub Pages deploy".

### Task 2: Entry flow: iPad and standalone detection, install guide, portrait overlay, main screen

**Files:**
- Create: `src/platform/device.ts`, `src/screens/InstallGuide.tsx`, `src/screens/PortraitOverlay.tsx`, `src/screens/MainScreen.tsx`
- Modify: `src/App.tsx`, `src/styles.css`
- Test: `src/platform/device.test.ts`

**Interfaces:**
- Produces: `isIPad(userAgent: string, maxTouchPoints: number): boolean`, `isStandalone(standaloneMedia: boolean, navigatorStandalone: boolean | undefined): boolean`, `shouldShowInstallGuide(d: { ipad: boolean; standalone: boolean; continued: boolean }): boolean`, `readDevice(): { ipad: boolean; standalone: boolean }` (browser wrapper; in dev only, `?ipad` in the URL forces `ipad: true`), `CONTINUE_KEY = 'pitputim.continueInBrowser'` (sessionStorage). `MainScreen` props: `{ onOpenParent: () => void }`.

- [ ] **Step 1: Write the failing tests:**

```ts
const IPAD_OLD = 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
const MAC_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15'
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1'
const WIN = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36'
test('isIPad', () => {
  expect(isIPad(IPAD_OLD, 5)).toBe(true)
  expect(isIPad(MAC_UA, 5)).toBe(true)    // iPadOS desktop-class UA
  expect(isIPad(MAC_UA, 0)).toBe(false)   // a real Mac
  expect(isIPad(IPHONE, 5)).toBe(false)
  expect(isIPad(WIN, 10)).toBe(false)
})
test('isStandalone', () => {
  expect(isStandalone(true, undefined)).toBe(true)
  expect(isStandalone(false, true)).toBe(true)
  expect(isStandalone(false, false)).toBe(false)
  expect(isStandalone(false, undefined)).toBe(false)
})
test('shouldShowInstallGuide', () => {
  expect(shouldShowInstallGuide({ ipad: true, standalone: false, continued: false })).toBe(true)
  expect(shouldShowInstallGuide({ ipad: true, standalone: false, continued: true })).toBe(false)
  expect(shouldShowInstallGuide({ ipad: true, standalone: true, continued: false })).toBe(false)
  expect(shouldShowInstallGuide({ ipad: false, standalone: false, continued: false })).toBe(false)
})
```

- [ ] **Step 2: Run** `npx vitest run src/platform/device.test.ts`. Expected: FAIL, module not found.

- [ ] **Step 3: Implement `src/platform/device.ts`.** `isIPad` is true for `/iPad/` in the UA, or for `/Macintosh/` with `maxTouchPoints > 1`.

- [ ] **Step 4: Run.** Expected: PASS.

- [ ] **Step 5: Screens.**
  - `InstallGuide` (props `{ onContinue }`). Title "מוסיפים את פטפוטים למסך הבית". Three steps: "מקישים על כפתור השיתוף של Safari", "בוחרים 'הוספה למסך הבית'", "פותחים את פטפוטים מהאייקון החדש". A note: "ב-Safari האפליקציה שומרת מידע בנפרד ומתחילה ריקה." A small link "להמשיך בכל זאת ב-Safari" sets `CONTINUE_KEY` and calls `onContinue`.
  - `PortraitOverlay`: fixed and full-screen with "סובבו את האייפד", shown only by `@media (orientation: portrait) and (pointer: coarse)`.
  - `MainScreen` (empty state, §5.1): a calm background, a large 🚛 in the center, a small parent line "הוסיפו כרטיסיות באזור ההורים", and a 🔒 parent button (≥ 44 pt) in the top corner with a slow pulse. In this task the button calls `onOpenParent` on a plain tap; Task 3 turns it into a long press.
  - `App.tsx`: compute `readDevice()` once and `continued` from sessionStorage. Render the install guide when `shouldShowInstallGuide`, else the main screen. Always render `PortraitOverlay`.

- [ ] **Step 6: Verify in the browser** (`npm run dev`, open `http://localhost:5173/pitputim/` in the browser pane). The main screen renders RTL. `?ipad` shows the install guide, and "continue" reaches the main screen.

- [ ] **Step 7: Commit:** "Add the install guide, portrait overlay and empty main screen".

### Task 3: Parent entry, update banner, error capture

**Files:**
- Create: `src/platform/kv.ts`, `src/platform/errors.ts`, `src/ui/longPress.ts`, `src/ui/LongPressButton.tsx`, `src/ui/UpdateBanner.tsx`, `src/ui/ErrorBoundary.tsx`, `src/screens/ParentArea.tsx`
- Modify: `src/App.tsx`, `src/main.tsx`, `src/screens/MainScreen.tsx`, `src/vite-env.d.ts` (`/// <reference types="vite-plugin-pwa/react" />`)
- Test: `src/ui/longPress.test.ts`, `src/platform/errors.test.ts`

**Interfaces:**
- Produces:
  - `interface KeyValueStore { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }` and `browserStore(): KeyValueStore` (localStorage).
  - `interface CapturedError { ts: number; where: string; message: string }`. `recordError(store, where, message, now?)`, `getErrors(store): CapturedError[]` (oldest first, at most 20, key `pitputim.errors`), `clearErrors(store)`, `installErrorCapture(target: EventTarget, store)` (records `error` and `unhandledrejection`).
  - `createLongPress(ms: number, onFire: () => void): { down(): void; up(): void; cancel(): void }`. `PARENT_HOLD_MS = 2000`.
  - `usePwaUpdate(): { needRefresh: boolean; update: () => void }`, called once in `App` so the service worker registers on every launch. It wraps `useRegisterSW` from `virtual:pwa-register/react`; on `visibilitychange` to visible it calls `registration.update()`. `UpdateBanner` props: `{ needRefresh: boolean; update: () => void }`.
  - `ParentArea` props: `{ onBack; onOpenDiagnostics; needRefresh; update }`.

- [ ] **Step 1: Write the failing tests.** In `longPress.test.ts` (with `vi.useFakeTimers()`):
  - `fires once after holding 2000 ms`: down; advance 1999 → 0 calls; advance 1 → 1; advance 5000 → still 1.
  - `releasing early cancels`: down; advance 1500; up; advance 1000 → 0 calls.
  - `cancel (pointer leaves) cancels`: same, with `cancel()`.
  - `a new press after firing fires again`: down, advance 2000, up, down, advance 2000 → 2 calls.

  In `errors.test.ts` (with an in-memory `KeyValueStore`):
  - `keeps the newest 20`: record 25 → length 20, and the first message is `'e5'`.
  - `persists in the store`: record, then `getErrors` on the same store returns it.
  - `corrupt JSON reads as empty`: store `'{oops'` → `getErrors` returns `[]` and doesn't throw.

- [ ] **Step 2: Run both.** Expected: FAIL, modules not found.

- [ ] **Step 3: Implement `kv.ts`, `errors.ts` and `longPress.ts`.** `down()` restarts the timer, and `up()` and `cancel()` clear it.

- [ ] **Step 4: Run.** Expected: PASS.

- [ ] **Step 5: UI wiring.**
  - `LongPressButton`: `onPointerDown` → down, `onPointerUp` → up, `onPointerLeave` and `onPointerCancel` → cancel, `onContextMenu` → preventDefault. A ring fills over 2 s while pressed.
  - `MainScreen`'s parent button becomes a `LongPressButton` with `PARENT_HOLD_MS`.
  - `ParentArea`: heading "אזור ההורים", a line "גרסה {__APP_VERSION__} ({__BUILD_SHA__})", `UpdateBanner`, and two ≥ 44 pt menu buttons: "בדיקת התאמה לאייפד" and "חזרה למסך הראשי". The other §5.4 menu items arrive in Phase 1.
  - `UpdateBanner`: when `needRefresh`, shows "יש גרסה חדשה" and a button "עדכון".
  - `ErrorBoundary`: shows "משהו השתבש", the message and a "טעינה מחדש" button, and calls `recordError`. It wraps the app in `App.tsx`.
  - `main.tsx` calls `installErrorCapture(window, browserStore())` before rendering.

- [ ] **Step 6: Verify in the browser.** A quick tap on 🔒 does nothing, and a 2-second hold opens the parent area. `npm run build && npm run preview`: the version line shows `0.0.1 (dev)`.

- [ ] **Step 7: Commit:** "Add the parent area long press, update banner and error capture".

### Task 4: Diagnostics framework: results store, report, screen

**Files:**
- Create: `src/diagnostics/checks.ts`, `src/diagnostics/store.ts`, `src/diagnostics/report.ts`, `src/diagnostics/useDiagnostics.tsx`, `src/diagnostics/CheckCard.tsx`, `src/diagnostics/DiagnosticsScreen.tsx`
- Modify: `src/App.tsx` (diagnostics screen), `src/main.tsx` (record the launch), `src/styles.css`
- Test: `src/diagnostics/store.test.ts`, `src/diagnostics/report.test.ts`

**Interfaces:**
- Consumes: `KeyValueStore`, `browserStore`, `getErrors` and `CapturedError` (Task 3); `readDevice` (Task 2).
- Produces:

```ts
type CheckId = 'a'|'b'|'c'|'d'|'e'|'f'|'g'|'h'|'i'|'j'
type Verdict = 'pass' | 'fail' | 'untested'
interface CheckResult { verdict: Verdict; facts: Record<string, string>; note: string; updatedAt?: number }
interface Launch { ts: number; standalone: boolean }
interface DiagState { version: 1; checks: Record<CheckId, CheckResult>; launches: Launch[]; deviceNote: string }
interface CheckMeta { id: CheckId; title: string; steps: string[]; ifFails: string }
const CHECKS: CheckMeta[]                    // a..j in order (checks.ts)
const STORE_KEY = 'pitputim.diagnostics'
emptyState(): DiagState
loadState(store: KeyValueStore): DiagState   // bad JSON or a wrong version → emptyState(); missing ids filled in
saveState(store: KeyValueStore, s: DiagState): void
setFacts(s, id, facts: Record<string, string>, now: number): DiagState   // merges, keeps key order
setVerdict(s, id, verdict: Verdict, now: number): DiagState
setNote(s, id, note: string, now: number): DiagState
setDeviceNote(s, note: string): DiagState
recordLaunch(s, standalone: boolean, now: number): DiagState              // keeps the newest 50
clearResults(s): DiagState                   // resets checks; keeps launches and deviceNote
interface ReportEnv { appVersion: string; buildSha: string; userAgent: string; screen: string; standalone: boolean; now: number }
formatStamp(ms: number): string              // local time, 'YYYY-MM-DD HH:mm'
buildReport(s: DiagState, env: ReportEnv, errors: CapturedError[]): string
useCheck(id: CheckId): { result: CheckResult; setFacts(f: Record<string, string>): void; setVerdict(v: Verdict): void; setNote(n: string): void }
```

  Check panels register in `DiagnosticsScreen` through `const PANELS: Partial<Record<CheckId, () => JSX.Element>>`; Tasks 5–9 add entries.

- [ ] **Step 1: Write the failing tests.** In `store.test.ts` (in-memory store):
  - `empty store gives ten untested checks`: keys are exactly a..j, all `'untested'`, `launches` is `[]`, `deviceNote` is `''`.
  - `corrupt JSON gives the empty state`: `'{nope'` → equals `emptyState()`.
  - `missing ids are filled in and existing ones kept`: a saved state without `j` and with `a` set to pass → loaded `a.verdict === 'pass'` and `j.verdict === 'untested'`.
  - `save then load round-trips`.
  - `setFacts merges`: `{voices:'3'}` then `{he:'1'}` → `{voices:'3', he:'1'}`, and `updatedAt` is the second `now`.
  - `recordLaunch keeps the newest 50`: 55 launches with ts 1..55 → length 50, `launches[0].ts === 6`.
  - `clearResults keeps launches and deviceNote`.

  In `report.test.ts`:
  - `formatStamp(new Date(2026, 11, 21, 20, 5).getTime()) === '2026-12-21 20:05'`.
  - The report contains `'גרסה: 0.0.1 (abc1234)'` and the user agent.
  - It lists all ten checks in order. Each check's heading line starts with `'a. '` … `'j. '` followed by its `CHECKS` title, and shows `'✓ עבד'`, `'✗ לא עבד'` or `'– לא נבדק'`.
  - Facts appear as indented `key: value` lines under their check, in insertion order, and a non-empty note appears as `'הערה: …'`.
  - With no errors: `'שגיאות: אין'`. With two errors: `'שגיאות (2):'` and both messages.

- [ ] **Step 2: Run both.** Expected: FAIL, modules not found.

- [ ] **Step 3: Implement `checks.ts`, `store.ts` and `report.ts`.** The titles in `checks.ts`:
  - a: הקראה בעברית (TTS)
  - b: הקלטה מהמיקרופון והשמעה
  - c: מצלמה וספריית תמונות
  - d: נתונים נשמרים אחרי סגירה והפעלה מחדש
  - e: שמירה קבועה ונפח אחסון
  - f: שיתוף קובץ גדול (קבצים ו-AirDrop)
  - g: שחזור מקובץ
  - h: הדפסה
  - i: צליל והקראה אחרי חזרה מהרקע
  - j: זיהוי מסך הבית ואחסון נפרד ב-Safari

  `ifFails` is the Hebrew rendering of the §16 "If it fails" column. The report's header has the title line "פטפוטים: דוח בדיקת התאמה לאייפד (שלב 0)", then the date (`formatStamp`), the version, "מכשיר: {deviceNote or —}", the user agent, the screen size and the standalone state. Then come the ten checks and the errors section.

- [ ] **Step 4: Run.** Expected: PASS.

- [ ] **Step 5: UI.**
  - `useDiagnostics.tsx`: a context provider that loads the state on mount and saves it on every change. It also exposes `useCheck`.
  - `CheckCard`: title, steps, the check's panel (wrapped in its own `ErrorBoundary`), facts, verdict buttons "✓ עבד" / "✗ לא עבד", a note input, and `ifFails` in small text.
  - `DiagnosticsScreen`: a "חזרה" button, `UpdateBanner`, a device-note input "דגם האייפד וגרסת iPadOS (לא חובה)", the ten cards, and a report section. The report is a read-only `textarea` holding `buildReport(...)`, with buttons "העתקת הדוח" (`navigator.clipboard.writeText`; on failure, select the textarea and show "סמנו את הטקסט והעתיקו"), "שיתוף הדוח" (`navigator.share({ text })` when available) and "איפוס תוצאות" (`confirm`, then `clearResults`).
  - `main.tsx` calls `saveState(store, recordLaunch(loadState(store), readDevice().standalone, Date.now()))` once per load.

- [ ] **Step 6: Verify in the browser.** Mark a verdict, type a note and reload: both persist. Copy puts the report on the clipboard.

- [ ] **Step 7: Commit:** "Add the diagnostics screen, saved results and the copyable report".

### Task 5: Audio module, Hebrew TTS (check a), audio after background (check i)

**Files:**
- Create: `src/audio/speech.ts`, `src/audio/audio.ts`, `src/audio/unlock.ts`, `src/diagnostics/checks/TtsCheck.tsx`, `src/diagnostics/checks/ResumeCheck.tsx`
- Modify: `src/main.tsx` (`installAudioUnlock(document, audio)`), `src/diagnostics/DiagnosticsScreen.tsx` (panels a, i)
- Test: `src/audio/speech.test.ts`, `src/audio/unlock.test.ts`

**Interfaces:**
- Consumes: `useCheck` (Task 4).
- Produces:

```ts
// speech.ts: no DOM types required; the synth and utterance are injected
interface UtteranceLike { text: string; lang: string; rate: number; volume: number; voice: unknown;
  onend: (() => void) | null; onerror: ((e: { error?: string }) => void) | null }
interface SynthLike extends EventTarget { getVoices(): { lang: string; name: string; voiceURI: string; localService: boolean; default: boolean }[];
  speak(u: UtteranceLike): void; cancel(): void }
loadVoices(synth: SynthLike, timeoutMs = 2000): Promise<ReturnType<SynthLike['getVoices']>>
hebrewVoices<T extends { lang: string }>(voices: T[]): T[]       // lang starts with he or iw, any case, '-' or '_'
ttsWatchdogMs(text: string, rate: number): number                // Math.min(20000, 3000 + Math.ceil(text.length * 250 / rate))
type SpeakOutcome = 'ended' | 'timeout' | 'error'
speakWith(synth: SynthLike, make: (text: string) => UtteranceLike, text: string,
  opts: { lang: string; rate: number; voice?: unknown; now?: () => number }): Promise<{ outcome: SpeakOutcome; ms: number; error?: string }>
// audio.ts: the one audio module (§4.1), browser only
audio.unlock(): Promise<void>        // resume the context, play a 1-frame silent buffer, speak '' at volume 0; set navigator.audioSession.type = 'playback' when present
audio.needsUnlock(): boolean; audio.markLocked(): void; audio.contextState(): string   // 'none' before the first unlock
audio.playTone(freq?: number, ms?: number): Promise<void>                  // defaults 660 Hz, 300 ms; resolves on 'ended'
audio.playBlob(blob: Blob): Promise<{ durationMs: number }>                // decodeAudioData + BufferSource
audio.speak(text: string, opts?: { voiceURI?: string; rate?: number }): Promise<{ outcome: SpeakOutcome; ms: number; error?: string }>  // lang 'he-IL', rate 0.85
// unlock.ts
installAudioUnlock(doc: EventTarget & { visibilityState: string }, engine: { unlock(): Promise<void>; needsUnlock(): boolean; markLocked(): void }): void
```

- [ ] **Step 1: Write the failing tests.** In `speech.test.ts` (fake synth built on `EventTarget`, fake timers):
  - `hebrewVoices keeps he and iw in any form`: `he-IL`, `he_IL`, `HE`, `iw-IL` kept; `en-US` dropped.
  - `ttsWatchdogMs`: `('abcd', 1) === 4000`; `('x'.repeat(1000), 1) === 20000`.
  - `loadVoices returns at once when voices exist`.
  - `loadVoices waits for voiceschanged`: empty, then the event fires at 100 ms with 2 voices → resolves with 2.
  - `loadVoices gives [] after the timeout` when the event never fires (advance 2000).
  - `speakWith cancels first, then speaks`: the call order on the fake is `['cancel', 'speak']`.
  - `speakWith reports ended`: the fake calls `onend` after 500 ms → `{ outcome: 'ended' }`.
  - `speakWith times out when onend never comes`: advance `ttsWatchdogMs` → `'timeout'`, and `cancel` was called again.
  - `speakWith reports errors`: `onerror({ error: 'synthesis-failed' })` → `{ outcome: 'error', error: 'synthesis-failed' }`.

  In `unlock.test.ts` (fake doc = `EventTarget` with `visibilityState`, fake engine counting calls):
  - The first `pointerdown` unlocks once, and the second does nothing.
  - After a `visibilitychange` to visible, the next `pointerdown` unlocks again.

- [ ] **Step 2: Run both.** Expected: FAIL, modules not found.

- [ ] **Step 3: Implement `speech.ts` and `unlock.ts`.** Listen for `pointerdown` in the capture phase. `visibilitychange` to visible calls `markLocked()`.

- [ ] **Step 4: Run.** Expected: PASS.

- [ ] **Step 5: Implement `audio.ts`.** It holds one lazily created `AudioContext`. `speak` uses `speakWith(window.speechSynthesis, text => new SpeechSynthesisUtterance(text), …)` and resolves the voice by `voiceURI`.

- [ ] **Step 6: Panels.**
  - `TtsCheck`: on mount, records facts `voices: <n>` and `hebrewVoices: <name (lang, local|remote); …>` or `none`. When there's none, it explains the download path from §4.1. A voice picker lists the Hebrew voices plus "ברירת מחדל". Play buttons, each recording `lastSpeak: <outcome> <ms> ms` plus the phrase:
    - לקנח / לְקַנֵּחַ
    - תורך / תּוֹרְךָ / תּוֹרֵךְ
    - עצום עיניים / עֲצוֹם עֵינַיִם / עִצְמִי עֵינַיִם
    - כל הכבוד! מה עושים פה?
  - `ResumeCheck`: a button "▶ צליל ואז הקראה" plays `playTone()` and then `speak('כל הכבוד!')`, and records `test@<HH:mm>: ctx=<state>, speech=<outcome>`. On returning to visible, it records `returned@<HH:mm>: ctx=<state before any tap>`. Steps: test, go to the home screen for 30 seconds, come back, test again.

- [ ] **Step 7: Verify in the browser.** Both panels run in desktop Chrome and record facts. The real verdicts come from the iPad.

- [ ] **Step 8: Commit:** "Add the audio module and the TTS and resume checks".

### Task 6: Microphone recording (check b)

**Files:**
- Create: `src/audio/recorder.ts`, `src/diagnostics/checks/MicCheck.tsx`
- Modify: `src/diagnostics/DiagnosticsScreen.tsx` (panel b)
- Test: `src/audio/recorder.test.ts`

**Interfaces:**
- Consumes: `audio.playBlob`, `audio.unlock` (Task 5); `useCheck` (Task 4).
- Produces: `RECORDER_MIME_PREFERENCE = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm']`, `pickRecorderMime(isTypeSupported: (t: string) => boolean): string | undefined`, `WORD_MAX_MS = 4000`, `startRecording(maxMs: number): Promise<{ stop(): Promise<{ blob: Blob; mime: string; durationMs: number; tracksEnded: boolean }> }>`. Recording stops itself at `maxMs`, and `stop` ends every microphone track.

- [ ] **Step 1: Write the failing test** `pickRecorderMime`:
  - only `audio/mp4` supported → `'audio/mp4'`
  - only webm with opus → `'audio/webm;codecs=opus'`
  - everything supported → `'audio/mp4'`
  - nothing supported → `undefined`

- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement `recorder.ts`.**
- [ ] **Step 4: Run.** Expected: PASS.

- [ ] **Step 5: Panel `MicCheck`.** A hold-to-record button "החזיקו כדי להקליט" (down → start, up → stop, 4 s max), then "▶ השמעה" through `audio.playBlob`. Facts:
  - `mime`, `sizeKB`, `recordMs`
  - `decode: ok <durationMs> ms` or `decode: error <name>`
  - `micReleased: yes|no`
  - permission errors as `error: <name> <message>`

- [ ] **Step 6: Verify in the browser** (desktop mic): record, play back, and the facts fill in.

- [ ] **Step 7: Commit:** "Add the microphone recording check".

### Task 7: Camera and photo library (check c)

**Files:**
- Create: `src/media/image.ts`, `src/diagnostics/checks/CameraCheck.tsx`
- Modify: `src/diagnostics/DiagnosticsScreen.tsx` (panel c)
- Test: `src/media/image.test.ts`

**Interfaces:**
- Produces: `MAX_IMAGE_SIDE = 1024`, `JPEG_QUALITY = 0.85`, `fitWithin(w: number, h: number, maxSide: number): { width: number; height: number }` (keeps the aspect ratio, never upscales, rounds, minimum 1), `type DecodePath = 'bitmap-from-image' | 'bitmap' | 'img'`, `decodeOriented(file: Blob): Promise<{ source: CanvasImageSource; width: number; height: number; path: DecodePath }>`, `downscaleToJpeg(file: Blob): Promise<{ blob: Blob; width: number; height: number; path: DecodePath }>`.

- [ ] **Step 1: Write the failing test** `fitWithin`:
  - `(4032, 3024, 1024)` → `{ width: 1024, height: 768 }`
  - `(3024, 4032, 1024)` → `{ width: 768, height: 1024 }`
  - `(800, 600, 1024)` → `{ width: 800, height: 600 }`
  - `(5000, 2, 1024)` → `{ width: 1024, height: 1 }`

- [ ] **Step 2: Run.** Expected: FAIL.

- [ ] **Step 3: Implement `image.ts`.** `decodeOriented` tries, in order:
  1. `createImageBitmap(file, { imageOrientation: 'from-image' })`
  2. `createImageBitmap(file)`, if the option throws
  3. an `<img>` element with an object URL and `decode()`, if `createImageBitmap` is missing or fails

  `downscaleToJpeg` draws onto a canvas sized by `fitWithin(…, MAX_IMAGE_SIDE)` and calls `toBlob('image/jpeg', JPEG_QUALITY)`.

- [ ] **Step 4: Run.** Expected: PASS.

- [ ] **Step 5: Panel `CameraCheck`.** An `<input type="file" accept="image/*">` with no `capture`, behind a big button "צילום או בחירת תמונה". After each pick it shows the original (`<img>`) next to the downscaled JPEG, and records `pick<n>: <type> <sizeKB> KB, img <w×h>, decoded <w×h> via <path>, jpeg <w×h> <sizeKB> KB`. Steps: once with the camera and once from the library, each with a portrait photo, and check that both images stand upright.

- [ ] **Step 6: Verify in the browser** with any local photo.

- [ ] **Step 7: Commit:** "Add the camera and photo library check".

### Task 8: Storage, share and restore (checks d, e, f, g)

**Files:**
- Create: `src/diagnostics/payload.ts`, `src/diagnostics/diagDb.ts`, `src/diagnostics/idbTest.ts`, `src/diagnostics/testBackup.ts`, `src/diagnostics/share.ts`, `src/diagnostics/checks/IdbCheck.tsx`, `src/diagnostics/checks/StorageCheck.tsx`, `src/diagnostics/checks/ShareCheck.tsx`, `src/diagnostics/checks/RestoreCheck.tsx`
- Modify: `src/diagnostics/DiagnosticsScreen.tsx` (panels d, e, f, g)
- Test: `src/diagnostics/payload.test.ts`, `src/diagnostics/idbTest.test.ts`, `src/diagnostics/testBackup.test.ts`, `src/diagnostics/share.test.ts`
- Install: `dexie`, `fflate`

**Interfaces:**
- Consumes: `useCheck` (Task 4).
- Produces:

```ts
makePayload(size: number, seed: number): Uint8Array            // deterministic xorshift32 bytes
sha256Hex(data: Uint8Array | ArrayBuffer): Promise<string>
interface DiagItem { id: 'blob' | 'buffer'; data: Blob | ArrayBuffer; sha256: string; size: number; writtenAt: number }
diagDb: Dexie & { items: Table<DiagItem, string> }            // database 'pitputim-diagnostics', version 1, items: 'id'
IDB_TEST_BYTES = 2 * 1024 * 1024
type RecordStatus = 'ok' | 'missing' | 'mismatch' | 'unreadable'
verifyRecord(item: DiagItem | undefined): Promise<{ status: RecordStatus; detail?: string }>
writeIdbTestData(): Promise<number>                             // writes both items, returns writtenAt
verifyIdbTestData(): Promise<{ blob: RecordStatus; buffer: RecordStatus }>
TEST_BACKUP_BYTES = 20 * 1024 * 1024
TEST_BACKUP_NAME = 'pitputim-test.vocabbackup'
interface TestBackupManifest { kind: 'pitputim-phase0-test'; schemaVersion: 1; createdAt: number; payloadBytes: number; payloadSha256: string }
buildTestBackup(payloadBytes: number, now: number): Promise<Uint8Array>   // zip: data.json + blobs/payload.bin stored at level 0 (the §13 layout)
type VerifyFailure = 'not-a-zip' | 'missing-data-json' | 'bad-data-json' | 'missing-payload' | 'size' | 'checksum'
verifyTestBackup(bytes: Uint8Array): Promise<{ ok: true; manifest: TestBackupManifest } | { ok: false; reason: VerifyFailure }>
type ShareOutcome = 'shared' | 'cancelled' | 'not-allowed' | 'unsupported' | 'failed'
classifyShareError(err: unknown): ShareOutcome                 // AbortError → cancelled, NotAllowedError → not-allowed, TypeError → unsupported, else failed
```

- [ ] **Step 1: Write the failing tests.** In `payload.test.ts`:
  - `makePayload` is deterministic for the same seed, differs for another seed, and has exact lengths for 0, 1 and 1_000_003.
  - `sha256Hex(new TextEncoder().encode('abc')) === 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'`.

  In `idbTest.test.ts` (Node `Blob`, no IndexedDB):
  - `verifyRecord(undefined)` → `'missing'`.
  - A matching `Blob` → `'ok'`, and a matching `ArrayBuffer` → `'ok'`.
  - A `Blob` with one byte changed → `'mismatch'`.
  - `data.arrayBuffer` rejecting → `'unreadable'` with the error message as `detail`.

  In `testBackup.test.ts`:
  - `round trip`: `buildTestBackup(65536, 1234)` → `ok`, with `payloadBytes 65536` and `createdAt 1234`.
  - The zip length is at most payload + 2048.
  - A rebuilt zip with one payload byte flipped → `'checksum'`.
  - `makePayload(1000, 7)` → `'not-a-zip'`, with no throw.
  - A zip with only `blobs/payload.bin` → `'missing-data-json'`.
  - `data.json` = `'{'` → `'bad-data-json'`.
  - A zip without the payload → `'missing-payload'`.
  - `payloadBytes` off by one → `'size'`.

  In `share.test.ts`: the four `classifyShareError` mappings, using `new DOMException('', 'AbortError')` etc., and a plain `Error` → `'failed'`.

- [ ] **Step 2: Run them.** Expected: FAIL, modules not found.

- [ ] **Step 3: Implement** `payload.ts`, `idbTest.ts` (`verifyRecord` first; `writeIdbTestData` and `verifyIdbTestData` use `diagDb`), `diagDb.ts`, `testBackup.ts` (fflate `zipSync` and `unzipSync`, with any `unzipSync` throw → `'not-a-zip'`) and `share.ts`.

- [ ] **Step 4: Run.** Expected: PASS.

- [ ] **Step 5: Panels.**
  - `IdbCheck` (d), with these buttons:
    - "1. כתיבת נתוני בדיקה" records `written@<stamp>`
    - "2. אימות אחרי סגירת האפליקציה" records `afterClose@<stamp>: blob=<s>, buffer=<s>`
    - "3. אימות אחרי הפעלה מחדש של האייפד" records `afterRestart@<stamp>: …`
    - "מחיקת נתוני הבדיקה"

    It also verifies automatically on mount and records `autoCheck@<stamp>: …`.
  - `StorageCheck` (e): on mount it records `persisted` and `usage: <MB> of <MB>`. A button "בקשת שמירה קבועה" records `persistRequest: granted|denied`. It records `unsupported` when the API is missing.
  - `ShareCheck` (f):
    - "1. הכנת קובץ בדיקה (20MB)" builds the file and records `buildMs` and `sizeMB`. It also records `canShare(octet-stream)` and `canShare(zip)` and keeps a `File` of the first supported type.
    - "2. שיתוף" calls `navigator.share({ files: [file] })` directly in that tap and records `share<n>: <ShareOutcome>`.
    - "הורדה (קישור)" clicks an `<a download>` and records `download: clicked`.

    Steps: share once to Files and once over AirDrop.
  - `RestoreCheck` (g): an `<input type="file">` with no `accept`. Picking a file records `picked: <name> <MB> <type>`, `readMs`, and `verify: ok` or `verify: <reason>`.

- [ ] **Step 6: Verify in the browser.**
  - d: write, reload and verify → ok.
  - f: build the file and download it.
  - g: pick the downloaded file → `verify: ok`, then pick a photo → `verify: not-a-zip`.

- [ ] **Step 7: Commit:** "Add the storage, share and restore checks".

### Task 9: Print (check h) and standalone detection (check j)

**Files:**
- Create: `src/diagnostics/checks/PrintCheck.tsx`, `src/diagnostics/checks/StandaloneCheck.tsx`
- Modify: `src/diagnostics/store.ts` (`summarizeLaunches`), `src/diagnostics/DiagnosticsScreen.tsx` (panels h, j), `src/styles.css` (print rules)
- Test: `src/diagnostics/store.test.ts` (add a case)

**Interfaces:**
- Consumes: `readDevice`, `isIPad`, `isStandalone` (Task 2); `DiagState.launches` (Task 4).
- Produces: `summarizeLaunches(launches: Launch[]): { standalone: number; browser: number }`.

- [ ] **Step 1: Add the failing test:** `summarizeLaunches([{ts:1,standalone:true},{ts:2,standalone:false},{ts:3,standalone:true}])` → `{ standalone: 2, browser: 1 }`, and `[]` → `{ standalone: 0, browser: 0 }`.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement `summarizeLaunches`.**
- [ ] **Step 4: Run.** Expected: PASS.

- [ ] **Step 5: Panels.**
  - `PrintCheck` (h): a print sample (a Hebrew heading, a short RTL paragraph and a 3-row table, like the future SLP report) and a button "הדפסה". The button calls `window.print()` in try/catch and records `printCall: returned|threw <message>`. It also listens for `afterprint` and records `afterprint: fired`. `@media print` hides everything except `.print-sample`.
  - `StandaloneCheck` (j): records `displayModeStandalone`, `navigatorStandalone` (`true|false|undefined`), `isIPad` and `launchesHere: standalone <n>, browser <m>`. Steps:
    1. In the home-screen app, the card should say standalone yes.
    2. Open the same address in Safari: the install guide should appear.
    3. Continue anyway and open this card there. It should say standalone no and `standalone 0` (separate storage).
    4. Back in the app, set the verdict.

- [ ] **Step 6: Verify in the browser.** Print opens the browser's print dialog showing only the sample. The j facts show `standalone false` on desktop.

- [ ] **Step 7: Commit:** "Add the print and standalone checks".

### Task 10: Deploy and the iPad run

**Files:**
- Create: `docs/phase0.md` (once the report arrives)
- Modify: `README.md` (a short "בדיקת התאמה לאייפד" section: how to open the diagnostics)

- [ ] **Step 1:** Run `npm run typecheck && npm test && npm run build`, then push `main`. The workflow runs.
- [ ] **Step 2 (the person, once):** GitHub → the repo → Settings → Pages → Source: **GitHub Actions**, then re-run the workflow from the Actions tab.
- [ ] **Step 3: Verify the deploy.** `curl -sI https://davideran.github.io/pitputim/` → 200. `curl -s https://davideran.github.io/pitputim/manifest.webmanifest` contains `"start_url":"/pitputim/"`.
- [ ] **Step 4 (the person, on the iPad):**
  1. Open the URL in Safari: the install guide appears.
  2. Add to the home screen and open the app from the icon.
  3. Hold 🔒 for 2 s, then tap "בדיקת התאמה לאייפד".
  4. Run checks a–j, following each card's steps.
  5. Tap "העתקת הדוח" (or share it) and paste the report into the chat.
- [ ] **Step 5:** Write `docs/phase0.md`: the date, the device model and iPadOS version (nothing personal), a results table with one row per check (a–j), and a go/no-go line. For each failed check, add the §16 fallback taken and any spec change it needs.
- [ ] **Step 6: Commit:** "Record the Phase 0 results on iPad".
