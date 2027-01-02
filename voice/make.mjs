// Makes the ready-made voice from the recordings of the booth: node voice/make.mjs <documents> [folder for the originals]
// <documents> is what the booth's database has in "clips", one JSON object per line.
import { spawn } from 'node:child_process'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const here = (path) => fileURLToPath(new URL(path, import.meta.url))
const [, , documents, originals] = process.argv
const RATE = 44100
/** A quiet end, so that a player that stops a moment early doesn't cut the word. */
const QUIET_S = 0.15
/** Rumble and a little hiss go. More than this, and a voice begins to sound like a telephone. */
const CLEAN = 'highpass=f=70,afftdn=nr=8:nf=-45'

/** Runs ffmpeg with `input`, and gives back what it writes. */
const ffmpeg = (args, input) =>
  new Promise((done, fail) => {
    const run = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', ...args])
    const out = []
    const said = []
    run.stdout.on('data', (d) => out.push(d))
    run.stderr.on('data', (d) => said.push(d))
    run.on('close', (code) => (code ? fail(new Error(Buffer.concat(said).toString())) : done(Buffer.concat(out))))
    run.stdin.on('error', () => {})
    run.stdin.end(input)
  })

// The same trimming and the same loudness as for a family's own recordings, so that the two can stand side by side.
const vite = await createServer({ root: here('..'), server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const { normalizeSpeech } = await vite.ssrLoadModule('/src/audio/loudness.ts')
const { libraryCard } = await vite.ssrLoadModule('/src/library/library.ts')
await vite.close()

await mkdir(here('clips'), { recursive: true })
if (originals) await mkdir(originals, { recursive: true })
const report = []
for (const line of (await readFile(documents, 'utf8')).split('\n')) {
  if (!line.startsWith('{')) continue
  const { id, data } = JSON.parse(line)
  if (!libraryCard(id)) {
    report.push({ id, problem: 'no such card' })
    continue
  }
  const raw = Buffer.from(data.data, 'base64')
  const file = `${originals ?? '/tmp'}/${id}.${data.mime.includes('webm') ? 'webm' : 'mp4'}`
  // An mp4 has to be read back and forth, so it can't come through a pipe.
  await writeFile(file, raw)
  const pcm = await ffmpeg(['-i', file, '-af', CLEAN, '-ac', '1', '-ar', String(RATE), '-f', 'f32le', '-'])
  const samples = new Float32Array(pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + pcm.byteLength))
  const { samples: word, speechDb, gainDb, cutStart } = normalizeSpeech(samples, RATE)
  if (speechDb === null) {
    report.push({ id, problem: 'no speech' })
    continue
  }
  const padded = new Float32Array(word.length + Math.round(QUIET_S * RATE))
  padded.set(word)
  const mp3 = await ffmpeg(['-f', 'f32le', '-ar', String(RATE), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '64k', '-f', 'mp3', '-'], Buffer.from(padded.buffer))
  await writeFile(here(`clips/${id}.mp3`), mp3)
  report.push({ id, seconds: +(padded.length / RATE).toFixed(2), speechDb: Math.round(speechDb), gainDb: Math.round(gainDb), kb: Math.round(mp3.length / 1024), ...(cutStart && { problem: 'starts in the middle' }) })
}
console.table(report)
