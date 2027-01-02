import { normalizeSpeech } from '../../src/audio/loudness'
import { encodeWav } from '../../src/audio/wav'

/**
 * The booth where the app's ready-made voice is recorded (voice/README.md). It is a private page on claude.ai, and
 * every recording goes into its database, so nobody has to send files. The app itself knows nothing about it.
 */

interface Card {
  id: string
  label: string
  group: string
  topic: string
  /** Where its small picture is: the sheet, the place in it, and how many rows the sheet has. */
  sheet: number
  n: number
  rows: number
}
interface Clip {
  /** As the browser recorded it. Nothing is lost here: the leveling for the app comes later. */
  blob: Blob
  ms: number
  at: number
}
interface Section {
  name: string
  cards: Card[]
}
interface Doc {
  get(): Promise<{ exists: boolean; data(): Record<string, unknown> | undefined }>
  set(data: Record<string, unknown>): Promise<void>
}
interface Db {
  doc(path: string): Doc
  collection(path: string): { limit(n: number): { get(): Promise<{ docs: { id: string; data(): Record<string, unknown> }[] }> } }
}

/** Six words for the first try, the same as in the app's "start now". */
const FIRST = ['dog', 'eat_m', 'car', 'jump', 'ball', 'sleep']
/** The address of this page, for whoever opened it where there is no microphone. */
const LINK = '%LINK%'
const COLS = 10
const RATE = 24000
const WORD_MAX_MS = 4500
const SENTENCE_MAX_MS = 9000
/** People let go of the button while they still finish the word. */
const TAIL_MS = 300
const MIC: MediaTrackConstraints = { echoCancellation: false, noiseSuppression: false, autoGainControl: true }
const MIMES = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm']

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const delay = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))
const make = (tag: string, props: Record<string, unknown> = {}, ...children: (Node | string)[]) => {
  const el = Object.assign(document.createElement(tag), props)
  el.append(...children)
  return el
}

const cards = (await (await fetch('cards.json')).json()) as Card[]
const byId = new Map(cards.map((c) => [c.id, c]))
const sections: Section[] = [
  { name: 'שש מילים לניסיון', cards: FIRST.map((id) => byId.get(id)!) },
  ...[...new Set(cards.map((c) => c.group))].map((name) => ({ name, cards: cards.filter((c) => c.group === name) })),
]
const isSentence = (c: Card) => c.group === 'משפטים' || c.group === 'סיפורים'

// ---------- what was recorded ----------

/** The cards whose recording is in the database. */
const kept = new Set<string>()
/** Recordings of this visit, to hear them again without downloading them. */
const fresh = new Map<string, Clip>()
/** What is still on its way there. */
const waiting = new Map<string, Clip>()
const sending = new Set<string>()
let db: Db | null = null
let pause = 1000
let stuck = ''

const has = (id: string) => kept.has(id) || waiting.has(id)

/** Also on this device until it has arrived, so that closing the page loses nothing. */
const local = {
  open: () =>
    new Promise<IDBObjectStore>((done, fail) => {
      const open = indexedDB.open('pitputim-booth', 1)
      open.onupgradeneeded = () => open.result.createObjectStore('waiting')
      open.onsuccess = () => done(open.result.transaction('waiting', 'readwrite').objectStore('waiting'))
      open.onerror = () => fail(open.error)
    }),
  put: (id: string, clip: Clip) => local.open().then((s) => void s.put(clip, id)).catch(() => {}),
  drop: (id: string) => local.open().then((s) => void s.delete(id)).catch(() => {}),
  all: () =>
    local
      .open()
      .then(
        (s) =>
          new Promise<[string, Clip][]>((done) => {
            const ids = s.getAllKeys()
            const clips = s.getAll()
            clips.onsuccess = () => done(clips.result.map((clip: Clip, i) => [String(ids.result[i]), clip]))
            clips.onerror = () => done([])
          }),
      )
      .catch(() => [] as [string, Clip][]),
}

const base64 = (blob: Blob) =>
  new Promise<string>((done, fail) => {
    const reader = new FileReader()
    reader.onload = () => done(String(reader.result).split(',')[1])
    reader.onerror = () => fail(reader.error)
    reader.readAsDataURL(blob)
  })

function keep(id: string, clip: Clip) {
  fresh.set(id, clip)
  waiting.set(id, clip)
  void local.put(id, clip)
  pump()
}

function pump() {
  status()
  if (!db) return
  for (const [id, clip] of waiting) {
    if (sending.size >= 2) return
    if (!sending.has(id)) void send(db, id, clip)
  }
}

