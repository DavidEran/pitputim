# Working on פטפוטים

A Hebrew vocabulary app that a young child and a parent play together. What it does and why is in [docs/SPEC.md](docs/SPEC.md). This page is how we work on it.

## What matters most

1. **The family's data is theirs.** Names, photos and recordings stay on their device. After loading, the app makes no network calls except for its own updates: no analytics, no accounts, no fonts or images from elsewhere.
2. **This repository is public.** Never commit names, photos, recordings, backup files or anything about a real child. Tests and screenshots use the app's own drawings.
3. **Nothing is locked.** The app recommends and explains, and the parent decides.
4. **It practises words, and doesn't diagnose.** What it says about learning has a source in the spec.
5. **Less is more.** It has enough games. Something new has to earn its place on a screen.

## Running it

```sh
npm ci
npm run dev        # http://localhost:5173/pitputim/ and ?ipad or ?phone to see how it opens there
npm run typecheck
npm test           # the rules, in a few seconds
npx playwright install chromium webkit   # once
npm run e2e        # plays in the built app like a family does, in about a minute
SITE=https://davideran.github.io/pitputim/ npm run e2e   # the same on the live site, after a deployment
```

## Where things are

| | |
|---|---|
| `src/engine` | The rules, as pure functions: which words, which cards, what is known, what to recommend. Unit tests are next to the code. |
| `src/game`, `src/games` | A run of a game, the script of each game, and its screen |
| `src/db`, `src/backup` | What is stored (Dexie), how older data is brought forward, and backups |
| `src/parent`, `src/screens`, `src/setup` | The parent area, the child's screens, the welcome page and the first screen |
| `src/library` | The words, sentences and stories that come with the app |
| `src/pwa` | The manifest, the service worker and updates |
| `art` | The drawings, made in Python: `art/README.md` |
| `e2e` | The tests that play |

## What the tests don't catch

- **Stored data.** Families have months of it, and old backups. Never rename or remove the id of a word, a picture, a sticker or a place. A change to what is stored needs a new Dexie version, a step in `src/db/migrate.ts`, and a look at how an old backup is restored.
- **Hebrew.** Short and plain, in the plural, without guessing whether the child or the parent is a he or a she.
- **V is green and X is red,** everywhere. A mistake is quiet: no sad sounds, and no easy wins either.
- **The iPad's browser is Safari.** What works in Chrome may not work there, above all sound, recording and files. Before a version goes live, try it on a real one.
- **Small tablets.** Look at a new screen at 960 × 470 too.
- **Drawings** are simple, and clear to a child at a glance. Those from Noto Emoji keep their notice in `public/NOTICE.txt`.

## From a change to the families

1. Work on a branch. When something changes in how the app behaves, the spec changes with it.
2. Push. GitHub checks it, and then shows it at the trial address, https://davideran.github.io/pitputim/next/. It has its own name, icon and data, so anything can be tried there.
3. A version gets a number in `package.json` and a part in the last chapter of the spec.
4. Only the owner decides when it goes live, by merging into `main`. GitHub checks it again and deploys it. Every device offers the update in its parent area.
5. Is something wrong on the live site? Under Actions, open the last good run of "Deploy to GitHub Pages" and choose "Re-run all jobs". That brings the version before back, unless what is stored has changed since.

## License

[MIT](LICENSE). By sending a change you agree that it is published under it.
