// Puts the booth together in a folder: node voice/booth/build.mjs <folder> [the address of the page]
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { rolldown } from 'rolldown'
import sharp from 'sharp'
import { createServer } from 'vite'

const here = (path) => fileURLToPath(new URL(path, import.meta.url))
const [, , out, link = ''] = process.argv
const SIZE = 280
const COLS = 10
await mkdir(out, { recursive: true })

const bundle = await rolldown({ input: here('booth.ts') })
const { output } = await bundle.generate({ format: 'esm' })
await writeFile(`${out}/booth.js`, output[0].code.replace('%LINK%', link))
await writeFile(`${out}/index.html`, await readFile(here('index.html')))

// The cards, in the order of the app.
const vite = await createServer({ root: here('../..'), server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const { GROUPS, LIBRARY, baseOf, libraryCard } = await vite.ssrLoadModule('/src/library/library.ts')
const { STORIES, picturesOf } = await vite.ssrLoadModule('/src/library/stories.ts')
await vite.close()
const seen = new Set()
const groups = GROUPS.map(({ name, topics }) => ({
  name,
  cards: topics.flatMap((t) =>
    t.words.flatMap((w) => LIBRARY.filter((c) => baseOf(c) === w && !seen.has(c.id) && seen.add(c.id)).map((c) => ({ card: c, topic: t.name }))),
  ),
}))
groups.push({ name: 'סיפורים', cards: STORIES.flatMap((s) => picturesOf(s.id).map((id) => ({ card: libraryCard(id), topic: s.name }))) })

// Of every group: a sheet of small pictures, and a pack of the drawings.
const drawing = (c) => readFile(here(`../../art/cards/${c.picture ?? c.id}.svg`), 'utf8')
const browser = await chromium.launch()
await Promise.all(
  groups.map(async ({ cards }, i) => {
    const svg = await Promise.all(cards.map(({ card }) => drawing(card)))
    await writeFile(`${out}/art-${i}.json`, JSON.stringify(Object.fromEntries(cards.map(({ card }, n) => [card.id, svg[n]]))))
    const page = await browser.newPage({ viewport: { width: SIZE * COLS, height: 600 } })
    const images = svg.map((s) => `<img src="data:image/svg+xml,${encodeURIComponent(s)}">`).join('')
    await page.setContent(`<style>body{margin:0}div{display:grid;grid-template-columns:repeat(${COLS},${SIZE}px)}img{width:${SIZE}px;height:${SIZE}px}</style><div>${images}</div>`)
    await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode())))
    await sharp(await page.locator('div').screenshot()).webp({ quality: 80 }).toFile(`${out}/sheet-${i}.webp`)
  }),
)
await browser.close()
const rows = groups.flatMap(({ name, cards }, sheet) =>
  cards.map(({ card, topic }, n) => ({ id: card.id, label: card.label, topic, group: name, sheet, n, rows: Math.ceil(cards.length / COLS) })),
)
await writeFile(`${out}/cards.json`, `[\n${rows.map((r) => JSON.stringify(r)).join(',\n')}\n]\n`)
console.log(`${rows.length} cards in ${groups.length} groups`)