async function send(to: Db, id: string, clip: Clip) {
  sending.add(id)
  try {
    await to.doc(`clips/${id}`).set({ mime: clip.blob.type, ms: clip.ms, at: clip.at, data: await base64(clip.blob) })
    await to.doc(`done/${id}`).set({ ms: clip.ms, at: clip.at })
    kept.add(id)
    pause = 1000
    stuck = ''
    // Somebody may have recorded it again in the meantime.
    if (waiting.get(id) === clip) {
      waiting.delete(id)
      void local.drop(id)
    }
  } catch (e) {
    const code = (e as { code?: string }).code ?? String(e)
    stuck = code === 'quota_exceeded' ? 'המקום נגמר. כתבו לי בצ׳אט, ואפנה מקום.' : 'אין חיבור כרגע. הכול שמור במכשיר הזה, ויישלח לבד.'
    await delay(pause)
    pause = Math.min(pause * 2, 30000)
  } finally {
    sending.delete(id)
  }
  pump()
}

function status() {
  const el = $('kept')
  el.textContent = stuck || (waiting.size ? `נשמר… (${waiting.size})` : kept.size ? 'הכול נשמר' : '')
  el.classList.toggle('wait', stuck !== '')
}
addEventListener('beforeunload', (e) => {
  if (waiting.size && !reloading) e.preventDefault()
})

// ---------- sound ----------

const speaker = new Audio()
/** Ends what is playing. */
let hush = () => {}
function play(sound: Blob): Promise<void> {
  hush()
  const url = URL.createObjectURL(sound)
  return new Promise((done) => {
    const end = () => {
      clearTimeout(timer)
      speaker.onended = speaker.onerror = null
      speaker.pause()
      URL.revokeObjectURL(url)
      hush = () => {}
      done()
    }
    const timer = setTimeout(end, 12000)
    hush = end
    speaker.onended = speaker.onerror = end
    speaker.src = url
    speaker.play().catch(end)
  })
}
// On an iPad, a sound plays by itself only after one that was started by a tap.
let primed = false
addEventListener('click', () => {
  if (primed || !speaker.paused) return
  primed = true
  void play(encodeWav(new Float32Array(1200), RATE))
})

interface Heard {
  /** Leveled and trimmed, as it will sound in the app. */
  sound: Blob
  /** What is wrong with it, and whether it is worth keeping. */
  problem: string
  usable: boolean
}

async function listen(blob: Blob): Promise<Heard> {
  const decoded = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(await blob.arrayBuffer())
  const samples = decoded.getChannelData(0)
  const { samples: out, speechDb, cutStart } = normalizeSpeech(samples, decoded.sampleRate)
  const sound = encodeWav(out, decoded.sampleRate)
  if (speechDb === null) return { sound, problem: 'לא נשמע קול. מחזיקים כל עוד מדברים, ומנסים שוב.', usable: false }
  const size = Math.round(0.02 * decoded.sampleRate)
  const levels: number[] = []
  for (let at = 0; at + size <= samples.length; at += size) levels.push(10 * Math.log10(samples.subarray(at, at + size).reduce((sum, v) => sum + v * v, 0) / size + 1e-12))
  const noise = levels.sort((a, b) => a - b)[Math.floor((levels.length - 1) * 0.1)]
  const clipped = samples.reduce((n, v) => n + (Math.abs(v) > 0.985 ? 1 : 0), 0) / samples.length
  const problem = cutStart
    ? 'אולי ההתחלה נחתכה. מחכים ל"עכשיו!" ואז מדברים.'
    : clipped > 0.002
      ? 'חזק מדי, והקול נשבר. קצת יותר רחוק מהמיקרופון.'
      : speechDb < -46
        ? 'חלש מאוד. קצת יותר קרוב למיקרופון.'
        : speechDb - noise < 16
          ? 'יש רעש ברקע. אולי מזגן, מאוורר או חלון?'
          : ''
  return { sound, problem, usable: true }
}

/** The iPad plays quietly as long as its microphone is open, so there it is closed after every recording. */
const shy = navigator.maxTouchPoints > 1 && /Mac|iP/.test(navigator.platform)
const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession
let stream: MediaStream | undefined

async function openMic(): Promise<MediaStream> {
  if (stream?.getTracks().every((t) => t.readyState === 'live')) return stream
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') throw new DOMException('no microphone', 'NotAllowedError')
  if (session) session.type = 'play-and-record'
  stream = await navigator.mediaDevices.getUserMedia({ audio: MIC })
  return stream
}
function closeMic() {
  stream?.getTracks().forEach((t) => t.stop())
  stream = undefined
  if (session) session.type = 'playback'
}

/** What outlives a reload of the page, if the browser lets it. */
const note = {
  get(key: string): string | null {
    try {
      return sessionStorage.getItem(key)
    } catch {
      return null
    }
  },
  set(key: string, value: string) {
    try {
      sessionStorage.setItem(key, value)
    } catch {
      // Then the page starts from its beginning.
    }
  },
}

let reloading = false
/** The first time, the question about the microphone reloads the page, and it opens again at the same card. */
function refuse(e: unknown) {
  closeMic()
  reloading = true
  setTimeout(() => (reloading = false), 8000)
  if (e instanceof DOMException && e.name === 'NotFoundError') return tell('לא מצאתי מיקרופון במכשיר הזה.', true)
  const times = Number(note.get('refused') ?? 0) + 1
  note.set('refused', String(times))
  tell(times === 1 ? 'אם נפתחה שאלה על המיקרופון, מאשרים אותה, וממשיכים מכאן.' : 'אין גישה למיקרופון.', true)
  $('help').hidden = times === 1
}

// ---------- one card ----------

type Phase = 'idle' | 'starting' | 'recording' | 'saving'
let phase: Phase = 'idle'
let holding = false
let section = sections[0]
let now = section.cards[0]
let recorder: MediaRecorder | undefined
let chunks: Blob[] = []
let startedAt = 0
let limit = 0
/** Goes up with everything that happens, so that what was planned before it is dropped. */
let turn = 0

const HOLD = 'מחזיקים את הכפתור, אומרים, ומשחררים'
function tell(text: string, bad = false) {
  $('word').textContent = text
  $('word').classList.toggle('bad', bad)
}
function go(next: Phase) {
  phase = next
  $('mic').className = next === 'recording' ? 'on' : next === 'idle' ? '' : 'wait'
  if (next === 'starting') tell('רגע…')
  if (next === 'recording') tell('עכשיו!')
  if (next === 'saving') tell('רגע, מקשיב…')
}

async function press() {
  if (phase !== 'idle') return
  const mine = ++turn
  hush()
  holding = true
  go('starting')
  try {
    const mic = await openMic()
    if (!holding || mine !== turn) {
      if (shy) closeMic()
      go('idle')
      return tell('המיקרופון מוכן. מחזיקים כל עוד מדברים.')
    }
    note.set('refused', '0')
    $('help').hidden = true
    chunks = []
    const mimeType = MIMES.find((m) => MediaRecorder.isTypeSupported(m))
    recorder = new MediaRecorder(mic, { ...(mimeType && { mimeType }), audioBitsPerSecond: 128000 })
    recorder.ondataavailable = (e) => void (e.data.size && chunks.push(e.data))
    const started = new Promise((done) => recorder!.addEventListener('start', done, { once: true }))
    recorder.start()
    await Promise.race([started, delay(500)])
  } catch (e) {
    go('idle')
    return refuse(e)
  }
  startedAt = performance.now()
  go('recording')
  limit = window.setTimeout(release, isSentence(now) ? SENTENCE_MAX_MS : WORD_MAX_MS)
  if (!holding) void release()
}

async function release() {
  holding = false
  if (phase !== 'recording' || !recorder) return
  clearTimeout(limit)
  go('saving')
  const mine = turn
  const card = now
  await delay(TAIL_MS)
  const active = recorder
  const stopped = new Promise((done) => active.addEventListener('stop', done, { once: true }))
  if (active.state !== 'inactive') active.stop()
  await Promise.race([stopped, delay(2000)])
  const ms = Math.round(performance.now() - startedAt)
  if (shy) closeMic()
  const blob = new Blob(chunks, { type: active.mimeType || 'audio/mp4' })
  let heard: Heard
  try {
    heard = await listen(blob)
  } catch {
    heard = { sound: blob, problem: 'ההקלטה לא הצליחה. מנסים שוב.', usable: false }
  }
  go('idle')
  if (!heard.usable) return tell(heard.problem, true)
  keep(card.id, { blob, ms, at: Date.now() })
  if (card === now) buttons()
  tell(heard.problem ? `${heard.problem} אפשר להקליט שוב, או להשאיר.` : 'נשמר ✓', heard.problem !== '')
  if (!$<HTMLInputElement>('auto').checked) return
  await play(heard.sound)
  await delay(350)
  // Not if something else happened while it played, and not away from a recording that may need another try.
  if (mine === turn && !heard.problem && card === now) step(1)
}

async function hear() {
  const mine = ++turn
  const card = now
  let clip = fresh.get(card.id)?.blob
  if (!clip && db) {
    tell('רגע…')
    const data = (await db.doc(`clips/${card.id}`).get().catch(() => undefined))?.data()
    if (data) clip = new Blob([Uint8Array.from(atob(String(data.data)), (c) => c.charCodeAt(0))], { type: String(data.mime) })
  }
  if (mine !== turn) return
  if (!clip) return tell('לא הצלחתי להביא את ההקלטה. מנסים שוב עוד רגע.', true)
  tell('נשמר ✓')
  await play((await listen(clip)).sound)
}

const at = () => section.cards.indexOf(now)
function step(by: number) {
  const to = section.cards[at() + by]
  if (to) return show(to)
  if (by > 0) finish()
}
function buttons() {
  $<HTMLButtonElement>('hear').disabled = !has(now.id)
  $<HTMLButtonElement>('prev').disabled = at() === 0
  $('next').textContent = at() === section.cards.length - 1 ? 'לסיום' : has(now.id) ? 'לבאה' : 'לדלג'
}

const packs = new Map<number, Promise<Record<string, string>>>()
function pack(i: number) {
  if (!packs.has(i)) packs.set(i, fetch(`art-${i}.json`).then((r) => r.json()))
  return packs.get(i)!
}
function crop(el: HTMLElement, c: Card) {
  const col = c.n % COLS
  const row = Math.floor(c.n / COLS)
  el.style.backgroundImage = `url(sheet-${c.sheet}.webp)`
  el.style.backgroundSize = `${COLS * 100}% ${c.rows * 100}%`
  el.style.backgroundPosition = `${(col / (COLS - 1)) * 100}% ${c.rows > 1 ? (row / (c.rows - 1)) * 100 : 0}%`
  return el
}

function show(card: Card) {
  turn++
  hush()
  now = card
  crop($('art'), card).replaceChildren()
  pack(card.sheet).then(
    (svg) => {
      if (now === card) $('art').replaceChildren(make('img', { alt: '', src: `data:image/svg+xml,${encodeURIComponent(svg[card.id])}` }))
    },
    () => packs.delete(card.sheet),
  )
  $('label').textContent = card.label
  $('say-name').textContent = `${section.name} · ${at() + 1} מתוך ${section.cards.length}`
  const soon = section.cards[at() + 1]
  $('soon').textContent = soon ? `הבאה: ${soon.label}` : 'זאת האחרונה'
  tell(has(card.id) ? 'כבר הוקלט. אפשר לשמוע, או להקליט שוב.' : HOLD)
  buttons()
  status()
  remember()
}

// ---------- the pages ----------

type Page = 'home' | 'list' | 'say'
function open(page: Page) {
  for (const id of ['home', 'list', 'say']) $(id).hidden = id !== page
  if (page !== 'say') closeMic()
  scrollTo(0, 0)
}

/** Where we are, for when the page is loaded again. */
const remember = (clear = false) => note.set('place', clear ? '' : JSON.stringify([sections.indexOf(section), now.id]))

function start(s: Section, card = s.cards.find((c) => !has(c.id)) ?? s.cards[0], tapped = true) {
  section = s
  open('say')
  show(card)
  // The question about the microphone comes now, and not in the middle of the first word.
  if (tapped && !stream) openMic().then(() => shy && closeMic(), refuse)
  ;(navigator as Navigator & { wakeLock?: { request(type: string): Promise<unknown> } }).wakeLock?.request('screen').catch(() => {})
}

function finish() {
  const all = section.cards.every((c) => has(c.id))
  home()
  const done = $('trouble')
  done.className = 'note good'
  done.hidden = !all
  done.replaceChildren(
    make('b', { textContent: section === sections[0] ? 'השש מוכנות!' : `סיימנו: ${section.name}` }),
    make('span', {
      textContent:
        section === sections[0]
          ? 'כתבו לי בצ׳אט "הקלטתי שש". אעבד אותן, ואפשר יהיה לשמוע אותן במשחק בכתובת הניסיון. רק אם הצליל טוב ממשיכים לשאר.'
          : 'הכול נשמר. אפשר להמשיך לקבוצה הבאה, או לעצור כאן.',
    }),
  )
}

const count = (s: Section) => s.cards.filter((c) => has(c.id)).length

function home() {
  turn++
  hush()
  remember(true)
  open('home')
  const done = cards.filter((c) => has(c.id)).length
  $('bar').style.width = `${(done / cards.length) * 100}%`
  $('total').textContent = `${done} מתוך ${cards.length}`
  const [six, ...rest] = sections
  const n = count(six)
  $('first').replaceChildren(
    make('div', {}, make('h2', { textContent: 'מתחילים כאן: שש מילים לניסיון' }), make('p', { className: 'soft', textContent: n === 6 ? 'השש הוקלטו.' : 'שתי דקות, ונדע איך זה נשמע לפני שמקליטים את כל השאר.' })),
    make('button', { type: 'button', className: n === 6 ? 'button' : 'button go', textContent: n === 6 ? 'לשמוע שוב' : n ? 'להמשיך' : 'להתחיל', onclick: () => start(six) }),
    make('div', { className: 'six' }, ...six.cards.map((c) => crop(make('i', { className: 'pic' }), c))),
  )
  $('advice').textContent = 'כדאי לחכות עם אלה עד שנשמע יחד את שש הראשונות. אחר כך זאת בערך שעה, ואפשר לחלק אותה לכמה פעמים.'
  $('groups').replaceChildren(
    ...rest.map((s) =>
      make(
        'button',
        { type: 'button', className: `tile ${count(s) === s.cards.length ? 'full' : ''}`, onclick: () => list(s) },
        crop(make('i', { className: 'pic' }), s.cards[0]),
        make('b', { textContent: s.name }),
        make('small', { textContent: count(s) === s.cards.length ? `כל ה-${s.cards.length} הוקלטו` : `${count(s)} מתוך ${s.cards.length}` }),
      ),
    ),
  )
}

function list(s: Section) {
  turn++
  hush()
  section = s
  remember(true)
  open('list')
  const next = s.cards.find((c) => !has(c.id))
  $('list-name').textContent = `${s.name} · ${count(s)} מתוך ${s.cards.length}`
  $('list-go').textContent = !next ? 'לשמוע מההתחלה' : count(s) ? 'להמשיך' : 'להתחיל'
  $('list-go').onclick = () => start(s)
  $('grid').replaceChildren(
    ...s.cards.map((c) => make('button', { type: 'button', className: has(c.id) ? 'done' : '', onclick: () => start(s, c) }, crop(make('i', { className: 'pic' }), c), c.label)),
  )
}

// ---------- taps and keys ----------

const mic = $('mic')
mic.addEventListener('pointerdown', (e) => {
  try {
    mic.setPointerCapture(e.pointerId)
  } catch {
    // The release still reaches the button.
  }
  void press()
})
mic.addEventListener('pointerup', () => void release())
mic.addEventListener('pointercancel', () => void release())
mic.addEventListener('contextmenu', (e) => e.preventDefault())
$('hear').addEventListener('click', () => void hear())
$('next').addEventListener('click', () => step(1))
$('prev').addEventListener('click', () => step(-1))
$('say-back').addEventListener('click', () => (section === sections[0] ? home() : list(section)))
$('list-back').addEventListener('click', home)
$('copy').addEventListener('click', () => {
  const said = (text: string) => void ($('copy').textContent = text)
  navigator.clipboard.writeText(LINK).then(
    () => said('הועתק'),
    () => said(LINK),
  )
})
// On a computer: the space bar is the big button, and the arrows turn the pages.
addEventListener('keydown', (e) => {
  if ($('say').hidden || e.repeat) return
  if (e.code === 'Space') {
    e.preventDefault()
    void press()
  } else if (e.key === 'ArrowLeft') step(1)
  else if (e.key === 'ArrowRight') step(-1)
})
addEventListener('keyup', (e) => {
  if (e.code !== 'Space' || $('say').hidden) return
  e.preventDefault()
  void release()
})

// ---------- and off we go ----------

for (const [id, clip] of await local.all()) if (byId.has(id)) waiting.set(id, clip)
const claude = (window as Window & { claude?: { use(name: string): Promise<unknown> } }).claude
const place = JSON.parse(note.get('place') || 'null') as [number, string] | null
home()
if (place && sections[place[0]] && byId.has(place[1])) start(sections[place[0]], byId.get(place[1]), false)

db = ((await claude?.use('db').catch(() => null)) as Db | null | undefined) ?? null
if (db) {
  try {
    for (const d of (await db.collection('done').limit(1000).get()).docs) if (byId.has(d.id)) kept.add(d.id)
  } catch {
    stuck = 'אין חיבור כרגע. הכול שמור במכשיר הזה, ויישלח לבד.'
  }
  pump()
  if (!$('home').hidden) home()
  else if (!$('list').hidden) list(section)
  else if (phase === 'idle') show(now)
} else {
  $('trouble').className = 'note'
  $('trouble').hidden = false
  $('trouble').replaceChildren(
    make('b', { textContent: 'הדף לא מחובר' }),
    make('span', { textContent: 'ההקלטות לא יגיעו אליי מכאן. פותחים את הדף כשמחוברים לחשבון Claude, ומנסים שוב.' }),
  )
}
